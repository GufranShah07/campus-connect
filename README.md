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
