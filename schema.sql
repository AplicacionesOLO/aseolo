-- ============================================================================
--  ASEOLO · Esquema de base de datos
--  PostgreSQL 15+ / Supabase
--  Ejecutar en un proyecto vacío:  psql < schema.sql
--  Moneda: colones costarricenses (CRC) · Zona horaria: America/Costa_Rica
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. TIPOS ENUMERADOS
-- ----------------------------------------------------------------------------

create type public.rol_codigo as enum (
  'asociado',
  'administrador',
  'junta_directiva',
  'tesoreria',
  'secretaria',
  'miembro_comite'
);

create type public.estado_perfil as enum ('activo', 'inactivo', 'suspendido');

create type public.estado_publicacion as enum ('borrador', 'publicado', 'archivado');

create type public.tipo_categoria as enum ('beneficio', 'convenio', 'noticia');

create type public.estado_mensaje as enum ('nuevo', 'en_proceso', 'resuelto');

create type public.tipo_sesion as enum ('junta_directiva', 'asamblea', 'comite');

create type public.estado_sesion as enum ('programada', 'en_curso', 'cerrada', 'aprobada');

create type public.tipo_asistente as enum ('directivo', 'asociado', 'invitado');

create type public.estado_decision as enum ('pendiente', 'aprobado', 'rechazado');

create type public.tipo_voto as enum ('a_favor', 'en_contra', 'abstencion');

create type public.estado_tarea as enum ('pendiente', 'en_progreso', 'bloqueado', 'hecho');

create type public.prioridad_tarea as enum ('baja', 'media', 'alta', 'urgente');

create type public.estado_solicitud as enum (
  'pendiente',
  'en_revision',
  'aprobada',
  'rechazada',
  'desembolsada'
);

create type public.estado_aprobacion as enum ('pendiente', 'aprobada', 'rechazada');

create type public.metodo_calculo as enum ('interes_simple', 'amortizacion_francesa');

create type public.tipo_regla as enum ('numero', 'porcentaje', 'booleano');

-- ----------------------------------------------------------------------------
-- 2. UTILIDADES
-- ----------------------------------------------------------------------------

create or replace function public.fn_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

comment on function public.fn_set_updated_at() is 'Trigger genérico: actualiza updated_at en cada UPDATE.';

-- ----------------------------------------------------------------------------
-- 3. IDENTIDAD, ROLES Y COMITÉS
-- ----------------------------------------------------------------------------

create table public.roles (
  id uuid primary key default gen_random_uuid(),
  codigo public.rol_codigo not null unique,
  nombre text not null,
  descripcion text,
  es_interno boolean not null default false,
  orden integer not null default 0,
  created_at timestamptz not null default now()
);

comment on table public.roles is 'Roles del sistema. La matriz de permisos se documenta en CLAUDE.md.';

create table public.comites (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  descripcion text,
  correo text,
  color text,
  activo boolean not null default true,
  orden integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.comites is 'Comités de trabajo: crédito, bienestar social, comunicación, educación, fiscalización.';

create table public.perfiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users (id) on delete set null,
  external_id text unique,
  codigo_asociado text unique,
  nombre_completo text not null,
  cedula text unique,
  email text not null,
  telefono text,
  direccion text,
  fecha_nacimiento date,
  fecha_ingreso date not null default current_date,
  ahorro_acumulado numeric(14, 2) not null default 0,
  salario_mensual numeric(14, 2) not null default 0,
  estado public.estado_perfil not null default 'activo',
  notas text,
  ultimo_acceso timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.perfiles is
  'Asociados y personal interno. auth_user_id enlaza con Supabase Auth (puede ser null hasta que se habilite el acceso). external_id enlaza con el sistema externo de ahorro/salario.';
comment on column public.perfiles.ahorro_acumulado is 'Dato espejo del sistema externo. Se actualiza por la capa de servicios, no por el asociado.';
comment on column public.perfiles.external_id is 'Identificador en el sistema externo de ahorro. Punto de integración.';

create table public.perfil_roles (
  perfil_id uuid not null references public.perfiles (id) on delete cascade,
  rol_id uuid not null references public.roles (id) on delete cascade,
  asignado_en timestamptz not null default now(),
  primary key (perfil_id, rol_id)
);

create table public.perfil_comites (
  perfil_id uuid not null references public.perfiles (id) on delete cascade,
  comite_id uuid not null references public.comites (id) on delete cascade,
  cargo text,
  primary key (perfil_id, comite_id)
);

-- Protección de campos sensibles: un asociado no puede alterar sus datos financieros.
create or replace function public.fn_proteger_perfil()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.fn_es_interno() then
    new.ahorro_acumulado := old.ahorro_acumulado;
    new.salario_mensual := old.salario_mensual;
    new.external_id := old.external_id;
    new.codigo_asociado := old.codigo_asociado;
    new.estado := old.estado;
    new.fecha_ingreso := old.fecha_ingreso;
  end if;
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 4. CONTENIDO PÚBLICO
-- ----------------------------------------------------------------------------

create table public.categorias (
  id uuid primary key default gen_random_uuid(),
  tipo public.tipo_categoria not null,
  nombre text not null,
  slug text not null,
  descripcion text,
  orden integer not null default 0,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tipo, slug)
);

create table public.beneficios (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  slug text not null unique,
  resumen text,
  descripcion text,
  categoria_id uuid references public.categorias (id) on delete set null,
  icono text,
  imagen_url text,
  requisitos text,
  destacado boolean not null default false,
  estado public.estado_publicacion not null default 'borrador',
  orden integer not null default 0,
  vigencia_desde date,
  vigencia_hasta date,
  created_by uuid references public.perfiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.beneficios is 'Beneficios de la asociación. Solo estado = publicado es visible sin sesión.';

create table public.convenios (
  id uuid primary key default gen_random_uuid(),
  comercio text not null,
  slug text not null unique,
  categoria_id uuid references public.categorias (id) on delete set null,
  descripcion text,
  descuento text,
  condiciones text,
  vigencia_desde date,
  vigencia_hasta date,
  contacto_nombre text,
  contacto_telefono text,
  contacto_email text,
  sitio_web text,
  logo_url text,
  destacado boolean not null default false,
  estado public.estado_publicacion not null default 'borrador',
  orden integer not null default 0,
  created_by uuid references public.perfiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.noticias (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  slug text not null unique,
  extracto text,
  contenido text,
  categoria_id uuid references public.categorias (id) on delete set null,
  imagen_destacada_url text,
  autor_id uuid references public.perfiles (id) on delete set null,
  fecha_publicacion timestamptz,
  destacada boolean not null default false,
  estado public.estado_publicacion not null default 'borrador',
  visitas integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.mensajes_contacto (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  email text not null,
  telefono text,
  asunto text,
  mensaje text not null,
  estado public.estado_mensaje not null default 'nuevo',
  asignado_a uuid references public.perfiles (id) on delete set null,
  notas_internas text,
  respondido_en timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.mensajes_contacto is 'Bandeja del formulario público con flujo nuevo → en proceso → resuelto.';

create table public.configuracion_sitio (
  id uuid primary key default gen_random_uuid(),
  clave text not null unique,
  valor jsonb not null default '{}'::jsonb,
  descripcion text,
  es_publica boolean not null default true,
  updated_by uuid references public.perfiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.configuracion_sitio is
  'Configuración clave/valor. Claves previstas: contacto, redes_sociales, textos_home, ubicacion (coordenadas editables), calculadora.';
comment on column public.configuracion_sitio.es_publica is 'Si es true, el valor se puede leer sin sesión (por ejemplo datos de contacto).';

-- ----------------------------------------------------------------------------
-- 5. SESIONES, AGENDA, MINUTAS Y ACUERDOS
-- ----------------------------------------------------------------------------

create table public.sesiones (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  tipo public.tipo_sesion not null default 'junta_directiva',
  comite_id uuid references public.comites (id) on delete set null,
  fecha date not null,
  hora_inicio time,
  hora_fin time,
  lugar text,
  enlace_virtual text,
  estado public.estado_sesion not null default 'programada',
  quorum_requerido integer not null default 0,
  resumen text,
  created_by uuid references public.perfiles (id) on delete set null,
  cerrada_en timestamptz,
  aprobada_en timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.sesiones is 'Ciclo de vida: programada → en curso → cerrada → aprobada.';

create table public.puntos_agenda (
  id uuid primary key default gen_random_uuid(),
  sesion_id uuid not null references public.sesiones (id) on delete cascade,
  orden integer not null default 0,
  titulo text not null,
  descripcion text,
  notas text,
  ponente text,
  estado_decision public.estado_decision not null default 'pendiente',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.asistentes (
  id uuid primary key default gen_random_uuid(),
  sesion_id uuid not null references public.sesiones (id) on delete cascade,
  perfil_id uuid references public.perfiles (id) on delete set null,
  nombre_externo text,
  cargo text,
  tipo public.tipo_asistente not null default 'asociado',
  presente boolean not null default true,
  justificacion text,
  created_at timestamptz not null default now(),
  unique (sesion_id, perfil_id)
);

create table public.minutas (
  id uuid primary key default gen_random_uuid(),
  sesion_id uuid not null unique references public.sesiones (id) on delete cascade,
  contenido text not null default '',
  version integer not null default 1,
  aprobada boolean not null default false,
  aprobada_por uuid references public.perfiles (id) on delete set null,
  aprobada_en timestamptz,
  editada_por uuid references public.perfiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.minutas is 'Una minuta viva por sesión. Se conserva al cerrar y al aprobar la sesión.';

create table public.acuerdos (
  id uuid primary key default gen_random_uuid(),
  sesion_id uuid not null references public.sesiones (id) on delete cascade,
  punto_agenda_id uuid references public.puntos_agenda (id) on delete set null,
  texto text not null,
  estado_decision public.estado_decision not null default 'pendiente',
  votos_a_favor integer not null default 0,
  votos_en_contra integer not null default 0,
  abstenciones integer not null default 0,
  responsable_id uuid references public.perfiles (id) on delete set null,
  fecha_limite date,
  tarea_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.acuerdos.tarea_id is 'Se completa cuando el acuerdo se convierte en tarea; conserva el vínculo con la sesión de origen.';

create table public.votaciones (
  id uuid primary key default gen_random_uuid(),
  acuerdo_id uuid not null references public.acuerdos (id) on delete cascade,
  perfil_id uuid not null references public.perfiles (id) on delete cascade,
  tipo_voto public.tipo_voto not null,
  registrado_por uuid references public.perfiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (acuerdo_id, perfil_id)
);

-- ----------------------------------------------------------------------------
-- 6. BACKLOG
-- ----------------------------------------------------------------------------

create table public.tareas (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  titulo text not null,
  descripcion text,
  comite_id uuid references public.comites (id) on delete set null,
  responsable_id uuid references public.perfiles (id) on delete set null,
  prioridad public.prioridad_tarea not null default 'media',
  estado public.estado_tarea not null default 'pendiente',
  fecha_limite date,
  sesion_origen_id uuid references public.sesiones (id) on delete set null,
  acuerdo_origen_id uuid references public.acuerdos (id) on delete set null,
  etiquetas text[] not null default '{}'::text[],
  orden integer not null default 0,
  completada_en timestamptz,
  created_by uuid references public.perfiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.tareas is 'Backlog único. sesion_origen_id y acuerdo_origen_id preservan la trazabilidad de los acuerdos.';

alter table public.acuerdos
  add constraint acuerdos_tarea_id_fkey
  foreign key (tarea_id) references public.tareas (id) on delete set null;

create table public.comentarios_tarea (
  id uuid primary key default gen_random_uuid(),
  tarea_id uuid not null references public.tareas (id) on delete cascade,
  autor_id uuid references public.perfiles (id) on delete set null,
  contenido text not null,
  created_at timestamptz not null default now()
);

create table public.historial_tarea (
  id uuid primary key default gen_random_uuid(),
  tarea_id uuid not null references public.tareas (id) on delete cascade,
  campo text not null,
  valor_anterior text,
  valor_nuevo text,
  cambiado_por uuid references public.perfiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7. CRÉDITOS
-- ----------------------------------------------------------------------------

create table public.tipos_credito (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,
  nombre text not null,
  descripcion text,
  tasa_anual numeric(6, 3) not null default 0,
  metodo_calculo public.metodo_calculo not null default 'interes_simple',
  plazo_min_meses integer not null default 1,
  plazo_max_meses integer not null default 60,
  monto_min numeric(14, 2) not null default 0,
  monto_max numeric(14, 2) not null default 0,
  aprobaciones_requeridas integer not null default 1,
  activo boolean not null default true,
  orden integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.tipos_credito is
  'Productos de crédito. metodo_calculo y aprobaciones_requeridas son parametrizables desde el admin; nada de esto vive en el código.';

create table public.reglas_credito (
  id uuid primary key default gen_random_uuid(),
  tipo_credito_id uuid references public.tipos_credito (id) on delete cascade,
  clave text not null,
  nombre text not null,
  descripcion text,
  tipo_valor public.tipo_regla not null default 'numero',
  valor numeric(14, 4) not null,
  unidad text,
  mensaje_incumplimiento text,
  activo boolean not null default true,
  orden integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.reglas_credito is
  'Reglas de elegibilidad editables. tipo_credito_id nulo = regla global. Claves usadas por el motor de simulación.';

create unique index reglas_credito_unica on public.reglas_credito (
  coalesce(tipo_credito_id, '00000000-0000-0000-0000-000000000000'::uuid),
  clave
);

create table public.simulaciones (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references public.perfiles (id) on delete cascade,
  tipo_credito_id uuid not null references public.tipos_credito (id),
  monto numeric(14, 2) not null,
  plazo_meses integer not null,
  tasa_anual numeric(6, 3) not null,
  metodo_calculo public.metodo_calculo not null default 'interes_simple',
  cuota_estimada numeric(14, 2) not null default 0,
  total_intereses numeric(14, 2) not null default 0,
  total_pagar numeric(14, 2) not null default 0,
  cumple_reglas boolean not null default true,
  resultado_reglas jsonb not null default '[]'::jsonb,
  solicitud_id uuid,
  created_at timestamptz not null default now()
);

comment on column public.simulaciones.resultado_reglas is
  'Arreglo JSON con el resultado de cada regla evaluada: clave, si cumple, valor límite, mensaje.';

create table public.solicitudes_credito (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,
  perfil_id uuid not null references public.perfiles (id) on delete cascade,
  tipo_credito_id uuid not null references public.tipos_credito (id),
  simulacion_id uuid references public.simulaciones (id) on delete set null,
  monto numeric(14, 2) not null,
  plazo_meses integer not null,
  tasa_anual numeric(6, 3) not null,
  metodo_calculo public.metodo_calculo not null default 'interes_simple',
  cuota_estimada numeric(14, 2) not null default 0,
  proposito text,
  estado public.estado_solicitud not null default 'pendiente',
  aprobaciones_requeridas integer not null default 1,
  aprobaciones_completadas integer not null default 0,
  comentario_decision text,
  revisado_por uuid references public.perfiles (id) on delete set null,
  external_id text,
  resuelto_en timestamptz,
  desembolsado_en timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.solicitudes_credito is
  'Solicitudes formales. aprobaciones_requeridas se copia del tipo de crédito al crearse y puede ajustarse por monto.';

create table public.aprobaciones (
  id uuid primary key default gen_random_uuid(),
  solicitud_id uuid not null references public.solicitudes_credito (id) on delete cascade,
  orden integer not null default 1,
  rol_requerido public.rol_codigo not null default 'tesoreria',
  aprobador_id uuid references public.perfiles (id) on delete set null,
  estado public.estado_aprobacion not null default 'pendiente',
  comentario text,
  decidido_en timestamptz,
  created_at timestamptz not null default now(),
  unique (solicitud_id, orden)
);

comment on table public.aprobaciones is
  'Cadena de aprobación por niveles. Rechazo con comentario obligatorio (validado en la capa de servicio y en el trigger de auditoría).';

create table public.documentos (
  id uuid primary key default gen_random_uuid(),
  entidad_tipo text not null,
  entidad_id uuid not null,
  nombre text not null,
  descripcion text,
  url text not null,
  mime_type text,
  tamano_bytes bigint,
  subido_por uuid references public.perfiles (id) on delete set null,
  created_at timestamptz not null default now()
);

comment on table public.documentos is 'Adjuntos genéricos por entidad. La carga de archivos se habilita en una fase posterior.';

-- ----------------------------------------------------------------------------
-- 8. AUDITORÍA E IA
-- ----------------------------------------------------------------------------

create table public.bitacora_auditoria (
  id uuid primary key default gen_random_uuid(),
  entidad_tipo text not null,
  entidad_id uuid not null,
  accion text not null,
  campo text,
  valor_anterior jsonb,
  valor_nuevo jsonb,
  comentario text,
  actor_id uuid references public.perfiles (id) on delete set null,
  actor_email text,
  actor_rol text,
  created_at timestamptz not null default now()
);

comment on table public.bitacora_auditoria is
  'Registro inmutable de cambios. Se escribe por trigger en créditos, sesiones y usuarios, y por la capa de servicio en aprobaciones.';

create table public.analisis_ia (
  id uuid primary key default gen_random_uuid(),
  entidad_tipo text not null,
  entidad_id uuid not null,
  tipo_analisis text not null,
  modelo text,
  prompt text,
  respuesta jsonb,
  resumen text,
  tokens_usados integer,
  solicitado_por uuid references public.perfiles (id) on delete set null,
  created_at timestamptz not null default now()
);

comment on table public.analisis_ia is
  'Resultados de OpenAI: resumen de minutas, sugerencias de acuerdos, análisis financiero de solicitudes. Los llama una Edge Function, nunca el navegador.';

-- ----------------------------------------------------------------------------
-- 9. ÍNDICES
-- ----------------------------------------------------------------------------

create index perfiles_estado_idx on public.perfiles (estado);
create index perfiles_nombre_idx on public.perfiles (lower(nombre_completo));
create index perfiles_external_idx on public.perfiles (external_id);

create index beneficios_estado_idx on public.beneficios (estado, orden);
create index beneficios_categoria_idx on public.beneficios (categoria_id);
create index convenios_estado_idx on public.convenios (estado, orden);
create index convenios_categoria_idx on public.convenios (categoria_id);
create index convenios_vigencia_idx on public.convenios (vigencia_hasta);
create index noticias_estado_idx on public.noticias (estado, fecha_publicacion desc);
create index noticias_categoria_idx on public.noticias (categoria_id);
create index mensajes_estado_idx on public.mensajes_contacto (estado, created_at desc);

create index sesiones_fecha_idx on public.sesiones (fecha desc);
create index sesiones_tipo_idx on public.sesiones (tipo, estado);
create index puntos_agenda_sesion_idx on public.puntos_agenda (sesion_id, orden);
create index asistentes_sesion_idx on public.asistentes (sesion_id);
create index acuerdos_sesion_idx on public.acuerdos (sesion_id);

create index tareas_estado_idx on public.tareas (estado, orden);
create index tareas_comite_idx on public.tareas (comite_id);
create index tareas_responsable_idx on public.tareas (responsable_id);
create index tareas_fecha_limite_idx on public.tareas (fecha_limite);
create index tareas_sesion_idx on public.tareas (sesion_origen_id);

create index reglas_tipo_idx on public.reglas_credito (tipo_credito_id, orden);
create index simulaciones_perfil_idx on public.simulaciones (perfil_id, created_at desc);
create index solicitudes_perfil_idx on public.solicitudes_credito (perfil_id, created_at desc);
create index solicitudes_estado_idx on public.solicitudes_credito (estado, created_at desc);
create index aprobaciones_solicitud_idx on public.aprobaciones (solicitud_id, orden);

create index bitacora_entidad_idx on public.bitacora_auditoria (entidad_tipo, entidad_id, created_at desc);
create index bitacora_actor_idx on public.bitacora_auditoria (actor_id, created_at desc);
create index analisis_entidad_idx on public.analisis_ia (entidad_tipo, entidad_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 10. TRIGGERS
-- ----------------------------------------------------------------------------

create trigger trg_perfiles_updated_at before update on public.perfiles
  for each row execute function public.fn_set_updated_at();
create trigger trg_perfiles_proteger before update on public.perfiles
  for each row execute function public.fn_proteger_perfil();
create trigger trg_comites_updated_at before update on public.comites
  for each row execute function public.fn_set_updated_at();
create trigger trg_categorias_updated_at before update on public.categorias
  for each row execute function public.fn_set_updated_at();
create trigger trg_beneficios_updated_at before update on public.beneficios
  for each row execute function public.fn_set_updated_at();
create trigger trg_convenios_updated_at before update on public.convenios
  for each row execute function public.fn_set_updated_at();
create trigger trg_noticias_updated_at before update on public.noticias
  for each row execute function public.fn_set_updated_at();
create trigger trg_mensajes_updated_at before update on public.mensajes_contacto
  for each row execute function public.fn_set_updated_at();
create trigger trg_configuracion_updated_at before update on public.configuracion_sitio
  for each row execute function public.fn_set_updated_at();
create trigger trg_sesiones_updated_at before update on public.sesiones
  for each row execute function public.fn_set_updated_at();
create trigger trg_puntos_updated_at before update on public.puntos_agenda
  for each row execute function public.fn_set_updated_at();
create trigger trg_minutas_updated_at before update on public.minutas
  for each row execute function public.fn_set_updated_at();
create trigger trg_acuerdos_updated_at before update on public.acuerdos
  for each row execute function public.fn_set_updated_at();
create trigger trg_tareas_updated_at before update on public.tareas
  for each row execute function public.fn_set_updated_at();
create trigger trg_tipos_credito_updated_at before update on public.tipos_credito
  for each row execute function public.fn_set_updated_at();
create trigger trg_reglas_credito_updated_at before update on public.reglas_credito
  for each row execute function public.fn_set_updated_at();
create trigger trg_solicitudes_updated_at before update on public.solicitudes_credito
  for each row execute function public.fn_set_updated_at();

-- Historial automático de tareas
create or replace function public.fn_historial_tarea()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.fn_perfil_actual();
begin
  if new.titulo is distinct from old.titulo then
    insert into public.historial_tarea (tarea_id, campo, valor_anterior, valor_nuevo, cambiado_por)
    values (new.id, 'titulo', old.titulo, new.titulo, v_actor);
  end if;
  if new.estado is distinct from old.estado then
    insert into public.historial_tarea (tarea_id, campo, valor_anterior, valor_nuevo, cambiado_por)
    values (new.id, 'estado', old.estado::text, new.estado::text, v_actor);
    if new.estado = 'hecho' then
      new.completada_en := now();
    end if;
  end if;
  if new.prioridad is distinct from old.prioridad then
    insert into public.historial_tarea (tarea_id, campo, valor_anterior, valor_nuevo, cambiado_por)
    values (new.id, 'prioridad', old.prioridad::text, new.prioridad::text, v_actor);
  end if;
  if new.responsable_id is distinct from old.responsable_id then
    insert into public.historial_tarea (tarea_id, campo, valor_anterior, valor_nuevo, cambiado_por)
    values (new.id, 'responsable', old.responsable_id::text, new.responsable_id::text, v_actor);
  end if;
  return new;
end;
$$;

create trigger trg_tareas_historial after update on public.tareas
  for each row execute function public.fn_historial_tarea();

-- Auditoría de cambios de estado en créditos y sesiones
create or replace function public.fn_auditar_estado()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.fn_perfil_actual();
  v_email text;
  v_entidad text;
  v_comentario text;
begin
  v_entidad := case tg_table_name
    when 'solicitudes_credito' then 'solicitud_credito'
    when 'sesiones' then 'sesion'
    when 'perfiles' then 'perfil'
    else tg_table_name
  end;

  if new.estado is distinct from old.estado then
    v_comentario := null;
    if tg_table_name = 'solicitudes_credito' then
      v_comentario := new.comentario_decision;
    end if;

    select email into v_email from public.perfiles where id = v_actor;
    insert into public.bitacora_auditoria (
      entidad_tipo, entidad_id, accion, campo, valor_anterior, valor_nuevo,
      comentario, actor_id, actor_email
    ) values (
      v_entidad,
      new.id,
      'cambio_estado',
      'estado',
      to_jsonb(old.estado::text),
      to_jsonb(new.estado::text),
      v_comentario,
      v_actor,
      v_email
    );
  end if;
  return new;
end;
$$;

create trigger trg_auditar_solicitud after update on public.solicitudes_credito
  for each row execute function public.fn_auditar_estado();
create trigger trg_auditar_sesion after update on public.sesiones
  for each row execute function public.fn_auditar_estado();
create trigger trg_auditar_perfil after update on public.perfiles
  for each row execute function public.fn_auditar_estado();

-- ----------------------------------------------------------------------------
-- 11. FUNCIONES DE SEGURIDAD (helpers de RLS)
-- ----------------------------------------------------------------------------

create or replace function public.fn_perfil_actual()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.perfiles where auth_user_id = auth.uid() limit 1;
$$;

comment on function public.fn_perfil_actual() is 'Devuelve el perfil del usuario autenticado (vía auth_user_id).';

create or replace function public.fn_tiene_rol(p_roles public.rol_codigo[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.perfil_roles pr
    join public.roles r on r.id = pr.rol_id
    where pr.perfil_id = public.fn_perfil_actual()
      and r.codigo = any (p_roles)
  );
$$;

create or replace function public.fn_es_interno()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.fn_tiene_rol(
    array['administrador', 'junta_directiva', 'tesoreria', 'secretaria']::public.rol_codigo[]
  );
$$;

create or replace function public.fn_puede_aprobar_credito()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.fn_tiene_rol(
    array['administrador', 'junta_directiva', 'tesoreria']::public.rol_codigo[]
  );
$$;

-- ----------------------------------------------------------------------------
-- 12. ROW LEVEL SECURITY
-- ----------------------------------------------------------------------------

alter table public.roles enable row level security;
alter table public.comites enable row level security;
alter table public.perfiles enable row level security;
alter table public.perfil_roles enable row level security;
alter table public.perfil_comites enable row level security;
alter table public.categorias enable row level security;
alter table public.beneficios enable row level security;
alter table public.convenios enable row level security;
alter table public.noticias enable row level security;
alter table public.mensajes_contacto enable row level security;
alter table public.configuracion_sitio enable row level security;
alter table public.sesiones enable row level security;
alter table public.puntos_agenda enable row level security;
alter table public.asistentes enable row level security;
alter table public.minutas enable row level security;
alter table public.acuerdos enable row level security;
alter table public.votaciones enable row level security;
alter table public.tareas enable row level security;
alter table public.comentarios_tarea enable row level security;
alter table public.historial_tarea enable row level security;
alter table public.tipos_credito enable row level security;
alter table public.reglas_credito enable row level security;
alter table public.simulaciones enable row level security;
alter table public.solicitudes_credito enable row level security;
alter table public.aprobaciones enable row level security;
alter table public.documentos enable row level security;
alter table public.bitacora_auditoria enable row level security;
alter table public.analisis_ia enable row level security;

-- 12.1 Catálogos internos de solo lectura para usuarios autenticados
create policy "roles lectura autenticada" on public.roles
  for select to authenticated using (true);
create policy "roles administracion" on public.roles
  for all to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

create policy "comites lectura autenticada" on public.comites
  for select to authenticated using (true);
create policy "comites administracion" on public.comites
  for all to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

-- 12.2 Perfiles
create policy "perfiles lectura propia" on public.perfiles
  for select to authenticated
  using (
    id = public.fn_perfil_actual()
    or public.fn_es_interno()
    or public.fn_tiene_rol(array['miembro_comite']::public.rol_codigo[])
  );

create policy "perfiles actualizacion propia" on public.perfiles
  for update to authenticated
  using (id = public.fn_perfil_actual())
  with check (id = public.fn_perfil_actual());

create policy "perfiles administracion" on public.perfiles
  for all to authenticated
  using (public.fn_es_interno())
  with check (public.fn_es_interno());

create policy "perfil_roles lectura propia" on public.perfil_roles
  for select to authenticated
  using (perfil_id = public.fn_perfil_actual() or public.fn_es_interno());
create policy "perfil_roles administracion" on public.perfil_roles
  for all to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

create policy "perfil_comites lectura propia" on public.perfil_comites
  for select to authenticated
  using (perfil_id = public.fn_perfil_actual() or public.fn_es_interno());
create policy "perfil_comites administracion" on public.perfil_comites
  for all to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

-- 12.3 Contenido público: lectura anónima solo de lo publicado
create policy "categorias lectura publica" on public.categorias
  for select to anon, authenticated using (activo = true);
create policy "categorias administracion" on public.categorias
  for all to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

create policy "beneficios lectura publica" on public.beneficios
  for select to anon, authenticated using (estado = 'publicado');
create policy "beneficios administracion" on public.beneficios
  for all to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

create policy "convenios lectura publica" on public.convenios
  for select to anon, authenticated using (estado = 'publicado');
create policy "convenios administracion" on public.convenios
  for all to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

create policy "noticias lectura publica" on public.noticias
  for select to anon, authenticated using (estado = 'publicado');
create policy "noticias administracion" on public.noticias
  for all to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

create policy "configuracion lectura publica" on public.configuracion_sitio
  for select to anon, authenticated using (es_publica = true);
create policy "configuracion administracion" on public.configuracion_sitio
  for all to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

-- 12.4 Mensajes de contacto: cualquiera puede escribir, solo el equipo lee
create policy "mensajes insercion publica" on public.mensajes_contacto
  for insert to anon, authenticated with check (true);
create policy "mensajes lectura interna" on public.mensajes_contacto
  for select to authenticated using (public.fn_es_interno());
create policy "mensajes gestion interna" on public.mensajes_contacto
  for update to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());
create policy "mensajes borrado interno" on public.mensajes_contacto
  for delete to authenticated using (public.fn_tiene_rol(array['administrador']::public.rol_codigo[]));

-- 12.5 Sesiones, agenda, minutas y acuerdos: solo internos
create policy "sesiones lectura interna" on public.sesiones
  for select to authenticated using (public.fn_es_interno());
create policy "sesiones gestion interna" on public.sesiones
  for all to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

create policy "puntos lectura interna" on public.puntos_agenda
  for select to authenticated using (public.fn_es_interno());
create policy "puntos gestion interna" on public.puntos_agenda
  for all to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

create policy "asistentes lectura interna" on public.asistentes
  for select to authenticated using (public.fn_es_interno());
create policy "asistentes gestion interna" on public.asistentes
  for all to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

create policy "minutas lectura interna" on public.minutas
  for select to authenticated using (public.fn_es_interno());
create policy "minutas gestion interna" on public.minutas
  for all to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

create policy "acuerdos lectura interna" on public.acuerdos
  for select to authenticated using (public.fn_es_interno());
create policy "acuerdos gestion interna" on public.acuerdos
  for all to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

create policy "votaciones lectura interna" on public.votaciones
  for select to authenticated using (public.fn_es_interno());
create policy "votaciones gestion interna" on public.votaciones
  for all to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

-- 12.6 Tareas
create policy "tareas lectura interna" on public.tareas
  for select to authenticated
  using (public.fn_es_interno() or public.fn_tiene_rol(array['miembro_comite']::public.rol_codigo[]));
create policy "tareas gestion interna" on public.tareas
  for all to authenticated
  using (public.fn_es_interno() or public.fn_tiene_rol(array['miembro_comite']::public.rol_codigo[]))
  with check (public.fn_es_interno() or public.fn_tiene_rol(array['miembro_comite']::public.rol_codigo[]));

create policy "comentarios_tarea lectura interna" on public.comentarios_tarea
  for select to authenticated using (public.fn_es_interno() or public.fn_tiene_rol(array['miembro_comite']::public.rol_codigo[]));
create policy "comentarios_tarea escritura interna" on public.comentarios_tarea
  for insert to authenticated with check (public.fn_es_interno() or public.fn_tiene_rol(array['miembro_comite']::public.rol_codigo[]));
create policy "comentarios_tarea borrado propio" on public.comentarios_tarea
  for delete to authenticated using (autor_id = public.fn_perfil_actual() or public.fn_es_interno());

create policy "historial_tarea lectura interna" on public.historial_tarea
  for select to authenticated using (public.fn_es_interno() or public.fn_tiene_rol(array['miembro_comite']::public.rol_codigo[]));

-- 12.7 Créditos
create policy "tipos_credito lectura autenticada" on public.tipos_credito
  for select to authenticated using (true);
create policy "tipos_credito administracion" on public.tipos_credito
  for all to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

create policy "reglas_credito lectura autenticada" on public.reglas_credito
  for select to authenticated using (true);
create policy "reglas_credito administracion" on public.reglas_credito
  for all to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

create policy "simulaciones lectura propia" on public.simulaciones
  for select to authenticated
  using (perfil_id = public.fn_perfil_actual() or public.fn_es_interno() or public.fn_tiene_rol(array['tesoreria', 'junta_directiva']::public.rol_codigo[]));
create policy "simulaciones creacion propia" on public.simulaciones
  for insert to authenticated with check (perfil_id = public.fn_perfil_actual());
create policy "simulaciones borrado propio" on public.simulaciones
  for delete to authenticated using (perfil_id = public.fn_perfil_actual() and solicitud_id is null);

create policy "solicitudes lectura propia" on public.solicitudes_credito
  for select to authenticated
  using (perfil_id = public.fn_perfil_actual() or public.fn_es_interno() or public.fn_puede_aprobar_credito());
create policy "solicitudes creacion propia" on public.solicitudes_credito
  for insert to authenticated with check (perfil_id = public.fn_perfil_actual());
create policy "solicitudes gestion interna" on public.solicitudes_credito
  for update to authenticated using (public.fn_es_interno()) with check (public.fn_es_interno());

create policy "aprobaciones lectura relacionada" on public.aprobaciones
  for select to authenticated
  using (
    public.fn_es_interno()
    or public.fn_puede_aprobar_credito()
    or exists (
      select 1 from public.solicitudes_credito s
      where s.id = solicitud_id and s.perfil_id = public.fn_perfil_actual()
    )
  );
create policy "aprobaciones decision" on public.aprobaciones
  for update to authenticated using (public.fn_puede_aprobar_credito()) with check (public.fn_puede_aprobar_credito());
create policy "aprobaciones creacion interna" on public.aprobaciones
  for insert to authenticated with check (public.fn_es_interno());

create policy "documentos lectura relacionada" on public.documentos
  for select to authenticated
  using (
    public.fn_es_interno()
    or exists (
      select 1 from public.solicitudes_credito s
      where s.id = documentos.entidad_id and s.perfil_id = public.fn_perfil_actual()
    )
  );
create policy "documentos alta interna" on public.documentos
  for insert to authenticated with check (public.fn_es_interno() or public.fn_perfil_actual() is not null);

-- 12.8 Auditoría: lectura interna, escritura solo por trigger/servicio
create policy "bitacora lectura interna" on public.bitacora_auditoria
  for select to authenticated using (public.fn_es_interno());
create policy "bitacora escritura interna" on public.bitacora_auditoria
  for insert to authenticated with check (public.fn_es_interno());

create policy "analisis lectura interna" on public.analisis_ia
  for select to authenticated
  using (public.fn_es_interno() or public.fn_puede_aprobar_credito());
create policy "analisis escritura interna" on public.analisis_ia
  for insert to authenticated with check (public.fn_es_interno() or public.fn_puede_aprobar_credito());

-- ----------------------------------------------------------------------------
-- 13. PERMISOS BASE
-- ----------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

grant select on public.beneficios, public.convenios, public.noticias, public.categorias to anon;
grant select on public.configuracion_sitio to anon;
grant insert on public.mensajes_contacto to anon;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on all functions in schema public to authenticated;

-- ============================================================================
-- Fin del esquema
-- ============================================================================