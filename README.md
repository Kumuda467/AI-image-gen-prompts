# ⚡ AI Prompt Library

A full-stack application for curating, sharing, and discovering high-quality AI prompts. Built with **Angular 17**, **Django**, **PostgreSQL**, and **Redis**, fully containerized with Docker.

![Stack](https://img.shields.io/badge/Frontend-Angular%2017-dd0031?style=flat-square)
![Stack](https://img.shields.io/badge/Backend-Django%204.2-092E20?style=flat-square)
![Stack](https://img.shields.io/badge/Database-PostgreSQL%2015-4169E1?style=flat-square)
![Stack](https://img.shields.io/badge/Cache-Redis%207-DC382D?style=flat-square)
![Stack](https://img.shields.io/badge/Auth-JWT-000000?style=flat-square)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [API Reference](#api-reference)
- [Creating a User](#creating-a-user)
- [Project Structure](#project-structure)
- [Architectural Decisions](#architectural-decisions)

---

## Overview

AI Prompt Library is a production-ready platform where users can:

- **Browse** a curated collection of AI prompts in a beautiful card grid
- **Create** new prompts with title, content, complexity rating, and tags
- **View** detailed prompt pages with live view counts powered by Redis
- **Filter** prompts by tags
- **Authenticate** via JWT to access protected endpoints

---

## Features

| Feature | Description |
|---------|-------------|
| 🃏 Card Grid | Responsive card layout with complexity badges and view counts |
| 🏷️ Tagging System | ManyToMany tags, create-on-write, filter by tag |
| 👁️ View Counter | Redis-backed real-time view tracking (INCR per detail fetch) |
| 🔐 JWT Authentication | Login with username/password, Bearer token for protected routes |
| 🎨 Premium UI | Dark glassmorphism design, micro-animations, skeleton loaders |
| 🐳 Docker Ready | One-command startup with `docker-compose up --build` |

---

## Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Angular    │────▶│    Django    │────▶│  PostgreSQL  │
│  Port 4200   │     │  Port 8000   │     │  Port 5432   │
│  (Frontend)  │     │  (Backend)   │     │  (Database)  │
└──────────────┘     └──────┬───────┘     └──────────────┘
                           │
                           ▼
                     ┌──────────────┐
                     │    Redis     │
                     │  Port 6379   │
                     │   (Cache)    │
                     └──────────────┘
```

All four services are connected via Docker's internal bridge network. Services reference each other by container name (e.g., the backend connects to `db` for PostgreSQL and `redis` for the cache).

---

## Quick Start

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) (20.10+)
- [Docker Compose](https://docs.docker.com/compose/install/) (v2+)

### Run the Application

```bash
# Clone the repository
cd ai-prompt-library

# Build and start all services
docker-compose up --build
```

This will:
1. Start PostgreSQL 15 with a `promptlib` database
2. Start Redis 7
3. Build the Django backend, run migrations, and serve on **http://localhost:8000**
4. Build the Angular frontend and serve on **http://localhost:4200**

### Create a Superuser (for JWT login)

```bash
# In a separate terminal, while containers are running:
docker-compose exec backend python manage.py createsuperuser
```

Follow the prompts to set username and password. You can then log in via the UI at `/login`.

---

## API Reference

### Prompts

| Method | URL | Description | Auth Required |
|--------|-----|-------------|:-------------:|
| `GET` | `/prompts/` | List all prompts | ❌ |
| `GET` | `/prompts/?tag=<name>` | Filter prompts by tag | ❌ |
| `POST` | `/prompts/` | Create a new prompt | ✅ Bearer JWT |
| `GET` | `/prompts/<id>/` | Get prompt detail + increment view count | ❌ |

### Authentication

| Method | URL | Description | Auth Required |
|--------|-----|-------------|:-------------:|
| `POST` | `/auth/login/` | Login → returns `{access, refresh}` | ❌ |
| `POST` | `/auth/refresh/` | Refresh access token | ❌ |

### Request / Response Examples

#### POST `/auth/login/`

```json
// Request
{ "username": "admin", "password": "yourpassword" }

// Response (200)
{
  "access": "eyJhbGciOi...",
  "refresh": "eyJhbGciOi...",
  "username": "admin"
}
```

#### POST `/prompts/`

```json
// Request (Authorization: Bearer <access_token>)
{
  "title": "Creative Story Generator",
  "content": "Write a compelling short story about a robot discovering emotions for the first time...",
  "complexity": 7,
  "tags": ["creative", "storytelling", "fiction"]
}

// Response (201)
{
  "id": 1,
  "title": "Creative Story Generator",
  "content": "Write a compelling short story about...",
  "complexity": 7,
  "tags": ["creative", "fiction", "storytelling"],
  "created_at": "2026-04-15T06:30:00.000000+00:00",
  "view_count": 0
}
```

#### GET `/prompts/1/`

```json
// Response (200) — view_count incremented automatically
{
  "id": 1,
  "title": "Creative Story Generator",
  "content": "Write a compelling short story about...",
  "complexity": 7,
  "tags": ["creative", "fiction", "storytelling"],
  "created_at": "2026-04-15T06:30:00.000000+00:00",
  "view_count": 42
}
```

---

## Creating a User

The application uses Django's built-in User model. To create a user for JWT authentication:

```bash
# Via Docker
docker-compose exec backend python manage.py createsuperuser

# Or locally (if running without Docker)
cd backend
python manage.py createsuperuser
```

---

## Project Structure

```
ai-prompt-library/
├── docker-compose.yml          # Orchestrates all 4 services
├── README.md
│
├── backend/
│   ├── Dockerfile              # Python 3.11 image
│   ├── requirements.txt        # Django, psycopg2, redis, PyJWT, cors-headers
│   ├── manage.py
│   ├── config/
│   │   ├── settings.py         # DB, Redis, CORS, JWT from env vars
│   │   ├── urls.py             # Root URL config
│   │   └── wsgi.py
│   └── prompts/
│       ├── models.py           # Prompt + Tag models (ManyToMany)
│       ├── views.py            # Manual Django views + JsonResponse
│       ├── urls.py             # Endpoint routing
│       ├── admin.py            # Django admin registration
│       └── apps.py
│
└── frontend/
    ├── Dockerfile              # Node 18 image
    ├── angular.json            # Angular CLI config
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── index.html
        ├── main.ts             # Standalone bootstrap
        ├── styles.css          # Design system (dark mode, glassmorphism)
        ├── environments/
        │   └── environment.ts  # apiUrl: http://localhost:8000
        └── app/
            ├── app.component.ts
            ├── app.config.ts   # provideRouter + provideHttpClient
            ├── app.routes.ts
            ├── interceptors/
            │   └── auth.interceptor.ts   # JWT Bearer token injection
            ├── services/
            │   ├── auth.service.ts       # Login, logout, token management
            │   └── prompt.service.ts     # CRUD + tag filtering
            └── components/
                ├── navbar/
                ├── prompt-list/          # Card grid + tag filter bar
                ├── prompt-detail/        # Full prompt + live view count
                ├── add-prompt/           # Reactive form + validation
                └── login/               # JWT authentication form
```

---

## Architectural Decisions

### Why Manual Django Views Instead of DRF?

Django REST Framework (DRF) is an excellent tool, but it introduces significant overhead for a focused API like this one:

1. **Simplicity**: With only 4-5 endpoints, raw `JsonResponse` + `json.loads()` keeps the codebase lean and understandable. There are no serializer classes, viewsets, or router configurations to manage.
2. **Full Control**: Manual views give us precise control over request parsing, validation logic, error response formats, and HTTP status codes without needing to learn DRF's abstraction layers.
3. **Smaller Footprint**: No DRF dependency means a smaller Docker image and faster container builds. We only pull in `PyJWT` for token handling.
4. **Educational Clarity**: The codebase explicitly shows how HTTP requests are processed — parsing JSON bodies, validating fields, querying the ORM, and constructing JSON responses — making it easier to understand, debug, and extend.

### Redis as Source of Truth for View Counts

View counts are stored exclusively in Redis (not persisted to PostgreSQL) for several reasons:

1. **Performance**: `INCR` is an O(1) atomic operation. Every prompt detail view triggers a Redis increment, avoiding a database write on every page load.
2. **No Contention**: PostgreSQL `UPDATE` for counters can cause row-level locking under concurrent traffic. Redis eliminates this bottleneck entirely.
3. **Acceptable Trade-off**: View counts are non-critical analytics data. If Redis restarts and loses counts, it's acceptable — the core prompt data in PostgreSQL remains intact.
4. **Scalability**: Redis can handle tens of thousands of increments per second on a single instance. For a production system, Redis Cluster or persistence (`AOF`) can be enabled with minimal configuration changes.

### Docker Networking Between Services

The `docker-compose.yml` leverages Docker's default bridge network:

1. **Service Discovery**: Each service is reachable by its service name (e.g., the backend connects to `db` for PostgreSQL and `redis` for the cache). Docker's embedded DNS resolves these names automatically.
2. **Health Checks**: Both `db` and `redis` define health checks. The backend's `depends_on` uses `condition: service_healthy` to ensure migrations only run after the database is fully ready.
3. **Port Mapping**: Only the backend (8000) and frontend (4200) expose ports to the host. PostgreSQL and Redis are accessible to other containers but not directly from the host (unless debugging).
4. **Environment Variables**: Database credentials and Redis host are injected via environment variables in the compose file, keeping `settings.py` environment-agnostic.

---

## Environment Variables

| Variable | Default | Service | Description |
|----------|---------|---------|-------------|
| `POSTGRES_DB` | `promptlib` | db, backend | Database name |
| `POSTGRES_USER` | `promptuser` | db, backend | Database user |
| `POSTGRES_PASSWORD` | `promptpass` | db, backend | Database password |
| `POSTGRES_HOST` | `localhost` | backend | PostgreSQL hostname |
| `REDIS_HOST` | `localhost` | backend | Redis hostname |
| `DJANGO_SECRET_KEY` | (insecure default) | backend | Django secret key |

---

## License

MIT © 2026
