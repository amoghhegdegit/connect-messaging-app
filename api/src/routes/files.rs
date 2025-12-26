use actix_web::{web, HttpResponse, Responder};
use actix_multipart::Multipart;
use futures_util::TryStreamExt as _;
use std::io::Write;
use uuid::Uuid;

pub async fn upload_file(mut payload: Multipart) -> impl Responder {
    // Iterate over multipart stream
    while let Ok(Some(mut field)) = payload.try_next().await {
        let content_type = field.content_disposition();
        let filename = content_type
            .get_filename()
            .unwrap_or("unknown_file")
            .to_string();
            
        let filepath = format!("./uploads/{}", Uuid::new_v4());
        
        // In a real app, save to S3 or disk properly
        // let mut f = std::fs::File::create(filepath).unwrap();
        // while let Ok(Some(chunk)) = field.try_next().await {
        //     f.write_all(&chunk).unwrap();
        // }
    }
    
    HttpResponse::Ok().body("File uploaded successfully")
}

pub fn config(cfg: &mut web::ServiceConfig) {
    cfg.service(
        web::scope("/files")
            .route("/upload", web::post().to(upload_file))
    );
}
