# Momento App - Web3 Trading Platform

## Overview
A production-grade iOS and Android Web3 trading platform where creators mint SPL tokens and fans trade them on Solana. Built with React Native, Node.js microservices, Rust smart contracts, and AWS infrastructure.

## 🚀 Project Status: **IN DEVELOPMENT**

### Architecture
- **Frontend:** React Native + Expo
- **Backend:** Node.js/TypeScript microservices
- **Web3:** Rust/Anchor smart contracts on Solana
- **Infrastructure:** AWS EKS, Aurora PostgreSQL, MongoDB, MSK Kafka
- **Security:** WAF, CloudWatch, X-Ray, Secrets Manager

### Key Features
- ✅ 100M SPL token minting for creators
- ✅ Tiered presale system ($10K→$1M caps)
- ✅ CreatorSwap DEX (XYK AMM + CLOB)
- ✅ KYC integration (Veriff)
- ✅ WalletConnect integration
- ✅ Fiat on/off-ramp (Circle/Coinbase)
- ✅ Social feed with stories and posts
- ✅ Real-time market data and trading

## 📁 Project Structure

```
mvp/
├── docs/                    # Project documentation
│   ├── database-schemas.md  # PostgreSQL + MongoDB schemas
│   ├── api-architecture.md  # API/BFF layer design
│   ├── kafka-eventing.md   # Event-driven architecture
│   └── parallel-agent-workflow.md # Implementation plan
├── infrastructure/          # AWS Terraform configs
├── services/               # Backend microservices
├── contracts/              # Solana smart contracts
├── mobile/                 # React Native app
└── README.md
```

## 🏗️ Development Phases

### Phase 1: Foundation (Weeks 1-2) - **IN PROGRESS**
- [x] Database schema design
- [x] API architecture planning
- [x] Event-driven architecture setup
- [ ] AWS infrastructure provisioning
- [ ] Microservice scaffolding
- [ ] React Native app initialization

### Phase 2: Core Services (Weeks 3-5)
- [ ] Smart contract development
- [ ] Authentication & KYC services
- [ ] Payment processing integration
- [ ] Basic UI implementation

### Phase 3: Feature Integration (Weeks 6-8)
- [ ] DEX integration
- [ ] Social features
- [ ] Trading interface
- [ ] Advanced UI/UX

### Phase 4: Testing & Launch (Weeks 9-14)
- [ ] Security audits
- [ ] Performance optimization
- [ ] Production deployment
- [ ] App store submission

## 🛠️ Quick Start

### Prerequisites
- Node.js 18+
- Rust 1.70+
- Docker
- AWS CLI
- Solana CLI

### Development Setup
```bash
# Clone repository
git clone <repository-url>
cd mvp

# Install dependencies
npm install

# Start development environment
npm run dev
```

## 📊 Success Metrics
- **API Response Time:** < 250ms P90
- **App Launch Time:** < 3 seconds  
- **Uptime:** 99.95% monthly
- **Target Users:** 1M DAU
- **Trading Volume:** $10M monthly

## 🔗 Links
- [Figma Designs](https://www.figma.com/design/dJ3cTKgz1VIbkUKLdDirLu/Middle-Men-Misc)
- [Project Documentation](./docs/)
- [API Documentation](./docs/api-architecture.md)

## 📞 Support
For development questions or issues, please refer to the documentation in the `docs/` directory or create an issue in the repository.

---

**Built with ❤️ for the Web3 creator economy**
