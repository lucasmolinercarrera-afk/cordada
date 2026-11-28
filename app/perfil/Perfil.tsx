"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { CUMBRES, DESNIVEL_MES, LOGROS, NIVELES, type Actividad, type Nivel } from "@/lib/datos";
import { nombreMes, num } from "@/lib/formato";
import { Avatar } from "@/components/Basicos";
import { Dialogo } from "@/components/Dialogo";
import { useEstado } from "@/components/Estado";
import { Cordillera } from "@/components/Graficos";
import { TarjetaActividad } from "@/components/TarjetaActividad";

const IconoCumbre = ({ h }: { h: number }) => {
  const x = 22 + (h % 10), y = 46 - Math.min(40, h / 90);
  return (
    <svg viewBox="0 0 64 48" aria-hidden="true">
      <path d={`M2 46 ${x} ${y} 44 30l18 16z`} fill="var(--slate2)" />
      <path d={`M${x} ${y}l6 10-5-2-4 4z`} fill="#fff" />
    </svg>
  );
};

type Logro = { titulo: string; detalle: string; conseguido: boolean; verificado: boolean };

/** Logros que se calculan solos a partir de tus actividades. */
function calcularLogros(mias: Actividad[]): Logro[] {
  const tresmil = [...mias].reverse().find((a) => a.altura >= 3000);
  const cumbres = new Set(mias.map((a) => a.cumbre.trim().toLowerCase()).filter(Boolean)).size;
  const desnivel = mias.reduce((s, a) => s + a.desnivel, 0);
  const invernal = [...mias].reverse().find((a) => {
    const m = a.creado ? new Date(a.creado).getMonth() : -1;
    return (m >= 11 || m <= 2) && (a.terreno.includes("Nieve") || a.terreno.includes("Hielo"));
  });
  const v = { verificado: true };
  return [
    { titulo: "Primera salida", detalle: mias.length ? "Ya has subido tu primera actividad" : "Sube tu primera actividad", conseguido: mias.length > 0, ...v },
    { titulo: "Primer tresmil", detalle: tresmil ? `${tresmil.cumbre || "Cumbre"}, ${num(tresmil.altura)} m` : "Sube a una cumbre de más de 3.000 m", conseguido: !!tresmil, ...v },
    { titulo: "Primera salida invernal", detalle: invernal ? `${invernal.cumbre || invernal.titulo} con nieve o hielo` : "Una salida con nieve o hielo entre diciembre y marzo", conseguido: !!invernal, ...v },
    { titulo: "10 cumbres", detalle: cumbres >= 10 ? `${cumbres} cumbres distintas` : `Llevas ${cumbres} de 10`, conseguido: cumbres >= 10, ...v },
    { titulo: "10 salidas", detalle: mias.length >= 10 ? `${mias.length} salidas` : `Llevas ${mias.length} de 10`, conseguido: mias.length >= 10, ...v },
    { titulo: "50.000 m de desnivel", detalle: desnivel >= 50000 ? `${num(desnivel)} m acumulados` : `Llevas ${num(desnivel)} m`, conseguido: desnivel >= 50000, ...v },
  ];
}

function EditarPerfil({ abierto, alCerrar }: { abierto: boolean; alCerrar: () => void }) {
  const { yo, usuario, editarPerfil } = useEstado();
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const u = yo ? usuario(yo) : null;
  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setGuardando(true);
    const r = await editarPerfil({ nombre: String(f.get("nombre")).trim().slice(0, 60), zona: String(f.get("zona")).trim().slice(0, 60) });
    setGuardando(false);
    if (r) setError(r);
    else alCerrar();
  };
  return (
    <Dialogo abierto={abierto} alCerrar={alCerrar} etiqueta="Editar perfil">
      {u && (
        <form className="dlg" onSubmit={enviar} key={u.nombre + u.zona}>
          <h2 style={{ fontSize: 30 }}>Editar perfil</h2>
          <label>Nombre<input name="nombre" required maxLength={60} defaultValue={u.nombre} /></label>
          <label>Zona<input name="zona" maxLength={60} defaultValue={u.zona} placeholder="Por ejemplo: Zaragoza" /></label>
          {error && <div className="alert" role="alert">{error}</div>}
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button type="button" className="btn ghost" onClick={alCerrar}>Cancelar</button>
            <button className="btn" disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</button>
          </div>
        </form>
      )}
    </Dialogo>
  );
}

export function Perfil() {
  const { actividades, miNivel, ponerNivel, siguiendo, seguidores, conectado, cargando, yo, usuario, salir } = useEstado();
  const [editar, setEditar] = useState(false);

  if (conectado && !yo) {
    if (cargando) return <div className="card pad mut">Cargando…</div>;
    return (
      <div className="card pad">
        <h1 style={{ fontSize: 32, marginBottom: 8 }}>Tu perfil</h1>
        <p>Entra en tu cuenta para ver tu perfil, tus logros y tus actividades.</p>
        <Link className="btn" href="/entrar">Crear cuenta o entrar</Link>
      </div>
    );
  }

  const id = yo!;
  const u = usuario(id);
  const mias = actividades.filter((a) => a.autor === id);
  const año = new Date().getFullYear();
  const esteAño = mias.filter((a) => a.creado && new Date(a.creado).getFullYear() === año);

  // Con datos reales todo sale de tus actividades; si no, de los datos de ejemplo.
  const logros = conectado ? calcularLogros(mias) : LOGROS;
  const coleccion = conectado
    ? [...new Map(mias.filter((a) => a.cumbre).map((a) => [a.cumbre.trim().toLowerCase(), { nombre: a.cumbre, altura: a.altura, conseguida: true }])).values()]
      .sort((a, b) => b.altura - a.altura)
    : CUMBRES;
  const meses: [string, number][] = conectado
    ? Array.from({ length: 6 }, (_, i) => {
        const d = new Date();
        d.setDate(1);
        d.setMonth(d.getMonth() - 5 + i);
        const suma = mias.filter((a) => {
          const c = a.creado ? new Date(a.creado) : null;
          return c && c.getMonth() === d.getMonth() && c.getFullYear() === d.getFullYear();
        }).reduce((s, a) => s + a.desnivel, 0);
        return [nombreMes(d.getMonth()), suma];
      })
    : DESNIVEL_MES;
  const maxMes = Math.max(1, ...meses.map(([, v]) => v));
  const totalActividades = conectado ? mias.length : mias.length + 36;
  const desde = u.desde ? new Date(u.desde) : null;
  const subtitulo = conectado
    ? [u.zona, desde && `En Cordada desde ${nombreMes(desde.getMonth())} ${desde.getFullYear()}`, `Nivel ${NIVELES[miNivel]}`].filter(Boolean).join(" · ")
    : `${u.zona} · Montañero desde 2019 · Nivel ${NIVELES[miNivel]}`;

  return (
    <>
      <section className="hero">
        <Cordillera />
        <div className="txt">
          <h1>{u.nombre}</h1>
          <div style={{ opacity: 0.85 }}>{subtitulo}</div>
          <div className="social">
            <span><b>{totalActividades}</b> actividades</span>
            <span><b>{seguidores}</b> seguidores</span>
            <span><b>{siguiendo.length}</b> siguiendo</span>
          </div>
        </div>
      </section>
      <div className="prof-head">
        <Avatar id={id} style={{ width: 96, height: 96, fontSize: 34 }} />
        <div style={{ paddingTop: 44, display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="btn ghost" onClick={() => setEditar(true)} disabled={!conectado}>Editar perfil</button>
          {conectado && <button className="btn ghost" onClick={salir}>Salir</button>}
        </div>
      </div>
      {conectado && <EditarPerfil abierto={editar} alCerrar={() => setEditar(false)} />}

      <div className="card pad sec">
        <h2 style={{ fontSize: 24, marginBottom: 10 }}>Mi nivel</h2>
        <div className="seg" role="group" aria-label="Nivel">
          {NIVELES.map((l, i) => (
            <button key={l} className={miNivel === i ? "on" : ""} aria-pressed={miNivel === i} onClick={() => ponerNivel(i as Nivel)}>{l}</button>
          ))}
        </div>
        <p className="mut" style={{ margin: "10px 0 0" }}>Lo eliges tú. Los logros verificados salen de tus actividades, así los demás ven tu experiencia real.</p>
      </div>

      <div className="sec">
        <h2 style={{ fontSize: 28, marginBottom: 12 }}>Logros</h2>
        <div className="logros">
          {logros.map((l) => (
            <div key={l.titulo} className={`card logro ${l.conseguido ? "" : "no"}`}>
              <svg viewBox="0 0 52 52" width="52" height="52" aria-hidden="true">
                <path d="M26 3 46 14v24L26 49 6 38V14z" fill={l.conseguido ? "#e0432f" : "var(--soft)"} stroke="var(--slate2)" strokeWidth="2" />
                <path d="M14 36l9-14 5 7 3-4 7 11z" fill="#fff" opacity={l.conseguido ? 1 : 0.5} />
              </svg>
              <div>
                <b>{l.titulo}</b><span className="mut">{l.detalle}</span>
                {l.conseguido && l.verificado && <div className="ver">✓ Verificado por tus actividades</div>}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="big-stats">
        <div className="card"><b>{coleccion.filter((c) => c.conseguida).length}</b><span className="mut">Cumbres conseguidas</span></div>
        <div className="card"><b>{num(conectado ? esteAño.reduce((s, a) => s + a.desnivel, 0) : 43820)} m</b><span className="mut">Desnivel este año</span></div>
        <div className="card"><b>{conectado ? esteAño.length : totalActividades}</b><span className="mut">Salidas este año</span></div>
        <div className="card"><b>{conectado ? coleccion.filter((c) => c.altura >= 3000).length : 2}</b><span className="mut">Tresmiles</span></div>
      </div>

      <div className="sec">
        <h2>Mi colección de cumbres</h2>
        {coleccion.length ? (
          <div className="peaks">
            {coleccion.map((c) => (
              <div key={c.nombre} className={`card peak ${c.conseguida ? "" : "no"}`}>
                <IconoCumbre h={c.altura} />
                <b>{c.nombre}</b>
                <span className="mut">{c.altura ? `${num(c.altura)} m · ` : ""}{c.conseguida ? "Conseguida" : "Pendiente"}</span>
              </div>
            ))}
          </div>
        ) : <p className="mut">Cuando subas actividades con cumbre, aparecerán aquí.</p>}
      </div>

      <div className="two sec">
        <div className="card pad months">
          <h2 style={{ fontSize: 24, marginBottom: 8 }}>Desnivel por mes</h2>
          {meses.map(([m, v]) => (
            <div className="r" key={m}><span>{m}</span><div className="t"><i style={{ width: `${(v / maxMes) * 100}%` }} /></div><span className="n">{num(v)} m</span></div>
          ))}
        </div>
        <div>
          <h2 style={{ fontSize: 24, marginBottom: 8 }}>Mis actividades</h2>
          <div className="feed">
            {mias.length ? mias.map((a) => <TarjetaActividad key={a.id} a={a} />)
              : <div className="card pad mut">Todavía no has subido ninguna actividad.</div>}
          </div>
        </div>
      </div>
    </>
  );
}
