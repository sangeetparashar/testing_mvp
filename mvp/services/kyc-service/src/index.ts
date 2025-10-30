import express from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/errorHandler';
import { kycController } from './controllers/kycController';

const app = express();
const PORT = process.env['PORT'] || 3004;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({
    status: 'OK',
    service: 'kyc-service',
    timestamp: new Date().toISOString(),
  });
});

// KYC Routes
app.use('/api/v1/kyc', kycController);

// Error handling
app.use(errorHandler);

console.log('Starting KYC service...');
console.log(`About to start server on port ${PORT}`);

app.listen(PORT, () => {
  console.log(`KYC service started on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`KYC endpoints: http://localhost:${PORT}/api/v1/kyc`);
}); 