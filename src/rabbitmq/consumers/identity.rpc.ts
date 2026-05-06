import type { ConsumeMessage } from 'amqplib';
import { User } from '@prisma/client';
import { registerRpcConsumer } from '..';
import { userService } from '../../handlers/services';
import { userRepository } from '../../handlers/repositories';
import { authLayer } from '../../services_layer/auth';
import { prismaClient } from '../../prisma';
import Logger from '../../startup/logger';
import { IDENTITY_RPC_QUEUES } from '../contracts/identity.contracts';

const logger = new Logger('identity rpc consumers');
const LEGACY_RPC_QUEUES = {
  USER_BY_ID: 'user_by_id',
  USERS_BY_BULK_EMAIL: 'user_by_bulk',
  USERS_BY_BULK_ID: 'user_by_bulk_by_id',
  FINANCE_APPROVERS: 'app_by_id',
} as const;

function parseMessage<TPayload>(msg: ConsumeMessage): TPayload {
  const raw = msg.content.toString();

  try {
    return JSON.parse(raw) as TPayload;
  } catch {
    return raw as TPayload;
  }
}

function sanitizeUser(user: User | null): Omit<User, 'password'> | null {
  if (!user) {
    return null;
  }

  const { password, ...safeUser } = user;
  return safeUser;
}

export async function registerIdentityRpcConsumers(): Promise<void> {
  const userByIdHandler = async (msg: ConsumeMessage) => {
    const payload = parseMessage<{ userId: string }>(msg);
    const user = await userService.getUser(payload.userId);
    return JSON.stringify({ status: true, data: sanitizeUser(user) });
  };

  await registerRpcConsumer(IDENTITY_RPC_QUEUES.USER_BY_ID, userByIdHandler);
  await registerRpcConsumer(LEGACY_RPC_QUEUES.USER_BY_ID, async (msg: ConsumeMessage) => {
    const payload = parseMessage<string>(msg);
    const user = await userService.getUser(payload);
    return JSON.stringify(sanitizeUser(user));
  });

  const bulkUsersHandler = async (msg: ConsumeMessage) => {
    const payload = parseMessage<{ userIds: string[] }>(msg);
    const users = await prismaClient.user.findMany({
      where: {
        id: {
          in: payload.userIds,
        },
      },
    });

    const safeUsers = users.map((user) => {
      const { password, ...safeUser } = user;
      return safeUser;
    });

    return JSON.stringify({ status: true, data: safeUsers });
  };

  await registerRpcConsumer(IDENTITY_RPC_QUEUES.USERS_BY_BULK_ID, bulkUsersHandler);
  await registerRpcConsumer(LEGACY_RPC_QUEUES.USERS_BY_BULK_ID, async (msg: ConsumeMessage) => {
    const payload = parseMessage<string[]>(msg);
    const users = await prismaClient.user.findMany({
      where: {
        id: {
          in: payload,
        },
      },
    });
    const safeUsers = users.map((user) => {
      const { password, ...safeUser } = user;
      return safeUser;
    });
    return JSON.stringify(safeUsers);
  });

  await registerRpcConsumer(LEGACY_RPC_QUEUES.USERS_BY_BULK_EMAIL, async (msg: ConsumeMessage) => {
    const payload = parseMessage<string[]>(msg);
    const users = await prismaClient.user.findMany({
      where: {
        email: {
          in: payload,
        },
      },
    });

    const safeUsers = users.map((user) => {
      const { password, ...safeUser } = user;
      return safeUser;
    });

    return JSON.stringify(safeUsers);
  });

  await registerRpcConsumer(IDENTITY_RPC_QUEUES.VERIFY_TOKEN, async (msg: ConsumeMessage) => {
    const payload = parseMessage<{ token: string }>(msg);
    const response = await authLayer.verifyToken(payload.token);

    if (!response.status) {
      return JSON.stringify({ status: false, message: response.message ?? 'invalid token' });
    }

    const safeUser = sanitizeUser(response.user ?? null);
    return JSON.stringify({ status: true, data: safeUser });
  });

  const financeApproversHandler = async () => {
    const users = await userRepository.getFinanceUsers();
    return JSON.stringify({ status: true, data: users });
  };

  await registerRpcConsumer(IDENTITY_RPC_QUEUES.FINANCE_APPROVERS, financeApproversHandler);
  await registerRpcConsumer(LEGACY_RPC_QUEUES.FINANCE_APPROVERS, async () => {
    const users = await userRepository.getFinanceUsers();
    return JSON.stringify(users);
  });

  logger.genLog('identity rpc consumers registered');
}
