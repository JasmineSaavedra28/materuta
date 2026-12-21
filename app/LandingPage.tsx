"use client";

import Image from "next/image";
import { useState } from "react";
import RouteMapLive from "./RouteMapLive";
import { ReloadLink, ThemeToggle } from "./AppChrome";
import { TRANSIT_CORRIDORS, TRANSIT_LINES } from "./site-content";
import { SAMPLES, useLang, writeLang } from "./client-state";
import { copy } from "./i18n";

export default function LandingPage() {
  const lang = useLang();
  const t = copy(lang);
  const c = lang === "en" ? {
    try: "Try MateRuta",
    openApp: "Open the app",
    kicker: "A better way to plan a walk",
    intro: "Find a trail, understand the terrain and plan how to get there. Real routes around Mar del Plata, ready to explore without an account.",
    explore: "Explore the routes",
    sample: "Explore a real route",
    routeLabel: "Choose a route to preview",
    placesKicker: "Outside the city",
    placesTitle: "A few good reasons to take the long way.",
    placesIntro: "From the lagoon to the coast, see the route before you set off: distance, elevation and walking time in one place.",
    routesKicker: "Start with a local route",
    routesTitle: "For Mar del Plata locals and the coast.",
    routesIntro: "Three sample trails to get started. Bring your own GPX to explore somewhere else.",
    mapKicker: "Know before you go",
    mapTitle: "The map is only the beginning.",
    mapText: "Check the elevation profile and walking time, compare how you arrive, then save a compact offline kit with the map and route details.",
    transportKicker: "Getting there",
    transportTitle: "Routes beyond the trail.",
    transportText: "Browse local bus lines and reference corridors. Check current service with the operator before travelling; this is not live arrival data.",
    howKicker: "The useful bits, together",
    howTitle: "Plan it. Take it with you. Go.",
    steps: ["Pick a route or upload your GPX.", "See distance, elevation and access options.", "Download the offline kit before leaving."],
    more: "Explore the app",
    faqKicker: "Good to know",
    close: "Find your next walk",
    closeText: "Choose a sample trail or bring your own route.",
    transitLines: "listed bus lines",
    links: ["Mates rewards", "Group outings", "Saved routes", "Your profile"],
    linksText: ["A small test program that tracks your walks locally.", "Photos and information about guided walks.", "Your latest route and offline downloads, saved on this device.", "Language and local progress, without an account."],
    view: "Open section",
  } : {
    try: "Probar MateRuta",
    openApp: "Abrir la app",
    kicker: "Una forma simple de planear una caminata",
    intro: "Encontrá un recorrido, entendé el terreno y planeá cómo llegar. Rutas reales cerca de Mar del Plata, listas para explorar sin crear una cuenta.",
    explore: "Explorar recorridos",
    sample: "Explorá una ruta real",
    routeLabel: "Elegí una ruta para ver",
    placesKicker: "A un paso de la ciudad",
    placesTitle: "Algunas buenas razones para tomar el camino largo.",
    placesIntro: "De la laguna a la costa, mirá el recorrido antes de salir: distancia, desnivel y tiempo a pie en un mismo lugar.",
    routesKicker: "Empezá por acá",
    routesTitle: "Para marplatenses y la costa.",
    routesIntro: "Tres recorridos de muestra para empezar. También podés cargar tu propio GPX.",
    mapKicker: "Antes de salir",
    mapTitle: "El mapa es solo el comienzo.",
    mapText: "Consultá el perfil de elevación y el tiempo a pie, compará cómo llegar y guardá un kit offline con el mapa y los datos de la ruta.",
    transportKicker: "Cómo llegar",
    transportTitle: "El viaje también es parte del recorrido.",
    transportText: "Consultá líneas de colectivo y corredores de referencia. Confirmá el servicio con la empresa antes de viajar: no son arribos en vivo.",
    howKicker: "Todo lo útil, junto",
    howTitle: "Planificá. Guardalo. Salí.",
    steps: ["Elegí un recorrido o subí tu GPX.", "Mirá distancia, desnivel y opciones para llegar.", "Descargá el kit offline antes de salir."],
    more: "Conocé la app",
    faqKicker: "Para tener en cuenta",
    close: "Elegí tu próxima caminata",
    closeText: "Probá un recorrido de muestra o cargá el tuyo.",
    transitLines: "líneas de colectivo de referencia",
    links: ["Mates", "Salidas en grupo", "Tus archivos", "Tu perfil"],
    linksText: ["Un programa de prueba que cuenta tus caminatas en este navegador.", "Fotos e información de caminatas guiadas.", "Tu último recorrido y descargas offline en este dispositivo.", "Idioma y progreso local, sin cuenta."],
    view: "Ver sección",
  };
  const [sampleSlug, setSampleSlug] = useState(SAMPLES[0].slug);
  const sample = SAMPLES.find((item) => item.slug === sampleSlug) ?? SAMPLES[0];
  const otherSamples = SAMPLES.filter((item) => item.slug !== sample.slug);
  const sampleName = lang === "en" && sample.titleEn ? sample.titleEn : sample.title;

  return (
    <div className="landing-shell">
      <header className="landing-nav">
        <ReloadLink className="landing-brand" href="/"><span aria-hidden="true">🧉</span> MateRuta</ReloadLink>
        <nav className="landing-nav-actions" aria-label={lang === "en" ? "Main navigation" : "Navegación principal"}>
          <a href="#rutas">{c.explore}</a>
          <div className="landing-language" role="group" aria-label={t["lang.label"]}>
            <button type="button" aria-pressed={lang === "es"} onClick={() => writeLang("es")}>ES</button>
            <button type="button" aria-pressed={lang === "en"} onClick={() => writeLang("en")}>EN</button>
          </div>
          <ThemeToggle />
          <ReloadLink className="landing-nav-link" href="/app">{c.openApp}</ReloadLink>
        </nav>
      </header>

      <main className="landing-main">
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="landing-copy">
            <p className="landing-kicker">{c.kicker}</p>
            <h1 id="landing-title">{t["hero.line1"]}<br /><em>{t["hero.line2"]}</em></h1>
            <p>{c.intro}</p>
            <ReloadLink className="landing-primary-link" href="/app">{c.try}<span aria-hidden="true">↗</span></ReloadLink>
            <p className="landing-no-account">{t["hero.featureNoAccount"]} · {t["hero.featureOffline"]}</p>
          </div>
          <figure className="landing-hero-photo">
            <Image src="/fotos/mar-chiquita-camino.jpg" alt={lang === "en" ? "Walking trail at Mar Chiquita" : "Camino de caminata en Mar Chiquita"} fill priority sizes="(max-width: 760px) 100vw, 48vw" />
            <figcaption>Mar Chiquita <span>Buenos Aires, Argentina</span></figcaption>
          </figure>
        </section>

        <section className="landing-intro-band" aria-label={c.placesKicker}>
          <p className="landing-kicker">{c.placesKicker}</p>
          <h2>{c.placesTitle}</h2>
          <p>{c.placesIntro}</p>
        </section>

        <section className="landing-routes-section" id="rutas" aria-labelledby="landing-routes-title">
          <div className="landing-section-heading">
            <p className="landing-kicker">{c.routesKicker}</p>
            <h2 id="landing-routes-title">{c.routesTitle}</h2>
            <p>{c.routesIntro}</p>
          </div>
          <ol className="landing-route-list">
            {SAMPLES.map((item, index) => (
              <li key={item.slug}>
                <span className="landing-route-number">0{index + 1}</span>
                <div><strong>{lang === "en" && item.titleEn ? item.titleEn : item.title}</strong><span>{lang === "en" && item.placeEn ? item.placeEn : item.place}</span></div>
                <span className="landing-route-length">{item.km.toFixed(1)} km</span>
              </li>
            ))}
          </ol>
          <div className="landing-sample-map">
            <div className="landing-map-heading">
              <div><p className="landing-kicker">{c.sample}</p><h3>{sampleName}</h3><p>{lang === "en" && sample.placeEn ? sample.placeEn : sample.place}</p></div>
              <label>{c.routeLabel}
                <select value={sample.slug} onChange={(event) => setSampleSlug(event.target.value)}>
                  {SAMPLES.map((item) => <option value={item.slug} key={item.slug}>{lang === "en" && item.titleEn ? item.titleEn : item.title}</option>)}
                </select>
              </label>
            </div>
            <div className="landing-map"><RouteMapLive track={sample.track} name={sampleName} interactive controls lang={lang} waterPoints={sample.waterReferences?.map((point) => ({ ...point, simulated: true }))} /></div>
            <dl className="landing-map-stats">
              <div><dt>{t["specimen.distance"]}</dt><dd>{sample.km.toFixed(1)} km</dd></div>
              <div><dt>{t["specimen.gain"]}</dt><dd>{sample.gain === null ? t["elevation.unavailable"] : `${sample.gain} m`}</dd></div>
              <div><dt>{t["specimen.onfoot"]}</dt><dd>{sample.minutes}</dd></div>
            </dl>
            {sample.gain !== null ? <p className="landing-route-note">{t["elevation.sampleNote"]}</p> : null}
          </div>
          {otherSamples.length > 0 && <p className="landing-route-note">{lang === "en" ? "Sample routes include" : "También podés explorar"} {otherSamples.map((item) => lang === "en" && item.titleEn ? item.titleEn : item.title).join(" · ")}.</p>}
        </section>

        <section className="landing-map-story" aria-labelledby="landing-map-title">
          <div className="landing-map-story-image"><Image src="/fotos/mar-chiquita-medanos.jpg" alt={lang === "en" ? "Sand dunes on the coast" : "Médanos de la costa"} fill sizes="(max-width: 760px) 100vw, 42vw" /></div>
          <div><p className="landing-kicker">{c.mapKicker}</p><h2 id="landing-map-title">{c.mapTitle}</h2><p>{c.mapText}</p><ReloadLink className="landing-inline-link" href="/app">{c.more} <span aria-hidden="true">↗</span></ReloadLink></div>
        </section>

        <section className="landing-transport-section" aria-labelledby="landing-transport-title">
          <div className="landing-transport-copy"><p className="landing-kicker">{c.transportKicker}</p><h2 id="landing-transport-title">{c.transportTitle}</h2><p>{c.transportText}</p><ReloadLink className="landing-inline-link" href="/transporte">{t["zoneFinder.moreTransit"]} <span aria-hidden="true">↗</span></ReloadLink></div>
          <div className="landing-transport-summary"><p className="landing-transport-count"><strong>{TRANSIT_LINES.length}</strong><span>{c.transitLines}</span></p><ul>{TRANSIT_CORRIDORS.map((corridor) => <li key={corridor.nameEs}><strong>{lang === "en" ? corridor.nameEn : corridor.nameEs}</strong><span>{corridor.lines}</span></li>)}</ul><div className="landing-source-links"><a href="https://appsvr.mardelplata.gob.ar/cuando/index.html" target="_blank" rel="noreferrer">{t["transport.whenArrives"]} ↗</a><a href="https://bondimdp.com.ar/acerca" target="_blank" rel="noreferrer">{t["transport.bondi"]} ↗</a></div></div>
        </section>

        <section className="landing-how-section" aria-labelledby="landing-how-title">
          <div className="landing-section-heading"><p className="landing-kicker">{c.howKicker}</p><h2 id="landing-how-title">{c.howTitle}</h2></div>
          <ol className="landing-how-list">{c.steps.map((step, index) => <li key={step}><span>0{index + 1}</span><p>{step}</p></li>)}</ol>
        </section>

        <section className="landing-app-sections" aria-label={c.more}>
          {(["/mates", "/salidas", "/archivos", "/perfil"] as const).map((href, index) => <article key={href}><span>0{index + 1}</span><h3>{c.links[index]}</h3><p>{c.linksText[index]}</p><ReloadLink href={href}>{c.view} <span aria-hidden="true">↗</span></ReloadLink></article>)}
        </section>

        <section className="landing-faq-section" aria-labelledby="landing-faq-title"><div className="landing-section-heading"><p className="landing-kicker">{c.faqKicker}</p><h2 id="landing-faq-title">{t["faq.title"]}</h2></div><div className="faq-list">{([1, 2, 3, 4, 5] as const).map((number) => <details key={number} className="faq-item"><summary>{t[`faq.q${number}`]}</summary><p>{t[`faq.a${number}`]}</p></details>)}</div></section>

        <section className="landing-close"><p className="landing-kicker">MateRuta</p><h2>{c.close}</h2><p>{c.closeText}</p><ReloadLink className="landing-primary-link" href="/app">{c.try}<span aria-hidden="true">↗</span></ReloadLink></section>
        <footer className="landing-footer">
          <div className="landing-foot-row">
            <span><strong>MateRuta</strong> · {t["foot.version"]}</span>
            <span>{t["foot.sandbox"]}</span>
          </div>
          <div className="landing-foot-row landing-foot-meta">
            <span>{t["foot.author"]}</span>
            <ReloadLink href="/legal">{t["foot.legal"]}</ReloadLink>
          </div>
        </footer>
      </main>
    </div>
  );
}
