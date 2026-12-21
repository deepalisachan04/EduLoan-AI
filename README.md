# 🎓 EduLoan AI — Intelligent Education Loan Advisory Platform

**[Open EduLoan AI on Render](https://deepali-eduloan-ai.onrender.com)**

Try the repayment calculator, historical lender screening and document checklist. The application tracker stores entries in this browser. Use sample data only. Gemini features are disabled on this public deployment. The free service can take about a minute to wake up.

**[Compare loan terms in the browser calculator](https://deepali-sachan-projects.lushjaguar512.chatgpt.site/#eduloan)**

EduLoan AI helps students compare repayment scenarios and identify lender criteria to verify. A Next.js dashboard connects to Flask for repayment calculations, historical comparisons and optional Gemini chat. Research searches locally supplied text. No policy corpus ships with the app.

![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-000000?logo=flask&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Gemini](https://img.shields.io/badge/Google-Gemini-4285F4?logo=google&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)
![Status](https://img.shields.io/badge/Status-Development-orange)

EduLoan AI is a full-stack, AI-powered education financing assistant designed to help students explore loan options, understand borrowing costs, organize documents and track applications. It combines conversational AI with deterministic financial calculations, historical lender screening and local policy retrieval to make education loan research more accessible and transparent.

> **Disclaimer:** This project provides educational information, not loan approval or professional financial advice. Historical lender records are unverified and must not be treated as current offers.

## Table of contents

- [Features](#features)
- [Architecture](#architecture)
- [Technology stack](#technology-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Using the platform](#using-the-platform)
- [Retrieval pipeline](#retrieval-pipeline)
- [API reference](#api-reference)
- [Testing](#testing)
- [Privacy and limitations](#privacy-and-limitations)
- [Roadmap](#roadmap)
- [Contributing](#contributing)

## Features

| Module | Functionality |
| --- | --- |
| Dashboard | Overview of screened lenders, tracked applications and checked documents |
| AI Counselor | Gemini-powered chat, Markdown responses, suggested questions, voice input, read-aloud and conversation summaries |
| Student Profile | Study destination, university, course, funding requirements, currency, admission, collateral and co-applicant details |
| Eligibility Screening | Python-based checks against historical destination, collateral, US co-signer and same-currency loan limits |
| Lender Comparison | Historical rates, maximum amounts, screening status and explanations |
| EMI Calculator | Monthly repayment, total interest, total repayment and capitalized moratorium balance |
| Research | Keyword-based retrieval from manually curated policy documents, with source URLs and curator-supplied dates |
| Documents | General document checklist and AI analysis of redacted text or TXT files |
| Applications | Add, update and remove application records stored in browser local storage |
| Conversation Memory | SQLite-backed chat history and reset functionality |

## Architecture

```mermaid
flowchart TD
    U[Student] --> F[Next.js dashboard]
    F --> A[Flask REST API]
    A --> C[Loan Counselor Agent]
    A --> T[Python financial and screening tools]
    A --> R[Local lexical retrieval]
    C --> T
    C --> R
    C <--> G[Gemini REST API]
    C <--> S[(SQLite chat history)]
    T --> L[Historical lender dataset]
    R --> P[Curated TXT policy files]
    F <--> B[(Browser application storage)]
```

The backend computes screening results and retrieves relevant policy passages before constructing the counseling prompt. Gemini generates explanations using this context. Calculator requests are handled directly by Python; they do not depend on LLM arithmetic. This is a tool-augmented conversational architecture, not autonomous function calling.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js 15.1.3, React 19, Tailwind CSS, Lucide React |
| Markdown | react-markdown, remark-gfm |
| Voice | Browser Speech Recognition and Speech Synthesis APIs |
| Backend | Python, Flask, Flask-CORS, python-dotenv |
| AI | Google Gemini REST API (`generateContent`), configurable model |
| Retrieval | Local TXT chunking and lexical overlap scoring |
| Storage | SQLite, browser localStorage |
| Testing | Python unittest |

## Project structure

```text
EduLoan-AI/
├── backend/
│   ├── app.py                   # Flask API routes
│   ├── loan_counselor_agent.py  # Gemini integration and chat memory
│   ├── features.py              # EMI, screening, checklist and retrieval
│   ├── helpers.py               # Lender data formatting
│   ├── requirements.txt
│   ├── .env.example
│   ├── wsgi.py
│   ├── sources/                 # Curated policy documents
│   │   └── README.md
│   ├── utils/
│   │   └── constant.py          # Historical lender records
│   └── tests/
│       ├── test_agent.py
│       └── test_features.py
├── my-app/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.js          # Dashboard and tools
│   │   │   ├── Counselor.js     # Chat interface
│   │   │   └── layout.js
│   │   └── global.css
│   ├── public/
│   ├── package.json
│   └── .env.example
├── legacy/                      # Inactive earlier implementation
├── .gitignore
└── README.md
```

## Getting started

### Prerequisites

- Python 3.10+ and pip
- Node.js 20+ and npm (recommended for local development)
- A Gemini API key with access to a supported model
- Internet connectivity for AI features
- A compatible browser for optional voice features

Obtain a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey). Keep the key on the backend only.

### 1. Set up the backend

Extract or clone your repository and open a terminal in its root. Keep a backup of any existing database and `.env` file.

**Windows PowerShell**

```powershell
cd backend
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

**macOS / Linux**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
```

Only copy the example if `.env` does not already exist. Edit `backend/.env`:

```env
GOOGLE_GENAI_API_KEY=your_gemini_api_key
GOOGLE_GENAI_MODEL=gemini-3.5-flash-lite
```

The model is the default configured in this release; access depends on your Gemini account and current API availability.

Start Flask:

```powershell
# Windows
.\.venv\Scripts\python.exe app.py
```

```bash
# macOS / Linux, with virtual environment activated
python app.py
```

Backend: `http://127.0.0.1:8000`

Health check: [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)

The health endpoint reports whether a key is configured; it does not verify model access or quota. The root URL is not an API route.

### 2. Set up the frontend

Open another terminal from the project root:

```bash
cd my-app
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The frontend defaults to `http://127.0.0.1:8000`. To explicitly configure it, create `my-app/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Restart Next.js after changing environment variables. The backend permits local frontend origins on port 3000.

## Using the platform

1. Open **Profile** and enter study and financing details.
2. Open **AI Counselor** and complete required chat fields, including the name and positive loan amount. Nonempty dashboard profile fields override corresponding chat fields.
3. Run **Eligibility** to screen historical lender records, then review **Compare loans**.
4. Open **Calculator** and enter principal, annual interest rate, repayment years and moratorium months.
5. Use **Research** to search locally curated policy evidence.
6. Use **Documents** to load the checklist or analyze redacted text.
7. Use **Applications** to track lender application progress.

Example questions:

- What loan options should I investigate for a master's degree in Italy?
- What documents are commonly required for an education loan?
- What should I verify before applying for a collateral-free loan?
- How do I compare repayment terms across lenders?

### Eligibility screening

The screening engine returns **Needs verification** or **Historical mismatch**, together with explanatory reasons. Neither status establishes approval or rejection by a lender. Different currencies are not converted or compared against amount limits.

### EMI calculation

For principal `P`, annual percentage rate `a`, moratorium months `g` and repayment months `n`:

```text
r = a / 1200
B = P × (1 + r × g)
EMI = B × r / (1 − (1 + r)^(-n))
Total repayment = EMI × n
Total interest = Total repayment − P
```

For zero interest, `EMI = B / n`. The model assumes fixed interest, simple unpaid moratorium interest capitalized once, and monthly repayment thereafter. Fees, variable rates and staged disbursements are excluded. All monetary values use the input currency.

## Retrieval pipeline

EduLoan AI includes a lightweight retrieval-augmented generation pipeline. It does not bundle verified policy documents or fetch live websites.

Add a UTF-8 `.txt` file under `backend/sources/` with this structure:

```text
Source: https://official-lender.example/policy
Verified: YYYY-MM-DD

Paste the manually verified policy text here.
```

Replace the placeholder URL and date with real values. Include relevant loan terms, eligibility criteria, fees and collateral requirements.

The backend reads up to 100,000 characters per file, divides text into 1,200-character passages, scores query-word overlap and returns up to four matching passages. Source URLs and curator-supplied verification dates accompany the results. Retrieved evidence is included in the counseling prompt when available; the metadata itself is not independently validated by the application.

## API reference

Base URL: `http://127.0.0.1:8000`

| Method | Endpoint | Request / purpose |
| --- | --- | --- |
| GET | `/health` | Service and key configuration status |
| POST | `/chat` | `userId`, `message`, `student_details` |
| POST | `/reset` | `userId`; clears stored conversation |
| POST | `/user-report` | `userId`; generates conversation summary |
| POST | `/tools/emi` | `amount`, `rate`, `years`, optional `grace` |
| POST | `/tools/eligibility` | Student profile; screening results and checklist |
| POST | `/tools/research` | `query`; matching policy passages |
| POST | `/tools/document` | `text`; AI document analysis |

Example calculator request (bash):

```bash
curl -X POST http://127.0.0.1:8000/tools/emi \
  -H 'Content-Type: application/json' \
  -d '{"amount":2000000,"rate":10,"years":10,"grace":0}'
```

Example chat request body:

```json
{
  "userId": "demo-session",
  "message": "What education loan options should I explore?",
  "student_details": {
    "name": "Demo Student",
    "origin_country": "India",
    "destination_country": "Italy",
    "course_of_study": "Masters",
    "loan_amount_needed": 2000000,
    "currency": "INR"
  }
}
```

## Testing

From `backend/`, run the included unit tests:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests
```

On macOS/Linux with the environment activated:

```bash
python -m unittest discover -s tests
```

The suite covers conversation history/reset, missing API key handling, standard and zero-interest EMI, invalid amounts and historical screening. For frontend validation, run `npm run build` from `my-app/` and manually test each dashboard tab. Live Gemini requests require a valid key and available model quota.

## Troubleshooting

| Issue | Suggested action |
| --- | --- |
| Gemini HTTP 404 | Check model availability and update `GOOGLE_GENAI_MODEL` |
| Gemini HTTP 400 / 403 | Check the returned error, key and model permissions |
| Gemini HTTP 429 | Check quota and rate limits before retrying |
| Failed to fetch | Confirm Flask is running on port 8000 and Next.js on port 3000 |
| No research results | Add correctly formatted policy TXT files and try relevant keywords |
| Voice unavailable | Try a compatible browser and grant microphone permission |
| Complete all profile fields | Fill required chat details and enter a positive loan amount |

## Privacy and limitations

- Intended for local development; no production authentication, authorization or rate limiting is implemented. Session IDs are not authentication credentials.
- Chat messages are stored in `backend/conversations.sqlite3`; the latest 20 messages are retrieved for context. Reset clears the session's stored messages.
- Student profile and checklist state are not persisted across page refreshes. Application tracking is stored locally in the browser.
- Chat context and submitted document text are sent to Gemini. Remove sensitive identifiers, financial account details and personal documents before use.
- The document analyzer supports redacted text/TXT only, not PDF extraction. The UI limits TXT uploads to approximately 20 KB.
- Lender data is historical and unverified. No currency conversion, live lender research or autonomous tool calling is implemented.
- The frontend retains its existing Next.js version for compatibility. Upgrade to a supported, patched release and review security before deployment.
- AI outputs may contain mistakes; verify all financial claims directly with official lenders.

## Roadmap

- [x] Conversational Gemini integration and SQLite history
- [x] Dashboard, profile and lender screening
- [x] EMI and moratorium calculator
- [x] Local policy retrieval and text analysis
- [x] Browser-local application tracking
- [ ] Verified, regularly updated lender policy corpus
- [ ] Semantic retrieval using embeddings and ChromaDB
- [ ] Gemini function calling and agent orchestration
- [ ] Official-source live research and citation validation
- [ ] PDF extraction and downloadable financing reports
- [ ] Verified currency conversion and richer repayment models
- [ ] Authentication, authorization and secure persistent profiles
- [ ] Frontend end-to-end tests, CI/CD and production deployment

## Contributing

Contributions are welcome. Create a feature branch, implement focused changes, add tests and submit a pull request explaining the change. Never commit API keys, conversation databases or personal student data. For lender data changes, include an official source and verification date.

---

**EduLoan AI** — Combining conversational AI, financial computation and evidence retrieval to support informed education financing research.
