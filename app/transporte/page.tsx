"use client";

import { AppFrame, ReloadLink } from "../AppChrome";
import { copy } from "../i18n";
import { useLang, SAMPLES } from "../client-state";
import { TRANSIT_CORRIDORS, TRANSIT_LINES } from "../site-content";

export default function TransportePage() {
  const lang = useLang();
  const t = copy(lang);

  return (
    <AppFrame>
      <main className="page">
        <section className="mates-block" aria-labelledby="transport-title">
          <h1 className="headline-small" id="transport-title">
            {t["transport.title"]}
          </h1>
          <p className="mates-intro">{t["transport.intro"]}</p>

          <div className="transit-guide">
            <h2 className="label-large">{t["transport.linesTitle"]}</h2>
            <p>{t["transport.linesNote"]}</p>
            <ul>
              {TRANSIT_LINES.map((line) => {
                const hasSample = SAMPLES.some((sample) => sample.line === line.number);
                return (
                  <li key={line.number}>
                    <span>
                      <strong>{line.number}</strong> · {line.company}
                    </span>
                    <span>{hasSample ? t["transport.sampleAvailable"] : t["transport.sampleSoon"]}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="transit-guide">
            <h2 className="label-large">{t["transport.corridorsTitle"]}</h2>
            <p>{t["transport.corridorsNote"]}</p>
            <ul>
              {TRANSIT_CORRIDORS.map((corridor) => (
                <li key={corridor.nameEs}>
                  <span>{lang === "en" ? corridor.nameEn : corridor.nameEs}</span>
                  <strong>{corridor.lines}</strong>
                </li>
              ))}
            </ul>
          </div>

          <div className="transit-guide">
            <h2 className="label-large">{t["transport.sourcesTitle"]}</h2>
            <div className="transit-guide-links">
              <a href="https://datos.mardelplata.gob.ar/" target="_blank" rel="noreferrer">
                {t["transport.municipalCsv"]}
              </a>
              <a href="https://appsvr.mardelplata.gob.ar/cuando/index.html" target="_blank" rel="noreferrer">
                {t["transport.whenArrives"]}
              </a>
              <a href="https://bondimdp.com.ar/acerca" target="_blank" rel="noreferrer">
                {t["transport.bondi"]}
              </a>
              <a href="https://es.wikipedia.org/wiki/Anexo:Transporte_urbano_de_Mar_del_Plata" target="_blank" rel="noreferrer">
                {t["transport.wikipedia"]}
              </a>
            </div>
          </div>
        </section>

        <div className="page-actions">
          <ReloadLink className="btn btn-filled" href="/app">
            {t["transport.back"]}
          </ReloadLink>
        </div>
      </main>
    </AppFrame>
  );
}