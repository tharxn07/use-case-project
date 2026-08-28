const bcrypt = require('bcryptjs');

const getHashedPassword = (password) => {
  return bcrypt.hashSync(password, 10);
};

const initialUsers = [
  {
    _id: 'user-001',
    name: 'Sarah Jenkins',
    email: 'admin@enterprise.internal',
    password: getHashedPassword('Admin@123456'),
    role: 'admin',
    department: 'Security & Governance',
    title: 'Chief Information Security Officer & Admin',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date('2026-01-10T08:00:00Z')
  },
  {
    _id: 'user-002',
    name: 'Alex Rivera',
    email: 'editor@enterprise.internal',
    password: getHashedPassword('Editor@123456'),
    role: 'editor',
    department: 'Engineering',
    title: 'Principal Systems Architect & Technical Lead',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date('2026-01-15T09:30:00Z')
  },
  {
    _id: 'user-003',
    name: 'Jordan Lee',
    email: 'viewer@enterprise.internal',
    password: getHashedPassword('Viewer@123456'),
    role: 'viewer',
    department: 'Product & Operations',
    title: 'Senior Product Operations Analyst',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date('2026-02-01T11:00:00Z')
  }
];

const initialDocuments = [
  {
    _id: 'doc-001',
    title: 'Enterprise Microservices Architecture Specification & Service Mesh Guidelines',
    slug: 'enterprise-microservices-architecture-specification',
    type: 'document',
    classification: 'Internal',
    category: 'Architecture',
    department: 'Engineering',
    summary: 'Core architectural guidelines for developing, deploying, and maintaining microservices using Istio Service Mesh, gRPC inter-service communication, and distributed tracing.',
    content: `# Enterprise Microservices Architecture Specification

## 1. Executive Summary
This document establishes the enterprise standards for designing, building, and deploying microservices across all engineering units. It governs synchronous & asynchronous communication, data isolation, resilience patterns, and observability.

## 2. Architectural Pillars
- **Decoupled Datastores**: Each microservice strictly owns its operational database. Direct cross-database joins are prohibited.
- **Service Mesh (Istio)**: In-mesh mTLS v1.3 encryption is mandatory for all east-west network traffic.
- **Resilience Engineering**: Circuit breakers, exponential backoff retries with jitter, and dead-letter queues must be configured on all message buses.

## 3. Communication Protocols
| Interaction Type | Standard Protocol | Format / Schema |
| :--- | :--- | :--- |
| **Internal East-West (Sync)** | gRPC over HTTP/2 | Protocol Buffers v3 |
| **Internal East-West (Async)** | Apache Kafka / EventBridge | CloudEvents v1.0 (JSON/Avro) |
| **Edge North-South (Public)** | REST / GraphQL | OpenAPI 3.1 Specification |

## 4. Observability Requirements
Every service must implement the OpenTelemetry SDK (OTel):
1. **Correlation IDs**: Propagate \`X-Correlation-ID\` and \`traceparent\` (W3C format) on all outbound requests.
2. **Health Endpoints**: \`/healthz\` (liveness) and \`/readyz\` (readiness) probes.
3. **Structured Logging**: Emit logs as JSON with severity, service name, timestamp, and span context.

## 5. Security & Secret Management
- Do not store plain credentials or connection strings in Git or environment configuration files.
- Inject secrets dynamically at runtime via HashiCorp Vault or Cloud Secret Manager sidecars.`,
    tags: ['Architecture', 'Microservices', 'gRPC', 'Istio', 'Kubernetes', 'OpenTelemetry'],
    author: {
      id: 'user-002',
      name: 'Alex Rivera',
      role: 'editor'
    },
    version: '2.1.0',
    versions: [
      {
        version: '1.0.0',
        updatedBy: 'Alex Rivera',
        updatedAt: new Date('2026-01-20T10:00:00Z'),
        changeLog: 'Initial draft of microservice guidelines.'
      },
      {
        version: '2.0.0',
        updatedBy: 'Alex Rivera',
        updatedAt: new Date('2026-02-05T14:30:00Z'),
        changeLog: 'Added Service Mesh mTLS and OTel distributed tracing requirements.'
      },
      {
        version: '2.1.0',
        updatedBy: 'Alex Rivera',
        updatedAt: new Date('2026-02-20T16:00:00Z'),
        changeLog: 'Clarified secrets injection via Vault sidecars.'
      }
    ],
    status: 'published',
    viewsCount: 428,
    bookmarksCount: 34,
    createdAt: new Date('2026-01-20T10:00:00Z'),
    updatedAt: new Date('2026-02-20T16:00:00Z')
  },
  {
    _id: 'doc-002',
    title: 'Zero-Trust Network Access (ZTNA) & Identity Governance Baseline',
    slug: 'zero-trust-network-access-identity-governance',
    type: 'document',
    classification: 'Confidential',
    category: 'Security',
    department: 'Security & Governance',
    summary: 'Standard operating policy for zero-trust network boundaries, Okta SSO, WebAuthn hardware keys, and continuous contextual authentication.',
    content: `# Zero-Trust Network Access (ZTNA) Baseline

## 1. Purpose & Scope
This policy mandates zero-trust architecture principles across all corporate networks, remote workstations, cloud VPCs, and third-party vendor integrations. Trust is never granted implicitly based on network location.

## 2. Core Tenets
1. **Explicit Verification**: Always authenticate and authorize based on all available data points (user identity, device posture, location, data sensitivity).
2. **Least Privilege Access**: Limit user access with Just-In-Time (JIT) and Just-Enough-Access (JEA) mechanisms.
3. **Assume Breach**: Segment networks, encrypt end-to-end, and continuously audit telemetry.

## 3. Authentication Baseline
- **Multi-Factor Authentication (MFA)**: FIDO2/WebAuthn hardware security keys (e.g. YubiKey) are required for all privileged accounts (Engineering, Finance, Executive).
- **Session Lifetimes**:
  - Web console access: Maximum 8 hours idle timeout.
  - Production CLI / Bastion jump hosts: Maximum 1 hour with MFA re-authentication.

## 4. Device Compliance Checks
Workstations accessing internal assets must run the enterprise Endpoint Detection and Response (EDR) agent with full disk encryption (FileVault/BitLocker) enabled and up-to-date OS security patches.`,
    tags: ['Security', 'Zero-Trust', 'ZTNA', 'MFA', 'Okta', 'Compliance'],
    author: {
      id: 'user-001',
      name: 'Sarah Jenkins',
      role: 'admin'
    },
    version: '1.2.0',
    versions: [
      {
        version: '1.0.0',
        updatedBy: 'Sarah Jenkins',
        updatedAt: new Date('2026-01-12T09:00:00Z'),
        changeLog: 'Initial security governance baseline.'
      },
      {
        version: '1.2.0',
        updatedBy: 'Sarah Jenkins',
        updatedAt: new Date('2026-02-14T11:20:00Z'),
        changeLog: 'Added FIDO2 WebAuthn requirement for engineering roles.'
      }
    ],
    status: 'published',
    viewsCount: 312,
    bookmarksCount: 45,
    createdAt: new Date('2026-01-12T09:00:00Z'),
    updatedAt: new Date('2026-02-14T11:20:00Z')
  },
  {
    _id: 'doc-003',
    title: 'Enterprise Payment Processing & Billing Gateway API',
    slug: 'enterprise-payment-processing-api',
    type: 'api',
    classification: 'Internal',
    category: 'APIs',
    department: 'Engineering',
    summary: 'Comprehensive OpenAPI specification and interactive reference for charging customer payment methods, managing recurring subscriptions, handling idempotency, and webhook dispatch.',
    content: `# Enterprise Payment Gateway API

RESTful API for processing multi-currency transactions, refund issuance, tokenized cards, and subscription billing.

### Base URLs
- Sandbox: \`https://sandbox.api.enterprise.internal/v1/payments\`
- Production: \`https://api.enterprise.internal/v1/payments\`

### Authentication
Authenticate requests using Bearer JWT tokens in the HTTP \`Authorization\` header:
\`\`\`http
Authorization: Bearer <JWT_ACCESS_TOKEN>
X-Enterprise-Client-ID: client_corp_09823
\`\`\``,
    apiSpec: {
      version: 'v1.4.0',
      baseUrl: 'https://api.enterprise.internal/v1/payments',
      authType: 'Bearer JWT',
      endpoints: [
        {
          name: 'Charge Payment Method',
          path: '/charges',
          method: 'POST',
          description: 'Authorizes and captures a payment against a customer payment token with built-in idempotency.',
          headers: [
            { key: 'Authorization', value: 'Bearer {{token}}', required: true },
            { key: 'Content-Type', value: 'application/json', required: true },
            { key: 'Idempotency-Key', value: 'idem_9281a8f9c2', required: true }
          ],
          parameters: [
            { name: 'amount', type: 'integer', required: true, description: 'Amount in smallest currency unit (e.g. cents)' },
            { name: 'currency', type: 'string', required: true, description: 'ISO 4217 three-letter currency code (USD, EUR, GBP)' },
            { name: 'customerId', type: 'string', required: true, description: 'Unique customer identifier' },
            { name: 'paymentMethodId', type: 'string', required: true, description: 'Tokenized payment method ID' },
            { name: 'description', type: 'string', required: false, description: 'Transaction statement descriptor' }
          ],
          sampleRequest: {
            amount: 4999,
            currency: 'USD',
            customerId: 'cust_98234ab8',
            paymentMethodId: 'pm_card_visa_4242',
            description: 'Enterprise Cloud Subscription - Tier 1'
          },
          sampleResponse: {
            status: 'success',
            chargeId: 'ch_3N8291aBcDeFg',
            amount: 4999,
            currency: 'USD',
            status: 'captured',
            paid: true,
            receiptUrl: 'https://billing.enterprise.internal/receipts/ch_3N8291aBcDeFg',
            createdAt: '2026-08-27T05:30:00Z'
          }
        },
        {
          name: 'Retrieve Transaction Status',
          path: '/charges/{chargeId}',
          method: 'GET',
          description: 'Fetch the real-time settlement and fraud risk score of a given charge.',
          headers: [
            { key: 'Authorization', value: 'Bearer {{token}}', required: true }
          ],
          parameters: [
            { name: 'chargeId', type: 'string', required: true, in: 'path', description: 'The unique ID of the charge' }
          ],
          sampleRequest: {},
          sampleResponse: {
            chargeId: 'ch_3N8291aBcDeFg',
            status: 'captured',
            amount: 4999,
            riskScore: 2,
            riskLevel: 'normal',
            disputed: false
          }
        },
        {
          name: 'Issue Refund',
          path: '/refunds',
          method: 'POST',
          description: 'Initiates a partial or full refund for a settled charge with automatic ledger reconciliation.',
          headers: [
            { key: 'Authorization', value: 'Bearer {{token}}', required: true },
            { key: 'Content-Type', value: 'application/json', required: true }
          ],
          parameters: [
            { name: 'chargeId', type: 'string', required: true, description: 'ID of original charge' },
            { name: 'amount', type: 'integer', required: false, description: 'Amount to refund (defaults to full)' },
            { name: 'reason', type: 'string', required: true, description: 'duplicate, fraudulent, or requested_by_customer' }
          ],
          sampleRequest: {
            chargeId: 'ch_3N8291aBcDeFg',
            amount: 4999,
            reason: 'requested_by_customer'
          },
          sampleResponse: {
            refundId: 're_88291fbc21',
            status: 'succeeded',
            amount: 4999,
            currency: 'USD'
          }
        }
      ]
    },
    tags: ['APIs', 'Payments', 'Billing', 'Stripe', 'OpenAPI', 'Finance'],
    author: {
      id: 'user-002',
      name: 'Alex Rivera',
      role: 'editor'
    },
    version: '1.4.0',
    versions: [
      {
        version: '1.4.0',
        updatedBy: 'Alex Rivera',
        updatedAt: new Date('2026-02-18T15:00:00Z'),
        changeLog: 'Added Idempotency-Key header requirements and refund API.'
      }
    ],
    status: 'published',
    viewsCount: 654,
    bookmarksCount: 82,
    createdAt: new Date('2026-01-25T11:00:00Z'),
    updatedAt: new Date('2026-02-18T15:00:00Z')
  },
  {
    _id: 'doc-004',
    title: 'SOP-019: Production Deployment & Zero-Downtime Rollback Procedure',
    slug: 'sop-production-deployment-zero-downtime-rollback',
    type: 'sop',
    classification: 'Internal',
    category: 'Operations',
    department: 'DevOps',
    summary: 'Mandatory standard operating procedure for orchestrating blue-green production releases, database migration gates, canary traffic shifting, and 5-minute rollback triggers.',
    content: `# SOP-019: Production Deployment & Rollback Protocol

## Objective
To ensure zero service disruption, 100% data integrity, and compliance during production software deployments across all AWS and GCP Kubernetes clusters.

## SLA & Guardrails
- **Maintenance Window**: Tuesdays & Thursdays between 02:00 UTC - 04:00 UTC (or zero-downtime canary anytime for standard tiers).
- **Automated Rollback Threshold**: Error rate > 0.5% or P99 Latency > 450ms sustained for 3 minutes.`,
    sopDetails: {
      sopCode: 'SOP-ENG-019',
      lifecycleState: 'Active',
      slaHours: 24,
      targetDepartment: 'DevOps & SRE',
      steps: [
        {
          id: 1,
          title: 'Pre-Flight Sanity & Change Approval Board (CAB) Verification',
          description: 'Verify GitHub Actions build artifacts, docker image sha256 signatures via Cosign, and confirm approved Jira Release Ticket.',
          mandatory: true,
          estimatedMinutes: 10
        },
        {
          id: 2,
          title: 'Database Schema Migration Dry-Run',
          description: 'Execute backward-compatible schema migrations in non-blocking expand mode with rollback scripts prepared.',
          mandatory: true,
          estimatedMinutes: 15
        },
        {
          id: 3,
          title: 'Deploy to Canary Stage (10% Traffic Routing)',
          description: 'Apply Argo Rollout to route 10% of ingress traffic to new pods. Monitor Prometheus metrics for error spikes.',
          mandatory: true,
          estimatedMinutes: 20
        },
        {
          id: 4,
          title: 'Automated Metric Verification Gate',
          description: 'Verify Datadog and Grafana dashboards for 4xx/5xx error anomalies, DB pool exhaustion, and CPU saturation.',
          mandatory: true,
          estimatedMinutes: 15
        },
        {
          id: 5,
          title: 'Full Rollout (100% Promotion) & Cache Warming',
          description: 'Promote release to 100% production pods, run synthetic end-to-end smoke tests, and warm Redis cache keys.',
          mandatory: true,
          estimatedMinutes: 10
        },
        {
          id: 6,
          title: 'Post-Deployment Notification & Slack Broadcast',
          description: 'Post release summary in #eng-deployments channel and tag the on-call engineer.',
          mandatory: false,
          estimatedMinutes: 5
        }
      ],
      rollbackSteps: [
        '1. Trigger instant rollback in ArgoCD: `kubectl argo rollouts abort <service-name>`',
        '2. Verify traffic shifts back to previous stable ReplicaSet within 30 seconds.',
        '3. If migration was executed, apply contract phase rollback script: `npm run migrate:undo`',
        '4. Notify Incident Commander and initiate post-mortem analysis.'
      ]
    },
    tags: ['SOP', 'DevOps', 'Deployment', 'Canary', 'Rollback', 'Kubernetes', 'CI/CD'],
    author: {
      id: 'user-002',
      name: 'Alex Rivera',
      role: 'editor'
    },
    version: '3.0.0',
    versions: [
      {
        version: '3.0.0',
        updatedBy: 'Alex Rivera',
        updatedAt: new Date('2026-02-10T12:00:00Z'),
        changeLog: 'Added Cosign container signature verification to Step 1.'
      }
    ],
    status: 'published',
    viewsCount: 890,
    bookmarksCount: 112,
    createdAt: new Date('2026-01-05T08:00:00Z'),
    updatedAt: new Date('2026-02-10T12:00:00Z')
  },
  {
    _id: 'doc-005',
    title: 'SOP-042: Critical Incident Management & Severity 1 Escalation',
    slug: 'sop-critical-incident-management-sev1-escalation',
    type: 'sop',
    classification: 'Restricted',
    category: 'Operations',
    department: 'Security & Governance',
    summary: 'Standard operating procedure for declaring, coordinating, and resolving Sev-1 and Sev-2 production incidents, establishing war rooms, and publishing customer status pages.',
    content: `# SOP-042: Critical Incident Management Protocol

## Overview
This protocol activates whenever a system outage or security anomaly affects core revenue-generating services or sensitive customer data.

## Severity Definitions
- **SEV-1 (Critical)**: Core service down, multiple customers affected, active data breach suspected. Response SLA: 5 minutes.
- **SEV-2 (High)**: Major feature degraded, workaround available, significant performance hit. Response SLA: 15 minutes.
- **SEV-3 (Moderate)**: Minor customer impact, localized bug. Response SLA: 2 hours.`,
    sopDetails: {
      sopCode: 'SOP-SEC-042',
      lifecycleState: 'Active',
      slaHours: 1,
      targetDepartment: 'Engineering, Security, Executives',
      steps: [
        {
          id: 1,
          title: 'Declare Incident & Page Incident Commander',
          description: 'Trigger PagerDuty Sev-1 alert. Designate Incident Commander (IC), Communications Lead, and Operations Lead.',
          mandatory: true,
          estimatedMinutes: 5
        },
        {
          id: 2,
          title: 'Spin up Dedicated War Room & Zoom Bridge',
          description: 'Generate instant Slack war room channel #incident-YYYYMMDD-sev1 and activate continuous audio/video bridge.',
          mandatory: true,
          estimatedMinutes: 5
        },
        {
          id: 3,
          title: 'Triage Root Cause & Apply Immediate Mitigation',
          description: 'Isolate failing components, throttle aggressive clients, or flip emergency feature flags in LaunchDarkly.',
          mandatory: true,
          estimatedMinutes: 30
        },
        {
          id: 4,
          title: 'Publish External Statuspage Update',
          description: 'Post initial customer-facing communication on status.enterprise.com within 20 minutes of declaration.',
          mandatory: true,
          estimatedMinutes: 15
        },
        {
          id: 5,
          title: 'Verify Resolution & Schedule Blameless Post-Mortem',
          description: 'Confirm all metrics restored to baseline for 30 minutes, close war room, and schedule post-mortem within 48 hours.',
          mandatory: true,
          estimatedMinutes: 20
        }
      ],
      rollbackSteps: [
        'If mitigation causes further instability, revert immediately to quarantine mode and engage Level 3 vendor support.'
      ]
    },
    tags: ['SOP', 'Incident', 'PagerDuty', 'Security', 'Escalation', 'WarRoom'],
    author: {
      id: 'user-001',
      name: 'Sarah Jenkins',
      role: 'admin'
    },
    version: '2.0.0',
    versions: [
      {
        version: '2.0.0',
        updatedBy: 'Sarah Jenkins',
        updatedAt: new Date('2026-01-30T10:00:00Z'),
        changeLog: 'Updated customer status page communication SLA to 20 minutes.'
      }
    ],
    status: 'published',
    viewsCount: 540,
    bookmarksCount: 68,
    createdAt: new Date('2026-01-08T09:00:00Z'),
    updatedAt: new Date('2026-01-30T10:00:00Z')
  },
  {
    _id: 'doc-006',
    title: 'Kubernetes Cluster Operations & Disaster Recovery Technical Manual',
    slug: 'kubernetes-cluster-operations-manual',
    type: 'manual',
    classification: 'Internal',
    category: 'Infrastructure',
    department: 'DevOps',
    summary: 'Comprehensive operator manual covering multi-region EKS cluster provisioning, Helm deployment practices, node autoscaling, Velero disaster backups, and network policy enforcement.',
    content: `# Kubernetes Cluster Operations Manual (v4.2)

## Chapter 1: Cluster Architecture & Control Plane
Our production clusters run on managed Amazon EKS v1.30 and Google Cloud GKE Enterprise across \`us-east-1\` and \`eu-west-1\`.

### 1.1 Node Group Topologies
- **General Purpose**: \`m6i.2xlarge\` instances running Karpenter dynamic autoscaling.
- **Compute Optimized**: \`c6i.4xlarge\` for batch analytics and stream processing workloads.
- **Memory Optimized**: \`r6i.2xlarge\` reserved for stateful Redis and caching clusters.

---

## Chapter 2: Networking & Ingress Controllers
Ingress traffic is managed by AWS Load Balancer Controller integrated with Traefik Enterprise.

### 2.1 Network Security Policies
Default policy is **Zero Trust Deny-All** on ingress and egress in all non-system namespaces.
\`\`\`yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
  namespace: production
spec:
  podSelector: {}
  policyTypes:
  - Ingress
  - Egress
\`\`\`

---

## Chapter 3: Backup & Disaster Recovery with Velero
Automated full cluster etcd and persistent volume snapshots execute every 6 hours to AWS S3 / Google Cloud Storage.

### 3.1 On-Demand Backup Command
\`\`\`bash
velero backup create prod-manual-$(date +%Y%m%d%H%M) \\
  --include-namespaces production,ingress-prod \\
  --snapshot-volumes \\
  --wait
\`\`\`

### 3.2 Recovery to Secondary Region
\`\`\`bash
velero restore create --from-backup prod-manual-202608201200 \\
  --namespace-mappings production:production-dr
\`\`\``,
    tags: ['Kubernetes', 'EKS', 'GKE', 'Velero', 'DevOps', 'Disaster Recovery', 'Manual'],
    author: {
      id: 'user-002',
      name: 'Alex Rivera',
      role: 'editor'
    },
    version: '4.2.0',
    versions: [
      {
        version: '4.2.0',
        updatedBy: 'Alex Rivera',
        updatedAt: new Date('2026-02-15T09:00:00Z'),
        changeLog: 'Added Karpenter autoscaling tuning rules and Velero DR runbooks.'
      }
    ],
    status: 'published',
    viewsCount: 710,
    bookmarksCount: 94,
    createdAt: new Date('2026-01-14T08:00:00Z'),
    updatedAt: new Date('2026-02-15T09:00:00Z')
  },
  {
    _id: 'doc-007',
    title: 'Developer Onboarding & Secure Coding Standards Guide',
    slug: 'developer-onboarding-secure-coding-standards',
    type: 'manual',
    classification: 'Public',
    category: 'Engineering',
    department: 'Engineering',
    summary: 'Complete guide for new software engineers on setting up local developer environments, Git branching workflows, pre-commit security hooks, and OWASP Top 10 defenses.',
    content: `# Enterprise Developer Onboarding & Secure Coding Guide

Welcome to the engineering team! This guide will walk you through your workstation setup, coding standards, and security requirements.

## 1. Local Environment Prerequisites
Ensure you have the following installed on your machine:
- Node.js (LTS version >= 20.x)
- Docker Desktop or Colima with containerd
- Git configured with your enterprise email and SSH key
- Enterprise VPN client & Okta Verify

## 2. Git & Commit Workflow
We follow Trunk-Based Development with short-lived feature branches.
- Branch naming convention: \`feat/JIRA-1234-brief-title\` or \`fix/JIRA-5678-issue\`
- All commits must be signed using GPG or SSH keys.
- Pull Requests require **at least 2 senior approvals** and passing CI checks.

## 3. Secure Coding Checklist (OWASP Top 10)
- **Input Validation**: Never trust client input. Sanitize and validate via Zod or Joi schemas.
- **SQL / NoSQL Injection**: Always use parameterized queries or Mongoose typed models.
- **XSS Defense**: Escape all rendered user input. Do not use \`dangerouslySetInnerHTML\` without DOMPurify sanitization.
- **Secrets in Code**: Pre-commit hooks with \`trufflehog\` and \`git-secrets\` will block any credentials.`,
    tags: ['Onboarding', 'Coding Standards', 'Security', 'Git', 'OWASP', 'Manual'],
    author: {
      id: 'user-002',
      name: 'Alex Rivera',
      role: 'editor'
    },
    version: '1.5.0',
    versions: [
      {
        version: '1.5.0',
        updatedBy: 'Alex Rivera',
        updatedAt: new Date('2026-02-01T14:00:00Z'),
        changeLog: 'Added GPG commit signing instructions.'
      }
    ],
    status: 'published',
    viewsCount: 1120,
    bookmarksCount: 145,
    createdAt: new Date('2026-01-02T10:00:00Z'),
    updatedAt: new Date('2026-02-01T14:00:00Z')
  }
];

const initialFAQs = [
  {
    _id: 'faq-001',
    question: 'How do I request elevated access or temporary production AWS/Kubernetes permissions?',
    answer: 'Submit an automated Just-In-Time (JIT) access request via the Teleport or Okta PAM portal with the corresponding Jira ticket ID. Access is granted for a maximum of 4 hours upon manager approval.',
    category: 'Security & Compliance',
    tags: ['Access', 'AWS', 'Kubernetes', 'Okta', 'JIT'],
    helpfulCount: 84,
    notHelpfulCount: 2,
    createdAt: new Date('2026-01-10T10:00:00Z')
  },
  {
    _id: 'faq-002',
    question: 'What is the mandatory procedure if a production deployment fails the automated health checks?',
    answer: 'Per SOP-ENG-019, if error rates exceed 0.5% or P99 latency exceeds 450ms for 3 minutes, Argo Rollouts triggers an automatic abort. If manual intervention is required, run `kubectl argo rollouts abort <service>` immediately and inform the #eng-deployments channel.',
    category: 'Engineering',
    tags: ['Deployment', 'Rollback', 'Argo', 'SOP-019'],
    helpfulCount: 142,
    notHelpfulCount: 1,
    createdAt: new Date('2026-01-12T11:00:00Z')
  },
  {
    _id: 'faq-003',
    question: 'How do I authenticate API calls to the Payment Gateway API?',
    answer: 'Include a valid Bearer JWT token in the `Authorization` header along with your assigned `X-Enterprise-Client-ID`. For mutation requests like `/charges`, also supply a unique `Idempotency-Key` header.',
    category: 'APIs',
    tags: ['APIs', 'Payments', 'Authentication', 'JWT'],
    helpfulCount: 65,
    notHelpfulCount: 3,
    createdAt: new Date('2026-01-26T14:00:00Z')
  },
  {
    _id: 'faq-004',
    question: 'How often are database backups executed, and where are disaster recovery copies stored?',
    answer: 'Velero and MongoDB Atlas run automated snapshot backups every 6 hours. Backups are replicated cross-region to encrypted S3 and GCS buckets with a 30-day retention policy and immutable object locks.',
    category: 'DevOps & IT',
    tags: ['Backup', 'Disaster Recovery', 'Database', 'Velero'],
    helpfulCount: 92,
    notHelpfulCount: 0,
    createdAt: new Date('2026-01-18T16:00:00Z')
  },
  {
    _id: 'faq-005',
    question: 'What should an employee do if they suspect a phishing email or unauthorized login attempt?',
    answer: 'Immediately forward the email as an attachment to security-soc@enterprise.internal and click the "Report Phishing" button in Google Workspace / Outlook. The Security Operations Center will quarantine the message enterprise-wide within 3 minutes.',
    category: 'Security & Compliance',
    tags: ['Phishing', 'Security', 'SOC', 'Incident'],
    helpfulCount: 110,
    notHelpfulCount: 1,
    createdAt: new Date('2026-01-15T09:00:00Z')
  },
  {
    _id: 'faq-006',
    question: 'Where can I find the company remote work equipment expense policy?',
    answer: 'Full-time employees receive a $1,000 initial remote home office stipend and $50/month internet reimbursement, claimable through the Navan / Expensify expense portal under the "Remote Equipment" policy category.',
    category: 'HR & Benefits',
    tags: ['HR', 'Remote Work', 'Stipend', 'Expenses'],
    helpfulCount: 78,
    notHelpfulCount: 4,
    createdAt: new Date('2026-01-20T12:00:00Z')
  }
];

const initialAuditLogs = [
  {
    _id: 'audit-001',
    user: { id: 'user-001', name: 'Sarah Jenkins', role: 'admin' },
    action: 'UPDATE_DOCUMENT',
    resourceType: 'Document',
    resourceId: 'doc-002',
    resourceTitle: 'Zero-Trust Network Access (ZTNA) & Identity Governance Baseline',
    details: 'Published version 1.2.0 with FIDO2 WebAuthn requirement updates.',
    ip: '192.168.1.45',
    timestamp: new Date('2026-02-14T11:20:00Z')
  },
  {
    _id: 'audit-002',
    user: { id: 'user-002', name: 'Alex Rivera', role: 'editor' },
    action: 'CREATE_DOCUMENT',
    resourceType: 'API',
    resourceId: 'doc-003',
    resourceTitle: 'Enterprise Payment Processing & Billing Gateway API',
    details: 'Created interactive API specification with 3 endpoint schemas.',
    ip: '192.168.1.88',
    timestamp: new Date('2026-01-25T11:00:00Z')
  },
  {
    _id: 'audit-003',
    user: { id: 'user-003', name: 'Jordan Lee', role: 'viewer' },
    action: 'VIEW_DOCUMENT',
    resourceType: 'SOP',
    resourceId: 'doc-004',
    resourceTitle: 'SOP-019: Production Deployment & Zero-Downtime Rollback Procedure',
    details: 'Viewed SOP checklist and rollback procedures.',
    ip: '192.168.2.14',
    timestamp: new Date('2026-02-26T09:15:00Z')
  }
];

module.exports = {
  initialUsers,
  initialDocuments,
  initialFAQs,
  initialAuditLogs
};
