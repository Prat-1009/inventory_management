# Inventory Management System (React + Node.js + SQLite)

Full-stack app for product inventory with search, filtering, inline editing, CSV import/export, and inventory history.

## Tech Stack
- Frontend: React (Vite)
- Backend: Node.js, Express, SQLite (sqlite3)

## Monorepo Structure
- server/ → Express API + SQLite
- client/ → React UI (Vite)

## Local Setup
1) Backend
- cd server
- npm install
- npm run migrate
- npm run seed
- npm start
- API base: http://localhost:3001

2) Frontend
- cd client
- npm install
- npm run dev
- Open http://localhost:5173
- Configure API base via .env: create client/.env with VITE_API_BASE=http://localhost:3001

## Features
- Search: GET /api/products/search?name=abc
- Filter: category dropdown (client-side)
- Inline edit: Edit → Save/Cancel, PUT /api/products/:id (validates uniqueness, stock >= 0)
- Import CSV: POST /api/products/import (multipart field: file). Required headers: name,unit,category,brand,stock,status,image
- Export CSV: GET /api/products/export (downloads CSV)
- Inventory history: GET /api/products/:id/history. Auto-logs on stock changes

## Deployment
- Backend (Render/Railway):
  - Root: server/
  - Build command: npm install
  - Start command: npm start
  - Node version: default
  - The app auto-runs DB migrations via postinstall
- Frontend (Netlify/Vercel):
  - Root: client/
  - Build command: npm run build
  - Publish directory: client/dist
  - Environment variable: VITE_API_BASE=<your backend base URL>

## API Endpoints
- GET / → health
- GET /api/products
- GET /api/products/search?name=abc
- GET /api/products/:id/history
- PUT /api/products/:id
- POST /api/products/import (multipart field name: file)
- GET /api/products/export

## Notes
- Add New Product/Delete are placeholders in UI (optional requirement).
- Status badge: green for "In Stock", red for "Out of Stock".
- CSV import: skips duplicates by name (case-insensitive) and returns summary.
