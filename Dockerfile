# SolarWise — production image (Next.js 16, standalone `next start`)
FROM node:22-alpine

WORKDIR /app

# Dependencies first so code changes reuse this layer.
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

CMD ["npm", "run", "start", "--", "-p", "3000"]
