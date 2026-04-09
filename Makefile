# ──────────────────────────────────────────
# Crédito Invisível — Makefile
# ──────────────────────────────────────────

.PHONY: help up down dev seed migrate studio logs clean test

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

up: ## Start all services with Docker
	docker-compose up -d
	@echo "✅ Services started"
	@echo "  Frontend  → http://localhost:3000"
	@echo "  Backend   → http://localhost:3001"
	@echo "  Swagger   → http://localhost:3001/api/docs"
	@echo "  RabbitMQ  → http://localhost:15672"

down: ## Stop all services
	docker-compose down

dev: ## Start development (without Docker)
	@echo "Starting backend and frontend in parallel..."
	@npm run dev

seed: ## Seed the database with test data
	docker exec ci_backend npx ts-node prisma/seed.ts

migrate: ## Run Prisma migrations
	docker exec ci_backend npx prisma migrate dev

migrate-prod: ## Run Prisma migrations in production
	docker exec ci_backend npx prisma migrate deploy

studio: ## Open Prisma Studio
	cd backend && npx prisma studio

logs: ## Follow backend logs
	docker logs ci_backend -f

logs-all: ## Follow all service logs
	docker-compose logs -f

clean: ## Remove all containers and volumes
	docker-compose down -v --remove-orphans
	@echo "🧹 Cleaned up containers and volumes"

test: ## Run backend unit tests
	cd backend && npm test

test-e2e: ## Run backend e2e tests
	cd backend && npm run test:e2e

build: ## Build both services for production
	docker-compose build

restart-backend: ## Restart only the backend container
	docker restart ci_backend

prisma-gen: ## Regenerate Prisma client
	cd backend && npx prisma generate

format: ## Format backend code
	cd backend && npm run format

install: ## Install all dependencies
	cd backend && npm ci
	cd frontend && npm ci
