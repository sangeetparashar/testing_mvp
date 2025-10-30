# Agent Coordination & Communication Protocol

## **🚀 ALL AGENTS - START WORKING IMMEDIATELY**

### **Agent Status: ACTIVE**
- **Agent 1**: Node.js Backend - Working on outbox integration
- **Agent 2**: Rust Backend - Building trading engine
- **Agent 3**: Mobile/Frontend - Enhancing React Native app
- **Agent 4**: DevOps/Infrastructure - Setting up CI/CD

---

## **Communication Protocol**

### **Status Reports**
- **Frequency**: Every 2 hours
- **Format**: Brief update with progress, blockers, and next steps
- **Channel**: Update your respective task file with progress

### **Coordination Points**
- **Database Schema Changes**: Coordinate with Agent 1
- **API Changes**: Coordinate with Agent 3
- **Infrastructure Changes**: Coordinate with Agent 4
- **Performance Requirements**: Coordinate with Agent 2

### **Dependencies**
- **Agent 1** ↔ **Agent 3**: API contracts and data models
- **Agent 2** ↔ **Agent 1**: Trading service integration
- **Agent 4** ↔ **All**: Infrastructure and deployment
- **Agent 3** ↔ **Agent 4**: Mobile app deployment

---

## **Immediate Actions Required**

### **Agent 1: Node.js Backend**
1. **Start with**: `mvp/services/trade-service/src/controllers/tradeController.ts`
2. **Add outbox events** to all trade operations
3. **Report progress** in `AGENT_1_TASKS.md`

### **Agent 2: Rust Backend**
1. **Start with**: `mvp/services/trading-engine/Cargo.toml`
2. **Set up project structure** and basic API server
3. **Report progress** in `AGENT_2_TASKS.md`

### **Agent 3: Mobile/Frontend**
1. **Start with**: `mvp/mobile/src/components/`
2. **Create modern UI components** with Instagram-like design
3. **Report progress** in `AGENT_3_TASKS.md`

### **Agent 4: DevOps/Infrastructure**
1. **Start with**: `.github/workflows/ci.yml`
2. **Set up CI/CD pipeline** for automated testing
3. **Report progress** in `AGENT_4_TASKS.md`

---

## **Success Metrics**

### **Phase 3 Goals (This Week)**
- ✅ All services have outbox integration
- ✅ Rust trading engine basic structure
- ✅ Mobile app UI improvements
- ✅ CI/CD pipeline operational

### **Phase 4 Goals (Next Week)**
- ✅ Complete trading engine
- ✅ Full mobile app features
- ✅ Production deployment
- ✅ Performance optimization

---

## **Emergency Protocol**

### **If You Need Help**
1. **Check existing documentation** first
2. **Ask specific questions** with context
3. **Provide error messages** and stack traces
4. **Suggest solutions** when possible

### **If You Block Another Agent**
1. **Communicate immediately** about the blocker
2. **Provide alternative approaches** if possible
3. **Coordinate timing** for dependent work
4. **Update task files** with blocker status

---

## **Quality Standards**

### **Code Quality**
- **TypeScript/JavaScript**: ESLint + Prettier
- **Rust**: Clippy + rustfmt
- **React Native**: ESLint + Prettier
- **Infrastructure**: Terraform fmt + validate

### **Testing Requirements**
- **Unit Tests**: > 80% coverage
- **Integration Tests**: All API endpoints
- **Performance Tests**: Load testing scripts
- **Security Tests**: Vulnerability scanning

### **Documentation Requirements**
- **API Documentation**: OpenAPI specs
- **Code Comments**: Clear and helpful
- **README Files**: Setup and usage instructions
- **Architecture Docs**: System design and flows

---

## **Ready to Start!**

**All agents are now activated and should begin working immediately on their assigned tasks. Report progress every 2 hours and coordinate as needed.**

**Let's build the production-grade Momento MVP together! 🚀** 