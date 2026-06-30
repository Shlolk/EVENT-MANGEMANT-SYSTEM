# 🎪 EventHub - Enterprise Event Management System

A modern, scalable, enterprise-grade event management platform built with React 19, Node.js, TypeScript, and PostgreSQL.

## Tech Stack

**Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts, React Query, React Router, React Hook Form, Zod

**Backend:** Node.js, Express.js, TypeScript, Prisma ORM, PostgreSQL, JWT, Socket.io, Stripe, Razorpay

**DevOps:** Docker, Docker Compose, GitHub Actions, Nginx, AWS EC2

## Features

- 🎫 **Event Management** - Create, edit, publish, and manage events with ease
- 🎟️ **Smart Ticketing** - Multi-tier tickets, dynamic pricing, coupons, waiting list
- 📱 **QR Check-in** - Fast contactless check-in with real-time attendance tracking
- 💳 **Payments** - Stripe & Razorpay integration with refund support
- 📊 **Analytics Dashboard** - Revenue, attendance, registration trends with beautiful charts
- 👥 **Role Management** - Admin, Organizer, Attendee, Volunteer, Speaker roles
- 🔔 **Notifications** - In-app notifications and email templates
- ⭐ **Reviews & Ratings** - Event feedback system
- 🎤 **Speaker Management** - Manage speakers, sessions, and agenda
- 🏷️ **Coupons** - Discount codes with percentage/fixed amounts
- 🎨 **Modern UI** - Glassmorphism design, animations, responsive layout
- 🔒 **Security** - JWT auth, refresh tokens, rate limiting, helmet, CORS

## Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL 16+
- npm or yarn

### Installation

```bash
# Clone and install
git clone <repo-url>
cd event-management
npm run install:all

# Set up environment
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Edit .env files with your configuration

# Database setup
cd backend
npx prisma migrate dev --name init
npx prisma db seed
cd ..

# Start development
npm run dev
```

The app will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api
- Swagger Docs: http://localhost:5000/api/docs

### Test Credentials (after seed)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@eventhub.com | Password123! |
| Organizer | sarah@techconf.com | Password123! |
| Attendee | john@example.com | Password123! |

## Docker Deployment

```bash
# Build and start all services
docker-compose up -d

# Run database migrations
docker-compose exec backend npx prisma migrate deploy

# Seed database
docker-compose exec backend npx prisma db seed

# Stop services
docker-compose down
```

## Project Structure

```
event-management/
├── backend/               # Express.js API server
│   ├── prisma/            # Database schema & migrations
│   ├── src/
│   │   ├── config/        # App configuration
│   │   ├── controllers/   # Route handlers
│   │   ├── middlewares/    # Auth, validation, error handling
│   │   ├── prisma/        # Prisma client
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   ├── validators/    # Zod schemas
│   │   └── utils/         # Helpers
│   └── tests/
├── frontend/              # React SPA
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── layouts/       # Page layouts
│   │   ├── lib/           # Utilities & API client
│   │   ├── pages/         # Page components
│   │   ├── services/      # API service layer
│   │   └── types/         # TypeScript types
│   └── public/
├── docker/                # Docker configs
├── .github/workflows/     # CI/CD pipelines
└── docker-compose.yml     # Multi-container setup
```

## API Overview

| Endpoint | Description |
|----------|-------------|
| `POST /api/auth/register` | Register new user |
| `POST /api/auth/login` | Login |
| `POST /api/auth/refresh` | Refresh JWT token |
| `GET /api/events` | List events (with filters) |
| `GET /api/events/:slug` | Get event by slug |
| `POST /api/events` | Create event (organizer) |
| `POST /api/registrations` | Book tickets |
| `POST /api/checkin/:id` | Check-in attendee |
| `GET /api/dashboard/organizer` | Organizer analytics |

Full API documentation available at `/api/docs` (Swagger UI).

## Deployment

### AWS EC2 with Docker

```bash
# SSH to EC2
ssh -i your-key.pem ec2-user@your-instance

# Install Docker & Docker Compose
sudo yum install -y docker
sudo systemctl start docker
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose

# Deploy
git clone <repo>
cd event-management
docker-compose up -d
```

### Vercel (Frontend) + Render (Backend)

1. Frontend: Connect GitHub repo to Vercel, set build command `cd frontend && npm run build`
2. Backend: Deploy to Render as a Web Service, use `docker/backend.Dockerfile`
3. Set environment variables in both platforms

## Testing

```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test

# All tests
npm test
```

## Roadmap

- [ ] AI Event Recommendation Engine
- [ ] Live Video Streaming
- [ ] Mobile App (React Native)
- [ ] Offline Check-in
- [ ] Multi-language Support
- [ ] Dark/Light Theme Toggle

## License

MIT
