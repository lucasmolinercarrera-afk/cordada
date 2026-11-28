"use client";
import { useEffect, useState } from "react";

// Evento que Chrome (Android) lanza cuando la web se puede instalar.
type EventoInstalar = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const CLAVE = "cordada-instalar-oculto";

/**
 * Registra el service worker y, en el móvil, muestra un aviso para instalar Cordada
 * en la pantalla de inicio. En Android usa el botón del sistema; en iPhone explica los pasos.
 */
export function Instalar() {
  const [evento, setEvento] = useState<EventoInstalar | null>(null);
  const [esIphone, setEsIphone] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});

    const instalada = matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (instalada || localStorage.getItem(CLAVE)) return;

    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Mac") && navigator.maxTouchPoints > 1);
    if (ios) {
      setEsIphone(true);
      setVisible(true);
    }
    const alPoder = (e: Event) => {
      e.preventDefault();
      setEvento(e as EventoInstalar);
      setVisible(true);
    };
    const alInstalar = () => setVisible(false);
    addEventListener("beforeinstallprompt", alPoder);
    addEventListener("appinstalled", alInstalar);
    return () => {
      removeEventListener("beforeinstallprompt", alPoder);
      removeEventListener("appinstalled", alInstalar);
    };
  }, []);

  if (!visible) return null;

  const ocultar = () => {
    localStorage.setItem(CLAVE, "1");
    setVisible(false);
  };
  const instalar = async () => {
    if (!evento) return;
    await evento.prompt();
    await evento.userChoice;
    setEvento(null);
    setVisible(false);
  };

  return (
    <div className="instalar" role="region" aria-label="Instalar Cordada">
      <img src="/icono-192.png" alt="" width={44} height={44} />
      <div>
        <b>Instala Cordada en tu móvil</b>
        {esIphone ? (
          <div className="mut">Pulsa <b>Compartir</b> <span aria-hidden="true">(□↑)</span> y luego <b>Añadir a pantalla de inicio</b>.</div>
        ) : (
          <div className="mut">Tendrás su icono y se abrirá como una app.</div>
        )}
      </div>
      {evento && <button className="btn" onClick={instalar}>Instalar</button>}
      <button className="x" aria-label="Cerrar aviso" onClick={ocultar}>×</button>
    </div>
  );
}
