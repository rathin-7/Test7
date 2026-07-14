# Healthcare CRM - AI Interaction Logger

An AI-first Healthcare CRM module for logging HCP (Healthcare Professional) interactions using natural language. Built with LangGraph.js, Groq LLM, React, and PostgreSQL.

## Project Overview

Pharma sales reps meet 10-15 doctors daily and spend 15-20 minutes logging each interaction manually. This AI-powered CRM reduces that to under 2 minutes by understanding natural language input and auto-filling the interaction form.

**How it works:**
1. User types a natural description of the meeting
2. LangGraph agent analyzes intent and extracts structured data
3. AI calls appropriate tools (log_interaction, add_attendee, set_followup)
4. Redux store updates the form fields automatically
5. Smooth Framer Motion animations provide visual feedback

## Features

- **Natural Language Input** - Describe interactions in plain English
- **AI Auto-Fill** - Form fields populated automatically via LangGraph
- **5 Specialized Tools** - log_interaction, edit_interaction, clear_form, add_attendee, set_followup
- **Real-time Chat** - Interactive AI assistant with typing indicators
- **Smooth Animations** - Framer Motion for fade, slide, and scale effects
- **Responsive Design** - Works on desktop, tablet, and mobile
- **PostgreSQL Storage** - Persistent data with 6 relational tables
- **Toast Notifications** - Immediate feedback for user actions

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, TailwindCSS |
| State Management | Redux Toolkit |
| Animations | Framer Motion |
| Backend | Node.js, Express.js |
| AI Agent | LangGraph.js (StateGraph) |
| LLM | Groq (Llama 3.1-8B-Instant) |
| Database | PostgreSQL |
| Validation | Zod |

## Folder Structure

```
healthcare-crm/
├── backend/
│   ├── src/
│   │   ├── config/index.js
│   │   ├── controllers/
│   │   │   ├── chat.controller.js
│   │   │   ├── form.controller.js
│   │   │   ├── history.controller.js
│   │   │   └── tools.controller.js
│   │   ├── middleware/
│   │   │   ├── asyncHandler.js
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   ├── db.js
│   │   │   └── schema.js
│   │   ├── routes/
│   │   │   ├── chat.routes.js
│   │   │   ├── form.routes.js
│   │   │   ├── history.routes.js
│   │   │   └── tools.routes.js
│   │   ├── services/langgraph/
│   │   │   ├── agent.js
│   │   │   └── tools/
│   │   │       ├── index.js
│   │   │       ├── logInteraction.js
│   │   │       ├── editInteraction.js
│   │   │       ├── clearForm.js
│   │   │       ├── addAttendee.js
│   │   │       └── setFollowup.js
│   │   ├── validators/index.js
│   │   └── server.js
│   ├── migrations/run.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── chat/AIChat.jsx
│   │   │   ├── form/InteractionForm.jsx
│   │   │   └── layout/Layout.jsx
│   │   ├── pages/CRMPage.jsx
│   │   ├── services/api.js
│   │   ├── store/
│   │   │   ├── index.js
│   │   │   ├── selectors/index.js
│   │   │   └── slices/
│   │   │       ├── chatSlice.js
│   │   │       ├── interactionSlice.js
│   │   │       └── uiSlice.js
│   │   ├── styles/index.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── .env.example
├── .gitignore
└── README.md
```

## Installation

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Groq API key (free at https://console.groq.com)

### Backend Setup

```bash
cd backend
npm install
```

### Frontend Setup

```bash
cd frontend
npm install
```

## Environment Variables

Create `backend/.env` from the example:

```bash
cp .env.example backend/.env
```

| Variable | Description | Required |
|----------|-------------|----------|
| `GROQ_API_KEY` | Groq API key for LLM | Yes |
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `PORT` | Backend server port | No (default: 5000) |
| `FRONTEND_URL` | Frontend URL for CORS | No (default: http://localhost:5173) |

## PostgreSQL Setup

```sql
CREATE DATABASE healthcare_crm;
```

Run migrations:

```bash
cd backend
npm run migrate
```

This creates 6 tables: `hcp`, `interactions`, `attendees`, `materials`, `followups`, `chat_history`

## Running Backend

```bash
cd backend
npm run dev
```

Server starts at `http://localhost:5000`

## Running Frontend

```bash
cd frontend
npm run dev
```

Frontend starts at `http://localhost:5173`

## LangGraph Integration

The AI agent uses a StateGraph with conditional edges:

```
User Message → Agent Node (LLM) → [Tools Node] → Agent Node → Response
                      ↑                    ↑
                 Tool Calls ──────────────┘
```

### Available Tools

| Tool | Description |
|------|-------------|
| `log_interaction` | Extract and log full interaction details |
| `edit_interaction` | Patch specific form fields |
| `clear_form` | Reset all form fields |
| `add_attendee` | Add attendees (with dedup) |
| `set_followup` | Set follow-up actions and reminders |

### Example Usage

**Type in chat:**
> "Today I met Dr. Emily Johnson at Apollo Hospital. We discussed CardioPlus for hypertension. She responded positively and requested 20 sample packs."

**AI extracts and auto-fills:**
- HCP Name: Dr. Emily Johnson
- Hospital: Apollo Hospital
- Interaction Type: Meeting
- Topics: CardioPlus, hypertension
- Samples: 20 sample packs
- Sentiment: Positive

## Screenshots

### AI Chat Interface
![AI Chat](screenshots/ai-chat.png)

### Auto-Filled Form
![Auto-Filled Form](screenshots/auto-filled-form.png)

### Responsive Layout
![Responsive](screenshots/responsive.png)

## API Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat` | Send message to AI assistant |
| GET | `/api/chat/history/:sessionId` | Get chat history |
| POST | `/api/form` | Save interaction |
| GET | `/api/form` | Get all interactions |
| GET | `/api/form/:id` | Get single interaction |
| GET | `/api/history` | Search interactions |
| GET | `/api/history/hcp` | Search HCPs |
| GET | `/api/tools` | List available tools |

## State Management

### Redux Slices

- **chatSlice** - Messages, loading state, session ID
- **interactionSlice** - Form fields, CRUD operations, auto-fill
- **uiSlice** - Dark mode, sidebar, active tab

## Future Improvements

- [ ] WebSocket for real-time updates
- [ ] Voice input via Web Speech API
- [ ] Analytics dashboard with Chart.js
- [ ] PDF export of interactions
- [ ] Multi-language support (i18n)
- [ ] Calendar sync (Google Calendar API)
- [ ] Mobile app (React Native)
- [ ] Role-based access control
- [ ] HIPAA compliance features

## Author

Built with AI assistance using LangGraph.js and Groq LLM.

## License

MIT
