"use client";

import { useState } from "react";
import { AppFrame, ReloadLink } from "../AppChrome";
import RouteMapLive from "../RouteMapLive";
import { copy, fill } from "../i18n";
import {
  accessText,
  clearStoredRoute,
  routeDisplayName,
  useLang,
  useStoredRoute,
  type NoticeKey,
} from "../client-state";
import {
  downloadGpxFile,
  downloadKitFile,
  markRoutePrint,
  openKitTab,
} from "../file-actions";

export default function ArchivosPage() {
  const lang = useLang();
  const t = copy(lang);
  const { loaded, route } = useStoredRoute();
  const [notice, setNotice] = useState<NoticeKey | null>(null);

  const routeName = route ? routeDisplayName(route, lang) : "";
  const accessLine = route ? accessText(t, route.mode, route.line) : "";

  return (
    <AppFrame>
      <main className="page">
        <header className="page-head">
          <h1 className="headline-small">{t["files.title"]}</h1>
          <p className="page-intro">{t["files.intro"]}</p>
        </header>

        {!loaded ? (
          <p className="loading">{t["files.loading"]}</p>
        ) : !route ? (
          <div className="empty-card">
            <p>{t["files.empty"]}</p>
            <div className="page-actions">
              <ReloadLink className="btn btn-tonal" href="/app">
                {t["files.choose"]}
              </ReloadLink>
            </div>
          </div>
        ) : (
          <article className="file-card card card-elevated">
            <div className="file-head">
              <h2 className="headline-small">{routeName}</h2>
              <p className="file-summary">
                {fill(t["files.summary"], {
                  km: route.stats.distanceKm.toFixed(1),
                  mode: accessLine,
                })}
              </p>
            </div>

            {route.track.length > 1 ? (
              <div className="file-map">
                <RouteMapLive
                  track={route.track}
                  name={routeName}
                  interactive={false}
                  controls={false}
                  lang={lang}
                />
              </div>
            ) : null}

            <div className="stats file-stats">
              <div className="card card-filled stat">
                <span className="label-medium">{t["stat.distance"]}</span>
                <span className="stat-value">
                  {route.stats.distanceKm.toFixed(1)} <small>km</small>
                </span>
              </div>
              <div className="card card-filled stat">
                <span className="label-medium">{t["stat.gain"]}</span>
                {route.stats.elevationGainM !== null ? (
                  <span className="stat-value">
                    {Math.round(route.stats.elevationGainM)} <small>m</small>
                  </span>
                ) : (
                  <span className="stat-value stat-missing">{t["elevation.unavailable"]}</span>
                )}
              </div>
              <div className="card card-filled stat">
                <span className="label-medium">{t["stat.time"]}</span>
                <span className="stat-value">{route.stats.walkingTime}</span>
              </div>
              <div className="card card-filled stat stat-co2">
                <span className="label-medium">{t["stat.co2"]}</span>
                <span className="stat-value">
                  {route.stats.co2AvoidedKg.toFixed(2)} <small>kg</small>
                </span>
              </div>
            </div>

            <div className="file-actions">
              <button
                type="button"
                className="btn btn-filled"
                onClick={() => setNotice(downloadKitFile(route))}
              >
                {t["action.kit"]}
              </button>
              <button
                type="button"
                className="btn btn-tonal"
                onClick={() => {
                  downloadGpxFile(route);
                  setNotice("gpx");
                }}
              >
                {t["action.gpx"]}
              </button>
              <ReloadLink className="btn btn-text" href="/app" onClick={markRoutePrint}>
                {t["action.pdf"]}
              </ReloadLink>
              <button
                type="button"
                className="btn btn-text"
                onClick={() => setNotice(openKitTab(route))}
              >
                {t["action.viewKit"]}
              </button>
              <a className="btn btn-text" href={route.mapUrl} target="_blank" rel="noreferrer">
                {t["action.mapsOpen"]}
              </a>
            </div>

            {notice ? (
              <p className="snackbar" role="status">
                {t[`notice.${notice}`]}
                {notice === "kitMaps" && (
                  <>
                    {" "}
                    <a href={route.mapUrl} target="_blank" rel="noreferrer">
                      {t["action.mapsOpen"]}
                    </a>
                  </>
                )}
              </p>
            ) : null}

            <p className="file-note">
              {t["files.saved"]} {t["files.kitNote"]}
            </p>

            <div>
              <button
                type="button"
                className="btn btn-text file-delete"
                onClick={() => {
                  clearStoredRoute();
                  setNotice(null);
                }}
              >
                {t["files.delete"]}
              </button>
            </div>
          </article>
        )}
      </main>
    </AppFrame>
  );
}
