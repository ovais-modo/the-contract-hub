# FERC EQR Capacity Dashboard

Interactive dashboard analysing FERC Electric Quarterly Report (EQR) capacity and tolling contracts in the WECC region. Built with React, Recharts, and custom SVG visualisations.

## Features

- **Supply / demand curve** — transactions sorted by price ($/kW-mo) with cumulative capacity on the x-axis. Supply dots coloured by generation type; the mirrored demand curve is coloured by customer type. Hover highlights paired transactions.
- **WECC project map** — project locations plotted on an SVG map of WECC states using EIA 860M lat/long coordinates. Circles sized by rated MW and coloured by generation type. Hover is synchronised with the supply/demand chart.
- **By Gen Type tab** — breakdown charts and stats by technology (Storage, Solar, Co-located, Gas/Thermal, Other).
- **By Region tab** — geographic breakdown by NERC sub-region.
- **Data Table tab** — sortable, filterable table of all contract summaries.

## Data pipeline

The dashboard consumes pre-processed data embedded in the JSX. The upstream pipeline (see the `ferc-eqr-capacity` skill) does the following:

1. Reads a FERC EQR `.parquet` file and filters to CAPACITY / TOLLING ENERGY contracts.
2. Classifies generation type via keyword matching on seller names.
3. Downloads EIA Form 860M and fuzzy-matches sellers to plant records for lat/long, rated MW, and technology cross-verification.
4. Normalises prices to $/kW-mo.
5. Removes Utility / Co-op sellers.

## Getting started

```bash
npm install
npm run dev
```

## Deploying to Railway

```bash
npm run build
# Railway auto-detects Nixpacks — start command: `serve dist -s -l ${PORT:-3000}`
```

## Tech stack

- **React 18** + **Vite 5**
- **Recharts** for bar/pie charts
- **Custom SVG** for the supply/demand scatter and WECC map
- **DM Sans / DM Mono** typography (Google Fonts)
- **serve** for production static hosting
