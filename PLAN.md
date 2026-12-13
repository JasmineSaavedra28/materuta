# Project Plan (`PLAN.md`)

Keep this file short and current. Your coding agent reads it before every change.

## Identity

- **Project name:** MateRuta
- **One-line pitch:** Para quienes visitan Mar del Plata: elegí o subí una ruta GPX, mirá cuánto caminás y cuánto CO₂ evitás según llegues en colectivo, bici, a pie o auto, y descargá un kit offline para usar sin señal.
- **Working public URL:** [Pendiente: se completa al desplegar en Vercel]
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

- **Goal:** Deploy `v1` to Vercel, get the public URL, connect tracking and verify the full flow.
- **User signal behind it:** First-time testers should get a result with zero login in under 30 seconds; still unverified in production.
- **Done when:** Public URL returns HTTP 200 and a sample route shows stats + Kit Offline in under 30 seconds in a clean incognito window, with tracking confirmed live.
