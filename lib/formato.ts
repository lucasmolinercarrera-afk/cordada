export const num = (n: number) => n.toLocaleString("es-ES", { useGrouping: "always" });
export const km = (n: number) => String(n).replace(".", ",");

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

/** "2026-12-06" -> ["Sáb", 6, "dic"] */
export function partesFecha(s: string): [string, number, string] {
  const d = new Date(s + "T12:00");
  return [DIAS[d.getDay()], d.getDate(), MESES[d.getMonth()]];
}

/** Generador pseudoaleatorio con semilla: siempre dibuja lo mismo para la misma actividad. */
export function aleatorio(semilla: number) {
  let x = semilla * 9301 + 49297;
  return () => {
    x = (x * 9301 + 49297) % 233280;
    return x / 233280;
  };
}

/** "Hace 3 h", "Ayer", "Hace 4 días", "12 oct"... */
export function haceCuanto(iso: string, ahora = Date.now()) {
  const t = new Date(iso).getTime();
  const min = Math.max(0, Math.round((ahora - t) / 60000));
  if (min < 1) return "Ahora mismo";
  if (min < 60) return `Hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `Hace ${h} h`;
  const d = Math.floor(h / 24);
  if (d === 1) return "Ayer";
  if (d < 7) return `Hace ${d} días`;
  const f = new Date(iso);
  const año = f.getFullYear() !== new Date(ahora).getFullYear() ? ` ${f.getFullYear()}` : "";
  return `${f.getDate()} ${MESES[f.getMonth()]}${año}`;
}

/** 545 -> "9 h 05 min" */
export function duracion(minutos: number | null | undefined) {
  if (!minutos) return "";
  const h = Math.floor(minutos / 60), m = minutos % 60;
  if (!h) return `${m} min`;
  return `${h} h ${String(m).padStart(2, "0")} min`;
}

export const nombreMes = (i: number) => MESES[i];
