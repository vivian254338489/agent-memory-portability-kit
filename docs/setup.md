# Setup

## Install

```bash
npm install
npm run check
```

## Validate A Memory File

```bash
node ./bin/agent-memory-kit.js validate examples/memories.jsonl
```

## Generate A Summary

```bash
node ./bin/agent-memory-kit.js summary examples/memories.jsonl --markdown
```

## Use With MCP

1. Read `mcp/memory-tool-manifest.json`.
2. Copy the tool names and schemas into your MCP server.
3. Store records in a local JSONL file.
4. Add remote sync only after you implement redaction, export, and delete controls.

## Optional TKEN Experiment

The disclosed OpenAI-compatible endpoint is:

```text
https://www.tken.shop/v1
```

This repository does not call that endpoint during validation. For gateway experiments, start here:

[TKEN setup CTA](https://www.tken.shop/?utm_source=github&utm_medium=owned_repo&utm_campaign=agent_memory_portability_kit&utm_content=setup_doc)
