import express from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/errorHandler';
import { analyticsController } from './controllers/analyticsController';

const app = express();
const PORT = process.env.PORT || 3008;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'analytics-service',
    timestamp: new Date().toISOString(),
  });
});

// Analytics Routes
app.use('/api/v1/analytics', analyticsController);

// Error handling
app.use(errorHandler);

console.log('Starting analytics service...');
console.log(`About to start server on port ${PORT}`);

app.listen(PORT, () => {
  console.log(`Analytics service started on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Analytics endpoints: http://localhost:${PORT}/api/v1/analytics`);
}); 