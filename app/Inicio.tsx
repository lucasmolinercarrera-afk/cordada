"use client";
import Link from "next/link";
import { useState } from "react";
import { ESTADO_MONTANAS, NIVELES, SUGERENCIAS, USUARIOS, YO } from "@/lib/datos";
import { partesFecha } from "@/lib/formato";
import { Avatar } from "@/components/Basicos";
import { useEstado } from "@/components/Estado";
import { Momentos } from "@/components/Momentos";
import { TarjetaActividad } from "@/components/TarjetaActividad";

const FILTROS = [["todas", "Todas"], ["3000", "Tresmiles"], ["nieve", "Con nieve o hielo"], ["mias", "Mías"]] as const;
type Filtro = (typeof FILTROS)[number][0];

export function Inicio() {
  const { actividades, quedadas, siguiendo, alternarSeguir } = useEstado();
  const [filtro, setFiltro] = useState<Filtro>("todas");

  const lista = actividades.filter((a) =>
    filtro === "todas" ||
    (filtro === "nieve" ? a.terreno.includes("Nieve") || a.terreno.includes("Hielo")
      : filtro === "3000" ? a.altura >= 3000
      : a.autor === YO));

  const proximas = [...quedadas].sort((a, b) => (a.fecha < b.fecha ? -1 : 1)).slice(0, 3);

  return (
    <div className="grid">
      <div>
        <Momentos />
        <div className="filters" role="group" aria-label="Filtrar">
          {FILTROS.map(([k, l]) => (
            <button key={k} className={filtro === k ? "on" : ""} aria-pressed={filtro === k} onClick={() => setFiltro(k)}>{l}</button>
          ))}
        </div>
        <div className="feed">
          {lista.length ? lista.map((a) => <TarjetaActividad key={a.id} a={a} />)
            : <div className="card pad">No hay actividades con este filtro todavía.</div>}
        </div>
      </div>

      <aside className="rail">
        <div className="card pad">
          <h2>Gente que quizá conozcas</h2>
          {SUGERENCIAS.map(({ id, motivo }) => {
            const sigo = siguiendo.includes(id);
            return (
              <div className="sug" key={id}>
                <Avatar id={id} />
                <div><b>{USUARIOS[id].nombre}</b><div className="mut">{USUARIOS[id].zona} · {motivo}</div></div>
                <button className={`fol ${sigo ? "on" : ""}`} aria-pressed={sigo} onClick={() => alternarSeguir(id)}>{sigo ? "Siguiendo" : "Seguir"}</button>
              </div>
            );
          })}
        </div>
        <div className="card pad">
          <h2>Estado de las montañas</h2>
          {ESTADO_MONTANAS.map(([p, c, d]) => (
            <div className="cond-row" key={p}><span><b>{p}</b><br /><span className="mut">{c}</span></span><span className="mut">{d}</span></div>
          ))}
        </div>
        <div className="card pad">
          <h2>Próximas quedadas</h2>
          {proximas.map((q) => {
            const [d, n, m] = partesFecha(q.fecha);
            return (
              <div className="cond-row" key={q.id}>
                <span><Link href={`/quedadas/${q.id}`} style={{ color: "inherit" }}><b>{q.montana}</b></Link><br />
                  <span className="mut">{NIVELES[q.nivel]} · {q.apuntados.length}/{q.plazas} plazas</span></span>
                <span className="mut">{d} {n} {m}</span>
              </div>
            );
          })}
          <Link href="/quedadas" className="mut">Ver todas</Link>
        </div>
        <div className="card pad">
          <h2>Tu semana</h2>
          <div className="stats" style={{ margin: 0 }}>
            <div className="stat"><b>2</b><span>Salidas</span></div>
            <div className="stat"><b>1.180 m</b><span>Desnivel</span></div>
            <div className="stat"><b>1</b><span>Cumbre nueva</span></div>
          </div>
        </div>
        <div className="card pad">
          <h2>Reto: tresmiles del Pirineo</h2>
          <div className="months"><div className="r" style={{ gridTemplateColumns: "minmax(0,1fr) 60px" }}><div className="t"><i style={{ width: "18%" }} /></div><span className="n">38 / 212</span></div></div>
          <p className="mut" style={{ margin: "6px 0 0" }}>Ana y Pau también participan.</p>
        </div>
      </aside>
    </div>
  );
}
