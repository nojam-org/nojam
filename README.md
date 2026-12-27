![NoJam Logo Long](assets/logo-long.png)
> DISCLAIMER: NoJam is designed for the _Municipality of Trento_ (but is extensible to other municipalities and provincial authorities). It is being developed as part of the **Software Engineering** course at **Università di Trento**.

---

**NoJam** integrates authoritative data from municipal bodies with crowdsourced user updates to provide high-granularity, real-time traffic management and dynamic routing.

## Installazione ed esecuzione

Requisiti: Node.js 22 o superiore, npm.

```bash
# Backend (Express + TypeScript)
npm install
cp .env.example .env        # compilare le variabili, mai committare .env
npm run dev                 # API su http://localhost:3000
npm test                    # test con Vitest
npm run typecheck

# Frontend (Vue 3 + TypeScript)
cd frontend
npm install
npm run dev                 # app su http://localhost:5173
npm run build
```
