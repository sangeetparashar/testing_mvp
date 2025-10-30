import { Request, Response } from 'express';
import { OutboxService } from '../services/outboxService';
import { SolanaService } from '../services/solanaService';
export declare class TradeController {
    private outboxService;
    private solanaService;
    private trades;
    private markets;
    constructor(outboxService: OutboxService, solanaService: SolanaService);
    createTrade: (req: Request, res: Response) => Promise<void>;
    getTrade: (req: Request, res: Response) => Promise<void>;
    getUserTrades: (req: Request, res: Response) => Promise<void>;
    cancelTrade: (req: Request, res: Response) => Promise<void>;
    getMarkets: (_req: Request, res: Response) => Promise<void>;
    getOrderBook: (req: Request, res: Response) => Promise<void>;
}
//# sourceMappingURL=tradeController.d.ts.map