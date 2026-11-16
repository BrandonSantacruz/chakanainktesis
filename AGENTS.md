# Chakana Ink Project Rules

## Architecture

- The frontend uses React and Vite in `frontend/` and runs on port 3000.
- The backend uses Node.js and Express in `backend/` and runs on port 4000.
- The backend connects to Neon PostgreSQL with `pgvector` for portfolio similarity search.

## UI Constraint

- Never modify Tailwind CSS, colors, or layout structure unless explicitly requested.

## Git Hygiene

- Keep `.env` files, `node_modules/`, and `frontend/dist/` ignored in `.gitignore`.
