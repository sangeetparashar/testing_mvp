"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseService = void 0;
const pg_1 = require("pg");
const logger_1 = require("../utils/logger");
class DatabaseService {
    constructor() {
        this.pool = new pg_1.Pool({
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
            logger_1.logger.error('Unexpected error on idle client', err);
        });
    }
    async getPendingEvents(limit = 100) {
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
        }
        finally {
            client.release();
        }
    }
    async markEventAsProcessed(eventId) {
        const client = await this.pool.connect();
        try {
            const query = `
        UPDATE outbox_events 
        SET status = 'processed', processed_at = NOW() 
        WHERE id = $1
      `;
            await client.query(query, [eventId]);
            logger_1.logger.info(`Marked event ${eventId} as processed`);
        }
        finally {
            client.release();
        }
    }
    async markEventAsFailed(eventId, error) {
        const client = await this.pool.connect();
        try {
            const query = `
        UPDATE outbox_events 
        SET status = 'failed', processed_at = NOW() 
        WHERE id = $1
      `;
            await client.query(query, [eventId]);
            logger_1.logger.error(`Marked event ${eventId} as failed: ${error}`);
        }
        finally {
            client.release();
        }
    }
    async getEventStats() {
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
        }
        finally {
            client.release();
        }
    }
    async cleanupOldProcessedEvents(daysToKeep = 30) {
        const client = await this.pool.connect();
        try {
            const query = `
        DELETE FROM outbox_events 
        WHERE status = 'processed' 
        AND processed_at < NOW() - INTERVAL '${daysToKeep} days'
      `;
            const result = await client.query(query);
            logger_1.logger.info(`Cleaned up ${result.rowCount} old processed events`);
            return result.rowCount || 0;
        }
        finally {
            client.release();
        }
    }
    async close() {
        await this.pool.end();
    }
}
exports.DatabaseService = DatabaseService;
//# sourceMappingURL=databaseService.js.map