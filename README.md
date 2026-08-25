# Retail Margin Optimizer

Retail Margin Optimizer is a modern Next.js application for retailers who want to balance pricing, margins, and sales volume. The app lets you manage product inventory, simulate pricing changes, and review profit-impact insights in real time.

## What is this project?

This project is a retailer-focused margin optimization dashboard built with React and Next.js. It connects to Supabase to store product data and uses an optimization engine to show how discounting or pricing changes affect estimated monthly profit, market position, and margin health.

## Key Features

- **Product catalog management**
  - Add new products with cost, selling price, market price, SKU, category, and monthly volume.
  - Edit existing product details directly in the dashboard.
  - Delete products from inventory when they are no longer relevant.
- **Price simulation**
  - Apply discount percents and instantly see the impact on price, volume, and profit.
  - Explore pricing scenarios without modifying stored product data.
- **Profit & margin analysis**
  - View estimated total profit for your entire product portfolio.
  - Inspect per-product profit, margin percentage, and volume changes.
  - Receive dynamic optimization advice for market resistance, margin leakage, or operational strain.
- **Market fit insight**
  - Compare effective pricing against market averages using a price index.
  - Understand whether a product is priced too high, too low, or near optimal.
- **Modern responsive UI**
  - Clean dashboard layout with cards, product panels, and real-time updates.
  - Built with Tailwind CSS and component-driven design.

## Why this project matters

Retailers often struggle to find the right balance between sales volume and profit margins. This tool helps decision-makers:

- avoid margin erosion from over-discounting,
- identify overpriced items that may hurt demand,
- compare positioning with market expectations,
- make data-backed pricing choices.

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Create `.env.local`

Copy your Supabase credentials into a `.env.local` file at the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://svtgkztfamumycyftgkv.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN2dGdrenRmYW11bXljeWZ0Z2t2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgzMDQwMTAsImV4cCI6MjA5Mzg4MDAxMH0.Jo2EelPDVPK1MCF9Fx7WX9JwNETv9df-P73wAjC6QFQ
```

> Note: The app uses Supabase to persist product records in a `products` table.

### 3. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```text
app/
  ├── page.tsx      # Main dashboard UI and product management logic
  ├── layout.tsx    # Root application layout
  └── globals.css   # Global styling
lib/
  ├── supabase.ts   # Supabase client configuration
  └── optimizer.ts  # Pricing and profit optimization logic
public/            # Static assets
package.json       # Dependencies and npm scripts
```

## Technology Stack

- Next.js 16.2.6
- React 19.2.4
- TypeScript
- Tailwind CSS 4
- Supabase
- Recharts
- Lucide React icons

## Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm start        # Start production server
npm run lint     # Run ESLint
```

## Notes

- The dashboard is designed for retailers and inventory managers who want a lightweight pricing analysis tool.
- The application calculates profit using product cost, selling price, discount percentage, and volume projections.
- Product data is loaded from Supabase and updated in real time when changes are saved.
