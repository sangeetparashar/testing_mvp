import { Request, Response } from 'express';
export declare class KYCController {
    startKYC(_req: Request, res: Response): Promise<void>;
    handleWebhook(_req: Request, res: Response): Promise<void>;
    getKYCStatus(req: Request, res: Response): Promise<void>;
    getKYCResult(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=kycController.d.ts.map