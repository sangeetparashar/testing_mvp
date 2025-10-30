import { Pool } from 'pg';
export interface OutboxEvent {
    id: string;
    aggregate_type: string;
    aggregate_id: string;
    event_type: string;
    event_data: any;
    created_at: Date;
    processed_at?: Date;
}
export declare class OutboxService {
    private pool;
    constructor(pool: Pool);
    writeEvent(aggregateType: string, aggregateId: string, eventType: string, eventData: any): Promise<void>;
    writeTradeCreatedEvent(tradeId: string, tradeData: any): Promise<void>;
    writeTradeCancelledEvent(tradeId: string, tradeData: any): Promise<void>;
    writeTradeExecutedEvent(tradeId: string, tradeData: any, executionPrice: number): Promise<void>;
}
//# sourceMappingURL=outboxService.d.ts.map