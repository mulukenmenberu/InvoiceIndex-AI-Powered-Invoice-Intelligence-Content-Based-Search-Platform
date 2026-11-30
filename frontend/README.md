# InvoiceIndex Frontend

Production-oriented SaaS frontend for **InvoiceIndex — AI-Powered Invoice Intelligence & Content-Based Search Platform**.

Built with:
- **React 18**
- **TypeScript** (Strict mode)
- **Vite**
- **Tailwind CSS**
- **Lucide Icons**

---

## Architecture & Visual Identity

The frontend features a high-conversion, modern fintech visual identity inspired by clean enterprise design systems:
- **Ethereal mesh gradients & ambient lighting** in lavender and purple tones.
- **Floating translucent glassmorphic pill navbar** with branding and action CTAs.
- **Interactive hero showcase** featuring a device scanner preview and floating glass cards with real-time extracted invoice data and accuracy metrics.
- **Interactive content-based search sandbox** allowing visitors to type queries across invoice line items, tax rates, and vendors in real time.
- **Full responsive SaaS layout** with Landing Page and Dashboard modules (Overview, Invoices, Content Search, Upload Modal, and Settings).

---

## Directory Structure

```
frontend/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── layout/       # Navbar, Footer
│   │   ├── ui/           # Shared UI buttons, badges
│   │   └── common/
│   ├── features/
│   │   ├── landing/      # HeroSection, InteractivePlayground, FeaturesGrid,
│   │   │                 # HowItWorks, DashboardPreview, UseCases, Pricing, Demo
│   │   ├── dashboard/    # DashboardLayout, OverviewView, SettingsView
│   │   ├── invoices/     # InvoiceListView, UploadModal
│   │   ├── search/       # SearchConsoleView
│   │   └── demo/
│   ├── lib/              # Centralized config and utils (clsx + twMerge)
│   ├── types/            # TypeScript definitions (InvoiceRecord, LineItem, etc.)
│   ├── styles/           # Tailwind CSS directives & mesh glows
│   ├── App.tsx           # View switcher between Landing and Dashboard
│   └── main.tsx          # React root entry point
├── .env.example
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Configuration variables:
```bash
VITE_APP_NAME=InvoiceIndex
VITE_APP_ENV=development
VITE_API_BASE_URL=http://localhost:8000
VITE_ENABLE_DEMO_MODE=true
```

### 3. Start Local Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:3000`.

### 4. Build for Production
```bash
npm run build
```
Build output will be generated in `frontend/dist/`.
