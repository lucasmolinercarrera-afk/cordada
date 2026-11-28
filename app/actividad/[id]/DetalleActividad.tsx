"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { km, num } from "@/lib/formato";
import { Avatar, Terreno, TextoRico } from "@/components/Basicos";
import { useEstado } from "@/components/Estado";
import { FormComentario } from "@/components/FormComentario";
import { Cordillera, Fotos, MapaRuta } from "@/components/Graficos";
import { PerfilGrande } from "@/components/PerfilGrande";

export function DetalleActividad({ id }: { id: number }) {
  const { actividades, darCumbre, usuario, cargarActividad, borrarActividad, cargando, yo } = useEstado();
  const router = useRouter();
  const [buscando, setBuscando] = useState(true);
  const [confirmar, setConfirmar] = useState(false);
  const a = actividades.find((x) => x.id === id);

  useEffect(() => {
    if (cargando) return;
    cargarActividad(id).finally(() => setBuscando(false));
  }, [id, cargando, cargarActividad]);

  if (!a) {
    if (cargando || buscando) return <div className="card pad mut">Cargando…</div>;
    return (
      <div className="card pad">
        <h1 style={{ fontSize: 32 }}>No encontramos esta actividad</h1>
        <p>Puede que se haya borrado. <Link href="/">Volver al inicio</Link></p>
      </div>
    );
  }
  const u = usuario(a.autor);
  const mia = !!yo && a.autor === yo;
  const datos: [string, string][] = [];
  if (a.altura) datos.push([`${num(a.altura)} m`, a.cumbre || "Altura"]);
  if (a.desnivel) datos.push([`${num(a.desnivel)} m`, "Desnivel positivo"]);
  if (a.km) datos.push([`${km(a.km)} km`, "Distancia"]);
  if (a.tiempo) datos.push([a.tiempo, "Tiempo total"]);

  const borrar = async () => {
    if (await borrarActividad(a.id)) router.push("/perfil");
  };

  return (
    <>
      <Link className="back" href="/">← Volver al inicio</Link>
      <section className="hero" style={{ marginTop: 6 }}>
        <Cordillera />
        <div className="txt"><div style={{ opacity: 0.85 }}>{u.nombre} · {a.cuando}</div><h1>{a.titulo}</h1></div>
      </section>
      {datos.length > 0 && (
        <div className="big-stats">
          {datos.map(([v, t]) => <div className="card" key={t}><b>{v}</b><span className="mut">{t}</span></div>)}
        </div>
      )}
      {(a.fotos.length > 0 || (a.imagenes?.length ?? 0) > 0) && (
        <div className="card" style={{ margin: "18px 0" }}>
          <div className="pad"><h2 style={{ fontSize: 24 }}>Fotos</h2></div>
          <Fotos a={a} grande />
        </div>
      )}
      {a.dibujo && (
        <>
          <div className="card">
            <div className="pad"><h2 style={{ fontSize: 24 }}>Perfil de desnivel</h2></div>
            <PerfilGrande a={a} />
          </div>
        </>
      )}
      <div className="two sec">
        {a.dibujo && (
          <div className="card">
            <div className="pad"><h2 style={{ fontSize: 24 }}>Recorrido</h2></div>
            <MapaRuta a={a} alto={260} />
          </div>
        )}
        <div className="card pad">
          <h2 style={{ fontSize: 24 }}>{a.terreno.length ? "Estado del terreno" : "Cómo fue"}</h2>
          {a.terreno.length > 0 && (
            <>
              <p className="mut" style={{ margin: "4px 0 0" }}>Marcado por {u.nombre} al terminar la ruta.</p>
              <div className="chips"><Terreno lista={a.terreno} /></div>
            </>
          )}
          {a.texto && <p><TextoRico texto={a.texto} /></p>}
          <p className="mut" style={{ margin: 0 }}>Dificultad: <b>{a.dificultad}</b></p>
          <div className="bar" style={{ padding: "8px 0 0", marginTop: 12 }}>
            <button className={a.cumbreMia ? "on" : ""} aria-pressed={a.cumbreMia} onClick={() => darCumbre(a.id)}>▲ Cumbre · {a.cumbres}</button>
          </div>
          {mia && (
            <p style={{ margin: "10px 0 0" }}>
              {confirmar ? (
                <span style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                  <span>¿Seguro? Se borrará con sus fotos y comentarios.</span>
                  <button className="btn" onClick={borrar}>Sí, borrar</button>
                  <button className="btn ghost" onClick={() => setConfirmar(false)}>Cancelar</button>
                </span>
              ) : <button className="link" onClick={() => setConfirmar(true)}>Borrar esta actividad</button>}
            </p>
          )}
        </div>
      </div>
      <div className="card pad sec">
        <h2 style={{ fontSize: 24 }}>Comentarios</h2>
        <div>
          {a.comentarios.length ? a.comentarios.map((c, i) => (
            <div className="com" key={i}><Avatar id={c.autor} /><div><b>{usuario(c.autor).nombre}</b><div><TextoRico texto={c.texto} /></div></div></div>
          )) : <p className="mut">Nadie ha comentado todavía. Sé la primera persona.</p>}
        </div>
        <FormComentario actividad={a.id} />
      </div>
    </>
  );
}
