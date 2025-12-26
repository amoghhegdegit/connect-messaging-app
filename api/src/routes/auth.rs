use actix_web::{web, HttpResponse, Responder};
use serde::{Deserialize, Serialize};
use crate::db::DbPool;
use crate::models::User;
use uuid::Uuid;
use sqlx::query_as;

#[derive(Deserialize)]
pub struct RegisterRequest {
    email: Option<String>,
    phone: Option<String>,
    password: String,
    display_name: String,
}

#[derive(Serialize)]
pub struct AuthResponse {
    user: User,
    token: String,
}

pub async fn register(
    pool: web::Data<DbPool>,
    req: web::Json<RegisterRequest>,
) -> impl Responder {
    // Hash password (placeholder)
    let password_hash = format!("hashed_{}", req.password);

    let user_id = Uuid::new_v4();
    
    let user = sqlx::query_as!(
        User,
        r#"
        INSERT INTO users (id, email, phone, password_hash, display_name)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
        "#,
        user_id,
        req.email,
        req.phone,
        password_hash,
        req.display_name
    )
    .fetch_one(pool.get_ref())
    .await;

    match user {
        Ok(user) => HttpResponse::Ok().json(AuthResponse {
            user,
            token: "dummy_jwt_token".to_string(),
        }),
        Err(e) => {
            eprintln!("Registration error: {}", e);
            HttpResponse::InternalServerError().finish()
        }
    }
}

pub async fn login() -> impl Responder {
    HttpResponse::Ok().body("Login endpoint")
}

pub fn config(cfg: &mut web::ServiceConfig) {
    cfg.service(
        web::scope("/auth")
            .route("/register", web::post().to(register))
            .route("/login", web::post().to(login))
    );
}
