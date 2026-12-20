/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";
import { copy, fill, type Lang } from "./i18n";
import type { Zone, ZoneAttraction } from "./zone-lib";

type Photo = {
  thumb: string;
  page: string;
  title: string;
  author: string;
  license: string;
};

type Wiki = {
  title: string;
  extract: string;
  url: string;
  thumb: string | null;
};

function plain(value: string | undefined): string {
  return (value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function shorten(text: string, limit = 360): string {
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit);
  return `${cut.replace(/\s+\S*$/, "")}…`;
}

export default function PlaceSheet({
  place,
  zone,
  lang,
  onClose,
}: {
  place: ZoneAttraction;
  zone: Zone;
  lang: Lang;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [wiki, setWiki] = useState<Wiki | null>(null);
  const t = copy(lang);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const commons = new URL("https://commons.wikimedia.org/w/api.php");
    commons.search = new URLSearchParams({
      action: "query",
      format: "json",
      origin: "*",
      generator: "geosearch",
      ggscoord: `${place.lat}|${place.lon}`,
      ggsradius: "300",
      ggslimit: "8",
      ggsnamespace: "6",
      prop: "imageinfo",
      iiprop: "url|extmetadata|mime",
      iiurlwidth: "720",
    }).toString();

    fetch(commons.toString(), { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("commons"))))
      .then((json: { query?: { pages?: Record<string, unknown> } }) => {
        const pages = Object.values(json.query?.pages ?? {}) as {
          title?: string;
          imageinfo?: {
            thumburl?: string;
            descriptionurl?: string;
            mime?: string;
            extmetadata?: {
              Artist?: { value?: string };
              LicenseShortName?: { value?: string };
            };
          }[];
        }[];

        const list: Photo[] = [];
        for (const page of pages) {
          const info = page.imageinfo?.[0];
          if (!info?.thumburl || !info.descriptionurl) continue;
          if (info.mime && !info.mime.startsWith("image/")) continue;
          if (info.mime?.includes("svg")) continue;
          list.push({
            thumb: info.thumburl,
            page: info.descriptionurl,
            title: page.title ?? "",
            author: plain(info.extmetadata?.Artist?.value) || "Wikimedia Commons",
            license: info.extmetadata?.LicenseShortName?.value ?? "Wikimedia Commons",
          });
        }

        // Las fotos cuyo archivo nombra el lugar o la zona van primero.
        const norm = (text: string) =>
          plain(text)
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();
        const words = [...norm(place.name).split(/\s+/), ...norm(zone.name).split(/\s+/)].filter(
          (word) => word.length > 3
        );
        const score = (photo: Photo) => {
          const title = norm(photo.title);
          return words.filter((word) => title.includes(word)).length;
        };
        const relevant = list.filter((photo) => score(photo) > 0);
        const chosen = (relevant.length ? relevant.sort((a, b) => score(b) - score(a)) : list).slice(0, 3);

        setPhotos(chosen);
      })
      .catch(() => setPhotos([]));

    const host = lang === "en" ? "en.wikipedia.org" : "es.wikipedia.org";
    const title = zone.wiki.replaceAll(" ", "_");
    fetch(`https://${host}/api/rest_v1/page/summary/${encodeURIComponent(title)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("wiki"))))
      .then(
        (json: {
          title?: string;
          extract?: string;
          thumbnail?: { source?: string };
          content_urls?: { desktop?: { page?: string } };
        }) => {
          if (!json.extract) return;
          setWiki({
            title: json.title ?? zone.wiki,
            extract: json.extract,
            url:
              json.content_urls?.desktop?.page ??
              `https://${host}/wiki/${encodeURIComponent(title)}`,
            thumb: json.thumbnail?.source ?? null,
          });
        }
      )
      .catch(() => setWiki(null));

    return () => controller.abort();
  }, [place.lat, place.lon, place.name, zone.wiki, zone.name, lang]);

  const hero = photos?.[0] ?? null;
  const strip = photos?.slice(1) ?? [];
  const wikiPhoto = !hero && wiki?.thumb ? wiki.thumb : null;
  const walking = `https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${place.lat},${place.lon}`;
  const osm = `https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lon}#map=17/${place.lat}/${place.lon}`;

  const close = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    else onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="place-sheet"
      aria-labelledby="place-title"
      onClose={() => onClose()}
      onClick={(event) => {
        if (event.target === dialogRef.current) close();
      }}
    >
      <div className="place-scroll">
        {hero || wikiPhoto ? (
          <div className="place-photo">
            <img
              src={hero ? hero.thumb : (wikiPhoto as string)}
              alt={fill(t["place.photoAlt"], { name: place.name })}
              decoding="async"
            />
            {hero ? (
              <a className="place-credit" href={hero.page} target="_blank" rel="noreferrer">
                {fill(t["place.photoCredit"], { author: hero.author, license: hero.license })}
              </a>
            ) : (
              <a className="place-credit" href={wiki?.url ?? "#"} target="_blank" rel="noreferrer">
                {t["place.wikiPhoto"]}
              </a>
            )}
          </div>
        ) : null}

        <div className="place-body">
          <p className="place-zone">{zone.name}</p>
          <h2 className="headline-small" id="place-title">
            {place.name}
          </h2>
          <p className="place-note">{place.note}</p>

          {wiki ? (
            <div className="place-wiki">
              <h3 className="label-large">{fill(t["place.wikiTitle"], { title: wiki.title })}</h3>
              <p>{shorten(wiki.extract)}</p>
              <a href={wiki.url} target="_blank" rel="noreferrer">
                {fill(t["place.wikiLink"], { title: wiki.title })}
              </a>
            </div>
          ) : null}

          {strip.length ? (
            <div className="place-strip">
              {strip.map((photo) => (
                <a key={photo.page} href={photo.page} target="_blank" rel="noreferrer">
                  <img src={photo.thumb} alt="" />
                  <span>
                    {photo.author} · {photo.license}
                  </span>
                </a>
              ))}
            </div>
          ) : null}

          <div className="place-actions">
            <a className="btn btn-filled" href={walking} target="_blank" rel="noreferrer">
              {t["place.directions"]}
            </a>
            <a className="btn btn-text" href={osm} target="_blank" rel="noreferrer">
              {t["place.openMap"]}
            </a>
          </div>

          <p className="place-foot">
            {fill(t["place.foot"], {
              lat: place.lat.toFixed(5),
              lon: place.lon.toFixed(5),
            })}
          </p>
        </div>
      </div>

      <button type="button" className="place-close" onClick={close} aria-label={t["place.close"]}>
        ✕
      </button>
    </dialog>
  );
}
