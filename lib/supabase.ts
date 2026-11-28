import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Dirección del proyecto de Supabase y su clave pública ("publishable" / "anon").
// Esta clave está pensada para ir dentro de la web: lo que cada persona puede leer
// o cambiar lo deciden los permisos de la base de datos (supabase/esquema.sql).
// NUNCA pongas aquí la clave "secret" / "service_role" ni la contraseña de la base de datos.
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const CLAVE = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

/** Cliente de Supabase, o null si todavía no está configurado (entonces usamos datos de ejemplo). */
export const supabase: SupabaseClient | null =
  URL && CLAVE ? createClient(URL, CLAVE, { auth: { persistSession: true, autoRefreshToken: true } }) : null;

export const conectado = supabase !== null;

export const BUCKET_FOTOS = "fotos";

export function urlFoto(ruta: string) {
  if (!supabase) return "";
  return supabase.storage.from(BUCKET_FOTOS).getPublicUrl(ruta).data.publicUrl;
}
