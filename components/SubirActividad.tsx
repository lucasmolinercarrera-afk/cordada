"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { TERRENO, type Actividad } from "@/lib/datos";
import { Dialogo } from "./Dialogo";
import { useEstado } from "./Estado";

const MAX_FOTOS = 6;

/** Convierte un campo numérico del formulario en número (acepta coma decimal) o null si está vacío. */
function numero(v: FormDataEntryValue | null) {
  const s = String(v ?? "").trim().replace(",", ".");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function SubirActividad() {
  const { subirAbierto, abrirSubir, publicarActividad } = useEstado();
  const router = useRouter();
  const [terreno, setTerreno] = useState<string[]>([]);
  const [fotos, setFotos] = useState<File[]>([]);
  const [vistas, setVistas] = useState<string[]>([]);
  const [publicando, setPublicando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  // Miniaturas de las fotos elegidas.
  useEffect(() => {
    const urls = fotos.map((f) => URL.createObjectURL(f));
    setVistas(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [fotos]);

  const cerrar = () => {
    if (!publicando) abrirSubir(false);
  };

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const horas = numero(f.get("horas")) ?? 0;
    const mins = numero(f.get("minutos")) ?? 0;
    const altura = numero(f.get("altura"));
    const desnivel = numero(f.get("desnivel"));
    setPublicando(true);
    setAviso(null);
    const id = await publicarActividad({
      titulo: String(f.get("titulo") || "").trim().slice(0, 120) || "Salida a la montaña",
      cumbre: String(f.get("cumbre") || "").trim().slice(0, 80),
      altura: altura === null ? null : Math.min(9000, Math.round(altura)),
      km: numero(f.get("km")),
      desnivel: desnivel === null ? null : Math.min(20000, Math.round(desnivel)),
      minutos: horas || mins ? Math.round(horas * 60 + mins) : null,
      dificultad: f.get("dificultad") as Actividad["dificultad"],
      terreno,
      texto: String(f.get("texto") || "").trim().slice(0, 2000),
      archivos: fotos,
    });
    setPublicando(false);
    if (id === null) {
      setAviso("No se ha podido publicar. Revisa tu conexión y vuelve a probar.");
      return;
    }
    form.reset();
    setTerreno([]);
    setFotos([]);
    abrirSubir(false);
    router.push(`/actividad/${id}`);
  };

  return (
    <Dialogo abierto={subirAbierto} alCerrar={cerrar} etiqueta="Subir actividad">
      <form className="dlg" onSubmit={enviar}>
        <h2 style={{ fontSize: 30 }}>Subir actividad</h2>
        <label>Título<input name="titulo" required maxLength={120} placeholder="Mañana de niebla en el Moncayo" /></label>
        <div className="two" style={{ gap: 10 }}>
          <label>Cumbre<input name="cumbre" maxLength={80} placeholder="Moncayo" /></label>
          <label>Altura de la cumbre (m)<input name="altura" inputMode="numeric" placeholder="2314" /></label>
          <label>Distancia (km)<input name="km" inputMode="decimal" placeholder="14,2" /></label>
          <label>Desnivel + (m)<input name="desnivel" inputMode="numeric" placeholder="1180" /></label>
          <label>Horas<input name="horas" inputMode="numeric" placeholder="5" /></label>
          <label>Minutos<input name="minutos" inputMode="numeric" placeholder="20" /></label>
        </div>
        <label>
          Fotos <span className="mut">(hasta {MAX_FOTOS})</span>
          <input type="file" accept="image/*" multiple
            onChange={(e) => setFotos([...(e.target.files ?? [])].filter((x) => x.type.startsWith("image/")).slice(0, MAX_FOTOS))} />
        </label>
        {vistas.length > 0 && (
          <div className="miniaturas">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {vistas.map((src, i) => <img key={src} src={src} alt={`Foto ${i + 1}`} />)}
          </div>
        )}
        <label>Cómo fue<textarea name="texto" rows={3} maxLength={2000} placeholder="Niebla cerrada hasta el circo y sol arriba. Mucho viento en la cumbre." /></label>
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
        <p className="mut" style={{ margin: 0 }}>Pronto podrás subir tu archivo GPX para que el mapa y el perfil salgan solos.</p>
        {aviso && <div className="alert" role="alert">{aviso}</div>}
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button type="button" className="btn ghost" onClick={cerrar} disabled={publicando}>Cancelar</button>
          <button className="btn" disabled={publicando}>{publicando ? (fotos.length ? "Subiendo fotos…" : "Publicando…") : "Publicar"}</button>
        </div>
      </form>
    </Dialogo>
  );
}
