export interface KafkaEvent {
    topic: string;
    key: string;
    value: any;
}
export declare class KafkaService {
    private kafka;
    private producer;
    constructor();
    connect(): Promise<void>;
    disconnect(): Promise<void>;
    publishEvent(event: KafkaEvent): Promise<void>;
    publishBatch(events: KafkaEvent[]): Promise<void>;
    healthCheck(): Promise<boolean>;
}
//# sourceMappingURL=kafkaService.d.ts.map