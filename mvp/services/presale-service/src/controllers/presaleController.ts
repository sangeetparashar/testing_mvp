import { Router, Request, Response } from 'express';
import Joi from 'joi';

const router = Router();

// Mock presale data
const presales = new Map<string, any>();
const presaleParticipants = new Map<string, any[]>();

// Mock presale statuses
const PRESALE_STATUS = {
  UPCOMING: 'upcoming',
  ACTIVE: 'active',
  PAUSED: 'paused',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

// Mock presale types
const PRESALE_TYPES = {
  FIXED_PRICE: 'fixed_price',
  DUTCH_AUCTION: 'dutch_auction',
  ENGLISH_AUCTION: 'english_auction',
};

const presaleSchema = Joi.object({
  userId: Joi.string().required(),
  amount: Joi.number().positive().required(),
  token: Joi.string().required(),
});

/**
 * Create a new presale
 * POST /api/v1/presale/create
 */
router.post('/create', async (req: Request, res: Response) => {
  try {
    const {
      creatorId,
      tokenSymbol,
      tokenName,
      totalSupply,
      presalePrice,
      presaleType = PRESALE_TYPES.FIXED_PRICE,
      startDate,
      endDate,
      minInvestment,
      maxInvestment,
      softCap,
      hardCap,
    } = req.body;

    if (!creatorId || !tokenSymbol || !tokenName || !totalSupply || !presalePrice) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
      });
    }

    // Generate presale ID
    const presaleId = `presale_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create mock presale
    const presale = {
      id: presaleId,
      creatorId,
      tokenSymbol,
      tokenName,
      totalSupply: parseFloat(totalSupply),
      presalePrice: parseFloat(presalePrice),
      presaleType,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      minInvestment: parseFloat(minInvestment) || 0,
      maxInvestment: parseFloat(maxInvestment) || 1000000,
      softCap: parseFloat(softCap) || 0,
      hardCap: parseFloat(hardCap) || parseFloat(totalSupply) * parseFloat(presalePrice),
      status: PRESALE_STATUS.UPCOMING,
      createdAt: new Date().toISOString(),
      raisedAmount: 0,
      participants: 0,
      tokenAddress: `mock_token_${Math.random().toString(36).substr(2, 9)}`,
      vestingSchedule: {
        tge: 20, // 20% at TGE
        cliff: 3, // 3 month cliff
        duration: 12, // 12 month vesting
      },
    };

    presales.set(presaleId, presale);
    presaleParticipants.set(presaleId, []);

    res.status(201).json({
      success: true,
      data: {
        presaleId: presale.id,
        tokenSymbol: presale.tokenSymbol,
        tokenName: presale.tokenName,
        presalePrice: presale.presalePrice,
        startDate: presale.startDate,
        endDate: presale.endDate,
        status: presale.status,
      },
    });
  } catch (error) {
    console.error('Presale creation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create presale',
    });
  }
});

/**
 * Get presale details
 * GET /api/v1/presale/:presaleId
 */
router.get('/:presaleId', async (req: Request, res: Response) => {
  try {
    const { presaleId } = req.params;

    const presale = presales.get(presaleId);

    if (!presale) {
      return res.status(404).json({
        success: false,
        error: 'Presale not found',
      });
    }

    // Update status based on dates
    const now = new Date();
    const startDate = new Date(presale.startDate);
    const endDate = new Date(presale.endDate);

    if (now < startDate) {
      presale.status = PRESALE_STATUS.UPCOMING;
    } else if (now >= startDate && now <= endDate) {
      presale.status = PRESALE_STATUS.ACTIVE;
    } else {
      presale.status = PRESALE_STATUS.COMPLETED;
    }

    res.json({
      success: true,
      data: presale,
    });
  } catch (error) {
    console.error('Get presale error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get presale',
    });
  }
});

/**
 * Get all presales
 * GET /api/v1/presale
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const { status, creatorId, limit = 20, offset = 0 } = req.query;

    let allPresales = Array.from(presales.values());

    // Filter by status
    if (status) {
      allPresales = allPresales.filter((presale) => presale.status === status);
    }

    // Filter by creator
    if (creatorId) {
      allPresales = allPresales.filter((presale) => presale.creatorId === creatorId);
    }

    // Pagination
    const paginatedPresales = allPresales
      .slice(Number(offset), Number(offset) + Number(limit))
      .map((presale) => ({
        id: presale.id,
        creatorId: presale.creatorId,
        tokenSymbol: presale.tokenSymbol,
        tokenName: presale.tokenName,
        presalePrice: presale.presalePrice,
        startDate: presale.startDate,
        endDate: presale.endDate,
        status: presale.status,
        raisedAmount: presale.raisedAmount,
        participants: presale.participants,
        hardCap: presale.hardCap,
      }));

    res.json({
      success: true,
      data: {
        presales: paginatedPresales,
        pagination: {
          limit: Number(limit),
          offset: Number(offset),
          total: allPresales.length,
        },
      },
    });
  } catch (error) {
    console.error('Get presales error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get presales',
    });
  }
});

/**
 * Participate in presale
 * POST /api/v1/presale/:presaleId/participate
 */
router.post('/:presaleId/participate', async (req: Request, res: Response) => {
  const { error, value } = presaleSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ success: false, error: error.details[0].message });
  }
  try {
    const { presaleId } = req.params;
    const { userId, amount, walletAddress } = req.body;

    if (!userId || !amount || !walletAddress) {
      return res.status(400).json({
        success: false,
        error: 'User ID, amount, and wallet address are required',
      });
    }

    const presale = presales.get(presaleId);

    if (!presale) {
      return res.status(404).json({
        success: false,
        error: 'Presale not found',
      });
    }

    if (presale.status !== PRESALE_STATUS.ACTIVE) {
      return res.status(400).json({
        success: false,
        error: 'Presale is not active',
      });
    }

    // Check investment limits
    if (amount < presale.minInvestment) {
      return res.status(400).json({
        success: false,
        error: `Minimum investment is ${presale.minInvestment}`,
      });
    }

    if (amount > presale.maxInvestment) {
      return res.status(400).json({
        success: false,
        error: `Maximum investment is ${presale.maxInvestment}`,
      });
    }

    // Check if hard cap reached
    if (presale.raisedAmount + amount > presale.hardCap) {
      return res.status(400).json({
        success: false,
        error: 'Hard cap would be exceeded',
      });
    }

    // Generate participation ID
    const participationId = `participation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create participation record
    const participation = {
      id: participationId,
      presaleId,
      userId,
      amount: parseFloat(amount),
      walletAddress,
      tokensToReceive: parseFloat(amount) / presale.presalePrice,
      status: 'pending',
      createdAt: new Date().toISOString(),
      transactionHash: `mock_tx_${Math.random().toString(36).substr(2, 9)}`,
    };

    // Add to participants list
    const participants = presaleParticipants.get(presaleId) || [];
    participants.push(participation);
    presaleParticipants.set(presaleId, participants);

    // Update presale stats
    presale.raisedAmount += parseFloat(amount);
    presale.participants = participants.length;

    try {
      // TODO: Implement outbox service
      // await outboxService.writeEvent('Presale', presaleId, 'PresaleParticipated', participation);
      console.log('Presale participation event would be written to outbox');
    } catch (err) {
      console.error('Outbox error:', err);
    }

    res.json({
      success: true,
      data: {
        participationId: participation.id,
        amount: participation.amount,
        tokensToReceive: participation.tokensToReceive,
        status: participation.status,
        transactionHash: participation.transactionHash,
      },
    });
  } catch (err) {
    console.error('Presale participation error:', err);
    res.status(500).json({ success: false, error: 'Failed to participate in presale' });
  }
});

/**
 * Get presale participants
 * GET /api/v1/presale/:presaleId/participants
 */
router.get('/:presaleId/participants', async (req: Request, res: Response) => {
  try {
    const { presaleId } = req.params;
    const { limit = 20, offset = 0 } = req.query;

    const presale = presales.get(presaleId);

    if (!presale) {
      return res.status(404).json({
        success: false,
        error: 'Presale not found',
      });
    }

    const participants = presaleParticipants.get(presaleId) || [];

    const paginatedParticipants = participants
      .slice(Number(offset), Number(offset) + Number(limit))
      .map((participation) => ({
        id: participation.id,
        userId: participation.userId,
        amount: participation.amount,
        tokensToReceive: participation.tokensToReceive,
        status: participation.status,
        createdAt: participation.createdAt,
        transactionHash: participation.transactionHash,
      }));

    res.json({
      success: true,
      data: {
        presaleId,
        participants: paginatedParticipants,
        pagination: {
          limit: Number(limit),
          offset: Number(offset),
          total: participants.length,
        },
      },
    });
  } catch (error) {
    console.error('Get participants error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get participants',
    });
  }
});

/**
 * Get user participations
 * GET /api/v1/presale/user/:userId/participations
 */
router.get('/user/:userId/participations', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const userParticipations = [];

    // Find all participations for user across all presales
    for (const [presaleId, participants] of presaleParticipants.entries()) {
      const userParticipationsInPresale = participants.filter(
        (participation) => participation.userId === userId
      );

      for (const participation of userParticipationsInPresale) {
        const presale = presales.get(presaleId);
        userParticipations.push({
          ...participation,
          presaleId,
          tokenSymbol: presale?.tokenSymbol,
          tokenName: presale?.tokenName,
          presalePrice: presale?.presalePrice,
        });
      }
    }

    res.json({
      success: true,
      data: {
        userId,
        participations: userParticipations,
      },
    });
  } catch (error) {
    console.error('Get user participations error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get user participations',
    });
  }
});

router.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'presale-service', timestamp: new Date().toISOString() });
});

export { router as presaleController }; 