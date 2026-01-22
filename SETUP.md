# Classroom-AI Setup Guide

## Database Setup (Supabase)

1. Go to [https://supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Copy your connection string from `Project Settings > Database > Connection String`
4. Update `.env`:
   ```
   DATABASE_URL=postgresql://postgres:[PASSWORD]@[PROJECT_ID].supabase.co:5432/postgres
   ```

## AI Setup (Google Gemini - FREE)

1. Go to [https://aistudio.google.com](https://aistudio.google.com)
2. Click "Get API Key"
3. Copy your API key
4. Update `.env`:
   ```
   GOOGLE_API_KEY=your_api_key_here
   ```

## Running the App

```bash
# Install dependencies (already done)
npm install

# Push database schema to Supabase
npm run db:push

# Start dev server
npm run dev
```

The app will be available at `http://localhost:3000` or `http://localhost:5173`

## Features

- ✅ Free Google Gemini AI (No credits needed)
- ✅ Free Supabase database (PostgreSQL)
- ✅ Full-stack classroom management app
- ✅ Chat with AI
- ✅ Event management
- ✅ Attendance tracking
- ✅ QR code scanning

## Environment Variables (.env)

```
DATABASE_URL=postgresql://postgres:[PASSWORD]@[PROJECT].supabase.co:5432/postgres
NODE_ENV=development
PORT=3000
GOOGLE_API_KEY=your_key_here
```
