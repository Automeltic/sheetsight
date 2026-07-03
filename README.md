# SheetSight

**AI-Powered Data Analytics Dashboard Platform**

SheetSight is a modern, browser-based analytics platform that empowers users to transform tabular data (CSV or Google Sheets) into insightful interactive dashboards instantly. By combining a lightweight Node.js backend, a reactive React frontend, and an AI engine for automatic chart selection and anomaly detection, SheetSight eliminates the need for manual data wrangling or coding.

## Features

- **Zero-Code Data Exploration**: Upload CSV or import from Google Sheets and get instant insights
- **Intelligent Visualization**: AI automatically selects the most appropriate chart types
- **Anomaly Detection**: Z-score based outlier detection with visual highlighting
- **Narrative Summaries**: AI generates 2-3 sentence insights explaining your data
- **Interactive Charts**: Zoom, hover tooltips, click-to-filter, legend toggle
- **Drag & Drop Layout**: Customize dashboard layouts with React Grid Layout
- **Dynamic Filters**: Date range, categorical dropdowns, numeric sliders
- **PDF Export**: Server-side rendering of dashboards
- **Embeddable Widgets**: iframe snippets for embedding in other applications
- **Scheduled Refreshes**: Automate data updates from original sources
- **User Authentication**: Email/password and Google OAuth support

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Zustand, React Query
- **Backend**: Node.js, Express, Prisma (PostgreSQL), Redis
- **Charts**: ECharts via echarts-for-react
- **Grid Layout**: react-grid-layout
- **AI Service**: Python, FastAPI, Scikit-learn
- **File Storage**: AWS S3 / MinIO
- **Job Queue**: Bull (Redis)
- **PDF Generation**: Puppeteer

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- Redis 6+
- Python 3.10+
- npm or pnpm

### Environment Setup

1. Clone the repository:
```bash
git clone https://github.com/your-org/sheetsight.git
cd sheetsight
```

2. Copy environment files:
```bash
cp .env.example .env
cp ai-service/.env.example ai-service/.env
```

3. Configure your `.env` file with appropriate values.

### Backend Setup

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### AI Service Setup

```bash
cd ai-service
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

## API Documentation

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/google` | Google OAuth login |
| GET | `/api/auth/me` | Get current user |

### Projects

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | List user's projects |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/:id` | Get project details |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |

### Datasets

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/datasets/upload` | Upload CSV file |
| POST | `/api/datasets/google-import` | Import from Google Sheets |
| GET | `/api/datasets/:id` | Get dataset metadata |
| GET | `/api/datasets/:id/data` | Get paginated data |
| DELETE | `/api/datasets/:id` | Delete dataset |

### Dashboards

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboards/:projectId` | List dashboards |
| POST | `/api/dashboards` | Create dashboard |
| GET | `/api/dashboards/:id` | Get dashboard with charts |
| PUT | `/api/dashboards/:id` | Update dashboard |
| DELETE | `/api/dashboards/:id` | Delete dashboard |

### Charts

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/dashboards/:id/charts` | Add chart |
| PUT | `/api/charts/:id` | Update chart |
| DELETE | `/api/charts/:id` | Delete chart |

### Filters

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/dashboards/:id/filters` | Add filter |
| PUT | `/api/filters/:id` | Update filter |
| DELETE | `/api/filters/:id` | Delete filter |

### Export & Embed

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/dashboards/:id/export` | Trigger PDF export |
| GET | `/api/exports/:jobId` | Poll export status |
| GET | `/api/dashboards/:id/embed` | Get embed snippet |

### AI Analysis

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/analyze` | Trigger AI analysis |
| GET | `/api/ai/status/:datasetId` | Get analysis status |

### Schedules

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/dashboards/:id/schedules` | Create schedule |
| GET | `/api/schedules/:id` | Get schedule details |
| PUT | `/api/schedules/:id` | Update schedule |
| DELETE | `/api/schedules/:id` | Delete schedule |

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              React SPA (Frontend)                    │    │
│  │  ┌─────────┐ ┌──────────┐ ┌────────────────────┐  │    │
│  │  │Dashboard│ │Projects  │ │Settings/Auth       │  │    │
│  │  │View     │ │List      │ │                    │  │    │
│  │  └─────────┘ └──────────┘ └────────────────────┘  │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────┬───────────────────────────────────┘
                          │ HTTPS/WSS
┌─────────────────────────▼───────────────────────────────────┐
│                    Express API Gateway                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐    │
│  │ Auth Service │  │Core Backend  │  │ Background Jobs │    │
│  │ JWT/OAuth    │  │ REST API     │  │ Bull Queue      │    │
│  └──────────────┘  └──────────────┘  └──────────────────┘    │
└───────┬────────────────┬────────────────┬────────────────────┘
        │                │                │
   ┌────▼────┐     ┌─────▼─────┐    ┌─────▼─────┐
   │PostgreSQL│    │   Redis   │    │    S3     │
   │  Users   │    │  Cache    │    │  Files    │
   │  Projects│    │  Queue    │    │  Exports  │
   └─────────┘    └───────────┘    └───────────┘
```

## License

MIT License
