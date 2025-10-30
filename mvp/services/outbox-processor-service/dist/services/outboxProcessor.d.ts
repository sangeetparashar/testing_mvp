import { DatabaseService } from './databaseService';
import { KafkaService } from './kafkaService';
export interface OutboxEvent {
    id: string;
    aggregate_type: string;
    aggregate_id: string;
    event_type: string;
    event_data: any;
    status: string;
    created_at: Date;
    processed_at?: Date;
}
export declare class OutboxProcessor {
    private databaseService;
    private kafkaService;
    private isRunning;
    private pollInterval;
    private processedCount;
    private failedCount;
    private lastProcessedAt?;
    constructor(databaseService: DatabaseService, kafkaService: KafkaService);
    start(): Promise<void>;
    stop(): Promise<void>;
    private pollEvents;
    private processPendingEvents;
    private processEvent;
    private sleep;
    getProcessedCount(): number;
    getFailedCount(): number;
    getLastProcessedAt(): Date | undefined;
}
//# sourceMappingURL=outboxProcessor.d.ts.map