FROM node:24.11.0-alpine3.22 AS builder

WORKDIR /build

COPY package.json package-lock.json ./

RUN npm install --legacy-peer-deps

COPY . .

RUN npm run build


FROM node:24.11.0-alpine3.22 AS runner

WORKDIR /app

RUN npm install -g serve

COPY --from=builder /build/dist ./dist

EXPOSE 3000

CMD ["serve", "-s", "dist", "-l", "3000"]
