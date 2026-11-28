"use client";
// Estado de la app.
// - Si Supabase está configurado (lib/supabase.ts), cuentas, perfiles, actividades, fotos,
//   cumbres, comentarios, seguidores y avisos son REALES y se guardan en la base de datos.
// - Si no, todo funciona con datos de ejemplo en memoria (útil para programar sin conexión).
// Las quedadas y los momentos todavía son de ejemplo en ambos casos.
import type { Session } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ACTIVIDADES, AVISOS, QUEDADAS, SIGUIENDO, USUARIOS, YO,
  type Actividad, type Aviso, type Nivel, type Quedada, type Usuario,
} from "@/lib/datos";
import { reducirFoto } from "@/lib/fotos";
import { duracion, haceCuanto } from "@/lib/formato";
import { BUCKET_FOTOS, conectado, supabase, urlFoto } from "@/lib/supabase";

export type NuevaActividad = {
  titulo: string;
  cumbre: string;
  altura: number | null;
  km: number | null;
  desnivel: number | null;
  minutos: number | null;
  dificultad: Actividad["dificultad"];
  terreno: string[];
  texto: string;
  archivos: File[];
};

type Estado = {
  conectado: boolean;
  cargando: boolean;
  /** id de la persona que usa la app ("me" con datos de ejemplo), o null si no ha entrado. */
  yo: string | null;
  usuario: (id: string) => Usuario;
  error: string | null;
  limpiarError: () => void;
  /** Si no ha entrado, la manda a la página de entrar y devuelve false. */
  necesitaCuenta: () => boolean;

  registrarse: (d: { email: string; password: string; nombre: string; zona: string; nivel: Nivel }) => Promise<string | null>;
  entrar: (email: string, password: string) => Promise<string | null>;
  recordarContrasena: (email: string) => Promise<string | null>;
  cambiarContrasena: (password: string) => Promise<string | null>;
  salir: () => Promise<void>;
  editarPerfil: (d: { nombre: string; zona: string }) => Promise<string | null>;

  miNivel: Nivel;
  ponerNivel: (n: Nivel) => void;
  nivelDe: (id: string) => Nivel;
  siguiendo: string[];
  seguidores: number;
  sugerencias: { id: string; motivo: string }[];
  alternarSeguir: (id: string) => void;

  actividades: Actividad[];
  cargarActividad: (id: number) => Promise<void>;
  darCumbre: (id: number) => void;
  comentar: (id: number, texto: string) => void;
  publicarActividad: (a: NuevaActividad) => Promise<number | null>;
  borrarActividad: (id: number) => Promise<boolean>;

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
const DESCONOCIDO: Usuario = { id: "?", nombre: "Alguien", inicial: "?", color: "#5d6a70", zona: "", nivel: 0 };
const CLAVE_AVISOS = "cordada-avisos-vistos";

// ---------- Traducir filas de la base de datos a lo que usa la web ----------

type FilaPerfil = { id: string; nombre: string; zona: string; nivel: number; color: string; creado: string };
type FilaActividad = {
  id: number; autor: string; titulo: string; cumbre: string; altura: number | null; km: number | null;
  desnivel: number | null; minutos: number | null; dificultad: Actividad["dificultad"]; terreno: string[];
  texto: string; fotos: string[]; creado: string;
  cumbres: { usuario: string }[];
  comentarios: { id: number; autor: string; texto: string; creado: string }[];
};

const SELECT_ACTIVIDAD = "*, cumbres(usuario), comentarios(id, autor, texto, creado)";

function aUsuario(p: FilaPerfil): Usuario {
  return {
    id: p.id, nombre: p.nombre, inicial: (p.nombre.trim()[0] || "?").toUpperCase(), color: p.color,
    zona: p.zona, nivel: p.nivel as Nivel, desde: p.creado,
  };
}

function aActividad(f: FilaActividad, yo: string | null): Actividad {
  const dieron = f.cumbres.map((c) => c.usuario);
  return {
    id: f.id, autor: f.autor, titulo: f.titulo, cumbre: f.cumbre, altura: f.altura ?? 0,
    cuando: haceCuanto(f.creado), creado: f.creado, km: Number(f.km ?? 0), desnivel: f.desnivel ?? 0,
    tiempo: duracion(f.minutos), dificultad: f.dificultad, terreno: f.terreno ?? [], texto: f.texto,
    semilla: f.id, fotos: [], imagenes: f.fotos.map(urlFoto), rutasFotos: f.fotos,
    cumbres: dieron.length, cumbreMia: !!yo && dieron.includes(yo),
    dieronCumbre: dieron.filter((u) => u !== yo).slice(0, 2),
    comentarios: [...f.comentarios].sort((a, b) => (a.creado < b.creado ? -1 : 1)).map((c) => ({ autor: c.autor, texto: c.texto })),
    dibujo: false,
  };
}

export function ProveedorEstado({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [sesion, setSesion] = useState<Session | null>(null);
  const [cargando, setCargando] = useState(conectado);
  const [error, setError] = useState<string | null>(null);
  const [perfiles, setPerfiles] = useState<Record<string, Usuario>>({});
  const [miNivelEjemplo, setMiNivelEjemplo] = useState<Nivel>(USUARIOS[YO].nivel);
  const [siguiendo, setSiguiendo] = useState<string[]>(conectado ? [] : SIGUIENDO);
  const [seguidores, setSeguidores] = useState(conectado ? 0 : 128);
  const [actividades, setActividades] = useState<Actividad[]>(conectado ? [] : ACTIVIDADES);
  const [quedadas, setQuedadas] = useState<Quedada[]>(QUEDADAS);
  const [avisos, setAvisos] = useState<Aviso[]>(conectado ? [] : AVISOS);
  const [subirAbierto, setSubirAbierto] = useState(false);

  const yo = conectado ? sesion?.user.id ?? null : YO;
  const fallo = useCallback((mensaje: string, e?: unknown) => {
    console.error(mensaje, e);
    setError(mensaje);
  }, []);

  // ---------- Sesión ----------
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSesion(data.session));
    const { data } = supabase.auth.onAuthStateChange((evento, s) => {
      setSesion(s);
      if (evento === "PASSWORD_RECOVERY") router.push("/entrar?modo=nueva");
    });
    return () => data.subscription.unsubscribe();
  }, [router]);

  // ---------- Carga de datos reales ----------
  const cargarTodo = useCallback(async () => {
    if (!supabase) return;
    const sb = supabase;
    const [pf, act, mias] = await Promise.all([
      sb.from("perfiles").select("*").order("creado").limit(1000),
      sb.from("actividades").select(SELECT_ACTIVIDAD).order("creado", { ascending: false }).limit(50),
      yo ? sb.from("actividades").select(SELECT_ACTIVIDAD).eq("autor", yo).order("creado", { ascending: false }).limit(300)
        : Promise.resolve({ data: [] as FilaActividad[], error: null }),
    ]);
    if (pf.error || act.error || mias.error) {
      fallo("No hemos podido cargar los datos. Revisa tu conexión y recarga la página.", pf.error || act.error || mias.error);
      setCargando(false);
      return;
    }
    setPerfiles(Object.fromEntries((pf.data as FilaPerfil[]).map((p) => [p.id, aUsuario(p)])));
    const todas = new Map<number, Actividad>();
    for (const f of [...(act.data as FilaActividad[]), ...(mias.data as FilaActividad[])]) todas.set(f.id, aActividad(f, yo));
    setActividades([...todas.values()].sort((a, b) => ((a.creado ?? "") < (b.creado ?? "") ? 1 : -1)));

    if (yo) {
      const [sg, ns] = await Promise.all([
        sb.from("seguidores").select("seguido").eq("seguidor", yo),
        sb.from("seguidores").select("seguidor", { count: "exact", head: true }).eq("seguido", yo),
      ]);
      setSiguiendo((sg.data ?? []).map((r: { seguido: string }) => r.seguido));
      setSeguidores(ns.count ?? 0);
      await cargarAvisos(yo);
    } else {
      setSiguiendo([]);
      setSeguidores(0);
      setAvisos([]);
    }
    setCargando(false);
  }, [yo, fallo]);

  async function cargarAvisos(uid: string) {
    if (!supabase) return;
    const sb = supabase;
    const vistos = localStorage.getItem(CLAVE_AVISOS) || "";
    const [com, cum, seg] = await Promise.all([
      sb.from("comentarios").select("id, autor, creado, actividad, actividades!inner(autor, titulo)")
        .eq("actividades.autor", uid).neq("autor", uid).order("creado", { ascending: false }).limit(15),
      sb.from("cumbres").select("usuario, creado, actividad, actividades!inner(autor, titulo)")
        .eq("actividades.autor", uid).neq("usuario", uid).order("creado", { ascending: false }).limit(15),
      sb.from("seguidores").select("seguidor, creado").eq("seguido", uid).order("creado", { ascending: false }).limit(15),
    ]);
    type ConActividad = { actividades: { titulo: string } | { titulo: string }[] };
    const titulo = (r: ConActividad) => (Array.isArray(r.actividades) ? r.actividades[0]?.titulo : r.actividades?.titulo) ?? "";
    const lista: (Aviso & { creado: string })[] = [
      ...((com.data ?? []) as unknown as ({ id: number; autor: string; creado: string; actividad: number } & ConActividad)[]).map((r) => ({
        id: `c${r.id}`, quien: r.autor, texto: `ha comentado en «${titulo(r)}»`, enlace: `/actividad/${r.actividad}`, creado: r.creado,
        nuevo: r.creado > vistos, cuando: haceCuanto(r.creado),
      })),
      ...((cum.data ?? []) as unknown as ({ usuario: string; creado: string; actividad: number } & ConActividad)[]).map((r) => ({
        id: `k${r.actividad}-${r.usuario}`, quien: r.usuario, texto: `ha dado cumbre a «${titulo(r)}»`, enlace: `/actividad/${r.actividad}`,
        creado: r.creado, nuevo: r.creado > vistos, cuando: haceCuanto(r.creado),
      })),
      ...((seg.data ?? []) as { seguidor: string; creado: string }[]).map((r) => ({
        id: `s${r.seguidor}`, quien: r.seguidor, texto: "ha empezado a seguirte", enlace: "/perfil", creado: r.creado,
        nuevo: r.creado > vistos, cuando: haceCuanto(r.creado),
      })),
    ];
    setAvisos(lista.sort((a, b) => (a.creado < b.creado ? 1 : -1)).slice(0, 20));
  }

  useEffect(() => {
    if (!conectado) return;
    cargarTodo();
  }, [cargarTodo]);

  // ---------- Valor que reciben todas las pantallas ----------
  const valor = useMemo<Estado>(() => {
    const sb = supabase;
    const cambiarActividad = (id: number, f: (a: Actividad) => Actividad) =>
      setActividades((l) => l.map((a) => (a.id === id ? f(a) : a)));
    const cambiarQuedada = (id: number, f: (q: Quedada) => Quedada) =>
      setQuedadas((l) => l.map((q) => (q.id === id ? f(q) : q)));

    const usuario = (id: string): Usuario => {
      if (conectado && id === YO && yo && perfiles[yo]) return { ...perfiles[yo], id: YO };
      return perfiles[id] ?? USUARIOS[id] ?? DESCONOCIDO;
    };
    const miNivel: Nivel = conectado ? (yo && perfiles[yo]?.nivel) || 0 : miNivelEjemplo;

    const necesitaCuenta = () => {
      if (yo) return true;
      router.push("/entrar");
      return false;
    };

    const errorAuth = (m: string) => {
      if (/Invalid login credentials/i.test(m)) return "El correo o la contraseña no son correctos.";
      if (/Email not confirmed/i.test(m)) return "Todavía no has confirmado tu correo. Busca el mensaje de Supabase en tu bandeja (o en spam).";
      if (/already registered|already exists/i.test(m)) return "Ya hay una cuenta con ese correo. Prueba a entrar.";
      if (/Password should be at least/i.test(m)) return "La contraseña tiene que tener al menos 6 caracteres.";
      if (/rate limit|too many/i.test(m)) return "Demasiados intentos seguidos. Espera unos minutos y vuelve a probar.";
      return "Algo ha fallado: " + m;
    };

    const sugerencias = conectado
      ? Object.values(perfiles).filter((p) => p.id !== yo && !siguiendo.includes(p.id)).slice(-5).reverse()
        .map((p) => ({ id: p.id, motivo: p.zona || "Nuevo en Cordada" }))
      : [{ id: "lau", motivo: "Te sigue" }, { id: "edu", motivo: "Amigo de Ana" }, { id: "sar", motivo: "Amigo de Ana" }];

    return {
      conectado,
      cargando,
      yo,
      usuario,
      error,
      limpiarError: () => setError(null),
      necesitaCuenta,

      registrarse: async ({ email, password, nombre, zona, nivel }) => {
        if (!sb) return "Las cuentas todavía no están activadas.";
        const { data, error: e } = await sb.auth.signUp({
          email, password, options: { data: { nombre, zona, nivel }, emailRedirectTo: location.origin },
        });
        if (e) return errorAuth(e.message);
        if (data.user && data.user.identities?.length === 0) return errorAuth("already registered");
        return data.session ? null : "CONFIRMAR";
      },
      entrar: async (email, password) => {
        if (!sb) return "Las cuentas todavía no están activadas.";
        const { error: e } = await sb.auth.signInWithPassword({ email, password });
        return e ? errorAuth(e.message) : null;
      },
      recordarContrasena: async (email) => {
        if (!sb) return "Las cuentas todavía no están activadas.";
        const { error: e } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/entrar?modo=nueva` });
        return e ? errorAuth(e.message) : null;
      },
      cambiarContrasena: async (password) => {
        if (!sb) return "Las cuentas todavía no están activadas.";
        const { error: e } = await sb.auth.updateUser({ password });
        return e ? errorAuth(e.message) : null;
      },
      salir: async () => {
        await sb?.auth.signOut();
        router.push("/");
      },
      editarPerfil: async ({ nombre, zona }) => {
        if (!sb || !yo) return "Tienes que entrar en tu cuenta.";
        const { error: e } = await sb.from("perfiles").update({ nombre, zona }).eq("id", yo);
        if (e) return "No se ha podido guardar. Vuelve a probar.";
        setPerfiles((p) => ({ ...p, [yo]: { ...p[yo], nombre, zona, inicial: (nombre.trim()[0] || "?").toUpperCase() } }));
        return null;
      },

      miNivel,
      ponerNivel: (n) => {
        if (!conectado) return setMiNivelEjemplo(n);
        if (!necesitaCuenta() || !sb || !yo) return;
        setPerfiles((p) => ({ ...p, [yo]: { ...p[yo], nivel: n } }));
        sb.from("perfiles").update({ nivel: n }).eq("id", yo).then(({ error: e }) => e && fallo("No se ha podido guardar tu nivel.", e));
      },
      nivelDe: (id) => (id === YO || id === yo ? miNivel : usuario(id).nivel),
      siguiendo,
      seguidores,
      sugerencias,
      alternarSeguir: (id) => {
        const sigo = siguiendo.includes(id);
        if (!conectado) return setSiguiendo((l) => (sigo ? l.filter((x) => x !== id) : [...l, id]));
        if (!necesitaCuenta() || !sb || !yo) return;
        setSiguiendo((l) => (sigo ? l.filter((x) => x !== id) : [...l, id]));
        const op = sigo
          ? sb.from("seguidores").delete().eq("seguidor", yo).eq("seguido", id)
          : sb.from("seguidores").insert({ seguidor: yo, seguido: id });
        op.then(({ error: e }) => {
          if (e) {
            fallo("No se ha podido guardar. Vuelve a probar.", e);
            setSiguiendo((l) => (sigo ? [...l, id] : l.filter((x) => x !== id)));
          }
        });
      },

      actividades,
      cargarActividad: async (id) => {
        if (!sb || actividades.some((a) => a.id === id)) return;
        const { data } = await sb.from("actividades").select(SELECT_ACTIVIDAD).eq("id", id).maybeSingle();
        if (data) setActividades((l) => (l.some((a) => a.id === id) ? l : [...l, aActividad(data as FilaActividad, yo)]));
      },
      darCumbre: (id) => {
        const a = actividades.find((x) => x.id === id);
        if (!a) return;
        const cambio = (x: Actividad) => ({ ...x, cumbreMia: !x.cumbreMia, cumbres: x.cumbres + (x.cumbreMia ? -1 : 1) });
        if (!conectado) return cambiarActividad(id, cambio);
        if (!necesitaCuenta() || !sb || !yo) return;
        cambiarActividad(id, cambio);
        const op = a.cumbreMia
          ? sb.from("cumbres").delete().eq("actividad", id).eq("usuario", yo)
          : sb.from("cumbres").insert({ actividad: id, usuario: yo });
        op.then(({ error: e }) => {
          if (e) {
            fallo("No se ha podido guardar la cumbre. Vuelve a probar.", e);
            cambiarActividad(id, cambio);
          }
        });
      },
      comentar: (id, texto) => {
        if (!conectado) return cambiarActividad(id, (a) => ({ ...a, comentarios: [...a.comentarios, { autor: YO, texto }] }));
        if (!necesitaCuenta() || !sb || !yo) return;
        cambiarActividad(id, (a) => ({ ...a, comentarios: [...a.comentarios, { autor: yo, texto }] }));
        sb.from("comentarios").insert({ actividad: id, autor: yo, texto: texto.slice(0, 1000) }).then(({ error: e }) => {
          if (e) {
            fallo("No se ha podido publicar el comentario. Vuelve a probar.", e);
            cambiarActividad(id, (a) => ({ ...a, comentarios: a.comentarios.slice(0, -1) }));
          }
        });
      },
      publicarActividad: async (d) => {
        if (!conectado) {
          const id = nuevoId();
          setActividades((l) => [{
            id, autor: YO, titulo: d.titulo, cumbre: d.cumbre || "Cumbre", altura: d.altura ?? 0, cuando: "Ahora mismo",
            km: d.km ?? 0, desnivel: d.desnivel ?? 0, tiempo: duracion(d.minutos), dificultad: d.dificultad, terreno: d.terreno,
            texto: d.texto, semilla: Math.floor(Math.random() * 90) + 12, fotos: [],
            imagenes: d.archivos.map((f) => URL.createObjectURL(f)), dibujo: true,
            cumbres: 0, cumbreMia: false, dieronCumbre: [], comentarios: [],
          }, ...l]);
          return id;
        }
        if (!sb || !yo) return null;
        const rutas: string[] = [];
        try {
          for (const [i, archivo] of d.archivos.slice(0, 6).entries()) {
            const blob = await reducirFoto(archivo);
            const ruta = `${yo}/${Date.now()}-${i}.jpg`;
            const { error: e } = await sb.storage.from(BUCKET_FOTOS).upload(ruta, blob, { contentType: "image/jpeg" });
            if (e) throw e;
            rutas.push(ruta);
          }
          const { data, error: e } = await sb.from("actividades").insert({
            autor: yo, titulo: d.titulo, cumbre: d.cumbre, altura: d.altura, km: d.km, desnivel: d.desnivel,
            minutos: d.minutos, dificultad: d.dificultad, terreno: d.terreno, texto: d.texto, fotos: rutas,
          }).select(SELECT_ACTIVIDAD).single();
          if (e) throw e;
          const nueva = aActividad(data as FilaActividad, yo);
          setActividades((l) => [nueva, ...l]);
          return nueva.id;
        } catch (e) {
          if (rutas.length) await sb.storage.from(BUCKET_FOTOS).remove(rutas);
          fallo("No se ha podido publicar la actividad. Revisa tu conexión y vuelve a probar.", e);
          return null;
        }
      },
      borrarActividad: async (id) => {
        const a = actividades.find((x) => x.id === id);
        if (!a) return false;
        if (!conectado) {
          setActividades((l) => l.filter((x) => x.id !== id));
          return true;
        }
        if (!sb || !yo || a.autor !== yo) return false;
        const { error: e } = await sb.from("actividades").delete().eq("id", id);
        if (e) {
          fallo("No se ha podido borrar. Vuelve a probar.", e);
          return false;
        }
        if (a.rutasFotos?.length) await sb.storage.from(BUCKET_FOTOS).remove(a.rutasFotos);
        setActividades((l) => l.filter((x) => x.id !== id));
        return true;
      },

      // Quedadas: todavía de ejemplo (siguiente paso).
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
      marcarAvisosLeidos: () => {
        if (conectado) localStorage.setItem(CLAVE_AVISOS, new Date().toISOString());
        setAvisos((l) => l.map((a) => ({ ...a, nuevo: false })));
      },
      subirAbierto,
      abrirSubir: (abierto) => {
        if (abierto && !necesitaCuenta()) return;
        setSubirAbierto(abierto);
      },
    };
  }, [cargando, yo, perfiles, miNivelEjemplo, siguiendo, seguidores, actividades, quedadas, avisos, subirAbierto, error, router, fallo]);

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}
