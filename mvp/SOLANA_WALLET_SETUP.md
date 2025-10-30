# Solana Wallet Setup for Momento MVP

## Wallet Information

### Public Key
```
8vAYVki7Xd7spJyxHLsFaXcJUsCrAChcWwpTcQ63kTZf
```

### Private Key (Base64)
```
VJ9ibzzGgTa08ZRMSJ6JrWqqPdX7GiLH6qjbNv50r711oGG3XAddHwu8GS35GSPro+pe7tkV9OLoc9oVnojXRg==
```

### Keypair File Location
```
/Users/andrewsacchetti/.config/solana/momento-test-keypair.json
```

### Seed Phrase (Backup)
```
kiwi toward worry farm spring pact across economy vast female pattern treat
```

## Current Balance
- **Network**: Solana Devnet
- **Balance**: 2 SOL
- **RPC URL**: https://api.devnet.solana.com

## Environment Variables
The following environment variables are now configured in `setup-keys.sh`:

```bash
export SOLANA_WALLET_PRIVATE_KEY="VJ9ibzzGgTa08ZRMSJ6JrWqqPdX7GiLH6qjbNv50r711oGG3XAddHwu8GS35GSPro+pe7tkV9OLoc9oVnojXRg=="
export SOLANA_RPC_URL="https://api.devnet.solana.com"
export SOLANA_ENVIRONMENT="devnet"
```

## Commands Used

### Installation
```bash
brew install solana
```

### Configuration
```bash
solana config set --url devnet
```

### Keypair Generation
```bash
solana-keygen new --outfile ~/.config/solana/momento-test-keypair.json
```

### Airdrop
```bash
solana airdrop 2 8vAYVki7Xd7spJyxHLsFaXcJUsCrAChcWwpTcQ63kTZf --url devnet
```

### Balance Check
```bash
solana balance 8vAYVki7Xd7spJyxHLsFaXcJUsCrAChcWwpTcQ63kTZf --url devnet
```

## Testing Your Setup

1. **Source the environment variables:**
   ```bash
   cd mvp
   source setup-keys.sh
   ```

2. **Test the demo:**
   ```bash
   ./demo-start-all.sh
   ```

3. **Check Solana service status:**
   ```bash
   curl http://localhost:3003/solana/status
   ```

## Security Notes

- This wallet is for **testing purposes only** on Solana devnet
- The private key is stored in base64 format in the environment variables
- Keep the seed phrase secure for wallet recovery
- Never use this wallet for mainnet transactions
- The wallet has 2 SOL for testing transactions

## Next Steps

1. Start your services with `./demo-start-all.sh`
2. Test wallet creation and transactions through the API
3. Verify Solana integration is working properly
4. Use this wallet for all devnet testing in your Momento MVP
