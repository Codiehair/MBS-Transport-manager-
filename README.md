# MBS Transport Manager

A comprehensive web application for managing transport and deliveries for MBS Architectural.

## Features

- **Delivery Scheduling** - Schedule and manage delivery dates and times for architectural materials
- **Driver Tracking** - Track driver assignments, routes, and real-time location updates
- **Inventory Management** - Manage materials, stock levels, and items being transported
- **Customer Portal** - Allow customers to track deliveries and view order status

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **Maps**: React Leaflet for delivery tracking
- **Forms**: React Hook Form with Zod validation

## Getting Started

### Prerequisites

- Node.js 18+
- Database (choose one):
  - **Supabase** (recommended for production) - FREE 500MB
  - **SQLite** (for local development) - FREE unlimited
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. **Choose Your Database:**

   **Option A: Supabase (Recommended - Free Cloud Database)**
   ```bash
   # 1. Create account at https://supabase.com
   # 2. Create new project and get connection string
   # 3. Run setup script:
   bash scripts/switch-to-supabase.sh
   ```

   **Option B: SQLite (Local Development - Currently Active)**
   ```bash
   # Already configured! Just run:
   npx prisma migrate dev
   npx prisma db seed
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3001](http://localhost:3001) in your browser

### Database Options Comparison

| Feature | SQLite (Current) | Supabase (Recommended) |
|---------|------------------|------------------------|
| Cost | FREE ✅ | FREE ✅ (500MB) |
| Setup Time | 0 minutes ✅ | 5 minutes |
| Remote Access | ❌ Local only | ✅ From anywhere |
| Real-time | ❌ | ✅ |
| Team Collaboration | ❌ | ✅ |
| Max Database Size | Unlimited | 500MB free, $25/mo for 8GB |
| Best For | Solo dev, testing | Production, teams |

**Current Setup:** Your app is ready to use with SQLite (local file database). To switch to Supabase, follow the [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) guide.

## Development Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run test` - Run tests
- `npm run type-check` - Run TypeScript type checking

## Database Commands

- `npx prisma studio` - Open Prisma Studio (database GUI)
- `npx prisma migrate dev` - Create and apply migrations
- `npx prisma generate` - Generate Prisma Client
- `npx prisma db push` - Push schema changes without migrations (dev only)

## Project Structure

```
mbs-transport-manager/
├── src/
│   ├── app/              # Next.js app directory (pages and layouts)
│   ├── components/       # Reusable React components
│   ├── lib/             # Utility functions and shared code
│   ├── types/           # TypeScript type definitions
│   └── hooks/           # Custom React hooks
├── prisma/
│   └── schema.prisma    # Database schema
└── public/              # Static assets
```

## License

Proprietary - MBS Architectural
