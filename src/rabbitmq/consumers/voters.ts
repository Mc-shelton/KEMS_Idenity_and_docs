import amqp, { Channel } from 'amqplib';
import appConfig from '../../config.ts';
import Logger from '../../startup/logger';

const logger = new Logger('voters broker setup');

const VOTERS_REQUEST_QUEUE = 'voters_request';
const VOTERS_RESULT_QUEUE = 'voters_request_result';

export async function brokerRouteSetup(chann: Channel) {
  // initialize logger (if supported by logger implementation)
  const dynamicLogger = logger as unknown as { initialize?: (channel: Channel) => void };
  if (typeof dynamicLogger.initialize === 'function') {
    dynamicLogger.initialize(chann);
  }

  console.log('setting up queues...');

  // dead letter + metrics exchanges
  await chann.assertExchange('error_dlx', 'fanout', { durable: true });
  await chann.assertExchange('metrics', 'fanout', { durable: true });

  // dead letter queue
  await chann.assertQueue('dlq', { durable: true });
  await chann.bindQueue('dlq', 'error_dlx', '');

  // metrics queue
  await chann.assertQueue('transactions', { durable: true });
  await chann.bindQueue('transactions', 'metrics', '');

  // voters queues
  await chann.assertQueue(VOTERS_REQUEST_QUEUE, {
    durable: true,
    deadLetterExchange: 'error_dlx',
    deadLetterRoutingKey: VOTERS_REQUEST_QUEUE,
  });

  await chann.assertQueue(VOTERS_RESULT_QUEUE, {
    durable: true,
    deadLetterExchange: 'error_dlx',
    deadLetterRoutingKey: VOTERS_RESULT_QUEUE,
  });

  await chann.consume(VOTERS_RESULT_QUEUE, (msg) => {
    if (msg !== null) {
      try {
        const payload = JSON.parse(msg.content.toString());
        logger.genLog(
          `received msg from '${VOTERS_RESULT_QUEUE}'`,
          JSON.stringify(payload),
          'SERVER',
          'LOG',
        );
      } catch (error: any) {
        logger.genError(error?.message ?? 'failed to parse voters result payload');
      } finally {
        chann.ack(msg);
      }
    } else {
      console.log('Consumer cancelled by server');
    }
  });

  return chann;
}

export async function setupVotersBrokerRoutes() {
  const connection = await amqp.connect(appConfig.rabbitmq.URI);
  const channel = await connection.createChannel();
  await brokerRouteSetup(channel);
  return { connection, channel };
}
