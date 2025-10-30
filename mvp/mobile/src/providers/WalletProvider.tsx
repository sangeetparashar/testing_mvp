import React, { createContext, useContext, useState, useEffect } from 'react';
import { Connection, PublicKey, Keypair } from '@solana/web3.js';

interface WalletContextType {
  wallet: Keypair | null;
  publicKey: string | null;
  balance: number;
  createWallet: () => void;
  connectWallet: (privateKey: string) => void;
  disconnectWallet: () => void;
  isLoading: boolean;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [wallet, setWallet] = useState<Keypair | null>(null);
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const connection = new Connection('https://api.devnet.solana.com', 'confirmed');

  const createWallet = () => {
    try {
      setIsLoading(true);
      const newWallet = Keypair.generate();
      setWallet(newWallet);
      setPublicKey(newWallet.publicKey.toString());
      setBalance(0);
    } catch (error) {
      console.error('Error creating wallet:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const connectWallet = (privateKey: string) => {
    try {
      setIsLoading(true);
      // In a real app, you'd decode the private key properly
      const keypair = Keypair.generate(); // Placeholder
      setWallet(keypair);
      setPublicKey(keypair.publicKey.toString());
      setBalance(0);
    } catch (error) {
      console.error('Error connecting wallet:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const disconnectWallet = () => {
    setWallet(null);
    setPublicKey(null);
    setBalance(0);
  };

  useEffect(() => {
    if (publicKey) {
      const fetchBalance = async () => {
        try {
          const pubKey = new PublicKey(publicKey);
          const bal = await connection.getBalance(pubKey);
          setBalance(bal / 1e9); // Convert lamports to SOL
        } catch (error) {
          console.error('Error fetching balance:', error);
        }
      };

      fetchBalance();
      const interval = setInterval(fetchBalance, 10000); // Update every 10 seconds
      return () => clearInterval(interval);
    }
  }, [publicKey]);

  const value: WalletContextType = {
    wallet,
    publicKey,
    balance,
    createWallet,
    connectWallet,
    disconnectWallet,
    isLoading,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}; 