# MateRuta 🧉

[Español](./README.md) | [English](./README.en.md)

Sustainable routes in Mar del Plata. Pick or upload a `.gpx`, see the distance, cumulative climb, walking time and the CO₂ you avoid by arriving by bus, bike or on foot, and download a self-contained **Offline Kit** (with a real OpenStreetMap map, elevation profile and QR code) to use with no signal.

No sign-up: try the tool in one click.

## How it works

- Next.js (App Router) + TypeScript.
- `app/api/analyze-gpx` spins up an ephemeral Linux sandbox with `@luxorai/sandbox`, uploads the GPX and runs a Python script (standard library only) that computes the numbers and builds the kit.
- Sample routes in `public/samples/` (Laguna de los Padres, Mar Chiquita, Chapadmalal).
- Three areas with their own guide and a visible zone finder in the hero; copy in Spanish and English.
- Installable PWA: opens offline. The offline kit embeds the real map and, on a phone, downloading the kit opens Google Maps with the route following the chosen access mode.
- Honest elevation profile: vertical scale from 0 m, 3-sample moving average and cumulative climb that adds up rises of 3 m or more.
- Gamification: +10 Mates per analysis and +10 per kit download, stored in `localStorage`. MateRuta is a test app: the perk at Pura Aventura MDQ is not available yet.
- Navigation: five dedicated pages (`/`, `/mates`, `/archivos`, `/salidas`, `/perfil`). On desktop, a collapsible left sidebar that remembers your choice in the browser; on phones, a fixed bottom bar.
- "Carta de ruta" identity: sea ink, map paper, sun yellow and route orange; Petrona titles and Gabarito body text; the same palette in the map, offline kit and manifest.

## Development

```bash
npm install
cp .env.example .env.local   # fill in LUXOR_API_KEY
npm run dev
```

`LUXOR_API_KEY` is server-only: never exposed to the client.

## Deploy

Deploy on Vercel and set `LUXOR_API_KEY` in the project environment variables.
