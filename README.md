![NoJam Logo Long](assets/logo-long.png)
> DISCLAIMER: NoJam is designed for the _Municipality of Trento_ (but is extensible to other municipalities and provincial authorities). It is being developed as part of the **Software Engineering** course at **Università di Trento**.

---

**NoJam** integrates authoritative data from municipal bodies with crowdsourced user updates to provide high-granularity, real-time traffic management and dynamic routing.

## Installation and running

Requirements: Node.js 22 or newer, npm, and a MongoDB instance (local or Atlas).

```bash
# Backend (Express + TypeScript)
npm install
cp .env.example .env        # fill in the variables; never commit .env
npm run dev                 # API on http://localhost:3000 (requires MONGODB_URI)
npm test                    # tests with Vitest (uses MONGO_URI if set, otherwise an in-memory MongoDB)
npm run typecheck

# Frontend (Vue 3 + TypeScript)
cd frontend
npm install
npm run dev                 # app on http://localhost:5173 (map at /map)
npm run build
```
