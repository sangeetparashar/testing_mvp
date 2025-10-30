export interface KYCUserData {
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    nationality: string;
    documentType: 'passport' | 'drivers_license' | 'national_id';
}
export interface KYCSession {
    id: string;
    userId: string;
    sessionId: string;
    status: 'pending' | 'approved' | 'rejected' | 'expired';
    userData: KYCUserData;
    result?: any;
    createdAt: Date;
    expiresAt: Date;
    updatedAt: Date;
}
export declare class KYCService {
    private sessions;
    createKYCSession(userId: string, sessionId: string, userData: KYCUserData): Promise<KYCSession>;
    processWebhook(sessionId: string, status: string, result: any): Promise<void>;
    getKYCStatus(sessionId: string): Promise<any>;
    getKYCResult(sessionId: string): Promise<any>;
    private getMockStatus;
    cleanupExpiredSessions(): Promise<void>;
}
//# sourceMappingURL=kycService.d.ts.map