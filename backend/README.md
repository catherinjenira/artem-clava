# Artem Clava Backend (Spring Boot + Embedded H2 Database)

Spring Boot 3.4 (Java 21) powers the Artem Clava backend REST API with a **lightweight, zero-setup embedded H2 file database** (`backend/data/artemclava.mv.db`), studio enquiry persistence, and built-in image resizing.

## Prerequisites

- **Java 21+** (`java -version` — `mvnw.cmd` automatically detects `C:\Program Files\Java\jdk-21` if `JAVA_HOME` is unset)
- **Node.js 18+** (for the React + Vite frontend)
- **No external database installation required** — H2 starts inside Spring Boot and saves data automatically to `backend/data/artemclava`.

## How to Run Everything (2 Terminals)

### Terminal 1 — Start the Backend (`http://127.0.0.1:8080`)
```powershell
cd "D:\OneDrive\Desktop\artem clava\backend"
.\mvnw.cmd spring-boot:run
```
*(Enquiries save directly in H2; submitting Contact Us opens a `mailto:artemclava0106@gmail.com` draft, and Chat on WhatsApp opens a predrafted message to `+91 6383283731`.)*

### Terminal 2 — Start the Frontend (`http://localhost:5173`)
```powershell
cd "D:\OneDrive\Desktop\artem clava"
npm run dev
```

Open **`http://localhost:5173/`** in your browser.

## View Your Database in Browser (H2 Console)

While the backend is running, open **`http://127.0.0.1:8080/h2-console`** and log in with:
- **JDBC URL**: `jdbc:h2:file:./data/artemclava;DB_CLOSE_DELAY=-1;AUTO_SERVER=TRUE`
- **User Name**: `sa`
- **Password**: *(leave blank)*

You can inspect all 4 tables right away: `ARTWORKS`, `MY_ARTWORKS`, `CUSTOMERS`, and `QUOTE_REQUESTS`.

## REST Endpoints

- `GET /api/health/` — Health check (`{"status": "ok"}`)
- `POST /api/quotes/` — Save Contact Us & ArtVision quote enquiries (`CUSTOMERS`, `QUOTE_REQUESTS`)
- `GET /api/artworks/` — Paginated studio catalog (`ARTWORKS`)
- `GET`, `POST`, `DELETE /api/my-artworks/` — Save & manage personal uploaded ArtVision artworks (`MY_ARTWORKS`)
- `POST /api/images/process-image` — Multipart image validation & resizing (max 10 MB, 2048 px)

## Run Tests

```powershell
cd "D:\OneDrive\Desktop\artem clava\backend"
.\mvnw.cmd test
```
