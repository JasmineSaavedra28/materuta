"use client";

import { AppFrame, ReloadLink } from "../AppChrome";
import MatesCard from "../MatesCard";
import { copy } from "../i18n";
import { routeDisplayName, useLang, useStoredRoute } from "../client-state";

export default function PerfilPage() {
  const lang = useLang();
  const t = copy(lang);
  const { loaded, route } = useStoredRoute();

  const routeName = !loaded
    ? t["profile.loading"]
    : route
      ? routeDisplayName(route, lang)
      : t["profile.noRoute"];

  return (
    <AppFrame>
      <main className="page">
        <header className="page-head">
          <h1 className="headline-small">{t["profile.title"]}</h1>
          <p className="page-intro">{t["profile.intro"]}</p>
        </header>

        <section className="profile-mates" aria-labelledby="profile-mates-title">
          <p className="mates-kicker">{t["mates.kicker"]}</p>
          <h2 className="title-medium" id="profile-mates-title">
            {t["mates.title"]}
          </h2>
          <MatesCard />
          <p className="mates-note">{t["mates.note"]}</p>
        </section>

        <dl className="profile-facts">
          <div>
            <dt>{t["profile.route"]}</dt>
            <dd>{routeName}</dd>
          </div>
          <div>
            <dt>{t["profile.lang"]}</dt>
            <dd>{lang === "en" ? "English" : "Español"}</dd>
          </div>
          <div>
            <dt>{t["profile.install"]}</dt>
            <dd>{t["profile.installValue"]}</dd>
          </div>
        </dl>

        <div className="page-actions">
          <ReloadLink className="btn btn-filled" href="/mates">
            {t["profile.seeMates"]}
          </ReloadLink>
          <ReloadLink className="btn btn-tonal" href="/salidas">
            {t["profile.seeOutings"]}
          </ReloadLink>
          <ReloadLink className="btn btn-text" href="/archivos">
            {t["profile.files"]}
          </ReloadLink>
        </div>
      </main>
    </AppFrame>
  );
}
