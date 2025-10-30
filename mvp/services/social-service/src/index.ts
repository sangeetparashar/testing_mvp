import express from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/errorHandler';
import { socialController } from './controllers/socialController';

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
  });
});

// Social Routes
app.use('/api/v1/social', socialController);

// Error handling
app.use(errorHandler);

console.log('Starting social service...');
console.log(`About to start server on port ${PORT}`);

app.listen(PORT, () => {
  console.log(`Social service started on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Social endpoints: http://localhost:${PORT}/api/v1/social`);
}); 