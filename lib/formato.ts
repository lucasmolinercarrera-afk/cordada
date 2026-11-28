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
