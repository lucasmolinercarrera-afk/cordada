# Cordada

Red social de montaña: comparte tus salidas, sigue a tus amigos y apúntate a quedadas.

> Estado: **en construcción**. Ahora mismo la web usa datos de ejemplo (personas, rutas y fechas inventadas).
> Todo lo que hagas (dar cumbre, comentar, apuntarte) se borra al recargar la página.

## Qué hay hoy

- **Inicio**: momentos de amigos, actividades con fotos grandes, mapa y perfil de desnivel, cumbres (me gusta), comentarios con @menciones, filtros y sugerencias de gente a seguir.
- **Actividad**: ficha completa con fotos, perfil de desnivel, recorrido, estado del terreno y comentarios.
- **Quedadas**: lista con filtros (zona, fecha, nivel), crear quedada, aviso si te apuntas por encima de tu nivel, chat del grupo, aviso de responsabilidad y reportar.
- **Perfil**: nivel declarado (principiante, medio, experto), logros, colección de cumbres y estadísticas.
- **Avisos**: campana con avisos nuevos.

## Hoja de ruta

1. ✅ Estructura del proyecto con la apariencia del prototipo (datos de ejemplo).
2. Publicarla en internet con **Vercel** (gratis).
3. Conectar **Supabase** (gratis): cuentas de usuario, base de datos y fotos.
4. Guardar de verdad actividades, comentarios, cumbres, seguidores y quedadas.
5. Leer archivos GPX (distancia, desnivel, mapa y perfil reales) y logros verificados automáticamente.
6. Chat de grupo en tiempo real, avisos y reportes con moderación.

Más adelante: guías y escuelas de montaña.

## Para quien programe

Hecho con [Next.js](https://nextjs.org) (App Router) y TypeScript. Sin dependencias extra.

```bash
npm install
npm run dev     # abre http://localhost:3000
npm run build   # comprueba que todo compila
```

Organización:

- `app/`: las páginas (`/`, `/actividad/[id]`, `/quedadas`, `/quedadas/[id]`, `/perfil`).
- `components/`: piezas reutilizables (cabecera, tarjeta de actividad, momentos, dibujos de mapa y perfil…).
- `components/Estado.tsx`: estado de la app en memoria. Es lo que se sustituirá por Supabase.
- `lib/datos.ts`: tipos y datos de ejemplo.
- `app/globals.css`: estilos, copiados del prototipo aprobado.
