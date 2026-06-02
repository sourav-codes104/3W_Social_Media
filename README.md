# 3W Mini Social Post Application

Full-stack internship assignment app with React, Express, and MongoDB.

## Features

- Signup and login with email/password
- Public feed with posts from all users
- Create text posts, image posts, or both
- Like and unlike posts
- Add comments
- Stores data in only two MongoDB collections: `users` and `posts`

## Project Structure

```text
backend/
  src/
frontend/
  src/
```

## Run Locally

### Backend

```bash
cd backend
copy .env.example .env
npm install
npm run dev
```

Set `MONGO_URI` in `backend/.env`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend defaults to `http://localhost:5173` and the backend defaults to `http://localhost:5000`.
