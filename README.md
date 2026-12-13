# 🧭 Learning OS & Senior Engineering Handbook

[![Learning OS CI](https://github.com/oussama-chajii/senior-engineering-handbook/actions/workflows/ci.yml/badge.svg)](https://github.com/oussama-chajii/senior-engineering-handbook/actions/workflows/ci.yml)

**Owner:** Oussama Chajii ([github.com/oussama-chajii](https://github.com/oussama-chajii))  
**Repository:** [senior-engineering-handbook](https://github.com/oussama-chajii/senior-engineering-handbook) *(Public)*  
**Target Profile:** **Backend, AI & Enterprise Integration Developer** — PHP/Symfony, secure APIs, PostgreSQL, AWS cloud applications, reliable AI integration & MCP servers, followed by Microsoft Dynamics 365 / Dataverse integration once backend and AWS milestones are complete.  
**Timeline:** 40-Week Core Programme + Parallel AWS SAA Track + Future Phase 9 (6–12 month horizon)  
**Cadence:** 6–10h/week flexible rotation · Reading-first, manual advancement (**"I'm finished."**)

<p align="center">
  <img src="docs/assets/learning-os-overview.png" alt="Learning OS Overview — Skill Radar, Active Tracks, and 26-Week Consistency Heatmap" width="100%" />
</p>

---

## 📍 Current Position

> **Sync Source:** Obsidian `Programme/` vault (updated November 2026) · [PROGRESS_TRACKER.md](tracker/PROGRESS_TRACKER.md)

| Track | Current State | Next Action |
| :--- | :--- | :--- |
| **Core Roadmap** | Phase 1 · Weeks 1–3 + Wk 4 Patterns (1/4) ✅ · **▶ Week 4 — Command/Handler & event subscriber** | Continue Command/Handler & event subscriber, then Repository boundary |
| **AI Engineering** | Eval basics 🟢 · BM25 & sparse vectors 🟢 · RAG Section 5 🟢 · Security Section 8 🟢 · Hybrid/RRF & eval script 🔨 | **▶ Section 9: AI for SEO** ([AI_ENGINEERING_GUIDE.md](curriculum/AI_ENGINEERING_GUIDE.md)) |
| **AWS SAA** | **12%** · Stage 2 · Section 6 (Lectures 47–48 complete) | **▶ Lecture 49: EC2 Placement Groups** ([AWS_SAA_COMPANION.md](curriculum/AWS_SAA_COMPANION.md)) |
| **Laravel (Secondary)** | **13%** · Project 1 — Task List | Finish Project 1, then optional ([SECONDARY_AND_OPTIONAL_TRACKS.md](curriculum/SECONDARY_AND_OPTIONAL_TRACKS.md)) |
| **WordPress (Secondary)** | **3%** · Postponed (optional) | Only if a target role requires it |
| **Dynamics 365 (Phase 9)** | 🔒 **Future** — blocked by prerequisites | Unlocks after backend + AWS checklist ([DYNAMICS_365_TRACK.md](curriculum/DYNAMICS_365_TRACK.md)) |

---

## 🖥️ Learning OS (Local Zero-Dependency Web App)

Run the modular Node.js + ES Modules web dashboard (zero `npm install`, auto-saves to [dashboard/data/learning-state.json](dashboard/data/learning-state.json)):

```bash
./dashboard/start.sh
# or: node dashboard/server.mjs
```

Then open **http://localhost:4173**:
- **Overview & Analytics:** 5-axis Skill Radar, 26-week study Consistency heatmap, Weekly Wins + Obsidian export, and ETag `304` zero-byte polling.
- **Multi-CLI AI Study Room:** Switch live between **Claude Code CLI** (ultra-low-token `--safe-mode`, ~800 input tokens) and **Antigravity CLI (Gemini)** with shared 0-token disk cache, interactive B1-English lessons, Before/After code, 4-question mastery quizzes, live Tutor Q&A, and token usage analytics.
- **Firefox Udemy Auto-Sync Extension:** Bidirectional sync (`dashboard/udemy-firefox-extension/`) that updates AWS SAA / Laravel lecture progress, auto-logs study time, and triggers post-lecture 3-question quizzes.
- **Automated Quality Gate:** `node dashboard/test_server.mjs` runs 26 assertions covering state validation, ETag `304`, sidecar bundle generation, AI usage tracking, multi-CLI switching, and Udemy sync.

<p align="center">
  <img src="docs/assets/learning-os-ai-usage.png" alt="Learning OS AI Usage & Multi-CLI Token Analytics" width="100%" />
</p>

---

## 🏗️ Workspace Architecture

```text
senior-engineering-handbook/
├── README.md                                       <-- Central Hub & Current Position Dashboard
├── dashboard/                                      <-- Local Web Learning Command Center (Corona Dark)
│   ├── server.mjs                                  <-- Zero-dependency Node.js server (auto-save + MD export)
│   ├── start.sh                                    <-- One-command launcher (http://localhost:4173)
│   ├── index.html & styles.css                     <-- Corona Dark Admin UI (dark/light toggle)
│   ├── app/                                        <-- store.js, charts.js, views.js, main.js
│   └── data/learning-state.json                    <-- Git-tracked persistent state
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
│   ├── WEAK_POINTS.md                              <-- Spaced-Recall Weak Points & Build Gap (🔨) Snapshot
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

## 🗓️ Flexible Cadence & Study Rules

### Flexible Rotation Model (Working-Engineer Schedule)

Instead of rigid weekday assignments that create study debt during busy workweeks, rotate across your 3 core tracks whenever you have time:

1. **Rotation Queue:** **Core PHP/Symfony → AI Engineering → AWS SAA → repeat** (always pick whichever track has waited the longest).
2. **Two Session Sizes:**
   - **Light workday (15–20 min):** 3–5 Practice Quiz questions or 2 Weak Point flashcards in `Learning OS`.
   - **Normal / weekend session (60–90 min):** 1 full topic lesson + quiz, or 1 45-minute Micro-Lab in `exercises/`.
3. **Weekly Target:** **6–10h / 3–4 sessions** (heavy-week floor: **2 sessions + two 15-min quizzes**; zero missed-day guilt).
4. **Optional Tracks:** Laravel & WordPress stay strictly optional for spare weekends; Dynamics 365 unlocks only after Phase 9 prerequisites complete.
5. **Progress Rules:** Reading-first; advance a topic only after explicit **"I'm finished."**; every phase produces verifiable evidence.

---

## 🗂️ Master Navigation Directory

| Category | Document | Purpose |
| :--- | :--- | :--- |
| **Dashboard** | [dashboard/start.sh](dashboard/start.sh) | Local Corona Dark web command center (`http://localhost:4173`) |
| **Progress** | [tracker/PROGRESS_TRACKER.md](tracker/PROGRESS_TRACKER.md) | 40-week + Phase 9 checklists, study notes, unlock gate & study log |
| **Weak Points** | [tracker/WEAK_POINTS.md](tracker/WEAK_POINTS.md) | Spaced-recall weak points, quiz misses & `🔨` build gap queue |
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
