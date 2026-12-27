#!/usr/bin/env node
/**
 * Creates .env.local from .env.example (if it doesn't exist yet) and fills in a random
 * SESSION_SECRET. Works on Windows, macOS and Linux — no openssl or shell tricks needed.
 *
 *   node scripts/setup-env.mjs          # safe to re-run: never overwrites an existing secret
 *   node scripts/setup-env.mjs --rotate # replace SESSION_SECRET (signs every guest out)
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const example = path.join(repo, ".env.example");
const target = path.join(repo, ".env.local");
const rotate = process.argv.includes("--rotate");

if (!fs.existsSync(target)) {
  fs.copyFileSync(example, target);
  console.log("created .env.local from .env.example");
}

const eol = /\r\n/.test(fs.readFileSync(target, "utf8")) ? "\r\n" : "\n";
let lines = fs.readFileSync(target, "utf8").split(/\r?\n/);
const secretLines = lines.map((l, i) => [l, i]).filter(([l]) => /^\s*SESSION_SECRET\s*=/.test(l));
const hasValue = secretLines.some(([l]) => l.split("=").slice(1).join("=").trim().length >= 32);

if (hasValue && !rotate) {
  console.log(".env.local already has a SESSION_SECRET — left unchanged");
} else {
  const secret = crypto.randomBytes(32).toString("hex");
  // Keep exactly one SESSION_SECRET line.
  lines = lines.filter((l) => !/^\s*SESSION_SECRET\s*=/.test(l));
  const at = secretLines.length ? Math.min(secretLines[0][1], lines.length) : lines.length;
  lines.splice(at, 0, `SESSION_SECRET=${secret}`);
  fs.writeFileSync(target, lines.join(eol));
  console.log(`${rotate && hasValue ? "rotated" : "set"} SESSION_SECRET in .env.local (value not printed)`);
}
