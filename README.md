# CSV Chart Builder

Paste or upload a CSV, pick bar/line/pie/scatter, export PNG or SVG. Entirely client-side - no data leaves the browser.

## Features

- **Paste or drag-drop CSV** - textarea paste or file drop zone
- **Auto-detect column types** - numeric / date / categorical (>80% threshold)
- **4 chart types** - bar, line, pie, scatter via Chart.js
- **Axis pickers** - valid column lists update per chart type
- **5 color schemes** - Ocean, Sunset, Mono, Neon, Pastel
- **PNG export** - `chart.toBase64Image()` at full resolution
- **SVG export** - canvas PNG embedded in SVG envelope
- **Sample datasets** - Sales by Month, Temperature by City, Market Share
- **URL state** - chart config serialized to `#config=<base64 JSON>` for bookmarking
- **Dark theme** - Tailwind dark mode, `bg-gray-950` base

## Tech choices

| Library | Why |
|---|---|
| `papaparse` | RFC 4180-compliant, header mode, handles quoted commas - ~25 kb min+gzip |
| `chart.js` | Canvas rendering, built-in `toBase64Image()`, no SVG dep needed |
| `react-chartjs-2` | Thin React wrapper, exposes chart ref for imperative PNG export |
| `vite` | Sub-second HMR, zero-config TS + CSS bundling |
| `tailwindcss` | Utility-first dark theme, no runtime overhead |
| `vitest` | Co-located with Vite config, no separate jest setup |

SVG export: Chart.js renders to Canvas only. The SVG file wraps the PNG data URL in `<image href="..."/>` - this is a raster-in-vector envelope, not a true vector chart. Upgrade path: use `chartjs-to-svg` or D3 for true vector output.

## Project structure

```
src/
  lib/
    csv.ts           # parseCSV + classifyColumns (papaparse wrapper)
    csv.test.ts      # 20 unit tests for parse + classify
    chartConfig.ts   # buildChartConfig for all 4 chart types + color schemes
    chartConfig.test.ts  # 18 unit tests for chart config builder
    urlState.ts      # encode/decode chart config from URL hash
  components/
    CsvInput.tsx     # paste textarea + file drop zone + preview table
    ChartBuilder.tsx # chart type picker + axis selectors + Chart.js render + export
  data/
    samples.ts       # 3 built-in sample datasets
  types/
    index.ts         # shared types
  App.tsx
  main.tsx
  index.css
```

## Development

```bash
npm install
npm run dev        # localhost:5173
npm run build      # production build -> dist/
npm run test       # vitest unit tests
npm run preview    # preview production build
```

## Cloudflare Pages deploy

```bash
# Build
npm run build

# Deploy via Wrangler
npx wrangler pages deploy dist --project-name csv-chart-builder

# Or connect the repo in the Cloudflare dashboard:
# Build command:  npm run build
# Build output:   dist
# Node version:   20
```

The `public/_redirects` file handles SPA routing on Cloudflare Pages.

---

Built by [Gabriel Geronimo](https://github.com/sevenmoonlightsteps) - senior full-stack & applied-AI developer. More tools and live demos at [aurealis.ca](https://aurealis.ca).
