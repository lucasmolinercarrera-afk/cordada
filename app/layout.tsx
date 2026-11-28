import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { AvisoError } from "@/components/Basicos";
import { Cabecera } from "@/components/Cabecera";
import { Instalar } from "@/components/Instalar";
import { ProveedorEstado } from "@/components/Estado";
import { SubirActividad } from "@/components/SubirActividad";
import { conectado } from "@/lib/supabase";
import "./globals.css";

const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body" });
const barlowCond = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-cond" });

export const metadata: Metadata = {
  title: { default: "Cordada", template: "%s · Cordada" },
  description: "La red social de montaña: comparte tus salidas, sigue a tus amigos y apúntate a quedadas.",
  applicationName: "Cordada",
  appleWebApp: { capable: true, title: "Cordada", statusBarStyle: "default" },
  icons: {
    icon: [{ url: "/favicon-32.png", sizes: "32x32" }, { url: "/icono.svg", type: "image/svg+xml" }],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#24333b",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${barlow.variable} ${barlowCond.variable}`}>
      <body>
        <ProveedorEstado>
          <Cabecera />
          <main className="wrap">
            <Instalar />
            {children}
          </main>
          <p className="note">{conectado ? "Versión en construcción: las quedadas todavía son de ejemplo." : "Versión en construcción con datos de ejemplo: las personas, rutas y fechas son inventadas."}</p>
          <SubirActividad />
          <AvisoError />
        </ProveedorEstado>
      </body>
    </html>
  );
}
