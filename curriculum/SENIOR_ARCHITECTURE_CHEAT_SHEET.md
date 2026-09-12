# 🧠 System Architecture, Mobile Sync & AI Cheat Sheet

This reference contains the **core architectural trade-offs, mental models, decision matrices, and ADR patterns** used across the capstone product and technical interviews.

---

## 🎯 Quick Navigation

- [1. Database Selection Matrix](#1-database-selection-matrix)
- [2. Monolith vs Modular Monolith vs Microservices](#2-monolith-vs-modular-monolith-vs-microservices)
- [3. Caching Strategies & Invalidation](#3-caching-strategies--invalidation)
- [4. Message Queues vs Pub/Sub Systems](#4-message-queues-vs-pubsub-systems)
- [5. API Architecture: REST vs GraphQL vs gRPC](#5-api-architecture-rest-vs-graphql-vs-grpc)
- [6. CAP Theorem & Consistency Models](#6-cap-theorem--consistency-models)
- [7. Authentication & Token Security](#7-authentication--token-security)
- [8. Mobile Offline Sync & Conflict Resolution](#8-mobile-offline-sync--conflict-resolution)
- [9. AI / LLM Production Patterns & MCP](#9-ai--llm-production-patterns--mcp)
- [10. Architecture Decision Record (ADR) Template](#10-architecture-decision-record-adr-template)

---

## 1. Database Selection Matrix

| Database Type | Examples | Best For | Trade-offs / Limitations |
| :--- | :--- | :--- | :--- |
| **Relational (RDBMS)** | PostgreSQL, MySQL | Structured data, strict ACID transactions, complex joins, financial and audit records. | Vertical scale limit; horizontal write scale requires sharding. |
| **In-Memory Cache** | Redis, KeyDB | High-throughput sub-millisecond reads, session storage, rate limiting, queues. | Volatile without disk persistence; expensive RAM storage. |
| **Search Engine** | PostgreSQL Trigram / OpenSearch | Full-text search, multi-faceted filtering, fuzzy matching, log aggregation. | Eventual consistency, write-heavy indexing overhead. |
| **Vector Database** | pgvector (PostgreSQL), Qdrant | Semantic similarity search, document embeddings, RAG pipelines. | Requires vector indexing (HNSW / IVFFlat); memory intensive. |
| **Document / NoSQL** | MongoDB, DynamoDB | Rapid prototyping, polymorphic schemas, high write throughput. | Lack of strict relational integrity; potential data duplication. |

> 💡 **Architectural Rule:** Default to **PostgreSQL** with `pg_trgm` and `pgvector` until dedicated search clusters are justified by measurable load.

---

## 2. Monolith vs Modular Monolith vs Microservices

```
┌─────────────────────────┐     ┌─────────────────────────┐     ┌─────────────────────────┐
│   Standard Monolith     │     │    Modular Monolith     │     │      Microservices      │
│  All code tightly coupled│ ──> │ Discrete domain modules │ ──> │ Distributed services    │
│  Single database schema │     │ Strict interface borders│     │ Separate DBs per service│
└─────────────────────────┘     └─────────────────────────┘     └─────────────────────────┘
```

* **Modular Monolith (Recommended for 95% of applications):**
  - Single deployable artifact, but code is separated into isolated bounded contexts (`FormContext`, `SubmissionContext`, `AiContext`) with strict DTO boundaries.
  - *Benefits:* Zero network latency between domains, simple ACID transactions, trivial local setup, fast refactoring.
* **Microservices (Only for massive multi-team organizational scale):**
  - 50+ independent engineers requiring decoupled release cycles.
  - *Costs:* Network latency, distributed transactions (Sagas), eventual consistency, complex Kubernetes orchestration.

---

## 3. Caching Strategies & Invalidation

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 1. Cache-Aside (Lazy Loading):                                                         │
│    App checks Cache -> Miss -> Reads DB -> Stores in Cache -> Returns data.           │
│    Best For: Read-heavy workloads with unpredictable access patterns.                  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 2. Write-Through:                                                                      │
│    App writes to Cache -> Cache synchronously writes to DB -> Data is always synced.   │
│    Best For: Strict consistency requirements. Slower writes.                           │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 3. Write-Behind (Write-Back):                                                          │
│    App writes to Cache -> Instant ACK -> Background worker batches writes to DB.       │
│    Best For: High-frequency counters and telemetry. Risk of data loss on crash.       │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Cache Invalidation Patterns
1. **TTL (Time to Live):** Automatic expiration (e.g., 5 min). Simple, tolerates small staleness windows.
2. **Event-Driven Purging:** When an entity changes, dispatch an event that evicts `cache.delete("form_{$id}")`.
3. **Cache Tagging:** Group related cache entries (e.g., `tag:forms`) and invalidate the entire tag on updates.

---

## 4. Message Queues vs Pub/Sub Systems

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ Message Queue (Point-to-Point):                                                        │
│ [Producer] ──> [Queue: task_queue] ──> [Worker 1] (Only ONE worker processes each job) │
│ Best For: Background jobs, AI evaluation, image processing, webhook delivery.          │
│ Tools: Symfony Messenger, RabbitMQ, SQS, Redis Stream.                                 │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Pub/Sub (Publish-Subscribe / Fan-out):                                                 │
│ [Publisher] ──> [Topic: form_submitted] ──┬─> [Subscriber: Email Service]              │
│                                           ├─> [Subscriber: AI Summary Service]         │
│                                           └─> [Subscriber: Analytics Service]          │
│ Best For: Event broadcasting to multiple decoupled consumers.                          │
│ Tools: Kafka, Redis Pub/Sub, AWS SNS.                                                  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. API Architecture: REST vs GraphQL vs gRPC

| Criteria | REST (API Platform / OpenAPI) | GraphQL | gRPC |
| :--- | :--- | :--- | :--- |
| **Protocol** | HTTP/1.1 or HTTP/2 (JSON) | HTTP (JSON) | HTTP/2 (Protobuf binary) |
| **Contract** | OpenAPI 3.0 / JSON Schema | GraphQL Schema | `.proto` definitions |
| **Caching** | Native HTTP (`Cache-Control`, ETag, CDN) | Challenging at HTTP layer | Custom RPC cache |
| **Client Code** | Auto-generated TypeScript types | Auto-generated queries | Auto-generated stubs |
| **Best For** | Public APIs, Mobile Clients, CRUD Web | Complex dashboards with deep relations | High-speed internal microservices |

---

## 6. CAP Theorem & Consistency Models

In any distributed data store, you can only guarantee **two out of three**:

```
                 Consistency (C)
                 /             \
                /   Trade-off   \
               /                 \
  Availability (A) ──────────── Partition Tolerance (P)
```

1. **CP (Consistency + Partition Tolerance):** On network partition, reject writes until nodes synchronize (e.g., PostgreSQL primary-replica with sync replication, etcd).
2. **AP (Availability + Partition Tolerance):** On network partition, accept reads and writes; reconcile differences later via *Eventual Consistency* (e.g., DynamoDB, Cassandra, offline mobile clients).

---

## 7. Authentication & Token Security

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 🌐 Web Client (Nuxt 3):                                                                │
│ • Short-lived Access Token (15 min) in memory or short-lived Cookie.                   │
│ • Rotated Refresh Token in an `httpOnly`, `secure`, `SameSite=Strict` Cookie.          │
│ • Eliminates XSS token theft and defends against CSRF.                                 │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 📱 Mobile Client (React Native / Expo):                                                │
│ • Access & Refresh tokens stored securely in hardware-backed keychain:                 │
│   - iOS: Keychain Services via `expo-secure-store`.                                    │
│   - Android: EncryptedSharedPreferences via KeyStore.                                  │
│ • Never store sensitive tokens in plain `AsyncStorage`.                                │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 8. Mobile Offline Sync & Conflict Resolution

When mobile apps create or edit submissions without internet connectivity:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        OFFLINE SYNC ARCHITECTURE                                       │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Local Persistence:                                                                  │
│    Form drafts & queued actions saved locally (SQLite / WatermelonDB / local state).   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 2. Idempotency Key:                                                                    │
│    Every offline submission generates a UUID `idempotency_key` before sending.         │
│    If the network drops during POST, resending with the same key avoids duplicate rows.│
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 3. Conflict Resolution Strategies:                                                     │
│    • Last-Write-Wins (LWW): Highest server timestamp wins (simple, risk of overwrite). │
│    • Client Invariant Merging: Field-level merging where untouched fields persist.     │
│    • Manual Conflict Flag: Server flags `409 Conflict`, client prompts user to choose. │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 9. AI / LLM Production Patterns & MCP

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 1. Enforced JSON Schema Output:                                                        │
│    Never parse raw markdown with regex. Use structured output APIs / JSON schemas.     │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 2. Streaming Responses via SSE (Server-Sent Events):                                   │
│    Stream tokens directly to Nuxt / React Native UI to maintain <1s perceived latency. │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 3. Evaluation over Demos:                                                              │
│    Evaluate LLM features with a fixed test set: track accuracy, latency, and cost ($). │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 4. Model Context Protocol (MCP):                                                       │
│    • Standardized client-server protocol connecting AI models to domain tools & data.  │
│    • Prompts: Pre-defined user workflows.                                              │
│    • Resources: Structured context (form definitions, user history).                   │
│    • Tools: Executable functions with human-in-the-loop approval gates.                │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 10. Architecture Decision Record (ADR) Template

Store ADRs in `docs/adr/ADR-XXX-[title].md`:

```markdown
# ADR-001: [Decision Title]

## Status
[Proposed | Accepted | Superseded | Deprecated] — Date: YYYY-MM-DD

## Context
What problem are we solving? What are the technical or business constraints?

## Decision
What architecture or pattern are we choosing?

## Rationale & Alternatives Considered
- **Option A (Chosen):** Why it fits our requirements.
- **Option B (Rejected):** Why it was not selected (e.g., complexity, latency).

## Consequences
- **Positive:** What advantages do we gain?
- **Negative / Trade-offs:** What added complexity, maintenance, or trade-offs must we manage?
```
