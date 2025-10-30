use actix_web::{web, App, HttpServer, HttpResponse, Responder};
use serde::{Deserialize, Serialize};
use std::sync::Mutex;
use uuid::Uuid;

#[derive(Deserialize, Serialize, Clone)]
struct Order {
    id: String,
    user_id: String,
    market: String,
    side: String, // "buy" or "sell"
    amount: f64,
    price: f64,
}

#[derive(Serialize, Clone)]
struct Trade {
    trade_id: String,
    buy_order_id: String,
    sell_order_id: String,
    market: String,
    amount: f64,
    price: f64,
}

#[derive(Default)]
struct AppState {
    buy_orders: Vec<Order>,
    sell_orders: Vec<Order>,
    trades: Vec<Trade>,
}

type SharedState = web::Data<Mutex<AppState>>;

async fn health() -> impl Responder {
    HttpResponse::Ok().json(serde_json::json!({
        "status": "OK",
        "service": "trading-engine"
    }))
}

async fn place_order(state: SharedState, order: web::Json<Order>) -> impl Responder {
    let order = order.into_inner();
    if order.side != "buy" && order.side != "sell" {
        return HttpResponse::BadRequest().json(serde_json::json!({ "error": "Invalid side, must be 'buy' or 'sell'" }));
    }
    if order.amount <= 0.0 || order.price <= 0.0 {
        return HttpResponse::BadRequest().json(serde_json::json!({ "error": "Amount and price must be positive" }));
    }
    if order.market.is_empty() || order.user_id.is_empty() {
        return HttpResponse::BadRequest().json(serde_json::json!({ "error": "Market and user_id are required" }));
    }
    let mut state = state.lock().unwrap();
    let mut order = order;
    order.id = Uuid::new_v4().to_string();
    let mut matched = false;
    if order.side == "buy" {
        if let Some(pos) = state.sell_orders.iter().position(|o| o.market == order.market && o.price <= order.price) {
            let sell_order = state.sell_orders.remove(pos);
            let trade = Trade {
                trade_id: Uuid::new_v4().to_string(),
                buy_order_id: order.id.clone(),
                sell_order_id: sell_order.id.clone(),
                market: order.market.clone(),
                amount: order.amount.min(sell_order.amount),
                price: sell_order.price,
            };
            state.trades.push(trade);
            matched = true;
        }
        if !matched {
            state.buy_orders.push(order.clone());
        }
    } else if order.side == "sell" {
        if let Some(pos) = state.buy_orders.iter().position(|o| o.market == order.market && o.price >= order.price) {
            let buy_order = state.buy_orders.remove(pos);
            let trade = Trade {
                trade_id: Uuid::new_v4().to_string(),
                buy_order_id: buy_order.id.clone(),
                sell_order_id: order.id.clone(),
                market: order.market.clone(),
                amount: order.amount.min(buy_order.amount),
                price: buy_order.price,
            };
            state.trades.push(trade);
            matched = true;
        }
        if !matched {
            state.sell_orders.push(order.clone());
        }
    }
    HttpResponse::Ok().json(order)
}

async fn cancel_order(state: SharedState, info: web::Path<String>) -> impl Responder {
    let mut state = state.lock().unwrap();
    let order_id = info.into_inner();
    let before = state.buy_orders.len() + state.sell_orders.len();
    state.buy_orders.retain(|o| o.id != order_id);
    state.sell_orders.retain(|o| o.id != order_id);
    let after = state.buy_orders.len() + state.sell_orders.len();
    if before == after {
        return HttpResponse::NotFound().json(serde_json::json!({ "error": "Order not found" }));
    }
    HttpResponse::Ok().json(serde_json::json!({ "cancelled": order_id }))
}

async fn get_trades(state: SharedState) -> impl Responder {
    let state = state.lock().unwrap();
    HttpResponse::Ok().json(&state.trades)
}

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    let state = web::Data::new(Mutex::new(AppState::default()));
    HttpServer::new(move || {
        App::new()
            .app_data(state.clone())
            .route("/health", web::get().to(health))
            .route("/order", web::post().to(place_order))
            .route("/order/{id}", web::delete().to(cancel_order))
            .route("/trades", web::get().to(get_trades))
    })
    .bind(("127.0.0.1", 8080))?
    .run()
    .await
}
