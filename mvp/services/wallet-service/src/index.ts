import express from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/errorHandler';
import { walletController } from './controllers/walletController';

const app = express();
const PORT = process.env.PORT || 3005;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'wallet-service',
    timestamp: new Date().toISOString(),
  });
});

// Wallet Routes
app.use('/api/v1/wallet', walletController);

// Error handling
app.use(errorHandler);

console.log('Starting wallet service...');
console.log(`About to start server on port ${PORT}`);

app.listen(PORT, () => {
  console.log(`Wallet service started on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Wallet endpoints: http://localhost:${PORT}/api/v1/wallet`);
}); 