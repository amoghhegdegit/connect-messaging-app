use actix_web::{web, HttpResponse, Responder};

pub async fn get_history() -> impl Responder {
    HttpResponse::Ok().body("Chat history")
}

pub fn config(cfg: &mut web::ServiceConfig) {
    cfg.service(
        web::scope("/messages")
            .route("/history", web::get().to(get_history))
    );
}
