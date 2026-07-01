# DareXAI — AI Business Operations Platform

> An intelligent, production-inspired AI business assistant with CRM intelligence, WhatsApp automation, workflow orchestration, and unified communications — built for the DareXAI Full Stack AI Engineer Internship Challenge.

![Stack](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![AI](https://img.shields.io/badge/Gemini-2.0_Flash-blue?logo=google)
![Database](https://img.shields.io/badge/SQLite-Prisma-green?logo=prisma)
![Auth](https://img.shields.io/badge/Auth-JWT_PKCE-orange?logo=jsonwebtokens)

---

## 🚀 Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/your-username/darexai-platform.git
cd darexai-platform

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.example .env
# Add your Gemini API key (free from https://aistudio.google.com)

# 4. Initialize database
npx prisma db push

# 5. Seed with demo data
npm run seed

# 6. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — login with demo credentials:
- **Email:** `acme@darexai.com`
- **Password:** `password123`

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js 14)                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────────┐  │
│  │Dashboard │ │AI Agent  │ │   CRM    │ │Unified Inbox  │  │
│  │  (KPIs)  │ │(Streamed)│ │(Contacts)│ │(WA/Email/Call)│  │
│  └──────────┘ └──────────┘ └──────────┘ └───────────────┘  │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────────────────┐│
│  │Workflows │ │  Audit   │ │    Onboarding Modal          ││
│  │Simulator │ │   Logs   │ │   (Multi-step Wizard)        ││
│  └──────────┘ └──────────┘ └──────────────────────────────┘│
├─────────────────────────────────────────────────────────────┤
│                  API LAYER (Next.js Route Handlers)          │
│  /api/auth/*  │  /api/agent/chat  │  /api/contacts/*        │
│  /api/dashboard  │  /api/webhooks/whatsapp  │  /api/tasks   │
│  /api/workflows/simulate  │  /api/audit-logs                │
├─────────────────────────────────────────────────────────────┤
│              SERVICES & MIDDLEWARE                            │
│  ┌─────────┐  ┌──────────┐  ┌──────────┐  ┌─────────────┐  │
│  │  Auth   │  │    AI    │  │ Security │  │   Prisma    │  │
│  │JWT/PKCE │  │ Gemini   │  │Sanitize  │  │   ORM       │  │
│  │Rotation │  │Tools+SSE │  │AuditLog  │  │Multi-tenant │  │
│  └─────────┘  └──────────┘  └──────────┘  └─────────────┘  │
├─────────────────────────────────────────────────────────────┤
│              DATABASE (SQLite via Prisma)                     │
│  Tenants │ Users │ Contacts │ Opportunities │ ChatSessions  │
│  ChatMessages │ CommunicationTimeline │ Tasks │ AuditLogs   │
│  RefreshTokens                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 📋 Features Implemented

### ✅ Authentication & Security
| Feature | Status |
|---------|--------|
| JWT Access & Refresh Tokens | ✅ |
| Refresh Token Rotation with Reuse Detection | ✅ |
| Secure HTTP-Only Cookies (SameSite=Strict) | ✅ |
| Google OAuth PKCE (Simulated) | ✅ |
| Multi-Tenant Architecture | ✅ |
| Strict Tenant Isolation (all queries filter by tenantId) | ✅ |
| Business Onboarding Wizard | ✅ |
| Input Sanitization (XSS Protection) | ✅ |
| Bcrypt Password Hashing | ✅ |
| CORS Headers | ✅ |
| Environment Variables for Secrets | ✅ |
| Comprehensive Audit Logging | ✅ |

### ✅ AI Business Agent
| Feature | Status |
|---------|--------|
| Conversational Interface | ✅ |
| Streaming Responses (SSE) | ✅ |
| Gemini 2.0 Flash Integration | ✅ |
| Tool Calling (5 tools) | ✅ |
| Business Context Awareness | ✅ |
| AI Explainability ([REASONING] blocks) | ✅ |
| Persistent Chat Sessions | ✅ |
| Graceful Rate Limit Fallback (Semantic Engine) | ✅ |
| Mock Mode (without API key) | ✅ |

### ✅ AI Tools Implemented
| Tool | Purpose |
|------|---------|
| `searchContacts` | Find customers by name/email/phone |
| `createTask` | Create follow-up reminders |
| `updateOpportunity` | Update deal status/value |
| `sendWhatsApp` | Send messages (stored + optional API) |
| `fetchBusinessMetrics` | Retrieve dashboard KPIs |

### ✅ CRM
| Feature | Status |
|---------|--------|
| Contacts Management (CRUD) | ✅ |
| Opportunities Pipeline | ✅ |
| Status Tracking (Lead→Won) | ✅ |
| AI-Generated Next Best Action | ✅ |

### ✅ Unified Inbox
| Feature | Status |
|---------|--------|
| WhatsApp Messages (In/Out) | ✅ |
| Email Timeline | ✅ |
| Call Logs | ✅ |
| AI Summary per Conversation | ✅ |
| Sentiment Detection | ✅ |
| Intent Detection | ✅ |
| Recommended Next Action | ✅ |

### ✅ Workflow Automation
| Feature | Status |
|---------|--------|
| Visual Pipeline (6-step) | ✅ |
| Lead Intake | ✅ |
| AI Qualification Scoring | ✅ |
| Automated WhatsApp Reply | ✅ |
| Auto Task Creation | ✅ |
| Audit Log Recording | ✅ |
| Real-time Step Animation | ✅ |

### ✅ Business Dashboard
| Feature | Status |
|---------|--------|
| Active Opportunities KPI | ✅ |
| Revenue Pipeline KPI | ✅ |
| Won Deals KPI | ✅ |
| Pending Follow-ups KPI | ✅ |
| Total Contacts KPI | ✅ |
| AI Alerts & Actions | ✅ |
| Animated Count-up Values | ✅ |

### ✅ Testing
| Test | Status |
|------|--------|
| User Registration & Login | ✅ |
| Bad Password Rejection | ✅ |
| Unauthenticated Access Blocked | ✅ |
| Cross-Tenant Data Isolation | ✅ |
| AI Chat Endpoint | ✅ |
| Workflow Simulation | ✅ |
| Task CRUD | ✅ |
| Audit Log Verification | ✅ |

---

## 🎨 Design Decisions

### Why SQLite over PostgreSQL/MongoDB?
SQLite provides a **zero-configuration, file-based database** that works instantly on any machine without Docker, cloud services, or installation steps. The Prisma ORM abstracts the database layer, making migration to PostgreSQL a single-line change in `schema.prisma`. For a challenge submission, this eliminates setup friction while maintaining full relational schema compliance.

### Why JWT in LocalStorage + Cookies?
We use a **dual-token strategy**: short-lived access tokens (15min) stored in `localStorage` for API calls, and long-lived refresh tokens (7 days) stored in `HTTP-only Secure` cookies for silent renewal. The refresh token rotation mechanism ensures that if a token is stolen and reused, the entire token family is invalidated.

### Why Simulated Google OAuth?
Real Google OAuth requires a registered OAuth 2.0 Client ID in Google Cloud Console. Our simulation faithfully implements the PKCE flow structure while allowing instant testing. Switching to production requires only setting `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` environment variables.

### Why Gemini 2.0 Flash?
Google's Gemini 2.0 Flash model supports native function calling, streaming, and is available on the free tier — making it ideal for this challenge. The AI library includes a mock mode that returns intelligent responses when no API key is configured. 

**Resilience Architecture**: To ensure 100% uptime for core operational queries during Gemini API rate limits (HTTP 429), the backend implements a silent fallback to a custom 18-intent Semantic Engine.

### Multi-Tenant Isolation Strategy
Every database entity includes a `tenantId` foreign key. The `authenticate()` middleware extracts `tenantId` from the JWT, and every Prisma query includes a `where: { tenantId }` filter. This prevents horizontal privilege escalation at the ORM layer.

---

## 🗂️ Data Model

```
Tenant (1) ──┬── (N) User
              ├── (N) Contact ──┬── (N) Opportunity
              │                 ├── (N) CommunicationTimelineItem
              │                 └── (N) Task
              ├── (N) ChatSession ── (N) ChatMessage
              └── (N) AuditLog

User (1) ── (N) RefreshToken
```

---

## 🧪 Running Tests

```bash
# Start the dev server first
npm run dev

# In another terminal, run the test suite
npm run test
```

The test script validates:
1. **Authentication** — Registration, login, bad password rejection, unauthenticated access blocking
2. **Tenant Isolation** — Tenant A cannot see Tenant B's data
3. **AI Tool Calling** — Chat endpoint and workflow simulation
4. **CRUD Operations** — Task creation and audit log retrieval

---

## 📁 Project Structure

```
darexai-platform/
├── prisma/
│   ├── schema.prisma          # Database schema (10 models)
│   ├── seed.js                # Demo data seeder
│   └── dev.db                 # SQLite database (auto-generated)
├── scripts/
│   └── test-isolation.js      # Automated test suite
├── src/
│   ├── app/
│   │   ├── globals.css        # Premium dark glassmorphism design system
│   │   ├── layout.js          # Root layout with fonts & mesh bg
│   │   ├── page.js            # Main app shell (sidebar + content)
│   │   ├── login/page.js      # Authentication page
│   │   └── api/
│   │       ├── auth/          # Register, Login, Logout, Refresh, Google OAuth
│   │       ├── user/          # Current user info
│   │       ├── dashboard/     # Business metrics
│   │       ├── contacts/      # CRUD + Timeline
│   │       ├── opportunities/ # Pipeline management
│   │       ├── agent/         # AI chat (SSE streaming) + History
│   │       ├── tasks/         # Follow-up management
│   │       ├── audit-logs/    # Security trail
│   │       ├── webhooks/      # WhatsApp webhook receiver
│   │       └── workflows/     # Automation simulator
│   ├── components/
│   │   ├── Dashboard.js       # KPI cards + activity feeds
│   │   ├── AIAgentChat.js     # Streaming AI chat interface
│   │   ├── CRM.js             # Contacts & Opportunities tables
│   │   ├── UnifiedInbox.js    # Multi-channel timeline
│   │   ├── WorkflowSimulator.js # Visual automation pipeline
│   │   ├── AuditLogs.js       # Security audit trail
│   │   └── OnboardingModal.js # Business onboarding wizard
│   └── lib/
│       ├── db.js              # Prisma client singleton
│       ├── auth.js            # JWT + refresh token rotation
│       ├── ai.js              # Gemini tools + execution engine
│       └── security.js        # Sanitization + audit logging
├── .env.example               # Environment template
├── next.config.js             # Next.js configuration
├── package.json               # Dependencies & scripts
└── README.md                  # This file
```

---

## 🔑 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | Yes* | Google Gemini API key ([Get free key](https://aistudio.google.com)) |
| `JWT_ACCESS_SECRET` | No | JWT signing secret (has default) |
| `JWT_REFRESH_SECRET` | No | Refresh token secret (has default) |
| `WHATSAPP_TOKEN` | No | Meta Cloud API token |
| `WHATSAPP_PHONE_NUMBER_ID` | No | WhatsApp phone number ID |
| `WHATSAPP_VERIFY_TOKEN` | No | Webhook verification token |

\* Without Gemini API key, the AI agent operates in mock mode with intelligent simulated responses.

---

## 🔒 Security Measures

1. **Input Sanitization**: All user inputs pass through `sanitizeString()` which escapes HTML entities (XSS prevention)
2. **Parameterized Queries**: Prisma ORM prevents SQL injection by design
3. **HTTP-Only Cookies**: Refresh tokens are inaccessible to client-side JavaScript
4. **Token Rotation**: Used refresh tokens are revoked; reuse triggers full family revocation
5. **Tenant Isolation**: Every query is scoped to `tenantId` from the authenticated JWT
6. **Password Hashing**: bcrypt with 10 salt rounds
7. **Environment Variables**: All secrets stored in `.env`, never hardcoded
8. **CORS Headers**: Controlled via Next.js config
9. **Audit Trail**: All significant actions are logged with user, tenant, IP, and timestamp

---

## 📝 License

Built for the DareXAI Full Stack AI Engineer Internship Challenge.
