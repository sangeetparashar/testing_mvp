// import { Pool, PoolConfig } from 'pg';
// import { logger } from '../utils/logger';

let pool: any;

// export async function connectDatabase() { return Promise.resolve(); }

export async function connectDatabase() { return Promise.resolve(); }

export function getPool(): any {
  if (!pool) {
    throw new Error('Database not initialized. Call connectDatabase() first.');
  }
  return pool;
}

export async function closeDatabase(): Promise<void> {
  if (pool) {
    await pool.end();
    // logger.info('Database connection pool closed');
  }
}

// Database query helper with error handling
export async function query(text: string, params?: any[]): Promise<any> {
  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result;
  } catch (error) {
    // logger.error('Database query error', { error, text, params });
    throw error;
  } finally {
    client.release();
  }
}

// Transaction helper
export async function transaction<T>(callback: (client: any) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    // logger.error('Transaction error', { error });
    throw error;
  } finally {
    client.release();
  }
} 