# Multi-stage Dockerfile for UniAd AI (DATNDVH Admissions Portal)

# Stage 1: Build Frontend
FROM node:20-alpine AS builder
WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# Stage 2: Production Runner
FROM node:20-alpine AS runner
WORKDIR /app/backend

ENV NODE_ENV=production
ENV PORT=3000

COPY backend/package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/frontend/dist /app/frontend/dist
COPY backend/ ./
COPY uniad_datndvh.sql /app/uniad_datndvh.sql

EXPOSE 3000

CMD ["npx", "tsx", "src/server.ts"]
