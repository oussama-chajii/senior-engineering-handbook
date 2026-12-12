# 💼 Career & Profile Positioning Kit (EN / DE)

**Back to:** [README.md](../README.md) · [LEARNING_ROADMAP.md](LEARNING_ROADMAP.md) · [SALARY_NEGOTIATION_PLAYBOOK.md](SALARY_NEGOTIATION_PLAYBOOK.md)  
**Synced with:** Obsidian `07 System Design & Career Launch` (November 2026)

---

## 🎯 Target Profile & Honest Positioning

> **Target Profile: Backend, AI & Enterprise Integration Developer**  
> Backend developer specializing in PHP, Symfony, secure APIs, AWS cloud applications, reliable AI integrations, MCP servers, and Microsoft Dynamics 365/Dataverse integrations.
>
> **Honest Title Boundary:** Do not present yourself as Senior Developer, AI/ML Engineer, Dynamics Architect, or SAP Consultant until real production responsibility supports that title.

### Target Positions
- Backend Developer — PHP / Symfony
- Backend Developer with AI Focus
- AI Integration Developer / Applied AI Engineer (Backend Focus)
- API Integration Developer / Enterprise Integration Developer
- ERP / CRM Integration Developer
- Business Applications Developer
- Junior Dynamics 365 Developer / Dataverse & Power Platform Developer *(after Phase 9)*

---

## 1. LinkedIn Headlines (EN / DE)

- **EN:** `Backend, AI & Integration Developer | PHP, Symfony, AWS, Docker | LLM, MCP, Dynamics 365 & Dataverse`
- **DE:** `Backend-, KI- & Integrationsentwickler | PHP, Symfony, AWS, Docker | LLM, MCP, Dynamics 365 & Dataverse`

> Add **"Dynamics 365 & Dataverse"** to the live profile only after [Phase 9](DYNAMICS_365_TRACK.md) has real project evidence.

---

## 2. CV Bullets (Evidence-Backed — Replace Every `[placeholder]` With Measured Values)

> **Rule:** Keep a bullet only once its proof artifact exists. Never invent numbers.

### 🇬🇧 English CV Bullets
- Designed and built an AI application assistant on Symfony / API Platform and PostgreSQL, with hybrid search (BM25 + dense vectors in Qdrant) over `[N]` documents that raised `recall@10` from `[x]%` to `[y]%` compared with keyword search.
- Implemented enterprise SSO with Microsoft Entra ID (OAuth 2.0 / OIDC, PKCE), strict JWT verification with JWKS key rotation, and On-Behalf-Of user-context forwarding — no shared service credentials between components.
- Built an MCP gateway enabling Claude to query internal data with per-user permissions, schema-validated sandboxed tools, human approval for write actions, and a complete audit trail.
- Engineered a resumable document-sync pipeline (Symfony Messenger, state-diffing candidate index, transactional checkpoints) processing `[N]` records per run; recovers from crashes without duplicates and cut reprocessing by `[x]%`.
- Hardened edge and runtime: Caddy reverse proxy with automated ACME DNS-01 TLS, request payload limits, and Docker multi-network isolation exposing only ports `80/443`.
- Delivered on AWS (`eu-central-1`) with Terraform, ECS/Fargate, RDS PostgreSQL, SQS, and GitHub Actions OIDC deployments — p95 latency `[x] ms`, cost `€[x]/month`, verified restore in `[x]` minutes.
- Kept AI features GDPR-aware: self-hosted multilingual embeddings, EU-region data, permission-filtered retrieval, and automated evaluation gates against regressions.
- TYPO3: `[diagnosed and fixed production problem X in TYPO3 v13 for client type Y, reducing Z by N%]` (from Week 17 case study).
- *(After Phase 9)* Integrated a Symfony application with Microsoft Dynamics 365/Dataverse via the Web API and webhooks: asynchronous Messenger sync with retries, dead-letter handling, and idempotent upserts — `[N]` records synced, `[x]%` of temporary failures recovered automatically.

### 🇩🇪 German CV Bullets (Lebenslauf)
- Konzeption und Entwicklung eines KI-Assistenten mit Symfony, API Platform, PostgreSQL und Qdrant; Hybrid-Suche (BM25 + Vektorsuche) steigerte `Recall@10` von `[x] %` auf `[y] %`.
- Einführung von Enterprise-SSO mit Microsoft Entra ID (OAuth 2.0 / OIDC) inklusive JWT-Validierung, Schlüsselrotation und sicherer Weitergabe des Benutzerkontexts.
- Entwicklung eines MCP-Gateways zur sicheren Anbindung von Claude an interne Daten — mit Berechtigungsprüfung pro Nutzer, Sandboxing und Audit-Log.
- Aufbau einer wiederanlauffähigen Synchronisations-Pipeline (Symfony Messenger, State-Diffing, Checkpoints) ohne Datenverlust oder Duplikate nach Abbrüchen.
- Absicherung von Edge und Containern: Caddy mit automatisiertem DNS-01-TLS, Payload-Limits und isolierten Docker-Netzwerken.
- *(Nach Phase 9)* Integration einer Symfony-Anwendung mit Microsoft Dynamics 365/Dataverse über Web API und Webhooks: asynchrone Synchronisation mit Symfony Messenger, Retries, Dead-Letter-Handling und idempotenten Upserts.

---

## 3. Evidence Map

| CV Claim | Proof Artifact | Built In |
| :--- | :--- | :---: |
| Enterprise SSO & JWT | Negative-auth test suite, identity ADR | Weeks 10, 25 |
| Resilient sync pipeline | Crash-recovery test, per-run report | Weeks 11, 29 |
| Edge & container security | `Caddyfile`, Compose `internal: true` networks, external port scan | Weeks 22, 23 |
| Hybrid search | Evaluation table (lexical vs dense vs hybrid) | Week 35 |
| MCP gateway | Threat model, audit-log demo, 2-minute video | Week 37 |
| AWS delivery | Terraform repository, CloudWatch dashboard, restore drill | Weeks 24–31 |
| Dynamics / Dataverse integration | Sync tests (success, retry, DLQ, duplicate), audit log, failed-sync alarm | Phase 9 |

---

## 4. 2026 German Market Alignment & Keyword Strategy

The German IT market rewards specialists who can design, test, deploy, and operate production systems reliably — favouring backend/cloud depth over shallow breadth:
- **Primary Core:** PHP 8.x, Symfony, API Platform, PostgreSQL, automated testing, security.
- **Cloud Expansion:** AWS (`eu-central-1`), Docker, GitHub Actions CI/CD, Terraform, observability.
- **Professional Evidence:** TYPO3 v13/v14 work translated into architecture and incident case studies.
- **Product Breadth:** Nuxt 3 / TypeScript admin UIs (React Native optional).
- **Differentiator:** Measurable AI integration — Qdrant hybrid search, permission-aware RAG, MCP servers — with Entra ID SSO and GDPR-aware handling.
- **Enterprise Add-On (Future):** Dynamics 365 / Dataverse, C#/.NET, Power Platform ALM.
- **Target Companies:** SaaS product companies, agencies with enterprise clients, Mittelstand digital units, and AI-integration consultancies.

---

## 5. Inbound Recruiter Response Script

> *"Hi [Recruiter Name],*  
> *Thank you for reaching out — the role at [Company Name] sounds interesting.*  
> *Before scheduling a call, could you share:*  
> *1. The core tech stack and architecture focus (e.g., Symfony / PostgreSQL / AWS / AI or Enterprise Integration)?*  
> *2. The approved salary band for this position?*  
> *3. The remote/hybrid work policy?*  
> *Best regards,*  
> *Oussama"*
