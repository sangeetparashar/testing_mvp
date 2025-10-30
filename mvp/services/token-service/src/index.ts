import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

// Mock token data
const mockTokens = [
  {
    id: '1',
    symbol: 'DEEL',
    name: 'Deel Token',
    creator: 'deel',
    price_usd: 0.25,
    market_cap_usd: 25000000,
    volume_24h_usd: 1250000,
    change_24h_percent: 12.5,
    supply: 100000000,
    mint_address: 'DeEL123456789abcdef',
    status: 'active'
  },
  {
    id: '2',
    symbol: 'CREW',
    name: 'Crew Token',
    creator: 'crew',
    price_usd: 0.18,
    market_cap_usd: 18000000,
    volume_24h_usd: 890000,
    change_24h_percent: -3.2,
    supply: 100000000,
    mint_address: 'CrEW987654321fedcba',
    status: 'active'
  },
  {
    id: '3',
    symbol: 'MOMENT',
    name: 'Moment Token',
    creator: 'moment',
    price_usd: 0.42,
    market_cap_usd: 42000000,
    volume_24h_usd: 2100000,
    change_24h_percent: 8.7,
    supply: 100000000,
    mint_address: 'MoMeNt456789abcdef123',
    status: 'active'
  }
];

app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'token-service',
    timestamp: new Date().toISOString()
  });
});

// Get all tokens
app.get('/api/v1/tokens', (req, res) => {
  res.json({
    success: true,
    data: mockTokens
  });
});

// Get token by symbol
app.get('/api/v1/tokens/:symbol', (req, res) => {
  const { symbol } = req.params;
  const token = mockTokens.find(t => t.symbol.toLowerCase() === symbol.toLowerCase());
  
  if (!token) {
    return res.status(404).json({
      success: false,
      error: 'Token not found'
    });
  }
  
  res.json({
    success: true,
    data: token
  });
});

// Get token price
app.get('/api/v1/tokens/:symbol/price', (req, res) => {
  const { symbol } = req.params;
  const token = mockTokens.find(t => t.symbol.toLowerCase() === symbol.toLowerCase());
  
  if (!token) {
    return res.status(404).json({
      success: false,
      error: 'Token not found'
    });
  }
  
  res.json({
    success: true,
    data: {
      symbol: token.symbol,
      price_usd: token.price_usd,
      change_24h_percent: token.change_24h_percent,
      timestamp: new Date().toISOString()
    }
  });
});

app.listen(PORT, () => {
  console.log(`Token service started on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Token endpoints: http://localhost:${PORT}/api/v1/tokens`);
}); 