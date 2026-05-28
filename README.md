# ASO Audit Agent

A TypeScript chat app that audits Apple App Store listings. Paste an App Store URL, confirm the app preview, and receive a scored ASO report with prioritized recommendations.

Built with [Mastra](https://mastra.ai), React, Vite, and the [AI SDK UI](https://ai-sdk.dev/docs/ai-sdk-ui/overview).

## Prerequisites

- Node.js **22.13+**
- An OpenAI API key (or NVIDIA NIM via OpenAI-compatible base URL)

## Setup

```bash
cd aso-audit-agent
cp .env.example .env
# Add OPENAI_API_KEY (and optionally FIRECRAWL_API_KEY)
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The Mastra server runs on port **4111**; the chat UI calls `http://localhost:4111/chat/aso-chat-agent` directly (see [Mastra + Vite guide](https://mastra.ai/guides/getting-started/vite-react)).

## Usage

1. Paste an App Store URL (e.g. `https://apps.apple.com/us/app/spotify-music-and-podcasts/id324684580`).
2. Review the preview card (name, developer, icon, category, storefront) and confirm.
3. Wait while the audit workflow gathers data and runs analysis.
4. Read the ASO Score Card, dimension breakdown, competitor table, and recommendations.

## Architecture

```mermaid
flowchart LR
  User[React Chat UI] -->|useChat| MastraServer[Mastra :4111]
  MastraServer --> ChatAgent[aso-chat-agent]
  ChatAgent -->|fetch-listing-preview| iTunes[iTunes API]
  ChatAgent -->|run-aso-audit| Workflow[aso-audit-workflow]
  Workflow --> Collect[collect-data step]
  Workflow --> Audit[run-audit step]
  Audit --> AuditAgent[aso-audit-agent]
  Collect --> iTunes
  Collect --> Firecrawl[Firecrawl optional]
  AuditAgent --> Report[Structured ASO report]
```

### Mastra components

| Piece | Role |
|-------|------|
| **aso-chat-agent** | Conversational orchestration, memory, workspace skills |
| **aso-audit-agent** | Structured ASO analysis (10 weighted dimensions) |
| **aso-audit-workflow** | Deterministic pipeline: collect data → LLM audit |
| **Tools** | `parse-app-store-url`, `fetch-listing-preview`, `run-aso-audit` |
| **Skill** | `workspace/skills/aso-audit/SKILL.md` — audit rubric for agents |

### Data sources

- **iTunes Lookup & Search APIs** — metadata, screenshots, ratings, competitors (no API key).
- **iTunes RSS** — recent customer reviews.
- **Firecrawl** (optional) — page scrape for subtitle/promotional context when `FIRECRAWL_API_KEY` is set.

The iOS keyword field is not public; the audit drafts recommendations from visible copy and ASO rules.

## Design decisions

1. **Confirm-before-audit** — Preview tool returns structured metadata; the UI renders a confirmation card so users don’t waste tokens on the wrong app.
2. **Workflow for the heavy path** — Data collection and analysis run in a workflow with progress events; the chat agent stays lightweight.
3. **Structured output** — The audit agent returns a Zod-validated JSON report rendered as a score card (not raw markdown only).
4. **Dual agents** — Chat agent handles UX and tool routing; audit agent focuses on scoring with a strict schema.
5. **Free-tier friendly** — iTunes APIs cover most fields; Firecrawl is optional enrichment.
6. **NVIDIA NIM** — Set `OPENAI_BASE_URL` + `OPENAI_API_KEY` in `.env` for OpenAI-compatible providers.

## Deliverables checklist

- [ ] Private GitHub repo with `@mikekhristo` invited
- [ ] Screen recording walkthrough (your recording)

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Mastra server + Vite frontend |
| `npm run dev:mastra` | Mastra only |
| `npm run dev:web` | Vite only |
| `npm run build` | Production frontend build |
