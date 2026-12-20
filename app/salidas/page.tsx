"use client";

import type { ReactNode } from "react";
import { AppFrame, ReloadLink } from "../AppChrome";
import PhotographySection from "../PhotographySection";
import { copy } from "../i18n";
import { useLang } from "../client-state";
import { PHOTOGRAPHY } from "../site-content";

function interpolate(template: string, parts: Record<string, ReactNode>): ReactNode[] {
  const out: ReactNode[] = [];
  const regex = /\{(\w+)\}/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = regex.exec(template)) !== null) {
    if (match.index > last) out.push(template.slice(last, match.index));
    const key = match[1];
    out.push(<span key={`p-${index++}`}>{key in parts ? parts[key] : match[0]}</span>);
    last = match.index + match[0].length;
  }
  if (last < template.length) out.push(template.slice(last));
  return out;
}

export default function SalidasPage() {
  const lang = useLang();
  const t = copy(lang);
  const { venture, ventureName, instagram } = PHOTOGRAPHY;
  const ventureLink = venture ? (
    <a href={venture} target="_blank" rel="noreferrer">
      {ventureName}
    </a>
  ) : (
    <b>{ventureName}</b>
  );

  return (
    <AppFrame>
      <main className="page">
        <header className="page-head">
          <h1 className="headline-small">{t["outings.title"]}</h1>
          <p className="page-intro">
            {interpolate(t["outings.intro"], { venture: ventureLink })}
          </p>
        </header>

        <PhotographySection lang={lang} />

        <section className="page-card card card-elevated outing-card" aria-labelledby="outing-group-title">
          <h2 className="title-medium" id="outing-group-title">
            {t["outings.groupTitle"]}
          </h2>
          <p>{interpolate(t["outings.groupText"], { venture: ventureLink })}</p>
          {venture || instagram ? (
            <div className="page-actions">
              {venture ? (
                <a className="btn btn-filled" href={venture} target="_blank" rel="noreferrer">
                  {t["outings.followVenture"]}
                </a>
              ) : null}
              {instagram ? (
                <a className="btn btn-tonal" href={instagram} target="_blank" rel="noreferrer">
                  {t["outings.followInstagram"]}
                </a>
              ) : null}
            </div>
          ) : null}
        </section>

        <div className="page-actions">
          <ReloadLink className="btn btn-tonal" href="/app">
            {t["outings.ctaRoute"]}
          </ReloadLink>
        </div>
      </main>
    </AppFrame>
  );
}
