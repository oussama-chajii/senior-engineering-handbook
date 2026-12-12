# 🧭 Engineering Upgrade Programme & Handbook

**Owner:** Oussama Chajii ([github.com/oussama-chajii](https://github.com/oussama-chajii))  
**Repository:** [senior-engineering-handbook](https://github.com/oussama-chajii/senior-engineering-handbook) *(Private)*  
**Target Profile:** **Backend, AI & Enterprise Integration Developer** — PHP/Symfony, secure APIs, PostgreSQL, AWS cloud applications, reliable AI integration & MCP servers, followed by Microsoft Dynamics 365 / Dataverse integration once backend and AWS milestones are complete.  
**Timeline:** 40-Week Core Programme + Parallel AWS SAA Track + Future Phase 9 (6–12 month horizon)  
**Cadence:** 12h/week maximum (10h minimum on busy weeks) · Sunday rest · Reading-first, manual advancement (**"I'm finished."**)

---

## 📍 Current Position

> **Sync Source:** Obsidian `Programme/` vault (updated November 2026) · [PROGRESS_TRACKER.md](tracker/PROGRESS_TRACKER.md)

| Track | Current State | Next Action |
| :--- | :--- | :--- |
| **Core Roadmap** | Phase 1 · Weeks 1–3 complete ✅ · **▶ Week 4 — Useful Design Patterns** | Continue Strategy, Factory, Adapter, Decorator, Command/Handler, Repository |
| **AI Engineering** | Eval basics 🟢 · BM25 & sparse vectors 🟢 · RAG Section 5 🟢 · Security Section 8 🟢 · Hybrid/RRF & eval script 🔨 | **▶ Section 9: AI for SEO** ([AI_ENGINEERING_GUIDE.md](curriculum/AI_ENGINEERING_GUIDE.md)) |
| **AWS SAA** | **12%** · Stage 2 · Section 6 (Lectures 47–48 complete) | **▶ Lecture 49: EC2 Placement Groups** ([AWS_SAA_COMPANION.md](curriculum/AWS_SAA_COMPANION.md)) |
| **Laravel (Secondary)** | **13%** · Project 1 — Task List | Finish Project 1, then optional ([SECONDARY_AND_OPTIONAL_TRACKS.md](curriculum/SECONDARY_AND_OPTIONAL_TRACKS.md)) |
| **WordPress (Secondary)** | **3%** · Postponed (optional) | Only if a target role requires it |
| **Dynamics 365 (Phase 9)** | 🔒 **Future** — blocked by prerequisites | Unlocks after backend + AWS checklist ([DYNAMICS_365_TRACK.md](curriculum/DYNAMICS_365_TRACK.md)) |

---

## 🏗️ Workspace Architecture

```text
senior-engineering-handbook/
├── README.md                                       <-- Central Hub & Current Position Dashboard
├── .vscode/
│   └── settings.json                               <-- Workspace settings
├── curriculum/
│   ├── LEARNING_ROADMAP.md                         <-- 40-Week Core (Phases 1–8) + Phase 9 + Cadence & Rules
│   ├── AI_ENGINEERING_GUIDE.md                     <-- Full AI Checklist, Phase 7 (Weeks 35–37), Explanations & Q&A
│   ├── AWS_SAA_COMPANION.md                        <-- Parallel AWS SAA-C03 Track (14 Stages mapped to Core)
│   ├── CAPSTONE_ARCHITECTURE.md                    <-- AI Application Assistant Architecture & Dataverse Extension
│   ├── DYNAMICS_365_TRACK.md                       <-- Phase 9 Unlock Checklist & Modules 1–7
│   ├── SECONDARY_AND_OPTIONAL_TRACKS.md            <-- Laravel/WordPress Saturday Blocks & Optional Specializations
│   ├── TECHNICAL_VOCABULARY.md                     <-- Plain-Language Glossary (PHP, AI, RAG, MCP, Security)
│   ├── CAREER_GROWTH_PROGRAM.md                    <-- Milestone Strategy, Capstone Execution & Rules
│   ├── CAREER_PROFILE_KIT.md                       <-- EN/DE Positioning, CV Bullets, Evidence Map & LinkedIn
│   ├── SALARY_NEGOTIATION_PLAYBOOK.md              <-- DACH/EU Compensation & Negotiation Framework
│   ├── SENIOR_ARCHITECTURE_CHEAT_SHEET.md          <-- System Design Matrices, Offline Sync, AI & ADR Template
│   └── FREE_VIDEO_COURSES.md                       <-- Curated Video Masterclasses & Official Docs
├── tracker/
│   ├── PROGRESS_TRACKER.md                         <-- Granular Checklist, Study Notes, Unlock Checklist & Study Log
│   └── PORTFOLIO_TRACKER.md                        <-- Target 6-Pin GitHub Portfolio & One-Project-Per-Phase Queue
└── exercises/
    └── week-01/
        ├── day1_day2_challenge.php                 <-- Modern PHP 8.3+ Types, Match & Backed Enums (Passed ✅)
        └── day3_attributes_reflection.php          <-- Custom Attributes & Reflection API (Passed ✅)
```

---

## 🗺️ Roadmap at a Glance

| Phase | Weeks | Focus & Primary Outcome | Status |
| :--- | :--- | :--- | :--- |
| **1 · PHP Engineering Foundation** | 1–6 | Modern PHP, testing, PHPStan, CS-Fixer, mutation testing, SOLID, patterns, DDD, hexagonal architecture | ▶ **In progress (Week 4)** |
| **2 · Symfony, APIs & Data** | 7–14 | Symfony internals, Doctrine/PostgreSQL, API Platform, Entra ID SSO/JWT, resilient sync pipelines, caching, prod readiness | Next |
| **3 · TYPO3 Professional Depth** | 15–17 | v13/v14 architecture, DataHandler, localization/permissions, security, operations & anonymised case study | Planned |
| **4 · TypeScript, Vue & Nuxt** | 18–21 | Type-safe OpenAPI client, dynamic forms, secure Entra-authenticated Nuxt admin, Vitest & Playwright E2E | Planned |
| **5 · Cloud, AWS, DevOps & Reliability** | 22–31 | Caddy DNS-01 TLS, isolated containers, CI/CD OIDC, AWS IAM/VPC/ALB/ECS Fargate/RDS/S3/SQS, Terraform, CloudWatch | Planned |
| **6 · React Native Product Breadth** | 32–34 | Expo app, offline drafts/sync, testing & EAS release | Optional · Postponed |
| **7 · Search, Reliable AI & MCP** | 35–37 | Qdrant hybrid search (BM25 + dense + RRF), FlashRank, structured LLM outputs, permission-aware RAG, Symfony MCP gateway | ▶ Learning early |
| **8 · System Design & Career Launch** | 38–40 | 45-min design defense, ADRs, threat model, evidence pack, German/English CV & interviews | Planned |
| **9 · Enterprise Apps & Dynamics 365** | 8–10 wks | Business processes, focused C#/.NET, Dataverse, plugins, webhooks, Symfony ↔ Dataverse sync & ALM | 🔒 Future (prerequisites) |

---

## 🏗️ Continuous Capstone: AI Application Assistant

One multi-tenant Symfony platform evolves across all phases instead of disconnected tutorials: ingests documents, serves hybrid vector search, and exposes permission-aware tools to employees and Claude through an MCP gateway with end-to-end enterprise SSO.

```text
Browser (Nuxt admin) · Mobile (Expo, optional) · Claude (custom MCP connector)
        │  HTTPS — certificates via ACME DNS-01
        ▼
Caddy reverse proxy — body limits, security headers, trusted forwarding
        │  edge network
        ▼
Symfony + API Platform — Entra ID OIDC / JWT verification, voters, audit log
   │            │                     └─ MCP gateway (Streamable HTTP, per-user tokens, tool sandbox)
   │            └─ Messenger workers — sync pipeline: diff → chunk → embed → upsert
   ▼  internal network (no egress, no published ports)
PostgreSQL · Redis · Qdrant · embedding service (sentence-transformers / TEI)
```

Full breakdown, layer-to-week mapping, Definition of Done, and Phase 9 Dataverse extension: [CAPSTONE_ARCHITECTURE.md](curriculum/CAPSTONE_ARCHITECTURE.md).

---

## 🗓️ Weekly Cadence & Study Rules

### Active Weekly Schedule (Mix Rule — since 13 Nov 2026)

| Day | Time | Focus |
| :--- | :--- | :--- |
| **Monday** | 2h | AI Engineering track ([AI_ENGINEERING_GUIDE.md](curriculum/AI_ENGINEERING_GUIDE.md)) |
| **Tuesday** | 2h | AI Engineering track |
| **Wednesday** | 2h | AWS SAA course & lab ([AWS_SAA_COMPANION.md](curriculum/AWS_SAA_COMPANION.md)) |
| **Thursday** | 2h | Core roadmap (PHP → Symfony → …) |
| **Friday** | 1h + 1h | AWS review + Core review |
| **Saturday** | 2h | Secondary course block (Laravel Project 1) |
| **Sunday** | — | Rest & consolidation |

- **Capacity:** 12h max / 10h busy-week minimum (drop Saturday before reducing Core/AWS; no study debt).
- **After Phase 9 prerequisites unlock:** Backend/Cloud/AI **8h** (Mon, Tue, Thu, Fri) + Dynamics 365 **4h** (Wed, Sat).
- **2-Hour Study Loop:** 10 min active recall → 35 min reading/video → 55 min code/lab/design → 15 min connect to production & capstone → 5 min four-point summary (what, why, when not to use, real example).
- **Progress Rules:** Reading-first; checkboxes mark completed reading/understanding; a core topic advances only after explicit **"I'm finished."**; every phase produces verifiable evidence.

---

## 🗂️ Master Navigation Directory

| Category | Document | Purpose |
| :--- | :--- | :--- |
| **Progress** | [tracker/PROGRESS_TRACKER.md](tracker/PROGRESS_TRACKER.md) | 40-week + Phase 9 checklists, study notes, unlock gate & study log |
| **Portfolio** | [tracker/PORTFOLIO_TRACKER.md](tracker/PORTFOLIO_TRACKER.md) | 6-pin GitHub portfolio plan & one-project-per-phase build queue |
| **Master Curriculum** | [curriculum/LEARNING_ROADMAP.md](curriculum/LEARNING_ROADMAP.md) | Complete Phases 1–9 syllabus, T-shaped model, cadence & 52-week view |
| **AI & Phase 7** | [curriculum/AI_ENGINEERING_GUIDE.md](curriculum/AI_ENGINEERING_GUIDE.md) | 11-section AI checklist, Weeks 35–37, analogies, action items & Q&A |
| **AWS SAA** | [curriculum/AWS_SAA_COMPANION.md](curriculum/AWS_SAA_COMPANION.md) | Parallel AWS SAA-C03 14-stage map & depth priorities |
| **Capstone** | [curriculum/CAPSTONE_ARCHITECTURE.md](curriculum/CAPSTONE_ARCHITECTURE.md) | System diagram, layer matrix, DoD & Dataverse integration extension |
| **Dynamics 365** | [curriculum/DYNAMICS_365_TRACK.md](curriculum/DYNAMICS_365_TRACK.md) | Future Phase 9 unlock checklist, C#/.NET map & Modules 1–7 |
| **Secondary & Optional** | [curriculum/SECONDARY_AND_OPTIONAL_TRACKS.md](curriculum/SECONDARY_AND_OPTIONAL_TRACKS.md) | Laravel/WordPress Saturday blocks & Optional Specializations (A–G) |
| **Glossary** | [curriculum/TECHNICAL_VOCABULARY.md](curriculum/TECHNICAL_VOCABULARY.md) | Plain-language vocabulary, analogies & meeting-ready phrases |
| **Architecture** | [curriculum/SENIOR_ARCHITECTURE_CHEAT_SHEET.md](curriculum/SENIOR_ARCHITECTURE_CHEAT_SHEET.md) | Trade-off matrices, caching, queues, offline sync, AI & ADR template |
| **Career & CV** | [curriculum/CAREER_PROFILE_KIT.md](curriculum/CAREER_PROFILE_KIT.md) | EN/DE LinkedIn headlines, CV bullets, evidence map & 2026 market alignment |
| **Milestones** | [curriculum/CAREER_GROWTH_PROGRAM.md](curriculum/CAREER_GROWTH_PROGRAM.md) | Phase-by-phase milestone table & execution rules |
| **Salary** | [curriculum/SALARY_NEGOTIATION_PLAYBOOK.md](curriculum/SALARY_NEGOTIATION_PLAYBOOK.md) | DACH/EU compensation ranges & negotiation scripts |
| **Resources** | [curriculum/FREE_VIDEO_COURSES.md](curriculum/FREE_VIDEO_COURSES.md) | Curated video masterclasses & official documentation links |
| **Code Labs** | [exercises/week-01/](exercises/week-01/) | Verified Week 1 PHP 8.3+ hands-on lab solutions |
