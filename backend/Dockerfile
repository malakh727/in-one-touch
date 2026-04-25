FROM node:22-alpine

WORKDIR /app

COPY package.json package.json
COPY backend/package.json backend/package.json

RUN npm install

COPY backend ./backend

WORKDIR /app/backend

RUN npx prisma generate
RUN npm run build

EXPOSE 4000

CMD ["sh", "-c", "npx prisma migrate deploy && npx prisma db seed && npm run start"]
