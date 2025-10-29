export interface DomainEvent {
  type: string;
  timestamp: Date;
  data: Record<string, any>;
}

export interface StartupVerifiedEvent extends DomainEvent {
  type: 'StartupVerified';
  data: {
    startupId: string;
    verifiedBy: string;
  };
}

export interface SubmissionApprovedEvent extends DomainEvent {
  type: 'SubmissionApproved';
  data: {
    submissionId: string;
    userId: string;
    taskId: string;
    rewardPoints: number;
    rewardCashCents?: number;
  };
}

export interface SubmissionRejectedEvent extends DomainEvent {
  type: 'SubmissionRejected';
  data: {
    submissionId: string;
    reason?: string;
  };
}

export type EventType = StartupVerifiedEvent | SubmissionApprovedEvent | SubmissionRejectedEvent;

export interface EventEmitter {
  emit(event: EventType): Promise<void>;
  subscribe(eventType: string, handler: (event: DomainEvent) => Promise<void>): void;
}