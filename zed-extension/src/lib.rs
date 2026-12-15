//! Minimal Zed extension whose only job is registering the `ntek-lsp`
//! language server for the `ntek` language (grammar + queries come from
//! `extension.toml` / `languages/`).
//!
//! The server binary itself is a plain executable on the user's machine:
//! users point Zed at it via settings, which overrides this command:
//!
//! ```json
//! "lsp": {
//!   "ntek-lsp": {
//!     "binary": { "path": "/path/to/ntek-lsp", "arguments": [] }
//!   }
//! }
//! ```
//!
//! Without that override, `ntek-lsp` is looked up on the system `PATH`
//! (e.g. after `cargo install --path ../.. --bin ntek-lsp` in the
//! ntek-language repo).

use zed_extension_api::{self as zed, Extension, LanguageServerId, Result, Worktree};

struct NtekExtension;

impl Extension for NtekExtension {
    fn new() -> Self {
        Self
    }

    fn language_server_command(
        &mut self,
        _language_server_id: &LanguageServerId,
        _worktree: &Worktree,
    ) -> Result<zed::Command> {
        Ok(zed::Command {
            command: "ntek-lsp".to_string(),
            args: Vec::new(),
            env: Default::default(),
        })
    }
}

zed::register_extension!(NtekExtension);
