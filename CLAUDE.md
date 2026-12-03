# CLAUDE.md — ASEOLO

Documento de traspaso para continuar el desarrollo sin perder contexto. Léelo completo antes de tocar código.

---

## 1. Descripción del proyecto

ASEOLO es una **asociación solidarista costarricense**. El producto tiene tres capas:

1. **Sitio público** informativo: propuesta de valor, beneficios, convenios, noticias, contacto y acceso de asociados.
2. **Área de asociados** (requiere sesión): perfil, convenios y beneficios vigentes, calculadora financiera, estado de sus créditos.
3. **Panel administrativo** (solo roles internos): gestión de contenido, sesiones y minutas, backlog de tareas, bandeja de créditos con aprobaciones, configuración y auditoría.

- Idioma de interfaz: **español (es-CR)**.
- Moneda: **colones costarricenses (CRC)**, formato `₡1.234.567,89`.
- Tono visual: cercano, alegre y confiable, con la paleta oficial del logo.
- Identidad de marca: **azul marino** (institucional), **azul celeste** (acción), **verde lima** (energía) y **naranja** (calidez). Lema: «¡Crecemos juntos!».
- El frontend se construye en **Readdy** (React + Vite + Tailwind) y el desarrollo continúa en **Claude Code**.

### Glosario solidarista

| Término | Significado |
|---|---|
| Asociado | Persona afiliada a la asociación, dueña de su ahorro y sujeto de crédito |
| Ahorro acumulado | Saldo de ahorro del asociado en la asociación (dato espejo del sistema externo) |
| Aporte / cuota de asociación | Monto periódico obligatorio que da derecho a los beneficios |
| Junta Directiva | Órgano de gobierno: presidencia, secretaría, tesorería y vocales |
| Asamblea General | Máxima autoridad; aprueba estados financieros y reformas |
| Comité | Grupo de trabajo temático (crédito, bienestar social, educación, fiscalización, comunicación) |
| Quórum | Número mínimo de asistentes para que la sesión sea válida |
| Minuta / acta | Registro oficial de lo discutido y acordado en una sesión |
| Acuerdo | Decisión formal de un órgano, con votación y responsable de ejecución |
| Fondo de crédito | Recursos disponibles para préstamos a asociados |
| Convenio | Alianza con un comercio que otorga descuentos a los asociados |
| Solidarismo | Modelo costarricense de ahorro y previsión social sin fines de lucro |

---

## 2. Stack y relación con Readdy

| Capa | Tecnología |
|---|---|
| Frontend | React 19 + TypeScript + Vite + TailwindCSS 3.4 |
| Ruteo | `react-router-dom` v7 (`BrowserRouter` con `__BASE_PATH__`) |
| Iconos | Remix Icon / Font Awesome vía CDN en `index.html` |
| Backend | **Supabase propio del cliente** (PostgreSQL + Auth + Storage + Edge Functions) |
| IA | OpenAI, siempre invocada desde una Edge Function |

### Reglas de Readdy que se conservan

- Solo se agregan o modifican archivos dentro de `src/`; los archivos `.sql` y `.md` de la raíz son entregables de documentación.
- `package.json` solo permite editar `dependencies`; no se baja la versión de React.
- Rutas en `src/router/config.tsx` (export default de `RouteObject[]`); no se modifica `src/router/index.ts`.
- `BrowserRouter basename={__BASE_PATH__}` en `src/App.tsx`.
- Importaciones entre carpetas **siempre** con el alias `@/` — nunca `../`.
- Datos de demostración viven en `src/mocks/*.ts` con `export const`, sin funciones ni imports.
- Los formularios de contacto usan el servicio de formularios integrado o la tabla `mensajes_contacto` (no ambos).

---

## 3. Estructura de carpetas

```
/
├── schema.sql                  # Esquema completo (tablas, RLS, triggers)
├── seed.sql                    # Datos de ejemplo
├── project_plan.md             # Plan y fases
├── PROMPTS-READDY.md           # Prompts por módulo para Readdy
├── CLAUDE.md                   # Este documento
└── src/
    ├── components/
    │   ├── base/               # Botones, inputs, badges, tablas, modales
    │   └── feature/            # Header, Footer, layouts, guards de rol
    ├── hooks/                  # useAuth, useSesion, usePermisos, useDebounce
    ├── lib/
    │   ├── supabase.ts         # Cliente singleton
    │   ├── finance.ts          # Motor de cálculo (interés simple / francés)
    │   ├── format.ts           # CRC, fechas es-CR, cédula
    │   └── audit.ts            # Helper de bitácora
    ├── services/               # Capa de servicios / adaptadores
    │   ├── financeService.ts   # Ahorro y salario (mock → API externa)
    │   ├── creditoService.ts   # Simulación, reglas, solicitudes, aprobaciones
    │   ├── sesionService.ts    # Sesiones, agenda, minutas, acuerdos
    │   ├── contenidoService.ts # Beneficios, convenios, noticias, mensajes
    │   └── iaService.ts        # Llamadas a Edge Functions de OpenAI
    ├── mocks/                  # Datos temporales de demostración
    ├── pages/
    │   ├── home/               # Sitio público
    │   ├── beneficios/
    │   ├── convenios/
    │   ├── noticias/
    │   ├── contacto/
    │   ├── acceso/             # Login
    │   ├── asociado/           # Área privada
    │   └── admin/              # Panel administrativo
    ├── router/config.tsx
    └── styles (index.css)
```

### Convenciones de código y nombres

- Componentes y páginas: `PascalCase.tsx`; páginas siempre `page.tsx` dentro de su carpeta.
- Hooks: `useAlgo.ts`. Servicios: `algoService.ts`. Tipos: `src/types/*.ts` con `PascalCase`.
- Tablas y columnas en la base de datos: **snake_case en español** (`solicitudes_credito`, `fecha_limite`).
- Enums de base de datos: valores en `snake_case` sin tildes (`en_revision`, `junta_directiva`).
- En el frontend, los tipos TypeScript reflejan el nombre de la tabla en `PascalCase` (`SolicitudCredito`).
- Nunca formatear dinero a mano: usar `formatCRC()`.
- Toda mutación relevante escribe bitácora (`audit.ts` → `bitacora_auditoria`).

---

## 4. Modelo de datos (resumen)

`schema.sql` crea 28 tablas. Relaciones principales:

```
auth.users 1 ─── 1 perfiles ─── N perfil_roles ─── N roles
                    │                  └── N perfil_comites ─── N comites
                    ├── N solicitudes_credito ─── N aprobaciones
                    │        └── N documentos
                    ├── N simulaciones
                    └── N tareas (responsable)

categorias 1 ─── N beneficios / convenios / noticias
sesiones 1 ─── N puntos_agenda
         1 ─── 1 minutas
         1 ─── N asistentes
         1 ─── N acuerdos ─── N votaciones
                          └── 1 tareas (acuerdo_origen_id)

tipos_credito 1 ─── N reglas_credito
              1 ─── N solicitudes_credito

bitacora_auditoria, analisis_ia: registro transversal por entidad_tipo + entidad_id
```

### Decisiones clave

- `perfiles.auth_user_id` (no `id`) enlaza con `auth.users`, para poder cargar el seed sin usuarios de Auth.
- `perfiles.external_id` es el vínculo con el sistema externo de ahorro y salario.
- `fn_perfil_actual()` resuelve el perfil del usuario autenticado; `fn_es_interno()` y `fn_tiene_rol()` son la base de todas las políticas RLS.
- Un trigger (`trg_perfiles_proteger`) impide que un asociado modifique su ahorro, salario, estado o `external_id`.
- `fn_historial_tarea` registra automáticamente cambios de título, estado, prioridad y responsable.
- `fn_auditar_estado` escribe en `bitacora_auditoria` cada cambio de estado en solicitudes, sesiones y perfiles.

---

## 5. Matriz de roles y permisos

Roles: `asociado`, `administrador`, `junta_directiva`, `tesoreria`, `secretaria`, `miembro_comite`.

L = leer · C = crear · E = editar · A = aprobar · B = borrar

| Módulo | asociado | administrador | junta_directiva | tesoreria | secretaria | miembro_comite |
|---|---|---|---|---|---|---|
| Contenido público (publicado) | L | L C E B | L C E B | L | L C E B | L |
| Borradores y estados | — | L C E B | L C E B | — | L C E | — |
| Mensajes de contacto | — | L E B | L E | — | L E | — |
| Beneficios / convenios / noticias | L (vigentes) | L C E B | L C E B | L | L C E B | L |
| Configuración del sitio | L (público) | L E | L E | L | L E | — |
| Sesiones y agenda | — | L C E B | L C E A | L | L C E B | L |
| Minutas y acuerdos | — | L C E B | L E A | L | L C E B | L |
| Tareas del backlog | — | L C E B | L C E | L | L C E | L C E (su comité) |
| Comentarios de tarea | — | L C B | L C | L C | L C | L C (propias) |
| Simulaciones | propias | todas | todas | todas | propias | propias |
| Solicitudes de crédito | propias L | L C E B | L A | L A | L | L (consulta) |
| Aprobaciones | — | A | A | A | — | — |
| Bitácora de auditoría | — | L | L | L | L | — |
| Usuarios y roles | — | L C E B | L | L | L | — |
| Comités | L | L C E B | L C E | L | L C E | L |
| Tipos de crédito y reglas | L | L C E B | L E | L E | L | L |
| Análisis de IA | — | L C | L C | L C | L | — |

Reglas duras:

1. Un asociado **solo** ve sus propios `perfiles`, `simulaciones`, `solicitudes_credito`, `aprobaciones` y `documentos`.
2. El contenido público (`estado = 'publicado'`) es legible sin sesión; los borradores nunca.
3. Aprobar o rechazar un crédito requiere `tesoreria`, `junta_directiva` o `administrador`, y comentario obligatorio en el rechazo.
4. Solo `administrador` puede borrar registros maestros y usuarios.
5. Ningún rol puede borrar la bitácora.

---

## 6. Reglas de crédito: dónde viven y cómo se extienden

Las reglas **no están en el código**. Viven en `tipos_credito` y `reglas_credito` y se editan desde `/admin/configuracion`.

- `tipo_credito_id = NULL` → regla global, aplica a todos los productos.
- `tipo_credito_id = X` → regla específica del producto X (tiene prioridad sobre la global con la misma `clave`).

Claves implementadas por el motor (`src/lib/finance.ts`):

| clave | unidad | Efecto |
|---|---|---|
| `antiguedad_minima_meses` | meses | Meses de asociación requeridos |
| `porcentaje_max_ahorro` | % | Monto máximo solicitable sobre ahorro acumulado |
| `relacion_cuota_ingreso_max` | % | Cuota máxima sobre salario mensual |
| `plazo_max_meses` | meses | Plazo máximo |
| `monto_maximo` | CRC | Tope de monto |
| `requiere_aval` | booleano | Exige avalúo/documentación |

Además cada tipo define `tasa_anual`, `metodo_calculo` (`interes_simple` por defecto o `amortizacion_francesa`), `plazo_min_meses`, `plazo_max_meses`, `monto_min`, `monto_max` y `aprobaciones_requeridas`.

### Para agregar una regla nueva

1. Insertar la fila en `reglas_credito` (desde el admin, sin tocar código).
2. Agregar el evaluador en `src/lib/finance.ts` dentro de `evaluarReglas()`, con la misma `clave`.
3. Guardar el resultado en `simulaciones.resultado_reglas` (`{ clave, cumple, limite, valor, mensaje }`).
4. Mostrar el mensaje de incumplimiento en la UI usando `mensaje_incumplimiento` de la base.

### Aprobaciones en cadena

`aprobaciones_requeridas` se copia del tipo de crédito a la solicitud y puede ajustarse por monto. Cada nivel es una fila en `aprobaciones` con `orden`, `rol_requerido` y `estado`. Cuando todas aprueban, la solicitud pasa a `aprobada`; un rechazo la deja en `rechazada` con `comentario_decision` obligatorio. Todo cambio queda en `bitacora_auditoria`.

---

## 7. Integración con el sistema externo

Todos los accesos pasan por `src/services/financeService.ts`. La interfaz es:

```ts
export interface FinanceProvider {
  getAssociateSnapshot(externalId: string): Promise<AssociateSnapshot>;
  // { externalId, ahorroAcumulado, salarioMensual, antiguedadMeses, estado }
}
```

- Hoy: `mockFinanceProvider` con datos de ejemplo **marcados visiblemente** en la UI ("datos de ejemplo").
- Mañana: `httpFinanceProvider` que llama a una Edge Function `finance-bridge`, que a su vez consulta el sistema externo.
- **Nunca** se consulta el sistema externo desde un componente React.

### Contrato previsto

| Dirección | Dato | Formato |
|---|---|---|
| Salida | `external_id` del asociado | string |
| Entrada | `ahorro_acumulado` | decimal CRC |
| Entrada | `salario_mensual` | decimal CRC |
| Entrada | `fecha_ingreso` | ISO date |
| Entrada | `estado_asociado` | activo / inactivo / suspendido |
| Salida | solicitud aprobada (`SolicitudAprobada`) | id, monto, plazo, tasa, external_id |

Puntos de integración marcados en el código con `// TODO(integracion):`.

---

## 8. Estado actual

### Hecho
- `schema.sql` completo: 28 tablas, enums, índices, triggers de `updated_at`, historial de tareas, auditoría de estados, helpers de RLS y políticas por tabla.
- **Base de datos desplegada** en el proyecto SaaS Supabase del cliente: tablas, enums, índices, triggers y políticas RLS activas.
  - Nota de entorno: el editor SQL del proyecto bloquea `COMMENT ON` y `DROP`, por lo que los comentarios del esquema no se aplicaron (siguen en `schema.sql` como documentación) y quedaron 3 objetos de prueba (`prueba_tabla`, `prueba_enum`, funciones `prueba_fn`, `prueba_fn2`, `prueba_fn3`) que deben borrarse a mano desde el Dashboard.
- **Seed cargado y verificado**: 6 roles, 5 comités, 8 perfiles, 12 categorías, 6 beneficios, 5 convenios, 3 noticias, 3 mensajes, 5 claves de configuración, 3 tipos de crédito, 8 reglas, 3 sesiones, 4 puntos de agenda, 1 minuta, 4 acuerdos, 16 votaciones, 6 tareas, 3 simulaciones/solicitudes, 3 aprobaciones y 5 registros de bitácora.
- Los `perfiles` existen con `auth_user_id = null`: falta crear los usuarios en Supabase Auth y enlazarlos.
- `seed.sql`: 6 roles, 5 comités, 8 perfiles, 12 categorías, 6 beneficios, 5 convenios, 3 noticias, 3 mensajes, configuración del sitio, 3 tipos de crédito con 8 reglas, 3 sesiones con agenda/minuta/votaciones, 6 tareas con comentarios e historial, 3 solicitudes con aprobaciones, documentos de ejemplo, bitácora y análisis de IA.
- `project_plan.md`, `CLAUDE.md`, `PROMPTS-READDY.md`.
- Portada del sitio público rediseñada con la identidad del logo (marino, celeste, lima y naranja): hero animado, contadores, beneficios filtrables por categoría, simulador de crédito interactivo, convenios con búsqueda y filtros, noticias, carrusel de testimonios, contacto y pie con CTA. Logo real en encabezado, pie y pantalla de acceso.

### Etapa 4 — autenticación y área privada (hecho)
- Cliente único de Supabase (`src/lib/supabase.ts`), motor financiero (`src/lib/finance.ts`) y formateo de colones/fechas (`src/lib/format.ts`).
- Autenticación real con Supabase Auth: `AuthProvider` + `useAuth` (`src/hooks/useAuth.tsx`), inicio de sesión en `/acceso`, sesión persistente y cierre de sesión.
- Guarda de rutas `ProtectedRoute` (`src/components/feature/ProtectedRoute.tsx`): sin sesión redirige a `/acceso`, y admite `requiereInterno` para el futuro panel administrativo.
- Área de asociados en `/mi` con armazón propio (`src/pages/asociado/components/AsociadoLayout.tsx`):
  - `/mi/perfil`: datos de afiliación y edición de teléfono y dirección (ahorro, salario y `external_id` en solo lectura).
  - `/mi/beneficios`: beneficios y convenios publicados y vigentes desde Supabase, con pestañas.
  - `/mi/calculadora`: simulador conectado a `tipos_credito` y `reglas_credito`; guarda en `simulaciones` y convierte en `solicitudes_credito`.
  - `/mi/solicitudes`: estado, avance de aprobaciones y observaciones de cada solicitud.
- Servicios nuevos: `creditoService`, `contenidoService` y `financeService` (adaptador de ahorro/salario con marca visible de «datos de ejemplo»).
- El botón del encabezado público cambia a «Mi área de asociado» cuando hay sesión activa.

### Pending operativo de acceso
Los 8 perfiles del seed siguen con `auth_user_id` nulo. Para habilitar el ingreso hay que crear los usuarios en Supabase → Authentication y luego enlazarlos:

```sql
update public.perfiles p
set auth_user_id = u.id
from auth.users u
where lower(u.email) = lower(p.email)
  and p.auth_user_id is null;
```

### Falta
- Enlazar los 8 perfiles con usuarios de Supabase Auth (paso operativo arriba).
- Listados y detalles de beneficios, convenios y noticias conectados a Supabase.
- Formulario de contacto → `mensajes_contacto` + bandeja administrativa.
- Calculadora con motor de reglas y guardado de simulaciones.
- Panel de contenido con borrador/publicado.
- Módulo de sesiones con minuta en vivo y votaciones.
- Kanban con arrastrar y soltar.
- Bandeja de créditos con aprobaciones en cadena.
- Edge Function `ia-analyze` (OpenAI) para minutas y análisis financiero.
- Carga de archivos a Storage desde `documentos`.

### Próximos pasos sugeridos
1. Crear los usuarios de Supabase Auth y enlazarlos con `perfiles`; probar el RLS con una sesión de asociado real.
2. Conectar la portada pública a Supabase (beneficios, convenios y noticias publicados) y retirar `src/mocks/home.ts`.
3. Panel administrativo de contenido con estados borrador/publicado y bandeja de mensajes.
4. Módulo de sesiones con agenda ordenable, minuta en vivo y votaciones.
5. Kanban del backlog con arrastrar y soltar e historial de tareas.
6. Bandeja de créditos con aprobaciones en cadena y bitácora de auditoría.
7. Edge Function `ia-analyze` para resúmenes de minutas y análisis financiero (requiere `OPENAI_API_KEY` como secreto del backend).

---

## 9. Comandos útiles y pruebas

```bash
npm install            # dependencias
npm run dev            # entorno local
npm run build          # build de producción
npm run type-check     # TypeScript sin emitir
npm run lint           # ESLint
```

Base de datos:

```bash
# Aplicar esquema y semilla en un proyecto Supabase
psql "$DATABASE_URL" -f schema.sql
psql "$DATABASE_URL" -f seed.sql

# Verificar que las políticas existen
psql "$DATABASE_URL" -c "select tablename, policyname from pg_policies order by 1;"

# Verificar triggers
psql "$DATABASE_URL" -c "select tgname, relname from pg_trigger where not tgisinternal order by 2;"
```

### Pruebas manuales de aceptación

| # | Prueba | Resultado esperado |
|---|---|---|
| 1 | Abrir el sitio en incógnito y consultar `beneficios` | Solo aparecen los de `estado = 'publicado'` |
| 2 | Con sesión de asociado, `select * from solicitudes_credito` | Solo sus propias filas |
| 3 | Cambiar `valor` de `relacion_cuota_ingreso_max` a 20 y simular | La simulación pasa a incumplir, sin cambios de código |
| 4 | Cerrar la sesión 04-2026 y buscarla en el historial | La minuta y los acuerdos se conservan |
| 5 | Convertir un acuerdo en tarea | La tarea queda con `sesion_origen_id` y `acuerdo_origen_id` |
| 6 | Rechazar una solicitud sin comentario | La operación falla por validación |
| 7 | Aprobar una solicitud | Aparece una fila en `bitacora_auditoria` con actor, fecha y estado anterior/nuevo |
| 8 | Ejecutar `schema.sql` + `seed.sql` desde cero | Sin errores, con todas las filas del seed |

---

## 10. Notas de estilo

- Paleta en cinco roles (`background`, `foreground`, `primary`, `accent`, `secondary`) con escala 50–950 en variables OKLCH; no se usan colores hex sueltos.
  - `foreground` = azul marino del logo (texto y bloques oscuros).
  - `primary` = azul celeste del logo (acción principal).
  - `accent` = verde lima del logo (energía, estados positivos).
  - `secondary` = naranja del logo (calidez, convenios y llamados alternos).
  - `background` = blancos con tinte celeste.
- Tipografía: `--font-heading` = Outfit (geométrica, cercana); `--font-body` y `--font-label` = Plus Jakarta Sans.
- Estilo: tarjetas redondeadas (radio `card` de 1.25rem), bordes de 2 px, sombras suaves, gradientes de marca, contadores animados, revelado al hacer scroll (`Reveal`), marquesina de aliados y microinteracciones en hover.
- Utilidades propias en `index.css`: `.degradado-logo`, `.degradado-calido`, `.marquesina`, `.flotar`, `.revelar`, `.rango-colorido` (sliders).
- Accesibilidad: contraste AA, foco visible, `aria-label` en iconos accionables, formularios con `label` asociado.