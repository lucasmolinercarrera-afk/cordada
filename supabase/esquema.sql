-- ============================================================
-- Cordada · Base de datos
-- Cómo usarlo: en Supabase, abre "SQL Editor", pulsa "New query",
-- pega TODO este texto y pulsa "Run". Se puede ejecutar más de una vez.
-- ============================================================

-- ---------- Perfiles (uno por cada cuenta) ----------
create table if not exists public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 60),
  zona text not null default '' check (char_length(zona) <= 60),
  nivel smallint not null default 0 check (nivel between 0 and 2), -- 0 principiante, 1 medio, 2 experto
  color text not null default '#2f7d8c',
  creado timestamptz not null default now()
);

-- Al crear una cuenta, se crea su perfil con los datos del formulario de registro.
create or replace function public.crear_perfil()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  colores text[] := array['#2f7d8c','#6b5ca5','#b5651d','#3d6b3a','#8a4f7d','#4a6fa5','#a0522d','#e0432f'];
begin
  insert into public.perfiles (id, nombre, zona, nivel, color)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data->>'nombre'), ''), split_part(new.email, '@', 1)), 60),
    left(coalesce(new.raw_user_meta_data->>'zona', ''), 60),
    least(greatest(coalesce((new.raw_user_meta_data->>'nivel')::smallint, 0), 0), 2),
    colores[1 + floor(random() * array_length(colores, 1))::int]
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists al_crear_cuenta on auth.users;
create trigger al_crear_cuenta after insert on auth.users
  for each row execute function public.crear_perfil();

-- ---------- Seguidores ----------
create table if not exists public.seguidores (
  seguidor uuid not null references public.perfiles (id) on delete cascade,
  seguido uuid not null references public.perfiles (id) on delete cascade,
  creado timestamptz not null default now(),
  primary key (seguidor, seguido),
  check (seguidor <> seguido)
);

-- ---------- Actividades ----------
create table if not exists public.actividades (
  id bigint generated always as identity primary key,
  autor uuid not null references public.perfiles (id) on delete cascade,
  titulo text not null check (char_length(titulo) between 1 and 120),
  cumbre text not null default '' check (char_length(cumbre) <= 80),
  altura integer check (altura between 0 and 9000),
  km numeric(6,2) check (km between 0 and 1000),
  desnivel integer check (desnivel between 0 and 20000),
  minutos integer check (minutos between 0 and 10000),
  dificultad text not null default 'Moderada' check (dificultad in ('Fácil','Moderada','Difícil')),
  terreno text[] not null default '{}',
  texto text not null default '' check (char_length(texto) <= 2000),
  fotos text[] not null default '{}', -- rutas dentro del almacén "fotos"
  creado timestamptz not null default now()
);
create index if not exists actividades_creado on public.actividades (creado desc);
create index if not exists actividades_autor on public.actividades (autor, creado desc);

-- ---------- Cumbres (los "me gusta") ----------
create table if not exists public.cumbres (
  actividad bigint not null references public.actividades (id) on delete cascade,
  usuario uuid not null references public.perfiles (id) on delete cascade,
  creado timestamptz not null default now(),
  primary key (actividad, usuario)
);

-- ---------- Comentarios ----------
create table if not exists public.comentarios (
  id bigint generated always as identity primary key,
  actividad bigint not null references public.actividades (id) on delete cascade,
  autor uuid not null references public.perfiles (id) on delete cascade,
  texto text not null check (char_length(texto) between 1 and 1000),
  creado timestamptz not null default now()
);
create index if not exists comentarios_actividad on public.comentarios (actividad, creado);

-- ---------- Permisos (cada cual sólo puede tocar lo suyo) ----------
alter table public.perfiles enable row level security;
alter table public.seguidores enable row level security;
alter table public.actividades enable row level security;
alter table public.cumbres enable row level security;
alter table public.comentarios enable row level security;

drop policy if exists "ver perfiles" on public.perfiles;
create policy "ver perfiles" on public.perfiles for select using (true);
drop policy if exists "editar mi perfil" on public.perfiles;
create policy "editar mi perfil" on public.perfiles for update
  using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "ver seguidores" on public.seguidores;
create policy "ver seguidores" on public.seguidores for select using (true);
drop policy if exists "seguir" on public.seguidores;
create policy "seguir" on public.seguidores for insert with check (auth.uid() = seguidor);
drop policy if exists "dejar de seguir" on public.seguidores;
create policy "dejar de seguir" on public.seguidores for delete using (auth.uid() = seguidor);

drop policy if exists "ver actividades" on public.actividades;
create policy "ver actividades" on public.actividades for select using (true);
drop policy if exists "crear actividad" on public.actividades;
create policy "crear actividad" on public.actividades for insert with check (auth.uid() = autor);
drop policy if exists "editar mi actividad" on public.actividades;
create policy "editar mi actividad" on public.actividades for update
  using (auth.uid() = autor) with check (auth.uid() = autor);
drop policy if exists "borrar mi actividad" on public.actividades;
create policy "borrar mi actividad" on public.actividades for delete using (auth.uid() = autor);

drop policy if exists "ver cumbres" on public.cumbres;
create policy "ver cumbres" on public.cumbres for select using (true);
drop policy if exists "dar cumbre" on public.cumbres;
create policy "dar cumbre" on public.cumbres for insert with check (auth.uid() = usuario);
drop policy if exists "quitar cumbre" on public.cumbres;
create policy "quitar cumbre" on public.cumbres for delete using (auth.uid() = usuario);

drop policy if exists "ver comentarios" on public.comentarios;
create policy "ver comentarios" on public.comentarios for select using (true);
drop policy if exists "comentar" on public.comentarios;
create policy "comentar" on public.comentarios for insert with check (auth.uid() = autor);
drop policy if exists "borrar mi comentario" on public.comentarios;
create policy "borrar mi comentario" on public.comentarios for delete using (auth.uid() = autor);

-- ---------- Almacén de fotos ----------
-- Fotos públicas (cualquiera puede verlas); cada cual sólo sube y borra en su carpeta.
-- Límite de 2 MB por foto: la web las reduce antes de subirlas para ahorrar espacio.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "subir mis fotos" on storage.objects;
create policy "subir mis fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "borrar mis fotos" on storage.objects;
create policy "borrar mis fotos" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
