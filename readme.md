AI-Powered RFP Management System

A complete end-to-end procurement application enabling AI-driven RFP creation, vendor communication, proposal extraction, and automated proposal comparison & vendor recommendation.

## 1. Project Setup

### 1.a Prerequisites
- Ensure the following are installed:
- Node.js ≥ 18.x
- npm ≥ 9.x
- SQLite (bundled with the project)
- Mailtrap Account (for email sending + inbox)
- OpenAI API Key (Not needed if model is run locally)

Create a .env file in /backend:
```
PORT=4000
OPENAI_API_KEY=your key
OPENAI_URL=Not needed if model is run locally
OPENAI_MODEL=openai/gpt-oss-20b
MAILTRAP_API_KEY=your mailtrap key
MAILTRAP_ACC_ID=your mailtrap account id
MAILTRAP_INBOX_ID=your mailtrap inbox is
SMTP_HOST=your mailtrap host
SMTP_PORT=587
SMTP_USER=your mailtrap user
SMTP_PASS=your mailtrap pass
REDIS_URL=redis://localhost:6379 
```

### 1.b Install Steps
#### Backend
```
cd backend
npm install
npm run dev
```
#### Frontend
```
cd frontend/rfp-ui
npm install
npm run dev
```

### 1.c Configure Email Sending & Receiving
#### Sending Emails
- Create a Mailtrap Inbox in "Email Testing".
- Copy:
  - API token
  - Inbox Id
  - Account Id

### 1.d Run Everything Locally
#### Start Backend
```
cd backend
npm run dev
```
#### Start Frontend
```
cd frontend/rfp-ui
npm run dev
```
### Run Redis using Docker
```
docker run --name my-redis -p 6379:6379 -d redis:7
```
#### Access UI at:
- http://localhost:5173

## 2. Tech Stack
### 2.a Frontend
- React + Vite
- Vanilla CSS
- Fetch API

### 2.b Backend
- Node.js
- Express.js
- SQLite (persistent file DB)

### 2.c AI Provider
- OpenAI openai/gpt-oss-20b-  for:
- Chat-based RFP extraction
- Email proposal parsing
- Proposal comparison & scoring
- Vendor email generation

### 2.d Email
- Mailtrap Email Testing
- Send emails
- Fetch inbound messages via polling

## 3. API Documentation
Below are the core backend endpoints.

- POST /api/rfps/chat - Create RFP
- Body
```
{
  "messages": [{ "role": "user", "content": "text" }],
  "current_rfp": { },
  "saveRfp": false
}
```
- Success Response 
```
{
  "assistant_message": "response...",
  "updated_rfp": { ... },
  "is_rfp_complete": true
}
```
- GET /api/rfps - Gets all rfps
```
- Success Response
[
  {
    "id": 1,
    "title": "Procurement of Laptops and Monitors",
    "created_at": "..."
  }
]
```
- POST /api/vendors/send - Sends email to selected vendors
- Body
```
{
  "vendor_ids": [1,2],
  "rfp_id": 3
}
```
- GET /api/rfps/compare/:rfpId - Returns RFP, All proposals, AI-generated comparison table, scores, recommendations and Summary

## 4. Decisions & Assumptions

### 4.a Key Design Decisions
- Chat-based RFP creation instead of forms for a more natural flow.
- Bare-minimum extraction ensures dynamic dialogs (asks only what’s missing).
- Polling mail inbox instead of webhooks due to Mailtrap limitations.
- AI-first system → Most business logic (comparison, extraction) handled by prompts.
- SQLite used for simplicity and single-file portability.
- Scoring system inside AI allows flexible vendor evaluation logic.

### 4.b Assumptions
- Vendor emails contain an RFP ID or are marked invalid.
- All proposals follow a roughly structured format (list items + price).
- Only text emails are supported (attachments ignored).
- AI extraction is reliable for classification and parsing.
- Vendor names taken from email headers if missing in body.

### 5. AI Tools Usage
#### 5.a Tools Used
- ChatGPT (GPT-5.1)

#### 5.b What They Helped With
- Boilerplate Express setup
- React components for chat UI and modals
- Writing complex AI prompts (RFP extraction, email parsing, comparison scoring)