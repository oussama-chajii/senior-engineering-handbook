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

### Weekly allocation while the AWS course is active

| Day | Core roadmap | AWS SAA course |
|---|---:|---:|
| Monday–Thursday | 90 minutes/day | 30 minutes/day |
| Friday | 60 minutes | 60 minutes |
| **Weekly total** | **7 hours** | **3 hours** |

Use the AWS time for the Udemy lecture, your own short notes and one safe hands-on action. Always set an AWS Budget first and delete chargeable lab resources after use.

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

The course currently contains roughly 27 hours of video. The companion track adds labs, architecture notes and practice exams, so plan about **14 stages / 42 hours** at 3 hours per week.

| Stage | Course focus | Engineering connection |
|---:|---|---|
| 1 | Account, Regions/AZs, Budgets, IAM and CLI | Secure root account, MFA, least privilege and cost alarms |
| 2 | EC2 fundamentals and purchasing models | Instances, security groups, roles, On-Demand, Reserved, Savings Plans and Spot |
| 3 | EBS, EFS, AMIs, ELB and Auto Scaling | Durable storage, health checks and horizontal scaling |
| 4 | RDS, Aurora, ElastiCache and Route 53 | PostgreSQL availability, Redis caching and DNS routing |
| 5 | S3, CloudFront and data lifecycle | File uploads, private objects, CDN and retention |
| 6 | VPC networking | Public/private subnets, routes, NAT, endpoints and security boundaries |
| 7 | SQS, SNS, EventBridge and Kinesis concepts | Map AWS messaging to Symfony Messenger and event-driven design |
| 8 | Lambda, API Gateway, DynamoDB and Cognito | Compare serverless with the Symfony container workload |
| 9 | ECR, ECS/Fargate and EKS/Kubernetes concepts | Choose an appropriate container runtime |
| 10 | KMS, Secrets Manager, SSM, WAF and Shield | Secrets, encryption and edge protection |
| 11 | High availability, backups and disaster recovery | Define RTO/RPO and recovery strategies |
| 12 | Well-Architected Framework and cost optimization | Review security, reliability, performance, operations and cost |
| 13 | Architecture scenarios and weak-area review | Explain why one AWS design is better than alternatives |
| 14 | Timed practice exams and exam readiness | Target consistent passing scores before booking the exam |

The official SAA-C03 weighting is: secure architectures 30%, resilient architectures 26%, high-performing architectures 24% and cost-optimized architectures 20%. Use these percentages to prioritize revision.

Official exam guide: https://docs.aws.amazon.com/pdfs/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.pdf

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

**Optional proof:** runbook for diagnosing a failed outbound HTTPS/API connection.

## Week 23 — Production Containers

- Docker image layers and build context
- Multi-stage PHP-FPM/Nginx images
- Non-root execution, health checks and read-only filesystems
- Image, dependency and secret scanning
- Resource limits and graceful shutdown

**Optional proof:** smaller, non-root production image with documented size and security decisions.

## Week 24 — CI/CD and Software Supply Chain

- GitHub Actions stages, caching and artifacts
- PHPUnit, PHPStan, coding standards and frontend checks
- Container build, registry and provenance
- Database migration safety and deployment approvals
- Dependency auditing, SBOM and rollback strategy

**Optional proof:** CI/CD pipeline for backend and web with a safe staging deployment.

## Week 25 — AWS Identity, Accounts and Cost Safety

- IAM users, roles, policies and permission boundaries
- MFA, Identity Center and least privilege
- AWS Organizations and multi-account concepts
- Budgets, Cost Explorer and tagging
- Secrets Manager and Systems Manager Parameter Store

**Optional proof:** least-privilege deployment role plus budget alarms.

## Week 26 — AWS Networking and Traffic

- VPCs, public/private subnets and route tables
- Internet Gateway, NAT, VPC endpoints and peering
- Security groups versus network ACLs
- Route 53, ACM and Application Load Balancer
- Multi-AZ traffic and health checks

**Optional proof:** architecture diagram for a private Symfony/RDS deployment.

## Week 27 — AWS Compute and Container Orchestration

- EC2, Auto Scaling and purchasing models
- ECR and ECS/Fargate deployment
- Lambda and serverless trade-offs
- Kubernetes/EKS fundamentals: Pods, Deployments, Services, Ingress, ConfigMaps, Secrets and probes
- Choosing EC2, Fargate, Lambda or EKS from workload requirements

**Optional proof:** deploy the Symfony container to ECS/Fargate and document why EKS is or is not justified.

## Week 28 — AWS Data and Storage

- S3 security, lifecycle, versioning and presigned URLs
- RDS PostgreSQL, Multi-AZ and read replicas
- Aurora and DynamoDB trade-offs
- ElastiCache Redis and connection management
- Backup, restore and data-retention planning

**Optional proof:** secure file-upload design plus RDS/Redis architecture decision.

## Week 29 — Resilience and Event-Driven AWS

- SQS, SNS and EventBridge
- Idempotency, retries, dead-letter queues and back-pressure
- High availability, fault tolerance and disaster recovery
- RTO, RPO, backup verification and failure drills
- AWS Well-Architected Framework

**Optional proof:** map Symfony Messenger to SQS and document a recoverable failure scenario.

## Week 30 — Infrastructure as Code

- Terraform providers, state and modules
- Environment separation and remote state
- Secrets and sensitive outputs
- Plan/review/apply workflow in CI
- Drift, imports and safe destruction

**Optional proof:** Terraform for a small non-production AWS environment.

## Week 31 — Observability, SLOs and Incident Response

- Structured logs, metrics and traces
- CloudWatch, Sentry and OpenTelemetry
- SLIs, SLOs, actionable alerts and queue-depth monitoring
- Cost observability and capacity decisions
- Incident timelines, postmortems and rollback drills

**Optional proof:** monitored staging workload, one injected fault and a documented recovery.

**Phase gate:** Deploy, observe, secure and recover the capstone on AWS; explain the cost and architecture trade-offs.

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

Continue with **Week 2: PHPUnit unit and integration testing** in reading-first mode.

In parallel, continue the AWS SAA course at your actual Udemy position. Your recent Spot Fleet study belongs to **AWS Stage 2: EC2 fundamentals and purchasing models**.

Do not advance either track merely because a lesson was delivered. Advance when you explicitly say **“I’m finished.”**



Continue with **Week 1: Custom Attributes and Reflection**. Do not restart the PHP topics already completed. At the end of the week, implement a small attribute-driven example, tests and a short explanation in your own words.
