# Evaluación Final — Automatización PixelHub Arcade

## Objetivo

El estudiante deberá escribir los archivos de orquestación
(`docker-compose.yml` y `docker-compose.metrics.yml`) que levantan la app
completa. Los `Dockerfile` de cada servicio ya están hechos y no deben
modificarse. La entrega es la orquestación: conectar servicios, redes,
volúmenes, healthchecks, variables de entorno y el stack de métricas.

## Qué es la app

PixelHub Arcade: backend FastAPI + frontend Next.js + Postgres. Los usuarios
juegan minijuegos desde el frontend, que llama al backend para
login, guardar puntajes y ver leaderboard.

## Servicios que deben levantarse

### 1. `db` — Postgres

- Imagen: `postgres:16-alpine` (no hay Dockerfile propio, va imagen oficial)
- Env requeridas: `POSTGRES_USER=pixelhub`, `POSTGRES_PASSWORD=pixelhub`,
  `POSTGRES_DB=pixelhub`
- Necesita volumen persistente para `/var/lib/postgresql/data`
- Necesita **healthcheck** (`pg_isready -U pixelhub`) — el backend depende de
  que la base de datos esté lista, no solo iniciada, antes de correr
  migraciones.
- Puerto: expone `5432`

### 2. `backend` — FastAPI

- Build: `./backend` (tiene `Dockerfile`)
- `entrypoint.sh` corre `alembic upgrade head` y después levanta uvicorn en
  `0.0.0.0:8000` — no es necesario correr migraciones a mano, pero el compose
  debe esperar a que `db` esté healthy antes de arrancar `backend`.
- Env requeridas (ver `backend/.env.example` / `backend/app/config.py`):
  - `DATABASE_URL=postgresql+psycopg://pixelhub:pixelhub@db:5432/pixelhub`
    (el host `db` es el nombre del servicio Postgres en el compose — debe
    coincidir)
  - `SECRET_KEY`, `ALGORITHM=HS256`, `ACCESS_TOKEN_EXPIRE_MINUTES`
  - `CORS_ORIGINS=["http://localhost:3000"]`
- Expone `/health` (chequeo simple) y `/metrics` (formato Prometheus, vía
  `prometheus-fastapi-instrumentator` + contador custom
  `pixelhub_scores_submitted_total` en `app/metrics.py`)
- Puerto: `8000`
- Es útil montar el código como volumen para hot-reload en desarrollo
  (uvicorn corre con `--reload`)

### 3. `frontend` — Next.js

- Build: `./frontend` (tiene `Dockerfile`)
- `NEXT_PUBLIC_*` se inyectan en **build time** (son build args, no env vars
  de runtime) — el `Dockerfile` indica qué `ARG` acepta:
  `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_ENVIRONMENT`, `NEXT_PUBLIC_SENTRY_DSN`,
  `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`, y build-only
  `SENTRY_AUTH_TOKEN`/`SENTRY_ORG`/`SENTRY_PROJECT`.
- Depende de `backend` (no hace falta healthcheck estricto, pero sí
  `depends_on`)
- Puerto: `3000`

Con esto queda definido `docker-compose.yml` (stack base: `db` + `backend` +
`frontend`).

## Overlay de métricas (`docker-compose.metrics.yml`)

Los archivos de configuración de este stack **ya existen** y son fijos —
deben respetarse tal cual porque referencian nombres de servicio puntuales:

- `monitoring/prometheus.yml` scrapea targets `backend:8000` y
  `postgres-exporter:9187` → los servicios deben llamarse exactamente así.
- `monitoring/grafana/provisioning/datasources/prometheus.yml` apunta a
  `http://prometheus:9090` → el servicio Prometheus debe llamarse
  `prometheus`.
- `backend/db/init/01-pg-stat-statements.sql` corre solo si está montado en
  `/docker-entrypoint-initdb.d` del contenedor `db`, y solo activa el
  extension si Postgres arrancó con `shared_preload_libraries=pg_stat_statements`
  — esto va como `command:` override del servicio `db` en el overlay, no en
  el compose base.

Servicios que faltan agregar en este overlay:

| Servicio | Imagen | Env clave | Puerto | Depende de |
|---|---|---|---|---|
| `postgres-exporter` | `prometheuscommunity/postgres-exporter:v0.15.0` | `DATA_SOURCE_URI=db:5432/pixelhub?sslmode=disable`, `DATA_SOURCE_USER=pixelhub`, `DATA_SOURCE_PASS=pixelhub`, `PG_EXPORTER_EXTEND_QUERY_PATH` apuntando a `monitoring/postgres-exporter/queries.yaml` montado | `9187` | `db` healthy |
| `prometheus` | `prom/prometheus:v2.54.1` | — (config por volumen) | `9090` | `backend`, `postgres-exporter` |
| `grafana` | `grafana/grafana:11.2.0` | `GF_SECURITY_ADMIN_USER=admin`, `GF_SECURITY_ADMIN_PASSWORD` | `3001:3000` (mapear a 3001 para no chocar con frontend) | `prometheus` |

Grafana necesita volumen de datos propio, más los dos directorios de
`monitoring/grafana/provisioning` y `monitoring/grafana/dashboards` montados
de solo lectura para autoprovisionar el datasource y el dashboard.

Este archivo es **overlay**, no standalone: se combina con
`-f docker-compose.yml -f docker-compose.metrics.yml`, nunca se levanta solo.

## Pasos sugeridos

1. `cp backend/.env.example backend/.env` y
   `cp frontend/.env.local.example frontend/.env.local`
2. Escribir `docker-compose.yml` con `db`, `backend`, `frontend`.
3. `docker compose up -d --build` → validar con los checks de abajo.
4. Escribir `docker-compose.metrics.yml` como overlay agregando
   `postgres-exporter`, `prometheus`, `grafana`, y el `command:` +
   volumen extra sobre `db`.
5. `docker compose -f docker-compose.yml -f docker-compose.metrics.yml up -d --build`
   → validar métricas.

## Cómo probar que funciona

```bash
# backend vivo
curl http://localhost:8000/health
# → {"status":"ok"}

# métricas expuestas
curl http://localhost:8000/metrics | head

# db healthy
docker compose ps

# frontend responde
curl -I http://localhost:3000

# flujo completo a mano: abrir http://localhost:8000/docs (Swagger),
# registrar usuario → login → crear score → ver leaderboard

# (con overlay de métricas) targets de Prometheus arriba
curl http://localhost:9090/api/v1/targets | grep -o '"health":"[a-z]*"'
```

## URLs finales esperadas

| Servicio | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| Swagger docs | http://localhost:8000/docs |
| Health check | http://localhost:8000/health |
| Métricas backend | http://localhost:8000/metrics |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3001 (admin/admin por defecto) |
| Postgres | localhost:5432 |

## Apagar

```bash
docker compose -f docker-compose.yml -f docker-compose.metrics.yml down
# con -v si se desea borrar también los volúmenes (datos db/prometheus/grafana)
```
