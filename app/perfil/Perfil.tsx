"use client";
import { CUMBRES, DESNIVEL_MES, LOGROS, NIVELES, USUARIOS, YO, type Nivel } from "@/lib/datos";
import { num } from "@/lib/formato";
import { Avatar } from "@/components/Basicos";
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

export function Perfil() {
  const { actividades, miNivel, ponerNivel, siguiendo } = useEstado();
  const yo = USUARIOS[YO];
  const mias = actividades.filter((a) => a.autor === YO);
  const conseguidas = CUMBRES.filter((c) => c.conseguida).length;
  const maxMes = Math.max(...DESNIVEL_MES.map(([, v]) => v));

  return (
    <>
      <section className="hero">
        <Cordillera />
        <div className="txt">
          <h1>{yo.nombre}</h1>
          <div style={{ opacity: 0.85 }}>{yo.zona} · Montañero desde 2019 · Nivel {NIVELES[miNivel]}</div>
          <div className="social">
            <span><b>{mias.length + 36}</b> actividades</span>
            <span><b>128</b> seguidores</span>
            <span><b>{siguiendo.length}</b> siguiendo</span>
          </div>
        </div>
      </section>
      <div className="prof-head">
        <Avatar id={YO} style={{ width: 96, height: 96, fontSize: 34 }} />
        <div style={{ paddingTop: 44 }}><button className="btn ghost">Editar perfil</button></div>
      </div>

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
          {LOGROS.map((l) => (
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
        <div className="card"><b>{conseguidas}</b><span className="mut">Cumbres conseguidas</span></div>
        <div className="card"><b>{num(43820)} m</b><span className="mut">Desnivel este año</span></div>
        <div className="card"><b>{mias.length + 36}</b><span className="mut">Salidas este año</span></div>
        <div className="card"><b>2</b><span className="mut">Tresmiles</span></div>
      </div>

      <div className="sec">
        <h2>Mi colección de cumbres</h2>
        <div className="peaks">
          {CUMBRES.map((c) => (
            <div key={c.nombre} className={`card peak ${c.conseguida ? "" : "no"}`}>
              <IconoCumbre h={c.altura} />
              <b>{c.nombre}</b>
              <span className="mut">{num(c.altura)} m · {c.conseguida ? "Conseguida" : "Pendiente"}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="two sec">
        <div className="card pad months">
          <h2 style={{ fontSize: 24, marginBottom: 8 }}>Desnivel por mes</h2>
          {DESNIVEL_MES.map(([m, v]) => (
            <div className="r" key={m}><span>{m}</span><div className="t"><i style={{ width: `${(v / maxMes) * 100}%` }} /></div><span className="n">{num(v)} m</span></div>
          ))}
        </div>
        <div>
          <h2 style={{ fontSize: 24, marginBottom: 8 }}>Mis actividades</h2>
          <div className="feed">{mias.map((a) => <TarjetaActividad key={a.id} a={a} />)}</div>
        </div>
      </div>
    </>
  );
}
