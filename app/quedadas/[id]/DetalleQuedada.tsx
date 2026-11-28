"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { NIVELES, USUARIOS, YO } from "@/lib/datos";
import { num, partesFecha } from "@/lib/formato";
import { Avatar, EtiquetaNivel } from "@/components/Basicos";
import { useEstado } from "@/components/Estado";
import { Cordillera } from "@/components/Graficos";

export function DetalleQuedada({ id }: { id: number }) {
  const { quedadas, miNivel, nivelDe, apuntarme, desapuntarme, escribirGrupo } = useEstado();
  const [avisoNivel, setAvisoNivel] = useState(false);
  const [reportada, setReportada] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const q = quedadas.find((x) => x.id === id);

  if (!q) {
    return (
      <div className="card pad">
        <h1 style={{ fontSize: 32 }}>No encontramos esta quedada</h1>
        <p>Puede que se haya cancelado. <Link href="/quedadas">Ver otras quedadas</Link></p>
      </div>
    );
  }

  const [d, n, m] = partesFecha(q.fecha);
  const llena = q.apuntados.length >= q.plazas;
  const dentro = q.apuntados.includes(YO);

  const intentarApuntarme = () => {
    if (q.nivel > miNivel) setAvisoNivel(true);
    else apuntarme(q.id);
  };
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const t = mensaje.trim();
    if (!t) return;
    escribirGrupo(q.id, t);
    setMensaje("");
  };

  return (
    <>
      <Link className="back" href="/quedadas">← Volver a quedadas</Link>
      <section className="hero" style={{ marginTop: 6 }}>
        <Cordillera />
        <div className="txt">
          <div style={{ opacity: 0.85 }}>{d} {n} {m} · {q.hora} · {q.zona}</div>
          <h1>{q.montana} · {num(q.altura)} m</h1>
        </div>
      </section>

      <div className="two sec" style={{ marginTop: 18 }}>
        <div className="card pad">
          <h2 style={{ fontSize: 24 }}>La salida</h2>
          <p>{q.texto}</p>
          <p className="mut" style={{ margin: 0 }}>Punto de salida: <b>{q.salida}</b> · Nivel recomendado: <EtiquetaNivel nivel={q.nivel} /></p>
          <div className="seats"><i style={{ width: `${Math.min(100, (q.apuntados.length / q.plazas) * 100)}%` }} /></div>
          <div className="mut">{q.apuntados.length} de {q.plazas} plazas</div>

          {avisoNivel ? (
            <div className="alert" role="alert">
              <b>Esta salida es de nivel {NIVELES[q.nivel]} y tu nivel es {NIVELES[miNivel]}.</b>
              <p style={{ margin: "6px 0 10px" }}>Puede tener pasos expuestos o necesitar material que no has usado. Habla antes con quien organiza.</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="btn" onClick={() => { apuntarme(q.id); setAvisoNivel(false); }}>Apuntarme igualmente</button>
                <button className="btn ghost" onClick={() => setAvisoNivel(false)}>Mejor no</button>
              </div>
            </div>
          ) : (
            <div style={{ marginTop: 14 }}>
              {dentro ? <button className="btn ghost" onClick={() => desapuntarme(q.id)}>Desapuntarme</button>
                : llena ? <button className="btn" disabled style={{ opacity: 0.5 }}>Completa</button>
                : <button className="btn" onClick={intentarApuntarme}>Apuntarme</button>}
            </div>
          )}

          <div className="info">Cada persona es responsable de su seguridad. Revisa la previsión, lleva el material adecuado y no dudes en darte la vuelta. Cordada no organiza ni guía esta salida.</div>
          <p style={{ margin: "10px 0 0" }}>
            {reportada ? <span className="mut">Gracias. Revisaremos esta quedada.</span>
              : <button className="link" onClick={() => setReportada(true)}>Reportar quedada o usuario</button>}
          </p>
        </div>

        <div className="card pad">
          <h2 style={{ fontSize: 24 }}>Apuntados</h2>
          {q.apuntados.map((k) => (
            <div className="com" key={k}>
              <Avatar id={k} />
              <div><b>{USUARIOS[k].nombre}</b> <EtiquetaNivel nivel={nivelDe(k)} />{k === q.organiza && <div className="mut">Organiza</div>}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card pad sec">
        <h2 style={{ fontSize: 24 }}>Chat del grupo</h2>
        {dentro ? (
          <>
            <div>
              {q.chat.length ? q.chat.map((c, i) => (
                <div className="com" key={i}><Avatar id={c.autor} /><div><b>{USUARIOS[c.autor].nombre}</b><div>{c.texto}</div></div></div>
              )) : <p className="mut">Aún no hay mensajes. Saluda al grupo.</p>}
            </div>
            <form className="add" onSubmit={enviar}>
              <input value={mensaje} onChange={(e) => setMensaje(e.target.value)} placeholder="Escribe al grupo" aria-label="Mensaje" />
              <button className="btn">Enviar</button>
            </form>
          </>
        ) : <p className="mut" style={{ margin: 0 }}>Apúntate para ver el chat del grupo y organizar coches y horarios.</p>}
      </div>
    </>
  );
}
