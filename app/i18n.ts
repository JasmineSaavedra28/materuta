/**
 * Interfaz en español e inglés. El español es el idioma base y el inglés se
 * activa desde el selector del encabezado (se recuerda en el navegador).
 */
export type Lang = "es" | "en";

export const LANGS: Lang[] = ["es", "en"];
export const LANG_KEY = "materuta_lang";

const es = {
  "lang.label": "Idioma",
  "lang.es": "ES",
  "lang.en": "EN",
  "install.label": "Instalar app",
  "install.aria": "Instalar MateRuta en este dispositivo",
  "mates.chipAria": "{n} Mates",

  "hero.line1": "Caminá más.",
  "hero.line2": "Dejá menos huella.",
  "app.heading": "Elegí o subí tu recorrido",
  "app.supporting":
    "Explorá una ruta de muestra o cargá tu .gpx para ver distancia, subida, tiempo y CO₂ evitado.",
  "hero.supporting":
    "Tres recorridos reales de la zona, con el mapa y los números antes de salir. Elegí cómo llegás y mirá cuánto caminás y cuánto CO₂ evitás. Sin registro.",
  "hero.featureMap": "Mapas reales",
  "hero.featureOffline": "Kit sin señal",
  "hero.featureNoAccount": "Sin registro",
  "hero.search": "Zonas con recorrido de muestra",
  "hero.arrive": "¿Cómo llegás?",
  "mode.colectivo": "Colectivo",
  "mode.bici": "Bici",
  "mode.pie": "A pie",
  "mode.auto": "Auto",
  "modeText.colectivo": "Llegás en colectivo",
  "modeText.bici": "Llegás en bici",
  "modeText.pie": "Llegás caminando",
  "modeText.auto": "Llegás en auto",
  "upload.btn": "Subir tu .gpx",
  "upload.hint": "Tu último recorrido queda en este navegador; podés borrarlo desde Archivos.",
  "upload.readyTitle": "Tu recorrido está listo",
  "upload.readyText": "El mapa, el perfil de elevación y las estadísticas de tu ruta aparecen abajo.",
  "upload.samplesShow": "Explorar recorridos de prueba",
  "upload.samplesHide": "Ocultar recorridos de prueba",
  "busy.analyzing": "Analizando…",
  "faq.title": "Preguntas frecuentes",
  "faq.q1": "¿Qué puedo hacer con MateRuta?",
  "faq.a1":
    "Podés elegir una ruta, ver el mapa, la distancia, la subida acumulada, el tiempo a pie y cuánto CO₂ evitás según cómo llegues.",
  "faq.q2": "¿Necesito crear una cuenta?",
  "faq.a2":
    "No. Podés usar la app sin registro. El último recorrido y los Mates se guardan solo en este navegador.",
  "faq.q3": "¿Funciona sin señal?",
  "faq.a3":
    "Sí, si instalás la app o descargás el kit offline antes de salir. Conviene abrirlo una vez con conexión.",
  "faq.q4": "¿Puedo subir mi propio recorrido?",
  "faq.a4":
    "Sí. Subí un archivo .gpx exportado desde Wikiloc, Strava, OsmAnd u otra aplicación compatible.",
  "faq.q5": "¿Los horarios de colectivos están actualizados?",
  "faq.a5":
    "MateRuta muestra líneas y referencias para orientarte, pero no reemplaza una consulta en Cuándo Llega o en la empresa de transporte.",

  "zoneFinder.searchAria": "Buscar una zona por nombre o lugar",
  "zoneFinder.placeholder": "Buscá por zona o lugar",
  "zoneFinder.help": "Tres zonas con ficha propia. Tocá una para ver su recorrido de muestra.",
  "zoneFinder.transitFilter": "Filtrar por colectivo",
  "zoneFinder.allTransit": "Todos los colectivos",
  "zoneFinder.lineOption": "Línea",
  "zoneFinder.lineSoon": "próximamente",
  "zoneFinder.picked": "Elegiste {name}. Su recorrido de muestra está seleccionado.",
  "zoneFinder.none":
    "No hay recorrido de muestra para esa búsqueda. Podés subir tu .gpx o consultar otros corredores.",
  "zoneFinder.noSampleLine":
    "La línea {line} está en la lista de referencia, pero todavía no tenemos un GPX de muestra para analizarla.",
  "zoneFinder.moreTransit": "Ver todas las líneas y corredores",
  "zoneFinder.clear": "Limpiar búsqueda",
  "transport.title": "Colectivos y corredores de la zona",
  "transport.intro":
    "Líneas del catálogo municipal consultado y corredores del material de investigación del proyecto. Algunas pueden servir para un tramo y combinarse con otra. No son horarios en vivo ni garantizan que un ramal siga activo.",
  "transport.linesTitle": "Líneas registradas",
  "transport.linesNote":
    "El listado municipal consultado no indica una fecha de actualización en el archivo. La línea 221 Costa Azul aparece como referencia adicional del proyecto.",
  "transport.sourceMunicipal": "Catálogo municipal",
  "transport.sourceProject": "Referencia del proyecto",
  "transport.sampleAvailable": "GPX de muestra disponible",
  "transport.sampleSoon": "GPX de muestra próximamente",
  "transport.corridorsTitle": "Corredores de referencia",
  "transport.corridorsNote":
    "Los colectivos y recorridos se deben confirmar antes de viajar. El trazado GPX no está cargado en MateRuta todavía.",
  "transport.sourcesTitle": "Fuentes para verificar",
  "transport.municipalCsv": "Datos Abiertos MGP: líneas por empresa",
  "transport.whenArrives": "Cuándo Llega MGP: recorridos, paradas y arribos",
  "transport.bondi": "Bondi MDP: información y arribos",
  "transport.wikipedia": "Wikipedia: anexo de transporte urbano",
  "transport.back": "Volver al inicio",
  "busy.recalculating": "Recalculando con este acceso…",

  "specimen.aria": "Recorrido de ejemplo",
  "specimen.tabs": "Elegí un recorrido",
  "specimen.distance": "Distancia",
  "specimen.gain": "Subida acumulada",
  "specimen.onfoot": "A pie",
  "specimen.cta": "Analizar este recorrido",

  "result.empty":
    "El mapa de arriba es el recorrido real: abrilo y ves el trazado completo, el tiempo a pie, la subida acumulada y el CO₂ que ahorrás. También podés subir tu propio archivo.",
  "result.skeleton": "Analizando el recorrido.",
  "result.busLine": "Colectivo, línea {line}",
  "result.maps": "Ver en Google Maps",
  "result.kitTitle": "Salí con el recorrido guardado",
  "result.waterTitle": "Agua y referencias de recarga",
  "result.waterSimulated": "Referencias simuladas cerca de lugares para visitar; no confirman agua disponible. Consultá antes de salir.",
  "result.waterGpx": "Puntos importados del GPX; verificá que sigan disponibles antes de salir.",
  "result.waterGpxTag": "Punto del GPX",
  "result.waterNone": "Este GPX no incluye puntos de agua.",
  "result.waterAt": "km {km}",
  "result.waterFromPrevious": "{km} km desde el anterior",
  "result.waterFromStart": "desde la salida",
  "result.waterSimulatedTag": "Referencia simulada",
  "result.nearbyTitle": "Contexto cercano · Wikipedia",
  "result.nearbyDistance": "Artículo a {km} km del centro aproximado de la ruta. Es una referencia general, no una guía de seguridad.",
  "result.nearbySource": "Leer en Wikipedia",
  "result.elevation": "Perfil de elevación",
  "result.elevationIntro": "Cómo sube y baja el terreno desde la salida hasta la llegada.",
  "result.elevationAxis": "Altura (m)",
  "result.start": "Salida",
  "result.end": "Llegada",
  "result.range": "{min} a {max} m",
  "result.rangeUnavailable": "Elevación no disponible",
  "result.gainLine":
    "Terreno: de {min} a {max} m sobre el nivel del mar ({diff} m de diferencia en {km} km). La subida acumulada de {gain} m suma cada repecho del camino; no es una subida seguida.",
  "result.elevationUnavailable":
    "Este GPX no trae datos de elevación, así que no estimamos ni mostramos un perfil.",
  "result.elevationIntroSample":
    "Perfil estimado con GLO-30 (30 m) a partir del trazado. No es una medición de campo.",
  "result.gainLineSample":
    "Alturas estimadas con GLO-30 (30 m), no medidas en campo. Terreno: de {min} a {max} m sobre el nivel del mar ({diff} m de diferencia en {km} km). La subida acumulada de {gain} m suma cada repecho del camino; no es una subida seguida.",
  "elevation.unavailable": "No disponible",
  "elevation.sampleNote": "Alturas estimadas con GLO-30 (30 m); no son mediciones de campo.",
  "stat.distance": "Distancia",
  "stat.gain": "Subida acumulada",
  "stat.gainHint": "suma de repechos",
  "stat.gainHintSample": "estimación GLO-30",
  "stat.gainHintUnavailable": "el GPX no trae alturas",
  "stat.time": "Tiempo a pie",
  "stat.co2": "CO₂ evitado",
  "action.pdf": "Guardar PDF con el mapa",
  "action.kit": "Descargar kit offline",
  "action.gpx": "Descargar .gpx",
  "action.viewKit": "Ver kit",
  "action.other": "Analizar otra ruta",
  "action.mapsOpen": "Abrir en Google Maps",
  "notice.kit": "Kit descargado. Está en tu carpeta de descargas y funciona sin señal.",
  "notice.kitMaps": "Kit descargado. Funciona sin señal.",
  "notice.kitOpen":
    "Kit abierto en otra pestaña. Guardalo con Ctrl+S si querés tenerlo a mano.",
  "notice.kitBlocked":
    "El navegador bloqueó la pestaña nueva. Habilitala o usá el botón de descarga.",
  "notice.gpx": "Recorrido .gpx descargado. Abrilo en Wikiloc, OsmAnd o Google Earth.",
  "nav.aria": "Menú de la app",
  "nav.sections": "Secciones",
  "nav.home": "Inicio",
  "nav.mates": "Mates",
  "nav.files": "Archivos",
  "nav.outings": "Salidas",
  "nav.profile": "Perfil",
  "nav.landing": "Volver a la portada",
  "theme.toDark": "Activar tema oscuro",
  "theme.toLight": "Activar tema claro",
  "nav.collapse": "Ocultar menú",
  "nav.expand": "Mostrar menú",

  "files.title": "Tus archivos",
  "files.intro":
    "Tu último recorrido analizado, con todo listo para bajar y salir sin señal.",
  "files.summary": "{km} km · {mode}",
  "files.empty":
    "Todavía no analizaste una ruta. Elegí un recorrido de muestra o subí tu .gpx y volvés acá.",
  "files.choose": "Elegir una ruta",
  "files.loading": "Buscando tu último recorrido en este navegador…",
  "files.saved": "Se guarda solo en este navegador.",
  "files.delete": "Borrar de este navegador",
  "files.kitNote":
    "El kit offline incluye el mapa, el perfil de elevación, la ficha de la zona y el QR; en el celular abre Google Maps al bajarlo.",

  "profile.title": "Tu perfil",
  "profile.intro":
    "Sin registro ni contraseña: tus Mates y tu avance se guardan solo en este navegador.",
  "profile.route": "Último recorrido",
  "profile.noRoute": "Ninguno todavía",
  "profile.lang": "Idioma",
  "profile.install": "App instalable",
  "profile.installValue": "PWA. Si tu navegador lo permite, usá el botón de arriba.",
  "profile.seeMates": "Ver programa de Mates",
  "profile.seeOutings": "Ver las salidas",
  "profile.files": "Ver mis archivos",
  "profile.loading": "Buscando en este navegador…",
  "print.qrNote":
    "Escaneá el QR para abrir el recorrido en el celular. El archivo .gpx completo se descarga desde el kit offline.",
  "footnote.auto":
    "Yendo en auto no evitás CO₂: el número queda en cero y sirve como comparación. Probá colectivo, bici o a pie para ver la diferencia.",
  "footnote.co2":
    "El CO₂ evitado compara este viaje con el auto particular: 0,12 kg por km, y el 75% de los turistas de Mar del Plata llega en auto.",
  "community.pre": "¿Saliste a caminar? Subí tu foto y etiquetá a",
  "community.mid": "o",
  "community.post": ". Las buscamos ahí.",

  "zone.title": "La zona",
  "zone.numbersTitle": "Números útiles en Argentina",
  "zone.see": "Para ver",
  "zone.know": "Para saber",
  "zone.emergency": "Si hay una emergencia",
  "zone.hint": "Tocá un lugar para ver foto y datos.",
  "zone.noZoneNote":
    "Esta ruta no está en las tres zonas con ficha propia. Estos números sirven en todo el país.",
  "zone.services": "Dónde comer y comprar",
  "zone.servicesLive": "Datos de OpenStreetMap, pueden cambiar. Para verlos al día:",
  "zone.mapsLink": "abrí la zona en Google Maps",

  "mates.kicker": "Programa de Mates · en prueba",
  "mates.title": "Tus Mates",
  "mates.intro":
    "Caminar suma: cada ruta que analizás o kit que descargás te da Mates en este navegador, sin cuenta. MateRuta es una app de prueba, así que el beneficio en las salidas de Pura Aventura MDQ, el emprendimiento de Fernanda en Mar del Plata, todavía no está disponible para canjear.",
  "mates.how": "Cómo sumar Mates",
  "mates.goal": "Meta {n}",
  "mates.unlocked":
    "Llegaste a la meta de prueba. Esta función todavía no está disponible: el beneficio aún no se puede canjear.",
  "mates.left": "Te faltan {n} Mates para la meta de prueba.",
  "mates.count": "Mates",
  "mates.progressAria": "Progreso hacia la meta de prueba",
  "mates.step1": "Por cada ruta que analizás.",
  "mates.step2": "Por cada kit offline que descargás.",
  "mates.step3": "Meta para el beneficio en Pura Aventura MDQ, todavía no disponible.",
  "mates.note":
    "App de prueba: los Mates se guardan solo en este navegador y el beneficio aún no está activo. Cuando Fernanda termine de definir los descuentos, se coordinarían en una salida mostrando este contador.",
  "mates.link": "Conocé Pura Aventura MDQ",
  "mates.ctaRoute": "Analizar una ruta",
  "mates.ctaOutings": "Ver las salidas",

  "gallery.title": "Las salidas, en fotos",
  "gallery.fallbackTitle": "Fotos de las salidas",
  "gallery.credit": "Fotos de {instagram} en las salidas de {venture}.",
  "gallery.tag": "¿Fuiste? Etiquetá a {venture} en tus fotos.",
  "gallery.fallback1":
    "Acá van las fotos que saca Jaz Saavedra en las salidas de {venture}. Por ahora están en {instagram}.",
  "gallery.fallback2":
    "Para caminar en grupo, {venture} es el emprendimiento de Fernanda, coordinadora de salidas en Mar del Plata.",
  "outings.title": "Salidas de Pura Aventura MDQ",
  "outings.intro":
    "Fotos de las salidas de {venture} en Mar del Plata: caminantes, laguna, médanos y mar.",
  "outings.groupTitle": "Caminar en grupo",
  "outings.groupText":
    "{venture} es el emprendimiento de Fernanda, coordinadora de salidas en Mar del Plata. Las fotos de las salidas son de Jaz Saavedra.",
  "outings.followVenture": "Seguir a Pura Aventura",
  "outings.followInstagram": "Fotos en Instagram",
  "outings.ctaRoute": "Elegir una ruta para caminar",

  "foot.version": "versión 7 · General Pueyrredón",
  "foot.sandbox": "Rutas procesadas en un sandbox Linux de Luxor",
  "foot.author": "Hecho por Jazmín Saavedra Piñeiro · parte de la comunidad Mardelplata.dev.ar · estudiante de Análisis de Sistemas, ISFT 151",
  "foot.legal": "Privacidad y aspectos legales",

  "place.photoAlt": "Foto de {name}",
  "place.photoCredit": "Foto: {author} · {license} · Wikimedia Commons",
  "place.wikiPhoto": "Foto de Wikipedia · Wikimedia Commons",
  "place.wikiTitle": "De Wikipedia: {title}",
  "place.wikiLink": "Leer «{title}» en Wikipedia",
  "place.directions": "Cómo llegar",
  "place.openMap": "Abrir en el mapa",
  "place.foot":
    "Coordenadas {lat}, {lon}. Los datos del lugar salen de OpenStreetMap y Wikipedia.",
  "place.close": "Cerrar ficha",

  "map.aria": "Mapa con el trazado de {name}. Salida en negro, llegada en verde azulado.",
  "map.elevationAria":
    "Perfil de elevación: cómo sube y baja el terreno entre {min} y {max} metros, desde la salida hasta la llegada.",

  "err.file": "Subí un archivo .gpx exportado de Wikiloc o Strava.",
  "err.sample": "No pudimos cargar el recorrido de ejemplo. Probá de nuevo en un momento.",
  "err.default": "No pudimos analizar la ruta.",
  "err.unexpected": "Error inesperado.",

  "srv.bad": "Pedido inválido.",
  "srv.noGpx": "Falta el archivo GPX.",
  "srv.noKey": "Falta configurar LUXOR_API_KEY en el servidor.",
  "srv.points": "El archivo no tiene suficientes puntos de track.",
  "srv.failed": "No pudimos procesar la ruta en el sandbox. Probá de nuevo en un momento.",
} as const;

type CopyKey = keyof typeof es;
export type Copy = Record<CopyKey, string>;

const en: Copy = {
  "lang.label": "Language",
  "lang.es": "ES",
  "lang.en": "EN",
  "install.label": "Install app",
  "install.aria": "Install MateRuta on this device",
  "mates.chipAria": "{n} Mates",

  "hero.line1": "Walk more.",
  "hero.line2": "Leave less trace.",
  "app.heading": "Choose or upload your route",
  "app.supporting":
    "Explore a sample route or upload your .gpx to see distance, climb, time and avoided CO₂.",
  "hero.supporting":
    "Three real walks in the area, with the map and the numbers before you go. Choose how you get there and see how far you walk and how much CO₂ you avoid. No sign-up.",
  "hero.featureMap": "Real maps",
  "hero.featureOffline": "Works offline",
  "hero.featureNoAccount": "No sign-up",
  "hero.search": "Areas MateRuta covers",
  "hero.arrive": "How are you getting there?",
  "mode.colectivo": "Bus",
  "mode.bici": "Bike",
  "mode.pie": "On foot",
  "mode.auto": "Car",
  "modeText.colectivo": "You arrive by bus",
  "modeText.bici": "You arrive by bike",
  "modeText.pie": "You arrive on foot",
  "modeText.auto": "You arrive by car",
  "upload.btn": "Upload your .gpx",
  "upload.hint": "Your latest route stays in this browser; delete it from Files.",
  "upload.readyTitle": "Your route is ready",
  "upload.readyText": "Your route map, elevation profile, and stats are shown below.",
  "upload.samplesShow": "Explore sample routes",
  "upload.samplesHide": "Hide sample routes",
  "busy.analyzing": "Analyzing…",
  "faq.title": "Frequently asked questions",
  "faq.q1": "What can I do with MateRuta?",
  "faq.a1":
    "Choose a route, see its map, distance, cumulative climb, walking time and how much CO₂ you avoid depending on how you arrive.",
  "faq.q2": "Do I need an account?",
  "faq.a2":
    "No. You can use the app without signing up. Your latest route and Mates stay only in this browser.",
  "faq.q3": "Does it work without signal?",
  "faq.a3":
    "Yes, if you install the app or download the offline kit before leaving. Open it once with a connection first.",
  "faq.q4": "Can I upload my own route?",
  "faq.a4":
    "Yes. Upload a .gpx file exported from Wikiloc, Strava, OsmAnd or another compatible app.",
  "faq.q5": "Are bus schedules up to date?",
  "faq.a5":
    "MateRuta shows lines and references to help you plan, but it does not replace checking Cuándo Llega or the transport company.",

  "zoneFinder.searchAria": "Search for an area by name or place",
  "zoneFinder.placeholder": "Search by area, place, or bus",
  "zoneFinder.help": "Three areas with a local guide. Tap one to see its sample route.",
  "zoneFinder.transitFilter": "Filter by bus line",
  "zoneFinder.allTransit": "All lines",
  "zoneFinder.lineOption": "Line",
  "zoneFinder.lineSoon": "coming soon",
  "zoneFinder.picked": "You picked {name}. Its sample route is selected.",
  "zoneFinder.none":
    "We don't have a guide for that area yet. There are three for now: Laguna de los Padres, Mar Chiquita and Chapadmalal. You can still upload your .gpx.",
  "zoneFinder.noSampleLine":
    "Line {line} is in the reference list, but MateRuta does not have a sample GPX for it yet.",
  "zoneFinder.moreTransit": "See all lines and corridors",
  "zoneFinder.clear": "Clear search",
  "transport.title": "Buses and corridors in the area",
  "transport.intro":
    "Lines from the municipal catalog and corridors from the project's research material. Some may cover one leg and be combined with another. They are not live schedules and do not guarantee that a branch is still active.",
  "transport.linesTitle": "Registered lines",
  "transport.linesNote":
    "The municipal listing does not state when the file was updated. Line 221 Costa Azul is an additional project reference.",
  "transport.sourceMunicipal": "Municipal catalog",
  "transport.sourceProject": "Project reference",
  "transport.sampleAvailable": "Sample GPX available",
  "transport.sampleSoon": "Sample GPX coming soon",
  "transport.corridorsTitle": "Reference corridors",
  "transport.corridorsNote":
    "Confirm buses and routes before travelling. MateRuta does not have the GPX track loaded yet.",
  "transport.sourcesTitle": "Sources to check",
  "transport.municipalCsv": "MGP Open Data: lines by company",
  "transport.whenArrives": "Cuándo Llega MGP: routes, stops and arrivals",
  "transport.bondi": "Bondi MDP: information and arrivals",
  "transport.wikipedia": "Wikipedia: urban transport appendix",
  "transport.back": "Back to home",
  "busy.recalculating": "Recalculating for this mode…",

  "specimen.aria": "Sample route",
  "specimen.tabs": "Choose a route",
  "specimen.distance": "Distance",
  "specimen.gain": "Cumulative climb",
  "specimen.onfoot": "On foot",
  "specimen.cta": "Analyze this route",

  "result.empty":
    "The map above is the real route: open it to see the full track, walking time, cumulative climb and the CO₂ you save. You can also upload your own file.",
  "result.skeleton": "Analyzing the route.",
  "result.busLine": "Bus, line {line}",
  "result.maps": "View on Google Maps",
  "result.kitTitle": "Take the route with you",
  "result.waterTitle": "Water and refill references",
  "result.waterSimulated": "Simulated references near places to visit; water availability is not confirmed. Check before setting out.",
  "result.waterGpx": "Points imported from the GPX; verify they are still available before setting out.",
  "result.waterGpxTag": "GPX water point",
  "result.waterNone": "This GPX does not include water points.",
  "result.waterAt": "km {km}",
  "result.waterFromPrevious": "{km} km from the previous point",
  "result.waterFromStart": "from the start",
  "result.waterSimulatedTag": "Simulated reference",
  "result.nearbyTitle": "Nearby context · Wikipedia",
  "result.nearbyDistance": "Article {km} km from the approximate route center. This is general context, not safety guidance.",
  "result.nearbySource": "Read on Wikipedia",
  "result.elevation": "Elevation profile",
  "result.elevationIntro": "How the ground rises and falls from start to finish.",
  "result.elevationAxis": "Height (m)",
  "result.start": "Start",
  "result.end": "Finish",
  "result.range": "{min} to {max} m",
  "result.rangeUnavailable": "Elevation unavailable",
  "result.gainLine":
    "Ground: {min} to {max} m above sea level ({diff} m difference over {km} km). The {gain} m cumulative climb adds up every small rise along the way; it is not one continuous climb.",
  "result.elevationUnavailable":
    "This GPX has no elevation data, so we don't estimate or show a profile.",
  "result.elevationIntroSample":
    "Profile estimated with GLO-30 (30 m) from the track. It is not a field measurement.",
  "result.gainLineSample":
    "Heights estimated with GLO-30 (30 m), not measured on the ground. Ground: {min} to {max} m above sea level ({diff} m difference over {km} km). The {gain} m cumulative climb adds up every small rise along the way; it is not one continuous climb.",
  "elevation.unavailable": "Not available",
  "elevation.sampleNote": "Heights estimated with GLO-30 (30 m); not field measurements.",
  "stat.distance": "Distance",
  "stat.gain": "Total climb",
  "stat.gainHint": "sum of every rise",
  "stat.gainHintSample": "GLO-30 estimate",
  "stat.gainHintUnavailable": "no heights in the GPX",
  "stat.time": "Walking time",
  "stat.co2": "CO₂ avoided",
  "action.pdf": "Save PDF with map",
  "action.kit": "Download offline kit",
  "action.gpx": "Download .gpx",
  "action.viewKit": "View kit",
  "action.other": "Analyze another route",
  "action.mapsOpen": "Open in Google Maps",
  "notice.kit": "Kit downloaded. It's in your downloads folder and works offline.",
  "notice.kitMaps": "Kit downloaded. It works offline.",
  "notice.kitOpen": "Kit opened in a new tab. Save it with Ctrl+S to keep it handy.",
  "notice.kitBlocked": "The browser blocked the new tab. Allow pop-ups or use the download button.",
  "notice.gpx": "Route .gpx downloaded. Open it in Wikiloc, OsmAnd or Google Earth.",
  "nav.aria": "App menu",
  "nav.sections": "Sections",
  "nav.home": "Home",
  "nav.mates": "Mates",
  "nav.files": "Files",
  "nav.outings": "Outings",
  "nav.profile": "Profile",
  "nav.landing": "Back to landing page",
  "theme.toDark": "Switch to dark theme",
  "theme.toLight": "Switch to light theme",
  "nav.collapse": "Hide menu",
  "nav.expand": "Show menu",

  "files.title": "Your files",
  "files.intro":
    "Your latest analyzed route, with everything ready to download and head out offline.",
  "files.summary": "{km} km · {mode}",
  "files.empty":
    "You haven't analyzed a route yet. Pick a sample route or upload your .gpx and come back here.",
  "files.choose": "Choose a route",
  "files.loading": "Looking for your latest route in this browser…",
  "files.saved": "Saved only in this browser.",
  "files.delete": "Delete from this browser",
  "files.kitNote":
    "The offline kit includes the map, elevation profile, area guide and QR; on a phone it opens Google Maps when downloaded.",

  "profile.title": "Your profile",
  "profile.intro":
    "No sign-up or password: your Mates and progress are saved only in this browser.",
  "profile.route": "Latest route",
  "profile.noRoute": "None yet",
  "profile.lang": "Language",
  "profile.install": "Installable app",
  "profile.installValue": "PWA. If your browser allows it, use the button at the top.",
  "profile.seeMates": "See Mates program",
  "profile.seeOutings": "See outings",
  "profile.files": "See my files",
  "profile.loading": "Searching this browser…",
  "print.qrNote":
    "Scan the QR to open the route on your phone. The full .gpx file downloads from the offline kit.",
  "footnote.auto":
    "Going by car avoids no CO₂: the number is zero and works as a comparison. Try bus, bike or on foot to see the difference.",
  "footnote.co2":
    "Avoided CO₂ compares this trip with a private car: 0.12 kg per km, and 75% of Mar del Plata tourists arrive by car.",
  "community.pre": "Went out for a walk? Post your photo and tag",
  "community.mid": "or",
  "community.post": ". We look there.",

  "zone.title": "The area",
  "zone.numbersTitle": "Useful numbers in Argentina",
  "zone.see": "See",
  "zone.know": "Good to know",
  "zone.emergency": "In an emergency",
  "zone.hint": "Tap a place for a photo and details.",
  "zone.noZoneNote":
    "This route is outside the three areas with a local guide. These numbers work across the country.",
  "zone.services": "Where to eat and shop",
  "zone.servicesLive": "OpenStreetMap data may change. For current details:",
  "zone.mapsLink": "open the area in Google Maps",

  "mates.kicker": "Mates program · in testing",
  "mates.title": "Your Mates",
  "mates.intro":
    "Walking adds up: every route you analyze or kit you download earns Mates in this browser, no account needed. MateRuta is a test app, so the perk on Pura Aventura MDQ outings, Fernanda's venture in Mar del Plata, isn't available to redeem yet.",
  "mates.how": "How to earn Mates",
  "mates.goal": "Goal {n}",
  "mates.unlocked":
    "You reached the test goal. This feature isn't available yet: the perk can't be redeemed for now.",
  "mates.left": "{n} Mates to go for the test goal.",
  "mates.count": "Mates",
  "mates.progressAria": "Progress towards the test goal",
  "mates.step1": "For each route you analyze.",
  "mates.step2": "For each offline kit you download.",
  "mates.step3": "Goal for the Pura Aventura MDQ perk, not available yet.",
  "mates.note":
    "Test app: Mates are saved only in this browser and the perk isn't active yet. Once Fernanda finalizes the discounts, they would be arranged on an outing by showing this counter.",
  "mates.link": "Meet Pura Aventura MDQ",
  "mates.ctaRoute": "Analyze a route",
  "mates.ctaOutings": "See outings",

  "gallery.title": "Outings in photos",
  "gallery.fallbackTitle": "Outing photos",
  "gallery.credit": "Photos by {instagram} on {venture} outings.",
  "gallery.tag": "Went along? Tag {venture} in your photos.",
  "gallery.fallback1":
    "Jaz Saavedra's outing photos go here. For now they're on {instagram}.",
  "gallery.fallback2":
    "To walk in a group, {venture} is Fernanda's venture — she coordinates outings in Mar del Plata.",
  "outings.title": "Pura Aventura MDQ outings",
  "outings.intro":
    "Photos from {venture} outings in Mar del Plata: walkers, lagoon, dunes and sea.",
  "outings.groupTitle": "Walking in a group",
  "outings.groupText":
    "{venture} is Fernanda's venture; she coordinates outings in Mar del Plata. Outing photos are by Jaz Saavedra.",
  "outings.followVenture": "Follow Pura Aventura",
  "outings.followInstagram": "Photos on Instagram",
  "outings.ctaRoute": "Choose a route to walk",

  "foot.version": "version 7 · General Pueyrredón",
  "foot.sandbox": "Routes processed in a Luxor Linux sandbox",
  "foot.author": "Made by Jazmín Saavedra Piñeiro · member of the Mardelplata.dev.ar community · Systems Analysis student, ISFT 151",
  "foot.legal": "Privacy and legal information",

  "place.photoAlt": "Photo of {name}",
  "place.photoCredit": "Photo: {author} · {license} · Wikimedia Commons",
  "place.wikiPhoto": "Photo from Wikipedia · Wikimedia Commons",
  "place.wikiTitle": "From Wikipedia: {title}",
  "place.wikiLink": "Read “{title}” on Wikipedia",
  "place.directions": "Directions",
  "place.openMap": "Open in map",
  "place.foot":
    "Coordinates {lat}, {lon}. Place data comes from OpenStreetMap and Wikipedia.",
  "place.close": "Close details",

  "map.aria": "Map showing the track of {name}. Start in black, finish in teal.",
  "map.elevationAria":
    "Elevation profile: how the ground rises and falls between {min} and {max} meters, from start to finish.",

  "err.file": "Upload a .gpx file exported from Wikiloc or Strava.",
  "err.sample": "We couldn't load the sample route. Try again in a moment.",
  "err.default": "We couldn't analyze the route.",
  "err.unexpected": "Unexpected error.",

  "srv.bad": "Invalid request.",
  "srv.noGpx": "The GPX file is missing.",
  "srv.noKey": "LUXOR_API_KEY is not configured on the server.",
  "srv.points": "The file doesn't have enough track points.",
  "srv.failed": "We couldn't process the route in the sandbox. Try again in a moment.",
};

export function copy(lang: Lang): Copy {
  return lang === "en" ? en : es;
}

export function isLang(value: unknown): value is Lang {
  return value === "es" || value === "en";
}

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match
  );
}
