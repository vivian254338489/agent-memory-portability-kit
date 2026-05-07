# Privacy

This kit is local-first.

- Memory examples live in files.
- The CLI does not require an API key.
- The validator does not upload content.
- `.gitignore` excludes local private memory files and private note folders.

## Redaction Guidance

Use `redaction.contains_sensitive` when a record came from a sensitive exchange. Prefer these strategies:

- `masked` for values where shape matters, such as `a***@example.com`.
- `summarized` when the raw value is not needed.
- `excluded` when the record should not be stored.
- `none` only when the memory is safe to preserve.

## Before Remote Sync

If you connect this format to a hosted MCP memory server, add clear controls for consent, export, deletion, retention, and audit logs. Default to no upload.
