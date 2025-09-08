# Document Summary Assistant

A web application that extracts text from documents and generates AI-powered summaries.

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
CORS_ORIGIN=http://localhost:5173
```

Frontend `.env`:
```
VITE_API_URL=http://localhost:3001
```