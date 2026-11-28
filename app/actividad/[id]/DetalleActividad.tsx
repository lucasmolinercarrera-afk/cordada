"use client";
import Link from "next/link";
import { USUARIOS } from "@/lib/datos";
import { km, num } from "@/lib/formato";
import { Avatar, Terreno, TextoRico } from "@/components/Basicos";
import { useEstado } from "@/components/Estado";
import { FormComentario } from "@/components/FormComentario";
import { Cordillera, Fotos, MapaRuta } from "@/components/Graficos";
import { PerfilGrande } from "@/components/PerfilGrande";

export function DetalleActividad({ id }: { id: number }) {
  const { actividades, darCumbre } = useEstado();
  const a = actividades.find((x) => x.id === id);
  if (!a) {
    return (
      <div className="card pad">
        <h1 style={{ fontSize: 32 }}>No encontramos esta actividad</h1>
        <p>Puede que se haya borrado. <Link href="/">Volver al inicio</Link></p>
      </div>
    );
  }
  const u = USUARIOS[a.autor];
  return (
    <>
      <Link className="back" href="/">← Volver al inicio</Link>
      <section className="hero" style={{ marginTop: 6 }}>
        <Cordillera />
        <div className="txt"><div style={{ opacity: 0.85 }}>{u.nombre} · {a.cuando}</div><h1>{a.titulo}</h1></div>
      </section>
      <div className="big-stats">
        <div className="card"><b>{num(a.altura)} m</b><span className="mut">{a.cumbre}</span></div>
        <div className="card"><b>{num(a.desnivel)} m</b><span className="mut">Desnivel positivo</span></div>
        <div className="card"><b>{km(a.km)} km</b><span className="mut">Distancia</span></div>
        <div className="card"><b>{a.tiempo}</b><span className="mut">Tiempo total</span></div>
      </div>
      {a.fotos.length > 0 && (
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="pad"><h2 style={{ fontSize: 24 }}>Fotos</h2></div>
          <Fotos a={a} grande />
        </div>
      )}
      <div className="card">
        <div className="pad"><h2 style={{ fontSize: 24 }}>Perfil de desnivel</h2></div>
        <PerfilGrande a={a} />
      </div>
      <div className="two sec">
        <div className="card">
          <div className="pad"><h2 style={{ fontSize: 24 }}>Recorrido</h2></div>
          <MapaRuta a={a} alto={260} />
        </div>
        <div className="card pad">
          <h2 style={{ fontSize: 24 }}>Estado del terreno</h2>
          <p className="mut" style={{ margin: "4px 0 0" }}>Marcado por {u.nombre} al terminar la ruta.</p>
          <div className="chips"><Terreno lista={a.terreno} /></div>
          <p><TextoRico texto={a.texto} /></p>
          <p className="mut" style={{ margin: 0 }}>Dificultad: <b>{a.dificultad}</b></p>
          <div className="bar" style={{ padding: "8px 0 0", marginTop: 12 }}>
            <button className={a.cumbreMia ? "on" : ""} aria-pressed={a.cumbreMia} onClick={() => darCumbre(a.id)}>▲ Cumbre · {a.cumbres}</button>
          </div>
        </div>
      </div>
      <div className="card pad sec">
        <h2 style={{ fontSize: 24 }}>Comentarios</h2>
        <div>
          {a.comentarios.length ? a.comentarios.map((c, i) => (
            <div className="com" key={i}><Avatar id={c.autor} /><div><b>{USUARIOS[c.autor].nombre}</b><div><TextoRico texto={c.texto} /></div></div></div>
          )) : <p className="mut">Nadie ha comentado todavía. Sé la primera persona.</p>}
        </div>
        <FormComentario actividad={a.id} />
      </div>
    </>
  );
}
