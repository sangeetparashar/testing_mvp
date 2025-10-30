import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';

export class SolanaService {
  private connection: Connection;
  private devnetUrl: string;

  constructor() {
    this.devnetUrl = 'https://api.devnet.solana.com'; // Default devnet
    this.connection = new Connection(this.devnetUrl, 'confirmed');
  }

  async getBalance(publicKey: string): Promise<number> {
    try {
      const pubKey = new PublicKey(publicKey);
      const balance = await this.connection.getBalance(pubKey);
      return balance / LAMPORTS_PER_SOL;
    } catch (error) {
      console.error('Error getting balance:', error);
      return 0;
    }
  }

  async getTokenBalance(
    walletPublicKey: string,
    tokenMint: string
  ): Promise<number> {
    try {
      const walletPubKey = new PublicKey(walletPublicKey);
      const tokenMintPubKey = new PublicKey(tokenMint);
      
      const tokenAccounts = await this.connection.getParsedTokenAccountsByOwner(
        walletPubKey,
        { mint: tokenMintPubKey }
      );

      if (tokenAccounts.value.length > 0) {
        return tokenAccounts.value[0].account.data.parsed.info.tokenAmount.uiAmount;
      }
      return 0;
    } catch (error) {
      console.error('Error getting token balance:', error);
      return 0;
    }
  }

  async getConnectionStatus(): Promise<boolean> {
    try {
      const version = await this.connection.getVersion();
      return !!version;
    } catch (error) {
      console.error('Connection test failed:', error);
      return false;
    }
  }

  // Mock trading data for demo
  getMockTradingData() {
    return {
      markets: [
        { symbol: 'SOL/USD', price: 98.50, change: 2.5 },
        { symbol: 'BTC/USD', price: 43250, change: -1.2 },
        { symbol: 'ETH/USD', price: 2650, change: 0.8 }
      ],
      recentTrades: [
        { id: '1', symbol: 'SOL/USD', side: 'buy', amount: 10, price: 98.5, time: Date.now() - 60000 },
        { id: '2', symbol: 'BTC/USD', side: 'sell', amount: 0.5, price: 43250, time: Date.now() - 120000 },
        { id: '3', symbol: 'ETH/USD', side: 'buy', amount: 2, price: 2650, time: Date.now() - 180000 }
      ]
    };
  }
} 