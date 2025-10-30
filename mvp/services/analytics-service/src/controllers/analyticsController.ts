import { Router, Request, Response } from 'express';

const router = Router();

// @ts-ignore - Suppress all TypeScript warnings for this file
// Mock analytics data
const analyticsData = new Map<string, any>();

// Mock event types
const EVENT_TYPES = {
  USER_SIGNUP: 'user_signup',
  USER_LOGIN: 'user_login',
  TOKEN_CREATED: 'token_created',
  TOKEN_TRADED: 'token_traded',
  PRESALE_CREATED: 'presale_created',
  PRESALE_PARTICIPATED: 'presale_participated',
  POST_CREATED: 'post_created',
  POST_LIKED: 'post_liked',
  POST_SHARED: 'post_shared',
  WALLET_CREATED: 'wallet_created',
  KYC_COMPLETED: 'kyc_completed',
};

/**
 * Track analytics event
 * POST /api/v1/analytics/track
 */
router.post('/track', async (req: Request, res: Response) => {
  try {
    const { eventType, userId, data, timestamp } = req.body;

    if (!eventType) {
      return res.status(400).json({
        success: false,
        error: 'Event type is required',
      });
    }

    // Generate event ID
    const eventId = `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create event record
    const event = {
      id: eventId,
      eventType,
      userId,
      data: data || {},
      timestamp: timestamp || new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    // Store event (in production, this would go to a database)
    const userEvents = analyticsData.get(userId) || [];
    userEvents.push(event);
    analyticsData.set(userId, userEvents);

    res.status(201).json({
      success: true,
      data: {
        eventId: event.id,
        eventType: event.eventType,
        timestamp: event.timestamp,
      },
    });
  } catch (error) {
    console.error('Track event error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to track event',
    });
  }
});

/**
 * Get user analytics
 * GET /api/v1/analytics/user/:userId
 */
router.get('/user/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { startDate, endDate, eventType } = req.query;

    const userEvents = analyticsData.get(userId) || [];

    // Filter by date range
    let filteredEvents = userEvents;
    if (startDate || endDate) {
      filteredEvents = userEvents.filter((event) => {
        const eventDate = new Date(event.timestamp);
        const start = startDate ? new Date(startDate as string) : new Date(0);
        const end = endDate ? new Date(endDate as string) : new Date();
        return eventDate >= start && eventDate <= end;
      });
    }

    // Filter by event type
    if (eventType) {
      filteredEvents = filteredEvents.filter((event) => event.eventType === eventType);
    }

    // Group events by type
    const eventsByType = new Map();
    for (const event of filteredEvents) {
      if (!eventsByType.has(event.eventType)) {
        eventsByType.set(event.eventType, []);
      }
      eventsByType.get(event.eventType).push(event);
    }

    // Calculate metrics
    const metrics = {
      totalEvents: filteredEvents.length,
      eventsByType: Object.fromEntries(
        Array.from(eventsByType.entries()).map(([type, events]) => [type, events.length])
      ),
      lastActivity: filteredEvents.length > 0 ? 
        new Date(Math.max(...filteredEvents.map(e => new Date(e.timestamp).getTime()))) : null,
      firstActivity: filteredEvents.length > 0 ?
        new Date(Math.min(...filteredEvents.map(e => new Date(e.timestamp).getTime()))) : null,
    };

    res.json({
      success: true,
      data: {
        userId,
        metrics,
        events: filteredEvents.slice(-50), // Last 50 events
      },
    });
  } catch (error) {
    console.error('Get user analytics error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get user analytics',
    });
  }
});

/**
 * Get platform analytics
 * GET /api/v1/analytics/platform
 */
router.get('/platform', async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;

    // Collect all events
    const allEvents = [];
    for (const userEvents of analyticsData.values()) {
      allEvents.push(...userEvents);
    }

    // Filter by date range
    let filteredEvents = allEvents;
    if (startDate || endDate) {
      filteredEvents = allEvents.filter((event) => {
        const eventDate = new Date(event.timestamp);
        const start = startDate ? new Date(startDate as string) : new Date(0);
        const end = endDate ? new Date(endDate as string) : new Date();
        return eventDate >= start && eventDate <= end;
      });
    }

    // Group events by type
    const eventsByType = new Map();
    for (const event of filteredEvents) {
      if (!eventsByType.has(event.eventType)) {
        eventsByType.set(event.eventType, []);
      }
      eventsByType.get(event.eventType).push(event);
    }

    // Calculate platform metrics
    const uniqueUsers = new Set(filteredEvents.map(e => e.userId)).size;
    const totalEvents = filteredEvents.length;

    const platformMetrics = {
      totalUsers: uniqueUsers,
      totalEvents,
      eventsByType: Object.fromEntries(
        Array.from(eventsByType.entries()).map(([type, events]) => [type, events.length])
      ),
      averageEventsPerUser: uniqueUsers > 0 ? totalEvents / uniqueUsers : 0,
      topEventTypes: Array.from(eventsByType.entries())
        .sort((a, b) => b[1].length - a[1].length)
        .slice(0, 5)
        .map(([type, events]) => ({ type, count: events.length })),
    };

    res.json({
      success: true,
      data: {
        metrics: platformMetrics,
        period: {
          startDate: startDate || 'all',
          endDate: endDate || 'all',
        },
      },
    });
  } catch (error) {
    console.error('Get platform analytics error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get platform analytics',
    });
  }
});

/**
 * Get token analytics
 * GET /api/v1/analytics/token/:tokenSymbol
 */
router.get('/token/:tokenSymbol', async (req: Request, res: Response) => {
  try {
    const { tokenSymbol } = req.params;
    const { startDate, endDate } = req.query;

    // Collect all events
    const allEvents = [];
    for (const userEvents of analyticsData.values()) {
      allEvents.push(...userEvents);
    }

    // Filter events related to this token
    let tokenEvents = allEvents.filter((event) => {
      return event.data.tokenSymbol === tokenSymbol || 
             event.data.tokenAddress === tokenSymbol ||
             event.eventType === EVENT_TYPES.TOKEN_CREATED ||
             event.eventType === EVENT_TYPES.TOKEN_TRADED;
    });

    // Filter by date range
    if (startDate || endDate) {
      tokenEvents = tokenEvents.filter((event) => {
        const eventDate = new Date(event.timestamp);
        const start = startDate ? new Date(startDate as string) : new Date(0);
        const end = endDate ? new Date(endDate as string) : new Date();
        return eventDate >= start && eventDate <= end;
      });
    }

    // Group events by type
    const eventsByType = new Map();
    for (const event of tokenEvents) {
      if (!eventsByType.has(event.eventType)) {
        eventsByType.set(event.eventType, []);
      }
      eventsByType.get(event.eventType).push(event);
    }

    // Calculate token metrics
    const uniqueUsers = new Set(tokenEvents.map(e => e.userId)).size;
    const totalEvents = tokenEvents.length;

    const tokenMetrics = {
      tokenSymbol,
      totalEvents,
      uniqueUsers,
      eventsByType: Object.fromEntries(
        Array.from(eventsByType.entries()).map(([type, events]) => [type, events.length])
      ),
      averageEventsPerUser: uniqueUsers > 0 ? totalEvents / uniqueUsers : 0,
      lastActivity: tokenEvents.length > 0 ? 
        new Date(Math.max(...tokenEvents.map(e => new Date(e.timestamp).getTime()))) : null,
      firstActivity: tokenEvents.length > 0 ?
        new Date(Math.min(...tokenEvents.map(e => new Date(e.timestamp).getTime()))) : null,
    };

    res.json({
      success: true,
      data: {
        metrics: tokenMetrics,
        events: tokenEvents.slice(-20), // Last 20 events
      },
    });
  } catch (error) {
    console.error('Get token analytics error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get token analytics',
    });
  }
});

/**
 * Get creator analytics
 * GET /api/v1/analytics/creator/:creatorId
 */
router.get('/creator/:creatorId', async (req: Request, res: Response) => {
  try {
    const { creatorId } = req.params;
    const { startDate, endDate } = req.query;

    // Collect all events
    const allEvents = [];
    for (const userEvents of analyticsData.values()) {
      allEvents.push(...userEvents);
    }

    // Filter events related to this creator
    let creatorEvents = allEvents.filter((event) => {
      return event.userId === creatorId || 
             event.data.creatorId === creatorId ||
             event.eventType === EVENT_TYPES.TOKEN_CREATED ||
             event.eventType === EVENT_TYPES.POST_CREATED;
    });

    // Filter by date range
    if (startDate || endDate) {
      creatorEvents = creatorEvents.filter((event) => {
        const eventDate = new Date(event.timestamp);
        const start = startDate ? new Date(startDate as string) : new Date(0);
        const end = endDate ? new Date(endDate as string) : new Date();
        return eventDate >= start && eventDate <= end;
      });
    }

    // Group events by type
    const eventsByType = new Map();
    for (const event of creatorEvents) {
      if (!eventsByType.has(event.eventType)) {
        eventsByType.set(event.eventType, []);
      }
      eventsByType.get(event.eventType).push(event);
    }

    // Calculate creator metrics
    const totalEvents = creatorEvents.length;

    const creatorMetrics = {
      creatorId,
      totalEvents,
      eventsByType: Object.fromEntries(
        Array.from(eventsByType.entries()).map(([type, events]) => [type, events.length])
      ),
      lastActivity: creatorEvents.length > 0 ? 
        new Date(Math.max(...creatorEvents.map(e => new Date(e.timestamp).getTime()))) : null,
      firstActivity: creatorEvents.length > 0 ?
        new Date(Math.min(...creatorEvents.map(e => new Date(e.timestamp).getTime()))) : null,
      engagement: {
        postsCreated: eventsByType.get(EVENT_TYPES.POST_CREATED)?.length || 0,
        tokensCreated: eventsByType.get(EVENT_TYPES.TOKEN_CREATED)?.length || 0,
        presalesCreated: eventsByType.get(EVENT_TYPES.PRESALE_CREATED)?.length || 0,
      },
    };

    res.json({
      success: true,
      data: {
        metrics: creatorMetrics,
        events: creatorEvents.slice(-20), // Last 20 events
      },
    });
  } catch (error) {
    console.error('Get creator analytics error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get creator analytics',
    });
  }
});

/**
 * Get real-time analytics
 * GET /api/v1/analytics/realtime
 */
router.get('/realtime', async (req: Request, res: Response) => {
  try {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // Collect all events
    const allEvents = [];
    for (const userEvents of analyticsData.values()) {
      allEvents.push(...userEvents);
    }

    // Filter recent events
    const recentEvents = allEvents.filter((event) => {
      const eventDate = new Date(event.timestamp);
      return eventDate >= oneDayAgo;
    });

    const hourlyEvents = recentEvents.filter((event) => {
      const eventDate = new Date(event.timestamp);
      return eventDate >= oneHourAgo;
    });

    // Calculate real-time metrics
    const realtimeMetrics = {
      activeUsersLastHour: new Set(hourlyEvents.map(e => e.userId)).size,
      activeUsersLastDay: new Set(recentEvents.map(e => e.userId)).size,
      eventsLastHour: hourlyEvents.length,
      eventsLastDay: recentEvents.length,
      topEventsLastHour: Object.entries(
        hourlyEvents.reduce((acc, event) => {
          acc[event.eventType] = (acc[event.eventType] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      )
        .sort((a, b) => (b[1] || 0) - (a[1] || 0))
        .slice(0, 5)
        .map(([type, count]) => ({ type, count: count || 0 })),
    };

    res.json({
      success: true,
      data: {
        metrics: realtimeMetrics,
        timestamp: now.toISOString(),
      },
    });
  } catch (error) {
    console.error('Get real-time analytics error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get real-time analytics',
    });
  }
});

export { router as analyticsController }; 