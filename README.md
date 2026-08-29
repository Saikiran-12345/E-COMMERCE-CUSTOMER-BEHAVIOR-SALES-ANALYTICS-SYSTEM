# E-Commerce Customer Behavior & Sales Analytics System

<p align="center">
  <strong>A fully local, professional-grade analytics dashboard built with React + TypeScript + Python ML</strong><br/>
  No cloud backend. No external APIs. 100% runs on your machine.
</p>

---

## 🚀 Quick Start

### Prerequisites
- **Node.js ≥ 18** ([nodejs.org](https://nodejs.org))
- **Python ≥ 3.9** (optional — for ML pipeline only)

### 1. Install & Run the Web App

```bash
# Navigate to the project folder
cd "E-COMMERCE CUSTOMER BEHAVIOR & SALES ANALYTICS SYSTEM"

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open **http://localhost:5173** in your browser.

**Login credentials:**
| Field | Value |
|-------|-------|
| Email | `admin@example.com` |
| Password | `demo123` |

### 2. Build for Production

```bash
npm run build
# Outputs to /dist — can be served with any static host
```

### 3. Run Tests

```bash
npm run test
```

---

## 🐍 Python ML Pipeline (Optional)

The ML pipeline generates AI-powered insights: customer segmentation (KMeans), sales forecasting (Linear Regression), and churn prediction (Decision Tree).

### Setup

```bash
cd ml
pip install -r requirements.txt
```

### Run in Order

```bash
python generate_dataset.py  # Generate synthetic training data
python train_models.py      # Train KMeans, Regression, Decision Tree
python predict.py           # Generate predictions → src/data/ml_insights.json
python evaluate.py          # Print model performance metrics
```

### Model Evaluation Results

| Model | Metric | Score |
|-------|--------|-------|
| KMeans Segmentation | Silhouette Score | **0.363** |
| Linear Regression (Sales Forecast) | R² Score | **0.362** |
| Decision Tree (Churn) | Accuracy | **88%** |

> The app has **full fallback logic** — if `ml_insights.json` is unavailable, all analytics use rule-based calculations automatically.

---

## 📂 Project Structure

```
├── src/
│   ├── components/
│   │   ├── common/          # Badge, LoadingSpinner, etc.
│   │   └── layout/          # MainLayout, Sidebar, Navbar, ErrorBoundary
│   ├── data/
│   │   ├── seedData.ts      # Initial demo data
│   │   └── ml_insights.json # ML predictions output (from Python pipeline)
│   ├── pages/               # All 15 application pages
│   ├── services/
│   │   ├── analyticsService.ts     # Core KPI calculations (revenue, RFM, etc.)
│   │   ├── mlService.ts            # ML insights loader with fallback
│   │   ├── recommendationService.ts # Rule-based product recommendations
│   │   └── storageService.ts       # localStorage CRUD + seed initialization
│   ├── types/
│   │   └── index.ts         # All TypeScript interfaces
│   ├── App.tsx              # Router, auth state, theme toggle
│   └── main.tsx             # App entry point
│
├── ml/
│   ├── generate_dataset.py  # Synthetic RFM + sales CSV generation
│   ├── preprocess.py        # Feature scaling and preprocessing
│   ├── train_models.py      # Train KMeans, LinearRegression, DecisionTree
│   ├── predict.py           # Run predictions → JSON output
│   ├── evaluate.py          # Model evaluation and reporting
│   ├── data/                # Generated CSV datasets
│   ├── models/              # Serialized .pkl model files
│   └── output/              # Raw ML output copy
│
├── tests/
│   └── calculations.test.ts # Vitest unit tests for analytics engine
│
└── dist/                    # Production build output
```

---

## 🗂️ Pages & Features

| Page | Route | Description |
|------|-------|-------------|
| **Dashboard** | `/dashboard` | KPI cards, revenue charts, top products, activity feed |
| **Products** | `/products` | Full CRUD with category sync, stock management |
| **Categories** | `/categories` | Category management with safe deletion |
| **Customers** | `/customers` | Customer profiles, purchase history, churn badge, recommendations |
| **Orders** | `/orders` | Order lifecycle management (pending → shipped → delivered) |
| **Sales Analytics** | `/sales-analytics` | Daily/weekly/monthly charts + ML forecast |
| **Product Analytics** | `/product-analytics` | Revenue leaders, cold listings, conversion funnel |
| **Customer Behavior** | `/customer-behavior` | Rule-based ↔ KMeans AI segmentation toggle |
| **Cart Activity** | `/cart-activity` | Conversion funnel, abandonment simulation |
| **Reports** | `/reports` | Printable executive report with section toggles |
| **Notifications** | `/notifications` | System alerts (low stock, milestones, large orders) |
| **Activity Log** | `/activity` | Full audit log of all admin actions |
| **Data Management** | `/data-management` | JSON export/import/reset |
| **Settings** | `/settings` | Theme, currency, dashboard period, feature toggles |

---

## 🔧 Architecture

- **Frontend**: React 18 + TypeScript + Vite
- **Charts**: Recharts (fully local, no CDN)
- **Icons**: Lucide React
- **Routing**: React Router DOM v6
- **Persistence**: localStorage (no backend, no database)
- **ML**: scikit-learn (Python), output consumed as static JSON
- **Tests**: Vitest + React Testing Library

### Data Flow

```
storageService (localStorage)
       ↓
  analyticsService → KPI calculations, RFM segments
       ↓
  mlService (ml_insights.json) → AI segments, forecasts, churn
       ↓
  recommendationService → per-customer suggestions
       ↓
  Page Components (React) → Recharts visualizations
```

### localStorage Keys

| Key | Contents |
|-----|----------|
| `ecom_products` | Product catalog |
| `ecom_categories` | Product categories |
| `ecom_customers` | Customer records |
| `ecom_orders` | Order records |
| `ecom_cart_activities` | Cart event log |
| `ecom_notifications` | System alerts |
| `ecom_activity_logs` | Admin audit trail |
| `ecom_settings` | User preferences |

---

## 🎨 UI & Design

- **Light & Dark themes** — toggleable via Navbar or Settings page
- **Responsive layout** — sidebar collapses on tablet, overlay on mobile
- **Accessible** — ARIA labels, skip-link, keyboard-focus styles, `aria-current` on active nav
- **Printable reports** — `@media print` styles hide chrome, show only document

---

## 🧪 Running Tests

```bash
npm run test
```

**Test coverage:**
- `calculateSegment()` — RFM classification (VIP, LOYAL, AT_RISK, CHURNED, etc.)
- Revenue, AOV, and conversion rate calculations

---

## 🔒 Authentication

Demo authentication is **local-only** using `localStorage`. It is not production-secure.

- Credentials stored in memory during session
- `demo_is_logged_in` flag persisted to localStorage for page refresh
- All routes are protected by a `ProtectedRoute` component
- Theme preference is persisted across sessions

---

## 📋 Development Scripts

| Command | Action |
|---------|--------|
| `npm run dev` | Start Vite dev server (localhost:5173) |
| `npm run build` | TypeScript compile + Vite production build |
| `npm run preview` | Preview production build locally |
| `npm run test` | Run Vitest unit tests |

---

## 🐛 Troubleshooting

**Q: Dev server won't start**
- Make sure Node.js ≥ 18 is installed: `node --version`
- Run `npm install` to ensure all packages are installed

**Q: Charts show no data**
- On first load, `storageService.initialize()` seeds all localStorage keys with demo data. Hard-refresh the page or use **Data Management → Reset** to reseed.

**Q: ML insights show "Using rule-based fallback"**
- Run the Python pipeline: `cd ml && python generate_dataset.py && python train_models.py && python predict.py`
- Verify `src/data/ml_insights.json` was created

**Q: Build fails with TypeScript errors**
- All type imports must use `import type { ... }` syntax (verbatimModuleSyntax is enabled)
- No unused imports or variables (strict noUnusedLocals)

---

## 📄 License

MIT — free for personal and commercial use.
