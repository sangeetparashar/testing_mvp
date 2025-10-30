const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3008;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage for analytics
const analyticsData = {
  events: [],
  metrics: {
    totalUsers: 0,
    totalTransactions: 0,
    totalVolume: 0,
  }
};

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'analytics-service',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Track event
app.post('/api/v1/analytics/events', (req, res) => {
  const event = {
    id: `event_${Date.now()}`,
    type: req.body.type || 'generic',
    userId: req.body.userId,
    data: req.body.data || {},
    timestamp: new Date().toISOString()
  };
  
  analyticsData.events.push(event);
  
  res.json({
    success: true,
    data: event
  });
});

// Get metrics
app.get('/api/v1/analytics/metrics', (req, res) => {
  res.json({
    success: true,
    data: {
      ...analyticsData.metrics,
      eventCount: analyticsData.events.length,
      timestamp: new Date().toISOString()
    }
  });
});

// Get events
app.get('/api/v1/analytics/events', (req, res) => {
  const limit = parseInt(req.query.limit) || 100;
  const offset = parseInt(req.query.offset) || 0;
  
  res.json({
    success: true,
    data: {
      events: analyticsData.events.slice(offset, offset + limit),
      pagination: {
        limit,
        offset,
        total: analyticsData.events.length
      }
    }
  });
});

// Get user analytics
app.get('/api/v1/analytics/users/:userId', (req, res) => {
  const userEvents = analyticsData.events.filter(e => e.userId === req.params.userId);
  
  res.json({
    success: true,
    data: {
      userId: req.params.userId,
      eventCount: userEvents.length,
      events: userEvents.slice(0, 10),
      firstSeen: userEvents[0]?.timestamp || null,
      lastSeen: userEvents[userEvents.length - 1]?.timestamp || null
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
});

// Start server
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Analytics service started successfully on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`📍 Analytics endpoints: http://localhost:${PORT}/api/v1/analytics`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});