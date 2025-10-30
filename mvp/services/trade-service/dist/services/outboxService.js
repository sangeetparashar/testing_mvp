"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OutboxService = void 0;
const uuid_1 = require("uuid");
class OutboxService {
    constructor(pool) {
        this.pool = pool;
    }
    async writeEvent(aggregateType, aggregateId, eventType, eventData) {
        const event = {
            id: (0, uuid_1.v4)(),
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
    async writeTradeCreatedEvent(tradeId, tradeData) {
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
    async writeTradeCancelledEvent(tradeId, tradeData) {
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
    async writeTradeExecutedEvent(tradeId, tradeData, executionPrice) {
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
exports.OutboxService = OutboxService;
//# sourceMappingURL=outboxService.js.map