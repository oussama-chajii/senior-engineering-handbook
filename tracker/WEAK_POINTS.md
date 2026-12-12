# 🎯 Weak Points, Spaced Review & Build Gap Tracker

**Back to:** [README.md](../README.md) · [PROGRESS_TRACKER.md](PROGRESS_TRACKER.md) · [PORTFOLIO_TRACKER.md](PORTFOLIO_TRACKER.md)  
**Generated from:** `dashboard/data/learning-state.json` on `2026-12-12`  
**Phase 9 Unlock Readiness:** Backend `2/11` · AWS `0/10` (`2/21` total)

---

## 🔥 Due for Spaced Review (0)

_No weak points currently due for review._

## 🔨 Build Gap Queue — Concept Learned, Not Built/Measured Yet (9)

| Area | Concept | Measured Proof |
| :--- | :--- | :--- |
| RAG (Retrieval-Augmented Generation) | Re-ranking with cross-encoder (FlashRank) | — |
| RAG (Retrieval-Augmented Generation) | Hybrid search (dense + sparse BM25 + RRF in Qdrant) | — |
| Evaluation (Measurable Improvements) | Eval script + baseline numbers (A/B comparison table) | — |
| Tool Calling, Agents & MCP | Gateway dynamic tool router & composite tools | — |
| AI for SEO (Current) | Semantic keyword clustering (bge-m3 + HDBSCAN) | — |
| AI for SEO (Current) | Search intent classifier with labelled eval set | — |
| Week 35 — Search Systems: Lexical, Vector & Hybrid | Hybrid search (dense + sparse via RRF) & metadata pre-filtering | — |
| Week 35 — Search Systems: Lexical, Vector & Hybrid | Search relevance evaluation (golden dataset, hit@k, MRR, recall@k, nDCG) | — |
| Week 37 — RAG, Agents & MCP Servers | Cross-encoder re-ranking (FlashRank) | — |

## 📋 All Tracked Weak Points (10)

| Topic | Track | Status | Confidence | Reviews | Next Review | 1-Line Rule |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| Rethrowing Exceptions in Decorators (throw $e) | Core Roadmap | 🟢 Solid | 3/3 | 1 | 2026-12-22 | Log the error inside catch and always write throw $e; so callers and Symfony Messenger know it failed and can retry. |
| SOLID DIP — Inject Interfaces Instead of new ConcreteClient() | Core Roadmap | 🟡 Explainable | 2/3 | 0 | 2026-12-15 | Pass an interface into __construct() instead of calling new ConcreteClient() inside a service, so providers stay swappable and testable. |
| Hybrid Search + RRF in Qdrant | AI Engineering | 🔴 Shaky | 1/3 | 1 | 2026-12-13 | Use named dense + sparse BM25 vectors and merge ranks via score = sum(1 / (60 + rank)) — never sum raw cosine and BM25 scores. |
| Cross-Encoder Re-Ranking (FlashRank) | AI Engineering | 🟢 Solid | 3/3 | 1 | 2027-01-11 | Add a re-ranker when hit@10 is high but MRR is low; a re-ranker cannot rescue a document that was never in the candidate set. |
| RAG Evaluation Script (hit@k & MRR Baseline) | AI Engineering | 🟡 Explainable | 2/3 | 0 | 2026-12-13 | Always measure retrieval first on 30–50 real user questions before tuning prompts, chunking, or re-rankers. |
| Semantic Keyword Clustering (K-Means vs HDBSCAN) | AI Engineering | 🟢 Solid | 3/3 | 1 | 2026-12-22 | Embed keywords with multilingual bge-m3 and cluster by search intent so one authoritative page owns each cluster. |
| Search Intent Classifier + Confusion Matrix | AI Engineering | 🔴 Shaky | 1/3 | 0 | 2026-12-13 | Enforce structured output schema, then score accuracy and inspect the confusion matrix on a labelled dataset. |
| Gateway Dynamic Tool Router & Composite Tools | AI Engineering | 🟡 Explainable | 2/3 | 0 | 2026-12-14 | Only add dynamic routing when metrics show tool confusion or token bloat; prefer composite tools for predictable multi-API flows. |
| Flexible Code with Design Patterns — Your app needs to support both MySQL and MongoDB for saving  | Core Roadmap | 🔴 Shaky | 1/3 | 0 | 2026-12-13 | Strategy swaps the 'How' of a task. |
| Flexible Code with Design Patterns — Where should the 'if' logic that decides which AI client to  | Core Roadmap | 🔴 Shaky | 1/3 | 0 | 2026-12-13 | Keep 'new' logic inside Factories. |

## ⏱️ Recent Logged Study Sessions

| Date | Track | Hours | Topic | Notes |
| :---: | :--- | :---: | :--- | :--- |
| 2026-12-12 | Core Roadmap | 1h | Flexible Code with Design Patterns | Completed interactive Gemini Study Room session inside Learning OS. |
| 2026-12-12 | Core Roadmap | 1.5h | Week 4: Strategy, Factory, Adapter & Decorator (Symfony #[AutowireIterator]) | Completed lesson + 4-question quiz in easy English; clarified Adapter vs Decorator and rethrowing exceptions (throw $e) in logging decorators. |
| 2026-11-30 | AI Engineering | 2h | AI Section 5 RAG + Section 8 Security (AuthN/AuthZ & Prompt Injection) | Completed query rewriting, citations, MCP OAuth 2.1, and 4 prompt-injection locks. |
| 2026-11-13 | Core Roadmap | 2h | Week 3: SOLID Through Refactoring + BM25/Sparse Vectors | Completed all SOLID topics and learned Qdrant sparse vectors & RRF. |
| 2026-11-12 | Core Roadmap | 2h | Week 2: Mutation Testing (Infection / MSI) | Completed Week 2 and split programme into Obsidian tracks. |
| 2026-10-28 | Core Roadmap | 2h | Week 2: Test Doubles, PHPStan Level 6 & PHP-CS-Fixer | Stub vs Mock vs Fake, phpstan.neon.dist, fix vs check. |
| 2026-10-11 | Core Roadmap | 2h | Week 2: PHPUnit Unit & Integration Testing | AAA pattern, data providers, deterministic tests, integration boundaries. |
| 2026-09-14 | Core Roadmap | 2h | Week 1 Day 3: Custom Attributes (#[Attribute]) & Reflection API | Completed day3_attributes_reflection.php — 4/4 tests passing. |
| 2026-09-06 | Core Roadmap | 2h | Week 1 Days 1–2: Constructor promotion, match, nullsafe & backed enums | Completed day1_day2_challenge.php — all tests passing. |
