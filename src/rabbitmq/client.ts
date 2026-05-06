import amqp, { Channel, Connection, ConsumeMessage, Options } from 'amqplib';
import { randomUUID } from 'crypto';

export type RabbitLogger = Pick<Console, 'info' | 'warn' | 'error' | 'debug'>;

export interface RabbitMQClientOptions {
    url: string;
    reconnectDelayMs?: number;
    logger?: RabbitLogger;
}

export interface PublishOptions {
    queueOptions?: Options.AssertQueue;
    messageOptions?: Options.Publish;
}

export interface RpcRequestOptions extends PublishOptions {
    timeoutMs?: number;
    replyQueueOptions?: Options.AssertQueue;
}

export type RpcHandlerResult = Buffer | string | Record<string, unknown> | void;

export interface RpcConsumeOptions {
    prefetch?: number;
    queueOptions?: Options.AssertQueue;
    consumerOptions?: Options.Consume;
    autoAck?: boolean;
    onError?: (error: unknown, msg: ConsumeMessage, channel: Channel) => Promise<void> | void;
}

const DEFAULT_TIMEOUT = 15000;
const DEFAULT_RECONNECT_DELAY = 5000;

export class RabbitMQClient {
    private connection?: Connection;
    private connecting?: Promise<Connection>;
    private channelCache = new Map<string, Channel>();
    private channelPromises = new Map<string, Promise<Channel>>();

    constructor(private readonly options: RabbitMQClientOptions) {
        if (!options.url) {
            throw new Error('RabbitMQ connection url is required');
        }
    }

    async publish(queue: string, payload: unknown, options: PublishOptions = {}): Promise<void> {
        const channel = await this.getChannel('publisher');
        await channel.assertQueue(queue, { durable: true, ...(options.queueOptions ?? {}) });
        channel.sendToQueue(queue, this.toBuffer(payload), {
            persistent: true,
            ...(options.messageOptions ?? {}),
        });
    }

    async rpc(queue: string, payload: unknown, options: RpcRequestOptions = {}): Promise<Buffer> {
        const channel = await this.getChannel('rpc');
        await channel.assertQueue(queue, { durable: true, ...(options.queueOptions ?? {}) });
        const { queue: replyTo } = await channel.assertQueue('', { exclusive: true, ...(options.replyQueueOptions ?? {}) });
        const correlationId = randomUUID();
        const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT;

        return new Promise<Buffer>((resolve, reject) => {
            let timer: NodeJS.Timeout | undefined;
            let consumerTag: string | undefined;

            const clear = async () => {
                if (timer) {
                    clearTimeout(timer);
                }
                if (consumerTag) {
                    try {
                        await channel.cancel(consumerTag);
                    } catch (cancelError) {
                        this.log('debug', 'Failed to cancel reply consumer', cancelError);
                    }
                }
                try {
                    await channel.deleteQueue(replyTo);
                } catch (deleteError) {
                    this.log('debug', 'Failed to delete reply queue', deleteError);
                }
            };

            channel.consume(
                replyTo,
                async (msg) => {
                    if (!msg) {
                        return;
                    }
                    if (msg.properties.correlationId !== correlationId) {
                        return;
                    }
                    await clear();
                    resolve(msg.content);
                },
                { noAck: true }
            ).then(({ consumerTag: tag }) => {
                consumerTag = tag;
                timer = setTimeout(() => {
                    clear()
                        .then(() => reject(new Error(`RabbitMQ RPC request to ${queue} timed out after ${timeoutMs}ms`)))
                        .catch((cleanupError) => reject(cleanupError));
                }, timeoutMs);

                channel.sendToQueue(queue, this.toBuffer(payload), {
                    correlationId,
                    replyTo,
                    persistent: false,
                    ...(options.messageOptions ?? {}),
                });
            }).catch(async (consumeError) => {
                await clear();
                reject(consumeError);
            });
        });
    }

    async registerRpcConsumer(
        queue: string,
        handler: (msg: ConsumeMessage, channel: Channel) => Promise<RpcHandlerResult> | RpcHandlerResult,
        options: RpcConsumeOptions = {}
    ): Promise<void> {
        const channelKey = `consumer:${queue}`;
        const channel = await this.getChannel(channelKey, async (ch) => {
            if (options.prefetch) {
                await ch.prefetch(options.prefetch);
            }
        });

        await channel.assertQueue(queue, { durable: true, ...(options.queueOptions ?? {}) });

        await channel.consume(
            queue,
            async (msg) => {
                if (!msg) {
                    return;
                }
                try {
                    const result = await handler(msg, channel);
                    if (msg.properties.replyTo) {
                        channel.sendToQueue(
                            msg.properties.replyTo,
                            this.toBuffer(result ?? Buffer.alloc(0)),
                            { correlationId: msg.properties.correlationId }
                        );
                    }
                    if (!options.autoAck) {
                        channel.ack(msg);
                    }
                } catch (err) {
                    this.log('error', `RabbitMQ RPC handler failed for queue ${queue}`, err);
                    if (!options.autoAck) {
                        if (options.onError) {
                            await options.onError(err, msg, channel);
                        } else {
                            channel.nack(msg, false, false);
                        }
                    }
                }
            },
            {
                noAck: Boolean(options.autoAck),
                ...(options.consumerOptions ?? {}),
            }
        );
    }

    async close(): Promise<void> {
        const connection = this.connection;
        this.connection = undefined;
        this.channelCache.clear();
        this.channelPromises.clear();
        if (connection) {
            await connection.close().catch((error) => {
                this.log('debug', 'Error closing RabbitMQ connection', error);
            });
        }
    }

    private async getChannel(key: string, setup?: (channel: Channel) => Promise<void>): Promise<Channel> {
        const existing = this.channelCache.get(key);
        if (existing) {
            return existing;
        }

        let promise = this.channelPromises.get(key);
        if (!promise) {
            promise = this.createChannel(key, setup);
            this.channelPromises.set(key, promise);
        }

        try {
            const channel = await promise;
            this.channelCache.set(key, channel);
            return channel;
        } finally {
            this.channelPromises.delete(key);
        }
    }

    private async createChannel(key: string, setup?: (channel: Channel) => Promise<void>): Promise<Channel> {
        const connection = await this.getConnection();
        const channel = await connection.createChannel();
        channel.on('error', (error) => this.log('error', `RabbitMQ channel[${key}] error`, error));
        channel.on('close', () => {
            this.log('warn', `RabbitMQ channel[${key}] closed`);
            this.channelCache.delete(key);
        });
        if (setup) {
            await setup(channel);
        }
        return channel;
    }

    private async getConnection(): Promise<Connection> {
        if (this.connection) {
            return this.connection;
        }

        if (!this.connecting) {
            this.connecting = amqp.connect(this.options.url)
                .then((connection) => {
                    connection.on('error', (error) => {
                        this.log('error', 'RabbitMQ connection error', error);
                    });
                    connection.on('close', () => {
                        this.log('warn', 'RabbitMQ connection closed');
                        this.connection = undefined;
                        this.channelCache.clear();
                        if (this.options.reconnectDelayMs !== 0) {
                            const delay = this.options.reconnectDelayMs ?? DEFAULT_RECONNECT_DELAY;
                            setTimeout(() => {
                                this.getConnection().catch((err) => this.log('error', 'RabbitMQ reconnect failed', err));
                            }, delay);
                        }
                    });
                    this.connection = connection;
                    return connection;
                })
                .catch((error) => {
                    this.log('error', `RabbitMQ initial connection failed to ${this.options.url}`, error);
                    throw error;
                })
                .finally(() => {
                    this.connecting = undefined;
                });
        }

        return this.connecting;
    }

    private toBuffer(payload: unknown): Buffer {
        if (payload instanceof Buffer) {
            return payload;
        }
        if (typeof payload === 'string') {
            return Buffer.from(payload, 'utf8');
        }
        if (payload === undefined || payload === null) {
            return Buffer.alloc(0);
        }
        try {
            return Buffer.from(JSON.stringify(payload));
        } catch (error) {
            this.log('error', 'Failed to serialise payload for RabbitMQ', error);
            throw error;
        }
    }

    private log(level: keyof RabbitLogger, message: string, meta?: unknown) {
        const logger = this.options.logger ?? console;
        if (typeof logger[level] === 'function') {
            if (meta !== undefined) {
                logger[level](message, meta);
            } else {
                logger[level](message);
            }
        }
    }
}

export default RabbitMQClient;
