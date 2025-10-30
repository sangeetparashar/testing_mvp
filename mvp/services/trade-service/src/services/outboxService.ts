import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';

export interface OutboxEvent {
  id: string;
  aggregate_type: string;
  aggregate_id: string;
  event_type: string;
  event_data: any;
  created_at: Date;
  processed_at?: Date;
}

export class OutboxService {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async writeEvent(
    aggregateType: string,
    aggregateId: string,
    eventType: string,
    eventData: any
  ): Promise<void> {
    const event: OutboxEvent = {
      id: uuidv4(),
      aggregate_type: aggregateType,
      aggregate_id: aggregateId,
      event_type: eventType,
      event_data: eventData,
      created_at: new Date()
    };

    const query = `
      INSERT INTO outbox_events (id, aggregate_type, aggregate_id, event_type, event_data, created_at)
      VALUES ($1, $2, $3, $4, $5, $6)
    `;

    await this.pool.query(query, [
      event.id,
      event.aggregate_type,
      event.aggregate_id,
      event.event_type,
      JSON.stringify(event.event_data),
      event.created_at
    ]);
  }

  async writeTradeCreatedEvent(tradeId: string, tradeData: any): Promise<void> {
    await this.writeEvent('Trade', tradeId, 'TradeCreated', {
      tradeId,
      userId: tradeData.userId,
      marketId: tradeData.marketId,
      side: tradeData.side,
      amount: tradeData.amount,
      price: tradeData.price,
      status: tradeData.status,
      createdAt: tradeData.createdAt
    });
  }

  async writeTradeCancelledEvent(tradeId: string, tradeData: any): Promise<void> {
    await this.writeEvent('Trade', tradeId, 'TradeCancelled', {
      tradeId,
      userId: tradeData.userId,
      marketId: tradeData.marketId,
      side: tradeData.side,
      amount: tradeData.amount,
      price: tradeData.price,
      status: 'cancelled',
      cancelledAt: new Date()
    });
  }

  async writeTradeExecutedEvent(tradeId: string, tradeData: any, executionPrice: number): Promise<void> {
    await this.writeEvent('Trade', tradeId, 'TradeExecuted', {
      tradeId,
      userId: tradeData.userId,
      marketId: tradeData.marketId,
      side: tradeData.side,
      amount: tradeData.amount,
      requestedPrice: tradeData.price,
      executionPrice,
      executedAt: new Date()
    });
  }
} 