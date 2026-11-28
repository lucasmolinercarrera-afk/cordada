"use client";
import { useCallback, useEffect, useState } from "react";
import { MOMENTOS, USUARIOS, YO } from "@/lib/datos";
import { Avatar, nombreCorto } from "./Basicos";
import { useEstado } from "./Estado";
import { FotoEjemplo } from "./Graficos";

/** Fila de "momentos" de amigos (fotos del día) y visor a pantalla completa. */
export function Momentos() {
  const { abrirSubir } = useEstado();
  const [vistos, setVistos] = useState<Set<number>>(new Set());
  const [actual, setActual] = useState<number | null>(null);

  const ir = useCallback((i: number) => {
    if (i < 0) i = 0;
    if (i >= MOMENTOS.length) return setActual(null);
    setVistos((v) => new Set(v).add(i));
    setActual(i);
  }, []);

  useEffect(() => {
    if (actual === null) return;
    const t = setTimeout(() => ir(actual + 1), 5000);
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActual(null);
      if (e.key === "ArrowRight") ir(actual + 1);
      if (e.key === "ArrowLeft") ir(actual - 1);
    };
    addEventListener("keydown", tecla);
    return () => {
      clearTimeout(t);
      removeEventListener("keydown", tecla);
    };
  }, [actual, ir]);

  const m = actual !== null ? MOMENTOS[actual] : null;

  return (
    <>
      <div className="stories" aria-label="Momentos de hoy">
        <button className="story" onClick={() => abrirSubir(true)}>
          <span className="ring" style={{ background: "var(--line)" }}><Avatar id={YO} /></span>
          <span className="nm">Tu momento</span>
        </button>
        {MOMENTOS.map((mo, i) => (
          <button key={i} className={`story ${vistos.has(i) ? "seen" : ""}`} onClick={() => ir(i)}>
            <span className="ring"><Avatar id={mo.autor} /></span>
            <span className="nm">{nombreCorto(mo.autor)}</span>
          </button>
        ))}
      </div>
      <div id="sv" role="dialog" aria-label="Momento" className={m ? "on" : ""}>
        {m && actual !== null && (
          <div className="box">
            <FotoEjemplo semilla={m.semilla + 40} llena />
            <div className="pb">{MOMENTOS.map((_, j) => <i key={j} className={j <= actual ? "done" : ""} />)}</div>
            <div className="hd">
              <Avatar id={m.autor} style={{ width: 38, height: 38, fontSize: 15 }} />
              <b>{USUARIOS[m.autor].nombre}</b>
              <span style={{ opacity: 0.75 }}>Hoy</span>
              <button className="x" aria-label="Cerrar" onClick={() => setActual(null)}>×</button>
            </div>
            <button className="nav2" style={{ left: 0 }} aria-label="Anterior" onClick={() => ir(actual - 1)} />
            <button className="nav2" style={{ right: 0 }} aria-label="Siguiente" onClick={() => ir(actual + 1)} />
            <div className="cap">{m.texto}</div>
          </div>
        )}
      </div>
    </>
  );
}
