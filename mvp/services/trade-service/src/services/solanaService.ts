import { Connection, PublicKey, Keypair, LAMPORTS_PER_SOL, Transaction, SystemProgram } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, getAssociatedTokenAddress, createTransferInstruction, createMint, getOrCreateAssociatedTokenAccount, mintTo } from '@solana/spl-token';

export class SolanaService {
  private connection: Connection;
  private devnetUrl: string;

  constructor() {
    this.devnetUrl = process.env.SOLANA_DEVNET_URL || 'https://api.devnet.solana.com';
    this.connection = new Connection(this.devnetUrl, 'confirmed');
  }

  async createTestWallet(): Promise<{ publicKey: string; privateKey: string }> {
    const keypair = Keypair.generate();
    const publicKey = keypair.publicKey.toString();
    const privateKey = Buffer.from(keypair.secretKey).toString('base64');
    
    // Request airdrop for test SOL
    try {
      const signature = await this.connection.requestAirdrop(
        keypair.publicKey,
        2 * LAMPORTS_PER_SOL // 2 SOL
      );
      await this.connection.confirmTransaction(signature);
    } catch (error) {
      console.warn('Airdrop failed, wallet created without SOL:', error);
    }

    return { publicKey, privateKey };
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

  async transferSOL(
    fromPrivateKey: string,
    toPublicKey: string,
    amount: number
  ): Promise<string> {
    try {
      const fromKeypair = Keypair.fromSecretKey(
        Buffer.from(fromPrivateKey, 'base64')
      );
      const toPubKey = new PublicKey(toPublicKey);
      
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: fromKeypair.publicKey,
          toPubkey: toPubKey,
          lamports: amount * LAMPORTS_PER_SOL,
        })
      );

      const signature = await this.connection.sendTransaction(
        transaction,
        [fromKeypair]
      );
      
      await this.connection.confirmTransaction(signature);
      return signature;
    } catch (error) {
      console.error('Transfer failed:', error);
      throw error;
    }
  }

  async transferToken(
    fromPrivateKey: string,
    toPublicKey: string,
    tokenMint: string,
    amount: number
  ): Promise<string> {
    try {
      const fromKeypair = Keypair.fromSecretKey(
        Buffer.from(fromPrivateKey, 'base64')
      );
      const toPubKey = new PublicKey(toPublicKey);
      const mintPubKey = new PublicKey(tokenMint);

      // Get associated token accounts
      const fromTokenAccount = await getAssociatedTokenAddress(
        mintPubKey,
        fromKeypair.publicKey
      );
      const toTokenAccount = await getAssociatedTokenAddress(
        mintPubKey,
        toPubKey
      );

      // Create transfer instruction
      const transferInstruction = createTransferInstruction(
        fromTokenAccount,
        toTokenAccount,
        fromKeypair.publicKey,
        amount
      );

      const transaction = new Transaction().add(transferInstruction);
      const signature = await this.connection.sendTransaction(
        transaction,
        [fromKeypair]
      );
      
      await this.connection.confirmTransaction(signature);
      return signature;
    } catch (error) {
      console.error('Token transfer failed:', error);
      throw error;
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

  async getOrderBook(market: string): Promise<any> {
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

  async getConnectionStatus(): Promise<boolean> {
    try {
      const version = await this.connection.getVersion();
      return !!version;
    } catch (error) {
      console.error('Connection test failed:', error);
      return false;
    }
  }

  // Create demo test accounts with balances
  async createDemoAccounts(): Promise<any[]> {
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
      } catch (error) {
        console.error(`Failed to create demo account ${i + 1}:`, error);
      }
    }
    
    return accounts;
  }

  async createToken(
    payerPrivateKey: string,
    decimals: number = 6
  ): Promise<{ mint: string; tokenAccount: string }> {
    try {
      const payer = Keypair.fromSecretKey(
        Buffer.from(payerPrivateKey, 'base64')
      );
      
      // Create mint
      const mint = await createMint(
        this.connection,
        payer,
        payer.publicKey,
        payer.publicKey,
        decimals,
        undefined,
        undefined,
        TOKEN_PROGRAM_ID
      );

      // Create associated token account
      const tokenAccount = await getOrCreateAssociatedTokenAccount(
        this.connection,
        payer,
        mint,
        payer.publicKey
      );

      // Mint some tokens to the account
      await mintTo(
        this.connection,
        payer,
        mint,
        tokenAccount.address,
        payer,
        1000000 * Math.pow(10, decimals) // 1M tokens
      );

      return {
        mint: mint.toString(),
        tokenAccount: tokenAccount.address.toString()
      };
    } catch (error) {
      console.error('Token creation failed:', error);
      throw error;
    }
  }

  async createDemoTokens(): Promise<any[]> {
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
      } catch (error) {
        console.error(`Failed to create demo token ${i + 1}:`, error);
      }
    }
    
    return tokens;
  }
} 