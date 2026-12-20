"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import { copy, fill, type Lang } from "./i18n";

type LatLon = [number, number];

export type MapPlace = {
  id: string;
  name: string;
  lat: number;
  lon: number;
};

export default function RouteMapLive({
  track,
  name,
  interactive = true,
  controls = true,
  places = [],
  onSelect,
  lang = "es",
}: {
  track: LatLon[];
  name: string;
  interactive?: boolean;
  controls?: boolean;
  places?: MapPlace[];
  onSelect?: (id: string) => void;
  lang?: Lang;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const selectRef = useRef(onSelect);

  useEffect(() => {
    selectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    if (track.length < 2) return;

    let map: import("leaflet").Map | null = null;
    let cancelled = false;

    void (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !boxRef.current) return;

      // En pantallas táctiles el mapa no se arrastra con un dedo: así la página
      // sigue haciendo scroll. Pinch y los botones de zoom siguen funcionando.
      const coarse =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(pointer: coarse)").matches;

      map = L.map(boxRef.current, {
        scrollWheelZoom: false,
        zoomControl: controls,
        attributionControl: true,
        dragging: interactive && !coarse,
        touchZoom: interactive,
        doubleClickZoom: interactive,
        boxZoom: interactive,
        keyboard: interactive,
      });

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" rel="noreferrer">OpenStreetMap</a>',
      }).addTo(map);

      const line = track.map(([lat, lon]) => [lat, lon] as LatLon);

      L.polyline(line, {
        color: "#d4512a",
        weight: 4,
        opacity: 0.95,
        lineJoin: "round",
        lineCap: "round",
        smoothFactor: 0.8,
      }).addTo(map);

      L.circleMarker(line[0], {
        radius: 6,
        color: "#f5fbf8",
        weight: 2,
        fillColor: "#1c2a22",
        fillOpacity: 1,
      }).addTo(map);

      L.circleMarker(line[line.length - 1], {
        radius: 6,
        color: "#f5fbf8",
        weight: 2,
        fillColor: "#005b54",
        fillOpacity: 1,
      }).addTo(map);

      for (const place of places) {
        L.circleMarker([place.lat, place.lon], {
          radius: 5,
          color: "#005b54",
          weight: 2,
          fillColor: "#f5fbf8",
          fillOpacity: 1,
        })
          .addTo(map)
          .bindTooltip(place.name, { direction: "top", offset: [0, -6], className: "place-tip" })
          .on("click", () => selectRef.current?.(place.id));
      }

      map.fitBounds(L.latLngBounds(line), { padding: [18, 18] });
    })();

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [track, interactive, controls, places]);

  return (
    <div
      ref={boxRef}
      className="live-map"
      role="region"
      aria-label={fill(copy(lang)["map.aria"], { name })}
    />
  );
}
