"use client";
// Estado de la app mientras usamos datos de ejemplo.
// Todo vive en la memoria del navegador: al recargar la página vuelve a empezar.
// Cuando conectemos Supabase, estas acciones guardarán en la base de datos.
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import {
  ACTIVIDADES, AVISOS, QUEDADAS, SIGUIENDO, USUARIOS, YO,
  type Actividad, type Aviso, type Nivel, type Quedada,
} from "@/lib/datos";

type Estado = {
  miNivel: Nivel;
  ponerNivel: (n: Nivel) => void;
  nivelDe: (id: string) => Nivel;
  siguiendo: string[];
  alternarSeguir: (id: string) => void;
  actividades: Actividad[];
  darCumbre: (id: number) => void;
  comentar: (id: number, texto: string) => void;
  publicarActividad: (a: Omit<Actividad, "id" | "autor" | "cumbres" | "cumbreMia" | "dieronCumbre" | "comentarios" | "cuando">) => number;
  quedadas: Quedada[];
  apuntarme: (id: number) => void;
  desapuntarme: (id: number) => void;
  escribirGrupo: (id: number, texto: string) => void;
  crearQuedada: (q: Omit<Quedada, "id" | "organiza" | "apuntados" | "chat">) => number;
  avisos: Aviso[];
  marcarAvisosLeidos: () => void;
  subirAbierto: boolean;
  abrirSubir: (abierto: boolean) => void;
};

const Ctx = createContext<Estado | null>(null);

export function useEstado() {
  const e = useContext(Ctx);
  if (!e) throw new Error("useEstado debe usarse dentro de <ProveedorEstado>");
  return e;
}

const nuevoId = () => Date.now() % 1_000_000;

export function ProveedorEstado({ children }: { children: ReactNode }) {
  const [miNivel, ponerNivel] = useState<Nivel>(USUARIOS[YO].nivel);
  const [siguiendo, setSiguiendo] = useState<string[]>(SIGUIENDO);
  const [actividades, setActividades] = useState<Actividad[]>(ACTIVIDADES);
  const [quedadas, setQuedadas] = useState<Quedada[]>(QUEDADAS);
  const [avisos, setAvisos] = useState<Aviso[]>(AVISOS);
  const [subirAbierto, abrirSubir] = useState(false);

  const valor = useMemo<Estado>(() => {
    const cambiarActividad = (id: number, f: (a: Actividad) => Actividad) =>
      setActividades((l) => l.map((a) => (a.id === id ? f(a) : a)));
    const cambiarQuedada = (id: number, f: (q: Quedada) => Quedada) =>
      setQuedadas((l) => l.map((q) => (q.id === id ? f(q) : q)));
    return {
      miNivel,
      ponerNivel,
      nivelDe: (id) => (id === YO ? miNivel : USUARIOS[id]?.nivel ?? 0),
      siguiendo,
      alternarSeguir: (id) =>
        setSiguiendo((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])),
      actividades,
      darCumbre: (id) =>
        cambiarActividad(id, (a) => ({ ...a, cumbreMia: !a.cumbreMia, cumbres: a.cumbres + (a.cumbreMia ? -1 : 1) })),
      comentar: (id, texto) =>
        cambiarActividad(id, (a) => ({ ...a, comentarios: [...a.comentarios, { autor: YO, texto }] })),
      publicarActividad: (datos) => {
        const id = nuevoId();
        setActividades((l) => [
          { ...datos, id, autor: YO, cuando: "Ahora mismo", cumbres: 0, cumbreMia: false, dieronCumbre: [], comentarios: [] },
          ...l,
        ]);
        return id;
      },
      quedadas,
      apuntarme: (id) =>
        cambiarQuedada(id, (q) =>
          q.apuntados.includes(YO) || q.apuntados.length >= q.plazas ? q : { ...q, apuntados: [...q.apuntados, YO] }),
      desapuntarme: (id) => cambiarQuedada(id, (q) => ({ ...q, apuntados: q.apuntados.filter((k) => k !== YO) })),
      escribirGrupo: (id, texto) => cambiarQuedada(id, (q) => ({ ...q, chat: [...q.chat, { autor: YO, texto }] })),
      crearQuedada: (datos) => {
        const id = nuevoId();
        setQuedadas((l) => [...l, { ...datos, id, organiza: YO, apuntados: [YO], chat: [] }]);
        return id;
      },
      avisos,
      marcarAvisosLeidos: () => setAvisos((l) => l.map((a) => ({ ...a, nuevo: false }))),
      subirAbierto,
      abrirSubir,
    };
  }, [miNivel, siguiendo, actividades, quedadas, avisos, subirAbierto]);

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}
