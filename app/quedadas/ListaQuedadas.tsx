"use client";
import Link from "next/link";
import { useState } from "react";
import { NIVELES, YO, type Quedada } from "@/lib/datos";
import { num, partesFecha } from "@/lib/formato";
import { EtiquetaNivel } from "@/components/Basicos";
import { useEstado } from "@/components/Estado";
import { CrearQuedada } from "./CrearQuedada";

/** Fecha de hoy + n días, en formato AAAA-MM-DD. */
function dentroDe(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function TarjetaQuedada({ q }: { q: Quedada }) {
  const { miNivel, usuario } = useEstado();
  const [d, n, m] = partesFecha(q.fecha);
  const llena = q.apuntados.length >= q.plazas;
  const dentro = q.apuntados.includes(YO);
  return (
    <article className="card pad q">
      <div className="date"><span>{d}</span><b>{n}</b><span>{m} · {q.hora}</span></div>
      <div>
        <h3><Link href={`/quedadas/${q.id}`}>{q.montana} · {num(q.altura)} m</Link></h3>
        <div className="mut">{q.zona} · Salida desde {q.salida}</div>
        <div className="chips">
          <span className="chip">Nivel recomendado: {NIVELES[q.nivel]}</span>
          {q.nivel > miNivel && <span className="chip warn">Por encima de tu nivel</span>}
          {dentro && <span className="chip snow">Te has apuntado</span>}
        </div>
        <div className="seats"><i style={{ width: `${Math.min(100, (q.apuntados.length / q.plazas) * 100)}%` }} /></div>
        <div className="mut">{q.apuntados.length} de {q.plazas} plazas{llena ? " · Completa" : ""} · Organiza {usuario(q.organiza).nombre}</div>
        <div style={{ marginTop: 10 }}><Link className="btn ghost" href={`/quedadas/${q.id}`}>Ver quedada</Link></div>
      </div>
    </article>
  );
}

export function ListaQuedadas() {
  const { quedadas, miNivel, conectado } = useEstado();
  const [zona, setZona] = useState("");
  const [fecha, setFecha] = useState("");
  const [nivel, setNivel] = useState("");
  const [crear, setCrear] = useState(false);

  const zonas = [...new Set(quedadas.map((q) => q.zona))];
  const limite = fecha === "semana" ? dentroDe(7) : fecha === "dos" ? dentroDe(14) : fecha === "mes" ? dentroDe(31) : "";
  const lista = quedadas
    .filter((q) => (!zona || q.zona === zona) && (nivel === "" || q.nivel === Number(nivel)) && (!limite || q.fecha <= limite))
    .sort((a, b) => (a.fecha < b.fecha ? -1 : 1));

  return (
    <div className="grid">
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
          <div>
            <h1 style={{ fontSize: 40 }}>Quedadas abiertas</h1>
            {conectado && <span className="chip warn">De ejemplo: pronto serán reales</span>}
          </div>
          <button className="btn" onClick={() => setCrear(true)}>Crear quedada</button>
        </div>
        <div className="qf">
          <label>Zona
            <select value={zona} onChange={(e) => setZona(e.target.value)}>
              <option value="">Todas las zonas</option>
              {zonas.map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
          </label>
          <label>Fecha
            <select value={fecha} onChange={(e) => setFecha(e.target.value)}>
              <option value="">Cualquier fecha</option>
              <option value="semana">Próximos 7 días</option>
              <option value="dos">Próximas dos semanas</option>
              <option value="mes">Próximo mes</option>
            </select>
          </label>
          <label>Nivel
            <select value={nivel} onChange={(e) => setNivel(e.target.value)}>
              <option value="">Cualquier nivel</option>
              {NIVELES.map((l, i) => <option key={l} value={i}>{l}</option>)}
            </select>
          </label>
        </div>
        <div className="feed">
          {lista.length ? lista.map((q) => <TarjetaQuedada key={q.id} q={q} />)
            : <div className="card pad">No hay quedadas con estos filtros. Prueba con otra zona o crea la tuya.</div>}
        </div>
      </div>
      <aside className="rail">
        <div className="card pad">
          <h2>Cómo funcionan</h2>
          <p style={{ margin: 0 }}>Cualquiera puede publicar una salida con fecha, montaña, nivel recomendado y plazas. Quien se apunta entra en el chat del grupo para organizar coches y horarios.</p>
          <div className="info">Cada persona es responsable de su seguridad. Cordada pone en contacto, pero no organiza ni guía las salidas.</div>
        </div>
        <div className="card pad">
          <h2>Tu nivel</h2>
          <p style={{ margin: 0 }}><EtiquetaNivel nivel={miNivel} /> <span className="mut">Te avisaremos si una salida está por encima.</span></p>
          <Link href="/perfil" className="mut">Cambiar en tu perfil</Link>
        </div>
      </aside>
      <CrearQuedada abierto={crear} alCerrar={() => setCrear(false)} />
    </div>
  );
}
