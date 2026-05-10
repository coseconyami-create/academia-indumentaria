-- ============================================================
-- Academia de Indumentaria — Schema Supabase
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- ============================================================

-- 1. TABLA PROFILES
create table public.profiles (
  id         uuid primary key references auth.users on delete cascade,
  username   text not null,
  is_admin   boolean not null default false,
  created_at timestamptz default now()
);

-- RLS: cada usuaria ve solo su propio perfil; admin ve todos
alter table public.profiles enable row level security;

create policy "Usuarias ven su propio perfil"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Usuarias actualizan su propio perfil"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Admin ve todos los perfiles"
  on public.profiles for select
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- 2. TABLA PROJECTS
create table public.projects (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  category         text not null,
  difficulty       int  not null check (difficulty between 1 and 4),
  description      text,
  reference_image  text,
  created_at       timestamptz default now()
);

-- RLS: todas pueden leer; solo admins pueden escribir
alter table public.projects enable row level security;

create policy "Todos pueden leer proyectos"
  on public.projects for select
  using (true);

create policy "Solo admin puede insertar proyectos"
  on public.projects for insert
  with check (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

create policy "Solo admin puede actualizar proyectos"
  on public.projects for update
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

create policy "Solo admin puede eliminar proyectos"
  on public.projects for delete
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- 3. TABLA USER_PROGRESS
create table public.user_progress (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles on delete cascade,
  project_id   uuid not null references public.projects on delete cascade,
  completed    boolean not null default false,
  completed_at timestamptz,
  rating       int check (rating between 1 and 5),
  review       text,
  photo_url    text,
  wishlist     boolean not null default false,
  unique (user_id, project_id)
);

-- RLS: cada usuaria solo ve y edita su propio progreso; admin ve todo
alter table public.user_progress enable row level security;

create policy "Usuarias ven su propio progreso"
  on public.user_progress for select
  using (auth.uid() = user_id);

create policy "Usuarias insertan su propio progreso"
  on public.user_progress for insert
  with check (auth.uid() = user_id);

create policy "Usuarias actualizan su propio progreso"
  on public.user_progress for update
  using (auth.uid() = user_id);

create policy "Admin ve todo el progreso"
  on public.user_progress for select
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- 4. TRIGGER: crear perfil automáticamente al registrarse
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, is_admin)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce((new.raw_user_meta_data->>'is_admin')::boolean, false)
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- 5. STORAGE BUCKET para fotos de alumnas
-- Ejecutar desde Supabase Dashboard > Storage:
-- 1. Crear bucket "project-photos" (público)
-- 2. O ejecutar:
-- ============================================================

insert into storage.buckets (id, name, public)
values ('project-photos', 'project-photos', true)
on conflict do nothing;

create policy "Alumnas suben sus propias fotos"
  on storage.objects for insert
  with check (
    bucket_id = 'project-photos' and
    auth.uid()::text = (string_to_array(name, '/'))[1]
  );

create policy "Todos pueden ver las fotos"
  on storage.objects for select
  using (bucket_id = 'project-photos');

create policy "Alumnas actualizan sus propias fotos"
  on storage.objects for update
  using (
    bucket_id = 'project-photos' and
    auth.uid()::text = (string_to_array(name, '/'))[1]
  );

-- ============================================================
-- DATOS DE EJEMPLO (opcional — Yamila puede cargar desde admin)
-- ============================================================
-- insert into public.projects (name, category, difficulty, description) values
--   ('Blusa básica con cuello', 'Blusas', 1, 'Blusa simple para comenzar'),
--   ('Remera esencial', 'Remeras', 1, 'La remera base de toda costurera'),
--   ('Pantalón recto', 'Pantalones', 2, 'Corte recto clásico'),
--   ('Vestido envelope', 'Vestidos', 2, 'Vestido tipo sobre muy versátil');
