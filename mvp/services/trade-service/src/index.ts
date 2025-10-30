import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { Pool } from 'pg';
import { TradeController } from './controllers/tradeController';
import { OutboxService } from './services/outboxService';
import { SolanaService } from './services/solanaService';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3003;

// Database connection
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'momento',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password'
});

// Initialize services
const outboxService = new OutboxService(pool);
const solanaService = new SolanaService();
const tradeController = new TradeController(outboxService, solanaService);

app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'trade-service',
    timestamp: new Date().toISOString()
  });
});

// Solana connection test
app.get('/solana/status', async (req, res) => {
  try {
    const isConnected = await solanaService.getConnectionStatus();
    res.json({
      success: true,
      connected: isConnected,
      service: 'solana-devnet'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to check Solana connection'
    });
  }
});

// Create demo accounts
app.post('/demo/accounts', async (req, res) => {
  try {
    const accounts = await solanaService.createDemoAccounts();
    res.json({
      success: true,
      data: {
        accounts,
        count: accounts.length,
        message: 'Demo accounts created successfully'
      }
    });
  } catch (error) {
    console.error('Failed to create demo accounts:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create demo accounts'
    });
  }
});

// Get order book
app.get('/solana/orderbook/:market', async (req, res) => {
  try {
    const { market } = req.params;
    const orderbook = await solanaService.getOrderBook(market);
    res.json({
      success: true,
      data: orderbook
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get order book'
    });
  }
});

// Create demo tokens
app.post('/demo/tokens', async (req, res) => {
  try {
    const tokens = await solanaService.createDemoTokens();
    res.json({
      success: true,
      data: {
        tokens,
        count: tokens.length,
        message: 'Demo tokens created successfully'
      }
    });
  } catch (error) {
    console.error('Failed to create demo tokens:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create demo tokens'
    });
  }
});

// DEX-like trading endpoint
app.post('/dex/trade', async (req, res) => {
  try {
    const { fromWallet, toWallet, tokenMint, amount, price } = req.body;
    
    // Simulate DEX trade
    const tradeId = `dex_trade_${Date.now()}`;
    const trade = {
      id: tradeId,
      fromWallet,
      toWallet,
      tokenMint,
      amount: parseFloat(amount),
      price: parseFloat(price),
      status: 'executed',
      timestamp: new Date().toISOString(),
      txHash: `dex_tx_${Date.now()}`
    };
    
    res.json({
      success: true,
      data: trade
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to execute DEX trade'
    });
  }
});

// Trade routes
app.post('/api/v1/trades', tradeController.createTrade);
app.get('/api/v1/trades/:tradeId', tradeController.getTrade);
app.get('/api/v1/trades/user/:userId', tradeController.getUserTrades);
app.delete('/api/v1/trades/:tradeId', tradeController.cancelTrade);
app.get('/api/v1/markets', tradeController.getMarkets);
app.get('/api/v1/markets/:marketId/orderbook', tradeController.getOrderBook);

// Legacy endpoints for backward compatibility
app.post('/api/v1/trade/buy', (req, res) => {
  const { token_symbol, amount, user_id } = req.body;
  
  if (!token_symbol || !amount || !user_id) {
    return res.status(400).json({
      success: false,
      error: 'Missing required fields'
    });
  }
  
  const trade = {
    id: `trade_${Date.now()}`,
    user_id,
    token_symbol,
    transaction_type: 'buy',
    amount: parseFloat(amount),
    price_usd: 0.25, // Mock price
    total_usd: parseFloat(amount) * 0.25,
    fee_usd: parseFloat(amount) * 0.25 * 0.01, // 1% fee
    tx_hash: `tx_${Date.now()}`,
    status: 'confirmed',
    created_at: new Date().toISOString()
  };
  
  res.json({
    success: true,
    data: trade
  });
});

app.post('/api/v1/trade/sell', (req, res) => {
  const { token_symbol, amount, user_id } = req.body;
  
  if (!token_symbol || !amount || !user_id) {
    return res.status(400).json({
      success: false,
      error: 'Missing required fields'
    });
  }
  
  const trade = {
    id: `trade_${Date.now()}`,
    user_id,
    token_symbol,
    transaction_type: 'sell',
    amount: parseFloat(amount),
    price_usd: 0.25, // Mock price
    total_usd: parseFloat(amount) * 0.25,
    fee_usd: parseFloat(amount) * 0.25 * 0.01, // 1% fee
    tx_hash: `tx_${Date.now()}`,
    status: 'confirmed',
    created_at: new Date().toISOString()
  };
  
  res.json({
    success: true,
    data: trade
  });
});

app.get('/api/v1/trade/history', (req, res) => {
  const { user_id } = req.query;
  
  // Mock data
  const mockTrades = [
    {
      id: '1',
      user_id: 'user_1',
      token_symbol: 'DEEL',
      transaction_type: 'buy',
      amount: 1000,
      price_usd: 0.25,
      total_usd: 250,
      fee_usd: 2.5,
      tx_hash: 'tx_hash_123',
      status: 'confirmed',
      created_at: new Date().toISOString()
    }
  ];
  
  let trades = mockTrades;
  if (user_id) {
    trades = mockTrades.filter(t => t.user_id === user_id);
  }
  
  res.json({
    success: true,
    data: trades
  });
});

app.get('/api/v1/trade/portfolio/:user_id', (req, res) => {
  const { user_id } = req.params;
  
  // Mock portfolio data
  const portfolio = {
    user_id,
    total_value_usd: 340,
    tokens: [
      {
        symbol: 'DEEL',
        amount: 1000,
        value_usd: 250,
        change_24h_percent: 12.5
      },
      {
        symbol: 'CREW',
        amount: 500,
        value_usd: 90,
        change_24h_percent: -3.2
      }
    ],
    recent_trades: []
  };
  
  res.json({
    success: true,
    data: portfolio
  });
});

app.listen(PORT, () => {
  console.log(`Trade service started on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Trade endpoints: http://localhost:${PORT}/api/v1/trades`);
}); 