// Offline Ed25519 verification of a ClearScreen audit receipt (Node.js 18+).
// Usage: node verify-receipt.mjs path/to/response-or-receipt.json
import { readFileSync } from "node:fs";

const JWKS_URL = "https://api.orbitechllc.com/.well-known/clear-screen-jwks.json";

// Deterministic canonical JSON: object keys sorted lexicographically, no whitespace.
function canonicalJson(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(canonicalJson).join(",") + "]";
  const keys = Object.keys(v).filter((k) => v[k] !== undefined).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonicalJson(v[k])).join(",") + "}";
}

const input = JSON.parse(readFileSync(process.argv[2], "utf8"));
const receipt = input.audit_receipt ?? input;

// The signed payload is exactly these fields (entity_count only on batch receipts).
const payload = {
  receipt_id: receipt.receipt_id,
  issuer: receipt.issuer,
  schema_version: receipt.schema_version,
  screened_at_utc: receipt.screened_at_utc,
  query_hash_sha256: receipt.query_hash_sha256,
  dataset_versions: receipt.dataset_versions,
  match_count: receipt.match_count,
  top_score: receipt.top_score,
  decision: receipt.decision,
  key_id: receipt.key_id,
};
if (receipt.entity_count !== undefined) payload.entity_count = receipt.entity_count;

const jwks = await (await fetch(JWKS_URL)).json();
const jwk = jwks.keys.find((k) => k.kid === receipt.key_id);
if (!jwk) throw new Error(`No JWKS key for kid ${receipt.key_id}`);
const key = await crypto.subtle.importKey("jwk", { kty: "OKP", crv: "Ed25519", x: jwk.x }, { name: "Ed25519" }, false, ["verify"]);
const sig = Buffer.from(receipt.signature_ed25519_b64url, "base64url");
const valid = await crypto.subtle.verify("Ed25519", key, sig, new TextEncoder().encode(canonicalJson(payload)));

console.log(JSON.stringify({ valid, receipt_id: receipt.receipt_id, key_id: receipt.key_id, decision: receipt.decision }, null, 2));
process.exit(valid ? 0 : 1);
