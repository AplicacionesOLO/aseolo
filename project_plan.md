# ASEOLO — Sitio público, área de asociados y panel administrativo

## 1. Descripción del proyecto

ASEOLO es una asociación solidarista costarricense. El producto tiene tres capas:

1. **Sitio público informativo**: propuesta de valor, beneficios, convenios, noticias, contacto y acceso de asociados.
2. **Área de asociados** (con sesión iniciada): perfil, convenios vigentes, calculadora financiera y estado de sus solicitudes de crédito.
3. **Panel administrativo** (roles internos): gestión de contenido, sesiones y minutas, tablero de tareas, bandeja de créditos con aprobaciones y bitácora de auditoría, y configuración de reglas del negocio.

Identidad sobria y confiable, interfaz en español (es-CR), moneda colones (CRC), diseño responsivo y accesible.

El frontend se construye en Readdy y el desarrollo continúa después en Claude Code, por eso el repositorio incluye `schema.sql`, `seed.sql` y `CLAUDE.md` como fuente de verdad del modelo de datos y las convenciones.

## 2. Estructura de páginas

### Sitio público
- `/` — Inicio (propuesta de valor, beneficios destacados, convenios, noticias, CTA)
- `/beneficios` — Listado filtrable por categoría
- `/beneficios/:slug` — Detalle de beneficio
- `/convenios` — Comercios aliados, descuento, condiciones, vigencia, contacto y logo
- `/noticias` — Listado con categorías y fecha
- `/noticias/:slug` — Detalle de noticia
- `/contacto` — Formulario + datos de la asociación y horario
- `/acceso` — Inicio de sesión de asociados

### Área de asociados
- `/mi/perfil` — Datos personales y de contacto
- `/mi/beneficios` — Beneficios y convenios vigentes
- `/mi/calculadora` — Simulador de crédito y conversión a solicitud
- `/mi/solicitudes` — Mis solicitudes y su estado
- `/mi/solicitudes/:id` — Detalle con bitácora visible para el asociado

### Panel administrativo
- `/admin` — Tablero general
- `/admin/contenido` — Beneficios, convenios, noticias, categorías, datos de contacto
- `/admin/mensajes` — Bandeja de contacto (nuevo / en proceso / resuelto)
- `/admin/sesiones` — Listado e historial con búsqueda
- `/admin/sesiones/:id` — Sesión: agenda ordenable, asistentes, quórum, minuta en vivo, votaciones
- `/admin/tareas` — Kanban y vista de lista
- `/admin/creditos` — Bandeja de solicitudes y detalle con aprobaciones y auditoría
- `/admin/configuracion` — Usuarios y roles, comités, tipos de crédito y parámetros de reglas

## 2.1 Roles del sistema

El sistema usa **dos roles**:

- **Administrador**: acceso al panel administrativo y a todas las funciones (contenido, mensajes, sesiones, tareas, créditos, configuración).
- **Asociado**: acceso únicamente al área de asociados.

Los cargos de la junta directiva (Presidencia, Vicepresidencia, Tesorería, Secretaría, Vocalías y Fiscalía) **no son roles del sistema**: se administran en la tabla `junta_directiva` y se usan en el sitio público, las sesiones, las minutas, los acuerdos y las aprobaciones de crédito.

## 2.2 Junta directiva

- Tabla `junta_directiva`: nombre, cargo, cédula, correo, teléfono, foto, orden y estado, con enlace opcional al perfil (`perfil_id`).
- Se publica en la portada del sitio (sección `#junta`) y se edita en **Contenido → Junta directiva**.
- Sus integrantes están disponibles como asistentes de sesiones y responsables de tareas y acuerdos.

## 3. Funcionalidades principales

- [x] Modelo de datos completo con RLS, triggers de `updated_at` y bitácora
- [x] Semilla con datos realistas para todos los módulos
- [x] Documentación de traspaso (`CLAUDE.md`) y prompts por módulo
- [x] Panel administrativo completo (contenido, mensajes, sesiones, tareas, créditos, configuración)
- [x] Portada conectada a la base de datos (beneficios, convenios, noticias, contacto y cifras)
- [x] Sección pública de junta directiva editable desde el panel
- [x] Aprobación de créditos con la junta directiva: mínimo 3 votos a favor, voto obligatorio del Presidente y confirmación con los últimos 4 dígitos de la cédula de cada miembro
- [x] Análisis asistido por IA (minutas y solicitudes de crédito) mediante Edge Function `analisis-ia`
- [ ] Cuentas de acceso para el resto del equipo (se crean en Supabase Auth y se enlazan por correo)
- [ ] Carga de las cédulas de la junta directiva para habilitar la validación de votos
- [ ] Portada del sitio público
- [ ] Listados y detalles de beneficios, convenios y noticias
- [ ] Formulario de contacto conectado a la bandeja administrativa
- [ ] Autenticación y área de asociados
- [ ] Calculadora financiera con reglas leídas desde la base de datos
- [ ] Panel de contenido con estados borrador/publicado
- [ ] Módulo de sesiones, minutas y votaciones
- [ ] Backlog con Kanban y arrastrar y soltar
- [ ] Bandeja de créditos con aprobaciones en cadena
- [ ] Análisis asistido por IA (minutas, estados financieros, solicitudes)

## 4. Modelo de datos (resumen)

| Tabla | Descripción |
|-------|-------------|
| `perfiles` | Asociados y personal interno, enlazados a `auth.users` por `auth_user_id`, con `external_id` para el sistema externo y datos financieros base |
| `roles` / `perfil_roles` | Roles del sistema y asignación múltiple por persona |
| `comites` / `perfil_comites` | Comités de trabajo y sus integrantes con cargo |
| `categorias` | Categorías únicas para beneficios, convenios y noticias |
| `beneficios` | Catálogo de beneficios con estado de publicación y vigencia |
| `convenios` | Comercios aliados con descuento, condiciones, vigencia y logo |
| `noticias` | Noticias con imagen destacada, autor y fecha de publicación |
| `mensajes_contacto` | Bandeja de mensajes con estado y notas internas |
| `configuracion_sitio` | Configuración clave/valor (contacto, redes, textos, coordenadas futuras) |
| `sesiones` | Juntas, asambleas y comités con quórum y ciclo de estados |
| `puntos_agenda` | Puntos ordenables de cada sesión |
| `asistentes` | Participantes y ausencias |
| `acuerdos` / `votaciones` | Acuerdos con resultado de votación y vínculo a tarea |
| `minutas` | Minuta por sesión, versionada y aprobable |
| `tareas` / `comentarios_tarea` / `historial_tarea` | Backlog con trazabilidad completa |
| `tipos_credito` / `reglas_credito` | Productos de crédito y parámetros editables desde el admin |
| `simulaciones` | Cálculos guardados, con resultado de reglas |
| `solicitudes_credito` / `aprobaciones` | Solicitudes y cadena de aprobación configurable |
| `documentos` | Adjuntos por entidad (sin carga de archivos en esta etapa) |
| `bitacora_auditoria` | Quién, cuándo y qué cambió |
| `analisis_ia` | Análisis generados por IA sobre minutas, créditos o finanzas |

## 5. Backend e integraciones

- **Base de datos**: PostgreSQL en Supabase (proyecto propio del cliente). El esquema se ejecuta desde `schema.sql` y se puebla con `seed.sql`.
- **Autenticación**: Supabase Auth. Las cuentas las crea el administrador; no hay registro público.
- **Archivos**: tabla `documentos` lista, sin almacenamiento conectado todavía.
- **IA (OpenAI)**: usada para resumir minutas, sugerir acuerdos y analizar solicitudes de crédito. Se ejecuta desde una Edge Function para que la clave nunca llegue al navegador.
- **Sistema externo de ahorro y salario**: se accede solo a través de una capa de servicios (`financeService`) con adaptador mock marcado como dato de ejemplo.
- **Pagos**: no aplica en esta fase.

## 6. Plan por fases

### Fase 1 — Base técnica y portada
- Objetivo: dejar el modelo de datos, la documentación de traspaso y la portada pública.
- Entregable: `schema.sql`, `seed.sql`, `CLAUDE.md`, prompts por módulo, portada del sitio con identidad visual.

### Fase 2 — Contenido público
- Objetivo: beneficios, convenios, noticias y contacto funcionales.
- Entregable: listados filtrables, detalles, formulario conectado a la bandeja.

### Fase 3 — Acceso y área de asociados
- Objetivo: sesión iniciada, perfil, convenios vigentes y solicitudes propias.
- Entregable: login, protección de rutas, vistas privadas con RLS.

### Fase 4 — Calculadora y reglas
- Objetivo: simulación con reglas leídas de la base de datos y conversión a solicitud.
- Entregable: simulador, guardado de simulación, creación de solicitud formal.

### Fase 5 — Admin de contenido
- Objetivo: CRUD en línea con estados borrador/publicado y bandeja de mensajes.

### Fase 6 — Sesiones y minutas
- Objetivo: crear sesión, agenda ordenable, minuta en vivo, votaciones y conversión de acuerdos en tareas.

### Fase 7 — Backlog
- Objetivo: Kanban y lista con filtros, comentarios e historial.

### Fase 8 — Créditos
- Objetivo: bandeja, aprobaciones por monto, auditoría y análisis asistido.

### Fase 9 — Configuración y cierre
- Objetivo: usuarios, roles, comités, tipos de crédito y parámetros.
- Entregable: panel de configuración completo, documentación final y pruebas de acceso.