import type { Metadata } from "next";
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
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={archivo.variable}>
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
