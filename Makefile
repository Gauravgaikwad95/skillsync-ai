.PHONY: help install dev build seed docker-up docker-down docker-logs clean reset

# Default
help:
	@echo ""
	@echo "  SkillSync AI — Make Commands"
	@echo "  ────────────────────────────────────────────"
	@echo "  make install       Install all dependencies"
	@echo "  make dev           Start backend + frontend in dev mode"
	@echo "  make dev-back      Start backend only"
	@echo "  make dev-front     Start frontend only"
	@echo "  make seed          Seed the database with demo data"
	@echo "  make build         Production build (frontend)"
	@echo "  make docker-up     Start all services via Docker Compose"
	@echo "  make docker-down   Stop all Docker services"
	@echo "  make docker-logs   Tail logs from all containers"
	@echo "  make clean         Remove node_modules and dist"
	@echo "  make reset         Clean + reinstall everything"
	@echo ""

# ── Install ──────────────────────────────────────────────
install:
	@echo "📦 Installing backend dependencies..."
	cd backend && npm install
	@echo "📦 Installing frontend dependencies..."
	cd frontend && npm install
	@echo "✅ All dependencies installed"

# ── Development ──────────────────────────────────────────
dev:
	@echo "🚀 Starting SkillSync AI in development mode..."
	@trap 'kill 0' SIGINT; \
	  (cd backend && npm run dev) & \
	  (cd frontend && npm run dev) & \
	  wait

dev-back:
	cd backend && npm run dev

dev-front:
	cd frontend && npm run dev

# ── Seed ─────────────────────────────────────────────────
seed:
	@echo "🌱 Seeding database..."
	cd backend && node src/scripts/seed.js
	@echo "✅ Database seeded"

# ── Build ────────────────────────────────────────────────
build:
	@echo "🔨 Building frontend for production..."
	cd frontend && npm run build
	@echo "✅ Build complete → frontend/dist/"

# ── Docker ───────────────────────────────────────────────
docker-up:
	@echo "🐳 Starting Docker services..."
	docker compose up -d
	@echo "✅ Services running:"
	@echo "   API:      http://localhost:5000"
	@echo "   App:      http://localhost:80"
	@echo "   MongoDB:  localhost:27017"
	@echo "   Redis:    localhost:6379"

docker-up-build:
	docker compose up -d --build

docker-down:
	@echo "🛑 Stopping Docker services..."
	docker compose down

docker-logs:
	docker compose logs -f

docker-reset:
	docker compose down -v --remove-orphans
	docker compose up -d --build

# ── Environment setup ─────────────────────────────────────
setup-env:
	@if [ ! -f backend/.env ]; then \
	  cp backend/.env.example backend/.env; \
	  echo "✅ Created backend/.env — fill in your API keys"; \
	else \
	  echo "⚠️  backend/.env already exists"; \
	fi
	@if [ ! -f frontend/.env ]; then \
	  cp frontend/.env.example frontend/.env; \
	  echo "✅ Created frontend/.env"; \
	else \
	  echo "⚠️  frontend/.env already exists"; \
	fi

# ── Cleanup ──────────────────────────────────────────────
clean:
	@echo "🧹 Cleaning..."
	rm -rf backend/node_modules backend/logs
	rm -rf frontend/node_modules frontend/dist
	@echo "✅ Cleaned"

reset: clean install
	@echo "✅ Reset complete"

docker-dev:
	@echo "🐳 Starting Docker dev environment (with hot reload + GUIs)..."
	docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d
	@echo "✅ Dev services running:"
	@echo "   Frontend:        http://localhost:5173"
	@echo "   API:             http://localhost:5000"
	@echo "   Mongo Express:   http://localhost:8081"
	@echo "   Redis Commander: http://localhost:8082"

docker-dev-down:
	docker compose -f docker-compose.yml -f docker-compose.dev.yml down

docker-dev-logs:
	docker compose -f docker-compose.yml -f docker-compose.dev.yml logs -f

lint:
	@echo "🔍 Linting frontend..."
	cd frontend && npx tsc --noEmit
	@echo "✅ TypeScript check passed"

format:
	@echo "✨ Formatting..."
	cd frontend && npx prettier --write "src/**/*.{ts,tsx,css}" 2>/dev/null || true
	cd backend && npx prettier --write "src/**/*.js" 2>/dev/null || true
