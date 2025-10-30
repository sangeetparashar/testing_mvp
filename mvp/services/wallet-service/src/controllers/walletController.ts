import { Router, Request, Response } from 'express';
import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import Joi from 'joi';
import { circleService, CircleWallet, CircleBalance } from '../services/circleService';

const router = Router();

// Mock wallet data
const wallets = new Map<string, any>();
const transactions = new Map<string, any[]>();

// Solana devnet connection
const connection = new Connection('https://api.devnet.solana.com', 'confirmed');

// Mock wallet types
const WALLET_TYPES = {
  SOLANA: 'solana',
  ETHEREUM: 'ethereum',
  BITCOIN: 'bitcoin',
};

// Mock transaction types
const TRANSACTION_TYPES = {
  SEND: 'send',
  RECEIVE: 'receive',
  SWAP: 'swap',
  STAKE: 'stake',
  UNSTAKE: 'unstake',
};

const walletSchema = Joi.object({
  userId: Joi.string().required(),
  type: Joi.string().valid('hot', 'cold').required(),
  currency: Joi.string().required(),
});

/**
 * Create a new wallet
 * POST /api/v1/wallet/create
 */
router.post('/create', async (req: Request, res: Response) => {
  try {
    const { userId, walletType = WALLET_TYPES.SOLANA, name } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID is required',
      });
    }

    console.log(`🔵 Creating wallet for user ${userId} with Circle API...`);

    // Create wallet using Circle API (real integration)
    let circleWallet: CircleWallet | null = null;
    let useCircle = circleService.isConfigured();

    if (useCircle) {
      try {
        circleWallet = await circleService.createWallet(
          userId, 
          name || `Momento ${walletType.toUpperCase()} Wallet`
        );
        console.log(`✅ Circle wallet created: ${circleWallet.walletId}`);
      } catch (error) {
        console.error('❌ Circle wallet creation failed, falling back to mock:', error);
        useCircle = false;
      }
    } else {
      console.log('⚠️ Circle not configured, using mock wallet');
    }

    // Create our internal wallet record
    const walletId = circleWallet?.walletId || `wallet_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const wallet = {
      id: walletId,
      userId,
      type: walletType,
      name: name || `${walletType.toUpperCase()} Wallet`,
      address: circleWallet?.addresses[0] || `mock_${walletType}_${Math.random().toString(36).substr(2, 9)}`,
      publicKey: circleWallet?.addresses[0] || `mock_public_key_${Math.random().toString(36).substr(2, 9)}`,
      circleWalletId: circleWallet?.walletId,
      blockchain: circleWallet?.blockchain || 'SOL',
      isCircleWallet: useCircle,
      createdAt: circleWallet?.createDate || new Date().toISOString(),
      isActive: true,
      balance: {
        SOL: 0,
        USDC: 0,
        USD: 0,
        tokens: {},
      },
    };

    wallets.set(walletId, wallet);
    transactions.set(walletId, []);

    console.log(`✅ Wallet created successfully: ${walletId} (Circle: ${useCircle})`);

    res.status(201).json({
      success: true,
      data: {
        walletId: wallet.id,
        address: wallet.address,
        type: wallet.type,
        name: wallet.name,
        blockchain: wallet.blockchain,
        isCircleWallet: wallet.isCircleWallet,
        createdAt: wallet.createdAt,
      },
    });
  } catch (error) {
    console.error('❌ Wallet creation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create wallet',
    });
  }
});

/**
 * Get wallet details
 * GET /api/v1/wallet/:walletId
 */
router.get('/:walletId', async (req: Request, res: Response) => {
  try {
    const { walletId } = req.params;

    const wallet = wallets.get(walletId);

    if (!wallet) {
      return res.status(404).json({
        success: false,
        error: 'Wallet not found',
      });
    }

    // Get real balance from Solana devnet if it's a Solana wallet
    if (wallet.type === WALLET_TYPES.SOLANA) {
      try {
        const publicKey = new PublicKey(wallet.address);
        const balance = await connection.getBalance(publicKey);
        wallet.balance.SOL = balance / LAMPORTS_PER_SOL;
      } catch (error) {
        console.log('Could not fetch Solana balance, using mock data');
      }
    }

    res.json({
      success: true,
      data: {
        id: wallet.id,
        userId: wallet.userId,
        type: wallet.type,
        name: wallet.name,
        address: wallet.address,
        publicKey: wallet.publicKey,
        createdAt: wallet.createdAt,
        isActive: wallet.isActive,
        balance: wallet.balance,
      },
    });
  } catch (error) {
    console.error('Get wallet error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get wallet',
    });
  }
});

/**
 * Get user wallets
 * GET /api/v1/wallet/user/:userId
 */
router.get('/user/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    // Find all wallets for user
    const userWallets = Array.from(wallets.values()).filter(
      (wallet) => wallet.userId === userId && wallet.isActive
    );

    res.json({
      success: true,
      data: {
        userId,
        wallets: userWallets.map((wallet) => ({
          id: wallet.id,
          type: wallet.type,
          name: wallet.name,
          address: wallet.address,
          createdAt: wallet.createdAt,
          balance: wallet.balance,
        })),
      },
    });
  } catch (error) {
    console.error('Get user wallets error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get user wallets',
    });
  }
});

/**
 * Get wallet balance
 * GET /api/v1/wallet/:walletId/balance
 */
router.get('/:walletId/balance', async (req: Request, res: Response) => {
  try {
    const { walletId } = req.params;

    const wallet = wallets.get(walletId);

    if (!wallet) {
      return res.status(404).json({
        success: false,
        error: 'Wallet not found',
      });
    }

    console.log(`💰 Getting balance for wallet ${walletId} (Circle: ${wallet.isCircleWallet})`);

    // Get real balance from Circle API if it's a Circle wallet
    if (wallet.isCircleWallet && wallet.circleWalletId && circleService.isConfigured()) {
      try {
        const circleBalance: CircleBalance = await circleService.getWalletBalance(wallet.circleWalletId);
        
        // Update local balance with Circle data
        circleBalance.available.forEach(balance => {
          if (balance.currency === 'USD') {
            wallet.balance.USD = parseFloat(balance.amount);
          } else if (balance.currency === 'USDC') {
            wallet.balance.USDC = parseFloat(balance.amount);
          }
        });

        console.log(`✅ Circle balance retrieved: USD ${wallet.balance.USD}, USDC ${wallet.balance.USDC}`);
      } catch (error) {
        console.error('❌ Failed to get Circle balance:', error);
      }
    }

    // Get real balance from Solana devnet if it's a Solana wallet
    if (wallet.type === WALLET_TYPES.SOLANA && wallet.address) {
      try {
        const publicKey = new PublicKey(wallet.address);
        const balance = await connection.getBalance(publicKey);
        wallet.balance.SOL = balance / LAMPORTS_PER_SOL;
        console.log(`✅ Solana devnet balance: ${wallet.balance.SOL} SOL`);
      } catch (error) {
        console.log('⚠️ Could not fetch Solana balance, using stored data');
      }
    }

    res.json({
      success: true,
      data: {
        walletId: wallet.id,
        address: wallet.address,
        type: wallet.type,
        blockchain: wallet.blockchain,
        isCircleWallet: wallet.isCircleWallet,
        balance: wallet.balance,
        lastUpdated: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('❌ Get balance error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get wallet balance',
    });
  }
});

/**
 * Get wallet transactions
 * GET /api/v1/wallet/:walletId/transactions
 */
router.get('/:walletId/transactions', async (req: Request, res: Response) => {
  try {
    const { walletId } = req.params;
    const { limit = 20, offset = 0 } = req.query;

    const wallet = wallets.get(walletId);

    if (!wallet) {
      return res.status(404).json({
        success: false,
        error: 'Wallet not found',
      });
    }

    const walletTransactions = transactions.get(walletId) || [];

    // Get real transactions from Solana devnet if it's a Solana wallet
    if (wallet.type === WALLET_TYPES.SOLANA) {
      try {
        const publicKey = new PublicKey(wallet.address);
        const signatures = await connection.getSignaturesForAddress(publicKey, {
          limit: Number(limit),
        });

        // Convert Solana transactions to our format
        const realTransactions = await Promise.all(
          signatures.slice(Number(offset), Number(offset) + Number(limit)).map(async (sig) => {
            const tx = await connection.getTransaction(sig.signature);
            return {
              id: sig.signature,
              type: TRANSACTION_TYPES.SEND,
              amount: tx?.meta?.fee || 0,
              currency: 'SOL',
              from: wallet.address,
              to: 'unknown',
              status: 'confirmed',
              timestamp: new Date(sig.blockTime! * 1000).toISOString(),
              hash: sig.signature,
            };
          })
        );

        res.json({
          success: true,
          data: {
            walletId: wallet.id,
            transactions: realTransactions,
            pagination: {
              limit: Number(limit),
              offset: Number(offset),
              total: signatures.length,
            },
          },
        });
        return;
      } catch (error) {
        console.log('Could not fetch Solana transactions, using mock data');
      }
    }

    // Return mock transactions
    const paginatedTransactions = walletTransactions
      .slice(Number(offset), Number(offset) + Number(limit))
      .map((tx) => ({
        id: tx.id,
        type: tx.type,
        amount: tx.amount,
        currency: tx.currency,
        from: tx.from,
        to: tx.to,
        status: tx.status,
        timestamp: tx.timestamp,
        hash: tx.hash,
      }));

    res.json({
      success: true,
      data: {
        walletId: wallet.id,
        transactions: paginatedTransactions,
        pagination: {
          limit: Number(limit),
          offset: Number(offset),
          total: walletTransactions.length,
        },
      },
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get wallet transactions',
    });
  }
});

/**
 * Transfer funds
 * POST /api/v1/wallet/:walletId/transfer
 */
router.post('/:walletId/transfer', async (req: Request, res: Response) => {
  try {
    const { walletId } = req.params;
    const { toAddress, amount, currency = 'SOL', memo } = req.body;

    if (!toAddress || !amount) {
      return res.status(400).json({
        success: false,
        error: 'To address and amount are required',
      });
    }

    const wallet = wallets.get(walletId);

    if (!wallet) {
      return res.status(404).json({
        success: false,
        error: 'Wallet not found',
      });
    }

    // Check balance
    if (wallet.balance[currency] < amount) {
      return res.status(400).json({
        success: false,
        error: 'Insufficient balance',
      });
    }

    // Generate transaction ID
    const txId = `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create transaction record
    const transaction = {
      id: txId,
      type: TRANSACTION_TYPES.SEND,
      amount,
      currency,
      from: wallet.address,
      to: toAddress,
      status: 'pending',
      timestamp: new Date().toISOString(),
      hash: `mock_hash_${Math.random().toString(36).substr(2, 9)}`,
      memo,
    };

    // Add to transactions list
    const walletTransactions = transactions.get(walletId) || [];
    walletTransactions.unshift(transaction);
    transactions.set(walletId, walletTransactions);

    // Update balance
    wallet.balance[currency] -= amount;

    // In production, this would:
    // 1. Create actual blockchain transaction
    // 2. Wait for confirmation
    // 3. Update transaction status

    res.json({
      success: true,
      data: {
        transactionId: txId,
        status: 'pending',
        amount,
        currency,
        from: wallet.address,
        to: toAddress,
        timestamp: transaction.timestamp,
      },
    });
  } catch (error) {
    console.error('Transfer error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to transfer funds',
    });
  }
});

/**
 * Get transaction status
 * GET /api/v1/wallet/transaction/:txId
 */
router.get('/transaction/:txId', async (req: Request, res: Response) => {
  try {
    const { txId } = req.params;

    // Find transaction across all wallets
    let foundTransaction = null;
    for (const [walletId, walletTransactions] of transactions.entries()) {
      const tx = walletTransactions.find((t) => t.id === txId);
      if (tx) {
        foundTransaction = { ...tx, walletId };
        break;
      }
    }

    if (!foundTransaction) {
      return res.status(404).json({
        success: false,
        error: 'Transaction not found',
      });
    }

    res.json({
      success: true,
      data: {
        id: foundTransaction.id,
        type: foundTransaction.type,
        amount: foundTransaction.amount,
        currency: foundTransaction.currency,
        from: foundTransaction.from,
        to: foundTransaction.to,
        status: foundTransaction.status,
        timestamp: foundTransaction.timestamp,
        hash: foundTransaction.hash,
        walletId: foundTransaction.walletId,
      },
    });
  } catch (error) {
    console.error('Get transaction error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get transaction',
    });
  }
});

/**
 * Health check endpoint
 * GET /health
 */
router.get('/health', async (req: Request, res: Response) => {
  const timestamp = new Date().toISOString();
  
  // Check Circle API connectivity
  const circleHealth = await circleService.healthCheck();
  
  // Check Solana devnet connectivity
  let solanaHealth = false;
  try {
    const slot = await connection.getSlot();
    solanaHealth = slot > 0;
  } catch (error) {
    console.error('Solana health check failed:', error);
  }

  const status = circleHealth && solanaHealth ? 'OK' : 'DEGRADED';
  const httpStatus = status === 'OK' ? 200 : 503;

  res.status(httpStatus).json({ 
    status, 
    service: 'wallet-service', 
    timestamp,
    dependencies: {
      circle: {
        status: circleHealth ? 'OK' : 'UNAVAILABLE',
        configured: circleService.isConfigured()
      },
      solana: {
        status: solanaHealth ? 'OK' : 'UNAVAILABLE',
        network: 'devnet'
      }
    }
  });
});

export { router as walletController }; 