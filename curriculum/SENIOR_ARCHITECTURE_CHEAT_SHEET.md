# 🧠 Senior Architecture & System Design Cheat Sheet

This reference contains the **top architectural trade-offs, mental models, and decision matrices** tested in Senior Engineer and Solutions Architect interviews.

---

## 🎯 Quick Navigation

- [1. Database Selection Matrix](#1-database-selection-matrix)
- [2. Monolith vs Modular Monolith vs Microservices](#2-monolith-vs-modular-monolith-vs-microservices)
- [3. Caching Strategies & Invalidation](#3-caching-strategies--invalidation)
- [4. Message Queues vs Pub/Sub Systems](#4-message-queues-vs-pubsub-systems)
- [5. API Architecture: REST vs GraphQL vs gRPC](#5-api-architecture-rest-vs-graphql-vs-grpc)
- [6. CAP Theorem & Consistency Models](#6-cap-theorem--consistency-models)
- [7. Authentication: JWT vs Stateful Sessions](#7-authentication-jwt-vs-stateful-sessions)

---

## 1. Database Selection Matrix

| Database Type | Examples | Best For | Trade-offs / Limitations |
| :--- | :--- | :--- | :--- |
| **Relational (RDBMS)** | PostgreSQL, MySQL, MariaDB | Structured data, strict ACID transactions, complex relational queries, financial records. | Harder to scale horizontally (write scale requires sharding). |
| **In-Memory Cache** | Redis, KeyDB, Memcached | High-throughput sub-millisecond reads, session storage, rate limiting, leaderboards. | Expensive RAM memory, volatile without disk persistence configuration. |
| **Search Engine** | OpenSearch, Elasticsearch, Meilisearch | Full-text search, multi-faceted filtering, fuzzy matching, log aggregation. | Eventual consistency, write-heavy overhead, higher resource usage. |
| **Vector Database** | pgvector (Postgres), Qdrant, Chroma | Semantic search, AI embeddings, RAG similarity search. | Requires vector indexing (HNSW / IVFFlat), high CPU/RAM during indexing. |
| **Document / NoSQL** | MongoDB, DynamoDB | Rapid prototyping, polymorphic/schema-less data, high write throughput. | Lack of native complex multi-table joins, potential data duplication. |

> 💡 **Architect's Rule of Thumb:** Start with **PostgreSQL** by default. Use **Redis** for caching hot queries and rate limiting. Introduce **OpenSearch** only when faceted text search becomes a core business requirement.

---

## 2. Monolith vs Modular Monolith vs Microservices

```
┌─────────────────────────┐     ┌─────────────────────────┐     ┌─────────────────────────┐
│   Standard Monolith     │     │    Modular Monolith     │     │      Microservices      │
│  All code tightly coupled│ ──> │ Discrete domain modules │ ──> │ Distributed services    │
│  Single database schema │     │ Strict interface borders│     │ Separate DBs per service│
└─────────────────────────┘     └─────────────────────────┘     └─────────────────────────┘
```

### When to choose what

* **Choose Modular Monolith (Recommended for 90% of enterprise apps):**
  - Single codebase and single deployment, but code is separated into isolated domain modules (e.g. `BillingModule`, `UserModule`, `InventoryModule`) with strict interfaces.
  - *Benefits:* Zero network latency between modules, simple ACID transactions, trivial local development, easy refactoring.
- **Choose Microservices (Only when organizational scale forces it):**
  - Multiple independent engineering teams (50+ developers) needing to deploy independently without coordination.
  - *Costs:* Network latency, distributed transactions (Saga pattern), eventual consistency, complex Kubernetes/DevOps overhead.

---

## 3. Caching Strategies & Invalidation

> *"There are only two hard things in Computer Science: cache invalidation and naming things." — Phil Karlton*

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 1. Cache-Aside (Lazy Loading):                                                         │
│    App looks in Cache. If Miss -> Queries DB -> Writes to Cache -> Returns data.       │
│    Best For: Read-heavy workloads with unpredictable access patterns.                  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 2. Write-Through:                                                                      │
│    App writes to Cache -> Cache immediately writes to DB -> Data is always consistent. │
│    Best For: Critical data that must not be stale. Slower writes.                      │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 3. Write-Behind (Write-Back):                                                          │
│    App writes to Cache -> Acknowledged instantly -> Async worker batches writes to DB. │
│    Best For: Ultra high-throughput writes (e.g., click tracking, view counters).       │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Cache Invalidation Patterns

1. **TTL (Time to Live):** Automatic expiration (e.g., 5 minutes). Simple, but tolerates small periods of stale data.
2. **Event-Driven Purging:** When a record updates, dispatch an event that runs `Redis::del("user:{$id}")`.
3. **Cache Tagging:** Group related cache keys (e.g., `tag:news`) and flush the entire tag on updates.

---

## 4. Message Queues vs Pub/Sub Systems

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ Message Queue (Point-to-Point):                                                        │
│ [Producer] ──> [Queue: task_queue] ──> [Worker 1] (or Worker 2, but only ONE gets it)  │
│ Best For: Background jobs, sending emails, PDF generation, order processing.          │
│ Tools: Symfony Messenger, RabbitMQ, SQS, Redis Queue.                                  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Pub/Sub (Publish-Subscribe / Fan-out):                                                 │
│ [Publisher] ──> [Topic: user_registered] ──┬─> [Subscriber: Email Service]             │
│                                            └─> [Subscriber: Analytics Service]         │
│ Best For: Event-driven notifications, real-time broadcasts.                            │
│ Tools: Kafka, Redis Pub/Sub, AWS SNS.                                                  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. API Architecture: REST vs GraphQL vs gRPC

| Criteria | REST (OpenAPI) | GraphQL | gRPC |
| :--- | :--- | :--- | :--- |
| **Protocol** | HTTP/1.1 or HTTP/2 (JSON) | HTTP (JSON) | HTTP/2 (Protocol Buffers) |
| **Data Fetching** | Fixed endpoints (risk of over/under-fetching) | Client requests exact fields needed | Predefined RPC contracts |
| **Caching** | Native HTTP caching (`ETag`, CDN) | Difficult to cache at HTTP layer | Custom caching |
| **Best Used For** | Public APIs, Standard Web Apps, CMS | Complex frontend dashboards with nested data | Microservice-to-microservice low latency |

---

## 6. CAP Theorem & Consistency Models

In a distributed data store, you can only guarantee **two out of three**:

```
                 Consistency (C)
                 /             \
                /   Trade-off   \
               /                 \
  Availability (A) ──────────── Partition Tolerance (P)
```

1. **CP (Consistency + Partition Tolerance):** If a network split occurs, reject writes until data is synchronized (e.g., Traditional RDBMS clusters, MongoDB with majority write concern).
2. **AP (Availability + Partition Tolerance):** If a network split occurs, keep accepting reads and writes; reconcile data later with *Eventual Consistency* (e.g., Cassandra, DynamoDB, DNS).

---

## 7. Authentication: JWT vs Stateful Sessions

| Metric | Stateful Server Sessions | Stateless JWT (JSON Web Tokens) |
| :--- | :--- | :--- |
| **Storage** | Session ID in cookie, data in Redis/DB | Entire token stored on client |
| **Revocation** | Instant (delete key from Redis) | Difficult (requires token blacklist in Redis) |
| **Scalability** | Requires centralized Redis session store | Completely stateless across servers |
| **Best For** | Monolithic / First-party Web Apps | Decoupled SPAs, Mobile Apps, Multi-service APIs |

> 💡 **Senior Best Practice:** Use **Short-Lived Access Tokens (15 min)** paired with a **Rotated Refresh Token stored in an `httpOnly`, `secure`, `SameSite=Strict` Cookie**.
