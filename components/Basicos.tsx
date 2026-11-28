"use client";
import type { CSSProperties } from "react";
import { NIVELES, TERRENO_AVISO, type Nivel, type Usuario } from "@/lib/datos";
import { useEstado } from "./Estado";

export function Avatar({ id, style }: { id: string; style?: CSSProperties }) {
  const u = useEstado().usuario(id);
  return (
    <span className="av" style={{ background: u.color, ...style }} aria-hidden="true">
      {u.inicial}
    </span>
  );
}

export function EtiquetaNivel({ nivel }: { nivel: Nivel }) {
  return <span className={`lvl l${nivel}`}>{NIVELES[nivel]}</span>;
}

export function Terreno({ lista }: { lista: string[] }) {
  return (
    <>
      {lista.map((x) => (
        <span key={x} className={`chip ${TERRENO_AVISO.includes(x) ? "warn" : x === "Nieve" ? "snow" : ""}`}>{x}</span>
      ))}
    </>
  );
}

/** Texto con las @menciones resaltadas. */
export function TextoRico({ texto }: { texto: string }) {
  const partes = texto.split(/(@[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)/g);
  return (
    <>
      {partes.map((p, i) => (p.startsWith("@") ? <span key={i} className="men">{p}</span> : p))}
    </>
  );
}

export const corto = (u: Usuario) => u.nombre.split(" ")[0];

/** Aviso de error que aparece abajo cuando algo no se ha podido guardar. */
export function AvisoError() {
  const { error, limpiarError } = useEstado();
  if (!error) return null;
  return (
    <div className="toast" role="alert">
      <span>{error}</span>
      <button aria-label="Cerrar" onClick={limpiarError}>×</button>
    </div>
  );
}
