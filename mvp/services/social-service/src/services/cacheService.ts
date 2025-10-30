import Redis from 'ioredis';
import { logger } from '../utils/logger';

export class CacheService {
  private redis: Redis;
  private readonly DEFAULT_TTL = 3600; // 1 hour

  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD,
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
    });

    this.redis.on('error', (error) => {
      logger.error('Redis connection error:', error);
    });

    this.redis.on('connect', () => {
      logger.info('Connected to Redis');
    });
  }

  /**
   * Set a key-value pair in cache
   */
  async set(key: string, value: any, ttl: number = this.DEFAULT_TTL): Promise<void> {
    try {
      const serializedValue = JSON.stringify(value);
      await this.redis.setex(key, ttl, serializedValue);
      logger.debug(`Cache set: ${key}`);
    } catch (error) {
      logger.error(`Failed to set cache key ${key}:`, error);
    }
  }

  /**
   * Get a value from cache
   */
  async get(key: string): Promise<any | null> {
    try {
      const value = await this.redis.get(key);
      if (value) {
        logger.debug(`Cache hit: ${key}`);
        return JSON.parse(value);
      }
      logger.debug(`Cache miss: ${key}`);
      return null;
    } catch (error) {
      logger.error(`Failed to get cache key ${key}:`, error);
      return null;
    }
  }

  /**
   * Delete a key from cache
   */
  async delete(key: string): Promise<void> {
    try {
      await this.redis.del(key);
      logger.debug(`Cache deleted: ${key}`);
    } catch (error) {
      logger.error(`Failed to delete cache key ${key}:`, error);
    }
  }

  /**
   * Delete multiple keys matching a pattern
   */
  async deletePattern(pattern: string): Promise<void> {
    try {
      const keys = await this.redis.keys(pattern);
      if (keys.length > 0) {
        await this.redis.del(...keys);
        logger.debug(`Cache deleted pattern: ${pattern} (${keys.length} keys)`);
      }
    } catch (error) {
      logger.error(`Failed to delete cache pattern ${pattern}:`, error);
    }
  }

  /**
   * Cache user profile
   */
  async cacheUserProfile(userId: string, profile: any): Promise<void> {
    const key = `user:profile:${userId}`;
    await this.set(key, profile, 1800); // 30 minutes
  }

  /**
   * Get cached user profile
   */
  async getCachedUserProfile(userId: string): Promise<any | null> {
    const key = `user:profile:${userId}`;
    return await this.get(key);
  }

  /**
   * Cache user posts
   */
  async cacheUserPosts(userId: string, posts: any[]): Promise<void> {
    const key = `user:posts:${userId}`;
    await this.set(key, posts, 900); // 15 minutes
  }

  /**
   * Get cached user posts
   */
  async getCachedUserPosts(userId: string): Promise<any[] | null> {
    const key = `user:posts:${userId}`;
    return await this.get(key);
  }

  /**
   * Cache trending tokens
   */
  async cacheTrendingTokens(tokens: any[]): Promise<void> {
    const key = 'trending:tokens';
    await this.set(key, tokens, 300); // 5 minutes
  }

  /**
   * Get cached trending tokens
   */
  async getCachedTrendingTokens(): Promise<any[] | null> {
    const key = 'trending:tokens';
    return await this.get(key);
  }

  /**
   * Cache feed data
   */
  async cacheFeed(userId: string, feed: any[]): Promise<void> {
    const key = `feed:${userId}`;
    await this.set(key, feed, 600); // 10 minutes
  }

  /**
   * Get cached feed
   */
  async getCachedFeed(userId: string): Promise<any[] | null> {
    const key = `feed:${userId}`;
    return await this.get(key);
  }

  /**
   * Invalidate user-related cache
   */
  async invalidateUserCache(userId: string): Promise<void> {
    const patterns = [
      `user:profile:${userId}`,
      `user:posts:${userId}`,
      `feed:${userId}`,
      `user:followers:${userId}`,
      `user:following:${userId}`
    ];

    for (const pattern of patterns) {
      await this.deletePattern(pattern);
    }
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.redis.ping();
      return true;
    } catch (error) {
      logger.error('Redis health check failed:', error);
      return false;
    }
  }

  /**
   * Close Redis connection
   */
  async close(): Promise<void> {
    await this.redis.quit();
  }
} 