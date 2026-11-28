"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar } from "./Basicos";
import { useEstado } from "./Estado";
import { Logo } from "./Graficos";

const IconoCampana = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M6 9a6 6 0 0 1 12 0c0 6 3 7 3 7H3s3-1 3-7" />
    <path d="M10 20a2 2 0 0 0 4 0" />
  </svg>
);

function seccion(ruta: string) {
  if (ruta.startsWith("/quedadas")) return "quedadas";
  if (ruta.startsWith("/perfil") || ruta.startsWith("/entrar")) return "perfil";
  return "inicio";
}

export function Cabecera() {
  const ruta = usePathname();
  const actual = seccion(ruta);
  const { avisos, marcarAvisosLeidos, abrirSubir, usuario, yo, conectado, cargando } = useEstado();
  const sinCuenta = conectado && !yo && !cargando;
  const [panel, setPanel] = useState(false);
  const nuevos = avisos.filter((a) => a.nuevo).length;

  // Al abrir el panel guardamos qué avisos eran nuevos (para resaltarlos) y los marcamos como leídos.
  const [resaltados, setResaltados] = useState<boolean[]>([]);
  const alternarPanel = () => {
    if (!panel) {
      setResaltados(avisos.map((a) => a.nuevo));
      marcarAvisosLeidos();
    }
    setPanel(!panel);
  };

  useEffect(() => setPanel(false), [ruta]);
  useEffect(() => {
    if (!panel) return;
    const cerrar = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest("#np,[data-bell]")) setPanel(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setPanel(false);
    document.addEventListener("click", cerrar);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("click", cerrar);
      document.removeEventListener("keydown", esc);
    };
  }, [panel]);

  const enlace = (href: string, id: string, texto: string) => (
    <Link href={href} className={actual === id ? "on" : ""} aria-current={actual === id ? "page" : undefined}>
      {texto}
    </Link>
  );

  return (
    <>
      <header className="top">
        <Link className="logo" href="/"><Logo />Cordada</Link>
        <nav className="nav" aria-label="Principal">
          {enlace("/", "inicio", "Inicio")}
          {enlace("/quedadas", "quedadas", "Quedadas")}
          {enlace("/perfil", "perfil", "Mi perfil")}
        </nav>
        {sinCuenta ? (
          <Link className="btn" href="/entrar">Entrar</Link>
        ) : (
          <>
            <button className="bell" data-bell aria-label="Avisos" aria-expanded={panel} onClick={alternarPanel}>
              <IconoCampana />
              {nuevos > 0 && <span className="badge">{nuevos}</span>}
            </button>
            <button className="btn" id="subir" onClick={() => abrirSubir(true)}>Subir actividad</button>
          </>
        )}
      </header>

      <div id="np" role="dialog" aria-label="Avisos" className={panel ? "on" : ""}>
        <div className="pad"><h2 style={{ fontSize: 24 }}>Avisos</h2></div>
        {avisos.length === 0 && (
          <p className="mut pad" style={{ margin: 0, paddingTop: 0 }}>Aquí verás quién comenta tus actividades, les da cumbre o empieza a seguirte.</p>
        )}
        {avisos.map((a, i) => (
          <Link key={a.id ?? i} href={a.enlace} className={resaltados[i] ? "new" : ""}>
            <Avatar id={a.quien} />
            <span>
              <b>{usuario(a.quien).nombre}</b> {a.texto}
              <br />
              <span className="mut">{a.cuando}</span>
            </span>
          </Link>
        ))}
      </div>

      <nav className="tabs" aria-label="Principal (móvil)">
        <Link href="/" className={actual === "inicio" ? "on" : ""}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 20 10 6l4 7 3-4 4 11z" /></svg>
          Inicio
        </Link>
        <Link href="/quedadas" className={actual === "quedadas" ? "on" : ""}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="8" cy="8" r="3" /><circle cx="16" cy="9" r="3" /><path d="M2 20c1-4 4-6 6-6s5 2 6 6M13 15c3 0 6 1 8 5" /></svg>
          Quedadas
        </Link>
        <button className="plus" aria-label="Subir actividad" onClick={() => abrirSubir(true)}>
          <span>+</span>Subir
        </button>
        <button data-bell onClick={alternarPanel} aria-label="Avisos">
          <IconoCampana />
          Avisos
          {nuevos > 0 && <span className="badge" style={{ right: "22%" }}>{nuevos}</span>}
        </button>
        <Link href={sinCuenta ? "/entrar" : "/perfil"} className={actual === "perfil" ? "on" : ""}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1-5 5-7 8-7s7 2 8 7" /></svg>
          {sinCuenta ? "Entrar" : "Perfil"}
        </Link>
      </nav>
    </>
  );
}
