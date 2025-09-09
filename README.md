# Document Summary Assistant

A web application that extracts text from documents and generates AI-powered summaries.

## Live

- **Frontend**: https://document-summary-assistant-jdn.vercel.app/
- **Backend API**: https://document-summary-assistant-kleb.onrender.com
  - Health: https://document-summary-assistant-kleb.onrender.com/api/health

## Features

- Upload PDF files and images
- Extract text using OCR
- Generate summaries in different lengths
- Clean, responsive interface

## Tech Stack

- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **AI**: OpenAI API

## Development

```bash
# Install dependencies
npm run dev:backend
npm run dev:frontend

# Start both servers
npm run dev
```

## Environment Variables

Backend `.env`:
```
OPENAI_API_KEY=your_key_here
# Comma-separated list supported
CORS_ORIGIN=http://localhost:5173,https://document-summary-assistant-jdn.vercel.app/
```

Frontend `.env`:
```
# Local
VITE_API_URL=http://localhost:3001
# Production
# VITE_API_URL=https://document-summary-assistant-kleb.onrender.com
```