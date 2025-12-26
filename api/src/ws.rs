use actix_web::{rt, web, Error, HttpRequest, HttpResponse};
use actix_ws::Message;
use futures_util::StreamExt as _;
use log::{error, info};
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use std::sync::Arc;
use tokio::sync::Mutex;
use std::collections::HashMap;

// Simple in-memory session store for demo purposes
// In a real app, this might be Redis or a more robust actor system
type Sessions = Arc<Mutex<HashMap<Uuid, actix_ws::Session>>>;

pub async fn ws_index(
    req: HttpRequest,
    stream: web::Payload,
    sessions: web::Data<Sessions>,
) -> Result<HttpResponse, Error> {
    let (res, mut session, mut msg_stream) = actix_ws::handle(&req, stream)?;
    
    // Extract user_id from query params or auth header (simplified for now)
    // In production, validate JWT token here
    let user_id = Uuid::new_v4(); // Placeholder: should be real user ID
    
    info!("New WebSocket connection: {}", user_id);

    rt::spawn(async move {
        sessions.lock().await.insert(user_id, session.clone());

        while let Some(Ok(msg)) = msg_stream.next().await {
            match msg {
                Message::Text(text) => {
                    // Handle incoming text message
                    // Parse message, save to DB, forward to recipient
                    info!("Received message: {}", text);
                    // Echo back for now
                    if let Err(e) = session.text(text).await {
                        error!("Failed to send message: {}", e);
                    }
                }
                Message::Close(reason) => {
                    info!("WebSocket closed: {:?}", reason);
                    sessions.lock().await.remove(&user_id);
                    break;
                }
                _ => {}
            }
        }
        
        sessions.lock().await.remove(&user_id);
    });

    Ok(res)
}
