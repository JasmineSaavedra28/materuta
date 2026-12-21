"use client";

import { AppFrame } from "../AppChrome";
import { useLang } from "../client-state";
import type { Lang } from "../i18n";

type LegalSection = {
  title: string;
  paragraphs?: string[];
  items?: { label: string; href: string }[];
};

const LEGAL_COPY: Record<Lang, { title: string; intro: string; updated: string; sections: LegalSection[] }> = {
  es: {
    title: "Privacidad y aspectos legales",
    intro: "Quién crea MateRuta, qué datos usa y qué tener en cuenta al analizar o compartir un recorrido.",
    updated: "Actualizado el 20 de diciembre de 2026",
    sections: [
      {
        title: "Responsable y alcance",
        paragraphs: [
          "MateRuta es un proyecto independiente creado por Jazmín Saavedra Piñeiro, parte de la comunidad Mardelplata.dev.ar y estudiante de Análisis de Sistemas en el ISFT 151.",
          "MateRuta no está afiliada, patrocinada ni respaldada por Wikiloc. Acepta archivos GPX estándar y enlaza a servicios externos cuando elegís usarlos.",
        ],
      },
      {
        title: "Datos guardados en tu dispositivo",
        paragraphs: [
          "No hace falta crear una cuenta. El idioma, la preferencia del menú, los puntos Mates y el último recorrido se guardan en el almacenamiento local de este navegador. El recorrido guardado incluye el GPX que subiste y sus resultados; podés borrarlo desde Archivos. También podés borrar los datos del sitio en la configuración del navegador.",
          "MateRuta usa almacenamiento local y de sesión para estas funciones. No afirmamos que los servicios externos que carga el sitio carezcan de cookies o de sus propios registros técnicos.",
        ],
      },
      {
        title: "Cookies y tecnologías similares",
        paragraphs: [
          "MateRuta no muestra publicidad ni usa cookies propias con fines publicitarios. Usa almacenamiento local y de sesión para recordar preferencias, el progreso de Mates y el último recorrido. El contador de visitas de Merry Shipmas guarda un identificador seudónimo en el navegador y registra visitas para las métricas del proyecto.",
          "Los servicios externos que se cargan o abren desde MateRuta pueden tratar datos técnicos de conexión y aplicar sus propias tecnologías según sus políticas. Podés bloquear o borrar cookies y almacenamiento desde tu navegador; algunas funciones locales pueden dejar de conservar preferencias o recorridos.",
        ],
      },
      {
        title: "Análisis de archivos GPX",
        paragraphs: [
          "Al analizar una ruta, el archivo GPX se envía al servidor de MateRuta y se procesa en un sandbox Linux de Luxor. El archivo puede contener coordenadas y alturas precisas. No subas recorridos que revelen tu domicilio, rutinas u otros lugares sensibles.",
          "El contador de uso de Merry Shipmas recibe un identificador seudónimo del navegador, el identificador del proyecto y el canal web; si la URL incluye una etiqueta de prueba, también puede recibirla. El contador no recibe el contenido del GPX. Merry Shipmas y Luxor procesan las solicitudes según sus propias condiciones; esta página no promete sus plazos de conservación.",
        ],
      },
      {
        title: "Mapas, navegación y fichas de lugares",
        paragraphs: [
          "El mapa interactivo se dibuja con MapLibre y usa teselas vectoriales de OpenFreeMap, basadas en datos de OpenMapTiles y OpenStreetMap. El kit offline descarga por separado teselas raster de OpenStreetMap. Al abrir una ficha de lugar se consulta Wikimedia Commons y Wikipedia. Si un GPX queda fuera de las zonas con ficha local, MateRuta envía a Wikipedia el centro aproximado de la ruta para buscar un artículo cercano. Si elegís abrir la navegación, MateRuta abre Google Maps con un punto del recorrido. Esos servicios reciben las solicitudes necesarias para responder; sus propias políticas rigen el tratamiento de los datos técnicos de conexión.",
          "OpenFreeMap usa Cloudflare como CDN. La atribución y licencia de los datos cartográficos de OpenStreetMap se describen en sus sitios oficiales.",
        ],
        items: [
          { label: "Privacidad de OpenFreeMap", href: "https://openfreemap.org/privacy/" },
          { label: "Términos de OpenFreeMap", href: "https://openfreemap.org/tos/" },
          { label: "Derechos de autor y licencia de OpenStreetMap", href: "https://www.openstreetmap.org/copyright" },
          { label: "Política de privacidad de Wikimedia", href: "https://foundation.wikimedia.org/wiki/Policy:Privacy_policy" },
          { label: "Política de privacidad de Google", href: "https://policies.google.com/privacy" },
        ],
      },
      {
        title: "Fotos y atribuciones",
        paragraphs: [
          "Las fotos de las salidas publicadas en MateRuta son de Jazmín Saavedra Piñeiro. Las imágenes que aparecen en fichas de lugares pueden venir de Wikimedia Commons; allí se muestran la autoría y la licencia disponibles para cada imagen.",
        ],
      },
      {
        title: "Uso y seguridad de las rutas",
        paragraphs: [
          "La distancia, el desnivel, el tiempo y el CO₂ son estimaciones, no una navegación oficial ni una garantía de que un camino esté abierto o sea seguro. Verificá el acceso, el clima, las condiciones del terreno y las indicaciones locales antes de salir. La información de mapas y lugares puede cambiar o contener errores.",
          "Esta página describe el funcionamiento actual de MateRuta y no reemplaza asesoramiento legal.",
        ],
      },
      {
        title: "Tus derechos",
        paragraphs: [
          "De acuerdo con la Ley N.º 25.326 de Protección de los Datos Personales de Argentina, podés solicitar acceso, rectificación, actualización o supresión de los datos personales que correspondan. Como MateRuta no tiene cuentas y guarda el recorrido en tu navegador, podés borrar esos datos desde Archivos o desde la configuración del navegador. Para consultas sobre datos tratados por el proyecto, contactá a la autora mediante la comunidad Mardelplata.dev.ar.",
          "La Agencia de Acceso a la Información Pública (AAIP) es el órgano de control y recibe denuncias por incumplimientos de la normativa de datos personales.",
        ],
        items: [
          { label: "Derechos sobre datos personales — AAIP", href: "https://www.argentina.gob.ar/aaip/datospersonales/derechos" },
          { label: "Denuncias ante la AAIP", href: "https://www.argentina.gob.ar/denunciar-incumplimientos-de-la-ley-de-proteccion-de-datos-personales" },
          { label: "Comunidad Mardelplata.dev.ar", href: "https://mardelplata.dev.ar/" },
        ],
      },
      {
        title: "Cambios en esta política",
        paragraphs: [
          "Podemos actualizar esta política si cambia MateRuta o los servicios que utiliza. La versión vigente y su fecha de actualización se publican en esta página.",
        ],
      },
    ],
  },
  en: {
    title: "Privacy and legal information",
    intro: "Who makes MateRuta, what data it uses, and what to know when analyzing or sharing a route.",
    updated: "Updated December 20, 2026",
    sections: [
      {
        title: "Project owner and scope",
        paragraphs: [
          "MateRuta is an independent project created by Jazmín Saavedra Piñeiro, a member of the Mardelplata.dev.ar community and a Systems Analysis student at ISFT 151.",
          "MateRuta is not affiliated with, sponsored by, or endorsed by Wikiloc. It accepts standard GPX files and links to external services when you choose to use them.",
        ],
      },
      {
        title: "Data stored on your device",
        paragraphs: [
          "No account is required. Your language, menu preference, Mates points, and latest route are stored in this browser's local storage. The saved route includes the GPX you uploaded and its results; you can delete it from Files. You can also clear this site's data in your browser settings.",
          "MateRuta uses local and session storage for these features. We do not claim that external services loaded by the site have no cookies or their own technical logs.",
        ],
      },
      {
        title: "Cookies and similar technologies",
        paragraphs: [
          "MateRuta does not show ads or use first-party cookies for advertising. It uses local and session storage to remember preferences, Mates progress, and the latest route. The Merry Shipmas visit counter stores a pseudonymous identifier in the browser and records visits for project metrics.",
          "External services loaded or opened from MateRuta may process technical connection data and use their own technologies under their policies. You can block or clear cookies and storage in your browser; some local features may stop remembering preferences or routes.",
        ],
      },
      {
        title: "GPX file analysis",
        paragraphs: [
          "When you analyze a route, the GPX file is sent to MateRuta's server and processed in a Luxor Linux sandbox. It may contain precise coordinates and elevations. Do not upload routes that reveal your home, routines, or other sensitive places.",
          "The Merry Shipmas usage counter receives a pseudonymous browser identifier, the project identifier, and the web channel; if the URL includes a tester tag, it may receive that too. The counter does not receive GPX contents. Merry Shipmas and Luxor process requests under their own terms; this page does not promise their retention periods.",
        ],
      },
      {
        title: "Maps, navigation, and place details",
        paragraphs: [
          "The interactive map is rendered with MapLibre and uses OpenFreeMap vector tiles, based on OpenMapTiles and OpenStreetMap data. The offline kit separately downloads OpenStreetMap raster tiles. Opening a place detail queries Wikimedia Commons and Wikipedia. If a GPX is outside the areas with a local guide, MateRuta sends Wikipedia the route's approximate center to search for a nearby article. If you choose to open navigation, MateRuta opens Google Maps with a point from the route. Those services receive the requests needed to respond; their own policies govern technical connection data.",
          "OpenFreeMap uses Cloudflare as a CDN. Official sites describe OpenFreeMap's terms and privacy practices, and OpenStreetMap's attribution and data license.",
        ],
        items: [
          { label: "OpenFreeMap privacy policy", href: "https://openfreemap.org/privacy/" },
          { label: "OpenFreeMap terms of service", href: "https://openfreemap.org/tos/" },
          { label: "OpenStreetMap copyright and license", href: "https://www.openstreetmap.org/copyright" },
          { label: "Wikimedia privacy policy", href: "https://foundation.wikimedia.org/wiki/Policy:Privacy_policy" },
          { label: "Google privacy policy", href: "https://policies.google.com/privacy" },
        ],
      },
      {
        title: "Photography and attribution",
        paragraphs: [
          "Photos of outings published on MateRuta were taken by Jazmín Saavedra Piñeiro. Images shown in place details may come from Wikimedia Commons; available authorship and license information is shown for each image.",
        ],
      },
      {
        title: "Use and route safety",
        paragraphs: [
          "Distance, elevation, time, and CO₂ are estimates, not official navigation or a guarantee that a path is open or safe. Check access, weather, terrain, and local guidance before leaving. Map and place information may change or contain errors.",
          "This page describes MateRuta's current behavior and is not legal advice.",
        ],
      },
      {
        title: "Your rights",
        paragraphs: [
          "Under Argentina's Personal Data Protection Law No. 25,326, you may request access to, rectification, updating, or deletion of applicable personal data. MateRuta has no accounts and stores your route in your browser; you can delete it from Files or your browser settings. For questions about data handled by the project, contact the author through the Mardelplata.dev.ar community.",
          "The Agency for Access to Public Information (AAIP) is the data-protection authority and accepts complaints about violations of personal-data rules.",
        ],
        items: [
          { label: "Personal data rights — AAIP", href: "https://www.argentina.gob.ar/aaip/datospersonales/derechos" },
          { label: "File a complaint with AAIP", href: "https://www.argentina.gob.ar/denunciar-incumplimientos-de-la-ley-de-proteccion-de-datos-personales" },
          { label: "Mardelplata.dev.ar community", href: "https://mardelplata.dev.ar/" },
        ],
      },
      {
        title: "Changes to this policy",
        paragraphs: [
          "We may update this policy when MateRuta or its services change. The current version and its update date are published on this page.",
        ],
      },
    ],
  },
};

export default function LegalPage() {
  const lang = useLang();
  const content = LEGAL_COPY[lang];

  return (
    <AppFrame>
      <main className="page legal-page">
        <header className="page-head">
          <h1 className="headline-small">{content.title}</h1>
          <p className="page-intro">{content.intro}</p>
          <p className="legal-updated">{content.updated}</p>
        </header>

        <article className="legal-document">
          {content.sections.map((section) => (
            <section className="legal-section" key={section.title}>
              <h2 className="title-medium">{section.title}</h2>
              {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {section.items ? (
                <ul>
                  {section.items.map((item) => (
                    <li key={item.href}>
                      <a href={item.href} target="_blank" rel="noreferrer">
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </article>
      </main>
    </AppFrame>
  );
}