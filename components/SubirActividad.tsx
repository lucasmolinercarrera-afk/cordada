"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { TERRENO, type Actividad } from "@/lib/datos";
import { Dialogo } from "./Dialogo";
import { useEstado } from "./Estado";

export function SubirActividad() {
  const { subirAbierto, abrirSubir, publicarActividad } = useEstado();
  const router = useRouter();
  const [terreno, setTerreno] = useState<string[]>([]);

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const cumbreTxt = String(f.get("cumbre") || "");
    const desnivel = Number(f.get("desnivel")) || 800;
    const alturaTxt = cumbreTxt.match(/([\d.]+)\s*m/)?.[1];
    const id = publicarActividad({
      titulo: String(f.get("titulo") || "Nueva salida"),
      cumbre: cumbreTxt.split("(")[0].trim() || "Cumbre",
      altura: alturaTxt ? Number(alturaTxt.replace(".", "")) : desnivel + 900,
      km: Number(f.get("km")) || 10,
      desnivel,
      tiempo: "5 h 20 min",
      dificultad: f.get("dificultad") as Actividad["dificultad"],
      terreno,
      texto: String(f.get("texto") || "").trim() || "Actividad recién subida.",
      semilla: Math.floor(Math.random() * 90) + 12,
      fotos: [],
    });
    abrirSubir(false);
    setTerreno([]);
    e.currentTarget.reset();
    router.push(`/actividad/${id}`);
  };

  return (
    <Dialogo abierto={subirAbierto} alCerrar={() => abrirSubir(false)} etiqueta="Subir actividad">
      <form className="dlg" onSubmit={enviar}>
        <h2 style={{ fontSize: 30 }}>Subir actividad</h2>
        <label>Título<input name="titulo" required defaultValue="Mañana de niebla en el Moncayo" /></label>
        <label>Cumbre<input name="cumbre" defaultValue="Moncayo (2.314 m)" /></label>
        <div className="two" style={{ gap: 10 }}>
          <label>Distancia (km)<input name="km" type="number" step="0.1" defaultValue="14.2" /></label>
          <label>Desnivel + (m)<input name="desnivel" type="number" defaultValue="1180" /></label>
        </div>
        <label>Archivo GPX <span className="mut">(pronto: leeremos distancia y desnivel del archivo)</span><input type="file" accept=".gpx" /></label>
        <label>Fotos <span className="mut">(pronto: se guardarán de verdad)</span><input type="file" accept="image/*" multiple /></label>
        <label>Cómo fue<textarea name="texto" rows={3} defaultValue="Niebla cerrada hasta el circo de San Miguel y sol arriba. Mucho viento en la cumbre." /></label>
        <label>Dificultad
          <select name="dificultad" defaultValue="Moderada">
            <option>Fácil</option><option>Moderada</option><option>Difícil</option>
          </select>
        </label>
        <div>
          <b style={{ fontSize: 14 }}>Estado del terreno</b>
          <div className="tg">
            {TERRENO.map((t) => (
              <label key={t}>
                <input type="checkbox" checked={terreno.includes(t)}
                  onChange={(e) => setTerreno((l) => (e.target.checked ? [...l, t] : l.filter((x) => x !== t)))} />
                {t}
              </label>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button type="button" className="btn ghost" onClick={() => abrirSubir(false)}>Cancelar</button>
          <button className="btn">Publicar</button>
        </div>
      </form>
    </Dialogo>
  );
}
