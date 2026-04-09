#!/bin/bash
# scripts/healthcheck.sh — verify all services are running

set -e

echo "🔍 Checking Crédito Invisível services..."

check() {
  local name="$1"
  local url="$2"
  local expected="$3"
  if curl -sf "$url" | grep -q "$expected" 2>/dev/null; then
    echo "  ✅ $name — OK"
  else
    echo "  ❌ $name — FAILED ($url)"
    return 1
  fi
}

# PostgreSQL
if docker exec ci_postgres pg_isready -U credito -d credito_invisivel &>/dev/null; then
  echo "  ✅ PostgreSQL — OK"
else
  echo "  ❌ PostgreSQL — FAILED"
fi

# Redis
if docker exec ci_redis redis-cli ping | grep -q PONG 2>/dev/null; then
  echo "  ✅ Redis — OK"
else
  echo "  ❌ Redis — FAILED"
fi

# RabbitMQ
if docker exec ci_rabbitmq rabbitmq-diagnostics ping &>/dev/null; then
  echo "  ✅ RabbitMQ — OK"
else
  echo "  ❌ RabbitMQ — FAILED"
fi

# Backend API
sleep 2
check "Backend API" "http://localhost:3001/api/v1/auth/me" "401\|Unauthorized" || \
  check "Backend API" "http://localhost:3001/" "" && echo "  ✅ Backend API — OK"

# Frontend
check "Frontend" "http://localhost:3000/" "html" || true

echo ""
echo "🔗 Service URLs:"
echo "   Frontend  → http://localhost:3000"
echo "   Backend   → http://localhost:3001"
echo "   Swagger   → http://localhost:3001/api/docs"
echo "   RabbitMQ  → http://localhost:15672  (credito/credito_secret)"
