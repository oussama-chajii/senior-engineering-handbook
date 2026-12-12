# 🏢 Phase 9 — Enterprise Business Applications, AI & Dynamics 365 Integration

**Back to:** [README.md](../README.md) · [LEARNING_ROADMAP.md](LEARNING_ROADMAP.md)  
**Duration:** 8–10 focused weeks · **Status:** 🔒 **Future — blocked by prerequisites**

> **Scheduling Rule:** This is **not** an active track until every item in the unlock checklist below is complete. Once unlocked, it runs at **4h/week** (Wed, Sat) alongside Backend/Cloud/AI at **8h/week** (Mon, Tue, Thu, Fri). Backend remains the top priority.

**Goal:** Connect Symfony applications to Microsoft Dynamics 365 / Dataverse safely and reliably using existing backend, messaging, and cloud skills.  
**Phase Gate:** The [Symfony ↔ Dataverse capstone integration](CAPSTONE_ARCHITECTURE.md#-future-extension--symfony-ai-application-assistant--dynamics-365--dataverse-) runs end to end with tested success, retry, dead-letter, and duplicate-handling paths.

---

## 🔐 Unlock Checklist — Prerequisites

Tick each item when the matching Core week or AWS section is finished.

### Backend Milestones
- [x] Mutation testing (Week 2)
- [x] SOLID (Week 3)
- [ ] Useful design patterns (Week 4)
- [ ] DDD (Week 5)
- [ ] Hexagonal architecture (Week 6)
- [ ] Symfony request lifecycle and dependency injection (Week 7)
- [ ] Doctrine and PostgreSQL (Week 8)
- [ ] REST and API Platform (Week 9)
- [ ] Authentication and authorization (Week 10)
- [ ] Messenger, retries, and idempotency (Week 11)
- [ ] Production testing and security (Weeks 13–14)

### AWS Foundations
- [ ] IAM
- [ ] EC2
- [ ] Storage (EBS / EFS)
- [ ] Load balancing (ELB / Auto Scaling)
- [ ] RDS
- [ ] S3
- [ ] VPC
- [ ] SQS
- [ ] ECS / Fargate
- [ ] CloudWatch

---

## Module 1 — Business-Process Fundamentals (~1 week)
*Integration work starts with the business process, not the API. Builds on Week 5 DDD ubiquitous language & bounded contexts.*
- [ ] Accounts, contacts, leads, and opportunities
- [ ] Customer-service cases
- [ ] Lead-to-cash
- [ ] Order-to-cash
- [ ] Procure-to-pay (overview only)
- [ ] Roles, approvals, and audit history
- [ ] Translating business requirements into technical workflows

## Module 2 — C# and .NET Essentials for a PHP Developer (~2 weeks)
*Focused strictly on Dynamics and integration engineering — not a full C# course.*
- [ ] Classes and interfaces
- [ ] Dependency injection
- [ ] Nullable types
- [ ] Exceptions
- [ ] LINQ
- [ ] `async` / `await`
- [ ] HTTP clients and JSON
- [ ] Unit testing
- [ ] Basic ASP.NET Core concepts

**PHP → C# Mental Map:** interfaces + constructor injection ≈ Symfony services · `xUnit` ≈ PHPUnit · `HttpClient` ≈ Symfony HttpClient · `System.Text.Json` ≈ Symfony Serializer.  
**Tip:** Dataverse plugins target `.NET Framework 4.6.2`; external integration services use modern `.NET`.

## Module 3 — Dynamics 365 Sales & Dataverse (~1–2 weeks)
*Builds on Week 8 Doctrine entities and relations. Practise in a free Power Apps Developer Plan environment.*
- [ ] Accounts, contacts, leads, opportunities, and cases
- [ ] Dataverse tables, columns, and relationships
- [ ] Model-driven applications
- [ ] Forms and views
- [ ] Business rules
- [ ] Security roles
- [ ] Environments
- [ ] Solutions and environment variables

## Module 4 — Dataverse Development (~2 weeks)
*Builds on Week 7 Symfony events/subscribers and Week 9 REST/API Platform.*
- [ ] Dataverse Web API
- [ ] OData queries (`$select`, `$filter`, `$expand`, paging)
- [ ] C# plugins
- [ ] Plugin execution pipeline (`PreValidation`, `PreOperation`, `PostOperation`; sync vs async)
- [ ] Pre-images and post-images
- [ ] Custom APIs
- [ ] Webhooks
- [ ] Power Automate (and when code is the better choice)
- [ ] API limits and error handling (HTTP `429` + `Retry-After`)

## Module 5 — Security and Identity (~1 week)
*Builds on Week 10 enterprise identity and Week 25 secrets management.*
- [ ] Microsoft Entra ID
- [ ] OAuth 2.0 Client Credentials flow (server-to-server)
- [ ] Application registrations and Dataverse application users
- [ ] Least-privilege access & Dataverse security roles
- [ ] Secure secret management
- [ ] Audit logging

## Module 6 — Reliable Enterprise Integration (~1 week)

| Topic | Existing Symfony Equivalent |
| :--- | :--- |
| Data mapping | DTOs and Serializer |
| Idempotency | Idempotent handlers + Dataverse upsert by alternate key |
| Retries & exponential backoff | Messenger retry strategy |
| Dead-letter queues | Messenger failure transport |
| Webhooks | Verified webhook endpoints (Week 11) |
| Conflict handling | Optimistic locking (Week 8) + Dataverse ETags |
| Synchronization status | Status column per record (`pending` / `synced` / `failed`) |
| Audit history | Audit log table + Dataverse auditing |
| Monitoring failed integrations | Logs, metrics, and CloudWatch alarms (Weeks 14, 31) |
| Protecting personal/sensitive data | GDPR data minimisation and log redaction |

- [ ] Can explain every row above with concrete Symfony and Dataverse examples

## Module 7 — Dynamics Application Lifecycle Management (ALM) (~1 week)
*Builds on Week 24 CI/CD and safe deployments.*
- [ ] Development, staging, and production environments
- [ ] Managed versus unmanaged solutions
- [ ] Solution versioning
- [ ] Connection references & environment variables
- [ ] Git source control for solutions
- [ ] CI/CD with GitHub Actions or Azure DevOps (Power Platform CLI)

---

## 🧭 Scope Boundary
- **Business Central** is only a conditional **second** Dynamics specialization — start it only for a concrete position or employer-sponsored training.
- **SAP and Odoo are not learning tracks.** Never attempt to learn multiple ERPs simultaneously.

## 📎 Official Microsoft References
- [Microsoft Dataverse Developer Guide](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/)
- [Dataverse Service Protection API Limits](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/api-limits)
- [Power Platform ALM](https://learn.microsoft.com/en-us/power-platform/alm/)
