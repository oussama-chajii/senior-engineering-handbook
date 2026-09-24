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

Run the 27-hour Udemy SAA-C03 course beside the main roadmap for approximately 14 stages. Allocate 3 hours/week to AWS and 7 hours/week to the core roadmap while the course is active.

**Outcome:** not only exam knowledge, but a secure and cost-aware AWS architecture for the AI Application Assistant using IAM, VPC, ALB, ECS/Fargate, RDS PostgreSQL, ElastiCache, S3, SQS, CloudWatch and Terraform.

**Exam readiness:** complete the course, repeat weak sections, perform labs, and achieve consistent passing results on timed practice exams before booking.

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

### Phase 4: TypeScript, Vue and Nuxt (Weeks 18–21 | 40 Hours) — **Week 18: Advanced TypeScript and API Contracts — Strict mode, narrowing and type predicates
- Generics, constraints and discriminated unions
- Utility and mapped types
- Generated OpenAPI types and a type-safe API client
- Runtime validation when static TypeScript types are not enough
- **Optional proof:** generated Symfony API client with no untyped response objects. — **Week 19: Vue 3 Component Architecture — Reactivity and lifecycle behavior
- Composables and component boundaries
- Slots and controlled component patterns
- Local, shared and server-state separation
- Dynamic form renderer architecture
- **Optional proof:** reusable dynamic form-rendering system for multiple field types. — **Week 20: Nuxt Architecture, Security and Performance — SSR, SSG and client-rendering decisions
- `useFetch`, `useAsyncData`, route middleware and layouts
- Secure cookies, authentication and runtime configuration
- Error boundaries, SEO and Core Web Vitals
- Safe rendering and XSS prevention
- **Optional proof:** authenticated dashboard with correct SSR, security and error handling. — **Week 21: Nuxt Testing, Accessibility and Delivery — Vitest unit tests and Vue component tests
- Playwright end-to-end flows
- API mocking and failure-path testing
- WCAG, keyboard and screen-reader behavior
- Bundle analysis and delivery checks
- **Optional proof:** test login, form completion, validation, API failure and logout end to end.
- **Phase Gate:** The web client is type-safe, accessible, tested and deployable.

### Phase 5: Cloud, AWS, DevOps and Reliability (Weeks 22–31 | 100 Hours) — **Week 22: Linux, Networking and TLS — Processes, permissions, signals and systemd concepts
- DNS, TCP, HTTP and TLS troubleshooting
- Reverse proxies, SSH safety and log inspection
- Firewalls, ports and outbound connectivity diagnosis
- **Optional proof:** runbook for diagnosing a failed outbound HTTPS/API connection. — **Week 23: Production Containers — Docker image layers and build context
- Multi-stage PHP-FPM/Nginx images
- Non-root execution, health checks and read-only filesystems
- Image, dependency and secret scanning
- Resource limits and graceful shutdown
- **Optional proof:** smaller, non-root production image with documented size and security decisions. — **Week 24: CI/CD and Software Supply Chain — GitHub Actions stages, caching and artifacts
- PHPUnit, PHPStan, coding standards and frontend checks
- Container build, registry and provenance
- Database migration safety and deployment approvals
- Dependency auditing, SBOM and rollback strategy
- **Optional proof:** CI/CD pipeline for backend and web with a safe staging deployment. — **Week 25: AWS Identity, Accounts and Cost Safety — IAM users, roles, policies and permission boundaries
- MFA, Identity Center and least privilege
- AWS Organizations and multi-account concepts
- Budgets, Cost Explorer and tagging
- Secrets Manager and Systems Manager Parameter Store
- **Optional proof:** least-privilege deployment role plus budget alarms. — **Week 26: AWS Networking and Traffic — VPCs, public/private subnets and route tables
- Internet Gateway, NAT, VPC endpoints and peering
- Security groups versus network ACLs
- Route 53, ACM and Application Load Balancer
- Multi-AZ traffic and health checks
- **Optional proof:** architecture diagram for a private Symfony/RDS deployment. — **Week 27: AWS Compute and Container Orchestration — EC2, Auto Scaling and purchasing models
- ECR and ECS/Fargate deployment
- Lambda and serverless trade-offs
- Kubernetes/EKS fundamentals: Pods, Deployments, Services, Ingress, ConfigMaps, Secrets and probes
- Choosing EC2, Fargate, Lambda or EKS from workload requirements
- **Optional proof:** deploy the Symfony container to ECS/Fargate and document why EKS is or is not justified. — **Week 28: AWS Data and Storage — S3 security, lifecycle, versioning and presigned URLs
- RDS PostgreSQL, Multi-AZ and read replicas
- Aurora and DynamoDB trade-offs
- ElastiCache Redis and connection management
- Backup, restore and data-retention planning
- **Optional proof:** secure file-upload design plus RDS/Redis architecture decision. — **Week 29: Resilience and Event-Driven AWS — SQS, SNS and EventBridge
- Idempotency, retries, dead-letter queues and back-pressure
- High availability, fault tolerance and disaster recovery
- RTO, RPO, backup verification and failure drills
- AWS Well-Architected Framework
- **Optional proof:** map Symfony Messenger to SQS and document a recoverable failure scenario. — **Week 30: Infrastructure as Code — Terraform providers, state and modules
- Environment separation and remote state
- Secrets and sensitive outputs
- Plan/review/apply workflow in CI
- Drift, imports and safe destruction
- **Optional proof:** Terraform for a small non-production AWS environment. — **Week 31: Observability, SLOs and Incident Response — Structured logs, metrics and traces
- CloudWatch, Sentry and OpenTelemetry
- SLIs, SLOs, actionable alerts and queue-depth monitoring
- Cost observability and capacity decisions
- Incident timelines, postmortems and rollback drills
- **Optional proof:** monitored staging workload, one injected fault and a documented recovery.
- **Phase Gate:** Deploy, observe, secure and recover the capstone on AWS; explain the cost and architecture trade-offs.

### Phase 6: React Native Product Breadth (Weeks 32–34 | 30 Hours) — **Week 32: React and React Native Foundations — React mental model for a Vue developer
- JSX, props, state, effects and custom hooks
- Expo workflow, core components and mobile layout
- Expo Router and protected navigation
- **Optional proof:** rebuild one capstone form screen in Expo. — **Week 33: API Integration and Offline Workflow — TanStack Query and React Hook Form
- Secure token storage and authentication lifecycle
- Cached data, offline drafts and connectivity awareness
- Idempotent synchronization and conflict handling
- Camera and file attachments
- **Optional proof:** create a draft offline and synchronize it safely after reconnecting. — **Week 34: Mobile Testing and Release — React Native Testing Library
- Maestro end-to-end flows
- Performance, list and image considerations
- EAS Build, signing, secrets and release channels
- Permission denial and network-failure testing
- **Optional proof:** installable build and release checklist.
- **Phase Gate:** Mobile proves product breadth, while backend and cloud remain the primary professional identity.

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
