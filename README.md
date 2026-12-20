# Artem Clava — Luxury Wall Art Studio & ArtVision

Full-stack studio showcase, interactive **ArtVision** room visualizer, Contact & WhatsApp enquiry concierge, and personal artwork persistence.

## Architecture Overview

| Component | Technology | Port | Notes |
| --- | --- | --- | --- |
| **Frontend** | React 18 + Vite 5 + Nginx (`nginx:1.27-alpine`) | `5173` (host) → `80` (container) | Serves built SPA and reverse-proxies `/api/*` & `/image-api/*` to `backend:8080` |
| **Backend API** | Spring Boot 3.4.3 + Java 21 (`eclipse-temurin:21-jre-alpine`) | `8080` | REST endpoints for quotes, artworks, personal uploads (`my_artworks`), and image resizing |
| **Database** | Embedded H2 SQL file database (`jdbc:h2:file:/app/data/artemclava`) | Built-in (`8080/h2-console/`) | Zero external DB setup; persisted across restarts via Docker volume `artem_clava_h2_data` |

---

## Run with Docker (Recommended for Developers)

### 1. Prerequisites
Install **Docker Desktop** (Windows/macOS) or **Docker Engine + Docker Compose v2** (Linux). No Java, Node.js, or Maven installation is required on your laptop.

### 2. Configure Environment Variables
```bash
cp .env.example .env
```
*(In PowerShell: `Copy-Item .env.example .env`)*

Default values in `.env.example` work immediately with zero secrets required. Keep real passwords out of version control (`.env` is excluded via `.dockerignore`).

### 3. Build and Start the Application
```bash
docker compose up --build -d
```

Open in your browser:
- **Website & ArtVision**: `http://localhost:5173/`
- **Backend Health Check**: `http://localhost:8080/api/health/`
- **H2 Database Console**: `http://localhost:8080/h2-console/`
  - **JDBC URL**: `jdbc:h2:file:/app/data/artemclava;DB_CLOSE_DELAY=-1;AUTO_SERVER=TRUE`
  - **User Name**: `sa`
  - **Password**: *(leave blank)*

### 4. Verify Running Containers & API Connectivity
```bash
# Check container health statuses
docker compose ps

# Follow logs across frontend and backend
docker compose logs -f

# Verify backend health & seeded artworks via Nginx proxy
curl http://localhost:5173/api/health/
curl http://localhost:5173/api/artworks/
```

In PowerShell:
```powershell
Invoke-RestMethod http://localhost:5173/api/health/
Invoke-RestMethod http://localhost:5173/api/artworks/
```

### 5. Stop Containers
```bash
# Stop containers while keeping H2 database data intact in volume artem_clava_h2_data
docker compose down

# Stop containers AND delete the persisted database volume
docker compose down -v
```

---

## Project Files Added for Docker

- [`Dockerfile`](Dockerfile) — Multi-stage Node 20 build → Nginx Alpine runtime for the React/Vite frontend.
- [`nginx.conf`](nginx.conf) — Nginx static serving + `/api/` and `/image-api/` proxy rules (`10 MB` upload support).
- [`backend/Dockerfile`](backend/Dockerfile) — Multi-stage Java 21 Maven Wrapper build → non-root Temurin JRE 21 runtime with healthcheck and `/app/data` volume.
- [`docker-compose.yml`](docker-compose.yml) — Orchestrates `backend` and `frontend`, health checks, bridge network, and persistent H2 volume `artem_clava_h2_data`.
- [`.dockerignore`](.dockerignore) & [`backend/.dockerignore`](backend/.dockerignore) — Excludes `node_modules`, `dist`, `target`, local H2 data files, and `.env` from Docker build contexts.
- [`.env.example`](.env.example) — Safe environment template with ports, CORS origins, rate limiting, and mail settings.

---

## Exporting Docker Images to `.tar` Files (Offline Sharing)

If you want to hand image archives directly to a teammate (via USB/drive) without a registry:

```bash
# 1. Build both images
docker compose build

# 2. Export both images into a single .tar archive (or separate .tar files)
docker save -o artem-clava-images.tar artem-clava-frontend:1.0.0 artem-clava-backend:1.0.0
```

**On your teammate's laptop** (alongside `docker-compose.yml` and `.env.example`):

```bash
# 1. Load the images from the .tar file
docker load -i artem-clava-images.tar

# 2. Start using the loaded images without rebuilding
cp .env.example .env
docker compose up -d --no-build
```

---

## Publishing Images to Docker Hub

Replace `<your-dockerhub-username>` with your Docker Hub handle:

```bash
# 1. Sign in to Docker Hub
docker login

# 2. Tag local images for your Docker Hub repository
docker tag artem-clava-frontend:1.0.0 <your-dockerhub-username>/artem-clava-frontend:1.0.0
docker tag artem-clava-backend:1.0.0 <your-dockerhub-username>/artem-clava-backend:1.0.0

# 3. Push both images
docker push <your-dockerhub-username>/artem-clava-frontend:1.0.0
docker push <your-dockerhub-username>/artem-clava-backend:1.0.0
```

Teammates can then pull and run them by updating the `image:` fields in `docker-compose.yml` to `<your-dockerhub-username>/artem-clava-backend:1.0.0` and `<your-dockerhub-username>/artem-clava-frontend:1.0.0` and running:

```bash
docker compose pull
docker compose up -d
```

---

## Local Development Without Docker

See [`backend/README.md`](backend/README.md) for running Spring Boot (`.\mvnw.cmd spring-boot:run`) and Vite (`npm run dev`) directly on Windows.
