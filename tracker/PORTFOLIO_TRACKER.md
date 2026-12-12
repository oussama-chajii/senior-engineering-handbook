# 🚀 GitHub Portfolio Tracker

**Back to:** [README.md](../README.md) · [PROGRESS_TRACKER.md](PROGRESS_TRACKER.md)  
**Profile:** [github.com/oussama-chajii](https://github.com/oussama-chajii)  
**Target Archetype:** Backend, AI & Enterprise Integration Developer (APIs, Docker, Reliability, MCP Servers, Measurable AI, AWS)  
**Rule:** Keep `senior-engineering-handbook` and learning/client repos **private**. Only promote finished, green-CI repos with real metrics to public GitHub. Never publish company data, secrets, or client names.

---

## 🎯 Target 6-Pin GitHub Portfolio

| Pin | Repository | Phase / Source | Current Status | What It Proves |
| :---: | :--- | :--- | :--- | :--- |
| 1 | [`Ai-application-assistant`](https://github.com/oussama-chajii/Ai-application-assistant) | Capstone (Live) | Public — Needs README polish & eval baseline | End-to-end AI product: OCR, multi-provider LLMs, PDF export, Docker |
| 2 | [`etsy-automation`](https://github.com/oussama-chajii/etsy-automation) | Live | Public — Fix CI on `main` & add architecture diagram | Python/FastAPI/PostgreSQL/Nuxt 3 automation + 98 test files |
| 3 | `webhook-relay` | Phase 2 (+ Phase 4 UI) | 🔒 Locked (Phase 2) | Enterprise reliability: HMAC, idempotency, Messenger retries, DLQ, crash test |
| 4 | `rag-eval-kit` | AI Guide (Early Win) | Ready once AI Sec 3, 5, 6 are 🟢 | Measurable AI engineering: Qdrant, BM25/RRF, FlashRank (`hit@k`, `MRR`, `nDCG`) |
| 5 | `symfony-mcp-server` | AI Guide + Phase 2 Auth | 🔒 Locked (Week 10 + AI Sec 7–8) | MCP protocol + security: read-only default, write approvals, OAuth, audit log |
| 6 | `terraform-symfony-fargate` | Phase 5 + AWS SAA | 🔒 Locked (Phase 5) — *[`docker-mastery`](https://github.com/oussama-chajii/docker-mastery) holds this pin until built* | Cloud & IaC ownership: Terraform, ECS Fargate, RDS, SQS, OIDC, cost alarms |

---

## ✅ Live Public Repos — Polish Checklists

### [`Ai-application-assistant`](https://github.com/oussama-chajii/Ai-application-assistant)
- [x] Sync full local feature work (`OCR`, `Azure Document Intelligence`, `Gemini`/`Ollama`, `PDF export`) to `origin/main`
- [x] Verify green CI on `main`
- [ ] Add Mermaid architecture diagram + **Key Decisions & Trade-offs** section in `README.md`
- [ ] Add 2–3 screenshots or a short workflow GIF in `README.md`
- [ ] Add automated LLM extraction/form evaluation baseline script + results table

### [`etsy-automation`](https://github.com/oussama-chajii/etsy-automation)
- [x] Sync latest reliability & verification commits to `origin/main`
- [ ] Fix failing GitHub Actions CI run on `main`
- [ ] Add Mermaid architecture diagram + **Key Decisions & Trade-offs** section in `README.md`
- [ ] Add UI/workflow screenshots in `README.md`

### [`docker-mastery`](https://github.com/oussama-chajii/docker-mastery) *(Temporary Pin #6)*
- [x] Rename, set description/topics, green Docker Build & Push CI, live Vercel demo
- [ ] Remove `.idea/` from git tracking (`git rm -r --cached .idea`)
- [ ] Swap pin out once `terraform-symfony-fargate` is completed

---

## 📋 Build Queue (One Project at a Time)

> **Rule:** First finish every topic in the programme phase (all 🟢), then build ONE capstone/final-exam project for that phase.

### 1. `legacy-invoice-refactor` *(Phase 1 — Supporting Public Repo)*
- **Unlocks:** End of Phase 1 (Week 6)
- [ ] Lock initial messy German invoice calculator (19%/7% VAT, discounts, credit notes) with PHPUnit tests
- [ ] Pass `composer qa` (PHPUnit + PHPStan + CS-Fixer + Infection mutation testing) in CI on every commit
- [ ] Refactor step-by-step: SOLID → Design Patterns → DDD (`Money`, `VatRate`, `Invoice`) → Hexagonal + `ADR-001`
- [ ] Document before/after structure and Infection MSI % in `README.md`

### 2. `rag-eval-kit` *(AI Guide — Pin #4)*
- **Unlocks:** AI Guide Sections 3, 5, and 6 are 🟢
- [ ] Build golden dataset over public German TYPO3/Symfony documentation
- [ ] Compare dense vector vs hybrid (BM25 + RRF) vs FlashRank re-ranker in Qdrant
- [ ] Single CLI command prints `hit@k`, `MRR`, and `nDCG` comparison table
- [ ] Document the 3 worst retrieval misses and trade-offs in `README.md`

### 3. `webhook-relay` *(Phase 2 + Phase 4 Admin UI — Pin #3)*
- **Unlocks:** End of Phase 2 (Week 14); add `frontend/` Nuxt admin after Phase 4 (Week 21)
- [ ] Symfony + API Platform + PostgreSQL: receive webhooks → verify HMAC → idempotent storage → forward via Messenger (retries + DLQ)
- [ ] JWT auth, voters, caching, health check, OpenAPI docs
- [ ] Verify crash test (kill worker mid-run with zero lost or duplicated messages)
- [ ] Add Nuxt admin dashboard (`frontend/`) with Playwright E2E test (`login → list → replay → logout`)

### 4. `symfony-mcp-server` *(AI Guide + Phase 2 Auth — Pin #5)*
- **Unlocks:** AI Guide Sections 7–8 + Week 10 Auth
- [ ] Build MCP server in PHP/Symfony (official PHP SDK) with 3 focused tools
- [ ] Read-only by default; explicit human-in-the-loop approval gate for write actions
- [ ] OAuth / per-user permission enforcement + structured audit log

### 5. TYPO3 SEO-Check Extension *(Phase 3 — Supporting Public Repo)*
- **Unlocks:** End of Phase 3 (Week 17)
- [ ] Backend module checking missing meta descriptions, alt texts, and duplicate titles across site languages
- [ ] Respect backend permissions + automated tests + green CI
- [ ] Publish on Packagist (installable via Composer)

### 6. `terraform-symfony-fargate` *(Phase 5 + AWS SAA — Pin #6)*
- **Unlocks:** End of Phase 5 (Week 31) + AWS SAA track
- [ ] Deploy `webhook-relay` via Terraform: ECS Fargate, RDS, SQS, GitHub OIDC (no static AWS keys)
- [ ] CloudWatch dashboard + actionable alarm + AWS budget alarm
- [ ] Verify `terraform apply` → online → `destroy` script leaves near-zero cost

### 7. `seo-keyword-clusterer` *(AI Guide Section 9 — Supporting Public Repo)*
- **Unlocks:** AI Guide Section 9 is 🟢
- [ ] Keywords CSV → embeddings → HDBSCAN clustering → search intent classification with labelled test set (accuracy, confusion matrix)

### 8. Symfony ↔ Dataverse Sync *(Phase 9 — Capstone Extension)*
- **Unlocks:** Phase 9 completion ([CAPSTONE_ARCHITECTURE.md](../curriculum/CAPSTONE_ARCHITECTURE.md))

---

## 🏁 Definition of Done (Before Pinning on GitHub)
- [ ] One-command local startup (`docker compose up` or single CLI command)
- [ ] Green CI workflow on `main`
- [ ] Screenshot/GIF + Mermaid architecture diagram in `README.md`
- [ ] **Key Decisions & Trade-offs** + **Real Numbers** (tests, MSI %, `hit@k`/MRR, crash-test result, or AWS cost)
- [ ] Clean git history with zero secrets, `.env` files, or client/company data
