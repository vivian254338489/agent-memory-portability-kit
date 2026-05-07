#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateMemoryRecord, summarizeRecords, readJsonl } from "../src/memory.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function usage() {
  return `agent-memory-kit

Usage:
  agent-memory-kit validate <file.jsonl>
  agent-memory-kit summary <file.jsonl> [--markdown]
`;
}

function fail(message, code = 1) {
  console.error(message);
  process.exit(code);
}

const [command, input, ...flags] = process.argv.slice(2);
if (!command || command === "-h" || command === "--help") {
  console.log(usage());
  process.exit(0);
}

const file = input ? path.resolve(process.cwd(), input) : "";
if (!file || !fs.existsSync(file)) {
  fail(`Missing input file.\n\n${usage()}`);
}

const schemaPath = path.resolve(__dirname, "../schemas/memory-record.schema.json");
const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8"));
const records = readJsonl(file);

if (command === "validate") {
  const errors = [];
  records.forEach((record, index) => {
    for (const error of validateMemoryRecord(record, schema)) {
      errors.push(`line ${index + 1}: ${error}`);
    }
  });

  if (errors.length) {
    fail(`Invalid memory JSONL:\n${errors.join("\n")}`);
  }

  console.log(`OK: ${records.length} memory records are valid.`);
  process.exit(0);
}

if (command === "summary") {
  const summary = summarizeRecords(records);
  if (flags.includes("--markdown")) {
    console.log(`# Memory Summary

- Records: ${summary.total}
- Types: ${Object.entries(summary.byType).map(([k, v]) => `${k}=${v}`).join(", ")}
- Scopes: ${Object.entries(summary.byScope).map(([k, v]) => `${k}=${v}`).join(", ")}
- Sensitive records: ${summary.sensitive}
- Top tags: ${summary.topTags.map(([k, v]) => `${k} (${v})`).join(", ")}
`);
  } else {
    console.log(JSON.stringify(summary, null, 2));
  }
  process.exit(0);
}

fail(`Unknown command: ${command}\n\n${usage()}`);
