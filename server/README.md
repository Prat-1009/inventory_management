# Inventory Backend

Scripts:
- npm run migrate
- npm run seed
- npm run dev
- npm start

Env:
- SQLITE_PATH (optional)
- PORT (Render provides)

Routes:
- GET / -> health
- GET /api/products
- GET /api/products/search?name=abc
- GET /api/products/:id/history
- PUT /api/products/:id
- POST /api/products/import (multipart field: file)
- GET /api/products/export
