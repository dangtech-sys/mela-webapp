# Law Firm Full Stack — Jekyll + Angular + Prose + Node/Postgres
Production-ready starter with:
- Jekyll static site + Prose.io editing
- Angular widget (appointments) with watch + auto-copy
- Node/Express + Postgres API (CRUD + approve) with zod validation, rate limiting, JWT, email notifications, CSP, Prometheus metrics
- Docker dev + prod stacks (Caddy reverse proxy)
- Monitoring: Prometheus, Grafana (pre-provisioned), Loki + Promtail
- OpenAPI docs at `/api/docs`

## Dev (Docker)
```bash
docker compose up -d db backend angular-builder jekyll
# or with live Angular rebuild:
docker compose up -d db backend angular-builder-watch jekyll
# Site:   http://localhost:4000
# API:    http://localhost:8002
```
Init DB (first time):
```bash
docker exec -i lawfirm_db psql -U law -d lawfirm < backend/migrations/001_init.sql
docker exec -i lawfirm_db psql -U law -d lawfirm < backend/migrations/002_datetime_index.sql
docker exec -i lawfirm_db psql -U law -d lawfirm < backend/migrations/003_status.sql
```

## Monitoring
```bash
docker compose -f docker-compose.monitoring.yml up -d
# Prometheus: http://localhost:9090
# Grafana:    http://localhost:3000 (admin / admin)
# Loki:       http://localhost:3100
```
Grafana auto-loads datasource + dashboard **LawFirm / LawFirm API Overview**.

## Production
1) Build static:
```bash
cd angular-app && npm ci && npm run build && cd ..
bundle install && bundle exec jekyll build
```
2) Set `.env` in repo root:
```
PGPASSWORD=change-me
SITE_URL=https://yourdomain.com
REPO_OWNER=your-gh-username-or-org
JWT_SECRET=change-me
ADMIN_USER=admin
ADMIN_PASS=supersecret
CORS_ORIGIN=${SITE_URL}
SENDGRID_API_KEY=...    # or SMTP_* vars
NOTIFY_FROM=noreply@yourdomain.com
NOTIFY_TO=intake@yourdomain.com
```
3) Run prod:
```bash
docker compose -f docker-compose.production.yml up -d
```
Caddy serves `_site/` via HTTPS and proxies `/api/*` to API; Postgres is internal only.
