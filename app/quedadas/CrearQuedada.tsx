"use client";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import type { Nivel } from "@/lib/datos";
import { Dialogo } from "@/components/Dialogo";
import { useEstado } from "@/components/Estado";

export function CrearQuedada({ abierto, alCerrar }: { abierto: boolean; alCerrar: () => void }) {
  const { crearQuedada } = useEstado();
  const router = useRouter();
  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const txt = (k: string, def: string) => String(f.get(k) || "").trim() || def;
    const id = crearQuedada({
      montana: txt("montana", "Cumbre"),
      altura: Number(f.get("altura")) || 0,
      zona: txt("zona", "Sin zona"),
      fecha: txt("fecha", "2026-12-14"),
      hora: txt("hora", "08:00"),
      salida: txt("salida", "Por concretar"),
      nivel: Number(f.get("nivel")) as Nivel,
      plazas: Math.max(2, Number(f.get("plazas")) || 8),
      texto: txt("texto", ""),
    });
    alCerrar();
    router.push(`/quedadas/${id}`);
  };
  return (
    <Dialogo abierto={abierto} alCerrar={alCerrar} etiqueta="Crear quedada">
      <form className="dlg" onSubmit={enviar}>
        <h2 style={{ fontSize: 30 }}>Crear quedada</h2>
        <label>Montaña<input name="montana" required defaultValue="Moncayo" /></label>
        <div className="two" style={{ gap: 10 }}>
          <label>Altura (m)<input name="altura" type="number" defaultValue="2314" /></label>
          <label>Zona<input name="zona" defaultValue="Sistema Ibérico" /></label>
          <label>Fecha<input name="fecha" type="date" defaultValue="2026-12-14" /></label>
          <label>Hora<input name="hora" type="time" defaultValue="08:00" /></label>
          <label>Nivel recomendado
            <select name="nivel" defaultValue="1">
              <option value="0">Principiante</option><option value="1">Medio</option><option value="2">Experto</option>
            </select>
          </label>
          <label>Plazas<input name="plazas" type="number" min={2} defaultValue="8" /></label>
        </div>
        <label>Punto de salida<input name="salida" defaultValue="Santuario de la Virgen del Moncayo" /></label>
        <label>Descripción<textarea name="texto" rows={3} defaultValue="Subida por la pista y el circo de San Miguel. Ritmo tranquilo." /></label>
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button type="button" className="btn ghost" onClick={alCerrar}>Cancelar</button>
          <button className="btn">Publicar quedada</button>
        </div>
      </form>
    </Dialogo>
  );
}
