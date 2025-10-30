import { Pool, PoolClient } from 'pg';
import { OutboxEvent } from './outboxProcessor';
import { logger } from '../utils/logger';

export class DatabaseService {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME || 'momento',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    this.pool.on('error', (err) => {
      logger.error('Unexpected error on idle client', err);
    });
  }

  async getPendingEvents(limit: number = 100): Promise<OutboxEvent[]> {
    const client = await this.pool.connect();
    
    try {
      const query = `
        SELECT id, aggregate_type, aggregate_id, event_type, event_data, status, created_at, processed_at
        FROM outbox_events 
        WHERE status = 'pending' 
        ORDER BY created_at ASC 
        LIMIT $1
      `;
      
      const result = await client.query(query, [limit]);
      return result.rows.map(row => ({
        ...row,
        created_at: new Date(row.created_at),
        processed_at: row.processed_at ? new Date(row.processed_at) : undefined
      }));
    } finally {
      client.release();
    }
  }

  async markEventAsProcessed(eventId: string): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      const query = `
        UPDATE outbox_events 
        SET status = 'processed', processed_at = NOW() 
        WHERE id = $1
      `;
      
      await client.query(query, [eventId]);
      logger.info(`Marked event ${eventId} as processed`);
    } finally {
      client.release();
    }
  }

  async markEventAsFailed(eventId: string, error: string): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      const query = `
        UPDATE outbox_events 
        SET status = 'failed', processed_at = NOW() 
        WHERE id = $1
      `;
      
      await client.query(query, [eventId]);
      logger.error(`Marked event ${eventId} as failed: ${error}`);
    } finally {
      client.release();
    }
  }

  async getEventStats(): Promise<{
    pending: number;
    processed: number;
    failed: number;
  }> {
    const client = await this.pool.connect();
    
    try {
      const query = `
        SELECT 
          COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending,
          COUNT(CASE WHEN status = 'processed' THEN 1 END) as processed,
          COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed
        FROM outbox_events
      `;
      
      const result = await client.query(query);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async cleanupOldProcessedEvents(daysToKeep: number = 30): Promise<number> {
    const client = await this.pool.connect();
    
    try {
      const query = `
        DELETE FROM outbox_events 
        WHERE status = 'processed' 
        AND processed_at < NOW() - INTERVAL '${daysToKeep} days'
      `;
      
      const result = await client.query(query);
      logger.info(`Cleaned up ${result.rowCount} old processed events`);
      return result.rowCount || 0;
    } finally {
      client.release();
    }
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
} 