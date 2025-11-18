#!/bin/bash

echo "🔄 Switching to Supabase PostgreSQL..."
echo ""
echo "Please enter your Supabase connection string:"
echo "(Format: postgresql://postgres:password@db.xxxxx.supabase.co:5432/postgres)"
read -r DATABASE_URL

# Update .env file
if [ -f .env ]; then
    # Backup existing .env
    cp .env .env.backup
    echo "✅ Backed up existing .env to .env.backup"

    # Update DATABASE_URL
    if grep -q "DATABASE_URL=" .env; then
        # Mac/Linux compatible sed
        if [[ "$OSTYPE" == "darwin"* ]]; then
            sed -i '' "s|DATABASE_URL=.*|DATABASE_URL=\"$DATABASE_URL\"|" .env
        else
            sed -i "s|DATABASE_URL=.*|DATABASE_URL=\"$DATABASE_URL\"|" .env
        fi
        echo "✅ Updated DATABASE_URL in .env"
    else
        echo "DATABASE_URL=\"$DATABASE_URL\"" >> .env
        echo "✅ Added DATABASE_URL to .env"
    fi
else
    echo "DATABASE_URL=\"$DATABASE_URL\"" > .env
    echo "✅ Created .env file"
fi

echo ""
echo "🔄 Running database migrations..."
npx prisma migrate dev --name supabase_init

echo ""
echo "🌱 Seeding database with sample data..."
npx prisma db seed

echo ""
echo "✅ Done! Your app is now using Supabase PostgreSQL"
echo ""
echo "Next steps:"
echo "1. Restart your development server: npm run dev"
echo "2. Visit http://localhost:3001"
echo ""
