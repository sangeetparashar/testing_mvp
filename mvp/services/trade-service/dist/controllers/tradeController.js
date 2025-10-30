"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TradeController = void 0;
const uuid_1 = require("uuid");
class TradeController {
    constructor(outboxService, solanaService) {
        this.outboxService = outboxService;
        this.solanaService = solanaService;
        // Dummy data for MVP
        this.trades = new Map();
        this.markets = [
            { id: 'SOL/USD', name: 'Solana / US Dollar', baseAsset: 'SOL', quoteAsset: 'USD', price: 98.50 },
            { id: 'BTC/USD', name: 'Bitcoin / US Dollar', baseAsset: 'BTC', quoteAsset: 'USD', price: 43250.00 },
            { id: 'ETH/USD', name: 'Ethereum / US Dollar', baseAsset: 'ETH', quoteAsset: 'USD', price: 2650.00 }
        ];
        this.createTrade = async (req, res) => {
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
            const tradeId = (0, uuid_1.v4)();
            const trade = {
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
                }
                catch (error) {
                    console.error('Blockchain transaction failed:', error);
                    trade.status = 'failed';
                }
            }
            this.trades.set(tradeId, trade);
            // Write outbox event for trade creation
            try {
                await this.outboxService.writeTradeCreatedEvent(tradeId, trade);
            }
            catch (error) {
                console.error('Failed to write trade created event:', error);
                // Don't fail the request if outbox write fails
            }
            res.status(201).json({
                success: true,
                data: trade
            });
        };
        this.getTrade = async (req, res) => {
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
        };
        this.getUserTrades = async (req, res) => {
            const { userId } = req.params;
            const userTrades = Array.from(this.trades.values()).filter(trade => trade.userId === userId);
            res.status(200).json({
                success: true,
                data: {
                    trades: userTrades,
                    count: userTrades.length
                }
            });
        };
        this.cancelTrade = async (req, res) => {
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
            }
            catch (error) {
                console.error('Failed to write trade cancelled event:', error);
                // Don't fail the request if outbox write fails
            }
            res.status(200).json({
                success: true,
                data: trade
            });
        };
        this.getMarkets = async (_req, res) => {
            res.status(200).json({
                success: true,
                data: {
                    markets: this.markets
                }
            });
        };
        this.getOrderBook = async (req, res) => {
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
        };
    }
}
exports.TradeController = TradeController;
//# sourceMappingURL=tradeController.js.map