import { db } from './database';
import { logger } from '../utils/logger';

export interface OutboxEvent {
  aggregate_type: string;
  aggregate_id: string;
  event_type: string;
  event_data: any;
}

export class OutboxService {
  /**
   * Write an event to the outbox table
   */
  static async writeEvent(event: OutboxEvent): Promise<void> {
    try {
      const query = `
        INSERT INTO outbox_events (aggregate_type, aggregate_id, event_type, event_data, status)
        VALUES ($1, $2, $3, $4, 'pending')
      `;
      
      await db.query(query, [
        event.aggregate_type,
        event.aggregate_id,
        event.event_type,
        JSON.stringify(event.event_data)
      ]);

      logger.info(`Event written to outbox: ${event.event_type} for ${event.aggregate_type}:${event.aggregate_id}`);
    } catch (error) {
      logger.error('Failed to write event to outbox:', error);
      throw error;
    }
  }

  /**
   * Write user-related events
   */
  static async writeUserEvent(userId: string, eventType: string, eventData: any): Promise<void> {
    await this.writeEvent({
      aggregate_type: 'user',
      aggregate_id: userId,
      event_type: eventType,
      event_data: eventData
    });
  }

  /**
   * Write authentication events
   */
  static async writeAuthEvent(userId: string, eventType: string, eventData: any): Promise<void> {
    await this.writeEvent({
      aggregate_type: 'auth',
      aggregate_id: userId,
      event_type: eventType,
      event_data: eventData
    });
  }

  /**
   * Write KYC events
   */
  static async writeKYCEvent(userId: string, eventType: string, eventData: any): Promise<void> {
    await this.writeEvent({
      aggregate_type: 'kyc',
      aggregate_id: userId,
      event_type: eventType,
      event_data: eventData
    });
  }
} 