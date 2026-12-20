# MateRuta 🧉

[Español](./README.md) | [English](./README.en.md)

Rutas sostenibles en Mar del Plata. Elegí o subí un `.gpx`, mirá distancia, subida acumulada, tiempo de caminata y el CO₂ que evitás yendo en colectivo, en bici o a pie, y descargá un **Kit Offline** autocontenido (con mapa real de OpenStreetMap, perfil de elevación y QR) para usar sin señal.

Sin registro: la herramienta se prueba en un clic.

## Cómo funciona

- Next.js (App Router) + TypeScript.
- `app/api/analyze-gpx` levanta un sandbox Linux efímero con `@luxorai/sandbox`, sube el GPX y corre un script de Python (solo librería estándar) que calcula los datos y arma el kit.
- Rutas de ejemplo en `public/samples/` (Laguna de los Padres, Mar Chiquita, Chapadmalal).
- Tres zonas con ficha propia y un buscador visible en la portada; textos en español e inglés.
- PWA instalable: abre sin señal. El kit offline incrusta el mapa real y, en el celular, al bajar el kit se abre Google Maps con la ruta según el modo de acceso elegido.
- Perfil de elevación honesto: escala vertical desde 0 m, promedio móvil de 3 muestras y subida acumulada que suma repechos de 3 m o más.
- Gamificación: +10 Mates por análisis y +10 por descargar el kit, guardados en `localStorage`. MateRuta es una app de prueba: el beneficio en Pura Aventura MDQ todavía no está disponible.
- Navegación: cinco páginas propias (`/`, `/mates`, `/archivos`, `/salidas`, `/perfil`). En escritorio, barra lateral izquierda colapsable que se recuerda en el navegador; en el celular, barra inferior fija.
- Identidad "Carta de ruta": tinta de mar, papel de mapa, sol amarillo y naranja de ruta; títulos en Petrona y texto en Gabarito; la misma paleta en el mapa, el kit offline y el manifest.

## Desarrollo

```bash
npm install
cp .env.example .env.local   # y completá LUXOR_API_KEY
npm run dev
```

`LUXOR_API_KEY` es solo de servidor: nunca se expone al cliente.

## Deploy

Desplegá en Vercel y cargá `LUXOR_API_KEY` en las variables de entorno del proyecto.
