# 🧠 Technical Vocabulary & Phrases Cheat Sheet

**Back to:** [README.md](../README.md) · [AI_ENGINEERING_GUIDE.md](AI_ENGINEERING_GUIDE.md) · [LEARNING_ROADMAP.md](LEARNING_ROADMAP.md)  
**Updated:** 12 December 2026

A plain-language reference of every key technical term from Core PHP (Weeks 1–3) plus AI Engineering, RAG, MCP, Agent Harness, Evaluation, and Security — with everyday analogies and meeting-ready phrases.

---

## 1. Core LLM Terms (The Brain)

| Technical Word / Phrase | Simple Meaning | Everyday Analogy | Phrase to Keep in Mind |
| :--- | :--- | :--- | :--- |
| **LLM (Large Language Model)** | An AI model trained on billions of texts that predicts the next token (word piece). | **The world's smartest autocomplete.** | *"An LLM is great at reasoning and language, but it doesn't know our private facts without RAG."* |
| **Token** | Small chunks of letters/words an AI reads (1 token ≈ 0.75 English words; German compounds use more). | **Lego bricks** of text (you pay per brick). | *"We need to keep tool outputs concise so we don't burn through our token budget."* |
| **Context Window** | Maximum tokens (input + output) the AI can hold in a single request. | **The size of the AI's desk.** Too many pages and old ones fall off. | *"Instead of dumping entire documents into the context window, we retrieve only the top 5 chunks."* |
| **Temperature (`0.0` – `1.0`)** | Controls randomness (`0.0` = strict facts, `0.8` = creative). | **The Chef's creativity** (`0.0` = strict chemist; `0.8` = jazz chef). | *"For RAG and ticket extraction, we keep temperature near `0.0` for deterministic answers."* |
| **Hallucination** | Confidently inventing false facts or fake links instead of saying *"I don't know"*. | **An overconfident student** improvising in an oral exam. | *"To prevent hallucinations, we ground the model in retrieved chunks and require source citations."* |
| **System Prompt vs User Prompt** | **System Prompt** = permanent job rules set by developers; **User Prompt** = what the human types. | **Employee Contract** (System) vs **Customer Order** (User). | *"Rules and XML formatting belong in the system prompt; dynamic chat input belongs in the user prompt."* |

---

## 2. Embeddings, Qdrant & Search (The Memory & GPS)

| Technical Word / Phrase | Simple Meaning | Everyday Analogy | Phrase to Keep in Mind |
| :--- | :--- | :--- | :--- |
| **Dense Embedding (Vector)** | A list of ~1,024 numbers (e.g. `bge-m3`) representing the *meaning* of a text. | **Meaning GPS coordinates** in a supermarket. | *"We convert documentation chunks into dense embeddings so users can search by meaning in German or English."* |
| **Vector Database (Qdrant)** | A database built to store millions of vectors and find closest meaning matches in milliseconds. | **A GPS map database** finding the 5 nearest restaurants. | *"Qdrant stores our vectors alongside a metadata payload for permission filtering."* |
| **Qdrant Point (ID + Vector + Payload)** | One record: **ID** + **Vector** (search numbers) + **Payload** (text, URL, title, project, access rights). | **A hiker with GPS coordinates (Vector) wearing a backpack (Payload)** with the readable book. | *"You cannot reverse numbers back into text, so we store chunk text, URL, and project ID in the Qdrant payload."* |
| **Sparse Vector / BM25** | Keyword math scoring **exact word matches** (rare terms like `TICKET-2606` or error `429` score highest). | **The index at the back of a textbook** (exact terms, not meaning). | *"Pure vector search misses exact ticket IDs, so we combine it with BM25 sparse vectors."* |
| **Hybrid Search + RRF** | Running **Dense (meaning)** + **BM25 (exact keywords)** together and merging by rank (`1 / (60 + rank)`). | **Two Restaurant Critics** merging top-10 lists by rank position. | *"We use Hybrid Search with RRF in Qdrant to catch both semantic meaning and exact issue numbers."* |
| **Chunking & Overlap** | Splitting long docs by `## Headings` / paragraphs with a 10–15% repeated border (**Overlap**). | **Roof tiles** overlapping so facts on a cut line never fall through. | *"We use Markdown heading chunking with overlap so boundary facts aren't cut in half."* |

---

## 3. RAG & Advanced Retrieval (The Open-Book Exam)

| Technical Word / Phrase | Simple Meaning | Everyday Analogy | Phrase to Keep in Mind |
| :--- | :--- | :--- | :--- |
| **RAG (Retrieval-Augmented Generation)** | **Search first, answer second:** Fetch relevant chunks from Qdrant, paste into prompt, generate grounded answer. | **An Open-Book Exam.** | *"We use RAG instead of fine-tuning because tickets change every minute and we need live source citations."* |
| **Fine-Tuning** | Retraining model weights to change **tone, style, or format** (not for fast-changing facts). | **Sending a chef to culinary school** to learn a cooking style. | *"Fine-tuning teaches a model how to speak; RAG gives it fresh facts."* |
| **Bi-Encoder vs Cross-Encoder (Re-Ranker / `FlashRank`)** | **Bi-Encoder (Qdrant):** Fast scout grabbing top 30 candidates.<br>**Cross-Encoder:** Careful detective reading query + doc side-by-side to pick top 5. | **The Scout** + **The Hiring Manager / Detective**. | *"If `hit@10` is high but `MRR` is low, we add a Cross-Encoder Re-Ranker like FlashRank to push the best chunk to #1."* |
| **Query Rewriting** | Turning a follow-up (*"Who is the PM for it?"*) into a complete standalone query (*"Project X manager"*) before Qdrant. | **A cashier translating** *"Do you have that in 42?"* into the exact SKU before calling the warehouse. | *"Without query rewriting, multi-turn follow-ups fail retrieval because Qdrant has no chat history."* |
| **Context Assembly** | Selecting top 3–5 re-ranked chunks, deduplicating overlaps, and placing the strongest chunks first within token limits. | **Packing a 10 kg carry-on suitcase** — only essentials, no duplicates. | *"During context assembly, we cap chunks at `top_k=5` to avoid the 'lost in the middle' effect."* |
| **Grounding & Source Citations** | Backing every factual claim with `[Title](URL)` from retrieved chunks, or saying *"Not found in docs"*. | **A courtroom lawyer** citing only numbered exhibits on the table. | *"A RAG answer is trustworthy only when grounded with verifiable citations and explicit 'I don't know' handling."* |

---

## 4. Agents, Tools, Agent Harness & MCP (The Hands & Feet)

| Technical Word / Phrase | Simple Meaning | Everyday Analogy | Phrase to Keep in Mind |
| :--- | :--- | :--- | :--- |
| **Tool Calling (Function Calling)** | The LLM outputs a structured JSON tool request; **your server** validates and executes it and returns data. | **Filling out an order slip** — the waiter fetches the ingredient. | *"The LLM only proposes a tool call; our backend validates arguments and executes the real API call."* |
| **Agent vs RAG** | **RAG** reads passive docs. An **Agent** plans multiple steps, calls tools, checks results, and loops. | **RAG = Librarian.** **Agent = Executive Assistant.** | *"Use simple RAG for Q&A; use an agent loop when tasks need multi-step tool calls."* |
| **Agent Harness (Agent Loop / Runtime)** | The software runtime around the LLM managing `Think → Call Tool → Read → Repeat`, `max_steps`, timeouts, permissions, and approval gates. | **The harness, saddle, and reins on a racehorse** keeping power safely on track. | *"The LLM is just the model; the Agent Harness enforces max iterations, sandboxing, retries, and human approval."* |
| **MCP (Model Context Protocol)** | Open standard letting any AI client connect to any tool server using one universal protocol. | **USB-C for AI.** | *"We expose internal tools via an MCP server so any AI client can connect without custom glue code."* |
| **Composite Tool** | One high-level MCP tool calling 4–5 APIs internally in code instead of 5 separate LLM round-trips. | **A Combo Meal button (#1)** on a cash register. | *"Composite tools cut latency, tokens, and tool confusion by orchestrating predictable multi-API fetches in code."* |
| **Tool Router / Dynamic Filtering** | A gateway gatekeeper showing the LLM only the 3–5 tools relevant to the current question. | **A hospital triage nurse** sending you straight to the right specialist. | *"Past 30–40 tools, a router prevents prompt bloat and tool confusion."* |
| **Structured Outputs (Pydantic / JSON Schema)** | Forcing valid JSON matching a strict schema instead of free text. | **A tax form with strict boxes.** | *"We enforce JSON schemas on structured outputs, then validate business content in code."* |

---

## 5. Evaluation & Quality Metrics (The Thermometer)

| Technical Word / Phrase | Simple Meaning | Everyday Analogy | Phrase to Keep in Mind |
| :--- | :--- | :--- | :--- |
| **Golden Dataset** | 30–50 **real** user questions paired with the exact expected document ID / facts. | **An official driving test route** with an answer key. | *"We never tune RAG by gut feeling; we benchmark every change against our Golden Dataset."* |
| **`hit@k` (e.g., `hit@3`)** | Percentage of questions where the right document appears anywhere in the top `k` results. | *"Is the right book somewhere in the stack of 3?"* | *"Baseline `hit@3` is 62%; adding Hybrid Search pushed `hit@3` to 81%."* |
| **MRR (Mean Reciprocal Rank)** | How high the right doc ranks (`1st = 1.0`, `2nd = 0.5`, `3rd = 0.33`, missing = `0`). | *"Is the right book on top of the pile or buried at the bottom?"* | *"High `hit@3` with low `MRR` signals we need a re-ranker."* |
| **Faithfulness vs Answer Relevance** | **Faithfulness:** Every claim comes strictly from retrieved chunks.<br>**Relevance:** Answer actually addresses the question. | **Faithfulness:** Only real ingredients from the table.<br>**Relevance:** The dish the customer ordered. | *"Evaluate retrieval first (`hit@3`, `MRR`), then generation (`Faithfulness`, `Answer Relevance`)."* |
| **LLM-as-a-Judge** | A strict rubric-guided judge prompt scoring faithfulness/relevance across a test set. | **A grading assistant** checking 50 essays against a rubric. | *"Use deterministic code assertions for URLs/IDs and LLM-as-a-Judge for semantic faithfulness."* |

---

## 6. Security, Caching & Production (The Armor & Budget)

| Technical Word / Phrase | Simple Meaning | Everyday Analogy | Phrase to Keep in Mind |
| :--- | :--- | :--- | :--- |
| **AuthN vs AuthZ** | **AuthN:** Who are you? (Login/SSO).<br>**AuthZ:** What data/tools may you access? | **Passport at check-in (AuthN)** vs **Keycard for Room 302 (AuthZ)**. | *"Authorization must be enforced in the MCP server and Qdrant payload filters, never in the system prompt."* |
| **Direct vs Indirect Prompt Injection** | **Direct:** User tries to override rules.<br>**Indirect:** Malicious instructions hidden inside a ticket, email, or webpage. | **Direct:** Sweet-talking the cashier.<br>**Indirect:** A poisoned letter hidden in the inbox pile. | *"Defend against indirect prompt injection by treating retrieved text as untrusted data, defaulting to read-only tools, and gating writes with human approval."* |
| **Semantic Cache vs Prompt Caching** | **Semantic Cache:** Reusing saved answers in Qdrant for near-identical questions.<br>**Prompt Caching:** Provider discount on repeated static prompt prefixes. | **Semantic Cache:** Photocopying yesterday's FAQ.<br>**Prompt Caching:** Keeping the instruction manual open on the counter. | *"Put static system instructions and tool schemas first to maximize provider prompt caching."* |

---

## 7. Core PHP & Architecture Phrases (Weeks 1–4)

| Technical Word / Phrase | Simple Meaning | Everyday Analogy | Phrase to Keep in Mind |
| :--- | :--- | :--- | :--- |
| **Value Object (`readonly`)** | Small immutable object defined by value (`EmailAddress`, `Money`), self-validating in the constructor. | **A €10 banknote** — you replace it instead of erasing the number. | *"Value objects guarantee valid state at creation and stop invalid primitives leaking into the domain."* |
| **Stub vs Mock vs Fake** | **Stub:** Returns canned data (`createStub()`).<br>**Mock:** Verifies calls (`expects(once())`).<br>**Fake:** Working lightweight implementation (`InMemoryUserRepository`). | **Stub:** Static dummy.<br>**Mock:** Sensor dummy.<br>**Fake:** Indoor go-kart engine. | *"Use stubs to test returned state, mocks to verify interactions, and fakes for fast in-memory repositories."* |
| **PHPStan vs PHP-CS-Fixer** | **PHPStan:** Finds type bugs/null issues without executing code.<br>**PHP-CS-Fixer:** Enforces formatting (`@Symfony`). | **PHPStan = Building Inspector.**<br>**PHP-CS-Fixer = Painter.** | *"Fix the real type issue PHPStan reports rather than suppressing it; let PHP-CS-Fixer handle style."* |
| **Mutation Testing** | Injecting tiny code bugs (`>` → `>=`) to test whether PHPUnit assertions fail ("kill the mutant"). | **Testing a smoke alarm** with real smoke. | *"Line coverage only proves code executed; mutation testing proves assertions catch bugs."* |
| **SOLID & Dependency Injection (DI)** | Passing dependencies via `__construct(LoggerInterface $logger)` instead of calling `new FileLogger()` inside. | **A standard wall socket** instead of hard-wiring a lamp to a power plant. | *"Depend on interfaces and inject dependencies through the constructor so implementations stay swappable and testable."* |
| **Strategy & Factory** | **Strategy:** different classes doing the same job behind one interface.<br>**Factory:** one helper picking and returning the right Strategy. | **Google Maps route mode** (Car/Bike/Walk) + **hotel reception** calling the right car. | *"We pick Gemini or Ollama at runtime using a Factory wired with Symfony `#[AutowireIterator]`."* |
| **Adapter vs. Decorator** | **Adapter:** translates a **different** vendor SDK interface into your clean interface.<br>**Decorator:** wraps the **same** interface to add logging or caching. | **Travel plug adapter** (translates) vs. **warm sleeve on a coffee cup** (same cup, extra layer). | *"We isolate each AI SDK behind an Adapter and add logging or caching around it with a Decorator."* |
| **Rethrowing Exceptions (`throw $e;`)** | After logging an error inside `catch`, re-sending the error upward so the caller or queue worker knows it failed. | **Waiter telling the kitchen** the plate broke instead of bringing an empty plate and saying *"All done!"* | *"A logging Decorator must log the failure and rethrow `$e` so Messenger retries and fallbacks still trigger."* |
