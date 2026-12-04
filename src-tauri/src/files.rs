use tauri::AppHandle;
use tauri_plugin_dialog::DialogExt;

/// Native save for attachment bytes that already live in the webview.
/// The path is chosen by the OS dialog, so the command never writes to an
/// arbitrary path supplied by page script.
#[tauri::command]
pub async fn save_attachment(
    app: AppHandle,
    name: String,
    bytes: Vec<u8>,
) -> Result<Option<String>, String> {
    let selected = app
        .dialog()
        .file()
        .set_file_name(&name)
        .blocking_save_file();
    let Some(file_path) = selected else {
        return Ok(None);
    };
    let path = file_path
        .into_path()
        .map_err(|error| format!("Could not resolve the save location: {error}"))?;
    std::fs::write(&path, bytes)
        .map_err(|error| format!("Could not save the attachment: {error}"))?;
    Ok(Some(path.to_string_lossy().to_string()))
}
