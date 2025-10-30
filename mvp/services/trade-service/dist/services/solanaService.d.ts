export declare class SolanaService {
    private connection;
    private devnetUrl;
    constructor();
    createTestWallet(): Promise<{
        publicKey: string;
        privateKey: string;
    }>;
    getBalance(publicKey: string): Promise<number>;
    transferSOL(fromPrivateKey: string, toPublicKey: string, amount: number): Promise<string>;
    transferToken(fromPrivateKey: string, toPublicKey: string, tokenMint: string, amount: number): Promise<string>;
    getTokenBalance(walletPublicKey: string, tokenMint: string): Promise<number>;
    getOrderBook(market: string): Promise<any>;
    getConnectionStatus(): Promise<boolean>;
    createDemoAccounts(): Promise<any[]>;
    createToken(payerPrivateKey: string, decimals?: number): Promise<{
        mint: string;
        tokenAccount: string;
    }>;
    createDemoTokens(): Promise<any[]>;
}
//# sourceMappingURL=solanaService.d.ts.map