#!/bin/bash
# scripts/quickstart.sh — first-time project setup

set -e

echo "🚀 Crédito Invisível — Quick Start"
echo "=================================="

# Check Docker
if ! command -v docker &>/dev/null; then
  echo "❌ Docker is required. Install from https://docker.com"
  exit 1
fi

# Check Docker Compose
if ! command -v docker-compose &>/dev/null && ! docker compose version &>/dev/null; then
  echo "❌ Docker Compose is required."
  exit 1
fi

echo ""
echo "1️⃣  Copying environment files..."
[ -f backend/.env ] || cp backend/.env.example backend/.env
[ -f frontend/.env.local ] || cp frontend/.env.local.example frontend/.env.local
echo "   ✅ Done. Edit backend/.env if needed."

echo ""
echo "2️⃣  Starting services..."
docker-compose up -d
echo "   ✅ PostgreSQL, Redis, RabbitMQ, Backend, Frontend started"

echo ""
echo "3️⃣  Waiting for backend to be ready..."
for i in {1..20}; do
  if curl -sf http://localhost:3001/api/docs &>/dev/null; then
    echo "   ✅ Backend is ready!"
    break
  fi
  echo "   ⏳ Waiting... ($i/20)"
  sleep 3
done

echo ""
echo "4️⃣  Running database migrations..."
docker exec ci_backend npx prisma migrate dev --name init
echo "   ✅ Migrations applied"

echo ""
echo "5️⃣  Seeding database with test data..."
docker exec ci_backend npx ts-node prisma/seed.ts
echo "   ✅ Test data loaded"

echo ""
echo "=================================="
echo "✅ Setup complete!"
echo ""
echo "🌐 Open your browser:"
echo "   Frontend  → http://localhost:3000"
echo "   Swagger   → http://localhost:3001/api/docs"
echo "   RabbitMQ  → http://localhost:15672"
echo ""
echo "🔑 Test credentials:"
echo "   Phone:    923000000"
echo "   Password: Admin@123"
echo ""
