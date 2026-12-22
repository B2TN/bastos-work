# Construit depuis le dépôt Studoo (server/projets/studoo). « config » = server/studoo.
FROM node:24-slim AS front
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY . /app
RUN npm run build

FROM caddy:2.11-alpine AS web
COPY --from=config Caddyfile /etc/caddy/Caddyfile
COPY --from=front /app/frontend/dist /srv

FROM python:3.12-slim AS api
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt uvicorn==0.54.0
COPY backend/studoo backend/studoo
RUN useradd --system --uid 10001 studoo
USER studoo
ENV PYTHONUNBUFFERED=1
EXPOSE 8000
# Caddy est le seul à joindre ce port : on lui fait confiance pour l'adresse du visiteur.
CMD ["uvicorn", "studoo.main:app", "--app-dir", "backend", "--host", "0.0.0.0", "--port", "8000", "--proxy-headers", "--forwarded-allow-ips", "*"]
