# LogiKit VN — Sea & Air Freight Operations Toolkit

An operational toolkit built for freight forwarders, logistics coordinators, pricing, and import/export specialists covering **Sea Freight (Hàng Hải)** and **Air Freight (Hàng Không)**.

## Tech Stack & Architecture

- **Framework**: Vite + React + TypeScript
- **UI Library**: Ant Design
- **Animations**: GSAP (`gsap.context()` scoped transitions & numeric KPI counters)
- **Typography**: MoMo Trust Sans & MoMo Trust Display
- **Architecture**: SOLID principles (`src/core/contracts`, `strategies`, `services`, `data`, `di`) + BEM file & CSS naming (`block/block__element.tsx`)

## Features

1. **Air Freight Chargeable Weight & Sea LCL W/M Calculator** — Multi-row packing list, IATA 6000 / Express 5000 divisors, 0.5 kg ceiling rounding, Rate Break optimization, and Revenue Ton (`1:1000`) estimation.
2. **Container Load Planner (FCL)** — Volume & payload utilization bars, 6-orientation carton fit estimation, and ISO container specs (`20'DC`, `40'DC`, `40'HC`, `45'HC`, `20'RF`, `40'RH`, `20'OT`, `40'FR`).
3. **Air ULD Reference** — Dimensions, payload, and compatible aircraft for `AKE (LD3)`, `AKH`, `PAG/LD7`, `PMC/P6P`, `AMA/M1`, `LD11/RKN`.
4. **DEM/DET & Air Storage Calculator** — Progressive tiered daily rates with optional working-day free time calculation.
5. **Incoterms 2020 Matrix** — Filterable matrix and detailed drawer showing risk/cost transfer, customs, and insurance obligations.
6. **Port & Airport Code Lookup** — UN/LOCODE sea ports and IATA airports with operational cut-off and compliance notes.
7. **Export/Import Document Checklist** — Interactive Sea & Air checklists persisted in `localStorage`.
8. **Quick Unit Converter** — Length, weight, CBM/CFT, and Air/Sea conversion helpers.

## Scripts

```bash
npm run dev      # Start local dev server
npm run build    # Type-check and build production bundle
npx vitest run   # Run core domain unit tests
npm run lint     # Run oxlint
```
