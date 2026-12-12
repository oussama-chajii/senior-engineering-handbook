# 📈 Career Growth Program — Backend, AI & Enterprise Integration

**Back to:** [README.md](../README.md) · [LEARNING_ROADMAP.md](LEARNING_ROADMAP.md)  
**Owner:** Oussama Chajii ([github.com/oussama-chajii](https://github.com/oussama-chajii))  
**Target Profile:** **Backend, AI & Enterprise Integration Developer** — PHP, Symfony, secure APIs, PostgreSQL, AWS cloud applications, reliable AI integrations, MCP servers, and (in Phase 9) Microsoft Dynamics 365 / Dataverse integration.  
**Horizon:** 6–12 months (from November 2026) · **Workload:** 12h/week max (10h minimum) · Sunday rest  
**Philosophy:** Build one evolving, production-grade capstone — the [AI Application Assistant](CAPSTONE_ARCHITECTURE.md) — plus one focused public portfolio project per completed phase ([PORTFOLIO_TRACKER.md](../tracker/PORTFOLIO_TRACKER.md)).

---

## 🗺️ 9-Phase Milestone Tracker

| Phase | Focus Area | Weeks | Concrete Deliverable Milestone | Portfolio Repo | Status |
| :---: | :--- | :---: | :--- | :--- | :---: |
| **1** | **PHP Engineering Foundation** | 1–6 | Typed domain code, test suite, PHPStan/CS-Fixer/Infection, SOLID, patterns, DDD & `ADR-001` | `legacy-invoice-refactor` | ▶ **In Progress (Wk 4)** |
| **2** | **Symfony, APIs & Data** | 7–14 | Versioned API Platform API, Entra ID SSO/JWT, resilient sync pipelines, caching & prod checklist | `webhook-relay` | Next |
| **3** | **TYPO3 Professional Depth** | 15–17 | Upgrade-safe extension boundary, localization/permissions matrix & anonymised case study | TYPO3 SEO extension (Packagist) | Planned |
| **4** | **TypeScript, Vue & Nuxt** | 18–21 | Type-safe OpenAPI client, dynamic forms, Entra-authenticated Nuxt admin & Playwright E2E | `webhook-relay-admin` | Planned |
| **5** | **Cloud, AWS, DevOps & Reliability** | 22–31 | Caddy DNS-01 TLS, isolated containers, GitHub OIDC CI/CD, ECS Fargate, RDS, SQS, Terraform & restore drill | `terraform-symfony-fargate` | Planned |
| **6** | **React Native Product Breadth** | 32–34 | Expo app with offline drafts, sync & Maestro tests | — | Optional · Postponed |
| **7** | **Search, Reliable AI & MCP** | 35–37 | Qdrant hybrid search (BM25 + RRF), FlashRank, evaluated RAG, Symfony MCP gateway & threat model | `rag-eval-kit`, `seo-keyword-clusterer`, `symfony-mcp-server` | ▶ Learning Early |
| **8** | **System Design & Career Launch** | 38–40 | 45-min design defense, full-path trust-boundary diagram, ADRs, evidence pack, DE/EN CV & 2-min demo | Profile README + 6-pin polish | Planned |
| **9** | **Dynamics 365 & Dataverse Integration** | 8–10 wks | Business processes, focused C#/.NET, Dataverse Web API/plugins/webhooks, Symfony ↔ Dataverse sync & ALM | Capstone Dataverse extension | 🔒 Future (Prerequisites) |

---

## 🏗️ Capstone System Architecture

```mermaid
graph TD
    ClientWeb["Nuxt Admin (Web)"]
    ClientMobile["Expo App (Optional Mobile)"]
    Claude["Claude (Custom MCP Connector)"]

    Caddy["Caddy Edge Proxy (ACME DNS-01 TLS, Body Limits, Headers)"]
    API["Symfony + API Platform (Entra ID OIDC/JWT, Voters, Audit Log)"]
    MCP["Symfony MCP Gateway (Streamable HTTP, Per-User Tokens, Sandbox)"]
    Workers["Symfony Messenger Workers (Diff -> Chunk -> Embed -> Upsert)"]

    DB[("PostgreSQL (Doctrine + pgvector)")]
    Cache[("Redis")]
    Qdrant[("Qdrant (Dense + Sparse BM25 + Payload Filters)")]
    Embed["Embedding Service (TEI / bge-m3)"]
    Dataverse["Dynamics 365 / Dataverse (Phase 9 Extension)"]

    ClientWeb --> Caddy
    ClientMobile --> Caddy
    Claude --> Caddy
    Caddy --> API
    Caddy --> MCP

    API --> DB
    API --> Cache
    API --> Workers
    MCP --> API
    MCP --> Qdrant
    Workers --> DB
    Workers --> Embed
    Workers --> Qdrant
    Workers -.-> Dataverse
```

Full architectural breakdown and Definition of Done: [CAPSTONE_ARCHITECTURE.md](CAPSTONE_ARCHITECTURE.md).

---

## 📏 Rules for Consistent Execution

1. **Reading-First, Manual Advancement:** Understand the mental model and real Symfony/TYPO3 examples first; advance a core topic only after explicit **"I'm finished."**
2. **One Portfolio Project at a Time:** Finish all topics in a phase before unlocking and building its public showcase repository.
3. **Never Publish Company Data:** Keep internal employer systems and client names strictly private; build public repos on public datasets.
4. **Honest Evidence Over Buzzwords:** Never invent metrics or claim senior/architect titles prematurely. Every CV bullet requires a verifiable artifact (test suite, eval table, Terraform config, ADR, or restore drill).
5. **No Study Debt:** Maintain 10–12h/week sustainable pace; drop Saturday secondary blocks before cutting Core or AWS.
6. **Maintain ADRs:** Record key architectural trade-offs (Entra OIDC vs local auth, `pgvector` vs Qdrant, Caddy vs Nginx, MCP gateway design, ECS/Fargate vs EKS).
