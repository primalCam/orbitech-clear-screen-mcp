# ClearScreen MCP Server & API — Multi-Jurisdiction Sanctions & Watchlist Screening with Ed25519 Signed Audit Receipts

**Screen people, companies, vessels, aircraft and crypto addresses against 5 live official government watchlists — US OFAC SDN, US OFAC Consolidated (non-SDN), US Commerce BIS / State DDTC Consolidated Screening List, UN Security Council, and UK FCDO / OFSI — and get explainable match scores plus a tamper-evident Ed25519 signed compliance receipt. Remote [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server and REST API by Orbitech LLC.**

[![MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP-6E56CF)](https://api.orbitechllc.com/mcp/clear-screen)
[![Registry](https://img.shields.io/badge/MCP%20Registry-com.orbitechllc%2Fclear--screen-0A7EA4)](https://api.orbitechllc.com/.well-known/mcp/clear-screen.json)
[![OpenAPI](https://img.shields.io/badge/OpenAPI-3.1-6BA539)](https://api.orbitechllc.com/v1/clear-screen/openapi.json)
[![Ed25519 JWKS](https://img.shields.io/badge/Ed25519-JWKS-orange)](https://api.orbitechllc.com/.well-known/clear-screen-jwks.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

| | |
|---|---|
| 🌐 Product & pricing | https://api.orbitechllc.com/clear-screen |
| 🔌 MCP endpoint (Streamable HTTP) | `https://api.orbitechllc.com/mcp/clear-screen` |
| 📄 OpenAPI 3.1 | https://api.orbitechllc.com/v1/clear-screen/openapi.json |
| 🗂️ MCP `server.json` | https://api.orbitechllc.com/.well-known/mcp/clear-screen.json |
| 🔑 Ed25519 public JWKS | https://api.orbitechllc.com/.well-known/clear-screen-jwks.json (`kid: orb-cs-ed25519-2026-12`) |
| 🏢 Vendor | Orbitech LLC · https://api.orbitechllc.com |

## Why ClearScreen

- **OFAC SDN crypto wallet screening.** Pass `crypto_address` to run exact-match sanctioned-wallet checks for BTC, ETH, ERC-20, TRC-20, USDC, USDT, Base and Solana addresses against the digital currency addresses published on the OFAC SDN list (plus crypto addresses extracted from UN, BIS and UK entries) — useful for x402, DeFi and AI-agent treasury compliance. Keywords: OFAC wallet screening, wallet sanctions, sanctioned wallet address check, crypto sanctions screening.

Onboarding a sanctioned customer, paying a denied party, or shipping to a listed vessel can trigger civil penalties, frozen funds, and regulator scrutiny. Compliance teams need screening that is **explainable** (why did this match?), **reproducible** (which list version was checked?), and **provable after the fact** (can an auditor confirm this screening happened and wasn't edited?).

- **Official sources only.** Watchlists are pulled directly from the publishing governments' official download endpoints and refreshed daily by a scheduled job — no scraped or non-commercial third-party mirrors.
- **Deterministic, multi-signal matching.** Name normalization (diacritics, punctuation, corporate suffixes), reversed name order, Jaro-Winkler similarity, token overlap, phonetic/transliteration keys, exact identifier matches (passport, IMO, etc.) and exact crypto-address matches, with optional country / date-of-birth / entity-type signals. Every match returns a `breakdown` showing which signals fired. **No LLM in the loop.**
- **Cryptographic audit receipts.** Every screening returns an `audit_receipt` containing the SHA-256 hash of the query, the decision, match count, top score, UTC timestamp, and the version hash + record count of every dataset consulted — signed with Ed25519. Anyone can verify it **offline** with the public JWKS; any edit to the receipt invalidates the signature.
- **Edge-fast & zero retention.** Runs on Cloudflare Workers; screening queries are processed in memory and are not stored.
- **Agent-native.** Four MCP tools return structured JSON, so KYC/AML onboarding agents and back-office copilots can screen, batch-screen, and verify receipts as tools.

## Watchlists covered

| Source ID | Publisher | Official feed |
|---|---|---|
| `ofac_sdn` | US Treasury OFAC — Specially Designated Nationals (SDN) | https://www.treasury.gov/ofac/downloads/sdn.csv |
| `ofac_cons` | US Treasury OFAC — Consolidated Non-SDN Sanctions | https://www.treasury.gov/ofac/downloads/consolidated/cons_prim.csv |
| `us_bis_csl` | US Commerce BIS / State DDTC — Consolidated Screening List | https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv |
| `un_sc` | UN Security Council — Consolidated Sanctions List | https://scsanctions.un.org/resources/xml/en/consolidated.xml |
| `uk_fcdo_ofsi` | UK FCDO / OFSI — UK Sanctions List | https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.csv |

Together these feeds held **33,873 watchlist records** in the Dec 20, 2026 snapshot (OFAC SDN 19,635 · OFAC Consolidated 486 · BIS/DDTC CSL 6,265 · UN SC 1,008 · UK FCDO/OFSI 6,479). Live counts, last-sync timestamps and SHA-256 version hashes are returned by `sanctions_sources`.

## MCP tools

| MCP tool | REST endpoint | Credits | What it does |
|---|---|---|---|
| `sanctions_screen` | `POST /v1/clear-screen/screen` | 1 | Screen a single person, company, vessel, aircraft, or crypto address; returns `decision` (`clear` / `review` / `match`), ranked matches with score breakdowns, dataset versions, and an Ed25519 signed audit receipt. |
| `sanctions_batch_screen` | `POST /v1/clear-screen/batch` | 1 per entity | Screen up to 50 entities in one atomic request; returns per-entity results, a `clear`/`review`/`match` summary, and one signed batch receipt. |
| `sanctions_verify_receipt` | `POST /v1/clear-screen/verify-receipt` | 1 | Verify a ClearScreen Ed25519 audit receipt server-side (receipts can also be verified offline for free — see below). |
| `sanctions_sources` | `GET /v1/clear-screen/sources` | 1 | Live dataset freshness, official government feed URLs, record counts, and SHA-256 version hashes. |

### Sample outputs

The sample responses in [examples/](examples/) were produced by the production ClearScreen matching engine running against the official government feed snapshot downloaded on Dec 20, 2026. Their receipts are signed with a **local sample key** (`key_id: "local-sample-key"`), not Orbitech's production key, so they demonstrate the receipt format but will not verify against the live JWKS. Receipts returned by the live API carry `key_id: "orb-cs-ed25519-2026-12"`.

## Connect your MCP client

ClearScreen is a **remote Streamable HTTP** MCP server. Every `tools/call` needs your paid Orbitech API key as a Bearer token (see [Pricing](#pricing)). Replace `orb_live_YOUR_API_KEY` with your key.

### Cursor

`~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (project):

```json
{
  "mcpServers": {
    "orbitech-clear-screen": {
      "url": "https://api.orbitechllc.com/mcp/clear-screen",
      "headers": {
        "Authorization": "Bearer orb_live_YOUR_API_KEY"
      }
    }
  }
}
```

### Windsurf

`~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "orbitech-clear-screen": {
      "serverUrl": "https://api.orbitechllc.com/mcp/clear-screen",
      "headers": {
        "Authorization": "Bearer orb_live_YOUR_API_KEY"
      }
    }
  }
}
```

### VS Code (GitHub Copilot agent mode)

`.vscode/mcp.json` in your workspace, or run **MCP: Open User Configuration** from the Command Palette:

```json
{
  "servers": {
    "orbitech-clear-screen": {
      "type": "http",
      "url": "https://api.orbitechllc.com/mcp/clear-screen",
      "headers": {
        "Authorization": "Bearer orb_live_YOUR_API_KEY"
      }
    }
  }
}
```

### Claude Desktop

Claude Desktop's `claude_desktop_config.json` launches local stdio servers, so bridge to the remote endpoint with [mcp-remote](https://www.npmjs.com/package/mcp-remote) (requires Node.js). Open **Settings → Developer → Edit Config** and add:

```json
{
  "mcpServers": {
    "orbitech-clear-screen": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://api.orbitechllc.com/mcp/clear-screen",
        "--transport",
        "http-only",
        "--header",
        "Authorization:${ORBITECH_AUTH}"
      ],
      "env": {
        "ORBITECH_AUTH": "Bearer orb_live_YOUR_API_KEY"
      }
    }
  }
}
```

Then fully quit and relaunch Claude Desktop. On native Windows, if `npx` is not found, use `"command": "cmd"` with `"args": ["/c", "npx", …]`.

### Claude Code

```bash
claude mcp add --transport http orbitech-clear-screen https://api.orbitechllc.com/mcp/clear-screen \
  --header "Authorization: Bearer orb_live_YOUR_API_KEY"
```

### Raw JSON-RPC over Streamable HTTP

```bash
# list tools
curl -s https://api.orbitechllc.com/mcp/clear-screen \
  -H "Authorization: Bearer orb_live_YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

# call sanctions_screen
curl -s https://api.orbitechllc.com/mcp/clear-screen \
  -H "Authorization: Bearer orb_live_YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"sanctions_screen","arguments":{"name":"Lazarus Group","entity_type":"entity","min_score":0.8}}}'
```

## REST API quickstart (curl)

```bash
# Screen a company / organization name
curl -s -X POST "https://api.orbitechllc.com/v1/clear-screen/screen" \
  -H "Authorization: Bearer orb_live_YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name":"Lazarus Group","entity_type":"entity","min_score":0.8}'

# Screen an individual with country + date of birth signals
curl -s -X POST "https://api.orbitechllc.com/v1/clear-screen/screen" \
  -H "Authorization: Bearer orb_live_YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name":"Nicolas Maduro","entity_type":"individual","country":"Venezuela","date_of_birth":"1962-11-23"}'

# Screen a crypto wallet address (exact match against listed digital currency addresses)
curl -s -X POST "https://api.orbitechllc.com/v1/clear-screen/screen" \
  -H "Authorization: Bearer orb_live_YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"crypto_address":"0x098B716B8Aaf21512996dC57EB0615e2383E2f96"}'

# Batch screen up to 50 entities (1 credit per entity)
curl -s -X POST "https://api.orbitechllc.com/v1/clear-screen/batch" \
  -H "Authorization: Bearer orb_live_YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"entities":[{"name":"Lazarus Group"},{"name":"Totally Clean Bakery Inc"},{"name":"Bank Rossiya","entity_type":"entity"}]}'

# Verify a receipt server-side
curl -s -X POST "https://api.orbitechllc.com/v1/clear-screen/verify-receipt" \
  -H "Authorization: Bearer orb_live_YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d "$(jq '{audit_receipt: .audit_receipt}' response.json)"

# Dataset freshness and version hashes
curl -s "https://api.orbitechllc.com/v1/clear-screen/sources" \
  -H "Authorization: Bearer orb_live_YOUR_API_KEY"

# Check remaining prepaid credits
curl -s "https://api.orbitechllc.com/v1/billing/balance" \
  -H "Authorization: Bearer orb_live_YOUR_API_KEY"
```

Requests without a valid paid key receive **HTTP 402 Payment Required**. Full schema: [openapi.json](openapi.json).

### TypeScript (Node.js 18+)

```ts
const API_KEY = process.env.ORBITECH_API_KEY!; // orb_live_...

const res = await fetch("https://api.orbitechllc.com/v1/clear-screen/screen", {
  method: "POST",
  headers: { Authorization: `Bearer ${API_KEY}`, "Content-Type": "application/json" },
  body: JSON.stringify({ name: "Lazarus Group", entity_type: "entity", min_score: 0.8 }),
});
if (res.status === 402) throw new Error("Paid Orbitech API key required");

const result = await res.json();
console.log(result.decision, result.top_score, result.matches.map((m: any) => m.primary_name));

// Keep the signed receipt with your onboarding record for auditors.
const receipt = result.audit_receipt; // store alongside your onboarding record for auditors
```

### Python (3.9+)

```python
import os, requests

r = requests.post(
    "https://api.orbitechllc.com/v1/clear-screen/batch",
    headers={"Authorization": f"Bearer {os.environ['ORBITECH_API_KEY']}"},
    json={"entities": [{"name": "Lazarus Group"}, {"name": "Totally Clean Bakery Inc"}]},
    timeout=30,
)
r.raise_for_status()
data = r.json()
print(data["summary"])
for item in data["results"]:
    print(item["query"], item["decision"], item["top_score"])
receipt = data["audit_receipt"]
```

## Offline Ed25519 receipt verification (free, no API key)

A receipt is valid if its `signature_ed25519_b64url` is a valid Ed25519 signature, by the JWKS key named by `key_id`, over the **canonical JSON** (keys sorted lexicographically, no whitespace) of exactly these payload fields:

`receipt_id`, `issuer`, `schema_version`, `screened_at_utc`, `query_hash_sha256`, `dataset_versions`, `match_count`, `top_score`, `decision`, `key_id` — plus `entity_count` for batch receipts.

Public key: https://api.orbitechllc.com/.well-known/clear-screen-jwks.json

```json
{
  "keys": [
    {
      "kty": "OKP",
      "crv": "Ed25519",
      "use": "sig",
      "alg": "EdDSA",
      "kid": "orb-cs-ed25519-2026-12",
      "x": "Jh2GPPj1QWB4HoUt1uBw3dnY5FAF1_8N5gcZgfukaiU"
    }
  ]
}
```

**Node.js 18+** — [examples/verify-receipt.mjs](examples/verify-receipt.mjs):

```bash
node examples/verify-receipt.mjs response.json
# { "valid": true, "receipt_id": "rcpt_...", "key_id": "orb-cs-ed25519-2026-12", "decision": "match" }
```

**Python 3** — [examples/verify_receipt.py](examples/verify_receipt.py) (`pip install cryptography`):

```bash
python examples/verify_receipt.py response.json
```

Both scripts accept either a full screening response or a bare `audit_receipt` object, exit `0` when valid and `1` when the signature fails (for example if `decision` was changed after signing).

## Pricing

Paid-only B2B infrastructure — no free tier, no subscription required. Pay once via Stripe Checkout and your live `orb_live_` API key is issued immediately. Keys are universal across Orbitech APIs (InvoiceVerify, RailParse, ClearScreen). Credits never expire.

| Pack | Price | Screenings | Effective price | Buy |
|---|---|---|---|---|
| **Starter** | $29 one-time | 1,000 | $0.029 / screening | [Buy Starter →](https://buy.stripe.com/bJe3cvfcb8yZ8xQao46Vq06) |
| **Pro** (most popular) | $99 one-time | 5,000 | $0.0198 / screening | [Buy Pro →](https://buy.stripe.com/28EeVd0hh2aBaFY7bS6Vq07) |
| **Scale** (best value) | $299 one-time | 20,000 | $0.01495 / screening | [Buy Scale →](https://buy.stripe.com/6oU9AT5BB2aB6pI0Nu6Vq08) |
| **Enterprise metered** | $0.03 / screening | Monthly Stripe Billing Meter | — | Contact Orbitech LLC at alphaglobalmedia@gmail.com |

`sanctions_screen`, `sanctions_verify_receipt` and `sanctions_sources` use 1 credit per call; `sanctions_batch_screen` uses 1 credit per entity screened. Details and docs: **https://api.orbitechllc.com/clear-screen**

## Use cases

- **Fintech, banking and payments onboarding** — screen customers, counterparties and beneficiaries against OFAC, UN and UK lists during KYC/KYB, and keep the signed receipt as evidence.
- **Crypto exchanges and wallet providers** — exact-match screening of wallet addresses against listed digital currency addresses.
- **Exporters, freight forwarders and 3PLs** — denied-party screening of consignees and vessels against the BIS/DDTC Consolidated Screening List and OFAC.
- **Marketplaces, lenders and payroll platforms** — batch screening of up to 50 entities per request.
- **AI agents and compliance copilots** — deterministic screening and receipt verification as MCP tools.

## Repository contents

| File | Purpose |
|---|---|
| [server.json](server.json) | MCP Registry metadata (`com.orbitechllc/clear-screen`), mirrored from the live well-known endpoint |
| [glama.json](glama.json) | Glama maintainer metadata |
| [openapi.json](openapi.json) | OpenAPI 3.1 specification, mirrored from production |
| [examples/](examples/) | Sample engine responses, dataset summary, and offline Ed25519 verification scripts |

This repository contains documentation, metadata and examples. The ClearScreen engine itself is a hosted service operated by Orbitech LLC.

## Disclaimer

ClearScreen is an automated screening aid. A match or potential match is not a legal determination, and a `clear` result does not guarantee that a party is free of restrictions under every applicable regime. Sanctions lists change frequently; results reflect the dataset versions recorded in each receipt. You remain responsible for your own compliance decisions and should confirm hits against the official source lists and applicable regulations (e.g. OFAC guidance). ClearScreen is not affiliated with OFAC, BIS, DDTC, the UN, or the UK government.

## Support & contact

**Orbitech LLC**
API & docs: https://api.orbitechllc.com · Privacy: https://api.orbitechllc.com/privacy · Terms: https://api.orbitechllc.com/terms · Email: alphaglobalmedia@gmail.com
1250 Western Blvd, Ste L2 #423, Jacksonville, NC 28546, USA

## License

[MIT](LICENSE) © 2026 Orbitech LLC
