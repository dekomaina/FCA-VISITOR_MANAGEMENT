
# Visitor Management — Full Stack (Frontend + Backend)

Includes:
- Frontend: React + Vite + Tailwind (webcam-only capture)
- Backend: Express + MongoDB + JWT, M-Pesa STK Push + callback, PDF export

## Run everything (one command)
1) Backend env: copy `backend/.env.example` → `backend/.env` and fill values.
2) (Optional) Frontend env: `frontend/.env` with `VITE_API_URL=https://fca-visitor-management.onrender.com`
3) Install:
```bash
npm install
npm run install:all
```
4) Start both:
```bash
npm run dev
```
- Frontend: http://localhost:5173
- Backend:  https://fca-visitor-management.onrender.com

## Callback note
Use ngrok to expose backend and set `MPESA_CALLBACK_URL` accordingly.
