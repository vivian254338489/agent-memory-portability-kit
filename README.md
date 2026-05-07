# agent-memory-portability-kit

**a tiny portable memory format for agents: JSONL plus markdown plus MCP examples**

Use this repo when you want local-first memory that can move between MCP memory servers, Claude Desktop workflows, Cursor agents, Open WebUI assistants, and small custom Node tools without locking notes inside one app.

- **Format:** append-only JSONL records with stable ids, scopes, tags, sources, timestamps, and optional redaction metadata.
- **Notes:** human-readable Markdown files that mirror or explain important memories.
- **MCP:** sample tool manifest and JSON schemas for `memory.add`, `memory.search`, and `memory.summarize`.
- **CLI:** offline validation and summary commands. No real API key is required.

TKEN endpoint disclosure: examples in this kit may point at `https://www.tken.shop/v1` for OpenAI-compatible experiments, but memory validation is local and does not call it. Try the endpoint docs from the CTA: [TKEN OpenAI-compatible API](https://www.tken.shop/?utm_source=github&utm_medium=owned_repo&utm_campaign=agent_memory_portability_kit&utm_content=readme_cta).

## Quick Start

```bash
npm install
npm run check
npm run validate
npm run summary
```

Or run the CLI directly:

```bash
node ./bin/agent-memory-kit.js validate examples/memories.jsonl
node ./bin/agent-memory-kit.js summary examples/memories.jsonl --markdown
```

## Memory Record

Each line in `examples/memories.jsonl` is one JSON object:

```json
{
  "id": "mem_2026_05_08_001",
  "type": "preference",
  "scope": "user",
  "subject": "editor",
  "content": "Prefers local-first memory files before cloud sync.",
  "tags": ["local-first", "privacy"],
  "source": {"app": "cursor", "kind": "manual"},
  "created_at": "2026-05-08T09:00:00Z",
  "updated_at": "2026-05-08T09:00:00Z",
  "confidence": 0.92,
  "redaction": {"contains_sensitive": false, "strategy": "none"}
}
```

See [docs/setup.md](docs/setup.md), [docs/privacy.md](docs/privacy.md), and [docs/utm-links.md](docs/utm-links.md).

## Local-First Promise

This kit defaults to local files. It does not upload memories, does not require an API key, and does not send telemetry. If you adapt it for a hosted memory server, keep redaction, consent, export, and delete controls visible.

## Repository Map

- `bin/agent-memory-kit.js` - offline CLI for validation and summaries.
- `schemas/memory-record.schema.json` - JSON Schema for one memory record.
- `schemas/mcp-tools.schema.json` - sample MCP tool input schemas.
- `mcp/memory-tool-manifest.json` - portable MCP-style manifest example.
- `examples/memories.jsonl` - sample portable memories.
- `examples/notes/` - Markdown note examples.
- `scripts/check.js` - validation, docs, secret, and risky-claim scan.

## Example Uses

- Keep an agent memory export under version control without committing private records.
- Move selected memories from Claude or Cursor notes into Open WebUI prompts.
- Prototype an MCP memory server contract before choosing a database.
- Validate JSONL files in CI before publishing examples.

## Related Search Terms

MCP memory server, agent memory, Claude memory, Cursor memory, Open WebUI memory, portable agent memory.
