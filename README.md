# MediaVault — Media Asset Management System

A full-stack media asset management platform for ingesting, tagging, searching, and retrieving media file metadata.

## Tech Stack

| Layer | Technology |
|---|---|
| Back-end | Django 4.2 + Django REST Framework |
| Search | Elasticsearch 8 + Kibana |
| Database | PostgreSQL 15 |
| Auth | JWT (SimpleJWT) |
| API Docs | Swagger / OpenAPI (drf-spectacular) |
| Front-end | React 18 + Vite |
| Container | Docker + Docker Compose |
| CI/CD | GitHub Actions → Google Cloud Run |

## Getting Started (Local)

### Prerequisites
- Docker & Docker Compose
- Git

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/mediavault.git
cd mediavault
```

### 2. Configure environment
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your values
```

### 3. Start all services
```bash
docker-compose up --build
```

### 4. Create a superuser
```bash
docker-compose exec backend python manage.py createsuperuser
```

### 5. Access the apps
| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| API (DRF) | http://localhost:8000/api/ |
| Swagger Docs | http://localhost:8000/api/docs/ |
| Django Admin | http://localhost:8000/admin/ |
| Kibana | http://localhost:5601 |

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/token/` | Obtain JWT token |
| POST | `/api/auth/token/refresh/` | Refresh JWT token |
| GET | `/api/assets/` | List all media assets |
| POST | `/api/assets/` | Ingest a new media asset |
| GET | `/api/assets/{id}/` | Get a single asset |
| PUT/PATCH | `/api/assets/{id}/` | Update an asset |
| DELETE | `/api/assets/{id}/` | Delete an asset |
| GET | `/api/assets/search/?q=...` | Full-text Elasticsearch search |
| GET | `/api/docs/` | Swagger UI |

### Search Parameters
- `q` — full-text query (searches title, description, tags)
- `format` — filter by format: `mp4`, `mov`, `mxf`, `mp3`, `wav`, `jpg`, `png`
- `tags` — comma-separated tag filter
- `ordering` — sort field (prefix `-` for descending, e.g. `-created_at`)

## CI/CD

Push to `main` triggers the GitHub Actions pipeline:
1. Runs Django tests against a PostgreSQL service container
2. Builds and pushes Docker images to Google Container Registry
3. Deploys backend and frontend to Google Cloud Run

### Required GitHub Secrets
| Secret | Description |
|---|---|
| `GCP_PROJECT_ID` | Google Cloud project ID |
| `GCP_SA_KEY` | Service account JSON key (base64) |
| `DJANGO_SECRET_KEY` | Production Django secret key |
| `POSTGRES_HOST` | Cloud SQL host |
| `POSTGRES_DB` | Database name |
| `POSTGRES_USER` | Database user |
| `POSTGRES_PASSWORD` | Database password |
| `ELASTICSEARCH_HOST` | Elasticsearch endpoint |

## Project Structure

```
mediavault/
├── backend/
│   ├── mediavault/        # Django project config
│   ├── media_assets/      # Main app (models, views, serializers, ES docs)
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/    # Login, SearchBar, MediaCard
│   │   ├── App.jsx
│   │   └── api.js         # Axios service layer
│   ├── Dockerfile
│   └── nginx.conf
├── .github/workflows/     # CI/CD pipeline
├── docker-compose.yml
└── README.md
```
