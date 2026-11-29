# DRISHTI (दृष्टि) — Urban Flood Intelligence & Emergency Response Platform
**IIT Bombay Hackathon Project — Phase 1: Frontend Foundation & AWS-Ready Architecture**

> **DRISHTI** is an AI-powered urban flood intelligence, geospatial hazard mapping, and emergency navigation platform engineered for city disaster management authorities (e.g., MCGM), field response personnel, and citizens.

---

## 1. Executive Summary

During severe monsoon cloudbursts in Indian metropolitan cities like Mumbai, localized inundations in subways (e.g., Kurla, Andheri, Milan), overflowing stormwater drains, and road gridlocks pose severe life-safety threats. 

DRISHTI bridges citizen ground-truth reporting with automated AI visual analysis (simulating Amazon Bedrock Claude 3.5 Sonnet multi-modal vision) and geospatial hazard routing to:
- Detect and classify street-level flood depth without presenting predictions as unverified facts.
- Provide a unified, real-time command-and-control geospatial dashboard.
- Calculate safe alternative transit corridors bypassing submerged subways and high-risk catchments.

---

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| **Core Framework** | React 18, TypeScript, Vite |
| **Styling & Design System** | Tailwind CSS (Navy, Electric Blue, Cyan, Amber, Crimson palettes) |
| **Geospatial Mapping** | Leaflet, React-Leaflet, OpenStreetMap Carto Tiles |
| **Data Visualizations** | Recharts (Line charts, Donut distribution, Horizontal bar charts) |
| **Navigation & State** | React Router v7, `@tanstack/react-query`, Context API |
| **Icons** | Lucide React |

---

## 3. Implemented Application Pages

### A. Command Center (`/`)
- **Key Metrics Overview**: Real-time counters for Active Hazards, Critical Inundations, High/Medium/Low Risks, and 1-hour average rainfall.
- **Live Situational Map Preview**: Interactive map with pulsing severity markers.
- **Rainfall Telemetry**: Automated Weather Station (AWS) data for Santacruz, Colaba, Kurla, Dadar, Powai (IITB), and Andheri.
- **Inundation Trends**: Real-time Recharts visualization tracking incident spikes against hourly precipitation rates.
- **Recent Inundations Stream**: Quick inspection cards for field operators.

### B. Live Hazard Map (`/map`)
- **Full-Screen OpenStreetMap**: Custom pulsing SVG DivIcons styled by incident severity (`critical`, `high`, `medium`, `low`).
- **Interactive Buffer Zones**: Dynamic circles representing estimated hazard impact radii (150m - 500m).
- **Incident Detail Drawer**: Sliding inspection panel with image evidence, depth estimation, audit history, and responder verification buttons.
- **Multi-Factor Filtering**: Real-time filtering by search query, severity, category, and operational status.
- **Privacy-Preserving Geolocation**: User location requested only after explicit click of the "Locate Me" button.
- **Map Legend**: Explaining severity categories and safety caveats.

### C. Report an Emergency (`/report`)
- **Photo Evidence Upload**: Drag-and-drop or file upload simulation with instant preview.
- **Interactive Pin Dropper**: Map click listener allowing citizens to drop an exact pin anywhere in the city or pull GPS coordinates.
- **Hazard Categorization**: Subway submersion, street waterlogging, drainage overflow, fallen tree, traffic disruption, blocked culvert.
- **Severity Rating**: User-selected initial severity.
- **Simulated AWS Pipeline**: Simulated execution of Amazon S3 pre-signed upload, Bedrock multi-modal vision analysis, and DynamoDB ingestion.
- **Direct Feedback**: Dynamic confirmation banner with created incident ID and quick-navigation links.

### D. Incident Intelligence (`/intelligence`)
- **Evidence Inspection**: S3 evidence photo display with timestamp and reporter metadata.
- **Bedrock AI Confidence Rationale**: Multi-modal vision confidence breakdown (water reflection vectors, tire rim submergence ratios, landmark calibration).
- **Audit & Verification Trail**: Full chronological history of citizen report, AI ingestion, and field officer actions.
- **Field Corroboration**: One-click hazard verification button updating confidence score and status.

### E. Safe Route Explorer (`/routes`)
- **Route Trajectory Evaluation**: Evaluates routes between customizable origins and destinations (e.g., IIT Bombay Powai to Dadar).
- **Hazard Intersection Detection**: Detects whether routes cross active critical submersion zones (e.g., Kurla Subway).
- **Alternative Safe Corridors**: Highlights elevated alternatives (e.g., Eastern Express Highway elevated bypass) in green.
- **Prominent Safety Disclosure**: Clear caveat stating that road safety is estimated from available reports and never guaranteed as static truth.

### F. City Flood Analytics (`/analytics`)
- **Disaster Response KPIs**: Average dispatch latency (18.5 min), resolution rate (71.4%), active response units (34), and alerts dispatched via SNS (14,200).
- **Inundations vs Precipitation Rate**: Hourly double-line chart tracking rainfall rate vs incident reports.
- **Severity Ratio**: Donut chart detailing critical vs high vs medium incidents.
- **Hazard Categories**: Horizontal bar chart comparing subways, waterlogging, and drainage issues.
- **Ward Vulnerability Matrix**: Table ranking 8 municipal wards (Kurla, Andheri, Dadar, Santacruz, Powai, Sion, Chembur, Worli) by risk score.

---

## 4. AWS Cloud Architecture Preparation

The frontend features a clean **Service Abstraction Layer** (`src/services/api/`) designed for drop-in transition from local mock providers to production AWS cloud services:

```
src/services/
├── api/
│   ├── awsConfig.ts          # AWS region, Cognito pools, S3 bucket & API Gateway endpoints
│   ├── types.ts              # Abstract TypeScript interfaces for all services
│   ├── incidentService.ts    # CRUD abstraction for DynamoDB / API Gateway
│   ├── storageService.ts     # S3 pre-signed upload URL abstraction
│   ├── bedrockService.ts     # Claude 3.5 Sonnet / Bedrock vision analysis abstraction
│   ├── routeService.ts       # Lambda geospatial routing engine abstraction
│   ├── weatherService.ts     # Telemetry aggregation service abstraction
│   ├── analyticsService.ts   # Disaster cell KPI calculation abstraction
│   └── index.ts              # Unified entry point
└── mock/
    ├── mockIncidents.ts      # Realistic Mumbai demonstration dataset
    ├── mockWeather.ts        # IMD / MCGM automated rain gauge telemetry
    ├── mockRoutes.ts         # Route geometries & hazard intersection fixtures
    └── mockAnalytics.ts      # Ward vulnerability & response metrics
```

### AWS Service Mapping:
1. **Amazon S3**: Incident evidence photograph storage (`drishti-emergency-evidence-mumbai-ap-south-1`).
2. **Amazon DynamoDB**: Low-latency incident storage and spatial index queries with DynamoDB Streams.
3. **AWS Lambda**: Serverless microservices for route hazard collision detection and report clustering.
4. **Amazon API Gateway**: REST / WebSocket API gateway exposing endpoints under `/v1`.
5. **Amazon Bedrock**: Multi-modal generative AI vision model (`anthropic.claude-3-5-sonnet-20241022-v2:0`) analyzing uploaded images to estimate water depth and features.
6. **Amazon SNS**: Instant emergency SMS / push broadcasts to ward disaster cells and citizens.
7. **Amazon Cognito**: Role-based access control for Citizens, Ward Officers, and Disaster Cell Admins.

---

## 5. Demonstration Data Disclosure

All simulated data records in DRISHTI are strictly tagged with:
- `isDemonstrationData: true`
- Visible UI banners: `[DEMONSTRATION DATA]` / `Demonstration Intelligence`
- Prominent safety notices that flood depth estimates and transit advice are algorithmic approximations derived from available citizen and sensor telemetry.

---

## 6. Getting Started & Local Development

### Prerequisites
- Node.js (v18+ or v20+)
- npm or pnpm

### Installation
```bash
# Clone repository and enter directory
cd "aws services project"

# Install dependencies
npm install

# Start local development server
npm run dev
```

The application will be live at:
```
http://localhost:3000
```

### Production Build
```bash
# Run TypeScript compilation and optimized Vite build
npm run build

# Preview production build locally
npm run preview
```

---

## 7. License
Developed for the **IIT Bombay Hackathon**. Built with precision, safety transparency, and geospatial excellence.
