const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3007;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'social-service',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Mock social endpoints
app.get('/api/v1/social/posts', (req, res) => {
  res.json({
    success: true,
    data: {
      posts: [],
      pagination: {
        limit: 20,
        offset: 0,
        total: 0,
      },
    },
  });
});

app.post('/api/v1/social/posts', (req, res) => {
  res.json({
    success: true,
    data: {
      postId: `post_${Date.now()}`,
      creatorId: req.body.creatorId || 'anonymous',
      content: req.body.content || '',
      createdAt: new Date().toISOString(),
    },
  });
});

app.get('/api/v1/social/posts/:postId', (req, res) => {
  res.json({
    success: true,
    data: {
      id: req.params.postId,
      creatorId: 'mock_creator',
      content: 'Mock post content',
      likes: 0,
      comments: 0,
      createdAt: new Date().toISOString(),
    },
  });
});

app.post('/api/v1/social/posts/:postId/like', (req, res) => {
  res.json({
    success: true,
    data: {
      postId: req.params.postId,
      isLiked: true,
      likes: 1,
    },
  });
});

app.post('/api/v1/social/follow', (req, res) => {
  res.json({
    success: true,
    data: {
      followerId: req.body.followerId || 'user1',
      followingId: req.body.followingId || 'user2',
      isFollowing: true,
    },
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
  console.log(`✅ Social service started successfully on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`📍 Social endpoints: http://localhost:${PORT}/api/v1/social`);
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