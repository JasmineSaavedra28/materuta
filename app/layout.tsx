import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Archivo } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MateRuta — caminá más, dejá menos huella",
  description:
    "Rutas para caminar y llegar en colectivo en Mar del Plata. Distancia, desnivel, tiempo y CO₂ evitado, con kit offline. Sin registro.",
  applicationName: "MateRuta",
  appleWebApp: {
    capable: true,
    title: "MateRuta",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#006b5e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={archivo.variable}>
      <head>
        <script
          id="sidebar-pref"
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("materuta_sidebar")==="rail")document.documentElement.dataset.sidebar="rail"}catch(e){}`,
          }}
        />
      </head>
      <body>
        <Script
          src="https://app.merryshipmas.com/u.js"
          data-project="turismo"
          strategy="afterInteractive"
        />
        {children}
      </body>
    </html>
  );
}
