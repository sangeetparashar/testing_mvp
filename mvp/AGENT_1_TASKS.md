# Agent 1: Node.js Backend Agent - Task Assignments

## **Priority: HIGH - Complete Outbox Integration**

### **Task 1: Complete Outbox Pattern Integration**
**Files to work on:**
- `mvp/services/trade-service/src/controllers/tradeController.ts`
- `mvp/services/social-service/src/controllers/socialController.ts`
- `mvp/services/kyc-service/src/controllers/kycController.ts`
- `mvp/services/wallet-service/src/controllers/walletController.ts`

**Deliverables:**
1. Add outbox event writes to all key operations
2. Implement proper error handling for outbox writes
3. Add event types for each service domain

### **Task 2: Service Refactoring & Error Handling**
**Files to work on:**
- `mvp/services/auth-service/src/middleware/errorHandler.ts`
- `mvp/services/trade-service/src/middleware/errorHandler.ts`
- `mvp/services/social-service/src/middleware/errorHandler.ts`
- `mvp/services/kyc-service/src/middleware/errorHandler.ts`

**Deliverables:**
1. Standardize error handling across all services
2. Add comprehensive logging
3. Implement proper HTTP status codes
4. Add request validation middleware

### **Task 3: Test Coverage Implementation**
**Files to create:**
- `mvp/services/auth-service/tests/`
- `mvp/services/trade-service/tests/`
- `mvp/services/social-service/tests/`
- `mvp/services/kyc-service/tests/`

**Deliverables:**
1. Unit tests for all controllers
2. Integration tests for database operations
3. Mock tests for external dependencies
4. Test coverage > 80%

### **Task 4: API Documentation**
**Files to work on:**
- `mvp/services/auth-service/openapi.yaml`
- `mvp/services/trade-service/openapi.yaml`
- `mvp/services/social-service/openapi.yaml`

**Deliverables:**
1. Complete OpenAPI specifications
2. API documentation with examples
3. Postman collections for testing

## **Success Criteria:**
- All services have outbox integration
- Test coverage > 80%
- Error handling standardized
- API documentation complete

## **Start Working Now:**
1. Begin with Task 1 - Complete outbox integration
2. Focus on trade-service and social-service first
3. Report progress every 2 hours
4. Ask for clarification if needed 