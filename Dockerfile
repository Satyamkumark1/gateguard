# ─── Stage 1: Build ───────────────────────────────────────────────
FROM node:20-alpine AS build

WORKDIR /app

# Install pnpm (matches local lockfile)
RUN corepack enable && corepack prepare pnpm@latest --activate

# Copy dependency manifests first for optimal layer caching
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Install dependencies (frozen lockfile for reproducibility)
RUN pnpm install --frozen-lockfile

# Copy source code and build
COPY . .
RUN pnpm run build

# ─── Stage 2: Serve with Nginx ────────────────────────────────────
FROM nginx:1.27-alpine AS production

# Copy custom nginx config for SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Cloud Run injects PORT env var (default 8080)
# nginx.conf uses this via envsubst
EXPOSE 8080

# Substitute $PORT at runtime and start nginx
CMD sh -c "envsubst '\$PORT' < /etc/nginx/conf.d/default.conf > /etc/nginx/conf.d/default.conf.tmp \
    && mv /etc/nginx/conf.d/default.conf.tmp /etc/nginx/conf.d/default.conf \
    && nginx -g 'daemon off;'"
