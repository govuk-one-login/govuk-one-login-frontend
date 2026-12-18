import type { SQSClient } from "@aws-sdk/client-sqs";
import type { Events as _Events } from "@govuk-one-login/event-catalogue";

export type Events = _Events;
export type EventKey = keyof Events;
export type UnknownEvent = { event_name: string };

export type Options = { sqsClient?: SQSClient; logParams?: string[] };
