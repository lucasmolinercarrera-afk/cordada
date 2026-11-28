"use client";
import Link from "next/link";
import { useRef } from "react";
import type { Actividad } from "@/lib/datos";
import { km, num } from "@/lib/formato";
import { Avatar, EtiquetaNivel, Terreno, TextoRico, corto } from "./Basicos";
import { useEstado } from "./Estado";
import { Fotos, MapaRuta, PerfilDesnivel } from "./Graficos";
import { FormComentario } from "./FormComentario";

export function TarjetaActividad({ a }: { a: Actividad }) {
  const { darCumbre, nivelDe, usuario } = useEstado();
  const campo = useRef<HTMLInputElement>(null);
  const u = usuario(a.autor);
  const nombres = a.dieronCumbre.map((k) => corto(usuario(k)));
  const resto = a.cumbres - nombres.length - (a.cumbreMia ? 1 : 0);
  const ultimos = a.comentarios.slice(-2);

  return (
    <article className="card act">
      <div className="pad" style={{ paddingBottom: 12 }}>
        <div className="who">
          <Avatar id={a.autor} />
          <div>
            <b>{u.nombre}</b> <EtiquetaNivel nivel={nivelDe(a.autor)} />
            <div className="mut">{a.cuando}{a.cumbre ? ` · ${a.cumbre}` : ""}{a.altura ? `, ${num(a.altura)} m` : ""}</div>
          </div>
        </div>
      </div>
      <Fotos a={a} feed />
      <div className="bar" style={{ borderTop: 0, borderBottom: "1px solid var(--line)" }}>
        <button className={a.cumbreMia ? "on" : ""} aria-pressed={a.cumbreMia} style={{ fontSize: 17 }} onClick={() => darCumbre(a.id)}>▲ Cumbre</button>
        <button style={{ fontSize: 17 }} onClick={() => campo.current?.focus()}>Comentar</button>
        <Link href={`/actividad/${a.id}`} style={{ marginLeft: "auto" }}>Ver ruta</Link>
      </div>
      <div className="likes">
        {a.cumbres ? (
          <>
            <b>{a.cumbres}</b> cumbres
            {nombres.length > 0 && <> · {a.cumbreMia ? "Tú, " : ""}{nombres.join(", ")}{resto > 0 ? ` y ${resto} más` : ""}</>}
          </>
        ) : "Sé la primera persona en darle cumbre"}
      </div>
      <div className="pad" style={{ paddingTop: 6, paddingBottom: 10 }}>
        <h3 style={{ marginTop: 4 }}><Link href={`/actividad/${a.id}`}>{a.titulo}</Link></h3>
        <p style={{ margin: 0 }}><TextoRico texto={a.texto} /></p>
        <div className="stats">
          {a.desnivel > 0 && <div className="stat"><b>{num(a.desnivel)} m</b><span>Desnivel +</span></div>}
          {a.km > 0 && <div className="stat"><b>{km(a.km)} km</b><span>Distancia</span></div>}
          {a.tiempo && <div className="stat"><b>{a.tiempo}</b><span>Tiempo</span></div>}
        </div>
        <div className="chips"><span className="chip">{a.dificultad}</span><Terreno lista={a.terreno} /></div>
      </div>
      {a.dibujo && (
        <Link className="vis" href={`/actividad/${a.id}`} aria-label={`Ver la ruta ${a.titulo}`}>
          <MapaRuta a={a} />
          <PerfilDesnivel a={a} />
        </Link>
      )}
      <div className="cmini">
        {a.comentarios.length > 2 && <Link href={`/actividad/${a.id}`} className="mut">Ver los {a.comentarios.length} comentarios</Link>}
        {ultimos.map((c, i) => (
          <p key={i}><b>{corto(usuario(c.autor))}</b> <TextoRico texto={c.texto} /></p>
        ))}
      </div>
      <FormComentario actividad={a.id} campo={campo} pista="Añade un comentario… usa @ para mencionar" />
    </article>
  );
}
