FROM node:22-bookworm-slim AS ui
WORKDIR /ui
COPY my-app/ ./
ENV NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_API_URL=/api
RUN npm ci --legacy-peer-deps --no-audit --no-fund && npm install --no-save --legacy-peer-deps --no-audit --no-fund typescript@5 && npx eslint src && npm run build -- --no-lint
FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt gunicorn
COPY backend/ ./
COPY --from=ui /ui/out public
RUN useradd -m demo && chown demo /app
USER demo
CMD ["sh","-c","exec gunicorn --bind 0.0.0.0:${PORT:-10000} --workers 1 --threads 3 --timeout 65 hosted:application"]
