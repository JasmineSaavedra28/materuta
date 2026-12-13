# MateRuta 🧉

Rutas sostenibles en Mar del Plata. Elegí o subí un `.gpx`, mirá distancia, desnivel, tiempo de
caminata y el CO₂ que evitás yendo en colectivo, y descargá un **Kit Offline** autocontenido (con
perfil de elevación y QR) para usar sin señal.

Sin registro: la herramienta se prueba en un clic.

## Cómo funciona

- Next.js (App Router) + TypeScript.
- `app/api/analyze-gpx` levanta un sandbox Linux efímero con `@luxorai/sandbox`, sube el GPX y corre
  un script de Python (solo librería estándar) que calcula los datos y arma el kit.
- Rutas de ejemplo en `public/samples/` (Laguna de los Padres, Mar Chiquita, Chapadmalal).
- Gamificación: +10 Mates por análisis y +10 por descargar el kit, guardados en `localStorage`.

## Desarrollo

```bash
npm install
cp .env.example .env.local   # y completá LUXOR_API_KEY
npm run dev
```

`LUXOR_API_KEY` es solo de servidor: nunca se expone al cliente.

## Deploy

Desplegá en Vercel y cargá `LUXOR_API_KEY` en las variables de entorno del proyecto.
