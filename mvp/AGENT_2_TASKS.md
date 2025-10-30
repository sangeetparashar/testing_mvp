# Agent 2: Rust Backend Agent - Task Assignments

## **Priority: HIGH - Build High-Performance Trading Engine**

### **Task 1: Rust Project Structure Setup**
**Files to create:**
- `mvp/services/trading-engine/Cargo.toml`
- `mvp/services/trading-engine/src/main.rs`
- `mvp/services/trading-engine/src/lib.rs`
- `mvp/services/trading-engine/src/config.rs`
- `mvp/services/trading-engine/src/models/`
- `mvp/services/trading-engine/src/services/`

**Deliverables:**
1. Complete Rust project structure
2. Basic API server with Actix-web
3. Configuration management
4. Database connection setup

### **Task 2: Trading Engine Core**
**Files to create:**
- `mvp/services/trading-engine/src/services/order_book.rs`
- `mvp/services/trading-engine/src/services/matching_engine.rs`
- `mvp/services/trading-engine/src/services/portfolio_service.rs`
- `mvp/services/trading-engine/src/services/market_data.rs`

**Deliverables:**
1. High-performance order book implementation
2. Real-time matching engine
3. Portfolio management service
4. Market data aggregation

### **Task 3: API Endpoints**
**Files to create:**
- `mvp/services/trading-engine/src/handlers/trade_handlers.rs`
- `mvp/services/trading-engine/src/handlers/order_handlers.rs`
- `mvp/services/trading-engine/src/handlers/portfolio_handlers.rs`
- `mvp/services/trading-engine/src/handlers/market_handlers.rs`

**Deliverables:**
1. RESTful API endpoints for trading
2. WebSocket endpoints for real-time data
3. Order management endpoints
4. Portfolio tracking endpoints

### **Task 4: Performance Optimization**
**Files to create:**
- `mvp/services/trading-engine/src/utils/performance.rs`
- `mvp/services/trading-engine/src/utils/caching.rs`
- `mvp/services/trading-engine/benchmarks/`

**Deliverables:**
1. Sub-millisecond latency trading
2. Memory-efficient data structures
3. Connection pooling
4. Performance benchmarks

### **Task 5: Integration with Existing Services**
**Files to work on:**
- `mvp/services/trading-engine/src/integration/kafka_client.rs`
- `mvp/services/trading-engine/src/integration/redis_client.rs`
- `mvp/services/trading-engine/src/integration/postgres_client.rs`

**Deliverables:**
1. Kafka event publishing
2. Redis caching integration
3. PostgreSQL data persistence
4. Event-driven architecture integration

## **Success Criteria:**
- Trading engine handles 10,000+ orders/second
- Sub-millisecond latency
- 99.9% uptime
- Complete API documentation
- Integration with existing services

## **Start Working Now:**
1. Begin with Task 1 - Set up Rust project structure
2. Focus on high-performance implementation
3. Report progress every 2 hours
4. Ask for clarification if needed 