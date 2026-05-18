# CustomCraft

Triple-project monorepo: server + two independent React frontends. No monorepo tooling — each dir has its own `package.json`, `node_modules`, and lockfile.

## Projects

| Directory | What | Module | Entry |
|-----------|------|--------|-------|
| `server/` | Express API (port 5000) | CommonJS | `server/server.js` |
| `client/` | CustomCraft React storefront | ESM | `client/src/main.jsx` |
| `project-management-main/` | Separate PM app (GreatStack, not related) | ESM | `src/main.jsx` |

## Commands

### Server
```
cd server
npm run dev          # nodemon server.js (auto-restart)
npm start            # node server.js
```

### Client (CustomCraft)
```
cd client
npm run dev          # vite dev server (default :5173)
npm run build        # vite build
npm run lint         # eslint .
```

### Project Management
```
cd project-management-main
npm run dev          # vite dev server
npm run build
npm run lint
```

## Setup

1. **MongoDB** must be running locally on `mongodb://127.0.0.1:27017`
2. Server env vars in `server/.env`:
   - `PORT` (default 5000), `MONGO_URI`, `JWT_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` — for real email (optional; falls back to Ethereal test if missing)
3. Client env vars in `client/.env`:
   - `VITE_RAZORPAY_KEY_ID` — must match the server `RAZORPAY_KEY_ID`
4. Admin account bootstrap: `node server/createAdmin.js` (creates `admin@customcraft.com` / `adminpassword123`)
5. Seed products: hit `GET http://localhost:5000/api/products/seed` or run `node seed2.js`

## Auth features

- **Forgot password**: 3-step flow in `client/src/pages/Auth.jsx` — email → OTP → new password
- **Nodemailer**: Uses SMTP from `.env` if configured, otherwise falls back to Ethereal test accounts

## Architecture quirks

- **Server is CommonJS**, both frontends are **ESM** — do not mix `require`/`import` across boundaries
- Client hardcodes `http://localhost:5000` for API — no env var for backend URL
- `uploads/` dir in server is served as static files at `/uploads`
- Razorpay test keys are in `.env` — do not commit real keys
- Root `package.json` has duplicate server deps (mongoose, express, razorpay) — unclear which one runs the server; prefer `server/` commands

## Module conventions

- **server/**: CommonJS (`require`/`module.exports`), no `"type": "module"` in its `package.json`
- **client/**: ESM (`import/export`), `"type": "module"` in package.json
- **project-management-main/**: ESM, `"type": "module"`, uses Tailwind v4 via Vite plugin (not PostCSS)

## No tests, no CI

- No test framework anywhere in the repo
- No CI/CD configuration

## Things to update

- `client/index.html` title is `"client"` — should be `"CustomCraft"`
- No `.gitignore` at root — `node_modules/`, `.env`, `server/uploads/` should be ignored
- `seed.js` is abandoned/broken — use `seed2.js` or the `/api/products/seed` endpoint instead
