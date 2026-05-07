import fs from "node:fs";

export function readJsonl(file) {
  return fs.readFileSync(file, "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      try {
        return JSON.parse(line);
      } catch (error) {
        throw new Error(`Invalid JSON on line ${index + 1}: ${error.message}`);
      }
    });
}

export function validateMemoryRecord(record, schema) {
  const errors = [];
  for (const key of schema.required) {
    if (!(key in record)) errors.push(`missing required field "${key}"`);
  }

  checkString(record, "id", errors, /^mem_[a-zA-Z0-9_-]+$/);
  checkEnum(record, "type", errors, schema.properties.type.enum);
  checkEnum(record, "scope", errors, schema.properties.scope.enum);
  checkString(record, "subject", errors);
  checkString(record, "content", errors);
  checkDate(record, "created_at", errors);
  checkDate(record, "updated_at", errors);
  checkNumberRange(record, "confidence", errors, 0, 1);

  if (!Array.isArray(record.tags) || record.tags.some((tag) => typeof tag !== "string" || !tag.trim())) {
    errors.push("tags must be an array of non-empty strings");
  }

  if (!record.source || typeof record.source !== "object") {
    errors.push("source must be an object");
  } else {
    checkString(record.source, "app", errors);
    checkString(record.source, "kind", errors);
  }

  if (!record.redaction || typeof record.redaction !== "object") {
    errors.push("redaction must be an object");
  } else {
    if (typeof record.redaction.contains_sensitive !== "boolean") {
      errors.push("redaction.contains_sensitive must be boolean");
    }
    checkEnum(record.redaction, "strategy", errors, schema.properties.redaction.properties.strategy.enum);
  }

  return errors;
}

export function summarizeRecords(records) {
  const byType = countBy(records, (record) => record.type);
  const byScope = countBy(records, (record) => record.scope);
  const tagCounts = new Map();
  let sensitive = 0;

  for (const record of records) {
    if (record.redaction?.contains_sensitive) sensitive += 1;
    for (const tag of record.tags || []) {
      tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
    }
  }

  return {
    total: records.length,
    byType,
    byScope,
    sensitive,
    topTags: [...tagCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 8)
  };
}

function countBy(records, pick) {
  return records.reduce((acc, record) => {
    const key = pick(record) || "unknown";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
}

function checkString(record, key, errors, pattern) {
  if (typeof record[key] !== "string" || !record[key].trim()) {
    errors.push(`${key} must be a non-empty string`);
    return;
  }
  if (pattern && !pattern.test(record[key])) {
    errors.push(`${key} does not match required pattern`);
  }
}

function checkEnum(record, key, errors, values) {
  if (!values.includes(record[key])) {
    errors.push(`${key} must be one of: ${values.join(", ")}`);
  }
}

function checkDate(record, key, errors) {
  if (typeof record[key] !== "string" || Number.isNaN(Date.parse(record[key]))) {
    errors.push(`${key} must be an ISO date string`);
  }
}

function checkNumberRange(record, key, errors, min, max) {
  if (typeof record[key] !== "number" || record[key] < min || record[key] > max) {
    errors.push(`${key} must be a number from ${min} to ${max}`);
  }
}
