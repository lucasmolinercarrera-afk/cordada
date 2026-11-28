import type { CSSProperties } from "react";
import { NIVELES, TERRENO_AVISO, USUARIOS, type Nivel } from "@/lib/datos";

export function Avatar({ id, style }: { id: string; style?: CSSProperties }) {
  const u = USUARIOS[id];
  return (
    <span className="av" style={{ background: u?.color ?? "#5d6a70", ...style }} aria-hidden="true">
      {u?.inicial ?? "?"}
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

export const nombreCorto = (id: string) => USUARIOS[id]?.nombre.split(" ")[0] ?? "Alguien";
