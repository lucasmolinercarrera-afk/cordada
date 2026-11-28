"use client";
import Link from "next/link";
import { useState } from "react";
import { ESTADO_MONTANAS, NIVELES } from "@/lib/datos";
import { num, partesFecha } from "@/lib/formato";
import { Avatar } from "@/components/Basicos";
import { useEstado } from "@/components/Estado";
import { Momentos } from "@/components/Momentos";
import { TarjetaActividad } from "@/components/TarjetaActividad";

type Filtro = "todas" | "siguiendo" | "3000" | "nieve" | "mias";

export function Inicio() {
  const { actividades, quedadas, siguiendo, sugerencias, alternarSeguir, usuario, yo, conectado, cargando, abrirSubir } = useEstado();
  const [filtro, setFiltro] = useState<Filtro>("todas");

  const filtros: [Filtro, string][] = [
    ["todas", "Todas"],
    ...(conectado && yo ? [["siguiendo", "De quien sigo"] as [Filtro, string]] : []),
    ["3000", "Tresmiles"],
    ["nieve", "Con nieve o hielo"],
    ...(yo ? [["mias", "Mías"] as [Filtro, string]] : []),
  ];

  // En el inicio, las últimas 50 de todo el mundo (las tuyas antiguas se ven en tu perfil).
  const recientes = conectado ? actividades.slice(0, 50) : actividades;
  const lista = recientes.filter((a) =>
    filtro === "todas" ||
    (filtro === "nieve" ? a.terreno.includes("Nieve") || a.terreno.includes("Hielo")
      : filtro === "3000" ? a.altura >= 3000
      : filtro === "siguiendo" ? siguiendo.includes(a.autor)
      : a.autor === yo));

  const proximas = [...quedadas].sort((a, b) => (a.fecha < b.fecha ? -1 : 1)).slice(0, 3);

  // Estado de las montañas: con datos reales, sale de lo que marca la gente al subir sus actividades.
  const estado: [string, string, string][] = conectado
    ? actividades.filter((a) => a.terreno.length && a.cumbre).slice(0, 4).map((a) => [a.cumbre, a.terreno.join(", "), a.cuando])
    : ESTADO_MONTANAS;

  // Tu semana: con datos reales, calculada de tus actividades de los últimos 7 días.
  const hace7 = Date.now() - 7 * 864e5;
  const semana = conectado
    ? actividades.filter((a) => a.autor === yo && a.creado && new Date(a.creado).getTime() > hace7)
    : null;

  let vacio = "No hay actividades con este filtro todavía.";
  if (conectado && !actividades.length) vacio = "Todavía no hay actividades. ¡Sube la primera!";
  if (filtro === "siguiendo" && !siguiendo.length) vacio = "Aún no sigues a nadie. Mira la lista de gente que quizá conozcas.";

  return (
    <>
    {conectado && !yo && !cargando && (
      <div className="card pad" style={{ marginBottom: 18 }}>
        <h2 style={{ fontSize: 26, marginBottom: 6 }}>Te damos la bienvenida a Cordada</h2>
        <p style={{ margin: "0 0 12px" }}>Comparte tus salidas, sigue a tus amigos y apúntate a quedadas.</p>
        <Link className="btn" href="/entrar">Crear cuenta o entrar</Link>
      </div>
    )}
    <div className="grid">
      <div>
        {!conectado && <Momentos />}
        <div className="filters" role="group" aria-label="Filtrar">
          {filtros.map(([k, l]) => (
            <button key={k} className={filtro === k ? "on" : ""} aria-pressed={filtro === k} onClick={() => setFiltro(k)}>{l}</button>
          ))}
        </div>
        <div className="feed">
          {cargando ? <div className="card pad mut">Cargando actividades…</div>
            : lista.length ? lista.map((a) => <TarjetaActividad key={a.id} a={a} />)
            : (
              <div className="card pad">
                <p style={{ margin: 0 }}>{vacio}</p>
                {conectado && yo && !actividades.length && (
                  <button className="btn" style={{ marginTop: 12 }} onClick={() => abrirSubir(true)}>Subir actividad</button>
                )}
              </div>
            )}
        </div>
      </div>

      <aside className="rail">
        {sugerencias.length > 0 && (
          <div className="card pad">
            <h2>Gente que quizá conozcas</h2>
            {sugerencias.map(({ id, motivo }) => {
              const sigo = siguiendo.includes(id);
              return (
                <div className="sug" key={id}>
                  <Avatar id={id} />
                  <div><b>{usuario(id).nombre}</b><div className="mut">{!conectado && `${usuario(id).zona} · `}{motivo}</div></div>
                  <button className={`fol ${sigo ? "on" : ""}`} aria-pressed={sigo} onClick={() => alternarSeguir(id)}>{sigo ? "Siguiendo" : "Seguir"}</button>
                </div>
              );
            })}
          </div>
        )}
        {estado.length > 0 && (
          <div className="card pad">
            <h2>Estado de las montañas</h2>
            {estado.map(([p, c, d], i) => (
              <div className="cond-row" key={i}><span><b>{p}</b><br /><span className="mut">{c}</span></span><span className="mut">{d}</span></div>
            ))}
          </div>
        )}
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
        {(!conectado || yo) && (
          <div className="card pad">
            <h2>Tu semana</h2>
            <div className="stats" style={{ margin: 0 }}>
              <div className="stat"><b>{semana ? semana.length : 2}</b><span>Salidas</span></div>
              <div className="stat"><b>{semana ? num(semana.reduce((s, a) => s + a.desnivel, 0)) : "1.180"} m</b><span>Desnivel</span></div>
              <div className="stat"><b>{semana ? new Set(semana.map((a) => a.cumbre).filter(Boolean)).size : 1}</b><span>Cumbres</span></div>
            </div>
          </div>
        )}
        {!conectado && (
          <div className="card pad">
            <h2>Reto: tresmiles del Pirineo</h2>
            <div className="months"><div className="r" style={{ gridTemplateColumns: "minmax(0,1fr) 60px" }}><div className="t"><i style={{ width: "18%" }} /></div><span className="n">38 / 212</span></div></div>
            <p className="mut" style={{ margin: "6px 0 0" }}>Ana y Pau también participan.</p>
          </div>
        )}
      </aside>
    </div>
    </>
  );
}
