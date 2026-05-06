import { randomUUID } from 'crypto';
import { publishMessage } from '..';
import {
  EventEnvelope,
  IDENTITY_EVENT_QUEUE,
  IDENTITY_EVENTS,
  IdentityEventName,
} from '../contracts/identity.contracts';

export async function publishIdentityEvent<TPayload extends Record<string, unknown>>(
  event: IdentityEventName,
  payload: TPayload,
  correlationId?: string,
): Promise<void> {
  const envelope: EventEnvelope<TPayload> = {
    event,
    version: 'v1',
    timestamp: new Date().toISOString(),
    source: 'identity_service',
    correlation_id: correlationId ?? randomUUID(),
    payload,
  };

  await publishMessage(IDENTITY_EVENT_QUEUE, envelope);
}

export { IDENTITY_EVENTS };
