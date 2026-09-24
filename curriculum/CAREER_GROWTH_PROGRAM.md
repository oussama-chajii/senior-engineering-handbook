# Career Growth Program — Product Engineer Edition

## Backend-First Cloud, Product & AI Engineering

**Owner:** Oussama Chajii  
**Timeline:** 14 September 2026 – 18 June 2027  
**Workload:** 10 hours/week × 40 weeks = **400 hours** (2 hours/day, Monday–Friday + optional Saturday)  
**Target Profile:** A **Backend-First Cloud / Product Engineer** specializing in PHP, Symfony, API Platform and PostgreSQL, with strong AWS, Docker, CI/CD, observability, Nuxt/Vue and practical AI integration skills.  
**Philosophy:** Build one evolving, production-grade portfolio product—the **AI Application Assistant**—instead of multiple disjointed tutorials. Seniority and market value come from production responsibility, clean architecture, test coverage, and measurable impact.

---

## 40-Week Milestone Tracker

| Phase | Focus Area | Weeks | Concrete Deliverable Milestone | Status |
|:---:|:---|:---:|:---|:---:|
| **1** | **PHP Engineering Foundation** | 1–6 | Typed domain code, test suite and ADR-001 | In Progress 🔄 |
| **2** | **Symfony, APIs and Data** | 7–14 | Versioned API, Messenger workers and PostgreSQL tuning | Planned 📅 |
| **3** | **TYPO3 Professional Depth** | 15–17 | Upgrade-safe extension evidence and case study | Planned 📅 |
| **4** | **TypeScript, Vue and Nuxt** | 18–21 | Type-safe, accessible Nuxt dashboard | Planned 📅 |
| **5** | **Cloud, AWS, DevOps and Reliability** | 22–31 | Secure AWS deployment, CI/CD, Terraform and observability | Planned 📅 |
| **6** | **React Native Product Breadth** | 32–34 | Focused offline-capable mobile client | Planned 📅 |
| **7** | **Search, AI and MCP** | 35–37 | Evaluated AI pipeline, search and MCP integration | Planned 📅 |
| **8** | **System Design and Career Launch** | 38–40 | Architecture defense, portfolio, CV and applications | Planned 📅 |

## Parallel AWS SAA Companion Track

Run the Udemy SAA-C03 course beside the main roadmap at **3 hours/week AWS + 7 hours/week core**. The course is grouped into 14 applied stages and connected to the core rather than treated as a separate certification syllabus.

| Course capability | Core roadmap connection | Career evidence |
|---|---|---|
| IAM, CLI, KMS and secrets | Weeks 7, 10, 14, 25 | Least-privilege deployment/runtime roles |
| EC2, EBS/EFS, ELB, ASG and Route 53 | Weeks 22, 26, 27, 28 | Stateless, health-checked Symfony deployment design |
| RDS, Aurora, ElastiCache and S3 | Weeks 8, 12, 28 | PostgreSQL/Redis/file-storage architecture decisions |
| SQS, SNS, EventBridge and Lambda | Weeks 11, 13, 27, 29 | Idempotent background AI workflow with DLQ |
| ECR, ECS/Fargate and EKS concepts | Weeks 23, 24, 27, 30 | Production container deployment and orchestration trade-off |
| CloudWatch, CloudTrail, DR and Well-Architected | Weeks 14, 29, 31, 38 | SLOs, alarms, recovery plan and cost-aware design defense |

**Target architecture outcome:** IAM + VPC + ALB + ECS/Fargate + RDS PostgreSQL + ElastiCache + S3 + SQS + CloudWatch, provisioned with Terraform where practical.

**Depth rule:** master the services needed for the capstone; implement secondary services once; keep niche analytics, database and ML services at exam-recognition level until a real requirement appears.

**Progression:** the AWS stage advances only after Oussama says “I’m finished.” Hands-on evidence is recommended but optional during reading-first study.

**Exam readiness:** complete the course, repeat weak sections and achieve consistent passing results on timed practice exams before booking.

## Phase-by-Phase Execution Plan

### Phase 1 — PHP Engineering Foundation (Weeks 1–6 | 60 Hours)
**Goal:** Master modern PHP 8.3+, testing, refactoring, design patterns, DDD, and Hexagonal architecture.
- **Week 1:** Attributes, Reflection, custom Domain Exceptions, immutability, Value Objects. *(Status carried forward: Constructor promotion, match, nullsafe, enums completed).*
- **Week 2:** PHPUnit (unit + integration), test doubles/mocks, strict PHPStan, coding standards.
- **Week 3:** SOLID refactoring on oversized services/controllers with test safety.
- **Week 4:** Strategy, Factory, Adapter, Decorator, Command Bus, and Repository boundaries.
- **Week 5:** Tactical DDD: Bounded contexts, Entities, Value Objects, Aggregates, Domain Events.
- **Week 6:** Hexagonal Architecture (Ports & Adapters), DTO boundaries, and ADR-001.
- **Phase Gate:** Run all tests & static analysis; explain dependency flow and ADR-001 without notes.

### Phase 2 — Symfony, APIs and Data (Weeks 7–14 | 80 Hours)
**Goal:** Build production-ready, high-throughput backend services with Symfony 7, API Platform, and PostgreSQL.
- **Week 7:** HTTP Kernel lifecycle, Dependency Injection, autowiring, compiler passes, custom subscribers.
- **Week 8:** Doctrine mapping, transactions/isolation, B-Tree indexes, `EXPLAIN ANALYZE`, locking.
- **Week 9:** RESTful HTTP semantics, API Platform resource design, DTOs, OpenAPI specifications.
- **Week 10:** Authentication (JWT / sessions), object-level Voters, rate limiting, CORS/CSRF.
- **Week 11:** Symfony Messenger async queues, idempotent handlers, exponential backoff, DLQ, HMAC webhooks.
- **Week 12:** HTTP caching (`Cache-Control`, ETag), Redis data structures, cache stampede prevention.
- **Week 13:** Backend test strategy (unit, integration, functional, Messenger, and OpenAPI contract tests).
- **Week 14:** Production readiness (configuration validation, structured logging, health checks, staging deploy).
- **Phase Gate:** Another developer can start the backend, run tests, and consume the API using only the repository documentation.

### Phase 3 — TYPO3 Professional Depth (Weeks 15–17 | 30 Hours)
**Goal:** Leverage your existing professional TYPO3 experience into high-value architectural evidence.
- **Week 15:** TYPO3 v13/v14 extension structure, PSR-14 events, Content Blocks, upgrade-safe design.
- **Week 16:** DataHandler, QueryBuilder, FAL metadata, Workspaces, language overlays, permissions matrix.
- **Week 17:** Security, CSP, third-party embeds, caching/scheduler, deployment checks, case study.
- **Phase Gate:** Present a technical case study detailing symptoms, diagnosis, fix, test evidence, and business impact.

### Phase 4 — TypeScript, Vue and Nuxt (Weeks 18–21 | 40 Hours)
**Goal:** Deliver a type-safe, secure and accessible Nuxt client without diluting backend/cloud depth.
- **Week 18:** Advanced TypeScript, generated OpenAPI types and runtime validation.
- **Week 19:** Vue 3 reactivity, composables, component boundaries and dynamic forms.
- **Week 20:** Nuxt SSR, authentication, security, error handling and performance.
- **Week 21:** Vitest, Vue component tests, Playwright, accessibility and delivery.
- **Phase Gate:** Type-safe, accessible, tested and deployable web client.

### Phase 5 — Cloud, AWS, DevOps and Reliability (Weeks 22–31 | 100 Hours)
**Goal:** Turn backend code into a secure, observable and recoverable cloud workload.
- **Week 22:** Linux, DNS, TCP, HTTP, TLS, reverse proxies and troubleshooting.
- **Week 23:** Production Docker, non-root execution, health checks and scanning.
- **Week 24:** CI/CD, software supply-chain controls, migrations and rollback.
- **Week 25:** AWS IAM, account security, budgets, tagging and secrets.
- **Week 26:** VPC, subnets, routing, security groups, Route 53, ACM and ALB.
- **Week 27:** EC2, Auto Scaling, ECS/Fargate, Lambda and EKS/Kubernetes trade-offs.
- **Week 28:** S3, RDS PostgreSQL, Aurora, ElastiCache and backup/restore.
- **Week 29:** SQS/SNS/EventBridge, idempotency, resilience, DR, RTO and RPO.
- **Week 30:** Terraform state, modules, environments and CI plan/apply workflow.
- **Week 31:** CloudWatch, Sentry, OpenTelemetry, SLOs, incidents and FinOps.
- **Phase Gate:** Deploy, observe, secure and recover the capstone on AWS and defend the cost/architecture decisions.

### Phase 6 — React Native Product Breadth (Weeks 32–34 | 30 Hours)
**Goal:** Add credible mobile product experience without making mobile the primary identity.
- **Week 32:** React mental model, React Native/Expo foundations and navigation.
- **Week 33:** Symfony API integration, secure authentication, offline drafts and synchronization.
- **Week 34:** Mobile tests, performance, EAS Build, signing and release.
- **Phase Gate:** Demonstrate an installable workflow while keeping backend/cloud as the core profile.

---

### Phase 7 — Search, AI and MCP (Weeks 35–37 | 30 Hours)
**Goal:** Implement reliable, evaluated AI and search features with strict engineering safeguards.
- **Week 35:** PostgreSQL full-text/trigram search, inverted indexes, BM25 concepts, faceted filters.
- **Week 36:** Structured LLM outputs (JSON schemas), streaming responses (SSE), prompt versioning, cost/latency evaluation.
- **Week 37:** RAG with pgvector embeddings, hybrid search, Model Context Protocol (MCP) tool integration, threat modeling.
- **Phase Gate:** Demonstrate measured quality improvements against a baseline and prove fail-safe error handling.

### Phase 8 — System Design and Career Launch (Weeks 38–40 | 30 Hours)
**Goal:** Consolidate architectural knowledge, package the portfolio, and execute high-converting applications.
- **Week 38:** 45-minute system design defense for the AI Application Assistant (trade-offs, bottlenecks, scaling).
- **Week 39:** Portfolio repository polish (architecture diagrams, ADRs, demo video, clean setup).
- **Week 40:** Technical interview rehearsal, STAR stories, bilingual explanations (DE/EN), salary negotiation.
- **Final Gate:** Portfolio live, CV/LinkedIn updated, and 5 tailored applications sent to target companies.

---

## The Capstone: AI Application Assistant Architecture

```mermaid
graph TD
    ClientWeb["Nuxt 3 Web Client (Admin/Dashboard)"]
    ClientMobile["React Native / Expo App (Mobile & Offline Sync)"]
    
    Gateway["Reverse Proxy / Nginx & TLS"]
    API["Symfony 7 + API Platform (Core Engine)"]
    
    DB[(PostgreSQL + pgvector)]
    Cache[(Redis Cache & Session Store)]
    Messenger["Symfony Messenger Queue Worker"]
    AIService["AI Provider (Structured JSON / LLM & MCP)"]
    
    ClientWeb --> Gateway
    ClientMobile --> Gateway
    Gateway --> API
    
    API --> DB
    API --> Cache
    API --> Messenger
    Messenger --> AIService
    Messenger --> DB
```

---

## Rules for Consistent Execution

1. **The 20-Minute Rule:** Attempt difficult coding problems yourself for at least 20 minutes before consulting AI or walkthroughs.
2. **Explain Before Committing:** Never commit code generated by AI or tutorials that you cannot explain line-by-line.
3. **Write Negative Tests:** Every critical business path must have tests that fail when invalid data or unauthorized requests occur.
4. **Maintain ADRs:** Document significant architectural decisions (why this approach was chosen and what alternatives were rejected) in `docs/adr/`.
5. **Manual Progression:** In reading-first mode, advance only after Oussama explicitly says “I’m finished.” Practical evidence remains strongly recommended for portfolio claims but is not required for every reading topic.
