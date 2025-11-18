#!/bin/bash

echo "🔄 Switching to SQLite (local development)..."

# Update .env file
if [ -f .env ]; then
    # Backup existing .env
    cp .env .env.backup
    echo "✅ Backed up existing .env to .env.backup"

    # Update DATABASE_URL
    if grep -q "DATABASE_URL=" .env; then
        # Mac/Linux compatible sed
        if [[ "$OSTYPE" == "darwin"* ]]; then
            sed -i '' 's|DATABASE_URL=.*|DATABASE_URL="file:./dev.db"|' .env
        else
            sed -i 's|DATABASE_URL=.*|DATABASE_URL="file:./dev.db"|' .env
        fi
        echo "✅ Updated DATABASE_URL in .env"
    else
        echo 'DATABASE_URL="file:./dev.db"' >> .env
        echo "✅ Added DATABASE_URL to .env"
    fi
else
    echo 'DATABASE_URL="file:./dev.db"' > .env
    echo "✅ Created .env file"
fi

# Update Prisma schema
if [[ "$OSTYPE" == "darwin"* ]]; then
    sed -i '' 's/provider = "postgresql"/provider = "sqlite"/' prisma/schema.prisma
else
    sed -i 's/provider = "postgresql"/provider = "sqlite"/' prisma/schema.prisma
fi
echo "✅ Updated Prisma schema to use SQLite"

echo ""
echo "🔄 Running database migrations..."
npx prisma migrate dev --name sqlite_init

echo ""
echo "🌱 Seeding database with sample data..."
npx prisma db seed

echo ""
echo "✅ Done! Your app is now using SQLite (local file database)"
echo ""
echo "Next steps:"
echo "1. Restart your development server: npm run dev"
echo "2. Visit http://localhost:3001"
echo ""
