# Security Incident Tracker

React (Vite) + Node/Express + PostgreSQL.

## Run with Docker Compose
    docker compose up --build -d
    # open http://localhost

## Run locally (dev)
    # 1) DB
    docker run -d --name pg-dev -e POSTGRES_USER=admin -e POSTGRES_PASSWORD=secret123 -e POSTGRES_DB=incidents -p 5432:5432 postgres:16-alpine
    # 2) backend
    cd backend && npm install && npm start
    # 3) frontend
    cd frontend && npm install && npm run dev   # http://localhost:5173
