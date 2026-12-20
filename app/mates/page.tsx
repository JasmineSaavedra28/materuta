"use client";

import { AppFrame, ReloadLink } from "../AppChrome";
import MatesCard from "../MatesCard";
import { copy, fill } from "../i18n";
import { REWARD_AT, useLang } from "../client-state";
import { PHOTOGRAPHY } from "../site-content";

export default function MatesPage() {
  const lang = useLang();
  const t = copy(lang);

  return (
    <AppFrame>
      <main className="page">
        <section className="mates-block mates-page" aria-labelledby="mates-title">
          <div className="mates-head">
            <p className="mates-kicker">{t["mates.kicker"]}</p>
            <h1 className="headline-small" id="mates-title">
              {t["mates.title"]}
            </h1>
            <p className="mates-intro">{fill(t["mates.intro"], { n: REWARD_AT })}</p>
          </div>

          <MatesCard />

          <h2 className="label-large mates-how">{t["mates.how"]}</h2>
          <div className="mates-steps">
            <div>
              <span>+10</span>
              <p>{t["mates.step1"]}</p>
            </div>
            <div>
              <span>+10</span>
              <p>{t["mates.step2"]}</p>
            </div>
            <div>
              <span>{REWARD_AT}</span>
              <p>{t["mates.step3"]}</p>
            </div>
          </div>

          <p className="mates-note">
            {t["mates.note"]}
            {PHOTOGRAPHY.venture ? (
              <>
                {" "}
                <a href={PHOTOGRAPHY.venture} target="_blank" rel="noreferrer">
                  {t["mates.link"]}
                </a>
                .
              </>
            ) : null}
          </p>
        </section>

        <div className="page-actions">
          <ReloadLink className="btn btn-filled" href="/app">
            {t["mates.ctaRoute"]}
          </ReloadLink>
          <ReloadLink className="btn btn-tonal" href="/salidas">
            {t["mates.ctaOutings"]}
          </ReloadLink>
        </div>
      </main>
    </AppFrame>
  );
}
