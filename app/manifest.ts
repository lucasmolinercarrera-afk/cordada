import type { MetadataRoute } from "next";

// Esto es lo que permite "instalar" Cordada en el móvil como si fuera una app:
// nombre, icono, colores y que se abra a pantalla completa (sin la barra del navegador).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cordada",
    short_name: "Cordada",
    description: "La red social de montaña: comparte tus salidas, sigue a tus amigos y apúntate a quedadas.",
    lang: "es",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#24333b",
    theme_color: "#24333b",
    categories: ["sports", "social", "travel"],
    icons: [
      { src: "/icono-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icono-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icono-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
