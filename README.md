# Multi-Tenant AI Business Operations Platform

A multi-tenant SaaS for small businesses: CRM, unified inbox, tasks, workflows and an **AI business agent** that reads and acts on each tenant's own data through LLM function calling, streaming its answers in real time.

**Live demo:** https://ai-business-operations-platform-nine.vercel.app

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-336791?logo=postgresql)
![Prisma](https://img.shields.io/badge/ORM-Prisma-2D3748?logo=prisma)
![Gemini](https://img.shields.io/badge/AI-Gemini-4285F4?logo=google)
![Auth](https://img.shields.io/badge/Auth-JWT_%2B_refresh_rotation-orange?logo=jsonwebtokens)
![Vercel](https://img.shields.io/badge/Deployed-Vercel-black?logo=vercel)

---

## Highlights

- **Strict tenant isolation.** Every row carries a `tenantId`; the auth middleware takes it from the verified JWT and every Prisma query is scoped to it. An automated test suite registers two tenants and checks that neither can read the other's data.
- **AI agent with 17 tools.** Gemini function calling lets the agent search, create and update contacts, deals, tasks, meetings and notes, send WhatsApp or email, trigger workflows and pull live metrics, all against the signed-in tenant's data.
- **Real-time streaming.** Agent replies, tool calls and tool results stream to the browser over **Server-Sent Events**, so users watch the agent work step by step.
- **Graceful degradation.** If the Gemini API is rate-limited (HTTP 429) or no key is set, requests fall back silently to a built-in 18-intent semantic engine that still runs real database actions.
- **Secure auth.** 15-minute access tokens, 7-day refresh tokens in HTTP-only cookies, refresh-token rotation with reuse detection, bcrypt hashing, input sanitisation and a full audit log.

---

## Features

| Area | What it does |
|------|--------------|
| **Dashboard** | KPIs for pipeline value, active and won deals, pending follow-ups and contacts, plus AI alerts |
| **AI Agent** | Chat with persistent sessions, streamed answers, visible tool calls and a short reasoning trace |
| **CRM** | Contacts, companies, leads and an opportunity pipeline (Lead → Won), with AI next-best-action |
| **Unified Inbox** | WhatsApp, email and call timeline per contact, with AI summary, sentiment and intent |
| **Tasks & Calendar** | Follow-ups and meetings the agent can create and complete |
| **Workflows** | Visual 6-step pipeline: lead intake → AI qualification → auto-reply → task → audit log |
| **WhatsApp webhook** | Meta Cloud API webhook receiver with verify-token handshake |
| **Audit Logs** | Every significant action recorded with user, tenant, IP and timestamp |
| **Onboarding** | Multi-step wizard that sets up a new business tenant |

### Agent tools

`searchContacts` · `createContact` · `updateContact` · `deleteContact` · `searchOpportunities` · `createOpportunity` · `updateOpportunity` · `createTask` · `completeTask` · `scheduleMeeting` · `sendWhatsApp` · `sendEmail` · `fetchBusinessMetrics` · `searchDocuments` · `createNote` · `triggerWorkflow` · `fetchCustomerHealth`

---

## Architecture

```mermaid
flowchart TB
    subgraph Client["Browser · Next.js 14 (React 18)"]
        UI["Dashboard · CRM · Inbox · Tasks · Workflows · Audit Logs"]
        Chat["AI Agent chat"]
    end

    subgraph API["Next.js Route Handlers (REST)"]
        Auth["/api/auth/*<br/>register · login · refresh · logout"]
        Data["/api/contacts · /opportunities · /tasks<br/>/meetings · /dashboard · /audit-logs"]
        Agent["/api/agent/chat (SSE)"]
        Hook["/api/webhooks/whatsapp"]
    end

    subgraph Lib["Services"]
        MW["authenticate()<br/>JWT → userId + tenantId"]
        AI["ai.js<br/>Gemini + 17 tool handlers"]
        Fallback["Semantic engine<br/>(18 intents)"]
        Sec["security.js<br/>sanitise + audit log"]
    end

    DB[("PostgreSQL (Supabase)<br/>via Prisma · every query scoped by tenantId")]

    UI --> Data
    UI --> Auth
    Chat -- "SSE stream" --> Agent
    Data --> MW
    Agent --> MW
    Agent --> AI
    AI -. "429 / no key" .-> Fallback
    MW --> DB
    AI --> DB
    Fallback --> DB
    Sec --> DB
    Hook --> DB
```

### How a request stays inside its tenant

1. On login the server signs a JWT containing `userId` and `tenantId`.
2. Every API route calls `authenticate(req)`, which verifies the token and returns that `tenantId`.
3. Every Prisma read and write includes `where: { tenantId }`, so one tenant can never query another tenant's rows, even by guessing an ID.
4. `scripts/test-isolation.js` proves it end to end against a running server.

---

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14 (App Router), React 18, Framer Motion, Lucide icons |
| Backend | Next.js Route Handlers (REST), Server-Sent Events |
| Database | PostgreSQL on Supabase (PgBouncer pooler), Prisma ORM |
| AI | Google Gemini (`@google/generative-ai`) with function calling |
| Auth | JWT (`jsonwebtoken`), bcrypt, HTTP-only cookies |
| Hosting | Vercel |

---

## Data model

19 Prisma models. Every business entity belongs to a `Tenant` and is deleted with it.

```
Tenant ─┬─ User ── RefreshToken
        ├─ Company
        ├─ Contact ─┬─ Opportunity
        │           ├─ CommunicationTimelineItem
        │           └─ Task
        ├─ Lead
        ├─ Meeting · Document · Note
        ├─ ChatSession ── ChatMessage
        ├─ Workflow
        ├─ APIKey
        └─ AuditLog
```

See [`prisma/schema.prisma`](prisma/schema.prisma) for the full schema.

---

## Getting started

### Prerequisites

- Node.js 18+
- A PostgreSQL database (a free [Supabase](https://supabase.com) project works)
- Optional: a free [Gemini API key](https://aistudio.google.com). Without one, the agent runs on the semantic engine.

### Setup

```bash
git clone https://github.com/Mahith540/AI-Business-Operations-Platform.git
cd AI-Business-Operations-Platform
npm install                 # also runs prisma generate
cp .env.example .env        # then fill in the values below
npx prisma db push          # create the tables
npm run seed                # optional: load demo data
npm run dev
```

Open http://localhost:3000. After seeding, you can sign in locally with `acme@darexai.com` / `password123` (demo tenant), or register a new business.

### Environment variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `DATABASE_URL` | Yes | Pooled PostgreSQL connection (PgBouncer, port 6543) |
| `DIRECT_URL` | Yes | Direct PostgreSQL connection for Prisma schema changes |
| `JWT_ACCESS_SECRET` | Yes in production | Signs access tokens |
| `JWT_REFRESH_SECRET` | Yes in production | Signs refresh tokens |
| `GEMINI_API_KEY` | No | Enables Gemini; otherwise the semantic engine answers |
| `WHATSAPP_TOKEN` | No | Meta Cloud API token for outbound messages |
| `WHATSAPP_PHONE_NUMBER_ID` | No | WhatsApp sender ID |
| `WHATSAPP_VERIFY_TOKEN` | No | Webhook verification token |

> Always set your own long, random JWT secrets in production.

---

## Testing

The integration suite runs against a live server and makes 32 assertions in five groups:

1. **Authentication**: registration, login, wrong-password rejection, unauthenticated requests blocked
2. **Tenant isolation**: a contact created in Tenant A is invisible to Tenant B
3. **AI tool calling**: agent chat endpoint and workflow simulation
4. **Tasks & audit logs**: create and list tasks, confirm the audit log has entries
5. **Frontend**: the login page renders

```bash
npm run dev      # terminal 1
npm run test     # terminal 2
```

---

## Security

- **Tenant isolation** at the query layer, as described above
- **Refresh-token rotation**: each refresh token works once; reusing a revoked token revokes the user's whole token family
- **HTTP-only, SameSite cookies** keep refresh tokens out of reach of page JavaScript
- **bcrypt** password hashing (10 rounds)
- **Input sanitisation** escapes HTML in user input to block XSS
- **Parameterised queries** through Prisma prevent SQL injection
- **Security headers**: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and a CORS allow-list
- **Audit trail** of logins, data changes and agent actions

---

## Deployment notes

Deployed on Vercel with Supabase PostgreSQL through the PgBouncer transaction pooler. Because PgBouncer does not support Prisma interactive transactions, writes are made as individual queries, and new-tenant registration skips heavy seeding to avoid exhausting the pool. All API routes are marked as dynamic so Vercel never pre-renders them.

---

## Project structure

```
├── prisma/
│   ├── schema.prisma        # 19 models, PostgreSQL
│   └── seed.js              # demo tenants and data
├── scripts/
│   └── test-isolation.js    # integration tests
├── src/
│   ├── app/
│   │   ├── page.js          # app shell
│   │   ├── login/           # sign-in and registration
│   │   └── api/             # REST + SSE route handlers
│   ├── components/          # Dashboard, AIAgentChat, CRM, UnifiedInbox, Workflow*, AuditLogs, ...
│   └── lib/
│       ├── auth.js          # JWT, refresh rotation, authenticate()
│       ├── ai.js            # Gemini client + tool definitions and handlers
│       ├── security.js      # sanitisation, validation, audit logging
│       └── db.js            # Prisma client
└── next.config.js           # security headers
```

---

Built by [Mahith Naidu Bandaru](https://github.com/Mahith540). Started as a submission for the DareXAI Full Stack AI Engineer challenge.
