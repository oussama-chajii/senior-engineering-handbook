# 📝 40-Week Engineering Progress Tracker & Daily Habit Log

**Owner:** Oussama Chajii  
**Timeline:** 14 September 2026 – 18 June 2027  
**Workload:** 10 hours/week × 40 weeks = **400 project-driven hours** (2h/day, Mon–Fri + optional Sat)  
**Target Profile:** **Backend-First Full-Stack / Product Engineer** (PHP, Symfony, API Platform, PostgreSQL, Nuxt, React Native/Expo, DevOps, AI)  
**Continuous Capstone:** **AI Application Assistant**

---

## 🎯 Quick Navigation

- 📄 [README Master Dashboard](file:///Users/oussama/Desktop/learning/README.md)
- 🧭 [40-Week Master Curriculum](file:///Users/oussama/Desktop/learning/curriculum/LEARNING_ROADMAP.md)
- 📈 [Career Growth & Milestones](file:///Users/oussama/Desktop/learning/curriculum/CAREER_GROWTH_PROGRAM.md)
- 📺 [Video Masterclasses & Docs](file:///Users/oussama/Desktop/learning/curriculum/FREE_VIDEO_COURSES.md)
- 🧠 [System Architecture Cheat Sheet](file:///Users/oussama/Desktop/learning/curriculum/SENIOR_ARCHITECTURE_CHEAT_SHEET.md)
- 💼 [Career & Profile Kit](file:///Users/oussama/Desktop/learning/curriculum/CAREER_PROFILE_KIT.md)
- 💶 [Salary Negotiation Playbook](file:///Users/oussama/Desktop/learning/curriculum/SALARY_NEGOTIATION_PLAYBOOK.md)
- 🧪 [Week 1 PHP Challenge](file:///Users/oussama/Desktop/learning/exercises/week-01/day1_day2_challenge.php)
- [Monthly Evidence Tracker](#-monthly-evidence-tracker)
- [Phase 1: PHP Engineering Foundation (Weeks 1–6)](#-phase-1-php-engineering-foundation-weeks-16)
- [Phase 2: Symfony, APIs and Data (Weeks 7–14)](#-phase-2-symfony-apis-and-data-weeks-714)
- [Phase 3: TYPO3 Professional Depth (Weeks 15–17)](#-phase-3-typo3-professional-depth-weeks-1517)
- [Phase 4: TypeScript, Vue and Nuxt (Weeks 18–22)](#-phase-4-typescript-vue-and-nuxt-weeks-1822)
- [Phase 5: React Native and Expo (Weeks 23–29)](#-phase-5-react-native-and-expo-weeks-2329)
- [Phase 6: DevOps, Cloud and Reliability (Weeks 30–34)](#-phase-6-devops-cloud-and-reliability-weeks-3034)
- [Phase 7: Search, AI and MCP (Weeks 35–37)](#-phase-7-search-ai-and-mcp-weeks-3537)
- [Phase 8: System Design and Career Launch (Weeks 38–40)](#-phase-8-system-design-and-career-launch-weeks-3840)
- [Daily Study Log](#-daily-study-log)

---

## 📅 Monthly Evidence Tracker

| Checkpoint | Target Evidence | Completed? |
|:---|:---|:---:|
| **End of Week 4** | PHP unit/integration tests, static analysis pass, and AI provider strategy refactor | ☐ |
| **End of Week 8** | Symfony HTTP request flow, correlation IDs, and optimized PostgreSQL query plans | ☐ |
| **End of Week 12** | Secured submission API (Voters/Rate limiting), Messenger async workers & Redis caching | ☐ |
| **End of Week 16** | Upgrade-safe TYPO3 v13/v14 extension boundary, localization & permissions matrix | ☐ |
| **End of Week 20** | Type-safe, accessible Nuxt 3 admin dashboard connected to live Symfony API | ☐ |
| **End of Week 24** | Polished React Native / Expo form screen running on Android and iOS | ☐ |
| **End of Week 28** | Offline-capable mobile client with drafts, photo upload, sync queue & Maestro tests | ☐ |
| **End of Week 32** | Automated GitHub Actions CI/CD for backend, web & mobile validation | ☐ |
| **End of Week 36** | Monitored staging deployment (Sentry/APM) & evaluated LLM feature with safeguards | ☐ |
| **End of Week 40** | Public-ready portfolio repository, ADRs, CV, LinkedIn & targeted applications | ☐ |

---

## 🏛️ Phase 1: PHP Engineering Foundation (Weeks 1–6)

### Week 1: Modern PHP and Runtime Basics
- [x] Constructor Property Promotion & typed class properties *(Carried forward ✅)*
- [x] Match expressions vs switch & Nullsafe operator (`?->`) *(Carried forward ✅)*
- [x] Backed Enums with methods, interfaces & serialization *(Carried forward ✅)*
- [x] Custom PHP Attributes (`#[Attribute]`) and the Reflection API *(Carried forward ✅)*
- [x] Throwable hierarchy, custom Domain Exceptions & global error handling
- [ ] `readonly`, immutability, Value Objects & package boundaries
- [x] OPcache mechanics, memory & Fibers at conceptual level
- **Deliverable:** Typed form-field value objects and domain exceptions for the AI Form Assistant.

### Week 2: Automated Testing and Static Analysis
- [ ] PHPUnit unit and integration tests setup *(Current reading topic)*
- [ ] Test doubles, fakes, and mocks in practice
- [ ] PHPStan at a strict practical level (Level 6+)
- [ ] Automated coding standards (PHP-CS-Fixer / PHP_CodeSniffer)
- [ ] Mutation testing concepts and coverage metrics
- **Deliverable:** Test suite and quality scripts that run with one command.

### Week 3: SOLID Through Refactoring
- [ ] Single Responsibility Principle (SRP) & Single-Action Services
- [ ] Open/Closed Principle (OCP) & polymorphism without modifying core classes
- [ ] Liskov Substitution Principle (LSP), return type covariance & argument contravariance
- [ ] Interface Segregation Principle (ISP) & role interfaces
- [ ] Dependency Inversion Principle (DIP) & Inversion of Control
- **Deliverable:** Refactor one real service and document before/after responsibilities.

### Week 4: Useful Design Patterns
- [ ] Strategy Pattern: Swapping algorithms at runtime
- [ ] Factory Method, Abstract Factory, and Builder patterns
- [ ] Adapter Pattern: Wrapping third-party SDKs
- [ ] Decorator Pattern: Dynamic caching, logging, and metrics wrappers
- [ ] Command/Handler and Event Subscriber patterns
- [ ] Repository as a domain boundary (not ceremony)
- **Deliverable:** Provider strategy for multiple AI implementations with contract tests.

### Week 5: Pragmatic Domain-Driven Design
- [ ] Ubiquitous language and bounded contexts
- [ ] Entities vs Value Objects: Invariants and immutability
- [ ] Aggregates and Aggregate Roots
- [ ] Domain events vs Application events
- **Deliverable:** Model the Form, Submission, and Assistance contexts on one page and implement one aggregate.

### Week 6: Modular and Hexagonal Architecture
- [ ] Domain, application, and infrastructure boundaries (Ports and Adapters)
- [ ] Request/Response DTOs at API boundaries
- [ ] Architecture tests and dependency direction enforcement
- [ ] When a conventional layered architecture is enough
- **Deliverable:** Reorganise one capstone module and write ADR-001 explaining the decision.
- **Phase 1 Gate:** Run all tests & PHPStan; explain dependency flow without notes.

---

## ⚡ Phase 2: Symfony, APIs and Data (Weeks 7–14)

### Week 7: Symfony Request Lifecycle & Dependency Injection
- [ ] HTTP Kernel request lifecycle & Kernel events
- [ ] Service container, autowiring, compiler passes & lazy loading
- [ ] Custom event subscribers and middleware-like request handling
- [ ] Environment configuration and runtime secrets
- **Deliverable:** Request correlation ID, structured logging, and one custom event subscriber.

### Week 8: Doctrine and PostgreSQL
- [ ] Entity mapping and schema migrations
- [ ] Transactions, ACID properties & isolation levels
- [ ] B-Tree indexes, composite indexes & `EXPLAIN ANALYZE` profiling
- [ ] N+1 query detection, eager loading & hydration modes
- [ ] Optimistic vs Pessimistic locking in high-concurrency flows
- **Deliverable:** Profile and improve two real queries; record query plans and results.

### Week 9: REST and API Platform
- [ ] RESTful design principles, HTTP semantics & status codes
- [ ] API Platform resource design and idempotency
- [ ] Validation, serialization groups & DTOs
- [ ] Cursor-based vs offset pagination and filtering
- [ ] OpenAPI 3.0 contract generation
- **Deliverable:** Versioned submission API with documented success and error schemas.

### Week 10: Authentication and Authorization
- [ ] Sessions vs stateless JWT vs OAuth/OIDC trade-offs
- [ ] Access/refresh-token lifecycle and rotation
- [ ] Symfony custom authenticators and object-level Voters
- [ ] Fine-grained permission checks
- [ ] Rate limiting (token bucket / sliding window), CORS and CSRF
- **Deliverable:** Secure authentication plus ownership checks and negative authorization tests.

### Week 11: Asynchronous Processing
- [ ] Symfony Messenger transports (Doctrine/Redis/AMQP) and worker scaling
- [ ] Idempotent message handlers
- [ ] Retry strategies with exponential backoff
- [ ] Dead-letter queues (DLQ) and failed job recovery
- [ ] Outgoing webhooks with HMAC signature verification
- **Deliverable:** Background AI-processing job with retries, deduplication, and failure recovery.

### Week 12: Caching and Performance
- [ ] HTTP caching (`Cache-Control`, `ETag`, `stale-while-revalidate`)
- [ ] Redis data structures, TTL, and cache invalidation patterns
- [ ] Cache stampede prevention (locks / probabilistic early expiration)
- [ ] Profiling bottlenecks before optimization
- [ ] Pagination for high-volume datasets
- **Deliverable:** Measurable performance improvement to one endpoint with before/after timing.

### Week 13: Backend Test Strategy
- [ ] Unit, integration, functional, and API contract tests
- [ ] Test database lifecycle and fixtures
- [ ] API error-path and boundary testing
- [ ] Symfony Messenger and external-provider mock testing
- [ ] OpenAPI compatibility checks
- **Deliverable:** Automated tests for authentication, form submission, queue failure, and permissions.

### Week 14: Production Backend Readiness
- [ ] Semantic configuration validation
- [ ] Structured JSON logging and Sentry error reporting
- [ ] Liveness and readiness health checks
- [ ] Secure headers and dependency vulnerability auditing
- [ ] Database backup, migration safety, and rollback planning
- **Deliverable:** Backend release checklist plus a staging deployment.
- **Phase 2 Gate:** Another developer can start the backend, run tests, and consume the API using only the documentation.

---

## 🧩 Phase 3: TYPO3 Professional Depth (Weeks 15–17)

### Week 15: TYPO3 v13/v14 Architecture
- [ ] Modern extension structure and dependency injection
- [ ] PSR-14 event dispatcher and event listeners
- [ ] TypoScript, site configuration, and routing
- [ ] Content Blocks and backend configuration
- [ ] Upgrade-safe extension design
- **Deliverable:** Document and improve one real custom extension boundary.

### Week 16: TYPO3 Data, Localization and Permissions
- [ ] DataHandler and QueryBuilder mechanics
- [ ] FAL (File Abstraction Layer) references and metadata
- [ ] Workspaces and language overlays
- [ ] Backend users, groups, and access control lists
- [ ] Multisite and translation workflows
- **Deliverable:** Automated or documented test matrix for language, workspace, and permission behavior.

### Week 17: TYPO3 Security and Operations
- [ ] Extension and core update workflows
- [ ] Content Security Policy (CSP), consent, and third-party embeds
- [ ] Form and file upload security
- [ ] Caching framework, scheduler, and queue workers
- [ ] Deployment and rollback checks
- **Deliverable:** Publish an anonymised TYPO3 engineering case study based on a real problem solved.
- **Phase 3 Gate:** Explain one complex TYPO3 production problem using symptoms, diagnosis, fix, test evidence, and business impact.

---

## 🎨 Phase 4: TypeScript, Vue and Nuxt (Weeks 18–22)

### Week 18: Advanced TypeScript for API Clients
- [ ] Strict mode, narrowing, and type predicates (`is`)
- [ ] Generics and type constraints (`<T, K extends keyof T>`)
- [ ] Discriminated unions for complex state
- [ ] Utility types (`Partial`, `Pick`, `Omit`, `ReturnType`, `Record`)
- [ ] Generated OpenAPI types and type-safe API client
- **Deliverable:** Generated, type-safe Symfony API client with no untyped API response objects.

### Week 19: Vue 3 Component Architecture
- [ ] Reactivity engine internals (Proxies, `ref`, `reactive`, `shallowRef`)
- [ ] Custom composables pattern for stateful logic
- [ ] Controlled component patterns and scoped slots
- [ ] Local, shared, and server-state separation
- [ ] Avoiding unnecessary reactive overhead
- **Deliverable:** Reusable dynamic form-rendering system for multiple field types.

### Week 20: Nuxt Application Architecture
- [ ] SSR, SSG, SWR, and SPA rendering mode decisions
- [ ] Universal data fetching (`useFetch` vs `useAsyncData`)
- [ ] Route middleware, layouts, and auth guards
- [ ] Runtime configuration and Nitro server engine
- [ ] Error boundaries and SEO optimization (`useHead`, `useSeoMeta`)
- **Deliverable:** Authenticated dashboard with correct SSR behavior and error handling.

### Week 21: Frontend Security, Accessibility and Performance
- [ ] XSS prevention and safe rendering
- [ ] Secure cookie and token handling in SSR
- [ ] WCAG fundamentals, keyboard navigation, and ARIA roles
- [ ] Google Core Web Vitals optimization (LCP, CLS, INP)
- [ ] Bundle analysis, tree-shaking, and image optimization
- **Deliverable:** Lighthouse/accessibility report and fixes for all primary findings.

### Week 22: Nuxt Testing and Delivery
- [ ] Vitest unit tests for composables and stores
- [ ] Vue component testing with `@vue/test-utils`
- [ ] Playwright E2E browser test automation
- [ ] API mocking with MSW / Nitro mocks
- [ ] Visual regression and snapshot concepts
- **Deliverable:** Automated E2E tests for login, form completion, validation, API failure, and logout.
- **Phase 4 Gate:** The web client is type-safe, accessible, tested, and deployable.

---

## 📱 Phase 5: React Native and Expo (Weeks 23–29)

### Week 23: React for a Vue Developer
- [ ] JSX syntax, props, and composition
- [ ] `useState`, `useEffect`, and derived state mental models
- [ ] Custom React hooks vs Vue composables
- [ ] Rendering lifecycle and memoization (`useMemo`, `useCallback`)
- [ ] React mental model vs Vue reactivity
- **Deliverable:** Rebuild one Nuxt form screen in React without copying tutorials.

### Week 24: React Native Foundations
- [ ] Expo managed workflow and setup
- [ ] Core components: `View`, `Text`, `Image`, `Pressable`, `TextInput`
- [ ] StyleSheet, mobile Flexbox, and layout differences
- [ ] Safe areas, keyboard avoidance, and platform distinctions (iOS vs Android)
- [ ] FlatList, FlashList, and scrolling performance
- **Deliverable:** Polished, responsive mobile form screen on Android and iOS devices/simulators.

### Week 25: Navigation and Mobile UX
- [ ] Expo Router file-based routing architecture
- [ ] Stack, tab, and modal navigation
- [ ] Dynamic routes and deep links
- [ ] Loading, empty, and error UI states
- [ ] Accessible touch targets and mobile ergonomics
- **Deliverable:** Complete application navigation with protected and public route groups.

### Week 26: Symfony API Integration
- [ ] TanStack Query (React Query) for server state and caching
- [ ] React Hook Form and Zod schema validation
- [ ] Mobile authentication lifecycle
- [ ] Secure token storage with `expo-secure-store`
- [ ] Pagination, mutations, and optimistic updates
- **Deliverable:** Authenticated mobile client connected to live Symfony API.

### Week 27: Offline and Device Capabilities
- [ ] Connectivity awareness (`@react-native-community/netinfo`)
- [ ] Cached data and offline drafts persistence
- [ ] Idempotent conflict-resolution strategy
- [ ] Camera and Image Picker permissions & file attachments
- [ ] App foreground/background lifecycle handling
- **Deliverable:** Create a form offline, attach a photo, and synchronize safely after reconnecting.

### Week 28: Mobile Testing and Performance
- [ ] Jest and React Native Testing Library component tests
- [ ] Maestro mobile E2E automated test flows
- [ ] Rendering and list memory profiling
- [ ] Image optimization and caching on mobile
- [ ] Testing network disconnects and permission denials
- **Deliverable:** Automated tests for login, offline draft, synchronization, and API failure.

### Week 29: Build and Release
- [ ] Development builds vs Production builds
- [ ] EAS Build configuration and `eas.json`
- [ ] Environment variable and secrets separation
- [ ] App signing (Keystore / Provisioning profiles)
- [ ] EAS Update and OTA update boundaries
- **Deliverable:** Installable Android build (APK/AAB), iOS TestFlight build, and release checklist.
- **Phase 5 Gate:** A reviewer can install the mobile app, sign in, use it offline, reconnect, and complete the workflow without assistance.

---

## ☁️ Phase 6: DevOps, Cloud and Reliability (Weeks 30–34)

### Week 30: Production Containers
- [ ] Docker image layers and build context optimization
- [ ] Multi-stage Dockerfiles (builder vs runtime)
- [ ] PHP-FPM & Nginx configuration tuning in containers
- [ ] Non-root container execution and health checks
- [ ] Container security and vulnerability scanning (Trivy)
- **Deliverable:** Smaller, non-root production images with documented build sizes.

### Week 31: Linux, Networking and TLS
- [ ] Linux processes, permissions, signals, and systemd
- [ ] DNS, TCP, HTTP, and TLS/SSL certificate troubleshooting
- [ ] Reverse proxies (Nginx / Caddy / Traefik)
- [ ] SSH security, key management, and log inspection
- [ ] Firewall (UFW / iptables / AWS Security Groups) diagnosis
- **Deliverable:** Write a runbook for diagnosing a failed outbound HTTPS/API connection.

### Week 32: CI/CD Pipelines
- [ ] GitHub Actions pipeline stages and dependency caching
- [ ] Automated parallel linting, type checks, and test suites
- [ ] Container image building and registry publishing (GHCR)
- [ ] Database migration safety in deployment pipelines
- [ ] Staging environments, manual approvals, and rollback triggers
- **Deliverable:** GitHub Actions pipeline for backend, web, and mobile validation.

### Week 33: Cloud and Infrastructure
- [ ] Cloud compute, VPCs, subnets, and security groups
- [ ] Managed PostgreSQL and Redis setup
- [ ] S3 object storage and CloudFront CDN caching
- [ ] Automated database backups and disaster recovery
- [ ] Infrastructure as Code (IaC) with Terraform fundamentals
- **Deliverable:** Architecture diagram and Terraform config for a non-production environment.

### Week 34: Observability and Incident Response
- [ ] Structured JSON logging, correlation IDs, and log aggregation
- [ ] Sentry error tracking, breadcrumbs, and release monitoring
- [ ] Service-Level Indicators (SLIs) and useful alerting
- [ ] Prometheus metrics and Grafana dashboards
- [ ] Incident timeline and postmortem documentation
- **Deliverable:** Dashboard/alerts for latency, error rate, queue depth, and failed jobs; simulate one failure.
- **Phase 6 Gate:** Deploy a release, observe metrics, detect a deliberately injected error, and execute a documented fix/rollback.

---

## 🤖 Phase 7: Search, AI and MCP (Weeks 35–37)

### Week 35: Search Systems
- [ ] PostgreSQL full-text search (`tsvector`, `tsquery`) & trigram indexing (`pg_trgm`)
- [ ] Inverted indexes, term frequency, and BM25 scoring concepts
- [ ] Multi-faceted search filters and aggregations
- [ ] OpenSearch / Elasticsearch trade-offs vs PostgreSQL
- [ ] Search relevance evaluation and test sets
- **Deliverable:** Hybrid form/template search with a relevance test set.

### Week 36: Reliable LLM Integration
- [ ] Structured outputs with strict JSON schema validation
- [ ] Streaming responses via Server-Sent Events (SSE)
- [ ] Prompt engineering, system instructions, and version management
- [ ] Timeouts, retries, fallbacks, and token budgeting
- [ ] Prompt injection defense and sensitive data redaction
- [ ] Objective evaluation test suite (accuracy, latency, cost)
- **Deliverable:** Evaluated form-assistance feature with cost, latency, and quality measurements.

### Week 37: RAG, Agents and MCP
- [ ] Vector embeddings, high-dimensional math, and chunking strategies
- [ ] Vector storage with `pgvector` and similarity search
- [ ] Hybrid retrieval (BM25 + vector search) and cited answers
- [ ] Agent/tool boundaries and human approval points
- [ ] Model Context Protocol (MCP) tools, resources, and transports
- [ ] Audit logging and least-privilege tool execution
- **Deliverable:** Cited knowledge assistant or MCP tool integration with evaluation set and threat model.
- **Phase 7 Gate:** Show measured usefulness against a baseline and prove safe error handling.

---

## 💎 Phase 8: System Design and Career Launch (Weeks 38–40)

### Week 38: System Design Fundamentals
- [ ] Requirements gathering, constraints, and capacity calculations
- [ ] Modular monolith vs microservices trade-offs
- [ ] Stateless services, load balancing, and horizontal scaling
- [ ] Consistency, distributed transactions, and event-driven messaging
- [ ] High availability, failure modes, and recovery strategies
- **Deliverable:** 45-minute architectural design for the AI Application Assistant, including trade-offs.

### Week 39: Portfolio and Professional Proof
- [ ] Professional project README with architecture diagrams
- [ ] Architecture Decision Records (ADRs) and API examples
- [ ] Demo video (3–5 min) and UI screenshots (web & mobile)
- [ ] Measured results and performance benchmarks
- [ ] Repository cleanup (zero secrets, clean git history, 1-command setup)
- **Deliverable:** Public-ready portfolio repository and one concise case-study page.

### Week 40: Applications and Interviews
- [ ] Backend and full-stack technical question mastery
- [ ] React vs Vue comparison and architectural trade-offs
- [ ] 4-Step System Design interview framework execution
- [ ] Behavioral STAR stories from real professional work
- [ ] Bilingual project explanations (German & English)
- [ ] CV, LinkedIn profile update, and salary negotiation strategy
- **Deliverable:** Final CV/LinkedIn, 5 tailored applications, and 2 recorded mock interviews.
- **Final Gate:** Apply when you can demonstrate the deployed system, defend its architecture, show automated tests, and explain 3 difficult engineering challenges you solved.

---

## 📓 Daily Study Log

### Date: 2026-09-06 | Days 1 & 2 (Completed 🎉)

- **Topic Studied:** `PHP 8.3+ Constructor Property Promotion, Match Expressions & Nullsafe Operator`
- **Core Concepts Understood:**
  1. **Constructor Property Promotion:** Eliminates redundant property declarations and `$this->...` boilerplate.
  2. **Match Expression:** Strict, type-safe return expression replacing switch statements.
  3. **Nullsafe Operator (`?->`):** Short-circuits nested null checks into clean 1-liners.
- **Hands-On Code Challenge:**
  - Solved and verified: `exercises/week-01/day1_day2_challenge.php` (All test cases passing ✅).

---

### Date: 2026-09-14 | Day 3 (Completed 🎉)

- **Topic Studied:** `PHP 8.3+ Custom Attributes (#[Attribute]) & Reflection API`
- **Core Concepts Understood:**
  1. **Custom Attribute Definition (`#[Attribute]`):** Using `#[Attribute(Attribute::TARGET_PROPERTY)]` with flags (`Attribute::IS_REPEATABLE`) to create type-safe metadata decorators.
  2. **Reflection API Inspection:** Using `ReflectionClass`, `getProperties()`, and `ReflectionAttribute::newInstance()` to inspect class metadata dynamically without manual registries.
  3. **Declarative Architecture:** Using attributes for zero-boilerplate schema generation and constraint validation for the capstone *AI Application Assistant*.
- **Hands-On Code Challenge:**
  - Solved and verified: `exercises/week-01/day3_attributes_reflection.php` (All 4/4 test cases passing ✅).

---

### Date: 2026-09-15 | Day 4 (Next Active Session)

- **Topic to Study:** `Throwable hierarchy, custom Domain Exceptions & global error handling`
- **Study Goal:**
  - Learn when to use custom domain exceptions vs generic runtime exceptions.
  - Implement domain-level exception types for invalid form submissions in the AI Form Assistant capstone.
- **Deliverable Progress:**
  - Typed form-field value objects and domain exceptions.
- **Daily Reflection & Key Takeaways:**
  - *(To be logged after session)*
