# In One Touch

Environmental IoT dashboard scaffold built from the implementation plan in `explain.md` and the visual direction in `In One Touch _standalone_.html`.

## Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, React Router, Axios, Recharts
- Backend: Node.js, Express, TypeScript, Prisma
- Database: PostgreSQL
- DevOps: Docker, Docker Compose

## Project Structure

```text
.
├── backend
├── frontend
├── docker-compose.yml
└── explain.md
```

## Quick Start

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy environment files:

   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

3. Start the frontend and backend in separate terminals:

   ```bash
   npm run dev:frontend
   npm run dev:backend
   ```

4. Or run everything with Docker:

   ```bash
   npm run docker:up
   ```

## Current Status

- Monorepo workspace configured
- Express backend scaffolded with route/controller/service layering
- Prisma schema added for `Device` and `DeviceReading`
- React frontend scaffolded with routing and a first design-system pass
- Mock dashboard data wired in so the UI can be built before API integration

## Next Recommended Steps

1. Run `npm install`
2. Run Prisma migration and generate client
3. Connect backend services to Prisma instead of the in-memory store
4. Replace frontend mock services with Axios-powered API calls
5. Add tests for device and reading workflows
