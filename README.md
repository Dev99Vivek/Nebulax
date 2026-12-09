# Nebulax

Nebulax is a React + TypeScript space-exploration dashboard featuring NASA Astronomy Picture of the Day, near-Earth asteroid data, an ISS tracker, NOAA space-weather feeds, and an interactive solar-system view.

## Requirements

- Node.js 20.19+ or 22.12+
- npm 10+ (or pnpm 9+)

## Local development

```bash
npm install
cp .env.example .env.local
# Replace DEMO_KEY with your free NASA API key from https://api.nasa.gov/ for higher request limits.
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

The Vercel configuration includes SPA rewrites so direct navigation to application routes works. Set `VITE_NASA_API_KEY` in the Vercel project environment variables to use a personal NASA API key. The key is used by the browser and must be treated as a public client-side key; do not put private credentials here.

## Data providers

- NASA Open APIs: APOD and Near-Earth Object feed
- Where the ISS at: live ISS coordinates
- The Space Devs: in-space astronaut directory
- NOAA Space Weather Prediction Center: solar wind, Kp index, X-ray flux, and alerts


## Reliability notes

- NASA requests have a client-side timeout and a clear rate-limit message.
- ISS position polling is sequential (no overlapping requests); astronaut directory failures do not stop position tracking.
- NOAA feeds load independently, use request timeouts, and validate numeric readings so one unavailable or malformed endpoint does not blank the entire Space Weather dashboard.
- Mobile navigation is available from the compact menu in the header.


## Validation status

- TypeScript/TSX transpilation syntax check: passed for all source files.
- Relative and `@/` import-path check: passed.
- ZIP archive integrity: passed.
- Full dependency-backed typecheck and production build: not yet verified because the package registry was unreachable in the build environment. Run `npm install` followed by `npm run build` before deployment.
