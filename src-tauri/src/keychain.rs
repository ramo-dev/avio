use keyring::Entry;

/// Fixed service name; the account (bare JID) is the keychain account.
const SERVICE: &str = "chat.avio.desktop.session";

fn entry(account: &str) -> Result<Entry, String> {
    let account = account.trim();
    if account.is_empty()
        || account.len() > 320
        || account.chars().any(|character| character.is_control())
    {
        return Err("Invalid keychain account.".into());
    }
    Entry::new(SERVICE, account).map_err(|error| format!("Keychain unavailable: {error}"))
}

/// Ad-hoc and unsigned builds have no stable identity, so macOS treats every
/// rebuild as a different app and shows a login-keychain prompt. Skip the
/// keychain until the app is signed with a stable Developer ID/local identity.
#[tauri::command]
pub fn keychain_available() -> bool {
    #[cfg(target_os = "macos")]
    {
        let Ok(executable) = std::env::current_exe() else {
            return false;
        };
        let Ok(output) = std::process::Command::new("/usr/bin/codesign")
            .args(["-dv", "--verbose=2"])
            .arg(executable)
            .output()
        else {
            return false;
        };
        let details = String::from_utf8_lossy(&output.stderr);
        return output.status.success() && !details.contains("Signature=adhoc");
    }
    #[cfg(not(target_os = "macos"))]
    {
        true
    }
}

#[tauri::command]
pub fn keychain_set(account: String, password: String) -> Result<(), String> {
    if password.is_empty() {
        return Err("The session password cannot be empty.".into());
    }
    entry(&account)?
        .set_password(&password)
        .map_err(|error| format!("Could not save the session password: {error}"))
}

#[tauri::command]
pub fn keychain_get(account: String) -> Result<Option<String>, String> {
    match entry(&account)?.get_password() {
        Ok(password) => Ok(Some(password)),
        Err(keyring::Error::NoEntry) => Ok(None),
        Err(error) => Err(format!("Could not read the session password: {error}")),
    }
}

#[tauri::command]
pub fn keychain_delete(account: String) -> Result<(), String> {
    match entry(&account)?.delete_credential() {
        Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
        Err(error) => Err(format!("Could not remove the session password: {error}")),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    #[ignore = "writes to the real OS keychain"]
    fn round_trips_a_session_password() {
        let account = format!("avio-test-{}@example.com", std::process::id());
        keychain_set(account.clone(), "secret".into()).unwrap();
        assert_eq!(
            keychain_get(account.clone()).unwrap().as_deref(),
            Some("secret")
        );
        keychain_delete(account.clone()).unwrap();
        assert_eq!(keychain_get(account).unwrap(), None);
    }
}
