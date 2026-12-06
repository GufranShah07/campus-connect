# CampusConnect: Event Registration Portal

A server-side web application built with **Node.js + Express.js** (EJS templates).

## Features mapped to the assignment

| Requirement | Implementation |
|---|---|
| Routing | `routes/pages.js`, `routes/registrations.js`, `routes/api.js`; route params, query strings, `express.Router` |
| Middleware | Custom `logger`, `securityHeaders`; built-in `express.urlencoded/json/static`; `router.param`; `requireJson` |
| Request/response handling | HTML pages, JSON API, redirects (303), proper status codes (200/201/204/400/404/415/422/500) |
| Static files | `public/css/style.css`, `public/js/main.js` via `express.static` |
| Form processing | `POST /registrations` (Post/Redirect/Get) |
| Server-side validation | `validators/registration.js` (express-validator): required, length, regex, email, enum, duplicate check |
| Error handling | `middleware/errorHandlers.js`: 404 + central handler (HTML for browsers, JSON for `/api`) |
| Deployment | Render (`render.yaml` included) |

## Run locally

```bash
npm install
npm start          # http://localhost:3000
npm run dev        # auto-restart on file change (Node 18+)
```

## Routes

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | Home: event list |
| GET | `/about` | About / concept map |
| GET | `/registrations/new` | Registration form |
| POST | `/registrations` | Submit form (validated) |
| GET | `/registrations?event=ID` | List, optional filter |
| GET | `/registrations/:id` | Single registration |
| POST | `/registrations/:id/delete` | Cancel registration |
| GET | `/trigger-error` | Demo 500 error page |
| GET | `/api/health` | Health check |
| GET | `/api/events` | Events (JSON) |
| GET/POST | `/api/registrations` | List / create (JSON) |
| GET/DELETE | `/api/registrations/:id` | Read / delete (JSON) |

### Quick API tests

```bash
curl http://localhost:3000/api/health
curl -X POST http://localhost:3000/api/registrations \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"t@x.com","phone":"9123456789","year":"SY","event":"hackathon","terms":"true"}'
```

## Deploy on Render (free)

1. Create a GitHub repo and push this folder:
   ```bash
   git init
   git add .
   git commit -m "CampusConnect Express app"
   git branch -M main
   git remote add origin https://github.com/<your-username>/campus-connect.git
   git push -u origin main
   ```
2. Go to https://render.com and sign in with GitHub.
3. **New +** then **Web Service**, then pick your `campus-connect` repo.
4. Settings (auto-filled from `render.yaml` if you use *Blueprint*):
   - Runtime: **Node**
   - Build command: `npm install`
   - Start command: `npm start`
   - Instance type: **Free**
   - Environment variable: `NODE_ENV=production`
5. Click **Create Web Service**. After the build finishes you get a public URL such as `https://campus-connect.onrender.com`.
6. Verify: open `/`, `/registrations/new`, and `/api/health` on the live URL.

The app reads `process.env.PORT`, which Render sets automatically.

> **Note:** free hosts have an ephemeral disk, so saved registrations reset on redeploy or restart, and the free service sleeps after inactivity (first request can take about 50 s). For permanent data, replace `models/store.js` with MongoDB Atlas or PostgreSQL.

## Project structure

```
campus-connect/
  app.js                 # Express app: middleware + routes wiring
  server.js              # starts the HTTP server
  middleware/            # logger, securityHeaders, errorHandlers
  models/store.js        # data layer (memory + JSON file)
  validators/            # express-validator rules
  routes/                # pages, registrations (HTML), api (JSON)
  views/                 # EJS templates + partials
  public/                # static CSS / JS
  render.yaml            # Render blueprint
```
