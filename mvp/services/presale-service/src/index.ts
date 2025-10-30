import express from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/errorHandler';
import { presaleController } from './controllers/presaleController';

const app = express();
const PORT = process.env.PORT || 3006;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'presale-service',
    timestamp: new Date().toISOString(),
  });
});

// Presale Routes
app.use('/api/v1/presale', presaleController);

// Error handling
app.use(errorHandler);

console.log('Starting presale service...');
console.log(`About to start server on port ${PORT}`);

app.listen(PORT, () => {
  console.log(`Presale service started on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Presale endpoints: http://localhost:${PORT}/api/v1/presale`);
}); 