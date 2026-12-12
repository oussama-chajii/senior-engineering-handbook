# ☁️ AWS Solutions Architect Associate (SAA-C03) — Companion Track

**Back to:** [README.md](../README.md) · [LEARNING_ROADMAP.md](LEARNING_ROADMAP.md)  
**Course:** [Ultimate AWS Certified Solutions Architect Associate 2026](https://www.udemy.com/course/aws-certified-solutions-architect-associate-saa-c03/) (33 sections · 397 lectures · ~27h)  
**Cadence:** 3h/week in parallel with Core roadmap · advances only after explicit **"I'm finished."**  
**Current Position:** ▶ **12%** · Stage 2 · Section 6 (Lectures 47–48 complete) · **Next: Lecture 49 — EC2 Placement Groups**

> **Exam Domain Weightings:** Design Secure Architectures **30%** · Design Resilient Architectures **26%** · Design High-Performing Architectures **24%** · Design Cost-Optimized Architectures **20%**.

---

## 🪜 14-Stage Alignment Map

| Stage | Udemy Focus | Core Weeks | Capstone Connection |
| :---: | :--- | :---: | :--- |
| 1 | Regions/AZs, account setup, budgets | 22, 25 | EU region (`eu-central-1`), MFA, and cost alarms |
| **2 ◀ now** | IAM, CLI, EC2, and purchasing models | 22, 25, 27 | Roles, instances, and On-Demand / Savings Plans / Spot decisions |
| 3 | ENIs, placement groups, EBS, EFS, AMIs | 27, 28 | Replaceable compute and durable-storage choices |
| 4 | ELB, Auto Scaling, and Route 53 | 26, 27, 31 | Stateless Symfony API, health checks, and DNS |
| 5 | RDS, Aurora, and ElastiCache | 8, 12, 28 | Doctrine/PostgreSQL availability and Redis caching |
| 6 | S3, CloudFront, and lifecycle policies | 14, 20, 28 | Private uploads, presigned URLs, CDN, and retention |
| 7 | VPC networking | 22, 26 | Public ALB with private application and database layers |
| 8 | SQS, SNS, EventBridge, Kinesis, Amazon MQ | 11, 13, 29 | Messenger queues, retries, and dead-letter handling |
| 9 | Lambda, API Gateway, DynamoDB, Step Functions | 9, 11, 27, 29 | Serverless vs Symfony container trade-offs |
| 10 | ECR, ECS/Fargate, EKS, App Runner | 23, 24, 27, 30 | Build, publish, and deploy the Symfony container |
| 11 | KMS, Secrets Manager, SSM, Cognito, WAF, Shield | 7, 10, 14, 25, 26 | Secrets, encryption, Entra federation, and edge protection |
| 12 | CloudWatch, CloudTrail, and Config | 14, 24, 31 | Logs, metrics, alarms, and audit history |
| 13 | HA, backups, migrations, and disaster recovery | 8, 14, 28, 29, 31 | RTO/RPO, restores, and failover drills |
| 14 | Well-Architected, cost, scenarios, and practice exams | 30, 31, 38–40 | Architecture review, ADRs, and exam/interview practice |

---

## 🎚️ Depth Priorities

- **Master & Implement:** IAM, EC2, VPC & security groups, ALB/ASG, S3, RDS PostgreSQL, ElastiCache, SQS, ECS/Fargate, CloudWatch, KMS, Secrets Manager, backups, and cost controls.
- **Implement Once:** Lambda, API Gateway, DynamoDB, SNS, EventBridge, CloudFront, Cognito, WAF, Route 53 routing policies, and RDS Proxy.
- **Exam Recognition First:** Specialised analytics/ML services, niche databases, complex hybrid networking, and deep EKS administration.

---

## 🔗 Core Roadmap Integration

| Core Range | AWS Connection |
| :--- | :--- |
| **Weeks 1–6** | Runtime behaviour for compute sizing; ports/adapters isolate AWS SDK code |
| **Weeks 7–10** | Secrets Manager/SSM, RDS, API Gateway JWT authorizers, ALB OIDC, Cognito/Identity Center federation with Entra ID, WAF, and IAM |
| **Weeks 11–14** | SQS/SNS/EventBridge, ElastiCache, provider tests, health checks, and backups |
| **Weeks 15–17** | S3/CloudFront media, ALB/WAF, and operational TYPO3 runbooks |
| **Weeks 18–21** | S3/CloudFront delivery, Cognito trade-offs, and API protection |
| **Weeks 22–31** | Direct AWS deployment, networking, data, IaC (Terraform), security, and operations |
| **Weeks 32–34** | OIDC/Cognito, presigned uploads, retries, and offline synchronization (optional) |
| **Weeks 35–37** | SQS ingestion, RDS `pgvector` baseline, self-hosted vs managed EU Qdrant, MCP gateway on ECS/Fargate, AI cost alarms |
| **Weeks 38–40** | Well-Architected review, DR, cost model, and system design interviews |

---

## 📎 Official References
- [AWS SAA-C03 Exam Guide (PDF)](https://docs.aws.amazon.com/pdfs/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.pdf)
- [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html)
