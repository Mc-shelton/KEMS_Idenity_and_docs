import Logger from '../startup/logger';
import { getRabbitClient } from '.';
import { registerIdentityRpcConsumers } from './consumers/identity.rpc';

const logger = new Logger('rabbitmq bootstrap');

let rabbitReady = false;

export async function bootstrapRabbitMQ(): Promise<void> {
  if (rabbitReady) {
    return;
  }

  await registerIdentityRpcConsumers();
  rabbitReady = true;
  logger.genLog('rabbitmq consumers bootstrapped');
}

export async function closeRabbitMQ(): Promise<void> {
  await getRabbitClient().close();
  rabbitReady = false;
  logger.genLog('rabbitmq connection closed');
}
