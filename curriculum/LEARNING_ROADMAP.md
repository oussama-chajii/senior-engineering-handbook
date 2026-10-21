# Backend-First Cloud & Product Engineering Roadmap

**Owner:** Oussama Chajii  
**Start:** 14 September 2026  
**Target finish:** 18 June 2027  
**Core schedule:** 2 hours/day, Monday–Friday  
**Core workload:** 10 hours/week × 40 weeks = **400 hours**  
**Optional:** Saturday, 2 hours for catch-up, interview practice, or project polish  
**Sunday:** Rest

---

## Target Profile

> **Backend-First Cloud / Product Engineer** specialising in PHP, Symfony, API Platform and PostgreSQL, with strong AWS, Docker, CI/CD, observability, Nuxt/Vue and reliable AI integration skills.

This positioning is stronger and more credible than presenting yourself as a generalist or senior architect too early. Symfony/backend remains the primary professional strength. AWS and operational ownership increase market reach; Nuxt, mobile and AI provide supporting product breadth.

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

## 2026 Market Alignment

The roadmap is optimized for a tighter German IT market in which demonstrable depth, production ownership and current cloud skills matter more than collecting many shallow technologies.

- Bitkom Research reports about **79,000 unfilled IT roles** in Germany in 2026. The reported demand mix includes IT administration/operations (26%), software development/architecture (17%) and cloud/infrastructure (14%).
- The Bundesagentur für Arbeit reports that hiring has slowed while the required skill level has risen; continuous learning, specialization and production responsibility are therefore central to this plan.
- Current PHP/backend listings commonly combine API design, testing, Docker, CI/CD, cloud, monitoring and often Kubernetes. The roadmap now treats those as one engineering capability rather than separate optional extras.
- React Native remains useful product breadth, but it no longer receives more time than cloud/backend operations.

**Priority order:**
1. PHP/Symfony/API Platform and PostgreSQL depth.
2. Testing, security, distributed systems and operational ownership.
3. AWS, containers, CI/CD, infrastructure as code and observability.
4. TYPO3 evidence from real professional work.
5. TypeScript/Nuxt product capability.
6. React Native as supporting breadth.
7. Reliable AI integration as a differentiator, not a substitute for engineering fundamentals.

**Evidence reviewed on 24 September 2026:**
- https://bitkom-research.de/studien/der-arbeitsmarkt-fuer-it-fachkraefte-2026
- https://www.arbeitsagentur.de/presse/2026-24-arbeitsmarkt-in-der-informations-und-kommunikationstechnik-ikt-im-spannungsfeld-konjunkturelle-schwaeche-trifft-auf-strukturellen-wandel
- https://jobs.heise.de/it/jobs/backend-engineer

## Study Method — Reading-First with Practical Reinforcement

You currently prefer reading-first lessons. A topic advances only after you explicitly say **“I’m finished.”** Tests, exercises and deliverables remain available as optional proof, not mandatory gates.

### Unified weekly allocation while the courses are active

| Day | Duration | Focus |
|---|---:|---|
| Monday | 2 hours | Core engineering roadmap |
| Tuesday | 90 + 30 minutes | Core roadmap + Laravel |
| Wednesday | 2 hours | AWS course and safe hands-on lab |
| Thursday | 90 + 30 minutes | Core roadmap + Laravel |
| Friday | 2 hours | Core roadmap and AI Application Assistant |
| Saturday | 90 + 30 minutes | WordPress + Laravel |
| Sunday | 1 hour | AWS review, questions, or a small lab |
| **Weekly total** | **13 hours** | **Core 7h; AWS 3h; Laravel 1.5h; WordPress 1.5h** |

If work becomes unusually busy, preserve the **10-hour minimum of 7h core + 3h AWS** and pause Laravel/WordPress temporarily. During AWS labs, keep a budget alarm active and delete chargeable resources after use.

### Normal daily reading flow

1. Recall the previous idea for 5–10 minutes.
2. Read the mental model and production use cases.
3. Study commented PHP/Symfony examples.
4. Connect the topic to the AI Application Assistant or a real TYPO3 problem.
5. Ask questions until the concept is clear.
6. Say **“I’m finished”** when you want the next topic.

### Optional proof when you want practice

- Implement one small example without copying.
- Verify one success path and one failure path.
- Write one short trade-off note or ADR.
- Record the result in the progress tracker.

## Parallel AWS Solutions Architect Associate Track

**Course:** [Ultimate AWS Certified Solutions Architect Associate 2026 (SAA-C03)](https://www.udemy.com/course/aws-certified-solutions-architect-associate-saa-c03/) by Stéphane Maarek.  
**Course size reviewed:** 33 sections, 397 lectures and approximately 27 hours of video.  
**Study allocation:** 3 hours/week AWS + 7 hours/week core roadmap while the course is active.  
**Purpose:** use the certification course to strengthen the backend/cloud profile and the AI Application Assistant—not to replace PHP, Symfony, testing or system-design depth.

### Course-to-roadmap integration

| Stage | Udemy course focus | Related core weeks | AI Application Assistant connection |
|---:|---|---|---|
| 1 | Introduction, Regions, Availability Zones, account and budgets | 22, 25 | Select a region, enable MFA and create cost alarms before labs |
| 2 | IAM, AWS CLI, EC2 fundamentals and purchasing models | 22, 25, 27 | Use roles instead of embedded keys; compare On-Demand, Savings Plans and Spot |
| 3 | EC2 architecture, ENIs, placement, EBS, EFS and AMIs | 23, 27, 28 | Separate replaceable compute from durable data and define storage choices |
| 4 | ELB, Auto Scaling and Route 53 | 26, 27, 31 | Run a stateless Symfony API behind an ALB with health checks and DNS |
| 5 | RDS, Aurora and ElastiCache | 8, 12, 28 | Map Doctrine/PostgreSQL availability, connection limits and Redis caching |
| 6 | S3, CloudFront and storage lifecycle | 14, 20, 28 | Private document uploads, presigned URLs, CDN delivery and retention |
| 7 | VPC and advanced networking | 22, 26 | Public ALB, private workloads/database, routes, NAT and VPC endpoints |
| 8 | SQS, SNS, EventBridge, Kinesis and Amazon MQ | 11, 13, 29 | Connect Symfony Messenger to durable queues, retries and dead-letter handling |
| 9 | Lambda, API Gateway, DynamoDB and Step Functions | 9, 11, 27, 29 | Compare serverless functions with the Symfony container; use only where justified |
| 10 | ECR, ECS/Fargate, EKS and App Runner | 23, 24, 27, 30 | Build, publish and deploy the Symfony container; prefer ECS before EKS |
| 11 | KMS, Secrets Manager, SSM, Cognito, WAF and Shield | 7, 10, 14, 25, 26 | Protect secrets, encrypt data, secure authentication and defend the public edge |
| 12 | CloudWatch, CloudTrail, Config and operations | 14, 24, 31 | Central logs, metrics, alarms, audit history and actionable runbooks |
| 13 | High availability, migrations, backups and disaster recovery | 8, 14, 28, 29, 31 | Define RTO/RPO, verify restore procedures and design controlled failover |
| 14 | Well-Architected, cost optimization, scenarios and practice exams | 30, 31, 38–40 | Architecture review, ADRs, cost estimate and interview/exam scenario practice |

The official SAA-C03 weighting is **secure architectures 30%**, **resilient architectures 26%**, **high-performing architectures 24%** and **cost-optimized architectures 20%**. Prioritize design decisions and trade-offs instead of memorizing service names.

Official exam guide: https://docs.aws.amazon.com/pdfs/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.pdf

### AWS depth priorities for a backend engineer

**Master and implement:** IAM roles and least privilege, EC2 fundamentals, VPC/security groups, ALB/Auto Scaling, S3, RDS PostgreSQL, ElastiCache, SQS, ECS/Fargate, CloudWatch, KMS, Secrets Manager, backups and cost controls.

**Understand and implement once:** Lambda, API Gateway, DynamoDB, SNS, EventBridge, CloudFront, Cognito, WAF, Route 53 routing policies and RDS Proxy.

**Exam-level recognition is initially enough:** specialized analytics and machine-learning services, Neptune, QLDB, Keyspaces, Timestream, complex hybrid networking and deep EKS administration.

### Connections across the complete 40-week core

| Core roadmap range | AWS connection |
|---|---|
| Weeks 1–6 — PHP engineering | Runtime behavior informs EC2/container sizing; ports and adapters isolate AWS SDKs from the domain |
| Weeks 7–10 — Symfony, data and API security | Secrets Manager/SSM, RDS, API Gateway, Cognito, WAF and IAM boundaries |
| Weeks 11–14 — Messaging, caching, tests and readiness | SQS/SNS/EventBridge, ElastiCache, LocalStack/test doubles, health checks and backups |
| Weeks 15–17 — TYPO3 professional depth | S3/CloudFront media delivery, ALB/WAF, external API connectivity and operational runbooks |
| Weeks 18–21 — Nuxt | S3/CloudFront hosting, Cognito trade-offs, API protection and browser caching |
| Weeks 22–31 — Cloud delivery | Direct implementation of networking, compute, storage, IaC, security, reliability and observability |
| Weeks 32–34 — React Native | Cognito/OIDC, presigned S3 uploads, retryable APIs and offline synchronization |
| Weeks 35–37 — Search and AI | SQS/Lambda orchestration, secure provider secrets, token-cost alarms and scalable storage |
| Weeks 38–40 — System design and career | Well-Architected review, cost model, DR design and architecture interview scenarios |

### Progression rule

The AWS track advances independently from the core topic. Continue the current AWS stage until you explicitly say **“I’m finished.”** Hands-on evidence is recommended but optional in reading-first mode. Before booking the certification exam, complete the course and achieve consistent passing results in timed practice exams.

## Parallel Laravel and WordPress Tracks

These courses provide secondary breadth. They support the backend/cloud profile but do not replace the canonical core roadmap.

### Laravel & PHP Mastery

**Course:** [Laravel & PHP Mastery: Build 5 Real-World Projects](https://www.udemy.com/course/laravel-php-masterclass/) by Piotr Jura.  
**Course size reviewed:** approximately 30 hours of video.  
**Recorded progress on 21 October 2026:** 13%; continue **Project 1 — Task List**.  
**Study allocation:** 1.5 hours/week while AWS remains active.

**Required order:**

1. Setup.
2. Project 1 — Task List.
3. Project 2 — Book Reviews.
4. Project 3 — Events Management REST API.
5. Project 4 — Livewire Poll.
6. Project 5 — Job Board.
7. Appendix A only for genuine PHP knowledge gaps.

Compare Laravel with the primary Symfony stack: Eloquent ↔ Doctrine, middleware ↔ event subscribers/firewalls, Form Requests ↔ input DTOs and Validator, policies ↔ Voters, queue jobs ↔ Messenger handlers, Artisan ↔ Symfony Console.

### Become a WordPress Developer

**Course:** [Become a WordPress Developer: Unlocking Power With Code](https://www.udemy.com/course/become-a-wordpress-developer-php-javascript/) by Brad Schiff.  
**Course size reviewed:** approximately 46 hours of video.  
**Recorded progress on 21 October 2026:** 3%; continue the early PHP/theme sections.  
**Study allocation:** 1.5 hours/week while AWS remains active.

**Required order:**

1. WordPress-specific PHP and theme development.
2. Pages, posts, and custom post types.
3. Cleaner code and reduced duplication.
4. JavaScript, live search, and the REST API.
5. Roles, permissions, and user-generated content.
6. Deployment and plugin development.
7. Gutenberg/React blocks and custom database tables.
8. Block themes and the Interactivity API.

Compare WordPress with professional TYPO3 work: actions/filters ↔ PSR-14 events, theme ↔ site package, custom post type ↔ custom record/content type, capability ↔ permissions, plugin ↔ extension, Gutenberg block ↔ Content Block.

## Unified 52-Week Integration

| Period | Core roadmap | AWS | Laravel | WordPress |
|---|---|---|---|---|
| Weeks 1–8 | Testing, quality, SOLID, patterns | EC2 through RDS | Task List | PHP, themes, post types |
| Weeks 9–16 | DDD, architecture, Symfony, Doctrine | S3, messaging, containers | Book Reviews + REST API | JavaScript + REST API |
| Weeks 17–24 | API security, Messenger, caching | Serverless, security, VPC | REST API + Livewire | Roles + user content |
| Weeks 25–32 | TYPO3, TypeScript, Nuxt | DR + exam preparation | Job Board | Deployment + plugins |
| Weeks 33–40 | Docker, CI/CD, AWS deployment | Practice exams | Finish projects | Gutenberg + React blocks |
| Weeks 41–52 | AI, MCP, system design, portfolio | Certification review | Framework comparison | Advanced plugins + final project |

### Reallocation rules

- After AWS completion, move its 3h/week to AWS deployment evidence (1.5h), WordPress (1h), and Laravel (0.5h).
- After Laravel completion, move its allocation to the AI Application Assistant.
- After WordPress completion, use its allocation for portfolio evidence and capstone delivery.

## Time Distribution

| Phase | Weeks | Hours | Main outcome |
|---|---:|---:|:---|
| **1. PHP engineering foundation** | 1–6 | 60 | Tested, maintainable domain code |
| **2. Symfony, APIs and data** | 7–14 | 80 | Production-style backend service |
| **3. TYPO3 professional depth** | 15–17 | 30 | Stronger evidence from current work |
| **4. TypeScript, Vue and Nuxt** | 18–21 | 40 | Reliable web administration client |
| **5. Cloud, AWS, DevOps and reliability** | 22–31 | 100 | Deployable and observable cloud workload |
| **6. React Native product breadth** | 32–34 | 30 | Focused cross-platform mobile client |
| **7. Search, AI and MCP** | 35–37 | 30 | Measured, secure AI functionality |
| **8. System design and career launch** | 38–40 | 30 | Interview-ready portfolio and profile |
| **Total** | **40** | **400** | **Backend-first cloud/product engineer profile** |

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

## Week 18 — Advanced TypeScript and API Contracts

- Strict mode, narrowing and type predicates
- Generics, constraints and discriminated unions
- Utility and mapped types
- Generated OpenAPI types and a type-safe API client
- Runtime validation when static TypeScript types are not enough

**Optional proof:** generated Symfony API client with no untyped response objects.

## Week 19 — Vue 3 Component Architecture

- Reactivity and lifecycle behavior
- Composables and component boundaries
- Slots and controlled component patterns
- Local, shared and server-state separation
- Dynamic form renderer architecture

**Optional proof:** reusable dynamic form-rendering system for multiple field types.

## Week 20 — Nuxt Architecture, Security and Performance

- SSR, SSG and client-rendering decisions
- `useFetch`, `useAsyncData`, route middleware and layouts
- Secure cookies, authentication and runtime configuration
- Error boundaries, SEO and Core Web Vitals
- Safe rendering and XSS prevention

**Optional proof:** authenticated dashboard with correct SSR, security and error handling.

## Week 21 — Nuxt Testing, Accessibility and Delivery

- Vitest unit tests and Vue component tests
- Playwright end-to-end flows
- API mocking and failure-path testing
- WCAG, keyboard and screen-reader behavior
- Bundle analysis and delivery checks

**Optional proof:** test login, form completion, validation, API failure and logout end to end.

**Phase gate:** The web client is type-safe, accessible, tested and deployable.

---

# Phase 5 — Cloud, AWS, DevOps and Reliability

## Week 22 — Linux, Networking and TLS

- Processes, permissions, signals and systemd concepts
- DNS, TCP, HTTP and TLS troubleshooting
- Reverse proxies, SSH safety and log inspection
- Firewalls, ports and outbound connectivity diagnosis

**Course connection:** prerequisite knowledge for EC2, security groups, load balancers, Route 53 and VPC troubleshooting.  
**Optional proof:** runbook for diagnosing a failed outbound HTTPS/API connection.

## Week 23 — Production Containers

- Docker image layers and build context
- Multi-stage PHP-FPM/Nginx images
- Non-root execution, health checks and read-only filesystems
- Image, dependency and secret scanning
- Resource limits and graceful shutdown

**Course connection:** prepares the same application image for ECR, ECS/Fargate, App Runner or EKS.  
**Optional proof:** smaller, non-root production image with documented size and security decisions.

## Week 24 — CI/CD and Software Supply Chain

- GitHub Actions stages, caching and artifacts
- PHPUnit, PHPStan, coding standards and frontend checks
- Container build, ECR publishing and image provenance
- Database migration safety and deployment approvals
- OIDC-based AWS access instead of permanent CI access keys
- Dependency auditing, SBOM and rollback strategy

**Course connection:** connects AWS CLI, IAM roles and container registries to safe delivery.  
**Optional proof:** CI/CD pipeline for backend and web with a safe staging deployment.

## Week 25 — AWS Identity, Accounts and Cost Safety

- Root MFA and account recovery controls
- IAM users, groups, roles, policies and permission boundaries
- AWS CLI/SDK credential chain and temporary credentials
- Identity Center and multi-account concepts
- Budgets, Cost Explorer, tagging and anomaly alerts
- KMS, Secrets Manager and Systems Manager Parameter Store

**Course connection:** IAM & AWS CLI plus AWS security and cost-management sections.  
**Capstone checkpoint:** deployment/runtime roles, encrypted secrets and budget alarms.

## Week 26 — AWS Networking and Traffic

- VPCs, public/private subnets and route tables
- Internet Gateway, NAT, VPC endpoints and peering
- Security groups versus network ACLs
- Route 53 records, routing policies and health checks
- ACM, CloudFront, Application Load Balancer and TLS
- Multi-AZ traffic and private database access

**Course connection:** Route 53, VPC, CloudFront and ELB sections.  
**Capstone checkpoint:** architecture diagram for a public ALB with private Symfony tasks and RDS.

## Week 27 — AWS Compute and Container Orchestration

- EC2 types, roles, user data, AMIs and purchasing models
- Auto Scaling Groups and load-balancer health checks
- ECR and ECS/Fargate deployment
- Lambda, API Gateway and serverless trade-offs
- EKS/Kubernetes concepts: Pods, Deployments, Services, Ingress and probes
- Choosing EC2, Fargate, Lambda, App Runner or EKS from workload requirements

**Course connection:** EC2 fundamentals/SAA level, ELB/ASG, serverless and container sections.  
**Capstone checkpoint:** deploy the Symfony container to ECS/Fargate and document why EKS is not yet justified.

## Week 28 — AWS Data and Storage

- EBS, EFS and ephemeral instance-store trade-offs
- S3 security, versioning, lifecycle, replication and presigned URLs
- RDS PostgreSQL, Multi-AZ, read replicas and RDS Proxy
- Aurora, DynamoDB and specialized-database trade-offs
- ElastiCache Redis and connection management
- Backup, restore and data-retention planning

**Course connection:** EC2 storage, S3, RDS/Aurora/ElastiCache and database overview sections.  
**Capstone checkpoint:** secure document-upload design plus RDS/Redis architecture decision.

## Week 29 — Resilience and Event-Driven AWS

- SQS, SNS, EventBridge, Kinesis and Amazon MQ use cases
- Idempotency, visibility timeout, retries, dead-letter queues and back-pressure
- High availability, fault tolerance and disaster recovery
- RTO, RPO, backup verification and failure drills
- Step Functions for orchestration when a simple handler chain is insufficient
- AWS Well-Architected reliability principles

**Course connection:** integration/messaging, serverless architectures and disaster-recovery sections.  
**Capstone checkpoint:** Symfony Messenger over SQS with a recoverable failure scenario.

## Week 30 — Infrastructure as Code

- Terraform providers, state and modules
- Environment separation and remote state
- Secrets and sensitive outputs
- Plan/review/apply workflow in CI
- Drift, imports and safe destruction
- CloudFormation concepts so AWS-native templates can be read and compared

**Course connection:** CloudFormation and architecture-automation concepts, implemented primarily with Terraform.  
**Optional proof:** Terraform for a small non-production AWS environment.

## Week 31 — Observability, SLOs and Incident Response

- CloudWatch logs, metrics, dashboards and alarms
- CloudTrail, Config and audit evidence
- Sentry and OpenTelemetry application telemetry
- SLIs, SLOs, actionable alerts and queue-depth monitoring
- Cost observability, capacity decisions and Well-Architected review
- Incident timelines, postmortems, rollback and restore drills

**Course connection:** monitoring, audit, Well-Architected and cost-optimization sections.  
**Capstone checkpoint:** monitored staging workload, one injected fault, a documented recovery and monthly cost estimate.

**Phase gate:** Deploy, observe, secure and recover the capstone on AWS; explain the security, resilience, performance and cost trade-offs.

---

# Phase 6 — React Native Product Breadth

## Week 32 — React and React Native Foundations

- React mental model for a Vue developer
- JSX, props, state, effects and custom hooks
- Expo workflow, core components and mobile layout
- Expo Router and protected navigation

**Optional proof:** rebuild one capstone form screen in Expo.

## Week 33 — API Integration and Offline Workflow

- TanStack Query and React Hook Form
- Secure token storage and authentication lifecycle
- Cached data, offline drafts and connectivity awareness
- Idempotent synchronization and conflict handling
- Camera and file attachments

**Optional proof:** create a draft offline and synchronize it safely after reconnecting.

## Week 34 — Mobile Testing and Release

- React Native Testing Library
- Maestro end-to-end flows
- Performance, list and image considerations
- EAS Build, signing, secrets and release channels
- Permission denial and network-failure testing

**Optional proof:** installable build and release checklist.

**Phase gate:** Mobile proves product breadth, while backend and cloud remain the primary professional identity.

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

## Cloud, DevOps and Architecture

- AWS SAA course: https://www.udemy.com/course/aws-certified-solutions-architect-associate-saa-c03/
- AWS SAA-C03 exam guide: https://docs.aws.amazon.com/pdfs/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.pdf
- AWS Well-Architected Framework: https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html
- Docker Get Started: https://docs.docker.com/get-started/
- Kubernetes Basics: https://kubernetes.io/docs/tutorials/kubernetes-basics/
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
| **End of Week 24** | Production container and CI/CD pipeline |
| **End of Week 28** | AWS networking, compute, RDS/Redis and storage decisions |
| **End of Week 32** | Observable AWS deployment plus React Native foundation |
| **End of Week 36** | Mobile workflow and evaluated AI feature |
| **End of Week 40** | Portfolio, AWS progress/certification, CV and targeted applications |

# Honest CV Positioning After Completion

Use a headline similar to:

> **Backend-First Cloud Engineer | PHP, Symfony, API Platform, PostgreSQL & AWS | Docker, CI/CD, Observability and AI Integration**

Do not claim senior mobile experience from a course. Claim exactly what you can prove:

- Professional PHP/TYPO3/Symfony and Nuxt experience
- Production-style Symfony/API Platform and PostgreSQL engineering
- AWS architecture knowledge backed by labs and, when ready, SAA certification
- Docker, CI/CD, Terraform, security and observability evidence
- Type-safe Nuxt delivery and focused React Native product breadth
- Automated backend, web, API and selected mobile tests
- Measured AI/LLM integration with evaluation and safeguards

---

# Current Action

- **Core:** continue **Test doubles, fakes, and mocks in practice** in reading-first mode.
- **AWS:** Section 6, lectures 47–48 complete; next lecture 49, **EC2 Placement Groups**.
- **Laravel:** 13%; continue **Project 1 — Task List**.
- **WordPress:** 3%; continue the early **PHP/theme** sections.

Advance the core topic only when Oussama explicitly says **“I’m finished.”** Course progress follows the actual Udemy position.


