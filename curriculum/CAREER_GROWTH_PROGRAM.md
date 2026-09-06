# Career Growth Program — Detailed Edition

## Symfony Specialist + React + DevOps/Cloud

**Starting point:** PHP, Symfony (daily driver at work), TYPO3, Vue.js, Nuxt.js, TypeScript, Docker (basics), PostgreSQL, Git
**Target profile:** A Symfony-specialized backend developer who also builds modern React frontends and can deploy/manage the whole system on AWS — deliberately not a Laravel generalist, since Symfony depth is your higher-value, less-crowded lane.
**Duration:** ~22 weeks core program (+ optional 4 weeks) — roughly 5.5 months, 6-8 hrs/week
**Philosophy:** Go deep on Symfony instead of splitting focus with Laravel. Add React for job market reach. Add cloud/DevOps for salary ceiling. Every phase ends with a real, working artifact — not just "finished a course."

---

## Progress Tracker

| # | Phase | Weeks | Milestone | Done? |
| --- | --- | --- | --- | --- |
| 1 | Symfony Specialization & Testing | 1–2 | Tested, documented API using API Platform + Doctrine + Security | ☐ |
| 2 | React + Next.js | 3–6 | Deployed React/Next.js app | ☐ |
| 3 | Docker for Real | 7–8 | Production-ready containerized app | ☐ |
| 4 | AWS Cloud Fundamentals | 9–12 | App live on AWS + Cloud Practitioner cert | ☐ |
| 5 | CI/CD Pipelines | 13–14 | Auto test → build → deploy pipeline | ☐ |
| 6 | Infrastructure as Code + Kubernetes | 15–18 | Terraform-managed infra + K8s fluency | ☐ |
| 7 | Capstone Project | 19–22 | Full portfolio project, documented on GitHub | ☐ |
| 8 (optional) | Node.js/TypeScript Backend | 23–26 | Small TS API built and deployed | ☐ |

---

## Phase 1 — Symfony Specialization & Testing (Weeks 1–2)

**Goal:** Go deep on the framework you already use daily, targeting the specific skills that show up repeatedly in German Symfony job listings — turning "can build a feature" into "can be trusted with production architecture."

### Week 1

- **Day 1–2:** **API Platform** — Symfony's dedicated API framework, very commonly named in Symfony job listings. Install it on a small project, expose one entity as a full REST/JSON:API resource, understand what it auto-generates vs what you'd hand-write with plain Symfony controllers.
  - Resource: API Platform's official documentation (docs are thorough and example-driven).
- **Day 3:** **Doctrine ORM deep dive** — go beyond basic entities: relationships (OneToMany, ManyToMany with join tables), query optimization (avoiding N+1 queries with `JOIN`/`fetch: EAGER` where appropriate), and writing custom DQL for a non-trivial query.
  - Resource: Doctrine ORM official documentation, "Doctrine Query Optimization" community guides.
- **Day 4–5:** Add PHPUnit integration tests to a real project (not just unit tests — test actual HTTP request/response cycles). Learn test doubles/mocking basics.
  - Resource: Symfony Testing documentation.
- **Weekend (3–4 hrs):** Install PHPStan (or Psalm) on one project, fix issues up to level 3.

### Week 2

- **Day 1–2:** **Symfony Security component** — authentication providers, authorization with Voters (not just role checks), understanding guards vs the newer authenticator system. This is a frequent interview topic for mid-level Symfony roles.
  - Resource: Symfony Security documentation.
- **Day 3:** **Messenger component** — async message handling, basic queue setup (Redis or RabbitMQ as the transport). Even a toy example (e.g., sending a "welcome email" async instead of inline) demonstrates real understanding.
  - Resource: Symfony Messenger documentation.
- **Day 4:** Push PHPStan to level 5+ on your project, fix all remaining issues.
- **Day 5:** Write 3–4 more integration tests covering edge cases (validation errors, auth failures, empty states) — now including a test for your async Messenger handler.
- **Weekend:** Finalize the milestone. Optionally: register for the official Symfony certification exam (symfony.com/certification) — a concrete, resume-worthy credential that most Symfony developers don't bother getting, which makes it a differentiator.

**✅ Milestone check:** One project with a documented API Platform resource, solid Doctrine relationships/queries, Security voters, one async Messenger handler, integration tests, and a clean PHPStan level 5+ pass.

---

## Phase 2 — React.js + Next.js (Weeks 3–6)

**Goal:** Add the framework with the widest hiring pool. Your Vue component-thinking transfers directly — expect this to feel faster than learning React from zero.

### Week 3 — React Core

- **Day 1–2:** JSX syntax, functional components, props. Build 3–4 tiny standalone components (a button, a card, a list).
- **Day 3–4:** State with `useState`. Build a small interactive component (counter, toggle, simple form) from scratch.
- **Day 5:** `useEffect` — data fetching, side effects, cleanup functions.
  - Resource: react.dev official docs (the rewritten, hooks-first version — genuinely excellent and free).
- **Weekend:** Build a small "fetch and display" app (e.g., pull data from a free public API and render a list).

### Week 4 — Hooks Deep Dive + Forms

- **Day 1–2:** `useContext` for state sharing, custom hooks (extract reusable logic).
- **Day 3–4:** Controlled forms in React — inputs, validation, submit handling (this differs meaningfully from Vue's `v-model`, worth real practice time).
- **Day 5:** `useReducer` for more complex state logic.
- **Weekend:** Build a small CRUD interface (create/edit/delete items) using local state only, no backend yet.

### Week 5 — Next.js

- **Day 1–2:** File-based routing, layouts, navigation.
- **Day 3–4:** Server-side rendering vs static generation vs client rendering — understand when to use which.
- **Day 5:** API routes in Next.js (build a couple of simple backend endpoints directly in Next).
  - Resource: Next.js official "Learn" course (free, interactive, well-structured).
- **Weekend:** Convert your Week 4 CRUD app into a Next.js app with real routing.

### Week 6 — TypeScript + Real API + Deploy

- **Day 1–2:** Type props, hooks, and API response shapes in TypeScript (mostly syntax adjustment from your Nuxt/TS experience).
- **Day 3–4:** Connect your Next.js app to a real backend — ideally your own Symfony/API Platform API from Phase 1.
- **Day 5:** Polish UI, handle loading/error states properly.
- **Weekend:** Deploy to Vercel (free tier, fastest way to get a live React/Next.js app).

**✅ Milestone check:** A small React/Next.js app, written in TypeScript, consuming a real API, deployed and reachable via a public URL.

---

## Phase 3 — Docker for Real (Weeks 7–8)

**Goal:** Move beyond `docker-compose` for local dev into genuinely production-ready containers — the foundation for everything after this.

### Week 7

- **Day 1–2:** Docker fundamentals refresh — images vs containers, layers, the build cache.
- **Day 3–4:** Write a multi-stage Dockerfile for one of your Symfony projects (build stage installs Composer dependencies, runtime stage is minimal).
- **Day 5:** Learn Docker networking — bridge networks, how containers talk to each other.
  - Resource: Docker's official "Get Started" and "Build" guides (free, thorough).
- **Weekend:** Get your multi-stage Dockerfile building successfully and measure the image size difference vs a naive single-stage build.

### Week 8

- **Day 1–2:** Volumes — persistent data for your Postgres container, bind mounts vs named volumes.
- **Day 3–4:** Build a full `docker-compose.yml` for a multi-container setup: Symfony app + Nginx + Postgres (or your Node app if you've started Phase 8 early).
- **Day 5:** Environment variable management — `.env` files, secrets handling basics (don't bake secrets into images).
- **Weekend:** Get the full stack running with one `docker-compose up` command, verify the app works end-to-end.

**✅ Milestone check:** A Dockerized app with an optimized production image, running via docker-compose with your database included, no manual setup steps needed.

---

## Phase 4 — AWS Cloud Fundamentals (Weeks 9–12)

**Goal:** The single biggest salary lever in current market data. Go deep on one provider rather than shallow on three.

### Week 9 — Account Setup + IAM + Compute

- **Day 1:** Create an AWS account (free tier), set up billing alerts immediately (important — avoid surprise charges).
- **Day 2–3:** IAM basics — users, roles, policies, the principle of least privilege.
- **Day 4–5:** EC2 fundamentals — launch an instance, SSH in, understand security groups.
  - Resource: AWS Skill Builder (free official training platform).
- **Weekend:** Manually deploy a simple "hello world" app to an EC2 instance.

### Week 10 — Storage + Database + Networking

- **Day 1–2:** S3 — buckets, permissions, static file hosting basics.
- **Day 3–4:** RDS — set up a managed Postgres instance, understand backups/snapshots basics.
- **Day 5:** VPC basics — subnets, route tables, why networking matters for security.
- **Weekend:** Migrate your app's database connection from local Postgres to your new RDS instance.

### Week 11 — Real Deployment

- **Day 1–3:** Deploy your Phase 3 Dockerized app to AWS — either EC2 with Docker installed, or ECS if you want to go further (ECS is more "correct" but has a steeper learning curve; EC2 is fine for now).
- **Day 4–5:** Point your app at RDS instead of a local database. Test the full flow end-to-end.
- **Weekend:** Debug/polish — this is where real-world AWS quirks show up (security groups, connection strings, etc.). Budget extra time here.

### Week 12 — Certification

- **Day 1–4:** AWS Cloud Practitioner exam prep — review AWS Skill Builder's "Cloud Practitioner Essentials" course material, take practice questions.
- **Day 5:** Book and take the exam (~€90–100 fee).
- **Weekend:** Rest, or start reading ahead into CI/CD concepts if you're ahead of schedule.

**✅ Milestone check:** Your app running live on AWS, reachable via a public URL, using RDS. Bonus: passed AWS Cloud Practitioner.

---

## Phase 5 — CI/CD Pipelines (Weeks 13–14)

**Goal:** Own the full deploy pipeline — a skill companies specifically pay more for.

### Week 13 — Test Automation

- **Day 1–2:** Set up GitHub Actions on your repo. Write a workflow that runs PHPUnit tests on every push.
- **Day 3–4:** Add PHPStan/static analysis to the same pipeline. Make the pipeline fail the build if either fails.
- **Day 5:** Add a workflow status badge to your README (small thing, looks professional).
  - Resource: GitHub Actions official documentation, GitHub's own "Learn GitHub Actions" guide.
- **Weekend:** Break something on purpose, push it, confirm the pipeline catches it.

### Week 14 — Build & Deploy Automation

- **Day 1–2:** Extend the pipeline to build your Docker image on successful test runs.
- **Day 3–4:** Push the built image to a registry (Docker Hub or AWS ECR).
- **Day 5:** Add an auto-deploy step to AWS on merge to `main` (this can be a simple SSH+pull script initially — doesn't need to be fancy yet).
- **Weekend:** Test the full loop: make a small code change → push → watch tests run → image build → deploy happen automatically.

**✅ Milestone check:** Push a code change and watch it go from tested → built → deployed with zero manual steps.

---

## Phase 6 — Infrastructure as Code + Kubernetes Fundamentals (Weeks 15–18)

**Goal:** Cross from "DevOps-aware developer" to genuinely DevOps-capable.

### Week 15 — Terraform Basics

- **Day 1–2:** Install Terraform, understand the core workflow (`init`, `plan`, `apply`, `destroy`).
- **Day 3–5:** Write your first Terraform config — define a single EC2 instance as code.
  - Resource: HashiCorp's official "Get Started — AWS" Terraform tutorial (free, well-written).
- **Weekend:** Destroy and recreate that instance purely from your Terraform files — confirm it works reliably.

### Week 16 — Full Infra as Code

- **Day 1–3:** Extend your Terraform config to cover your VPC, RDS instance, and security groups.
- **Day 4–5:** Add variables and outputs to make the config reusable, not hardcoded.
- **Weekend:** Fully rebuild your Phase 4 AWS setup from scratch using only Terraform — time yourself, it should be dramatically faster than the manual console setup.

### Week 17 — Kubernetes Fundamentals (Concepts)

- **Day 1–2:** Core concepts — pods, deployments, services, what a cluster actually is.
- **Day 3–5:** Install Minikube locally, run your first pod, poke around with `kubectl`.
  - Resource: "Kubernetes for Beginners" (freeCodeCamp, free on YouTube) or the official Kubernetes.io tutorial.
- **Weekend:** Deploy a simple app to your local Minikube cluster manually.

### Week 18 — Kubernetes in Practice

- **Day 1–3:** Write a basic deployment YAML and service YAML for your own app. Get it running locally on Minikube.
- **Day 4–5:** Learn about scaling (`kubectl scale`), rolling updates, and how K8s handles a pod crashing.
- **Weekend:** Write up a short personal notes doc on what you learned — you don't need production K8s mastery, just enough fluency to speak intelligently about it in interviews.

**✅ Milestone check:** Your AWS infrastructure fully defined in Terraform, destroyable/recreatable with two commands. Working knowledge of Kubernetes fundamentals demonstrated via a local Minikube deployment.

---

## Phase 7 — Capstone Project (Weeks 19–22)

**Goal:** One polished project that proves everything above and becomes your main interview talking point.

### Week 19 — Plan & Backend

- **Day 1:** Decide on a real, useful project idea (avoid another generic todo app — pick something with slightly real utility, e.g., a small expense tracker, a habit tracker, a mini job-application tracker for your own search).
- **Day 2–5:** Build the backend: Symfony API using API Platform, tested (PHPUnit), documented (OpenAPI), Security voters where relevant, passing static analysis — apply everything from Phase 1.
- **Weekend:** Backend feature-complete, tests passing.

### Week 20 — Frontend

- **Day 1–5:** Build the React/Next.js frontend consuming your API. Apply everything from Phase 2 — TypeScript, proper loading/error states, clean component structure.
- **Weekend:** Frontend feature-complete, connected to the real backend (not mocked data).

### Week 21 — Containerize & Deploy

- **Day 1–2:** Dockerize both frontend and backend properly (multi-stage builds from Phase 3).
- **Day 3–4:** Deploy using your Terraform infrastructure from Phase 6 and your CI/CD pipeline from Phase 5 — the whole point is that this deploy should be automated, not manual.
- **Day 5:** Add basic monitoring — CloudWatch logs, or even a simple uptime check.
- **Weekend:** End-to-end test: push a code change, confirm it deploys automatically and the live app updates.

### Week 22 — Polish & Document

- **Day 1–2:** Write a strong README: what the project does, architecture diagram (even a simple one), tech stack, how to run it locally.
- **Day 3:** Write a short case-study version (problem → approach → what you learned) — this becomes your LinkedIn About section content.
- **Day 4–5:** Clean up code, remove dead code/comments, make sure the repo looks professional to someone skimming it.
- **Weekend:** Publish, link it from LinkedIn's Featured section, and from your GitHub profile README.

**✅ Milestone check:** One polished, documented GitHub repo showing the full pipeline — tested backend → React frontend → containerized → infrastructure-as-code → automated deploy → live URL → basic monitoring.

---

## Phase 8 (Optional) — Node.js/TypeScript Backend (Weeks 23–26)

**Only do this if** you specifically want access to "JavaScript-only" companies (mostly startups/product companies) that don't use PHP at all.

- **Weeks 23–24:** Express.js or NestJS fundamentals — routing, middleware, request handling in TypeScript.
- **Weeks 25–26:** Build a small REST API (reuse your capstone project's data model as practice), connect it to Postgres, containerize and deploy it the same way as before.

**✅ Milestone check:** A small, working TypeScript backend API, deployed, demonstrating you're not PHP-only.

---

## Resource Quick Reference

| Topic | Resource |
| --- | --- |
| API Platform | api-platform.com official docs |
| Doctrine ORM | Doctrine ORM official docs |
| Symfony Security | symfony.com Security component docs |
| Symfony Messenger | symfony.com Messenger component docs |
| Symfony certification | symfony.com/certification |
| PHP static analysis | phpstan.org |
| API testing/spec | swagger.io (OpenAPI) |
| React | react.dev (official docs) |
| Next.js | Next.js official "Learn" course |
| Docker | Docker official "Get Started" + "Build" guides |
| AWS | AWS Skill Builder (free) |
| CI/CD | GitHub Actions official docs |
| Terraform | HashiCorp "Get Started — AWS" tutorial |
| Kubernetes | Kubernetes.io tutorials, freeCodeCamp K8s course |
| DDD basics | "Domain-Driven Design Quickly" (free InfoQ minibook) |

## Rules for Staying on Track

1. **Don't skip milestones.** A phase "completed" without its milestone artifact isn't actually done — it's just watched content.
2. **Build in public.** Push to GitHub as you go, even messy commits. It becomes visible progress and interview material.
3. **It's fine to slip the calendar.** Missing a week happens. What matters is finishing each phase's milestone before moving to the next.
4. **Keep applying to jobs during the program**, especially from Phase 4 onward — you don't need to finish everything to start interviewing. Real interview feedback will tell you what to prioritize next.
