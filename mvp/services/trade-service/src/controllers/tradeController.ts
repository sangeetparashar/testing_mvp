import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { OutboxService } from '../services/outboxService';
import { SolanaService } from '../services/solanaService';

export class TradeController {
  // Dummy data for MVP
  private trades = new Map();
  private markets = [
    { id: 'SOL/USD', name: 'Solana / US Dollar', baseAsset: 'SOL', quoteAsset: 'USD', price: 98.50 },
    { id: 'BTC/USD', name: 'Bitcoin / US Dollar', baseAsset: 'BTC', quoteAsset: 'USD', price: 43250.00 },
    { id: 'ETH/USD', name: 'Ethereum / US Dollar', baseAsset: 'ETH', quoteAsset: 'USD', price: 2650.00 }
  ];

  constructor(
    private outboxService: OutboxService,
    private solanaService: SolanaService
  ) {}

  createTrade = async (req: Request, res: Response): Promise<void> => {
    const { userId, marketId, side, amount, price, walletAddress } = req.body;

    if (!userId || !marketId || !side || !amount || !price) {
      res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_REQUIRED_FIELDS',
          message: 'userId, marketId, side, amount, and price are required'
        }
      });
      return;
    }

    const tradeId = uuidv4();
    const trade: any = {
      id: tradeId,
      userId,
      marketId,
      side, // 'buy' or 'sell'
      amount: parseFloat(amount),
      price: parseFloat(price),
      status: 'pending',
      walletAddress,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // For demo: simulate blockchain transaction
    if (walletAddress) {
      try {
        // In real implementation, this would be a real Solana transaction
        const balance = await this.solanaService.getBalance(walletAddress);
        console.log(`Wallet ${walletAddress} balance: ${balance} SOL`);
        
        // Simulate transaction success
        trade.status = 'confirmed';
        trade.blockchainTxId = `demo_tx_${Date.now()}`;
      } catch (error) {
        console.error('Blockchain transaction failed:', error);
        trade.status = 'failed';
      }
    }

    this.trades.set(tradeId, trade);

    // Write outbox event for trade creation
    try {
      await this.outboxService.writeTradeCreatedEvent(tradeId, trade);
    } catch (error) {
      console.error('Failed to write trade created event:', error);
      // Don't fail the request if outbox write fails
    }

    res.status(201).json({
      success: true,
      data: trade
    });
  }

  getTrade = async (req: Request, res: Response): Promise<void> => {
    const { tradeId } = req.params;
    const trade = this.trades.get(tradeId);

    if (!trade) {
      res.status(404).json({
        success: false,
        error: {
          code: 'TRADE_NOT_FOUND',
          message: 'Trade not found'
        }
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: trade
    });
  }

  getUserTrades = async (req: Request, res: Response): Promise<void> => {
    const { userId } = req.params;
    const userTrades = Array.from(this.trades.values()).filter(trade => trade.userId === userId);

    res.status(200).json({
      success: true,
      data: {
        trades: userTrades,
        count: userTrades.length
      }
    });
  }

  cancelTrade = async (req: Request, res: Response): Promise<void> => {
    const { tradeId } = req.params;
    const trade = this.trades.get(tradeId);

    if (!trade) {
      res.status(404).json({
        success: false,
        error: {
          code: 'TRADE_NOT_FOUND',
          message: 'Trade not found'
        }
      });
      return;
    }

    trade.status = 'cancelled';
    trade.updatedAt = new Date();
    this.trades.set(tradeId, trade);

    // Write outbox event for trade cancellation
    try {
      await this.outboxService.writeTradeCancelledEvent(tradeId, trade);
    } catch (error) {
      console.error('Failed to write trade cancelled event:', error);
      // Don't fail the request if outbox write fails
    }

    res.status(200).json({
      success: true,
      data: trade
    });
  }

  getMarkets = async (_req: Request, res: Response): Promise<void> => {
    res.status(200).json({
      success: true,
      data: {
        markets: this.markets
      }
    });
  }

  getOrderBook = async (req: Request, res: Response): Promise<void> => {
    const { marketId } = req.params;

    // Dummy orderbook data
    const orderbook = {
      marketId,
      bids: [
        { price: 98.45, amount: 100.5 },
        { price: 98.40, amount: 250.0 },
        { price: 98.35, amount: 150.0 }
      ],
      asks: [
        { price: 98.55, amount: 75.0 },
        { price: 98.60, amount: 200.0 },
        { price: 98.65, amount: 125.0 }
      ],
      timestamp: new Date().toISOString()
    };

    res.status(200).json({
      success: true,
      data: orderbook
    });
  }
} 