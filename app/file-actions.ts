import { addMates, slugify, type Analysis, type NoticeKey } from "./client-state";

export function downloadKitFile(analysis: Analysis): NoticeKey {
  const blob = new Blob([analysis.kitHtml], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `kit-offline-${slugify(analysis.name)}.html`;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Revocar enseguida cancela la descarga en algunos navegadores.
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
  addMates(10);
  // En el celular, después de bajar el kit, abrimos la ruta en Google Maps.
  const mobile =
    typeof window.matchMedia === "function" && window.matchMedia("(max-width: 720px)").matches;
  if (!mobile) return "kit";
  const win = window.open(analysis.mapUrl, "_blank");
  if (win) {
    try {
      win.opener = null;
    } catch {
      /* sin acceso a la ventana nueva */
    }
    return "kitMaps";
  }
  // Si el navegador bloquea la pestaña nueva, abrimos Maps en esta misma.
  window.location.assign(analysis.mapUrl);
  return "kitMaps";
}

export function openKitTab(analysis: Analysis): NoticeKey {
  const blob = new Blob([analysis.kitHtml], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, "_blank", "noopener,noreferrer");
  window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  return win ? "kitOpen" : "kitBlocked";
}

export function downloadGpxFile(analysis: Analysis): void {
  const blob = new Blob([analysis.gpx], { type: "application/gpx+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${slugify(analysis.name)}.gpx`;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export function printPage(): void {
  window.print();
}

const PRINT_REQUEST_KEY = "materuta_print_request";

/** Pide a la portada que restaure el último recorrido y abra el diálogo de impresión. */
export function markRoutePrint(): void {
  try {
    window.sessionStorage.setItem(PRINT_REQUEST_KEY, "1");
  } catch {
    /* almacenamiento no disponible */
  }
}

export function consumePrintRequest(): boolean {
  try {
    const requested = window.sessionStorage.getItem(PRINT_REQUEST_KEY) === "1";
    if (requested) window.sessionStorage.removeItem(PRINT_REQUEST_KEY);
    return requested;
  } catch {
    return false;
  }
}
