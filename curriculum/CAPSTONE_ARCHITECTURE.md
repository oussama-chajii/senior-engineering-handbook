# 🏗️ Capstone Architecture — AI Application Assistant

**Back to:** [README.md](../README.md) · [LEARNING_ROADMAP.md](LEARNING_ROADMAP.md)  
**Repository:** [github.com/oussama-chajii/Ai-application-assistant](https://github.com/oussama-chajii/Ai-application-assistant)  
**Status:** Evolves continuously across all phases instead of disconnected tutorial projects.

> **Definition:** A multi-tenant Symfony platform that ingests application documents, makes them searchable with hybrid vector search, and exposes them securely to employees and to Claude through an MCP gateway — with enterprise SSO end to end.

---

## 🗺️ System Architecture & Trust Boundaries

```text
Browser (Nuxt admin) · Mobile (Expo, optional) · Claude (custom MCP connector)
        │  HTTPS — certificates via ACME DNS-01
        ▼
Caddy reverse proxy — body limits, security headers, trusted forwarding
        │  edge network
        ▼
Symfony + API Platform — Entra ID OIDC / JWT verification, voters, audit log
   │            │                     └─ MCP gateway (Streamable HTTP, per-user tokens, tool sandbox)
   │            └─ Messenger workers — sync pipeline: diff → chunk → embed → upsert
   ▼  internal network (no egress, no published ports)
PostgreSQL · Redis · Qdrant · embedding service (sentence-transformers / TEI)
```

---

## 🧱 Layers & Delivery Schedule

| Layer | Technology | Built In |
| :--- | :--- | :---: |
| **Identity** | Entra ID SSO (Okta-compatible), JWT, On-Behalf-Of forwarding | Weeks 10, 25 |
| **API** | Symfony + API Platform, DTOs, OpenAPI | Weeks 7, 9 |
| **Data** | PostgreSQL (Doctrine), Redis | Weeks 8, 12 |
| **Pipelines** | Symfony Messenger, candidate-index diffing, transactional checkpoints | Weeks 11, 29 |
| **Search** | Qdrant (dense + sparse, payload filters), `pgvector` baseline | Week 35 |
| **AI** | Structured outputs, permission-aware RAG, objective evaluation | Weeks 36, 37 |
| **MCP** | Symfony MCP gateway for Claude (Streamable HTTP) | Week 37 |
| **Edge** | Caddy, ACME DNS-01 TLS, payload limits, Docker multi-network isolation | Weeks 22, 23 |
| **Delivery** | Docker, GitHub Actions OIDC, Terraform, ECS/Fargate, RDS, S3, SQS | Weeks 23–31 |
| **Clients** | Nuxt admin, schema-driven forms, Expo app with offline drafts (optional) | Weeks 18–21, 32–34 |
| **Operations** | CloudWatch / OpenTelemetry, SLOs, runbooks, restore drills | Weeks 14, 31 |
| **Enterprise Integration (Future)** | Dataverse Web API, webhooks, Messenger sync, audit history | Phase 9 |

---

## 🏁 Definition of Done (Core 40 Weeks)

- [ ] A user signs in with Entra ID and gets cited hybrid-search answers strictly limited to documents they are authorized to see.
- [ ] Claude, via the MCP gateway, accesses the same data under the same user's permissions — with every tool call audited and write actions gated by human approval.
- [ ] The document-sync pipeline survives being killed mid-run without duplicates or lost deletions.
- [ ] Only Caddy is internet-facing (ports 80/443); all data stores live on an `internal: true` network with no published ports.
- [ ] Fully reproducible with Docker Compose and Terraform, documented with ADRs, a threat model, and an evaluation report with real measurements.

---

## 🔌 Future Extension — Symfony AI Application Assistant ↔ Dynamics 365 / Dataverse 🔒

> **Status:** Built in [Phase 9](DYNAMICS_365_TRACK.md) only after all Backend + AWS prerequisites are unlocked. Reuses Messenger, security, and observability patterns from Weeks 10, 11, 14, and 31.

```text
Symfony (AI Application Assistant)
   │ contact / application changed → Messenger message with idempotency key
   ▼
Messenger worker ── Dataverse Web API (OAuth client credentials, upsert by alternate key)
   │  temporary error (429 / 5xx / timeout) → retry with exponential backoff
   │  permanent error (400 / validation)     → failed-message transport → review and replay
   ▼
Dataverse ── status change → webhook → Symfony endpoint (verified) → Messenger → update local status
                                              └→ audit log · sync status · CloudWatch alarm
```

### Required Behaviour Checklist
- [ ] Symfony sends contacts and applications to Dataverse asynchronously via Messenger
- [ ] Dataverse sends status changes back via verified webhook
- [ ] Temporary failures (`429` / `5xx` / timeout) retry with exponential backoff
- [ ] Permanent failures route to a failed-message / dead-letter workflow for review and replay
- [ ] Repeated messages never create duplicate records (idempotent upsert by alternate key)
- [ ] Credentials stay outside source code (Secrets Manager / env injection)
- [ ] Every synchronization event is auditable with status (`pending` / `synced` / `failed`)
- [ ] Success and failure paths have automated tests
- [ ] Logs, metrics, and CloudWatch alarms surface failed synchronizations
- [ ] AI assistance stays schema-validated, permission-checked, and cost-controlled
