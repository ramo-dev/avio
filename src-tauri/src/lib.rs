mod files;
mod keychain;
mod navigation;

use tauri::{
    AppHandle, Config, Manager, Theme, Url, WebviewUrl, WebviewWindowBuilder,
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    webview::NewWindowResponse,
    window::Color,
};
use tauri_plugin_opener::OpenerExt;

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.show();
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .plugin(tauri_plugin_log::Builder::default().build())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_deep_link::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            keychain::keychain_available,
            keychain::keychain_set,
            keychain::keychain_get,
            keychain::keychain_delete,
            files::save_attachment,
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

            let show = MenuItem::with_id(app, "show", "Show Avio", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit Avio", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show, &quit])?;
            let mut tray = TrayIconBuilder::new()
                .menu(&menu)
                .show_menu_on_left_click(true)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => {
                        if let Some(window) = app.get_webview_window("main") {
                            let _ = window.show();
                            let _ = window.unminimize();
                            let _ = window.set_focus();
                        }
                    }
                    "quit" => app.exit(0),
                    _ => {}
                });
            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }
            tray.build(app)?;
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
