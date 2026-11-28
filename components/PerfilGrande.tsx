"use client";
import { useEffect, useRef, useState } from "react";
import type { Actividad } from "@/lib/datos";
import { PerfilDesnivel } from "./Graficos";

/** Perfil de desnivel grande que se redibuja al ancho real para que el texto no se deforme. */
export function PerfilGrande({ a }: { a: Actividad }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ancho, setAncho] = useState(900);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setAncho(Math.round(el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return <div ref={ref}><PerfilDesnivel a={a} grande ancho={ancho} /></div>;
}
