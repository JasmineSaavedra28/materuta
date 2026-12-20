# Project Plan (`PLAN.md`)

Keep this file short and current. Your coding agent reads it before every change.

## Identity

- **Project name:** MateRuta
- **One-line pitch:** Para quienes visitan Mar del Plata: elegí o subí una ruta GPX, mirá cuánto caminás y cuánto CO₂ evitás según llegues en colectivo, bici, a pie o auto, y descargá un kit offline para usar sin señal.
- **Working public URL:** https://materuta.vercel.app/
- **Team (1 to 2 builders):** Sola/o (1 builder) · proyecto `turismo`
- **Main Challenge:** Open build (`fill-the-room`)
- **Optional Power-Up (0 to 2, 1 recommended):** Sandbox Linux de Luxor (`luxor-sandbox`)

## 30-Second First-Time Test

Describe the exact path a first-time visitor or judge takes with zero login wall:

1. Open the deployed MateRuta URL (sin registro).
2. Click one of the 3 sample routes (e.g., Laguna de los Padres) or upload a `.gpx`.
3. In under 30 seconds see the route map, distance, elevation gain, walking time, CO₂ avoided and a downloadable offline kit; switch the access mode to compare colectivo, bici, a pie or auto.

## Unified Journey Progress

- [ ] **Rung 1 (Day 1):** Working public `v1` live (HTTP 200, zero forced login wall)
- [ ] **Rung 2 (Tracking):** Outside-user counter connected via `/ms/build` -> **Connect your app** (`/u.js` in `<head>`, or server-side hashed `/api/v1/public/users`) and confirmed **Connected · live**
- [ ] **Rung 3 (Outside Users):** Shared with 5 real target users outside the team
- [ ] **Rung 4 (2/2/1 Feedback):** Gave 2 peer notes, received 2 peer notes, shipped `v2` driven by feedback
- [ ] **Rung 5 (First Dollar, optional):** Live checkout or payment proof from a real paying user (gold badge on `/ms/leaderboard`)
- [ ] **Rung 6 (Submit + Graduation):** Submitted before close (`Sat 19 Dec 23:59 PT` / `Sun 20 Dec 07:59 UTC`) and filled in `NEXT-30-DAYS.md`

## Next 1 Milestone

- **Goal:** Answer the peer feedback with a second version: ES/EN toggle, a visible zone finder up front, a clearer and more honest elevation profile for non-specialists, an offline kit whose map is embedded, installable mobile PWA with a phone UX pass, and an access-mode picker that always wins over an in-flight analysis.
- **User signal behind it:** Testers asked to read the interface in English, to use and install MateRuta comfortably on a phone, and noticed that tapping "Bici" during the analysis still showed "Colectivo" for bus line 221; another note expected Google Maps to open after downloading the kit on mobile; another visitor was not sure which destinations the page covers and asked to list the regions up front and add a visible, easy-to-understand zone finder; several people said the elevation chart is hard to understand or looks exaggerated for a flat area and asked for the most realistic reading; and someone who opened the offline kit saw only the route line with no map.
- **Done when:** `npm run lint` + `npm run build` clean; in production: the hero shows a visible zone finder in Spanish and English with a search field and the three covered areas as buttons (name, type and distance) that filter live, pick the sample route and explain when a zone is not covered, the sample card uses matching cumulative climb (31/0/10 m), the elevation card states what it shows, scales from 0 m with plain height ticks, separates real ground difference from cumulative climb in words, labels the stat "Subida acumulada" with "suma de repechos", smooths noise and sums only sustained climbs (Mar Chiquita 0 m, Laguna 31 m, Chapadmalal 10 m), the offline kit embeds real OpenStreetMap tiles with route, start/end and attribution and renders with the network off, tapping a sample and then Bici within 100 ms ends in "Llegás en bici" (CO₂ 0.44 kg, Google Maps `travelmode=bicycling`), Colectivo shows "línea 717", EN translates UI, zone sheet and kit, manifest + service worker serve the app offline, kit download on mobile opens Google Maps, the bottom app menu (Inicio, Mates, Archivos, Salidas, Perfil; EN Home, Mates, Files, Outings, Profile) navigates between sections and opens Files and Profile sheets with no horizontal overflow at 390/360/320 px, the Mates block and profile state say MateRuta is a test app and the Pura Aventura MDQ perk is not available to redeem yet, and the README is available in Spanish (`README.md`) and English (`README.en.md`).
