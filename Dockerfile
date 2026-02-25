# Multi-stage Dockerfile for AnimeHaus Next.js app
FROM node:20-alpine AS deps
RUN apk add --no-cache bash
WORKDIR /app
# Install OS deps if needed (e.g., for bcrypt maybe python/build-base) but bcryptjs is pure JS
COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* ./ 2>/dev/null || true
RUN npm install --legacy-peer-deps

FROM node:20-alpine AS builder
RUN apk add --no-cache bash
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Prisma generate before build to ensure client is present
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine AS runner
RUN apk add --no-cache bash openssl
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy standalone build
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

# Run standalone server directly
CMD ["node", "server.js"]
