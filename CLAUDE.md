# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MBS Transport Manager is a web application for managing transport and deliveries for MBS Architectural. The system handles delivery scheduling, driver tracking with real-time GPS, inventory management, and provides a customer portal for delivery tracking.

## Development Commands

**Start development server:**
```bash
npm run dev
```
Development server runs at http://localhost:3000

**Build and production:**
```bash
npm run build      # Build for production
npm start          # Run production build locally
```

**Code quality:**
```bash
npm run lint       # Run ESLint
npm run type-check # TypeScript type checking
```

**Testing:**
```bash
npm test           # Run Jest tests
npm run test:watch # Run tests in watch mode
```

**Database management:**
```bash
npx prisma studio        # Open database GUI
npx prisma migrate dev   # Create and apply migrations
npx prisma generate      # Regenerate Prisma Client after schema changes
npx prisma db push       # Quick schema sync (dev only, skips migrations)
```

## Architecture

### Tech Stack
- **Framework**: Next.js 14 with App Router (not Pages Router)
- **Language**: TypeScript (strict mode enabled)
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js for user sessions and role-based access
- **Styling**: Tailwind CSS
- **Maps**: React Leaflet for driver tracking and delivery visualization
- **Forms**: React Hook Form + Zod for validation

### Directory Structure

- `src/app/` - Next.js App Router pages and layouts. Each folder represents a route.
- `src/components/` - Reusable React components (buttons, forms, modals, etc.)
- `src/lib/` - Utility functions, API clients, database helpers
- `src/types/` - TypeScript type definitions and interfaces
- `src/hooks/` - Custom React hooks for shared logic
- `prisma/schema.prisma` - Database schema and models

### Database Schema

The application uses Prisma with PostgreSQL. Key models:

**User** - System users (Admin, Driver, Customer, Dispatcher roles)
- Drivers are Users with role=DRIVER
- Can be assigned to deliveries
- Handle authentication and authorization

**Customer** - Delivery recipients
- Has deliveries, contact information, and delivery addresses
- Separate from Users to allow customers without system access

**Material** - Inventory items (architectural materials)
- Tracked by SKU, quantity, weight
- Used in DeliveryItem for each delivery

**Delivery** - Core delivery entity
- Contains status (SCHEDULED, IN_TRANSIT, DELIVERED, CANCELLED, DELAYED)
- Links to Customer, Driver (User), and multiple DeliveryItems
- Tracks GPS coordinates (currentLat/currentLng) for real-time tracking
- Has pickup and delivery addresses

**DeliveryItem** - Materials on a specific delivery
- Junction between Delivery and Material
- Tracks quantity of each material per delivery

**DeliveryNote** - Notes attached to deliveries
- Can be internal (staff only) or customer-visible
- Timestamped for audit trail

### Authentication & Authorization

Uses NextAuth.js with four user roles:
- **ADMIN** - Full system access, user management
- **DISPATCHER** - Create/manage deliveries, assign drivers
- **DRIVER** - View assigned deliveries, update status, update GPS location
- **CUSTOMER** - View own deliveries only (read-only)

When creating API routes or pages, always check user role and permissions.

### Key Features Implementation

**Delivery Scheduling:**
- Dispatchers create deliveries with scheduled dates
- Select customer, driver, pickup/delivery addresses
- Add multiple materials (DeliveryItems) to each delivery
- Generate unique order numbers

**Driver Tracking:**
- Drivers update delivery status via mobile-friendly interface
- GPS coordinates stored in Delivery (currentLat/currentLng)
- Real-time map visualization using React Leaflet
- Display all IN_TRANSIT deliveries on a map

**Inventory Management:**
- Materials tracked with SKU, quantity, category
- When materials added to delivery, verify inventory availability
- Update Material.quantity when deliveries are completed

**Customer Portal:**
- Customers log in to view their deliveries
- Filter by status, date range
- View delivery notes (non-internal only)
- No edit permissions

## Important Patterns

### Database Queries
Always use Prisma Client for database access. Include necessary relations:

```typescript
const delivery = await prisma.delivery.findUnique({
  where: { id },
  include: {
    customer: true,
    driver: true,
    items: {
      include: { material: true }
    },
    notes: true
  }
})
```

### API Routes
API routes go in `src/app/api/[endpoint]/route.ts`. Use Next.js Route Handlers:

```typescript
export async function GET(request: Request) {
  // Check authentication
  // Query database
  // Return Response
}
```

### Forms and Validation
Use React Hook Form with Zod schemas for type-safe validation:

```typescript
const schema = z.object({
  orderNumber: z.string().min(1),
  scheduledDate: z.date(),
  // ...
})

type FormData = z.infer<typeof schema>
```

### Component Organization
- Keep components small and focused
- Use TypeScript interfaces for props
- Place reusable components in `src/components/`
- Page-specific components can live in the page directory

## Data Flow

1. **Creating a Delivery:**
   - Dispatcher fills out form (customer, date, address, materials)
   - Validates inventory availability
   - Creates Delivery + DeliveryItems in transaction
   - Optionally assigns driver

2. **Driver Updates:**
   - Driver views assigned deliveries
   - Updates status to IN_TRANSIT when starting
   - Periodically updates GPS coordinates
   - Marks DELIVERED when complete

3. **Customer Tracking:**
   - Customer logs in with credentials
   - Views deliveries filtered by their customer ID
   - Sees status updates and delivery notes
   - No direct driver contact (use notes for communication)

## Testing Strategy

- Write unit tests for utility functions in `src/lib/`
- Integration tests for API routes
- Component tests using React Testing Library
- Mock Prisma Client for database tests

## Environment Variables

Required in `.env`:
- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_SECRET` - Random secret for session encryption
- `NEXTAUTH_URL` - Application URL (http://localhost:3000 in dev)

Optional:
- `GOOGLE_MAPS_API_KEY` - If using Google Maps instead of Leaflet

## Common Tasks

**Add a new page:**
1. Create folder in `src/app/[route-name]/`
2. Add `page.tsx` with default export
3. Add `layout.tsx` if custom layout needed

**Add a new database model:**
1. Edit `prisma/schema.prisma`
2. Run `npx prisma migrate dev --name description`
3. Run `npx prisma generate`
4. Create corresponding TypeScript types in `src/types/`

**Add a new API endpoint:**
1. Create `src/app/api/[endpoint]/route.ts`
2. Export named functions (GET, POST, PUT, DELETE)
3. Add authentication/authorization checks
4. Use Prisma Client for database operations

**Update delivery status:**
Always update status through proper state transitions:
SCHEDULED → IN_TRANSIT → DELIVERED
SCHEDULED → CANCELLED (anytime)
Any status → DELAYED (with note explaining why)
