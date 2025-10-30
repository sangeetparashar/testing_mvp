import { Router, Request, Response } from 'express';
// @ts-ignore
import Joi from 'joi';
import { veriffService, VeriffSession } from '../services/veriffService';

const router = Router();

// Mock KYC data
const kycSessions = new Map<string, any>();

// Mock KYC statuses
const KYC_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  EXPIRED: 'expired',
};

// Mock KYC verification types
const VERIFICATION_TYPES = {
  IDENTITY: 'identity',
  ADDRESS: 'address',
  FACE: 'face',
  DOCUMENT: 'document',
};

/**
 * Start KYC verification process
 * POST /api/v1/kyc/start
 */
router.post('/start', async (req: Request, res: Response): Promise<void> => {
  try {
    const { 
      userId, 
      verificationType = VERIFICATION_TYPES.IDENTITY,
      person,
      document 
    } = req.body;

    if (!userId) {
      res.status(400).json({
        success: false,
        error: 'User ID is required',
      });
      return;
    }

    console.log(`✅ Starting KYC verification for user ${userId} with Veriff API...`);

    // Create KYC session using Veriff API (real integration)
    let veriffSession: VeriffSession | null = null;
    let useVeriff = veriffService.isConfigured();

    if (useVeriff) {
      try {
        veriffSession = await veriffService.createSession(userId, person, document);
        console.log(`✅ Veriff session created: ${veriffSession.sessionId}`);
      } catch (error) {
        console.error('❌ Veriff session creation failed, falling back to mock:', error);
        useVeriff = false;
      }
    } else {
      console.log('⚠️ Veriff not configured, using mock KYC');
    }

    // Create our internal KYC session record
    const sessionId = veriffSession?.sessionId || `kyc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const kycSession = {
      sessionId,
      userId,
      verificationType,
      status: veriffSession?.status || KYC_STATUS.PENDING,
      createdAt: veriffSession?.createdAt || new Date().toISOString(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
      verificationUrl: veriffSession?.verification.url || `https://demo.veriff.me/session/${sessionId}`,
      vendorData: veriffSession?.verification.vendorData,
      isVeriffSession: useVeriff,
      documents: [],
      verificationData: {},
    };

    kycSessions.set(sessionId, kycSession);

    console.log(`✅ KYC session created successfully: ${sessionId} (Veriff: ${useVeriff})`);

    res.json({
      success: true,
      data: {
        sessionId,
        status: kycSession.status,
        verificationUrl: kycSession.verificationUrl,
        expiresAt: kycSession.expiresAt,
        isVeriffSession: kycSession.isVeriffSession,
        instructions: useVeriff 
          ? 'Open the verification URL in a web browser or WebView to complete KYC'
          : 'This is a mock KYC session for testing purposes'
      },
    });
  } catch (error) {
    console.error('❌ KYC start error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to start KYC verification',
    });
  }
});

/**
 * Get KYC status
 * GET /api/v1/kyc/status/:sessionId
 */
router.get('/status/:sessionId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { sessionId } = req.params;

    if (!sessionId) {
      res.status(400).json({
        success: false,
        error: 'Session ID is required',
      });
      return;
    }

    const session = kycSessions.get(sessionId);

    if (!session) {
      res.status(404).json({
        success: false,
        error: 'KYC session not found',
      });
      return;
    }

    // Mock status progression (in production, this would check Veriff API)
    if (session.status === KYC_STATUS.PENDING) {
      // Simulate status change after some time
      const timeSinceCreation = Date.now() - new Date(session.createdAt).getTime();
      if (timeSinceCreation > 5000) { // 5 seconds
        session.status = KYC_STATUS.IN_PROGRESS;
      }
    } else if (session.status === KYC_STATUS.IN_PROGRESS) {
      // Simulate completion after some time
      const timeSinceInProgress = Date.now() - new Date(session.updatedAt || session.createdAt).getTime();
      if (timeSinceInProgress > 10000) { // 10 seconds
        session.status = Math.random() > 0.2 ? KYC_STATUS.APPROVED : KYC_STATUS.REJECTED;
        session.updatedAt = new Date().toISOString();
      }
    }

    res.json({
      success: true,
      data: {
        sessionId: session.sessionId,
        status: session.status,
        verificationType: session.verificationType,
        createdAt: session.createdAt,
        expiresAt: session.expiresAt,
        updatedAt: session.updatedAt,
      },
    });
  } catch (error) {
    console.error('KYC status error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get KYC status',
    });
  }
});

/**
 * Get KYC result
 * GET /api/v1/kyc/result/:sessionId
 */
router.get('/result/:sessionId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { sessionId } = req.params;

    if (!sessionId) {
      res.status(400).json({
        success: false,
        error: 'Session ID is required',
      });
      return;
    }

    const session = kycSessions.get(sessionId);

    if (!session) {
      res.status(404).json({
        success: false,
        error: 'KYC session not found',
      });
      return;
    }

    if (session.status !== KYC_STATUS.APPROVED && session.status !== KYC_STATUS.REJECTED) {
      res.status(400).json({
        success: false,
        error: 'KYC verification not completed',
      });
      return;
    }

    // Mock verification result data
    const mockResult = {
      sessionId: session.sessionId,
      status: session.status,
      verificationType: session.verificationType,
      verifiedAt: session.updatedAt,
      documents: [
        {
          type: 'passport',
          country: 'US',
          number: '****1234',
          expiryDate: '2025-12-31',
        },
      ],
      personalInfo: {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-01-01',
        nationality: 'US',
        address: {
          street: '123 Main St',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'US',
        },
      },
      riskScore: session.status === KYC_STATUS.APPROVED ? 0.1 : 0.9,
      complianceChecks: {
        sanctions: 'PASS',
        pep: 'PASS',
        aml: 'PASS',
      },
    };

    res.json({
      success: true,
      data: mockResult,
    });
  } catch (error) {
    console.error('KYC result error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get KYC result',
    });
  }
});

/**
 * Handle KYC webhook (for production Veriff integration)
 * POST /api/v1/kyc/webhook
 */
router.post('/webhook', async (req: Request, res: Response): Promise<void> => {
  try {
    const { sessionId, status, verification } = req.body;

    console.log('KYC webhook received:', { sessionId, status, verification });

    const session = kycSessions.get(sessionId);

    if (!session) {
      res.status(404).json({
        success: false,
        error: 'KYC session not found',
      });
      return;
    }

    // Update session status
    session.status = status;
    session.updatedAt = new Date().toISOString();
    session.verificationData = verification;

    // In production, you would:
    // 1. Verify webhook signature
    // 2. Update user KYC status in database
    // 3. Send notifications
    // 4. Trigger compliance checks

    res.json({
      success: true,
      message: 'Webhook processed successfully',
    });
  } catch (error) {
    console.error('KYC webhook error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process webhook',
    });
  }
});

/**
 * Get user KYC history
 * GET /api/v1/kyc/history/:userId
 */
router.get('/history/:userId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;

    // Find all sessions for user
    const userSessions = Array.from(kycSessions.values()).filter(
      (session) => session.userId === userId
    );

    res.json({
      success: true,
      data: {
        userId,
        sessions: userSessions.map((session) => ({
          sessionId: session.sessionId,
          status: session.status,
          verificationType: session.verificationType,
          createdAt: session.createdAt,
          updatedAt: session.updatedAt,
        })),
      },
    });
  } catch (error) {
    console.error('KYC history error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get KYC history',
    });
  }
});

/**
 * Cancel KYC session
 * DELETE /api/v1/kyc/cancel/:sessionId
 */
router.delete('/cancel/:sessionId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { sessionId } = req.params;

    if (!sessionId) {
      res.status(400).json({
        success: false,
        error: 'Session ID is required',
      });
      return;
    }

    const session = kycSessions.get(sessionId);

    if (!session) {
      res.status(404).json({
        success: false,
        error: 'KYC session not found',
      });
      return;
    }

    if (session.status === KYC_STATUS.APPROVED || session.status === KYC_STATUS.REJECTED) {
      res.status(400).json({
        success: false,
        error: 'Cannot cancel completed KYC session',
      });
      return;
    }

    session.status = KYC_STATUS.EXPIRED;
    session.updatedAt = new Date().toISOString();

    res.json({
      success: true,
      message: 'KYC session cancelled successfully',
    });
  } catch (error) {
    console.error('KYC cancel error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to cancel KYC session',
    });
  }
});

/**
 * Health check endpoint
 * GET /api/v1/kyc/health
 */
router.get('/health', (_req, res) => {
  res.json({ status: 'OK', service: 'kyc-service', timestamp: new Date().toISOString() });
});

/**
 * Veriff webhook endpoint for receiving KYC results
 * POST /api/v1/kyc/webhook
 */
router.post('/webhook', async (req: Request, res: Response): Promise<void> => {
  try {
    console.log('✅ Received Veriff webhook:', JSON.stringify(req.body, null, 2));

    const signature = req.headers['x-signature'] as string;
    const payload = JSON.stringify(req.body);

    // Verify webhook signature if Veriff is configured
    if (veriffService.isConfigured() && signature) {
      const isValidSignature = veriffService.verifyWebhookSignature(payload, signature);
      if (!isValidSignature) {
        console.error('❌ Invalid Veriff webhook signature');
        res.status(401).json({
          success: false,
          error: 'Invalid signature'
        });
        return;
      }
    }

    // Process the webhook
    const webhookData = veriffService.processWebhook(req.body);
    const sessionId = webhookData.sessionId;

    // Update our internal session
    const session = kycSessions.get(sessionId);
    if (session) {
      session.status = webhookData.status === 'approved' ? KYC_STATUS.APPROVED :
                      webhookData.status === 'declined' ? KYC_STATUS.REJECTED :
                      webhookData.status === 'expired' ? KYC_STATUS.EXPIRED :
                      KYC_STATUS.PENDING;
      
      session.verificationData = {
        reason: webhookData.reason,
        person: webhookData.person,
        document: webhookData.document,
        updatedAt: new Date().toISOString()
      };

      console.log(`✅ Updated KYC session ${sessionId} status to ${session.status}`);
      
      // TODO: Emit event to notify other services
      // await outboxService.writeKycStatusUpdatedEvent(session.userId, session.status);
    }

    res.json({
      success: true,
      message: 'Webhook processed successfully'
    });
  } catch (error) {
    console.error('❌ Webhook processing error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process webhook'
    });
  }
});

/**
 * Health check endpoint
 * GET /health
 */
router.get('/health', async (_req: Request, res: Response) => {
  const timestamp = new Date().toISOString();
  
  // Check Veriff API connectivity
  const veriffHealth = await veriffService.healthCheck();

  const status = veriffHealth ? 'OK' : 'DEGRADED';
  const httpStatus = status === 'OK' ? 200 : 503;

  res.status(httpStatus).json({ 
    status, 
    service: 'kyc-service', 
    timestamp,
    dependencies: {
      veriff: {
        status: veriffHealth ? 'OK' : 'UNAVAILABLE',
        configured: veriffService.isConfigured()
      }
    }
  });
});

export { router as kycController }; 