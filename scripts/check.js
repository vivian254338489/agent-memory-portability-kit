import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readJsonl, validateMemoryRecord } from "../src/memory.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const requiredFiles = [
  "README.md",
  "LICENSE",
  ".gitignore",
  "package.json",
  "docs/setup.md",
  "docs/privacy.md",
  "docs/utm-links.md",
  "mcp/memory-tool-manifest.json",
  "schemas/memory-record.schema.json",
  "schemas/mcp-tools.schema.json",
  "examples/memories.jsonl",
  "examples/notes/agent-preferences.md",
  "examples/notes/redaction-example.md",
  ".github/ISSUE_TEMPLATE/bug_report.yml",
  ".github/ISSUE_TEMPLATE/feature_request.yml"
];

const failures = [];
for (const file of requiredFiles) {
  if (!fs.existsSync(path.join(root, file))) failures.push(`missing ${file}`);
}

const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
const requiredPhrases = [
  "a tiny portable memory format for agents: JSONL plus markdown plus MCP examples",
  "https://www.tken.shop/v1",
  "utm_source=github",
  "MCP memory server",
  "Claude memory",
  "Cursor memory",
  "Open WebUI memory",
  "portable agent memory",
  "local-first"
];
for (const phrase of requiredPhrases) {
  if (!readme.includes(phrase)) failures.push(`README missing phrase: ${phrase}`);
}

const schema = JSON.parse(fs.readFileSync(path.join(root, "schemas/memory-record.schema.json"), "utf8"));
const records = readJsonl(path.join(root, "examples/memories.jsonl"));
records.forEach((record, index) => {
  for (const error of validateMemoryRecord(record, schema)) {
    failures.push(`examples/memories.jsonl line ${index + 1}: ${error}`);
  }
});

scanForSecretsAndRiskyClaims(root, failures);

if (failures.length) {
  console.error(`Check failed:\n${failures.map((failure) => `- ${failure}`).join("\n")}`);
  process.exit(1);
}

console.log(`OK: repository check passed (${requiredFiles.length} required files, ${records.length} memory records).`);

function scanForSecretsAndRiskyClaims(rootDir, out) {
  const riskyClaims = [
    /\bguaranteed\b/i,
    /\b100%\s+(secure|private|accurate|compatible)\b/i,
    /\bnever\s+leaks?\b/i,
    /\bhipaa\b/i,
    /\bgdpr\s+compliant\b/i,
    /\bsoc\s*2\b/i
  ];
  const secretPatterns = [
    /sk-[A-Za-z0-9_-]{20,}/,
    /OPENAI_API_KEY\s*=\s*["']?[^"'\s]+/,
    /ghp_[A-Za-z0-9_]{20,}/,
    /github_pat_[A-Za-z0-9_]{20,}/,
    /AKIA[0-9A-Z]{16}/
  ];

  for (const file of walk(rootDir)) {
    const rel = path.relative(rootDir, file).replace(/\\/g, "/");
    if (rel.startsWith(".git/") || rel.startsWith("node_modules/")) continue;
    const text = fs.readFileSync(file, "utf8");
    for (const pattern of secretPatterns) {
      if (pattern.test(text)) out.push(`possible secret in ${rel}`);
    }
    for (const pattern of riskyClaims) {
      if (pattern.test(text)) out.push(`risky claim in ${rel}: ${pattern}`);
    }
  }
}

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}
