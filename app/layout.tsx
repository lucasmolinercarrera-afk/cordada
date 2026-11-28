import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { Cabecera } from "@/components/Cabecera";
import { ProveedorEstado } from "@/components/Estado";
import { SubirActividad } from "@/components/SubirActividad";
import "./globals.css";

const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body" });
const barlowCond = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-cond" });

export const metadata: Metadata = {
  title: { default: "Cordada", template: "%s · Cordada" },
  description: "La red social de montaña: comparte tus salidas, sigue a tus amigos y apúntate a quedadas.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${barlow.variable} ${barlowCond.variable}`}>
      <body>
        <ProveedorEstado>
          <Cabecera />
          <main className="wrap">{children}</main>
          <p className="note">Versión en construcción con datos de ejemplo: las personas, rutas y fechas son inventadas.</p>
          <SubirActividad />
        </ProveedorEstado>
      </body>
    </html>
  );
}
