"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SolanaService = void 0;
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
class SolanaService {
    constructor() {
        this.devnetUrl = process.env.SOLANA_DEVNET_URL || 'https://api.devnet.solana.com';
        this.connection = new web3_js_1.Connection(this.devnetUrl, 'confirmed');
    }
    async createTestWallet() {
        const keypair = web3_js_1.Keypair.generate();
        const publicKey = keypair.publicKey.toString();
        const privateKey = Buffer.from(keypair.secretKey).toString('base64');
        // Request airdrop for test SOL
        try {
            const signature = await this.connection.requestAirdrop(keypair.publicKey, 2 * web3_js_1.LAMPORTS_PER_SOL // 2 SOL
            );
            await this.connection.confirmTransaction(signature);
        }
        catch (error) {
            console.warn('Airdrop failed, wallet created without SOL:', error);
        }
        return { publicKey, privateKey };
    }
    async getBalance(publicKey) {
        try {
            const pubKey = new web3_js_1.PublicKey(publicKey);
            const balance = await this.connection.getBalance(pubKey);
            return balance / web3_js_1.LAMPORTS_PER_SOL;
        }
        catch (error) {
            console.error('Error getting balance:', error);
            return 0;
        }
    }
    async transferSOL(fromPrivateKey, toPublicKey, amount) {
        try {
            const fromKeypair = web3_js_1.Keypair.fromSecretKey(Buffer.from(fromPrivateKey, 'base64'));
            const toPubKey = new web3_js_1.PublicKey(toPublicKey);
            const transaction = new web3_js_1.Transaction().add(web3_js_1.SystemProgram.transfer({
                fromPubkey: fromKeypair.publicKey,
                toPubkey: toPubKey,
                lamports: amount * web3_js_1.LAMPORTS_PER_SOL,
            }));
            const signature = await this.connection.sendTransaction(transaction, [fromKeypair]);
            await this.connection.confirmTransaction(signature);
            return signature;
        }
        catch (error) {
            console.error('Transfer failed:', error);
            throw error;
        }
    }
    async transferToken(fromPrivateKey, toPublicKey, tokenMint, amount) {
        try {
            const fromKeypair = web3_js_1.Keypair.fromSecretKey(Buffer.from(fromPrivateKey, 'base64'));
            const toPubKey = new web3_js_1.PublicKey(toPublicKey);
            const mintPubKey = new web3_js_1.PublicKey(tokenMint);
            // Get associated token accounts
            const fromTokenAccount = await (0, spl_token_1.getAssociatedTokenAddress)(mintPubKey, fromKeypair.publicKey);
            const toTokenAccount = await (0, spl_token_1.getAssociatedTokenAddress)(mintPubKey, toPubKey);
            // Create transfer instruction
            const transferInstruction = (0, spl_token_1.createTransferInstruction)(fromTokenAccount, toTokenAccount, fromKeypair.publicKey, amount);
            const transaction = new web3_js_1.Transaction().add(transferInstruction);
            const signature = await this.connection.sendTransaction(transaction, [fromKeypair]);
            await this.connection.confirmTransaction(signature);
            return signature;
        }
        catch (error) {
            console.error('Token transfer failed:', error);
            throw error;
        }
    }
    async getTokenBalance(walletPublicKey, tokenMint) {
        try {
            const walletPubKey = new web3_js_1.PublicKey(walletPublicKey);
            const tokenMintPubKey = new web3_js_1.PublicKey(tokenMint);
            const tokenAccounts = await this.connection.getParsedTokenAccountsByOwner(walletPubKey, { mint: tokenMintPubKey });
            if (tokenAccounts.value.length > 0) {
                return tokenAccounts.value[0].account.data.parsed.info.tokenAmount.uiAmount;
            }
            return 0;
        }
        catch (error) {
            console.error('Error getting token balance:', error);
            return 0;
        }
    }
    async getOrderBook(market) {
        // Mock order book for demo - in real implementation this would query a DEX
        return {
            market,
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
    }
    async getConnectionStatus() {
        try {
            const version = await this.connection.getVersion();
            return !!version;
        }
        catch (error) {
            console.error('Connection test failed:', error);
            return false;
        }
    }
    // Create demo test accounts with balances
    async createDemoAccounts() {
        const accounts = [];
        for (let i = 0; i < 3; i++) {
            try {
                const wallet = await this.createTestWallet();
                const balance = await this.getBalance(wallet.publicKey);
                accounts.push({
                    id: `demo_user_${i + 1}`,
                    name: `Demo User ${i + 1}`,
                    publicKey: wallet.publicKey,
                    privateKey: wallet.privateKey,
                    balance: balance,
                    createdAt: new Date().toISOString()
                });
                console.log(`Created demo account ${i + 1}: ${wallet.publicKey} with ${balance} SOL`);
            }
            catch (error) {
                console.error(`Failed to create demo account ${i + 1}:`, error);
            }
        }
        return accounts;
    }
    async createToken(payerPrivateKey, decimals = 6) {
        try {
            const payer = web3_js_1.Keypair.fromSecretKey(Buffer.from(payerPrivateKey, 'base64'));
            // Create mint
            const mint = await (0, spl_token_1.createMint)(this.connection, payer, payer.publicKey, payer.publicKey, decimals, undefined, undefined, spl_token_1.TOKEN_PROGRAM_ID);
            // Create associated token account
            const tokenAccount = await (0, spl_token_1.getOrCreateAssociatedTokenAccount)(this.connection, payer, mint, payer.publicKey);
            // Mint some tokens to the account
            await (0, spl_token_1.mintTo)(this.connection, payer, mint, tokenAccount.address, payer, 1000000 * Math.pow(10, decimals) // 1M tokens
            );
            return {
                mint: mint.toString(),
                tokenAccount: tokenAccount.address.toString()
            };
        }
        catch (error) {
            console.error('Token creation failed:', error);
            throw error;
        }
    }
    async createDemoTokens() {
        const tokens = [];
        const demoAccounts = await this.createDemoAccounts();
        for (let i = 0; i < 2; i++) {
            try {
                const account = demoAccounts[i];
                const token = await this.createToken(account.privateKey);
                tokens.push({
                    name: `Demo Token ${i + 1}`,
                    symbol: `DEMO${i + 1}`,
                    mint: token.mint,
                    tokenAccount: token.tokenAccount,
                    creator: account.publicKey,
                    supply: 1000000,
                    decimals: 6
                });
                console.log(`Created demo token ${i + 1}: ${token.mint}`);
            }
            catch (error) {
                console.error(`Failed to create demo token ${i + 1}:`, error);
            }
        }
        return tokens;
    }
}
exports.SolanaService = SolanaService;
//# sourceMappingURL=solanaService.js.map