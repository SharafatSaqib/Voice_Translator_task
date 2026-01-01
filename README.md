# Voice Translate - Setup and Running Guide

## Prerequisites

1. **Node.js** 
2. **MongoDB** - Either:
   - Local MongoDB instance running on `localhost:27017`
   - MongoDB Atlas cloud database
3. **OpenAI API Key** - Get from https://platform.openai.com/api-keys

## Environment Setup

### 1. Create `.env` file

Copy the provided `.env.example` or create a new `.env` file in the project root:

```bash
cp .env.example .env
```

### 2. Configure Environment Variables

Edit `.env` with your settings:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017

# For MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/voice_translate?retryWrites=true&w=majority

# OpenAI API Key (required for translation)
OPENAI_API_KEY=sk-your-actual-api-key-here

# Server Port
PORT=5000

# Environment
NODE_ENV=development
```

## Running the Application

### Option 1: Run Client and Server Together (Recommended)

```bash
npm run dev:all
```

This will start:
- **Server**: Running on `http://localhost:5000`
- **Client**: Running on `http://localhost:5173` (Vite dev server)

The server serves the API, and the client development server provides hot reload for React changes.

### Option 2: Run Server Only

```bash
npm run dev
```

Server runs on `http://localhost:5000`

### Option 3: Run Client Only

```bash
npm run dev:client
```

Client runs on `http://localhost:5173`

### Option 4: Production Build

```bash
npm run build
npm start
