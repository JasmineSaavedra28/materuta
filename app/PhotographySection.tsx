"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { copy, type Lang } from "./i18n";
import { PHOTOGRAPHY, type Photo } from "./site-content";

/** Reemplaza {clave} dentro de un texto por nodos de React (links, negritas). */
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

/** Reparte las fotos para que las zonas se alternen en la grilla. */
function interleavePhotos(list: Photo[]): Photo[] {
  const groups = new Map<string, Photo[]>();
  for (const photo of list) {
    const group = groups.get(photo.zone) ?? [];
    group.push(photo);
    groups.set(photo.zone, group);
  }
  const queues = [...groups.values()];
  const out: Photo[] = [];
  for (let index = 0; out.length < list.length; index++) {
    for (const queue of queues) {
      if (queue[index]) out.push(queue[index]);
    }
  }
  return out;
}

export default function PhotographySection({ lang }: { lang: Lang }) {
  const { photos, instagram, venture, ventureName } = PHOTOGRAPHY;
  const ordered = photos.length ? interleavePhotos(photos) : photos;
  const t = copy(lang);
  if (!photos.length && !instagram && !venture) return null;

  const personLink = instagram ? (
    <a href={instagram} target="_blank" rel="noreferrer">
      Jaz Saavedra
    </a>
  ) : (
    "Jaz Saavedra"
  );
  const instagramLink = instagram ? (
    <a href={instagram} target="_blank" rel="noreferrer">
      Instagram
    </a>
  ) : (
    "Instagram"
  );
  const ventureLink = venture ? (
    <a href={venture} target="_blank" rel="noreferrer">
      {ventureName}
    </a>
  ) : (
    <b>{ventureName}</b>
  );

  return (
    <section className="gallery" aria-labelledby="gallery-title">
      <div className="gallery-head">
        <h2 className="headline-small" id="gallery-title">
          {photos.length ? t["gallery.title"] : t["gallery.fallbackTitle"]}
        </h2>
        <div className="gallery-links">
          {instagram ? (
            <a className="btn btn-text" href={instagram} target="_blank" rel="noreferrer">
              Instagram
            </a>
          ) : null}
          {venture ? (
            <a className="btn btn-text" href={venture} target="_blank" rel="noreferrer">
              {ventureName}
            </a>
          ) : null}
        </div>
      </div>

      {photos.length ? (
        <>
          <div className="gallery-grid">
            {ordered.map((photo) => (
              <figure key={photo.src}>
                <a
                  className="gallery-photo-link"
                  href={photo.src}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={lang === "en" ? `Open full photo: ${photo.altEn}` : `Abrir foto completa: ${photo.alt}`}
                >
                  <Image
                    src={photo.src}
                    alt={lang === "en" ? photo.altEn : photo.alt}
                    width={photo.width}
                    height={photo.height}
                    sizes="(max-width: 720px) 82vw, 33vw"
                  />
                </a>
                <figcaption>
                  <span>{lang === "en" ? photo.zoneEn : photo.zone}</span>
                  {lang === "en" ? photo.altEn : photo.alt}
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="gallery-credit">
            {interpolate(t["gallery.credit"], {
              instagram: personLink,
              venture: ventureLink,
            })}{" "}
            {venture ? interpolate(t["gallery.tag"], { venture: ventureLink }) : null}
          </p>
        </>
      ) : (
        <div className="gallery-copy">
          <p>
            {interpolate(t["gallery.fallback1"], {
              instagram: instagramLink,
              venture: ventureName,
            })}
          </p>
          <p>
            {interpolate(t["gallery.fallback2"], {
              venture: ventureLink,
            })}
          </p>
        </div>
      )}
    </section>
  );
}
