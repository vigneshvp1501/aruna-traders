FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci

COPY . .

RUN npx prisma generate
RUN npm run build

FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package*.json ./

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

RUN mkdir -p /app/uploads/products /app/uploads/brands /app/uploads/banners /app/uploads/logos && chown -R node:node /app/uploads

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/index.js"]
