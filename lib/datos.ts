// Datos de ejemplo, copiados del prototipo.
// Cuando conectemos Supabase, estas listas se sustituirán por datos reales
// de la base de datos. Los tipos de abajo ya tienen la forma que usaremos.

export type Nivel = 0 | 1 | 2; // 0 Principiante, 1 Medio, 2 Experto
export const NIVELES = ["Principiante", "Medio", "Experto"] as const;

export type Usuario = {
  id: string;
  nombre: string;
  inicial: string;
  color: string;
  zona: string;
  nivel: Nivel;
  desde?: string; // fecha de alta (ISO), sólo con datos reales
};

export type Comentario = { autor: string; texto: string };

export type Actividad = {
  id: number;
  autor: string;
  titulo: string;
  cumbre: string;
  altura: number;
  cuando: string;
  km: number;
  desnivel: number;
  tiempo: string;
  dificultad: "Fácil" | "Moderada" | "Difícil";
  terreno: string[];
  texto: string;
  semilla: number; // sólo para dibujar mapas y fotos de ejemplo
  fotos: string[]; // pies de foto de las fotos de ejemplo
  cumbres: number; // "me gusta"
  cumbreMia: boolean;
  dieronCumbre: string[];
  comentarios: Comentario[];
  // Sólo en actividades reales (Supabase):
  imagenes?: string[]; // direcciones de las fotos subidas
  rutasFotos?: string[]; // dónde están guardadas (para poder borrarlas)
  creado?: string;
  // Las actividades de ejemplo dibujan un mapa y un perfil inventados.
  // Las reales no, hasta que se puedan subir archivos GPX.
  dibujo?: boolean;
};

export type Quedada = {
  id: number;
  organiza: string;
  montana: string;
  altura: number;
  zona: string;
  fecha: string; // AAAA-MM-DD
  hora: string;
  salida: string;
  nivel: Nivel;
  plazas: number;
  apuntados: string[];
  texto: string;
  chat: Comentario[];
};

export type Momento = { autor: string; texto: string; semilla: number };
export type Aviso = {
  id?: string;
  quien: string;
  texto: string;
  enlace: string;
  nuevo: boolean;
  cuando: string;
};

export const YO = "me";

export const TERRENO = [
  "Nieve",
  "Hielo",
  "Barro",
  "Fuente con agua",
  "Paso expuesto",
  "Viento fuerte",
  "Sendero claro",
];
export const TERRENO_AVISO = ["Hielo", "Paso expuesto", "Viento fuerte"];

const u = (
  id: string,
  nombre: string,
  color: string,
  zona: string,
  nivel: Nivel,
): Usuario => ({ id, nombre, inicial: nombre[0], color, zona, nivel });

export const USUARIOS: Record<string, Usuario> = {
  me: u("me", "Lucas M.", "#e0432f", "Zaragoza", 1),
  ana: u("ana", "Ana Ibarra", "#2f7d8c", "Huesca", 2),
  jon: u("jon", "Jon Etxeberria", "#6b5ca5", "Pamplona", 1),
  mar: u("mar", "Marta Ruiz", "#b5651d", "Granada", 1),
  pau: u("pau", "Pau Soler", "#3d6b3a", "Lleida", 2),
  lau: u("lau", "Laura Gil", "#8a4f7d", "Teruel", 1),
  edu: u("edu", "Edu Romero", "#4a6fa5", "Jaca", 0),
  sar: u("sar", "Sara Vidal", "#a0522d", "Barbastro", 2),
};

export const SIGUIENDO = ["ana", "jon", "mar", "pau"];

export const SUGERENCIAS: { id: string; motivo: string }[] = [
  { id: "lau", motivo: "Te sigue" },
  { id: "edu", motivo: "Amigo de Ana" },
  { id: "sar", motivo: "Amigo de Ana" },
];

export const MOMENTOS: Momento[] = [
  { autor: "ana", texto: "Cola en el Paso de Mahoma a las 10:00", semilla: 4 },
  { autor: "pau", texto: "Primera nieve en el Pla de Boet", semilla: 8 },
  { autor: "mar", texto: "Sol y viento en la loma del Mulhacén", semilla: 2 },
  { autor: "jon", texto: "Niebla en el hayedo de Urkiola", semilla: 11 },
  { autor: "lau", texto: "Javalambre blanco esta mañana", semilla: 5 },
];

export const AVISOS: Aviso[] = [
  { quien: "ana", texto: "te ha mencionado en un comentario del Aneto", enlace: "/actividad/1", nuevo: true, cuando: "Hace 2 h" },
  { quien: "pau", texto: "se ha apuntado a la quedada de Monte Perdido", enlace: "/quedadas/2", nuevo: true, cuando: "Hace 3 h" },
  { quien: "jon", texto: "ha dado cumbre a tu Peña Oroel", enlace: "/actividad/5", nuevo: true, cuando: "Hace 5 h" },
  { quien: "lau", texto: "ha empezado a seguirte", enlace: "/perfil", nuevo: false, cuando: "Ayer" },
  { quien: "mar", texto: "ha publicado una quedada al Veleta", enlace: "/quedadas/3", nuevo: false, cuando: "Ayer" },
];

const c = (autor: string, texto: string): Comentario => ({ autor, texto });

export const ACTIVIDADES: Actividad[] = ([
  {
    id: 1, autor: "ana", titulo: "Aneto por el Portillón Superior", cumbre: "Aneto", altura: 3404,
    cuando: "Hace 3 h", km: 17.8, desnivel: 1720, tiempo: "9 h 40 min", dificultad: "Difícil",
    terreno: ["Nieve", "Hielo", "Paso expuesto"],
    texto: "Salida a las 4:30 desde La Besurta. Crampones imprescindibles desde el portillón. El Paso de Mahoma con cola, paciencia.",
    semilla: 7, fotos: ["Amanecer en La Besurta", "El Paso de Mahoma", "Cumbre del Aneto"],
    cumbres: 42, cumbreMia: false, dieronCumbre: ["jon", "pau"],
    comentarios: [
      c("jon", "¡Enhorabuena! ¿Cómo estaba la rimaya?"),
      c("ana", "Bien tapada todavía, sin problema. @Lucas, esta te la apuntas para junio."),
      c("pau", "Qué madrugón, pero qué día."),
    ],
  },
  {
    id: 2, autor: "mar", titulo: "Mulhacén desde la Hoya del Portillo", cumbre: "Mulhacén", altura: 3479,
    cuando: "Hace 6 h", km: 21.4, desnivel: 1520, tiempo: "8 h 05 min", dificultad: "Moderada",
    terreno: ["Viento fuerte", "Sendero claro", "Fuente con agua"],
    texto: "Viento muy fuerte en la loma final, pero cielo limpísimo. Se veía el Atlas al fondo.",
    semilla: 3, fotos: ["Loma final del Mulhacén", "Vistas al sur"],
    cumbres: 28, cumbreMia: true, dieronCumbre: ["ana", "jon"],
    comentarios: [c("pau", "Qué envidia de vistas."), c("ana", "@Marta la próxima voy contigo.")],
  },
  {
    id: 3, autor: "jon", titulo: "Anboto por la cara norte", cumbre: "Anboto", altura: 1331,
    cuando: "Ayer", km: 9.6, desnivel: 890, tiempo: "4 h 10 min", dificultad: "Moderada",
    terreno: ["Barro", "Paso expuesto"],
    texto: "Barro hasta los tobillos en el hayedo. La trepada final, con la roca mojada, pide cuidado.",
    semilla: 11, fotos: ["Hayedo con niebla"],
    cumbres: 19, cumbreMia: false, dieronCumbre: ["mar"], comentarios: [],
  },
  {
    id: 4, autor: "pau", titulo: "Pica d’Estats desde el Pla de Boet", cumbre: "Pica d’Estats", altura: 3143,
    cuando: "Ayer", km: 19.2, desnivel: 1560, tiempo: "8 h 50 min", dificultad: "Difícil",
    terreno: ["Nieve", "Fuente con agua"],
    texto: "Primera nevada en la canal. Refugio de Vallferrera abierto y con buen ambiente.",
    semilla: 5, fotos: ["Refugio de Vallferrera", "Canal nevada"],
    cumbres: 33, cumbreMia: false, dieronCumbre: ["ana", "mar"],
    comentarios: [c("mar", "¿Llevaste raquetas?"), c("pau", "No hicieron falta, nieve dura.")],
  },
  {
    id: 5, autor: "me", titulo: "Peña Oroel al atardecer", cumbre: "Peña Oroel", altura: 1769,
    cuando: "Hace 2 días", km: 8.1, desnivel: 640, tiempo: "3 h 05 min", dificultad: "Fácil",
    terreno: ["Sendero claro"],
    texto: "Escapada rápida después del trabajo con @Jon. El mar de nubes sobre Jaca, espectacular.",
    semilla: 2, fotos: ["Mar de nubes sobre Jaca", "Atardecer en la cruz"],
    cumbres: 15, cumbreMia: false, dieronCumbre: ["jon", "ana"],
    comentarios: [c("jon", "Repetimos en cuanto nieve.")],
  },
] as Actividad[]).map((a) => ({ ...a, dibujo: true }));

export const QUEDADAS: Quedada[] = [
  {
    id: 1, organiza: "jon", montana: "Txindoki", altura: 1346, zona: "País Vasco", fecha: "2026-11-30",
    hora: "8:30", salida: "Larraitz", nivel: 0, plazas: 12, apuntados: ["jon", "mar"],
    texto: "Salida tranquila para gente que empieza. Ritmo suave y paradas para explicar el camino.",
    chat: [c("jon", "Si llueve mucho lo pasamos al domingo siguiente.")],
  },
  {
    id: 2, organiza: "ana", montana: "Monte Perdido", altura: 3355, zona: "Pirineo aragonés", fecha: "2026-12-06",
    hora: "5:00", salida: "Pradera de Ordesa", nivel: 2, plazas: 6, apuntados: ["ana", "pau", "jon"],
    texto: "Por la Escupidera. Crampones y piolet obligatorios, y experiencia con ellos.",
    chat: [
      c("ana", "Salimos de Torla a las 4:30. Quien quiera compartir coche, que avise."),
      c("pau", "Yo llevo coche desde Lleida, 2 plazas libres."),
    ],
  },
  {
    id: 3, organiza: "mar", montana: "Veleta", altura: 3396, zona: "Sierra Nevada", fecha: "2026-12-07",
    hora: "7:30", salida: "Hoya de la Mora", nivel: 1, plazas: 10, apuntados: ["mar", "ana", "pau"],
    texto: "Subida clásica desde la Hoya de la Mora. Si hay hielo en la loma, damos la vuelta.", chat: [],
  },
  {
    id: 4, organiza: "pau", montana: "Pica d’Estats", altura: 3143, zona: "Pirineo catalán", fecha: "2026-12-13",
    hora: "6:00", salida: "Pla de Boet", nivel: 1, plazas: 8, apuntados: ["pau"],
    texto: "Dormimos el viernes en el refugio de Vallferrera y subimos el sábado temprano.", chat: [],
  },
  {
    id: 5, organiza: "ana", montana: "Collarada", altura: 2886, zona: "Pirineo aragonés", fecha: "2026-12-20",
    hora: "7:00", salida: "Villanúa", nivel: 1, plazas: 4, apuntados: ["ana", "jon", "mar", "pau"],
    texto: "Por la Fuente de la Tejería. Grupo pequeño.", chat: [],
  },
];

export const LOGROS: { titulo: string; detalle: string; conseguido: boolean; verificado: boolean }[] = [
  { titulo: "Primer tresmil", detalle: "Aneto, 3.404 m, en julio", conseguido: true, verificado: true },
  { titulo: "Primera salida invernal", detalle: "Peña Oroel con nieve, en enero", conseguido: true, verificado: true },
  { titulo: "Madrugador", detalle: "5 salidas empezadas antes de las 6:00", conseguido: true, verificado: true },
  { titulo: "10 cumbres", detalle: "Llevas 7 de 10", conseguido: false, verificado: true },
  { titulo: "50.000 m de desnivel", detalle: "Llevas 43.820 m", conseguido: false, verificado: true },
  { titulo: "Organizador", detalle: "Has organizado 3 quedadas", conseguido: true, verificado: true },
  { titulo: "Cordada fiel", detalle: "3 salidas con las mismas personas", conseguido: false, verificado: true },
];

export const CUMBRES: { nombre: string; altura: number; conseguida: boolean }[] = [
  ["Aneto", 3404, 1], ["Monte Perdido", 3355, 1], ["Peña Oroel", 1769, 1], ["Moncayo", 2314, 1],
  ["Collarada", 2886, 1], ["Balaitús", 3144, 0], ["Posets", 3375, 0], ["Vignemale", 3298, 0],
  ["Mulhacén", 3479, 0], ["Txindoki", 1346, 1], ["Peñalara", 2428, 1], ["Naranjo de Bulnes", 2519, 0],
].map(([nombre, altura, g]) => ({ nombre: nombre as string, altura: altura as number, conseguida: !!g }));

export const DESNIVEL_MES: [string, number][] = [
  ["jun", 6420], ["jul", 9810], ["ago", 11240], ["sep", 7350], ["oct", 5120], ["nov", 3880],
];

export const ESTADO_MONTANAS: [string, string, string][] = [
  ["Aneto", "Nieve dura, crampones", "Hoy"],
  ["Mulhacén", "Viento fuerte en la loma", "Hoy"],
  ["Anboto", "Barro en el hayedo", "Ayer"],
  ["Pica d’Estats", "Primera nevada", "Ayer"],
];
