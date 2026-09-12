# Career Growth Program — Product Engineer Edition

## Backend-First Full-Stack, Mobile & AI Product Engineering

**Owner:** Oussama Chajii  
**Timeline:** 14 September 2026 – 18 June 2027  
**Workload:** 10 hours/week × 40 weeks = **400 hours** (2 hours/day, Monday–Friday + optional Saturday)  
**Target Profile:** A **Backend-First Full-Stack / Product Engineer** specializing in PHP, Symfony, API Platform and PostgreSQL, with strong Nuxt/Vue, React Native/Expo, DevOps, automated testing, security, and practical AI integration skills.  
**Philosophy:** Build one evolving, production-grade portfolio product—the **AI Application Assistant**—instead of multiple disjointed tutorials. Seniority and market value come from production responsibility, clean architecture, test coverage, and measurable impact.

---

## 40-Week Milestone Tracker

| Phase | Focus Area | Weeks | Concrete Deliverable Milestone | Status |
|:---:|:---|:---:|:---|:---:|
| **1** | **PHP Engineering Foundation** | 1–6 | Typed domain code, test suite & ADR-001 (Hexagonal/DDD) | In Progress 🔄 |
| **2** | **Symfony, APIs and Data** | 7–14 | Versioned API Platform API, Messenger async queues & PostgreSQL query tuning | Planned 📅 |
| **3** | **TYPO3 Professional Depth** | 15–17 | Upgrade-safe extension architecture, test matrix & published case study | Planned 📅 |
| **4** | **TypeScript, Vue and Nuxt** | 18–22 | Type-safe, accessible Nuxt 3 dynamic form dashboard with Vitest & Playwright | Planned 📅 |
| **5** | **React Native and Expo** | 23–29 | Installable cross-platform mobile client with offline drafts, camera & sync | Planned 📅 |
| **6** | **DevOps, Cloud and Reliability** | 30–34 | Multi-stage Docker, GitHub Actions CI/CD, Terraform & Sentry observability | Planned 📅 |
| **7** | **Search, AI and MCP** | 35–37 | Evaluated form-assistance LLM pipeline, pgvector RAG & MCP tool integration | Planned 📅 |
| **8** | **System Design & Career Launch** | 38–40 | 45-min system design defense, clean portfolio repo, CV, LinkedIn & applications | Planned 📅 |

---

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

### Phase 4 — TypeScript, Vue and Nuxt (Weeks 18–22 | 50 Hours)
**Goal:** Master modern frontend engineering, strict TypeScript, SSR with Nuxt 3, and automated testing.
- **Week 18:** Advanced TypeScript (generics, discriminated unions, utility types, generated OpenAPI clients).
- **Week 19:** Vue 3 Composition API, reactivity internals, custom composables, controlled dynamic forms.
- **Week 20:** Nuxt 3 universal rendering (SSR/SSG), `useFetch`, route middleware, Nitro API, SEO.
- **Week 21:** Frontend security, cookie/token handling, WCAG accessibility, Core Web Vitals optimization.
- **Week 22:** Vitest unit tests, Vue component tests, Playwright E2E browser tests, API mocking.
- **Phase Gate:** The web client is type-safe, accessible, tested, and deployable.

### Phase 5 — React Native and Expo (Weeks 23–29 | 70 Hours)
**Goal:** Build and release an installable, offline-first cross-platform mobile application.
- **Week 23:** React core mental model for Vue developers (JSX, `useState`, `useEffect`, custom hooks).
- **Week 24:** React Native foundations (Expo workflow, StyleSheet, Flexbox, safe areas, lists).
- **Week 25:** Navigation with Expo Router (stack, tab, modal, deep links, protected route groups).
- **Week 26:** Symfony API integration with TanStack Query, React Hook Form, SecureStore auth.
- **Week 27:** Offline drafts, connectivity awareness, conflict resolution, camera/media attachments.
- **Week 28:** Mobile testing (Jest, React Native Testing Library, Maestro E2E, performance profiling).
- **Week 29:** EAS Build, `eas.json`, app signing, environment secrets, release checklist.
- **Phase Gate:** A reviewer can install the mobile app, sign in, use it offline, reconnect, and sync successfully.

### Phase 6 — DevOps, Cloud and Reliability (Weeks 30–34 | 50 Hours)
**Goal:** Master production containerization, automated CI/CD pipelines, cloud infrastructure, and observability.
- **Week 30:** Multi-stage Dockerfiles, PHP-FPM/Nginx tuning, non-root execution, vulnerability scanning.
- **Week 31:** Linux networking, DNS, TCP, TLS/SSL troubleshooting, reverse proxies, runbooks.
- **Week 32:** GitHub Actions CI/CD (linting, static analysis, automated testing, container registry, deploy).
- **Week 33:** Cloud networking, managed PostgreSQL/Redis, S3 storage, CDN, Terraform IaC.
- **Week 34:** Structured JSON logs, Sentry error tracking, Prometheus/Grafana metrics, incident response.
- **Phase Gate:** Deploy a release, detect an injected fault via monitoring, and execute a documented rollback/fix.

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
5. **No Skipped Milestones:** Each phase gate must be met before advancing to ensure cumulative competence.
