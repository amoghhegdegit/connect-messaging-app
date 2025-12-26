use actix_web::web;

pub mod auth;
pub mod chat;
pub mod files;

pub fn config(cfg: &mut web::ServiceConfig) {
    cfg.service(
        web::scope("/api")
            .configure(auth::config)
            .configure(chat::config)
            .configure(files::config)
    );
}
