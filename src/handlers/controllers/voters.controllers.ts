import { Response } from 'express';
import { randomUUID } from 'crypto';
import Logger from '../../startup/logger';
import { IRequest } from '../../types/service.interface';
import { errorEnums } from '../types';
import { publishMessage } from '../../rabbitmq';
import appConfig from '../../config.ts';

const logger = new Logger('voters controller');

const VOTERS_REQUEST_QUEUE = 'voters_request';

const requestVoters = async (req: IRequest, res: Response) => {
  const actor = req.user;
  if (!actor) {
    return res.status(403).json({ message: errorEnums.PROFILE });
  }

  const requestId =
    (req.headers['x-request-id'] as string | undefined) ??
    (req.headers['x-correlation-id'] as string | undefined) ??
    randomUUID();

  try {
    const payload = {
      request_id: requestId,
      actor_id: actor.id,
      actor_email: actor.email,
      challenge: appConfig.app.API_KEY,
      filters: req.body ?? {},
    };

    logger.genLog(
      `sending voters request to '${VOTERS_REQUEST_QUEUE}' queue`,
      requestId,
      'SERVER',
      'LOG',
    );

    await publishMessage(VOTERS_REQUEST_QUEUE, payload);

    return res.status(202).json({
      message: 'voters request queued',
      request_id: requestId,
      queued: true,
    });
  } catch (error: any) {
    logger.genError(error?.message ?? 'failed to queue voters request', requestId, 'ERROR', 'SERVER');
    return res.status(500).json({ message: errorEnums.SERVER });
  }
};

export { requestVoters };
