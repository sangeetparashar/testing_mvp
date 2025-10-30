"use strict";
// import { Pool, PoolConfig } from 'pg';
// import { logger } from '../utils/logger';
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDatabase = connectDatabase;
exports.getPool = getPool;
exports.closeDatabase = closeDatabase;
exports.query = query;
exports.transaction = transaction;
let pool;
// export async function connectDatabase() { return Promise.resolve(); }
async function connectDatabase() { return Promise.resolve(); }
function getPool() {
    if (!pool) {
        throw new Error('Database not initialized. Call connectDatabase() first.');
    }
    return pool;
}
async function closeDatabase() {
    if (pool) {
        await pool.end();
        // logger.info('Database connection pool closed');
    }
}
// Database query helper with error handling
async function query(text, params) {
    const client = await pool.connect();
    try {
        const result = await client.query(text, params);
        return result;
    }
    catch (error) {
        // logger.error('Database query error', { error, text, params });
        throw error;
    }
    finally {
        client.release();
    }
}
// Transaction helper
async function transaction(callback) {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const result = await callback(client);
        await client.query('COMMIT');
        return result;
    }
    catch (error) {
        await client.query('ROLLBACK');
        // logger.error('Transaction error', { error });
        throw error;
    }
    finally {
        client.release();
    }
}
