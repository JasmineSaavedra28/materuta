"use client";

import { useEffect, useRef } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import { copy, fill, type Lang } from "./i18n";

type LatLon = [number, number];

const MAPLIBRE_WORKER_URL = new URL(
  "../node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs",
  import.meta.url
).toString();
const EMPTY_PLACES: MapPlace[] = [];
const EMPTY_WATER_POINTS: MapWaterPoint[] = [];

export type MapPlace = {
  id: string;
  name: string;
  lat: number;
  lon: number;
};

type MapWaterPoint = {
  name: string;
  lat: number;
  lon: number;
  simulated?: boolean;
};

export default function RouteMapLive({
  track,
  name,
  interactive = true,
  controls = true,
  places = EMPTY_PLACES,
  waterPoints = EMPTY_WATER_POINTS,
  onSelect,
  lang = "es",
}: {
  track: LatLon[];
  name: string;
  interactive?: boolean;
  controls?: boolean;
  places?: MapPlace[];
  waterPoints?: MapWaterPoint[];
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

    let map: import("maplibre-gl").Map | null = null;
    let markers: import("maplibre-gl").Marker[] = [];
    let cancelled = false;

    void (async () => {
      const maplibre = await import("maplibre-gl");
      if (cancelled || !boxRef.current) return;
      maplibre.setWorkerUrl(MAPLIBRE_WORKER_URL);

      // En pantallas táctiles el mapa no se arrastra con un dedo: así la página
      // sigue haciendo scroll. Pinch y los botones de zoom siguen funcionando.
      const coarse =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(pointer: coarse)").matches;

      map = new maplibre.Map({
        container: boxRef.current,
        style: "https://tiles.openfreemap.org/styles/liberty",
        center: [track[0][1], track[0][0]],
        zoom: 12,
        attributionControl: { compact: true },
        interactive,
        scrollZoom: false,
        dragPan: interactive && !coarse,
        touchZoomRotate: interactive,
        touchPitch: false,
        doubleClickZoom: interactive,
        boxZoom: interactive,
        keyboard: interactive,
      });

      if (controls) {
        map.addControl(new maplibre.NavigationControl({ showCompass: false }), "top-right");
      }

      const line = track.map(([lat, lon]) => [lon, lat] as [number, number]);
      const routeFeature = {
        type: "Feature",
        properties: {},
        geometry: { type: "LineString", coordinates: line },
      } as const;
      const endpointFeatures = [
        { type: "Feature", properties: { kind: "start" }, geometry: { type: "Point", coordinates: line[0] } },
        {
          type: "Feature",
          properties: { kind: "end" },
          geometry: { type: "Point", coordinates: line[line.length - 1] },
        },
      ] as const;
      const placeFeatures = places.map((place) => ({
        type: "Feature" as const,
        properties: { id: place.id, name: place.name },
        geometry: { type: "Point" as const, coordinates: [place.lon, place.lat] as [number, number] },
      }));
      map.on("load", () => {
        if (cancelled || !map) return;

        map.addSource("route", { type: "geojson", data: routeFeature });
        map.addLayer({
          id: "route-line",
          type: "line",
          source: "route",
          paint: {
            "line-color": "#dc4820",
            "line-width": 4,
            "line-opacity": 0.95,
          },
          layout: { "line-join": "round", "line-cap": "round" },
        });

        map.addSource("route-endpoints", {
          type: "geojson",
          data: { type: "FeatureCollection", features: endpointFeatures },
        });
        map.addLayer({
          id: "route-endpoint-circles",
          type: "circle",
          source: "route-endpoints",
          paint: {
            "circle-radius": 7,
            "circle-color": ["match", ["get", "kind"], "start", "#0c2624", "#dc4820"],
            "circle-stroke-color": "#f8faf3",
            "circle-stroke-width": 2,
          },
        });

        if (placeFeatures.length) {
          map.addSource("places", {
            type: "geojson",
            data: { type: "FeatureCollection", features: placeFeatures },
          });
          map.addLayer({
            id: "place-circles",
            type: "circle",
            source: "places",
            paint: {
              "circle-radius": 6,
              "circle-color": "#f8faf3",
              "circle-stroke-color": "#0c5b4b",
              "circle-stroke-width": 2,
            },
          });
          map.on("click", "place-circles", (event) => {
            const id = event.features?.[0]?.properties?.id;
            if (typeof id === "string") selectRef.current?.(id);
          });
          map.on("mouseenter", "place-circles", () => {
            if (map) map.getCanvas().style.cursor = "pointer";
          });
          map.on("mouseleave", "place-circles", () => {
            if (map) map.getCanvas().style.cursor = "";
          });
        }

        markers = waterPoints.map((point) => {
          const element = document.createElement("span");
          element.className = `water-map-marker${point.simulated ? " is-simulated" : ""}`;
          element.setAttribute("role", "img");
          element.setAttribute("aria-label", point.name);
          element.title = point.name;
          const icon = document.createElement("span");
          icon.textContent = "💧";
          element.append(icon);
          return new maplibre.Marker({
            element,
            anchor: "bottom",
            offset: point.simulated ? [24, -16] : [0, 0],
          })
            .setLngLat([point.lon, point.lat])
            .addTo(map!);
        });

        const bounds = new maplibre.LngLatBounds();
        for (const point of line) bounds.extend(point);
        for (const point of waterPoints) bounds.extend([point.lon, point.lat]);
        map.fitBounds(bounds, { padding: 28, maxZoom: 15 });
      });
    })();

    return () => {
      cancelled = true;
      markers.forEach((marker) => marker.remove());
      map?.remove();
    };
  }, [track, interactive, controls, places, waterPoints]);

  const mapCopy = copy(lang);
  const waterLegend = waterPoints.length
    ? waterPoints.some((point) => point.simulated)
      ? mapCopy["result.waterSimulatedTag"]
      : mapCopy["result.waterGpxTag"]
    : null;

  return (
    <div className="live-map-wrap">
      <div
        ref={boxRef}
        className="live-map"
        role="region"
        aria-label={fill(mapCopy["map.aria"], { name })}
      />
      {waterLegend ? <span className="water-map-legend">{waterLegend}</span> : null}
    </div>
  );
}
