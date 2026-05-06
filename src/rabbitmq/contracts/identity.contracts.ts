export const IDENTITY_RPC_QUEUES = {
  USER_BY_ID: 'identity.rpc.user.by_id',
  USERS_BY_BULK_ID: 'identity.rpc.user.bulk_by_id',
  VERIFY_TOKEN: 'identity.rpc.auth.verify_token',
  FINANCE_APPROVERS: 'identity.rpc.approvers.finance',
} as const;

export const IDENTITY_EVENT_QUEUE = 'identity.events';

export const IDENTITY_EVENTS = {
  USER_CREATED: 'identity.user.created.v1',
  USER_DELETED: 'identity.user.deleted.v1',
  LOGIN_REQUESTED: 'identity.auth.login.requested.v1',
  OTP_REQUESTED: 'identity.auth.otp.requested.v1',
  OTP_VERIFIED: 'identity.auth.otp.verified.v1',
} as const;

export type IdentityEventName = (typeof IDENTITY_EVENTS)[keyof typeof IDENTITY_EVENTS];

export interface EventEnvelope<TPayload = Record<string, unknown>> {
  event: IdentityEventName;
  version: 'v1';
  timestamp: string;
  source: 'identity_service';
  correlation_id: string;
  payload: TPayload;
}
