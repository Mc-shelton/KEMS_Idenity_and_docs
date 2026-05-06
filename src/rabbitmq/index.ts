import RabbitMQClient, {
    PublishOptions,
    RpcConsumeOptions,
    RpcHandlerResult,
    RpcRequestOptions,
} from './client';
import appConfig from '../config.ts';
import type { Channel, ConsumeMessage } from 'amqplib';

const rabbitClient = new RabbitMQClient({
    url: appConfig.rabbitmq.URI,
});

export async function sendMessageWithResponse(
    queue: string,
    message: unknown,
    options?: RpcRequestOptions,
): Promise<string> {
    const buffer = await rabbitClient.rpc(queue, message, {
        timeoutMs: options?.timeoutMs ?? appConfig.rabbitmq.RPC_TIMEOUT_MS,
        queueOptions: options?.queueOptions,
        messageOptions: options?.messageOptions,
        replyQueueOptions: options?.replyQueueOptions,
    });
    return buffer.toString();
}

export async function publishMessage(
    queue: string,
    message: unknown,
    options?: PublishOptions,
): Promise<void> {
    await rabbitClient.publish(queue, message, options);
}

export async function registerRpcConsumer(
    queue: string,
    handler: (msg: ConsumeMessage, channel: Channel) => Promise<RpcHandlerResult> | RpcHandlerResult,
    options?: RpcConsumeOptions,
): Promise<void> {
    await rabbitClient.registerRpcConsumer(queue, handler, options);
}

export function getRabbitClient(): RabbitMQClient {
    return rabbitClient;
}

export type { PublishOptions, RpcConsumeOptions, RpcHandlerResult, RpcRequestOptions };
