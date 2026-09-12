# Backend-First Full-Stack, Mobile & AI Engineering Roadmap

**Owner:** Oussama Chajii  
**Start:** 14 September 2026  
**Target finish:** 18 June 2027  
**Core schedule:** 2 hours/day, Monday–Friday  
**Core workload:** 10 hours/week × 40 weeks = **400 hours**  
**Optional:** Saturday, 2 hours for catch-up, interview practice, or project polish  
**Sunday:** Rest

---

## Target Profile

> **Backend-first Full-Stack / Product Engineer** specialising in PHP, Symfony, API Platform and PostgreSQL, with strong Nuxt/Vue, React Native/Expo, DevOps, testing, security and practical AI integration skills.

This positioning is stronger and more credible than trying to present yourself immediately as a senior architect. Symfony/backend remains the primary professional strength. Mobile and AI make the profile broader and more distinctive.

---

## What Changed from the Previous Program

- Increased the roadmap from 240 theoretical hours to **400 project-driven hours**.
- Corrected the workload inconsistency: five study days at two hours equals **10 hours/week**, not 14.
- Added React fundamentals and a complete React Native/Expo production track.
- Added practical TYPO3 v13/v14 engineering because it is real professional experience.
- Moved testing, security, observability and architecture into every phase instead of leaving them until the end.
- Replaced five unrelated demo systems with one evolving portfolio product.
- Removed premature “Senior Engineer & Architect” rebranding. Seniority must be supported by production responsibility and measurable impact.
- Reduced low-priority theory such as memorising every GoF pattern, micro-frontends and database sharding before mastering everyday engineering.

---

## The Portfolio Product

Use your existing **AI Application Assistant** as the continuous capstone. By the end, it should contain:

- Symfony/API Platform backend
- PostgreSQL and Redis
- Nuxt admin/dashboard frontend
- React Native/Expo mobile application
- Secure authentication and authorization
- Multilingual dynamic forms
- Offline mobile drafts and synchronization
- File/camera uploads
- Background processing with Symfony Messenger
- Structured AI assistance with validation and evaluation
- Docker development and production environments
- CI/CD, automated tests, monitoring and architecture documentation

Do not build a new tutorial project for every phase. Add production-quality capabilities to this one system.

---

## Daily Method — 2 Hours

| Time | Activity |
|---:|:---|
| **15 min** | Recall yesterday's topic without notes |
| **35 min** | Video, documentation or focused reading |
| **60 min** | Implement or debug the concept in code |
| **10 min** | Commit, record mistakes and write the next action |

### Weekly Rhythm

- **Monday:** Learn the core concept and create a small isolated example.
- **Tuesday:** Follow a guided implementation.
- **Wednesday:** Rebuild it independently in the capstone.
- **Thursday:** Test, debug, secure and refactor it.
- **Friday:** Finish the deliverable, update the README and record a 3–5 minute explanation.
- **Optional Saturday:** Catch up or solve one interview exercise. Do not start a new subject.

---

## Progress Rules

A topic is complete only when you can:

1. Explain it simply without reading notes.
2. Implement a small example without copying.
3. Test the important behaviour and failure path.
4. Explain why your implementation is appropriate and name one alternative.
5. Commit a working deliverable or write a short architecture decision record (ADR).

### When using AI assistance:

- Attempt the problem yourself for at least 20 minutes first.
- Ask for explanations or review, not an entire unexamined solution.
- Read every changed line and remove code you cannot explain.
- Add tests that would fail if the AI-generated code were wrong.

---

## Time Distribution

| Phase | Weeks | Hours | Main outcome |
|---|---:|---:|:---|
| **1. PHP engineering foundation** | 1–6 | 60 | Tested, maintainable domain code |
| **2. Symfony, APIs and data** | 7–14 | 80 | Production-style backend service |
| **3. TYPO3 professional depth** | 15–17 | 30 | Stronger evidence from current work |
| **4. TypeScript, Vue and Nuxt** | 18–22 | 50 | Reliable web administration client |
| **5. React Native and Expo** | 23–29 | 70 | Installable cross-platform mobile app |
| **6. DevOps, cloud and reliability** | 30–34 | 50 | Reproducible deployment and monitoring |
| **7. Search, AI and MCP** | 35–37 | 30 | Measured, secure AI functionality |
| **8. System design and career launch** | 38–40 | 30 | Interview-ready portfolio and profile |
| **Total** | **40** | **400** | **Backend-first product engineer profile** |

---

# Phase 1 — PHP Engineering Foundation

## Week 1 — Modern PHP and Runtime Basics

**Status carried forward:** constructor property promotion, `match`, nullsafe operator, backed enums and methods are already completed.

- Custom PHP attributes and Reflection
- `Throwable`, domain exceptions and global error handling
- `readonly`, immutability, enums and value objects
- Composer autoloading and package boundaries
- OPcache, memory and Fibers at conceptual level only

**Deliverable:** typed form-field value objects and domain exceptions for the AI Form Assistant.

## Week 2 — Automated Testing and Static Analysis

- PHPUnit unit and integration tests
- Test doubles, fakes and mocks
- PHPStan at a strict practical level
- PHP-CS-Fixer or PHP_CodeSniffer
- Mutation-testing concept and useful coverage

**Deliverable:** test suite and quality scripts that run with one command.

## Week 3 — SOLID Through Refactoring

- SRP, OCP, LSP, ISP and DIP
- Dependency injection and composition
- Recognising oversized services and controllers
- Refactoring while preserving behaviour with tests

**Deliverable:** refactor one real service and document before/after responsibilities.

## Week 4 — Useful Design Patterns

- Strategy, Factory, Adapter and Decorator
- Command/Handler and event subscriber
- Repository as a boundary—not as automatic ceremony
- Choosing a simple implementation before adding patterns

**Deliverable:** provider strategy for multiple AI implementations with contract tests.

## Week 5 — Pragmatic Domain-Driven Design

- Ubiquitous language and bounded contexts
- Entities, value objects and aggregates
- Invariants and domain services
- Domain events versus application events

**Deliverable:** model the Form, Submission and Assistance contexts on one page and implement one aggregate.

## Week 6 — Modular and Hexagonal Architecture

- Domain, application and infrastructure boundaries
- Ports and adapters
- DTOs at API boundaries
- Architecture tests and dependency direction
- When a conventional layered architecture is enough

**Deliverable:** reorganise one capstone module and write ADR-001 explaining the decision.

**Phase gate:** Run all tests and static analysis, then explain the dependency flow without notes.

---

# Phase 2 — Symfony, APIs and Data

## Week 7 — Symfony Request Lifecycle and Dependency Injection

- HTTP Kernel request lifecycle
- Service container, autowiring and configuration
- Events, subscribers and middleware-like request handling
- Environment configuration and secrets

**Deliverable:** request correlation ID, structured logging and one custom event subscriber.

## Week 8 — Doctrine and PostgreSQL

- Entity mapping and migrations
- Transactions and isolation
- Indexes and `EXPLAIN ANALYZE`
- N+1 detection and query optimisation
- Optimistic and pessimistic locking

**Deliverable:** profile and improve two real queries; record the query plans and result.

## Week 9 — REST and API Platform

- HTTP semantics and status codes
- Resource design and idempotency
- Validation, serialization groups and DTOs
- Filtering and pagination
- OpenAPI-generated contracts

**Deliverable:** versioned submission API with documented success and error schemas.

## Week 10 — Authentication and Authorization

- Sessions, JWT and OAuth/OIDC trade-offs
- Access/refresh-token lifecycle
- Symfony authenticators and voters
- Object-level authorization
- Rate limiting, CORS and CSRF distinctions

**Deliverable:** secure authentication plus ownership checks and negative authorization tests.

## Week 11 — Asynchronous Processing

- Symfony Messenger transports and workers
- Idempotent handlers
- Retry with exponential backoff
- Dead-letter queues
- Webhooks and HMAC verification

**Deliverable:** background AI-processing job with retries, deduplication and failure recovery.

## Week 12 — Caching and Performance

- Application and HTTP caching
- Redis data structures and invalidation
- Cache stampede prevention
- Profiling before optimisation
- Pagination for large datasets

**Deliverable:** measurable improvement to one endpoint, including before/after timing.

## Week 13 — Backend Test Strategy

- Unit, integration, functional and contract tests
- Test database lifecycle and fixtures
- API error-path testing
- Messenger and external-provider testing
- OpenAPI compatibility checks

**Deliverable:** automated tests for authentication, form submission, queue failure and permissions.

## Week 14 — Production Backend Readiness

- Configuration validation
- Structured logs and error reporting
- Health/readiness checks
- Secure headers and dependency auditing
- Backup, migration and rollback planning

**Deliverable:** backend release checklist plus a staging deployment.

**Phase gate:** Another developer should be able to start the backend, run its tests and understand its API using only the repository documentation.

---

# Phase 3 — TYPO3 Professional Depth

## Week 15 — TYPO3 v13/v14 Architecture

- Extension structure and dependency injection
- PSR-14 events and services
- TypoScript, site configuration and routing
- Content Blocks and backend configuration
- Upgrade-safe extension design

**Deliverable:** document and improve one real custom extension boundary.

## Week 16 — TYPO3 Data, Localization and Permissions

- DataHandler and QueryBuilder
- FAL references and metadata
- Workspaces and language overlays
- Backend users, groups and access control
- Multisite and translation workflows

**Deliverable:** automated or documented test matrix for language, workspace and permission behaviour.

## Week 17 — TYPO3 Security and Operations

- Extension/core update workflow
- CSP, consent and third-party embeds
- Form and upload security
- Caching, scheduler and queues
- Deployment and rollback checks

**Deliverable:** publish an anonymised TYPO3 engineering case study based on a problem you genuinely solved.

**Phase gate:** You can explain one complex TYPO3 production problem using symptoms, diagnosis, fix, test evidence and business impact.

---

# Phase 4 — TypeScript, Vue and Nuxt

## Week 18 — Advanced TypeScript for API Clients

- Strict mode and narrowing
- Generics and constraints
- Discriminated unions
- Utility and mapped types
- Generated OpenAPI types

**Deliverable:** generated, type-safe Symfony API client with no untyped API response objects.

## Week 19 — Vue 3 Component Architecture

- Reactivity and lifecycle behaviour
- Composables and component boundaries
- Slots and controlled component patterns
- Local, shared and server-state separation
- Avoiding unnecessary reactive state

**Deliverable:** reusable dynamic form-rendering system for multiple field types.

## Week 20 — Nuxt Application Architecture

- SSR, SSG and client rendering decisions
- `useFetch` and `useAsyncData`
- Route middleware and layouts
- Runtime configuration
- Error boundaries and SEO

**Deliverable:** authenticated dashboard with correct SSR behaviour and error handling.

## Week 21 — Frontend Security, Accessibility and Performance

- XSS and unsafe rendering
- Cookie/token handling
- WCAG fundamentals, keyboard and screen-reader support
- Core Web Vitals
- Bundle analysis and image optimisation

**Deliverable:** Lighthouse/accessibility report and fixes for the most important findings.

## Week 22 — Nuxt Testing and Delivery

- Vitest unit tests
- Vue component tests
- Playwright E2E tests
- API mocking
- Visual regression concepts

**Deliverable:** test login, form completion, validation, API failure and logout end to end.

**Phase gate:** The web client must be type-safe, accessible, tested and deployable—not merely visually complete.

---

# Phase 5 — React Native and Expo

## Week 23 — React for a Vue Developer

- JSX, props and composition
- `useState`, `useEffect` and derived state
- Custom hooks
- Rendering and memoisation
- React mental model versus Vue reactivity

**Deliverable:** rebuild one Nuxt form screen in React without copying a tutorial.

## Week 24 — React Native Foundations

- Expo workflow
- `View`, `Text`, `Image`, `Pressable` and `TextInput`
- StyleSheet and mobile Flexbox
- Safe areas, keyboard and platform differences
- Lists and scrolling

**Deliverable:** a polished, responsive mobile form screen on Android and iOS simulators/devices.

## Week 25 — Navigation and Mobile UX

- Expo Router file routing
- Stack, tab and modal navigation
- Dynamic routes and deep links
- Loading, empty and error states
- Touch targets and accessibility

**Deliverable:** complete application navigation with protected and public route groups.

## Week 26 — Symfony API Integration

- TanStack Query for server state
- React Hook Form and schema validation
- Authentication lifecycle
- Secure token storage
- Pagination, mutations and retry behaviour

**Deliverable:** authenticated mobile client connected to your Symfony API.

## Week 27 — Offline and Device Capabilities

- Connectivity awareness
- Cached data and offline drafts
- Conflict-resolution strategy
- Camera/image picker and permissions
- App foreground/background lifecycle

**Deliverable:** create a form offline, attach a photo and synchronize safely after reconnecting.

## Week 28 — Mobile Testing and Performance

- Jest and React Native Testing Library
- Maestro E2E flows
- Rendering and list performance
- Memory and image considerations
- Testing permission denial and network failure

**Deliverable:** automated tests for login, offline draft, synchronization and API failure.

## Week 29 — Build and Release

- Development versus production builds
- EAS Build and `eas.json`
- Environment/secrets separation
- Signing and store concepts
- EAS Update and rollback limitations

**Deliverable:** installable Android build, iOS TestFlight/internal build if available, and a release checklist.

**Phase gate:** A reviewer can install the mobile app, sign in, use it offline, reconnect and complete the core workflow without your help.

---

# Phase 6 — DevOps, Cloud and Reliability

## Week 30 — Production Containers

- Image layers and build context
- Multi-stage Dockerfiles
- PHP-FPM/Nginx configuration
- Non-root execution and health checks
- Dependency and image scanning

**Deliverable:** smaller, non-root production images with documented build sizes.

## Week 31 — Linux, Networking and TLS

- Processes, permissions and signals
- DNS, TCP, HTTP and TLS troubleshooting
- Reverse proxies
- SSH safety and log inspection
- Firewall diagnosis

**Deliverable:** write a runbook for diagnosing a failed outbound HTTPS/API connection.

## Week 32 — CI/CD

- Pipeline stages and dependency caching
- Linting, type checks and tests
- Container build and registry
- Database migration safety
- Staging, approvals and rollback

**Deliverable:** GitHub Actions pipeline for backend, web and mobile validation.

## Week 33 — Cloud and Infrastructure

- Compute, private/public networking and firewalls
- Managed PostgreSQL and Redis
- Object storage and CDN
- Backups and disaster recovery
- Terraform fundamentals

**Deliverable:** architecture diagram and Terraform for a small non-production environment.

## Week 34 — Observability and Incident Response

- Logs, metrics and traces
- Sentry/OpenTelemetry fundamentals
- Useful service-level indicators
- Alerts that lead to an action
- Incident timeline and postmortem

**Deliverable:** dashboard/alerts for latency, error rate, queue depth and failed jobs; simulate one failure.

**Phase gate:** Deploy a release, observe it, detect a deliberately introduced failure and roll it back or fix it using documented steps.

---

# Phase 7 — Search, AI and MCP

## Week 35 — Search Systems

- PostgreSQL full-text/trigram search
- Inverted indexes and BM25 concepts
- Facets and filters
- OpenSearch/Elasticsearch only when PostgreSQL is insufficient
- Search relevance evaluation

**Deliverable:** hybrid form/template search with a small relevance test set.

## Week 36 — Reliable LLM Integration

- Structured outputs and schema validation
- Streaming responses
- Prompt/version management
- Timeouts, retries, fallbacks and budgets
- Prompt injection and sensitive-data controls
- Evaluation instead of subjective demos

**Deliverable:** evaluated form-assistance feature with cost, latency and quality measurements.

## Week 37 — RAG, Agents and MCP

- Embeddings, chunking and retrieval
- Hybrid retrieval and citations
- Agent/tool boundaries and approval points
- MCP tools, resources and transport concepts
- Audit logs and least privilege

**Deliverable:** small cited knowledge assistant or MCP integration with an evaluation set and threat model.

**Phase gate:** Show measured usefulness against a baseline and demonstrate how the feature fails safely.

---

# Phase 8 — System Design and Career Launch

## Week 38 — System Design Fundamentals

- Requirements and capacity estimates
- Modular monolith versus microservices
- Stateless services and horizontal scaling
- Consistency, transactions and messaging
- Availability, failure modes and recovery

**Deliverable:** 45-minute design for the complete AI Form Assistant, including trade-offs.

## Week 39 — Portfolio and Professional Proof

- Strong project README
- Architecture and data-flow diagrams
- ADRs and API examples
- Screenshots and a short demonstration video
- Results expressed with honest measurements
- Remove secrets, generated clutter and broken setup steps

**Deliverable:** public-ready portfolio repository and one concise case-study page.

## Week 40 — Applications and Interviews

- Backend and full-stack technical questions
- React/React Native comparison questions
- System design interview structure
- Behavioural STAR stories from real work
- German and English project explanations
- CV, LinkedIn and salary range

**Deliverable:** final CV/LinkedIn profile, five tailored applications and two recorded mock interviews.

**Final gate:** Apply when you can demonstrate the deployed system, defend its architecture, show its tests and describe at least three difficult problems you solved yourself.

---

# Free Core Resources

Use documentation as the source of truth. Videos introduce concepts; the project creates the skill.

## PHP, Symfony and APIs

- PHP Manual: https://www.php.net/manual/en/
- PHPUnit: https://docs.phpunit.de/
- PHPStan: https://phpstan.org/user-guide/getting-started
- Symfony documentation and free course links: https://symfony.com/doc
- Symfony Best Practices: https://symfony.com/doc/current/best_practices.html
- API Platform: https://api-platform.com/docs/
- PostgreSQL performance tips: https://www.postgresql.org/docs/current/performance-tips.html
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/

## TYPO3

- TYPO3 documentation: https://docs.typo3.org/
- TYPO3 explained: https://docs.typo3.org/m/typo3/reference-coreapi/main/en-us/
- TYPO3 testing framework: https://github.com/TYPO3/testing-framework

## TypeScript, Vue and Nuxt

- TypeScript Handbook: https://www.typescriptlang.org/docs/handbook/intro.html
- Vue guide: https://vuejs.org/guide/introduction.html
- Nuxt documentation: https://nuxt.com/docs
- Vitest: https://vitest.dev/guide/
- Playwright: https://playwright.dev/docs/intro
- Web accessibility tutorials: https://www.w3.org/WAI/tutorials/

## React Native and Expo

- React Learn: https://react.dev/learn
- React Native documentation: https://reactnative.dev/docs/getting-started
- Expo tutorial: https://docs.expo.dev/tutorial/introduction/
- Free React Native/Expo 2026 video: https://www.youtube.com/watch?v=RdJhqaOIWn0
- Full-stack Expo Router course: https://www.youtube.com/watch?v=rIYzLhkG9TA
- SecureStore: https://docs.expo.dev/versions/latest/sdk/securestore/
- React Native testing overview: https://reactnative.dev/docs/testing-overview
- Maestro E2E with EAS: https://docs.expo.dev/tutorial/cicd/e2e-tests/
- EAS Build: https://docs.expo.dev/build/

## DevOps and Architecture

- Docker Get Started: https://docs.docker.com/get-started/
- GitHub Actions: https://docs.github.com/en/actions
- Terraform tutorials: https://developer.hashicorp.com/terraform/tutorials
- OpenTelemetry: https://opentelemetry.io/docs/
- Prometheus getting started: https://prometheus.io/docs/prometheus/latest/getting_started/
- System Design Primer: https://github.com/donnemartin/system-design-primer

## AI and MCP

- Hugging Face LLM course: https://huggingface.co/learn/llm-course/chapter1/1
- OWASP Top 10 for LLM Applications: https://genai.owasp.org/llm-top-10/
- MCP specification: https://modelcontextprotocol.io/specification/latest

---

# Monthly Evidence Tracker

| Checkpoint | Evidence required |
|---|---|
| **End of Week 4** | PHP tests, static analysis and provider-pattern refactor |
| **End of Week 8** | Symfony request flow plus analysed PostgreSQL queries |
| **End of Week 12** | Secure API, async jobs and measured cache improvement |
| **End of Week 16** | TYPO3 architecture/localization/permission evidence |
| **End of Week 20** | Type-safe Nuxt dashboard connected to the API |
| **End of Week 24** | React Native UI running on Android and iOS |
| **End of Week 28** | Offline-capable, tested mobile workflow |
| **End of Week 32** | Automated CI for backend, web and mobile |
| **End of Week 36** | Monitored deployment and evaluated AI feature |
| **End of Week 40** | Portfolio, CV, LinkedIn and targeted job applications |

---

# Honest CV Positioning After Completion

Use a headline similar to:

> **Backend-First Full-Stack Engineer | PHP, Symfony, API Platform, TypeScript, Nuxt & React Native | Docker, CI/CD and AI Integration**

Do not claim senior mobile experience from a course. Claim exactly what you can prove:

- Professional PHP/TYPO3/Symfony and Nuxt experience
- A deployed React Native/Expo portfolio application
- Secure API integration, offline workflows and device capabilities
- Automated backend, web, mobile and E2E tests
- Docker/CI/CD and monitoring experience
- Measured AI/LLM integration with evaluation and safeguards

---

# First Action

Continue with **Week 1: Custom Attributes and Reflection**. Do not restart the PHP topics already completed. At the end of the week, implement a small attribute-driven example, tests and a short explanation in your own words.
