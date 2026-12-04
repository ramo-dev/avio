mod keychain;
mod navigation;

use tauri::{
    AppHandle, Config, Theme, Url, WebviewUrl, WebviewWindowBuilder, webview::NewWindowResponse,
    window::Color,
};
use tauri_plugin_opener::OpenerExt;

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            keychain::keychain_available,
            keychain::keychain_set,
            keychain::keychain_get,
            keychain::keychain_delete,
        ])
        .setup(|app| {
            let dev_origin = dev_origin(app.config());
            let navigation_app = app.handle().clone();
            let new_window_app = app.handle().clone();
            let navigation_dev_origin = dev_origin.clone();

            let window =
                WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()))
                    .title("Avio")
                    .inner_size(1100.0, 760.0)
                    .min_inner_size(360.0, 480.0)
                    .background_color(Color(255, 255, 255, 255))
                    .on_navigation(move |url| {
                        if navigation::is_app_url(url, navigation_dev_origin.as_deref()) {
                            return true;
                        }
                        open_external(&navigation_app, url);
                        false
                    })
                    .on_new_window(move |url, _features| {
                        open_external(&new_window_app, &url);
                        NewWindowResponse::Deny
                    })
                    .build()?;

            if matches!(window.theme(), Ok(Theme::Dark)) {
                let _ = window.set_background_color(Some(Color(10, 10, 11, 255)));
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Avio");
}

fn dev_origin(config: &Config) -> Option<String> {
    if !cfg!(debug_assertions) {
        return None;
    }
    config
        .build
        .dev_url
        .as_ref()
        .map(|url| url.origin().ascii_serialization())
}

fn open_external(app: &AppHandle, url: &Url) {
    if navigation::is_external_link(url) {
        let _ = app.opener().open_url(url.as_str(), None::<&str>);
    }
}
