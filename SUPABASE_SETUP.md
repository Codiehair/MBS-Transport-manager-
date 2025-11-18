# Supabase Database Setup Guide

## Why Supabase?
- ✅ **FREE**: 500 MB database, unlimited API requests
- ✅ **PostgreSQL**: Full-featured relational database
- ✅ **Real-time**: WebSocket support for live updates
- ✅ **Easy**: One connection string to configure

## Setup Steps

### 1. Create Supabase Account (5 minutes)

1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up with GitHub (fastest) or email
4. Create a new project:
   - **Name**: `mbs-transport-manager`
   - **Database Password**: Create a strong password (SAVE THIS!)
   - **Region**: Choose closest to you
5. Wait 2-3 minutes for project to initialize

### 2. Get Database Connection String

1. In your Supabase project dashboard, click "Settings" (gear icon)
2. Click "Database" in the left sidebar
3. Scroll to "Connection string" section
4. Select "URI" tab
5. Copy the connection string - it looks like:
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxxxxxxxxxx.supabase.co:5432/postgres
   ```
6. Replace `[YOUR-PASSWORD]` with the password you created in step 1

### 3. Update Local Environment

1. Open `.env` file in your project root
2. Replace the `DATABASE_URL` with your Supabase connection string:
   ```
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@db.xxxxx.supabase.co:5432/postgres"
   ```

### 4. Run Database Migrations

```bash
# Update Prisma schema to use PostgreSQL
npm run db:migrate

# Seed the database with sample data
npm run db:seed
```

### 5. Restart Development Server

```bash
npm run dev
```

That's it! Your app is now using Supabase PostgreSQL instead of local SQLite.

## Cost Breakdown

**Supabase Free Tier:**
- Database: 500 MB (enough for 50,000+ deliveries)
- API Requests: Unlimited
- Authentication: 50,000 monthly active users
- Storage: 1 GB
- Real-time: Unlimited

**When to Upgrade:**
- Database > 500 MB: $25/month (8 GB database)
- Need 99.9% SLA: $25/month
- Custom domain: $25/month

For your transport management system, the free tier should handle:
- ~50,000 deliveries
- ~10,000 customers
- ~100,000 API requests/day
- Unlimited real-time updates

## Alternative: Stay with SQLite

If you want to keep it 100% free and don't need remote access:
- Current SQLite setup works perfectly
- Database file: `prisma/dev.db`
- Zero cost forever
- Good for single-user or local network

## MongoDB Atlas Alternative

If you prefer MongoDB:
- Free tier: 512 MB storage
- Less integrated with Prisma
- Different query syntax
- Free tier is smaller than Supabase

**Recommendation:** Use Supabase for production, SQLite for development.
