#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::webview::NewWindowResponse;
use tauri::{Url, WebviewUrl, WebviewWindowBuilder};

const START: &str = "https://albdr00.github.io/Buxheti-im/";

/// Faqet që hapen brenda programit: aplikacioni dhe hyrja te Google Drive / Dropbox.
fn inside(u: &Url) -> bool {
    match u.scheme() {
        "about" | "data" | "blob" => true,
        "https" | "http" => match u.host_str() {
            Some(h) => {
                h == "albdr00.github.io"
                    || h.ends_with(".google.com")
                    || h == "google.com"
                    || h.ends_with(".googleusercontent.com")
                    || h.ends_with(".gstatic.com")
                    || h.ends_with(".dropbox.com")
                    || h == "dropbox.com"
            }
            None => false,
        },
        _ => false,
    }
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let url: Url = START.parse().expect("adresa");
            WebviewWindowBuilder::new(app, "main", WebviewUrl::External(url))
                .title("Buxheti Im")
                .inner_size(1280.0, 820.0)
                .min_inner_size(420.0, 600.0)
                .center()
                .on_navigation(|u| {
                    if inside(u) {
                        true
                    } else {
                        // email, WhatsApp, SMS, faqe të tjera: hapen me programin e Windows-it
                        let _ = open::that(u.as_str());
                        false
                    }
                })
                .on_new_window(|u, _features| {
                    if inside(&u) {
                        NewWindowResponse::Allow
                    } else {
                        let _ = open::that(u.as_str());
                        NewWindowResponse::Deny
                    }
                })
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("Buxheti Im nuk u hap");
}
