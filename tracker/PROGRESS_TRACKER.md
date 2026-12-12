# 📝 Engineering Upgrade Progress Tracker & Study Log

**Owner:** Oussama Chajii ([github.com/oussama-chajii](https://github.com/oussama-chajii))  
**Target Profile:** **Backend, AI & Enterprise Integration Developer**  
**Cadence:** 12h/week max (10h busy-week min) · Reading-first · Manual advancement (**"I'm finished."**)  
**Continuous Capstone:** [AI Application Assistant](../curriculum/CAPSTONE_ARCHITECTURE.md)

**Legend:** `- [x]` / 🟢 Learned · 🔨 Concept learned, not built/measured yet · `- [ ]` / ⚪ Still to learn · ▶ Current topic

---

## 📍 Current Position (Synced with Obsidian — Nov 2026)

| Track | Current State | Next Step |
| :--- | :--- | :--- |
| **Core Roadmap** | Phase 1 · Weeks 1–3 + Strategy/Factory/Adapter/Decorator ✅ · **▶ Week 4 — Command/Handler & event subscriber** | Continue until explicit "I'm finished" |
| **AI Engineering** | Eval basics 🟢 · BM25/sparse 🟢 · RAG Sec 5 🟢 · Security Sec 8 🟢 · Hybrid/RRF & eval script 🔨 | **▶ Section 9: AI for SEO** ([AI_ENGINEERING_GUIDE.md](../curriculum/AI_ENGINEERING_GUIDE.md)) |
| **AWS SAA** | **12%** · Stage 2 · Section 6 (Lectures 47–48 complete) | **▶ Lecture 49: EC2 Placement Groups** ([AWS_SAA_COMPANION.md](../curriculum/AWS_SAA_COMPANION.md)) |
| **Laravel (Sat)** | **13%** · Project 1 — Task List | Finish Project 1, then optional |
| **WordPress (Sat)** | **3%** · Postponed (optional) | Only if a target role requires it |
| **Dynamics 365** | 🔒 Future — blocked by prerequisites | Complete unlock checklist below |

---

## 🎯 Quick Navigation

- [README Hub](../README.md) · [Portfolio Tracker](PORTFOLIO_TRACKER.md) · [Master Roadmap](../curriculum/LEARNING_ROADMAP.md)
- [AI Engineering Guide](../curriculum/AI_ENGINEERING_GUIDE.md) · [AWS SAA Companion](../curriculum/AWS_SAA_COMPANION.md) · [Capstone Architecture](../curriculum/CAPSTONE_ARCHITECTURE.md)
- [Dynamics 365 Track](../curriculum/DYNAMICS_365_TRACK.md) · [Secondary & Optional Tracks](../curriculum/SECONDARY_AND_OPTIONAL_TRACKS.md) · [Technical Vocabulary](../curriculum/TECHNICAL_VOCABULARY.md)
- [Phase 1: PHP Foundation](#phase-1--php-engineering-foundation-weeks-16) · [Phase 2: Symfony & Data](#phase-2--symfony-apis--data-weeks-714) · [Phase 3: TYPO3](#phase-3--typo3-professional-depth-weeks-1517) · [Phase 4: TS/Vue/Nuxt](#phase-4--typescript-vue--nuxt-weeks-1821)
- [Phase 5: Cloud/AWS/DevOps](#phase-5--cloud-aws-devops--reliability-weeks-2231) · [Phase 6: RN (Optional)](#phase-6--react-native-product-breadth-weeks-3234--optional) · [Phase 7: Search/AI/MCP](#phase-7--search-reliable-ai--mcp-weeks-3537--learning-early) · [Phase 8: System Design & Career](#phase-8--system-design--career-launch-weeks-3840) · [Phase 9: Dynamics Unlock](#phase-9--dynamics-365-unlock-checklist-)
- [Study Log](#study-log)

---

## Phase 1 — PHP Engineering Foundation (Weeks 1–6)

### Week 1 — Modern PHP and Runtime Basics ✅
- [x] Constructor property promotion, typed properties, `match`, nullsafe (`?->`), backed enums *(Carried forward ✅)*
- [x] Custom PHP attributes (`#[Attribute]`) and Reflection API *(Lab: [day3_attributes_reflection.php](../exercises/week-01/day3_attributes_reflection.php))*
- [x] `Throwable` hierarchy, domain exceptions, and global error handling
- [x] `readonly`, immutability, enums, and value objects
- [x] Composer autoloading and package boundaries
- [x] OPcache mechanics, memory, and Fibers (conceptual level)
- **Capstone proof:** Typed form-field value objects and domain exceptions for the AI Application Assistant.

### Week 2 — Automated Testing and Static Analysis ✅
- [x] PHPUnit unit and integration tests — **Completed 11 October 2026**
- [x] Test doubles, fakes, and mocks — **Completed 28 October 2026**
- [x] PHPStan at a strict practical level (Level 6+) — **Completed 28 October 2026**
- [x] PHP-CS-Fixer automated coding standards — **Completed 28 October 2026**
- [x] Mutation-testing concept and useful coverage — **Completed 12 November 2026**
- **Capstone proof:** Test suite and quality scripts running with one command.

> **Week 2 Study Notes:**
> - **Test doubles:** Stub (`createStub()`) returns prepared data for state testing; Mock (`createMock()`) verifies interactions (`expects(self::once())`, `with(...)`); Fake is a lightweight working implementation (e.g. `InMemoryUserRepository`).
> - **PHPStan:** Static analysis without execution; target Level 6 (`src/`, `tests/`). Fix the real type bug instead of suppressing warnings. Run `vendor/bin/phpstan analyse`.
> - **PHP-CS-Fixer:** Formatting consistency (`@Symfony`), not bug detection. Local: `vendor/bin/php-cs-fixer fix --diff` (review diff); CI: `vendor/bin/php-cs-fixer check --diff`.

### Week 3 — SOLID Through Refactoring ✅
- [x] Single Responsibility Principle (SRP) — **Completed 13 November 2026**
- [x] Open/Closed (OCP) and Liskov Substitution (LSP) — **Completed 13 November 2026**
- [x] Interface Segregation (ISP) and Dependency Inversion (DIP) — **Completed 13 November 2026**
- [x] Dependency injection and composition (incl. reading a real `services.yaml`) — **Completed 13 November 2026**
- [x] Recognising oversized services and controllers — **Completed 13 November 2026**
- [x] Refactoring while preserving behaviour with tests — **Completed 13 November 2026**
- **Capstone proof:** Refactor one real service and document before/after responsibilities.

### Week 4 — Useful Design Patterns ▶ Current
- [x] Strategy, Factory, Adapter, and Decorator — **Completed 12 December 2026**
- [ ] ▶ Command/Handler and event subscriber
- [ ] Repository as a boundary — not automatic ceremony
- [ ] Choosing a simple implementation before adding patterns
- **Capstone proof:** Provider strategy for multiple AI implementations with contract tests.

> **Week 4 Study Notes (Strategy, Factory, Adapter & Decorator):**
> - **Strategy:** different classes doing the same job behind one interface (like Google Maps: Car, Bike, Walk).
> - **Factory:** one helper picking the right Strategy (`#[AutoconfigureTag]` + `#[AutowireIterator]` in Symfony 7).
> - **Adapter:** translates a third-party SDK's *different* interface into *your* clean interface (travel plug).
> - **Decorator:** wraps the *same* interface to add logging/timing/caching; always rethrow errors (`throw $e;`) after logging so callers and Messenger retries know it failed.

### Week 5 — Pragmatic Domain-Driven Design
- [ ] Ubiquitous language and bounded contexts
- [ ] Entities, value objects, and aggregates
- [ ] Invariants and domain services
- [ ] Domain events versus application events
- **Capstone proof:** Model Document, Application, and Assistance contexts on one page and implement one aggregate.

### Week 6 — Modular and Hexagonal Architecture
- [ ] Domain, application, and infrastructure boundaries (Ports & Adapters)
- [ ] DTOs at API boundaries
- [ ] Architecture tests and dependency direction
- [ ] When a conventional layered architecture is enough
- **Capstone proof:** Reorganise one capstone module and write `ADR-001`.
- **Phase 1 Gate:** All tests and static analysis pass; explain dependency flow without notes. *(Unlocks `legacy-invoice-refactor`)*

---

## Phase 2 — Symfony, APIs & Data (Weeks 7–14)

### Week 7 — Symfony Request Lifecycle and Dependency Injection
- [ ] HTTP Kernel request lifecycle
- [ ] Service container, autowiring, and configuration
- [ ] Events, subscribers, and middleware-like request handling
- [ ] Environment configuration and secrets
- **Capstone proof:** Request correlation ID, structured logging, and one custom event subscriber.

### Week 8 — Doctrine and PostgreSQL
- [ ] Entity mapping and migrations
- [ ] Transactions and isolation
- [ ] Indexes and `EXPLAIN ANALYZE`
- [ ] N+1 detection and query optimisation
- [ ] Optimistic and pessimistic locking
- **Capstone proof:** Profile and improve two real queries; record query plans and results.

### Week 9 — REST and API Platform
- [ ] HTTP semantics and status codes
- [ ] Resource design and idempotency
- [ ] Validation, serialization groups, and DTOs
- [ ] Filtering and pagination
- [ ] OpenAPI-generated contracts
- **Capstone proof:** Versioned API with documented success and error schemas.

### Week 10 — Authentication, Authorization & Enterprise Identity
- [ ] Sessions, JWT, and OAuth/OIDC trade-offs; access/refresh-token lifecycle
- [ ] Symfony authenticators, object-level voters, rate limiting, CORS, CSRF
- [ ] **(new)** OAuth 2.0 / OIDC flows: Authorization Code + PKCE, Client Credentials
- [ ] **(new)** Microsoft Entra ID (v2.0 endpoints, single/multi-tenant, delegated scopes vs app roles, group overage) & Okta IdP-agnostic design
- [ ] **(new)** Strict JWT verification (OIDC discovery + JWKS `kid` rotation, `RS256`/`ES256`, `iss`/`aud`/`exp`/`nbf`)
- [ ] **(new)** Symfony `access_token` OIDC handler & `knpuniversity/oauth2-client-bundle`
- [ ] **(new)** User-context forwarding (Entra On-Behalf-Of / RFC 8693, strip edge `X-User-*`) & audited `switch_user` impersonation
- **Capstone proof:** Entra ID SSO for Nuxt admin, JWT-protected API Platform endpoints, negative auth tests, audited impersonation.

### Week 11 — Asynchronous Processing & Resilient Pipelines
- [ ] Symfony Messenger transports/workers, idempotent handlers, exponential backoff, DLQ, HMAC webhooks
- [ ] **(new)** State-diffing with candidate index (`source_id`, content hash, `last_seen_at`)
- [ ] **(new)** Incremental extraction (high-water-mark cursors, periodic reconciliation, deletion tombstones)
- [ ] **(new)** Transactional checkpoints & crash recovery; idempotent PostgreSQL `INSERT … ON CONFLICT DO UPDATE`
- [ ] **(new)** Batch processing (`BatchHandlerInterface`, `toIterable()` + `clear()`, memory/time limits)
- [ ] **(new)** Concurrency control (Symfony Lock & Scheduler) & per-run observability / poison-record quarantine
- **Capstone proof:** Resumable document-sync pipeline (`source → diff → chunk → embed → Qdrant upsert/delete`) with crash-recovery test.

### Week 12 — Caching and Performance
- [ ] Application and HTTP caching
- [ ] Redis data structures and invalidation
- [ ] Cache stampede prevention
- [ ] Profiling before optimisation & pagination for large datasets
- **Capstone proof:** Measurable improvement on one endpoint with before/after timing.

### Week 13 — Backend Test Strategy
- [ ] Unit, integration, functional, and contract tests
- [ ] Test database lifecycle, fixtures, API error paths, Messenger/provider tests, OpenAPI compatibility
- **Capstone proof:** Automated tests for auth, submission, queue failure, and permissions.

### Week 14 — Production Backend Readiness
- [ ] Configuration validation, structured logs, error reporting, health/readiness checks
- [ ] Secure headers, dependency auditing, backup/migration/rollback planning
- **Capstone proof:** Backend release checklist plus staging deployment.
- **Phase 2 Gate:** Another developer can start the backend, run tests, and understand the API from repo docs alone. *(Unlocks `webhook-relay`)*

---

## Phase 3 — TYPO3 Professional Depth (Weeks 15–17)

### Week 15 — TYPO3 v13/v14 Architecture
- [ ] Extension structure, DI, PSR-14 events, TypoScript/site config, Content Blocks, upgrade-safe design
- **Capstone proof:** Document and improve one real custom extension boundary.

### Week 16 — TYPO3 Data, Localization and Permissions
- [ ] DataHandler, QueryBuilder, FAL references/metadata, workspaces, language overlays, backend ACLs, multisite translations
- **Capstone proof:** Test matrix for language, workspace, and permission behaviour.

### Week 17 — TYPO3 Security and Operations
- [ ] Update workflow, CSP/consent/embeds, form/upload security, caching/scheduler/queues, deployment/rollback checks
- **Capstone proof:** Anonymised TYPO3 engineering case study. *(Unlocks TYPO3 Packagist extension)*

---

## Phase 4 — TypeScript, Vue & Nuxt (Weeks 18–21)

### Week 18 — Advanced TypeScript and API Contracts
- [ ] Strict mode, narrowing, type predicates, generics, discriminated unions, utility/mapped types, generated OpenAPI types
- **Capstone proof:** Type-safe Symfony API client.

### Week 19 — Vue 3 Component Architecture
- [ ] Reactivity/lifecycle, composables, local/shared/server state separation, dynamic form renderer
- **Capstone proof:** Reusable dynamic form system.

### Week 20 — Nuxt Architecture, Security and Performance
- [ ] SSR/SSG/CSR decisions, data fetching, middleware, secure cookies/auth, XSS prevention, error boundaries, Core Web Vitals
- **Capstone proof:** Secure authenticated dashboard with Entra ID login.

### Week 21 — Nuxt Testing, Accessibility and Delivery
- [ ] Vitest, Vue component tests, Playwright E2E, API failure paths, WCAG/keyboard/screen-reader accessibility
- **Capstone proof:** Login / form / error / logout E2E flow. *(Unlocks `webhook-relay-admin`)*

---

## Phase 5 — Cloud, AWS, DevOps & Reliability (Weeks 22–31)

*Parallel AWS SAA theory tracked in [AWS_SAA_COMPANION.md](../curriculum/AWS_SAA_COMPANION.md).*

### Week 22 — Linux, Networking, TLS & Edge Proxy
- [ ] Processes, permissions, signals, logs, DNS/TCP/HTTP/TLS, SSH/firewalls
- [ ] **(new)** Caddy & Nginx reverse proxies, automated ACME DNS-01 TLS (`xcaddy` + Route 53/Cloudflare)
- [ ] **(new)** Payload limits (`max_size` / `client_max_body_size` aligned with PHP), Symfony `trusted_proxies`, HSTS/CSP headers
- **Capstone proof:** Caddy in front of Symfony with DNS-01 cert, 10 MB limit, trusted-proxy config.

### Week 23 — Production Containers & Network Isolation
- [ ] Multi-stage PHP-FPM/Nginx images, non-root, health checks, graceful shutdown, vulnerability/secret scanning
- [ ] **(new)** Multi-bridge isolation (`edge` + `internal: true` `backend` network), Docker/UFW port-publishing pitfall
- [ ] **(new)** Runtime hardening (`read_only`, `cap_drop: [ALL]`, `no-new-privileges`, secrets, PHP-FPM `pm`/memory alignment)
- **Capstone proof:** Hardened Compose stack with isolated internal data stores.

### Week 24 — CI/CD and Software Supply Chain
- [ ] GitHub Actions (tests, static analysis, artifacts), ECR publishing, provenance/SBOM, OIDC AWS auth, safe migrations & rollback

### Week 25 — AWS Identity, Federation & Cost Safety
- [ ] Root MFA, IAM least privilege, Identity Center, Budgets/Cost Explorer/tags, KMS, Secrets Manager, SSM
- [ ] **(new)** IAM Identity Center federated with Entra ID/Okta (SAML 2.0 + SCIM), ALB/API Gateway JWT validation, ECS/GitHub OIDC workload identity
- **Capstone proof:** Deployment/runtime roles, encrypted secrets, budget alarms, Entra-federated engineer access.

### Week 26 — AWS Networking and Traffic
- [ ] VPC, subnets, routes, IGW, NAT, endpoints, security groups, NACLs, Route 53, ACM, CloudFront, ALB
- **Capstone proof:** Public ALB with private Symfony tasks and RDS.

### Week 27 — AWS Compute and Container Orchestration
- [ ] EC2, AMIs, Auto Scaling, purchasing models, ECR, ECS/Fargate, Lambda/API Gateway, App Runner, EKS concepts
- **Capstone proof:** Deploy Symfony to ECS/Fargate + ADR on why EKS is not yet justified.

### Week 28 — AWS Data and Storage
- [ ] EBS/EFS/instance store, S3 security/presigned URLs/lifecycle, RDS PostgreSQL Multi-AZ/Proxy, Aurora/DynamoDB trade-offs, ElastiCache, backups
- **Capstone proof:** Private document upload + RDS/Redis decisions.

### Week 29 — Resilience and Event-Driven AWS
- [ ] SQS, SNS, EventBridge, Kinesis, MQ, visibility timeout/DLQ/idempotency, Step Functions, HA/DR/RTO/RPO, Well-Architected
- **Capstone proof:** Symfony Messenger over SQS with recoverable failure test.

### Week 30 — Infrastructure as Code
- [ ] Terraform state/modules/environments, remote state, CI plan/apply, drift/imports/destroy, reading CloudFormation
- **Capstone proof:** Reproducible non-production AWS environment.

### Week 31 — Observability, SLOs and Incident Response
- [ ] CloudWatch logs/metrics/dashboards/alarms, CloudTrail/Config, Sentry/OpenTelemetry, SLIs/SLOs, cost review, restore drill
- **Capstone proof:** Dashboard, alerts, and documented restore drill. *(Unlocks `terraform-symfony-fargate`)*

---

## Phase 6 — React Native Product Breadth (Weeks 32–34 · Optional)
*Status: Optional · postponed.*
- [ ] Week 32: React mental model, Expo workflow, core components, Expo Router
- [ ] Week 33: TanStack Query, React Hook Form, secure token storage, offline drafts/sync, camera/attachments
- [ ] Week 34: React Native Testing Library, Maestro, performance, EAS Build/signing

---

## Phase 7 — Search, Reliable AI & MCP (Weeks 35–37 · Learning Early)
*Full 11-section checklist and study notes in [AI_ENGINEERING_GUIDE.md](../curriculum/AI_ENGINEERING_GUIDE.md).*

### Week 35 — Search Systems: Lexical, Vector & Hybrid
- [x] Inverted indexes and BM25 / sparse vectors in Qdrant — **Completed 13 November 2026**
- [x] Evaluation basics: golden dataset, `hit@k`, `MRR` (🔨 eval script not built yet)
- [ ] PostgreSQL full-text/trigram search, facets, OpenSearch trade-offs
- [ ] Dense embeddings in depth (`bge-m3`, `multilingual-e5`, TEI self-hosting), `pgvector` vs Qdrant in depth
- [ ] Hybrid search implementation (concept 🔨 RRF learned 13 Nov 2026) + metadata permission pre-filtering + `recall@k` / `nDCG` + search ADR

### Week 36 — Reliable LLM Integration
- [x] Structured outputs & JSON schema validation (concept 🟢)
- [x] Prompt injection (direct & indirect) & DSGVO/GDPR data protection — **Completed 30 November 2026**
- [ ] Streaming responses, prompt/version management, timeouts/retries/fallbacks, token/cost budgets, log redaction, automated eval suite

### Week 37 — RAG, Agents & MCP Servers
- [x] Embeddings, Markdown heading chunking & overlap, RAG basics (🟢)
- [x] Query rewriting, context assembly, source citations & uncertainty handling — **Completed 30 November 2026**
- [x] MCP AuthN (OAuth 2.1), server-side AuthZ, read-only defaults & human approval for writes — **Completed 30 November 2026**
- [ ] Cross-encoder re-ranking (`FlashRank` concept 🔨), parent/child chunks, Entra group → Qdrant payload filters, RAG regression eval
- [ ] MCP server in PHP/Symfony (official SDK), Streamable HTTP behind ALB, tool sandboxing, MCP gateway & enterprise Claude integration

---

## Phase 8 — System Design & Career Launch (Weeks 38–40)
- [ ] Week 38: 45-minute end-to-end system design defense of AI Application Assistant
- [ ] Week 39: Full-path trust-boundary diagram, core ADRs, threat model, evidence pack, 3 case studies, clean repos
- [ ] Week 40: DE/EN *Lebenslauf*, keyword alignment, 2-minute live demo, 5 tailored applications, 2 mock interviews

---

## Phase 9 — Dynamics 365 Unlock Checklist 🔒
*Full syllabus in [DYNAMICS_365_TRACK.md](../curriculum/DYNAMICS_365_TRACK.md).*

**Backend Prerequisites:**
- [x] Mutation testing (Wk 2) · [x] SOLID (Wk 3)
- [ ] Design patterns (Wk 4) · [ ] DDD (Wk 5) · [ ] Hexagonal (Wk 6) · [ ] Symfony DI (Wk 7) · [ ] Doctrine/PG (Wk 8) · [ ] API Platform (Wk 9) · [ ] Auth/SSO (Wk 10) · [ ] Messenger/Pipelines (Wk 11) · [ ] Testing & Prod Security (Wks 13–14)

**AWS Prerequisites:**
- [ ] IAM · [ ] EC2 · [ ] EBS/EFS · [ ] ELB/ASG · [ ] RDS · [ ] S3 · [ ] VPC · [ ] SQS · [ ] ECS/Fargate · [ ] CloudWatch

---

## Study Log

### 2026-09-06 — Week 1 Days 1–2 ✅
- **Completed:** PHP 8.3+ Constructor Property Promotion, Match Expressions, Nullsafe Operator, Backed Enums.
- **Lab:** [exercises/week-01/day1_day2_challenge.php](../exercises/week-01/day1_day2_challenge.php) (All tests passing).

### 2026-09-14 — Week 1 Day 3 ✅
- **Completed:** Custom PHP Attributes (`#[Attribute]`) & Reflection API.
- **Lab:** [exercises/week-01/day3_attributes_reflection.php](../exercises/week-01/day3_attributes_reflection.php) (4/4 tests passing).

### 2026-09-24 to 2026-10-11 — Week 1 Completed & PHPUnit Testing ✅
- **Completed:** `Throwable` hierarchy & domain exceptions, `readonly`/immutability/Value Objects, Composer autoloading, OPcache/Fibers, and PHPUnit unit/integration testing (11 Oct 2026).
- **PHPUnit concepts covered:** Arrange–Act–Assert & behavioural naming; success/failure/boundary paths & data providers; deterministic tests (explicit time/config/state); fixtures & builders; unit vs Symfony integration vs API Platform functional boundaries; dedicated test DBs, rollback, auth & error-path checks.

### 2026-10-28 — Week 2 Testing & Static Analysis ✅
- **Completed:** Test doubles (`createStub()`, `createMock()`, fakes), PHPStan Level 6+, PHP-CS-Fixer (`@Symfony`, `fix` vs `check`).

### 2026-11-12 — Week 2 Completed + Programme Revision ✅
- **Completed:** Mutation testing concepts & coverage metrics (Infection / MSI).
- **Programme:** Split Obsidian notes into modular tracks (`00`–`08`), integrated AWS SAA, AI Engineering Guide, and future Phase 9 Dynamics 365 track.

### 2026-11-13 — Week 3 Completed + Sparse/Hybrid Search + Mix Rule ✅
- **Completed:** Full Week 3 — SOLID Through Refactoring (SRP, OCP, LSP, ISP, DIP, DI/`services.yaml`, safe test-backed refactoring).
- **AI Track:** Completed BM25 & sparse vectors in Qdrant; learned Hybrid Search + RRF concept (`prefetch` + `fusion: "rrf"`).
- **Cadence:** Adopted weekly Mix Rule (Mon/Tue AI, Wed AWS, Thu Core, Fri review, Sat secondary).

### 2026-11-30 — AI RAG Section 5 & Security Section 8 Completed ✅
- **Completed:** Query rewriting, context assembly, source citations & "I don't know" grounding; MCP OAuth 2.1 AuthN, server-side AuthZ, direct/indirect prompt-injection defenses, DSGVO/GDPR data boundaries.
- **Artifact:** Added [Technical Vocabulary & Phrases Cheat Sheet](../curriculum/TECHNICAL_VOCABULARY.md).

### 2026-12-12 — Week 4: Strategy, Factory, Adapter & Decorator Completed ✅
- **Completed:** Strategy, Factory (`#[AutoconfigureTag]` + `#[AutowireIterator]` in Symfony 7), Adapter (wrapping vendor SDKs), and Decorator (logging/caching with `throw $e;` rethrow).
- **Spaced Recall Logged:** Added *SOLID DIP* and *Rethrowing Exceptions in Decorators (`throw $e;`)* to [WEAK_POINTS.md](WEAK_POINTS.md) for 3-day review (`2026-12-15`).
- **Next Active Sessions:** Core **Week 4 (Command/Handler & event subscriber)** · AI **Section 9 (AI for SEO)** · AWS **Lecture 49 (EC2 Placement Groups)**.
