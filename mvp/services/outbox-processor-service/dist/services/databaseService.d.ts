import { OutboxEvent } from './outboxProcessor';
export declare class DatabaseService {
    private pool;
    constructor();
    getPendingEvents(limit?: number): Promise<OutboxEvent[]>;
    markEventAsProcessed(eventId: string): Promise<void>;
    markEventAsFailed(eventId: string, error: string): Promise<void>;
    getEventStats(): Promise<{
        pending: number;
        processed: number;
        failed: number;
    }>;
    cleanupOldProcessedEvents(daysToKeep?: number): Promise<number>;
    close(): Promise<void>;
}
//# sourceMappingURL=databaseService.d.ts.map