# 🧠 AI Engineering & Architecture Guide (incl. Phase 7)

**Back to:** [README.md](../README.md) · [LEARNING_ROADMAP.md](LEARNING_ROADMAP.md) · [TECHNICAL_VOCABULARY.md](TECHNICAL_VOCABULARY.md)  
**Updated:** 30 November 2026 (Section 5 RAG & Section 8 Security completed)  
**Current Position:** ▶ **Section 9 — AI for SEO**

A practical reference covering core AI engineering concepts, everyday analogies, Phase 7 (Weeks 35–37), and concrete implementation priorities for internal AI assistant and AI SEO systems.

**Legend**
- 🟢 Learned (understand the concept and can explain it)
- 🔨 Concept learned, not yet built/measured in a project
- ⚪ Still to learn
- ▶ Current topic

> **Mastery Rule:** A topic counts as fully mastered only when you can (1) explain it, (2) build it in a project, and (3) show a real number proving improvement (e.g. `hit@3` improved from 62% → 81%).

---

## 🗺️ PART 0: Full AI Engineering Roadmap (11 Sections)

### 1. LLM Fundamentals & API Integration
- 🟢 Tokens, context window, temperature, hallucination
- ⚪ How LLMs are made (high level): transformer & attention, pre-training → instruction tuning → RLHF
- ⚪ Other sampling parameters: `top_p`, `max_tokens`, stop sequences
- ⚪ Reasoning / "thinking" models: when extra cost & latency is justified
- ⚪ Model selection: quality vs latency vs cost, open-weight vs API models, German-language quality
- ⚪ API integration basics: streaming responses, timeouts, retries with exponential backoff, rate limits (429)
- ⚪ Token counting & cost estimation per request / per user / per month

### 2. Prompt Engineering & Structured Outputs
- 🟢 Few-shot prompting, XML tags, structured outputs (Pydantic / JSON schema)
- ⚪ System prompt vs user prompt: what goes where
- ⚪ Prompt templates & versioning (treat prompts like code: Git, changelog, tests)
- ⚪ Validation failures: valid JSON with wrong business content (`validate → retry → fallback`)
- ⚪ Long-context strategies: placement (start/end), summarizing older conversation turns

### 3. Embeddings & Vector Databases
- 🟢 Embeddings, Qdrant point (ID + vector + payload)
- ⚪ Similarity metrics: cosine vs dot product vs Euclidean, vector normalization
- ⚪ Approximate nearest neighbor search (HNSW index) and speed vs recall trade-off
- ⚪ Payload filters & multi-tenancy (filter by project, client, user permissions *before* returning results)
- ⚪ Choosing an embedding model: multilingual/German quality, dimensions, cost; re-embedding on model changes
- 🟢 Sparse vectors (BM25 / SPLADE) in Qdrant — **Completed 13 November 2026**

### 4. Document Ingestion & Chunking
- 🟢 Why chunk, recursive/Markdown heading chunking, chunk overlap
- ⚪ Parsing different formats: PDF, HTML, DOCX, issue tracker markup, Markdown wikis
- ⚪ Cleaning: removing navigation, footers, duplicate boilerplate
- ⚪ Metadata enrichment (title, URL, date, project, author, access rights) in the payload
- ⚪ Incremental sync: only re-index changed documents, handle **deletions** (no stale data)
- ⚪ Idempotent ingestion jobs (re-running the same job creates zero duplicates)

### 5. RAG (Retrieval-Augmented Generation)
- 🟢 RAG basics (Retrieve → Augment → Generate), RAG vs fine-tuning
- 🔨 Re-ranking with a cross-encoder (`FlashRank`): concept learned (including when it helps and when it cannot), not built yet
- 🔨 Hybrid search: dense + sparse/keyword merged with Reciprocal Rank Fusion (RRF) — concept learned 13 Nov 2026 (Qdrant `prefetch` + `fusion: rrf`), not built/measured yet
- 🟢 Query rewriting: turning a chat follow-up into a standalone search query; multi-query — **Completed 30 November 2026**
- 🟢 Context assembly: choosing `top_k`, ordering chunks, staying inside the token budget — **Completed 30 November 2026**
- 🟢 Source citations: every claim points to a chunk/URL; verify citations support the claim — **Completed 30 November 2026**
- 🟢 Handling uncertainty: answer "I don't know / not found in the docs" instead of guessing — **Completed 30 November 2026**

### 6. Evaluation (Core Skill for Measurable Improvements)
- 🟢 Golden dataset: real questions + expected source document
- 🟢 Retrieval metrics: `hit@k` and `MRR`
- 🟢 Retrieval vs answer evaluation: always evaluate retrieval first
- 🔨 Eval script + baseline numbers: concept learned, not built yet
- ⚪ Additional retrieval metrics: `recall@k`, `nDCG`
- ⚪ Answer metrics: faithfulness (grounded in sources), relevance, citation correctness
- ⚪ LLM-as-a-judge: how it works and where it is unreliable
- ⚪ Regression testing: run eval in CI before merging prompt/model/chunking changes
- ⚪ Comparing variants (A/B): baseline vs re-ranker vs hybrid in a single results table

### 7. Tool Calling, Agents & MCP
- 🟢 Tool / function calling flow, RAG (librarian) vs agent (executive assistant)
- 🟢 MCP concept (universal plug between AI clients and tools)
- 🔨 Router / dynamic tool filtering & composite tools — concept learned, not built yet
- ⚪ Good tool design: clear names & descriptions, small argument schemas, actionable error messages
- ⚪ The agent loop (agent harness): `max_steps`, stopping conditions, tool error handling
- ⚪ MCP in depth: transports (`stdio` vs Streamable HTTP), tools vs resources vs prompts
- ⚪ When multiple agents are actually justified (vs one strong agent + well-designed tools)

### 8. Security: AuthN, AuthZ & Prompt Injection ✅
- 🟢 Authentication for MCP servers (OAuth 2.1, API tokens), per-user identity — **Completed 30 November 2026**
- 🟢 Authorization: tools enforce the *user's* permissions in code — never trust the prompt — **Completed 30 November 2026**
- 🟢 Prompt injection: direct (user input) and indirect (malicious text inside tickets, wikis, or scraped pages) — **Completed 30 November 2026**
- 🟢 Defenses: least-privilege read-only tools, separating data from instructions (XML fencing), human approval for write actions — **Completed 30 November 2026**
- 🟢 Data protection: PII, DSGVO/GDPR, provider data boundaries, EU AI Act basics — **Completed 30 November 2026**

### 9. AI for SEO ▶ Current
- 🟢 Keyword cannibalization, semantic clustering, search intent, Information Gain (concepts)
- 🔨 Semantic keyword clustering — concept learned, not built yet
- 🔨 Search intent classifier — concept learned, not built yet
- ⚪ ▶ Clustering in practice: K-Means vs HDBSCAN, choosing clusters, judging cluster quality
- ⚪ Evaluating the intent classifier: labelled test set, accuracy, confusion matrix
- ⚪ Evidence-backed content workflow: every fact cited, fact-check step before publishing
- ⚪ SERP & competitor data: APIs vs scraping, `robots.txt`, legal limits

### 10. Production: Deployment, Reliability, Monitoring & Cost
- 🟢 Semantic caching & provider prompt caching (concepts)
- ⚪ Background jobs & queues for slow work (ingestion, clustering): Symfony Messenger / Celery / SQS
- ⚪ Observability: tracing every LLM call (prompt, response, tokens, latency) via Langfuse / OpenTelemetry
- ⚪ Cost monitoring: budgets, alerts, cost per feature
- ⚪ Reliability: fallback models, timeouts, graceful degradation when the LLM API is unavailable
- ⚪ Testing LLM apps: unit tests with mocked LLM, contract tests for tool schemas, eval tests
- ⚪ Deployment: Docker, secrets management, AWS options (ECS, Lambda, Bedrock)

### 11. Advanced (Only When Measurements Justify It)
- ⚪ Fine-tuning / LoRA basics
- ⚪ Self-hosted models (Ollama, vLLM), quantization
- ⚪ GraphRAG / knowledge graphs
- ⚪ Multimodal (images, layout-aware PDFs)

### 📍 Recommended Implementation Order
1. **Evaluation (Section 6)** → build a golden dataset and measure baseline `hit@3` / `MRR`.
2. **Re-ranker + Hybrid Search (Section 5)** → benchmark against the baseline.
3. **Citations & "I don't know" handling (Section 5)**.
4. **Security & Prompt Injection (Section 8)** → mandatory before expanding write-tools.
5. **SEO Clustering + Intent Classifier with Eval (Section 9)**.
6. **Production: observability, background jobs, cost (Section 10)**.
7. **Routing / Multi-Agent (Section 7)** → only when tool count measurably causes tool confusion or cost spikes.

---

## 🤖 PART 0b: Programme Phase 7 — Search, Reliable AI & MCP (Weeks 35–37)

> **AI as a Backend Specialization:** Integrating, securing, evaluating, and operating LLM features — not model training or data science.  
> **Gate:** Demonstrate measured usefulness against a baseline and prove every feature fails safely.  
> **Note:** These topics are being learned early alongside day-to-day AI assistant engineering.

### Week 35 — Search Systems: Lexical, Vector & Hybrid
**Fundamentals**
- ⚪ PostgreSQL full-text/trigram search
- 🟢 Inverted indexes and BM25 concepts
- ⚪ Facets and filters
- ⚪ OpenSearch/Elasticsearch only when PostgreSQL is insufficient
- 🔨 Search relevance evaluation (golden dataset, `hit@k`, `MRR` learned — eval script not built yet)

**Vector & Hybrid Search**
- ⚪ Dense embeddings in depth: bi-encoders, cosine vs dot product, dimensionality, normalisation (basics 🟢)
- ⚪ Multilingual Hugging Face / sentence-transformers (`multilingual-e5`, `bge-m3`), MTEB, self-hosted TEI for GDPR
- ⚪ `pgvector`: `vector` type, HNSW vs IVFFlat, distance operators, filtered queries, and when it suffices
- ⚪ Qdrant in depth: collections, payload indexes, filtered HNSW, named & sparse vectors, quantisation, snapshots (points & payloads 🟢)
- 🔨 Hybrid search: lexical + dense via RRF (concept 🔨); metadata pre-filtering by tenant/language/access rights (⚪)
- ⚪ ADR: PostgreSQL FTS vs `pgvector` vs Qdrant vs OpenSearch
- 🟢 Evaluation: `MRR` and `hit@k` · ⚪ `recall@k` and `nDCG` on a hand-labelled query set

🧪 **Capstone proof:** Hybrid document search in Qdrant with permission filters, 30–50 query labelled test set, and lexical vs dense vs hybrid table.

### Week 36 — Reliable LLM Integration
- 🟢 Structured outputs and schema validation (concept)
- ⚪ Streaming responses
- ⚪ Prompt/version management
- ⚪ Timeouts, retries, fallbacks, and budgets
- 🟢 Prompt injection and sensitive-data controls (concept)
- 🔨 Evaluation instead of subjective demos
- ⚪ LLM APIs: messages, system prompts, choosing models by cost/latency/quality (tool calling 🟢)
- ⚪ Sensitive-data redaction before prompts and in logs
- ⚪ Token and cost budgets per user/tenant with alerts
- ⚪ Safe failure handling: product remains usable when AI calls fail

🧪 **Capstone proof:** Evaluated assistance feature with cost, latency, and quality measurements.

### Week 37 — RAG, Agents & MCP Servers
**Fundamentals**
- 🟢 Embeddings, chunking, and retrieval
- 🟢 Hybrid retrieval concepts (🔨 build) and citations (🟢)
- ⚪ Agent/tool boundaries and approval points (RAG vs agent 🟢; human approval for writes 🟢)
- ⚪ MCP tools, resources, and transports (MCP concept 🟢)
- ⚪ Audit logs and least privilege (concepts 🟢)

**Production RAG**
- 🟢 Chunking: structure-aware (Markdown headings) and overlap
- ⚪ Chunking: parent/child chunks
- 🔨 Cross-encoder re-ranking (`FlashRank`)
- 🟢 Context budgeting & assembly
- ⚪ Permission-aware retrieval: Entra group claims → Qdrant payload filters
- ⚪ Citations, groundedness checks, and RAG evaluation with a regression set

**MCP Server Development**
- ⚪ Primitives: tools, resources, prompts; JSON-RPC lifecycle and capability negotiation
- ⚪ Transports: `stdio` for local clients vs Streamable HTTP for remote servers; sessions behind a load balancer
- ⚪ MCP server in PHP/Symfony (official PHP SDK) compared with TypeScript and Python SDKs
- ⚪ Authorization: OAuth 2.1 MCP model, protected-resource metadata, Entra ID as authorization server, per-user tokens
- ⚪ Tool sandboxing: strict JSON-schema inputs, read-only by default, approval for write tools, timeouts, output caps, egress allowlists, isolated containers, tool output treated as untrusted
- ⚪ MCP gateway pattern: authenticated entry point, verified user-context forwarding ([Week 10](LEARNING_ROADMAP.md#week-10--authentication-authorization--enterprise-identity)), rate limits, per-call audit log
- ⚪ Enterprise Claude integration: custom connectors in Claude Team/Enterprise, Claude Desktop/Code config, Anthropic API MCP connector, admin allowlisting

🧪 **Capstone proof:** Symfony MCP gateway exposing 3–5 tools to Claude over Streamable HTTP with Entra SSO, per-user permissions, write approval, audit log, evaluation set, and threat model.

### Optional — Advanced AI Operations (After Weeks 35–37)
- ⚪ Token and monetary cost accounting
- 🔨 Semantic and exact-response caching
- 🟢 Function/tool calling with strict schemas (concept)
- ⚪ Provider fallback and circuit breakers
- 🔨 Evaluation datasets and regression gates (golden dataset 🟢, CI regression gate ⚪)

---

## 📚 PART 1: Core AI Concepts (Mental Models & Analogies)

1. **🟢 LLM Fundamentals:** Next-token prediction engine (autocomplete at scale). Tokens ≈ 0.75 English words (German compounds take more). Context window = desk space. Temperature `0.0–0.2` for factual extraction, `0.8` for creative ideation. Hallucinations happen when ungrounded models guess instead of saying "I don't know."
2. **🟢 Embeddings & Qdrant:** Embedding models (`BAAI/bge-m3`) turn text into ~1,024-dimensional "meaning GPS coordinates." Each Qdrant point stores `ID + Vector + Payload` (text, URL, title, project, access rights for pre-filtering).
3. **🟢 RAG vs Fine-Tuning:** RAG = open-book exam (*Retrieve → Augment → Generate*) for fresh, private, cited facts. Fine-tuning teaches style/tone, not rapidly changing company data.
4. **🟢 Agents, Tools & MCP:** RAG is a passive librarian; an agent is an executive assistant running a controlled harness loop. The LLM only *proposes* a JSON tool call; the server validates, enforces user permissions, and executes. MCP is "USB-C for AI" — one universal tool server protocol.
5. **🟢 AI for SEO:** Prevent keyword cannibalization via semantic clustering (`bge-m3` + HDBSCAN), classify search intent (*Informational / Commercial / Transactional / Navigational*), and provide real **Information Gain** backed by RAG data.
6. **🟢 Prompt Engineering & Structured Outputs:** Few-shot examples, XML fencing (`<rules>`, `<untrusted_data>`), Pydantic/JSON Schema outputs + business-rule content validation.
7. **🟢 Re-Ranking (`FlashRank`):** Qdrant bi-encoder = fast scout (top 10–50 candidates); cross-encoder re-ranker = careful detective reading query + candidate side-by-side to surface the true top 3–5. Fixes low `MRR` when `hit@10` is already high.
8. **🟢 Smart Chunking & Overlap:** Recursive/Markdown heading chunking with 10–15% overlap ("roof tiles") prevents slicing facts across boundaries.
9. **🟢 Semantic Caching & Prompt Caching:** Semantic cache matches similar questions by vector (tune strict threshold; never cache user-specific or time-sensitive answers). Provider prompt caching discounts repeated static prefixes — place static system prompts and tool schemas first.
10. **🟢 Routers & Composite Tools:** Above 30–40 tools, prevent tool confusion and prompt bloat with dynamic gateway tool filtering or high-level composite tools (orchestrating predictable multi-API fetches in code). Only add routing when metrics justify it.
11. **🟢 Evaluation Basics:** Build a golden dataset of real questions + expected docs. Measure `hit@k` (is the right doc in top `k`?) and `MRR` (`avg(1 / rank)`). High `hit@3` + low `MRR` → add re-ranker. Low `hit@3` → fix chunking, hybrid search, or candidate count. Always inspect the MISS list.
12. **🟢 Sparse Vectors, BM25 & Hybrid Search (RRF):** BM25 catches exact IDs, client names, and error codes (`429`). Hybrid search runs dense + BM25 in Qdrant (`prefetch` + `fusion: "rrf"`, `score = Σ 1 / (60 + rank)`).
13. **🟢 Grounding, Citations, Query Rewriting & Context Assembly:** Rewrite follow-up questions into standalone search queries; cap context (`top_k = 3–5`, best chunks first); require verifiable `[Title](URL)` citations and explicit "Not found in docs" fallback.
14. **🟢 AI Security (AuthN, AuthZ & Prompt Injection):** AuthN (passport) vs AuthZ (room keycard). Enforce AuthZ in MCP server code + Qdrant payload filters, never in prompts. Defend against direct and indirect prompt injection using 4 locks: read-only defaults, human `[Confirm / Cancel]` approval for writes, XML data fencing, and DSGVO/GDPR data protection.

---

## 🚀 PART 2: Concrete Implementation Priorities

### Internal AI Assistant Pattern (Reference Architecture)
| Priority | Improvement | Architectural Impact |
| :--- | :--- | :--- |
| **High (first)** | Evaluation dataset + baseline (`hit@3`, `MRR`) | Required before tuning retrieval or prompts |
| **High** | Cross-encoder re-ranker (`FlashRank`) | Promotes true matches from top 20–50 into top 3–5 |
| **High** | Hybrid search (dense + BM25 sparse + RRF) | Captures exact ticket IDs, names, and error codes |
| **High** | Permission payload filters + prompt-injection defenses | Prevents data leaks and malicious indirect tool calls |
| **High** | Semantic caching for recurring FAQ queries | Cuts latency and cost on repeated non-sensitive queries |
| **Medium** | Gateway dynamic tool router & composite tools | Prevents prompt bloat and tool confusion at scale |
| **Medium** | Markdown heading chunking + Pydantic tool schemas | Preserves section context and eliminates parser crashes |
| **Medium** | LLM observability (tracing + cost) & prompt caching | Visibility into slow/expensive calls and lower token spend |

### AI SEO Platform Pattern
| Priority | Improvement | Implementation |
| :--- | :--- | :--- |
| **High** | Semantic keyword clustering | `bge-m3` embeddings + K-Means / HDBSCAN (one page per intent) |
| **High** | Search intent classifier + eval set | Few-shot prompt + Pydantic schema + confusion matrix |
| **High** | Information Gain RAG pipeline | Qdrant + SERP/competitor gap data with verified citations |
| **Medium** | Heading-based competitor chunking & SERP cache | HTML/Markdown `<h2>`/`<h3>` parser + cached SERP snapshots |
| **Medium** | Async background workers | Symfony Messenger / Celery / SQS with retries |

---

## 🎯 "Hot Seat" Quick Answers & Self-Test

- **Why RAG instead of fine-tuning?** Fine-tuning shapes tone and style; RAG delivers fresh facts, citations, and per-user access control.
- **Why MCP?** Universal protocol ("USB-C for AI") connecting any AI client to internal tools while keeping authorization in the MCP server.
- **Why a re-ranker?** Vector search retrieves fast rough candidates; a cross-encoder reads query + candidate together to rank the true best matches first (proven via `MRR` / `hit@3`).
- **How do you defend against prompt injection?** Treat retrieved content as untrusted data (`<untrusted_data>`), enforce permissions in server code, default to read-only tools, and require human approval for write actions.
- **Self-Test Drill:**
  1. Trace a query from user question → query rewrite → Qdrant hybrid search → re-ranker → grounded cited answer.
  2. Why does authorization belong in the MCP server and Qdrant payload filters, never in the system prompt?
  3. Explain `hit@3 = 90%, MRR = 0.4` vs `hit@3 = 40%` and what fix each requires.
  4. Calculate MRR for ranks `1, 1, 2, not found` → `(1.0 + 1.0 + 0.5 + 0) / 4 = 0.625`.
