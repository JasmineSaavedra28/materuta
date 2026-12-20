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
        title: "Análisis de archivos GPX",
        paragraphs: [
          "Al analizar una ruta, el archivo GPX se envía al servidor de MateRuta y se procesa en un sandbox Linux de Luxor. El archivo puede contener coordenadas y alturas precisas. No subas recorridos que revelen tu domicilio, rutinas u otros lugares sensibles.",
          "El contador de uso de Merry Shipmas recibe un identificador seudónimo del navegador, el identificador del proyecto y el canal web; si la URL incluye una etiqueta de prueba, también puede recibirla. El contador no recibe el contenido del GPX. Merry Shipmas y Luxor procesan las solicitudes según sus propias condiciones; esta página no promete sus plazos de conservación.",
        ],
      },
      {
        title: "Mapas, navegación y fichas de lugares",
        paragraphs: [
          "El mapa interactivo se dibuja con MapLibre y usa teselas vectoriales de OpenFreeMap, basadas en datos de OpenMapTiles y OpenStreetMap. El kit offline descarga por separado teselas raster de OpenStreetMap. Al abrir una ficha de lugar se consulta Wikimedia Commons y Wikipedia. Si elegís abrir la navegación, MateRuta abre Google Maps con un punto del recorrido. Esos servicios reciben las solicitudes necesarias para responder; sus propias políticas rigen el tratamiento de los datos técnicos de conexión.",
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
          "Esta página describe el funcionamiento actual de MateRuta y no reemplaza asesoramiento legal. Para consultas sobre privacidad o atribuciones, contactá a la autora a través de la comunidad Mardelplata.dev.ar.",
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
        title: "GPX file analysis",
        paragraphs: [
          "When you analyze a route, the GPX file is sent to MateRuta's server and processed in a Luxor Linux sandbox. It may contain precise coordinates and elevations. Do not upload routes that reveal your home, routines, or other sensitive places.",
          "The Merry Shipmas usage counter receives a pseudonymous browser identifier, the project identifier, and the web channel; if the URL includes a tester tag, it may receive that too. The counter does not receive GPX contents. Merry Shipmas and Luxor process requests under their own terms; this page does not promise their retention periods.",
        ],
      },
      {
        title: "Maps, navigation, and place details",
        paragraphs: [
          "The interactive map is rendered with MapLibre and uses OpenFreeMap vector tiles, based on OpenMapTiles and OpenStreetMap data. The offline kit separately downloads OpenStreetMap raster tiles. Opening a place detail queries Wikimedia Commons and Wikipedia. If you choose to open navigation, MateRuta opens Google Maps with a point from the route. Those services receive the requests needed to respond; their own policies govern technical connection data.",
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
          "This page describes MateRuta's current behavior and is not legal advice. For privacy or attribution questions, contact the author through the Mardelplata.dev.ar community.",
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