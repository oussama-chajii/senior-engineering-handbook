# 🎯 Weak Points, Spaced Review & Build Gap Tracker

**Back to:** [README.md](../README.md) · [PROGRESS_TRACKER.md](PROGRESS_TRACKER.md) · [PORTFOLIO_TRACKER.md](PORTFOLIO_TRACKER.md)  
**Generated from:** `dashboard/data/learning-state.json` on `2026-12-12`  
**Phase 9 Unlock Readiness:** Backend `2/11` · AWS `0/10` (`2/21` total)

---

## 🔥 Due for Spaced Review (3)

| Topic | Track | Confidence | Next Review | Exact Gap | 1-Line Rule |
| :--- | :--- | :---: | :---: | :--- | :--- |
| Hybrid Search + RRF in Qdrant | AI Engineering | 2/3 | 2026-12-12 | Concept and Qdrant prefetch+RRF formula learned (13 Nov), not yet implemented or benchmarked on a collection. | Use named dense + sparse BM25 vectors and merge ranks via score = sum(1 / (60 + rank)) — never sum raw cosine and BM25 scores. |
| Cross-Encoder Re-Ranking (FlashRank) | AI Engineering | 2/3 | 2026-12-12 | Understands scout vs detective mental model, not yet built or measured against baseline MRR. | Add a re-ranker when hit@10 is high but MRR is low; a re-ranker cannot rescue a document that was never in the candidate set. |
| Semantic Keyword Clustering (K-Means vs HDBSCAN) | AI Engineering | 1/3 | 2026-12-12 | High-level SEO concept learned; needs hands-on cluster quality evaluation and HDBSCAN practice. | Embed keywords with multilingual bge-m3 and cluster by search intent so one authoritative page owns each cluster. |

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

## 📋 All Tracked Weak Points (6)

| Topic | Track | Status | Confidence | Reviews | Next Review | 1-Line Rule |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| Hybrid Search + RRF in Qdrant | AI Engineering | 🟡 Explainable | 2/3 | 0 | 2026-12-12 | Use named dense + sparse BM25 vectors and merge ranks via score = sum(1 / (60 + rank)) — never sum raw cosine and BM25 scores. |
| Cross-Encoder Re-Ranking (FlashRank) | AI Engineering | 🟡 Explainable | 2/3 | 0 | 2026-12-12 | Add a re-ranker when hit@10 is high but MRR is low; a re-ranker cannot rescue a document that was never in the candidate set. |
| RAG Evaluation Script (hit@k & MRR Baseline) | AI Engineering | 🟡 Explainable | 2/3 | 0 | 2026-12-13 | Always measure retrieval first on 30–50 real user questions before tuning prompts, chunking, or re-rankers. |
| Semantic Keyword Clustering (K-Means vs HDBSCAN) | AI Engineering | 🔴 Shaky | 1/3 | 0 | 2026-12-12 | Embed keywords with multilingual bge-m3 and cluster by search intent so one authoritative page owns each cluster. |
| Search Intent Classifier + Confusion Matrix | AI Engineering | 🔴 Shaky | 1/3 | 0 | 2026-12-13 | Enforce structured output schema, then score accuracy and inspect the confusion matrix on a labelled dataset. |
| Gateway Dynamic Tool Router & Composite Tools | AI Engineering | 🟡 Explainable | 2/3 | 0 | 2026-12-14 | Only add dynamic routing when metrics show tool confusion or token bloat; prefer composite tools for predictable multi-API flows. |

## ⏱️ Recent Logged Study Sessions

| Date | Track | Hours | Topic | Notes |
| :---: | :--- | :---: | :--- | :--- |
| 2026-11-30 | AI Engineering | 2h | AI Section 5 RAG + Section 8 Security (AuthN/AuthZ & Prompt Injection) | Completed query rewriting, citations, MCP OAuth 2.1, and 4 prompt-injection locks. |
| 2026-11-13 | Core Roadmap | 2h | Week 3: SOLID Through Refactoring + BM25/Sparse Vectors | Completed all SOLID topics and learned Qdrant sparse vectors & RRF. |
| 2026-11-12 | Core Roadmap | 2h | Week 2: Mutation Testing (Infection / MSI) | Completed Week 2 and split programme into Obsidian tracks. |
| 2026-10-28 | Core Roadmap | 2h | Week 2: Test Doubles, PHPStan Level 6 & PHP-CS-Fixer | Stub vs Mock vs Fake, phpstan.neon.dist, fix vs check. |
| 2026-10-11 | Core Roadmap | 2h | Week 2: PHPUnit Unit & Integration Testing | AAA pattern, data providers, deterministic tests, integration boundaries. |
| 2026-09-14 | Core Roadmap | 2h | Week 1 Day 3: Custom Attributes (#[Attribute]) & Reflection API | Completed day3_attributes_reflection.php — 4/4 tests passing. |
| 2026-09-06 | Core Roadmap | 2h | Week 1 Days 1–2: Constructor promotion, match, nullsafe & backed enums | Completed day1_day2_challenge.php — all tests passing. |
