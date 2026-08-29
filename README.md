# Enterprise Knowledge & Document Management Portal

> **A searchable knowledge repository for project documents, interactive APIs, SOP workflows, technical manuals, and FAQs with role-based access control (RBAC) and AI-powered semantic vector search.**

Built on the **MERN Stack** (React.js, Node.js, Express.js, MongoDB) with Gemini AI & Semantic Vector Search pipelines.

---

## 🌟 Key Features

### 1. Granular Role-Based Access Control (RBAC)
- **Roles**:
  - `Admin`: Full system governance (user roles, classification override, immutable audit trail inspection, system settings).
  - `Editor`: Technical authors and architects (create/edit documents, SOPs, interactive APIs, FAQs, file upload ingestion).
  - `Viewer`: General employees and auditors (semantic search, document viewer, AI RAG assistant, FAQ helpfulness voting).
- **Security Classifications**: `Public`, `Internal`, `Confidential`, `Restricted`.
- Enforced on both backend API routes and semantic vector search indices.

### 2. Multi-Type Repository & Interactive Viewers
- **Project Documents**: Markdown specifications, Architecture Decision Records (ADRs), callout blocks, table of contents (TOC), and multi-version history diffs.
- **Interactive OpenAPI Reference & Playground**: OpenAPI/Swagger-style interactive schema viewer, endpoint method badges (`GET`, `POST`, `PUT`, `DELETE`), curl / JavaScript / Python code generators, and live response simulation.
- **Interactive SOP Workflows**: Step-by-step checklist with estimated completion timers, progress bar, confetti celebration on finish, SLA guardrails, and emergency rollback runbooks.
- **FAQ Knowledge Base**: Categorized Q&A cards, instant live filter, helpfulness voting (`👍 / 👎`), and 1-click AI FAQ generation.
- **File Upload & Ingestion**: Ingests `.pdf`, `.docx`, `.md`, `.txt`, `.json` with automatic text extraction, chunking, and tag inference.

### 3. AI-Powered Semantic Search & RAG Knowledge Assistant
- **Global Command Palette (`Ctrl + K` / `Cmd + K`)**: Instant hybrid search combining semantic vector cosine similarity and exact keyword matching.
- **RAG Knowledge Assistant**: Conversational Q&A grounded with source citations, document pills, confidence scores, and fallback synthesis.
- **1-Click AI Summarizer**: Generates executive briefings, key takeaways, and action items.
- **AI FAQ Generator**: Extracts authoritative Q&A pairs from existing technical specifications.

### 4. Enterprise Analytics & Audit Trail
- Comprehensive telemetry: Document reads, bookmark counts, department coverage charts.
- **Knowledge Gaps Report**: Tracks search queries returning zero results so knowledge managers can author missing documentation.
- **SOC2 Compliance Audit Trail**: Immutable logging of all document creations, updates, views, and exports.

---

## 👥 Demo Pre-Seeded Accounts (Fast Role Switcher)

| Role | Email | Password | Clearance & Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@enterprise.internal` | `Admin@123456` | Full governance, restricted docs, user roles, audit logs |
| **Editor** | `editor@enterprise.internal` | `Editor@123456` | Confidential docs, authoring, SOPs, APIs, FAQ editor |
| **Viewer** | `viewer@enterprise.internal` | `Viewer@123456` | Public & Internal docs, AI semantic search, FAQ voting |

*Tip: You can switch active roles instantly from the top-right navbar pill during testing.*

---

## 🏗️ System Architecture

```
d:/New folder/
├── server/
│   ├── config/
│   │   ├── db.js                 # MongoDB connection & local JSON store fallback
│   │   └── defaultData.js        # Seed enterprise knowledge repository
│   ├── controllers/              # Auth, Documents, FAQs, AI, Analytics, Users
│   ├── middleware/               # Auth (JWT), RBAC, Multer upload, Audit logger
│   ├── models/                   # User, Document, FAQ, AuditLog, SearchLog
│   ├── routes/                   # REST API routes
│   ├── services/
│   │   ├── aiService.js          # Gemini API + Vector cosine search + RAG pipeline
│   │   └── fileParser.js         # PDF, Word, Markdown, JSON extraction & chunking
│   ├── data/store.json           # Persistent fallback datastore
│   ├── .env
│   └── server.js                 # Express server & static SPA routing
│
├── client/
│   ├── src/
│   │   ├── api/                  # Axios API client modules
│   │   ├── components/
│   │   │   ├── common/           # Navbar, Sidebar, Badges, Status
│   │   │   ├── search/           # Ctrl+K Command Palette
│   │   │   ├── ai/               # AI Chat Assistant, Summarizer, FAQ Generator
│   │   │   ├── documents/        # Viewer, Markdown Editor, Upload, Version History
│   │   │   ├── apis/             # Interactive API Explorer & Curl Generator
│   │   │   ├── sops/             # Interactive SOP Runner & Checklist
│   │   │   ├── faqs/             # FAQ Accordion & Voting
│   │   │   ├── analytics/        # Telemetry Charts & Audit Trail
│   │   │   └── admin/            # User Role Governance
│   │   ├── context/              # AuthContext, ThemeContext, KnowledgeContext
│   │   ├── pages/                # Dashboard, DocDetail, DocEditor, Catalogs
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js
│   └── tailwind.config.js
```

---

## 🚀 Quick Start Guide

### 1. Start the Production Server (Full-Stack)
```bash
cd "d:/Use case project/server"
node server.js
```
Open **`http://localhost:5000`** in your browser to use the full application. 

Or else Open **`https://use-case-project-one.vercel.app/`** in your browser to use the full application.
### 2. (Optional) Run Vite Frontend Dev Server with Hot Reload
```bash
cd "d:/Use case project/client"
npm run dev
```
Open **`http://localhost:5173`** for instant live editing.

---

## 📡 REST API Reference

| Endpoint | Method | Role | Description |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | Public | System status and active AI engine |
| `/api/auth/login` | `POST` | Public | User authentication & JWT generation |
| `/api/auth/demo-switch` | `POST` | Public | Fast demo role switcher (admin/editor/viewer) |
| `/api/documents` | `GET` | All | Fetch documents filtered by RBAC |
| `/api/documents/:id` | `GET` | All | Get single document & track view count |
| `/api/documents` | `POST` | Editor/Admin | Create document, API spec, or SOP |
| `/api/documents/:id` | `PUT` | Editor/Admin | Update document & bump version |
| `/api/documents/upload-ingest` | `POST` | Editor/Admin | Multi-format file parsing and auto-ingestion |
| `/api/ai/semantic-search` | `POST` | All | Hybrid semantic vector search |
| `/api/ai/ask` | `POST` | All | RAG conversational assistant with citations |
| `/api/ai/summarize` | `POST` | All | 1-Click executive brief generator |
| `/api/ai/generate-faqs` | `POST` | Editor/Admin | Auto-generate FAQs from document content |
| `/api/faqs` | `GET` | Public | Fetch categorized FAQs |
| `/api/faqs/:id/vote` | `POST` | Public | Vote on FAQ helpfulness |
| `/api/analytics/dashboard` | `GET` | Public/Auth | Aggregate analytics & knowledge gaps |
| `/api/analytics/audit-logs` | `GET` | Admin | Searchable SOC2 compliance audit trail |
| `/api/users` | `GET` | Admin | User directory and role governance |
