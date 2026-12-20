"""Offline Ed25519 verification of a ClearScreen audit receipt.
Requires: pip install cryptography
Usage: python verify_receipt.py path/to/response-or-receipt.json
"""
import base64, json, sys, urllib.request
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey

JWKS_URL = "https://api.orbitechllc.com/.well-known/clear-screen-jwks.json"

def canonical_json(v):
    return json.dumps(v, sort_keys=True, separators=(",", ":"), ensure_ascii=False)

data = json.load(open(sys.argv[1], encoding="utf-8"))
receipt = data.get("audit_receipt", data)
fields = ["receipt_id", "issuer", "schema_version", "screened_at_utc", "query_hash_sha256",
          "dataset_versions", "match_count", "top_score", "decision", "key_id"]
payload = {k: receipt[k] for k in fields}
if "entity_count" in receipt:
    payload["entity_count"] = receipt["entity_count"]

with urllib.request.urlopen(urllib.request.Request(JWKS_URL, headers={"User-Agent": "clearscreen-verifier/1.0"})) as r:
    jwks = json.load(r)
jwk = next(k for k in jwks["keys"] if k["kid"] == receipt["key_id"])
b64 = lambda s: base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))
pub = Ed25519PublicKey.from_public_bytes(b64(jwk["x"]))
try:
    pub.verify(b64(receipt["signature_ed25519_b64url"]), canonical_json(payload).encode("utf-8"))
    print(json.dumps({"valid": True, "receipt_id": receipt["receipt_id"], "decision": receipt["decision"]}))
except InvalidSignature:
    print(json.dumps({"valid": False, "error": "signature verification failed"}))
    sys.exit(1)
