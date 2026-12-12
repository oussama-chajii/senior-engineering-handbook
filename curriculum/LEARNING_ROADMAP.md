# 🧭 Engineering Upgrade Master Learning Roadmap

**Owner:** Oussama Chajii ([github.com/oussama-chajii](https://github.com/oussama-chajii))  
**Target Profile:** **Backend, AI & Enterprise Integration Developer**  
**Core Scope:** 40-Week Core Programme (Phases 1–8) + Parallel AWS SAA Track + Future Phase 9 (Dynamics 365 / Dataverse Integration)  
**Horizon:** 6–12 months (from November 2026) · **Workload:** 12h/week max (10h busy-week minimum) · Sunday rest  
**Capstone:** [AI Application Assistant](CAPSTONE_ARCHITECTURE.md)

---

## 🎯 Positioning & Revision History

> **Target Profile:** Backend developer specializing in PHP, Symfony, secure APIs, AWS cloud applications, reliable AI integrations, MCP servers, and Microsoft Dynamics 365/Dataverse integrations.  
> **Honest Title Rule:** Do not present yourself as Senior Developer, AI/ML Engineer, Dynamics Architect, or SAP Consultant until real production experience supports the title.

- **Revision — 2 Nov 2026:** Added enterprise identity (Weeks 10, 25), resilient sync/ETL pipelines (Week 11), edge proxy and container network isolation (Weeks 22–23), vector databases, hybrid search and MCP server development (Weeks 35, 37), a sharper capstone definition, and a CV proof & evidence map. Items added in this revision are marked **(new)**.
- **Revision — 9 Nov 2026:** Updated target profile to **Backend, AI & Enterprise Integration Developer**; made AI engineering an explicit backend specialization (Week 36); added future **Phase 9 — Dynamics 365/Dataverse Integration** (gated by prerequisites); added Dataverse capstone extension; moved deep WordPress, repeated Laravel blocks, and React Native to optional/postponed.
- **Revision — 13 Nov 2026:** Adopted weekly Mix Rule (Mon/Tue AI track, Wed AWS, Thu Core, Fri review, Sat secondary) to sustain momentum across both AI engineering and backend foundations.

---

## 📏 Study System, Cadence & Rules

### Capacity & Weekly Rhythm

| Mode | Allocation | Schedule |
| :--- | :--- | :--- |
| **Standard Baseline** | Core 7h · AWS 3h · Secondary 2h (Sat) = **12h max** | Busy-week minimum: 7h Core + 3h AWS = **10h** (skip Saturday) |
| **Active Mix Rule (since 13 Nov 2026)** | Mon/Tue AI (4h) · Wed AWS (2h) · Thu Core (2h) · Fri AWS+Core Review (2h) · Sat Secondary (2h) = **12h max** | Keeps AI momentum high while advancing AWS and Core (~3h/wk Core) |
| **Post-Unlock Phase 9 Mode** | Backend/Cloud/AI **8h** (Mon, Tue, Thu, Fri) + Dynamics 365 **4h** (Wed, Sat) = **12h max** | Busy-week minimum: 8h + 2h = **10h** (Laravel/WordPress pause) |

### 2-Hour Study Loop

1. **10 min** — Active recall without notes.
2. **35 min** — Lesson, documentation, or course video.
3. **55 min** — Code, lab, or concrete architectural design.
4. **15 min** — Connect the concept to production work and the AI Application Assistant.
5. **5 min** — Four notes: what it is, why it matters, when not to use it, one real example.

### Progress & Quality Rules

- Reading-first; no compulsory tests. Checkboxes track completed reading/understanding.
- A core topic advances **only** after you explicitly say **"I'm finished."**
- If an enriched week (10, 11, 22, 23, 35, 37) does not fit into one weekly budget, split it into `a/b` weeks — the calendar stretches, weekly hours do not.
- If two weeks feel overloaded, drop the secondary block before reducing Core or AWS.
- Every phase must produce verifiable evidence: tests, a lab, a deployment, an ADR, or a capstone feature.
- **Legend:** 🟢 Learned · 🔨 Concept learned, not yet built/measured · ⚪ Still to learn · ▶ Current topic

---

## 🧠 T-Shaped Skill Depth Model

| Depth Level | Technologies & Capabilities |
| :--- | :--- |
| **Master** | PHP, Symfony, API Platform, PostgreSQL, testing, Docker, AWS |
| **Strong Working Knowledge** | Security & enterprise identity (OAuth/OIDC/Entra), CI/CD, Terraform, messaging, observability, reliable AI integration & MCP, TYPO3 |
| **Build Once End-to-End** | Vector search & RAG, Nuxt, Laravel (one project), Dynamics 365/Dataverse integration (future) |
| **Understand & Compare** | WordPress, React Native, Kubernetes, Business Central |
| **Postpone / Out of Scope** | Deep WordPress, repeated Laravel blocks, React Native specialization, deep Kubernetes/EKS admin, learning multiple ERPs at once (SAP and Odoo are not tracks) |

---

## 🛣️ 6–12 Month Timeline & 52-Week Calendar View

### Horizon Milestones (from November 2026)

| # | Step | Est. Months | Weekly Allocation |
| :---: | :--- | :---: | :--- |
| 1 | Complete backend foundations (mutation testing → hexagonal architecture) | 1–3 | Core + AI + AWS (+Sat) |
| 2 | Complete Symfony/API/PostgreSQL milestones (Weeks 7–14) | 3–5 | Core + AI + AWS (+Sat) |
| 3 | Complete core AWS architecture sections (in parallel with 1–2) | 1–5 | Included above |
| 4 | Begin Dynamics business-process and Dataverse fundamentals | 5–6 | 8h + 4h Dynamics |
| 5 | Learn focused C#/.NET for PHP developers | 6–7 | 8h + 4h Dynamics |
| 6 | Implement Dataverse plugins, Web API, and webhooks | 7–8 | 8h + 4h Dynamics |
| 7 | Build Symfony ↔ Dataverse capstone integration | 8–9 | 8h + 4h Dynamics |
| 8 | Add CI/CD, monitoring, security, and documentation | 9–10 | 8h + 4h Dynamics |
| 9 | Finalize portfolio evidence pack and apply for target roles | 10–12 | 8h + 4h |

### Compact 52-Week Calendar View

| Weeks | Core Focus | AWS Alignment | Secondary / Extension Focus |
| :--- | :--- | :--- | :--- |
| **1–8** | Testing, quality, SOLID, and design patterns | EC2 through RDS | Laravel Project 1 |
| **9–16** | DDD, Symfony, Doctrine, and REST/API Platform | S3, messaging, and containers | Capstone or rest (WordPress postponed) |
| **17–24** | Security/SSO, Messenger pipelines, caching, prod backend | Serverless, security, and VPC | 🔒 Dynamics starts only when prerequisites are met (4h) |
| **25–32** | TYPO3 depth, TypeScript, Vue, and Nuxt | Disaster recovery & exam prep | Dynamics: C#, Dataverse, plugins, webhooks (4h) |
| **33–40** | Edge proxy, containers, CI/CD, AWS deploy, observability | Exam & cloud capstone | Dynamics capstone integration & ALM (4h) |
| **41–46** | Search, Reliable AI, RAG, and MCP | Apply AWS to AI & MCP capstone | Capstone only |
| **47–52** | System design, portfolio polish, and interviews | Review weak AWS domains | Review weak areas only |

---

# 🐘 Phase 1 — PHP Engineering Foundation (Weeks 1–6)

**Goal:** Write modern, tested, well-structured PHP.  
**Phase Gate:** All tests and static analysis pass, and you can explain the dependency flow without notes.  
**Portfolio Project (Unlocks after Week 6):** `legacy-invoice-refactor` (see [PORTFOLIO_TRACKER.md](../tracker/PORTFOLIO_TRACKER.md))

## Week 1 — Modern PHP and Runtime Basics ✅
*Carried forward: constructor property promotion, `match`, nullsafe operator, backed enums and methods.*
- Custom PHP attributes and Reflection
- `Throwable`, domain exceptions, and global error handling
- `readonly`, immutability, enums, and value objects
- Composer autoloading and package boundaries
- OPcache, memory, and Fibers at conceptual level
- **Capstone proof:** Typed form-field value objects and domain exceptions for the AI Application Assistant.

## Week 2 — Automated Testing and Static Analysis ✅
- PHPUnit unit and integration tests
- Test doubles, fakes, and mocks (`createStub()`, `createMock()`, fakes)
- PHPStan at a strict practical level (Level 6+)
- PHP-CS-Fixer (`@Symfony`, `fix --diff` local vs `check --diff` CI)
- Mutation-testing concepts and useful coverage (Infection / MSI)
- **Capstone proof:** Test suite and quality scripts that run with one command.

## Week 3 — SOLID Through Refactoring ✅
- Single Responsibility Principle (SRP)
- Open/Closed (OCP) and Liskov Substitution (LSP)
- Interface Segregation (ISP) and Dependency Inversion (DIP)
- Dependency injection and composition (including reading a real `services.yaml`)
- Recognising oversized services and controllers
- Refactoring while preserving behaviour with tests
- **Capstone proof:** Refactor one real service and document before/after responsibilities.

## Week 4 — Useful Design Patterns ▶ Current
- Strategy, Factory, Adapter, and Decorator
- Command/Handler and event subscriber
- Repository as a boundary — not as automatic ceremony
- Choosing a simple implementation before adding patterns
- **Capstone proof:** Provider strategy for multiple AI implementations with contract tests.

## Week 5 — Pragmatic Domain-Driven Design
- Ubiquitous language and bounded contexts
- Entities, value objects, and aggregates
- Invariants and domain services
- Domain events versus application events
- **Capstone proof:** Model the Document, Application, and Assistance contexts on one page and implement one aggregate.

## Week 6 — Modular and Hexagonal Architecture
- Domain, application, and infrastructure boundaries
- Ports and adapters
- DTOs at API boundaries
- Architecture tests and dependency direction
- When a conventional layered architecture is enough
- **Capstone proof:** Reorganise one capstone module and write `ADR-001` explaining the decision.

---

# 🎼 Phase 2 — Symfony, APIs & Data (Weeks 7–14)

**Goal:** A secure, observable Symfony/API Platform backend with enterprise SSO and resilient background processing.  
**Phase Gate:** Another developer can start the backend, run its tests, and understand its API from the repository documentation alone.  
**Portfolio Project (Unlocks after Week 14):** `webhook-relay`

## Week 7 — Symfony Request Lifecycle and Dependency Injection
- HTTP Kernel request lifecycle
- Service container, autowiring, and configuration
- Events, subscribers, and middleware-like request handling
- Environment configuration and secrets
- **Capstone proof:** Request correlation ID, structured logging, and one custom event subscriber.

## Week 8 — Doctrine and PostgreSQL
- Entity mapping and migrations
- Transactions and isolation
- Indexes and `EXPLAIN ANALYZE`
- N+1 detection and query optimisation
- Optimistic and pessimistic locking
- **Capstone proof:** Profile and improve two real queries; record the query plans and results.

## Week 9 — REST and API Platform
- HTTP semantics and status codes
- Resource design and idempotency
- Validation, serialization groups, and DTOs
- Filtering and pagination
- OpenAPI-generated contracts
- **Capstone proof:** Versioned API with documented success and error schemas.

## Week 10 — Authentication, Authorization & Enterprise Identity
**Fundamentals**
- Sessions, JWT, and OAuth/OIDC trade-offs
- Access/refresh-token lifecycle
- Symfony authenticators and voters
- Object-level authorization
- Rate limiting, CORS, and CSRF distinctions

**Enterprise Identity (new)**
- OAuth 2.0 / OIDC flows: Authorization Code + PKCE for users, Client Credentials for service-to-service; why Implicit and password grants are retired
- Microsoft Entra ID: app registrations, single- vs multi-tenant issuers, v2.0 endpoints, delegated scopes vs app roles, group claims and group overage
- Okta: custom authorization servers, scopes, and claims — design so the IdP is configuration, not code
- JWT verification: OIDC discovery + JWKS with `kid`-based caching and rotation, algorithm allowlist (`RS256`/`ES256`; never `none`), validate `iss`, `aud`, `exp`, `nbf`, small clock skew
- Symfony: `access_token` authenticator with OIDC token handler for APIs; `knpuniversity/oauth2-client-bundle` for browser login; map claims to local user and roles
- User-context forwarding through a gateway: Entra On-Behalf-Of / RFC 8693 token exchange, audience-restricted downstream tokens, strip client-supplied `X-User-*` headers at the edge
- Safe impersonation: Symfony `switch_user` restricted by a voter, flagged in the UI, audited with actor and subject
- **Capstone proof:** Entra ID SSO for Nuxt admin, JWT-protected API Platform endpoints, ownership checks, negative tests (wrong `aud`, expired token, foreign tenant, tampered signature), and audited impersonation flow.

## Week 11 — Asynchronous Processing & Resilient Pipelines
**Fundamentals**
- Symfony Messenger transports and workers
- Idempotent handlers
- Retry with exponential backoff
- Dead-letter queues
- Webhooks and HMAC verification

**Resilient Sync and ETL Pipelines (new)**
- State-diffing with a candidate index: store `source_id`, content hash, and `last_seen_at`; classify records as new, changed, unchanged, or deleted
- Incremental extraction: high-water-mark cursors (`updated_at` + ID tie-breaker), periodic full reconciliation, tombstones for deletions
- Checkpointing and crash recovery: commit checkpoint in the same transaction as the batch; resume from last committed checkpoint
- Idempotent writes: PostgreSQL `INSERT … ON CONFLICT DO UPDATE` and deterministic IDs
- Batch processing: Messenger `BatchHandlerInterface`, chunk sizing, Doctrine `toIterable()` + `clear()`, worker `--memory-limit` / `--time-limit`
- Concurrency control: Symfony Lock against overlapping runs; Symfony Scheduler for recurring syncs
- Run observability: per-run report (seen / created / updated / deleted / failed), poison-record quarantine
- **Capstone proof:** Document-sync pipeline (`source → diff → chunk → embed → Qdrant upsert/delete`) that survives mid-run kills without duplicates, backed by a crash-recovery test.

## Week 12 — Caching and Performance
- Application and HTTP caching
- Redis data structures and invalidation
- Cache stampede prevention
- Profiling before optimisation
- Pagination for large datasets
- **Capstone proof:** Measurable improvement to one endpoint with before/after timing.

## Week 13 — Backend Test Strategy
- Unit, integration, functional, and contract tests
- Test database lifecycle and fixtures
- API error-path testing
- Messenger and external-provider testing
- OpenAPI compatibility checks
- **Capstone proof:** Automated tests for authentication, submission, queue failure, and permissions.

## Week 14 — Production Backend Readiness
- Configuration validation
- Structured logs and error reporting
- Health/readiness checks
- Secure headers and dependency auditing
- Backup, migration, and rollback planning
- **Capstone proof:** Backend release checklist plus a staging deployment.

---

# 🧱 Phase 3 — TYPO3 Professional Depth (Weeks 15–17)

**Goal:** Turn daily TYPO3 work into verifiable architecture evidence.  
**Phase Gate:** Explain one complex TYPO3 production problem using symptoms, diagnosis, fix, test evidence, and business impact.  
**Portfolio Project (Unlocks after Week 17):** TYPO3 SEO-check extension published on Packagist.

## Week 15 — TYPO3 v13/v14 Architecture
- Extension structure and dependency injection
- PSR-14 events and services
- TypoScript, site configuration, and routing
- Content Blocks and backend configuration
- Upgrade-safe extension design
- **Capstone proof:** Document and improve one real custom extension boundary.

## Week 16 — TYPO3 Data, Localization and Permissions
- DataHandler and QueryBuilder
- FAL references and metadata
- Workspaces and language overlays
- Backend users, groups, and access control
- Multisite and translation workflows
- **Capstone proof:** Test matrix for language, workspace, and permission behaviour.

## Week 17 — TYPO3 Security and Operations
- Extension/core update workflow
- CSP, consent, and third-party embeds
- Form and upload security
- Caching, scheduler, and queues
- Deployment and rollback checks
- **Capstone proof:** Anonymised TYPO3 engineering case study based on a real solved production problem.

---

# 🟩 Phase 4 — TypeScript, Vue & Nuxt (Weeks 18–21)

**Goal:** Build a product-quality admin client for the capstone.  
**Phase Gate:** Type-safe, accessible, tested, and deployable web client.  
**Portfolio Project (Unlocks after Week 21):** `webhook-relay-admin`

## Week 18 — Advanced TypeScript and API Contracts
- Strict mode, narrowing, and type predicates
- Generics, constraints, and discriminated unions
- Utility and mapped types
- Generated OpenAPI types and runtime validation
- **Capstone proof:** Type-safe Symfony API client.

## Week 19 — Vue 3 Component Architecture
- Reactivity and lifecycle behaviour
- Composables and component boundaries
- Local, shared, and server-state separation
- Dynamic form renderer architecture
- **Capstone proof:** Reusable dynamic form system.

## Week 20 — Nuxt Architecture, Security and Performance
- SSR, SSG, and client-rendering decisions
- Data fetching, middleware, and layouts
- Secure cookies, authentication, and runtime configuration
- XSS prevention, error boundaries, and Core Web Vitals
- **Capstone proof:** Secure authenticated dashboard with Entra ID login.

## Week 21 — Nuxt Testing, Accessibility and Delivery
- Vitest and Vue component tests
- Playwright end-to-end flows
- API failure-path testing
- WCAG and keyboard/screen-reader behaviour
- **Capstone proof:** Login / form / error / logout E2E flow.

---

# ☁️ Phase 5 — Cloud, AWS, DevOps & Reliability (Weeks 22–31)

**Goal:** Run the capstone in production on AWS with a hardened edge.  
**Phase Gate:** Deploy, observe, secure, and recover the capstone; explain security, resilience, performance, and cost trade-offs.  
**Parallel Theory Track:** [AWS_SAA_COMPANION.md](AWS_SAA_COMPANION.md)  
**Portfolio Project (Unlocks after Week 31):** `terraform-symfony-fargate`

## Week 22 — Linux, Networking, TLS & Edge Proxy
**Fundamentals**
- Processes, permissions, signals, and logs
- DNS, TCP, HTTP, TLS, and reverse proxies
- SSH, firewalls, and outbound-connection troubleshooting

**Edge Networking (new)**
- Caddy and Nginx as reverse proxies: upstreams, health checks, timeouts, HTTP/2 and HTTP/3, compression
- Automated TLS via ACME DNS-01 (wildcards, internal hosts, no port 80 needed; `xcaddy` + Route 53/Cloudflare vs Nginx + certbot DNS plugin; narrowly scoped DNS credentials)
- Request payload limits (`request_body max_size`, `client_max_body_size`, aligned with PHP `post_max_size` / `upload_max_filesize`)
- Forwarded headers: Symfony `trusted_proxies` / `trusted_headers` so client IP, scheme, and host cannot be spoofed
- Edge security headers: HSTS, CSP baseline, stripped server banners
- **Capstone proof:** Caddy in front of Symfony with DNS-01 certificate, 10 MB body limit, and correct trusted-proxy configuration.

## Week 23 — Production Containers & Network Isolation
**Fundamentals**
- Multi-stage PHP-FPM/Nginx images
- Non-root execution, health checks, and graceful shutdown
- Image, dependency, and secret scanning

**Container Network & Runtime Security (new)**
- Multi-bridge isolation: `edge` network (`proxy ↔ app`) and `internal: true` `backend` network (`app ↔ PostgreSQL, Redis, Qdrant`) — no published ports, no internet egress for data stores
- The Docker/UFW pitfall: published ports bypass host firewall rules — publish only 80/443 on the proxy, bind admin ports to `127.0.0.1`
- Runtime hardening: `read_only` root filesystem, `cap_drop: [ALL]`, `no-new-privileges`, CPU/memory limits, Docker secrets instead of env vars
- Container-internal limits: PHP-FPM `pm` settings, `memory_limit`, and timeouts aligned with proxy
- **Capstone proof:** Hardened Compose stack ready to map edge/internal networks to public/private subnets in Week 26.

## Week 24 — CI/CD and Software Supply Chain
- GitHub Actions, tests, static analysis, and artifacts
- ECR publishing, image provenance, and SBOM
- OIDC-based AWS access instead of permanent CI keys
- Safe migrations, deployment approval, and rollback

## Week 25 — AWS Identity, Federation & Cost Safety
**Fundamentals**
- Root MFA, recovery, and IAM least privilege
- CLI/SDK credential chain and temporary roles
- Identity Center and multi-account concepts
- Budgets, Cost Explorer, tags, and anomaly alerts
- KMS, Secrets Manager, and SSM Parameter Store

**Enterprise Federation (new)**
- IAM Identity Center with Entra ID or Okta as external IdP: SAML 2.0 sign-in, SCIM provisioning, permission sets mapped to IdP groups
- Workforce vs customer identity: Identity Center for engineers; Cognito federated to Entra/Okta via OIDC (or direct Entra OIDC in Symfony) for app users
- Edge token validation: ALB `authenticate-oidc` and API Gateway HTTP API JWT authorizers; why the app still verifies signed `x-amzn-oidc-data`
- Workload identity: ECS task roles and GitHub Actions OIDC roles — zero long-lived access keys
- Entra client credentials in Secrets Manager (prefer certificate or federated credentials; rotate on schedule)
- **Capstone proof:** Deployment/runtime roles, encrypted secrets, budget alarms, and engineer access via Entra-federated Identity Center.

## Week 26 — AWS Networking and Traffic
- VPC, subnets, routes, Internet Gateway, NAT, and endpoints
- Security groups and network ACLs
- Route 53 records, routing policies, and health checks
- ACM, CloudFront, ALB, and TLS
- **Capstone proof:** Public ALB with private Symfony tasks and RDS.

## Week 27 — AWS Compute and Container Orchestration
- EC2, AMIs, Auto Scaling, and purchasing models
- ECR and ECS/Fargate deployment
- Lambda/API Gateway and serverless trade-offs
- App Runner and EKS/Kubernetes concepts
- Choose EC2, Fargate, Lambda, App Runner, or EKS by requirement
- **Capstone proof:** Deploy Symfony to ECS/Fargate and document why EKS is not yet justified.

## Week 28 — AWS Data and Storage
- EBS, EFS, and instance-store trade-offs
- S3 security, versioning, lifecycle, and presigned URLs
- RDS PostgreSQL, Multi-AZ, replicas, and RDS Proxy
- Aurora, DynamoDB, and specialised-database trade-offs
- ElastiCache, backup, restore, and retention
- **Capstone proof:** Private document upload plus RDS/Redis architecture decisions.

## Week 29 — Resilience and Event-Driven AWS
- SQS, SNS, EventBridge, Kinesis, and Amazon MQ
- Idempotency, visibility timeout, retries, DLQ, and back-pressure
- Step Functions when simple handler orchestration is insufficient
- HA, disaster recovery, RTO, and RPO
- Well-Architected reliability principles
- **Capstone proof:** Symfony Messenger over SQS with a recoverable failure scenario.

## Week 30 — Infrastructure as Code
- Terraform state, modules, and environments
- Remote state, secrets, and CI plan/apply
- Drift, imports, and safe destruction
- Read and compare AWS CloudFormation templates
- **Capstone proof:** Reproducible non-production AWS environment.

## Week 31 — Observability, SLOs and Incident Response
- CloudWatch logs, metrics, dashboards, and alarms
- CloudTrail, Config, and audit evidence
- Sentry/OpenTelemetry, SLIs, and SLOs
- Cost visibility, capacity decisions, and Well-Architected review
- Incident timeline, rollback, and restore drill
- **Capstone proof:** Dashboard, alerts, and a documented restore drill.

---

# 📱 Phase 6 — React Native Product Breadth (Weeks 32–34 · Optional)

**Status:** Optional · postponed. Take only if time allows after higher-priority phases; skipping it is fine.  
**Goal:** Prove product breadth with a mobile client while keeping backend and cloud primary.

## Week 32 — React and React Native Foundations
- React mental model, JSX, state, effects, and hooks
- Expo workflow, core components, and mobile layout
- Expo Router and protected navigation

## Week 33 — API Integration and Offline Workflow
- TanStack Query and React Hook Form
- Secure token storage
- Offline drafts, synchronization, and conflict handling
- Camera and file attachments

## Week 34 — Mobile Testing and Release
- React Native Testing Library and Maestro
- Performance and failure-path testing
- EAS Build, signing, and release channels

---

# 🤖 Phase 7 — Search, Reliable AI & MCP (Weeks 35–37 · Learning Early)

**Goal:** Build secure, measurable AI features and an enterprise-ready MCP gateway as a backend specialization (not model training or data science).  
**Phase Gate:** Show measured usefulness against a baseline and prove each feature fails safely.  
**Full Study Guide & Checklist:** [AI_ENGINEERING_GUIDE.md](AI_ENGINEERING_GUIDE.md)  
**Portfolio Projects:** `rag-eval-kit`, `seo-keyword-clusterer`, `symfony-mcp-server`

## Week 35 — Search Systems: Lexical, Vector & Hybrid
- PostgreSQL full-text/trigram search, inverted indexes, BM25, facets, and OpenSearch trade-offs
- Dense embeddings (bi-encoders, cosine vs dot product, multilingual models like `bge-m3` / `multilingual-e5`, self-hosted TEI for GDPR)
- `pgvector` (HNSW vs IVFFlat) vs Qdrant (collections, payload indexes, filtered HNSW, named & sparse vectors, quantisation, snapshots)
- Hybrid search (lexical + dense via Reciprocal Rank Fusion) and metadata pre-filtering by tenant/access rights
- Evaluation: golden dataset, `hit@k`, `MRR`, `recall@k`, `nDCG`; ADR comparing FTS vs `pgvector` vs Qdrant vs OpenSearch
- **Capstone proof:** Hybrid document search in Qdrant with permission filters, 30–50 query labelled test set, and lexical vs dense vs hybrid results table.

## Week 36 — Reliable LLM Integration
- LLM APIs: messages, system prompts, model selection by cost, latency, and German/English quality
- Structured outputs and JSON schema validation (plus business-content validation)
- Streaming responses, prompt/version management, timeouts, retries, fallbacks, and token/cost budgets per tenant
- Prompt-injection defenses and sensitive-data redaction before prompts and in logs
- Objective evaluation suites instead of subjective demos; safe failure handling
- **Capstone proof:** Evaluated assistance feature with cost, latency, and quality measurements.

## Week 37 — RAG, Agents & MCP Servers
- Production RAG: Markdown/heading chunking, overlap, parent/child chunks, FlashRank cross-encoder re-ranking, context budgeting, Entra group → Qdrant permission filters, groundedness/citations, regression evaluation
- MCP server development: tools/resources/prompts, JSON-RPC lifecycle, `stdio` vs Streamable HTTP transports behind a load balancer
- MCP server in PHP/Symfony (official PHP SDK) compared with TypeScript and Python SDKs
- OAuth 2.1 MCP authorization with Entra ID and per-user tokens; tool sandboxing (read-only by default, human approval for writes, output caps, egress allowlists)
- MCP gateway pattern (authenticated entry point, verified user-context forwarding, rate limits, per-call audit log) and enterprise Claude integration
- **Capstone proof:** Symfony MCP gateway exposing 3–5 tools to Claude over Streamable HTTP with Entra SSO, per-user permissions, write approval, audit log, evaluation set, and threat model.

---

# 🚀 Phase 8 — System Design & Career Launch (Weeks 38–40)

**Goal:** Convert the capstone into verifiable hiring evidence.  
**Final Gate:** Apply when you can demonstrate the deployed system, defend its architecture, show its tests, and describe at least three difficult engineering problems you solved yourself.  
**EN/DE CV Bullets & Evidence Map:** [CAREER_PROFILE_KIT.md](CAREER_PROFILE_KIT.md)

## Week 38 — System Design Fundamentals
- Requirements and capacity estimates
- Modular monolith versus microservices
- Stateless services and horizontal scaling
- Consistency, transactions, and messaging
- Availability, failure modes, and recovery
- **Capstone proof:** 45-minute design of the complete AI Application Assistant including trade-offs.

## Week 39 — Portfolio and Professional Proof
- Strong project README, screenshots, demo video, and honest measured results
- Clean repositories (zero secrets, no generated clutter, verified one-command setup)
- **(new)** Full-path architecture diagram (`Caddy → Symfony → PostgreSQL/Qdrant → MCP gateway → Claude`) with trust boundaries
- **(new)** Core ADRs: Entra OIDC vs local accounts; `pgvector` vs Qdrant; Caddy vs Nginx; MCP transport & gateway; ECS/Fargate vs EKS
- **(new)** Threat model for SSO, MCP gateway, and RAG prompt injection
- **(new)** Evidence pack: search evaluation, crash-recovery test, p95 latency, monthly cost, restore drill
- **(new)** Three case studies: TYPO3 production, pipeline resilience, AI security
- **Capstone proof:** Public-ready repositories, case-study page, and CV bullets populated with real numbers.

## Week 40 — Applications and Interviews
- Backend/full-stack technical questions, React/RN comparisons, system design interview structure, behavioural STAR stories, DE/EN explanations
- **(new)** German-market *Lebenslauf* (reverse-chronological, 2 pages, skills grouped by depth, DE & EN)
- **(new)** Keyword alignment: PHP 8.x, Symfony, API Platform, PostgreSQL, AWS, Docker, CI/CD, OAuth 2.0/OIDC, Entra ID, LLM, RAG, vector databases, MCP (plus Dynamics 365/Dataverse/C#/.NET after Phase 9)
- **(new)** Current German market salary research and target company shortlist (product companies, enterprise agencies, Mittelstand digital units, AI consultancies)
- **(new)** Two-minute live demo: SSO login → hybrid search with citations → Claude via MCP gateway → audit log
- **Capstone proof:** Final CV/LinkedIn, five tailored applications, and two recorded mock interviews.

---

# 🏢 Phase 9 — Enterprise Business Applications, AI & Dynamics 365 Integration (8–10 Weeks · Future 🔒)

**Status:** 🔒 Future — blocked by Backend + AWS prerequisites. Runs at 4h/week beside 8h/week Backend/Cloud/AI only after the unlock checklist in [DYNAMICS_365_TRACK.md](DYNAMICS_365_TRACK.md) is complete.  
**Modules:**
1. Business-process fundamentals (~1 wk)
2. C# and .NET essentials for a PHP developer (~2 wks)
3. Dynamics 365 Sales and Dataverse (~1–2 wks)
4. Dataverse development: Web API, OData, C# plugins, webhooks, HTTP 429 handling (~2 wks)
5. Security and identity: Entra ID, OAuth client credentials, app users, audit logging (~1 wk)
6. Reliable enterprise integration: Symfony ↔ Dataverse mapping, idempotency, retries, DLQ, optimistic locking (~1 wk)
7. Dynamics ALM: environments, managed vs unmanaged solutions, Power Platform CLI CI/CD (~1 wk)

**Full syllabus & unlock checklist:** [DYNAMICS_365_TRACK.md](DYNAMICS_365_TRACK.md).  
**Optional Specializations (A–G):** [SECONDARY_AND_OPTIONAL_TRACKS.md](SECONDARY_AND_OPTIONAL_TRACKS.md).
