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
- `/tienda` — Tienda pública de productos y servicios de los convenios (catálogo filtrable)
- `/seguros` — Comunicado de seguros colectivos (Gastos Médicos, Vida, asistencias y Plan Dental) con coberturas, límites y avisos
- `/acceso` — Inicio de sesión de asociados

### Área de asociados
- `/mi/perfil` — Datos personales y de contacto
- `/mi/beneficios` — Beneficios y convenios vigentes
- `/mi/tienda` — Puntos, nivel, insignias, ruleta diaria, sorteo y mis canjes
- `/mi/calculadora` — Simulador de crédito y conversión a solicitud
- `/mi/solicitudes` — Mis solicitudes y su estado
- `/mi/solicitudes/:id` — Detalle con bitácora visible para el asociado

### Panel administrativo
- `/admin` — Tablero general
- `/admin/contenido` — Beneficios, convenios, seguros, noticias, categorías, datos de contacto
- `/admin/mensajes` — Bandeja de contacto (nuevo / en proceso / resuelto)
- `/admin/sesiones` — Listado e historial con búsqueda
- `/admin/sesiones/:id` — Sesión: agenda ordenable, asistentes, quórum, minuta en vivo, votaciones
- `/admin/tareas` — Kanban y vista de lista
- `/admin/creditos` — Bandeja de solicitudes y detalle con aprobaciones y auditoría
- `/admin/tienda` — Catálogo de productos por convenio y aprobación de canjes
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
- [x] Portada con las tarjetas de la Junta Directiva (foto, nombre y cargo) leídas en vivo de `junta_directiva`
- [x] Calculadora pública de ahorro en la portada (sección `#ahorro`), con metas libres (Navidad, marchamo, viaje, estudios, emergencias u otra)
- [x] Página pública de seguros (`/seguros`) con planes y coberturas editables desde **Contenido → Seguros**
- [x] Aprobación de créditos con la junta directiva: mínimo 3 votos a favor, voto obligatorio del Presidente y confirmación con los últimos 4 dígitos de la cédula de cada miembro
- [x] Cadena de aprobación de tres niveles (Tesorería, Secretaría, Junta directiva) visible en la bandeja y en el detalle, con contadores sincronizados
- [x] Bitácora de auditoría de créditos con filtro por rango de fechas y exportación a CSV
- [x] Análisis asistido por IA (minutas y solicitudes de crédito) mediante Edge Function `analisis-ia`
- [x] Minutas redactadas en prosa con ayuda de IA (Edge Function `ia-sesiones`, modo minuta)
- [x] Generación automática del acta al aprobar la minuta, con el formato institucional (Acuerdo No., lista de asistencia, orden del día, acuerdos, cierre y firmas)
- [x] Acta guardada en la tabla `actas`, editable y descargable en Word (.docx)
- [x] Tienda pública con catálogo de productos y servicios por convenio
- [x] Programa de puntos: bono de bienvenida, ruleta diaria, puntos por visitar convenios
- [x] Niveles (Semilla, Brote, Cosecha, Embajador) e insignias por logros
- [x] Canjes con descuento de puntos y aprobación desde el panel administrativo, con devolución automática al rechazar
- [x] Boletos de sorteo mensual por canjes aprobados
- [ ] Reemplazo de las cédulas de ejemplo de la junta directiva por las reales (la validación de votos ya está activa)
- [ ] Cuentas de acceso para el resto del equipo (se crean en Supabase Auth y se enlazan por correo)
- [ ] Portada del sitio público
- [ ] Listados y detalles de beneficios, convenios y noticias
- [ ] Formulario de contacto conectado a la bandeja administrativa
- [ ] Autenticación y área de asociados
- [ ] Calculadora financiera con reglas leídas desde la base de datos
- [ ] Panel de contenido con estados borrador/publicado
- [ ] Módulo de sesiones, minutas y votaciones
- [ ] Backlog con Kanban y arrastrar y soltar
- [x] Bandeja de créditos con aprobaciones en cadena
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
| `seguros_planes` | Planes de seguros colectivos (Gastos Médicos, Vida, asistencias, Dental) con resumen, ícono, nota, orden y visibilidad |
| `seguros_coberturas` | Coberturas de cada plan con etiqueta, detalle y orden |
| `mensajes_contacto` | Bandeja de mensajes con estado y notas internas |
| `configuracion_sitio` | Configuración clave/valor (contacto, redes, textos, coordenadas futuras) |
| `sesiones` | Juntas, asambleas y comités con quórum y ciclo de estados |
| `puntos_agenda` | Puntos ordenables de cada sesión |
| `asistentes` | Participantes y ausencias |
| `acuerdos` / `votaciones` | Acuerdos con resultado de votación y vínculo a tarea |
| `minutas` | Minuta por sesión, versionada y aprobable |
| `actas` | Acta oficial por sesión: número, tipo de reunión, encabezado, orden del día con acuerdos, cierre, firmas y lista de asistentes congelada; texto plano completo para búsqueda |
| `tareas` / `comentarios_tarea` / `historial_tarea` | Backlog con trazabilidad completa |
| `tipos_credito` / `reglas_credito` | Productos de crédito y parámetros editables desde el admin |
| `simulaciones` | Cálculos guardados, con resultado de reglas |
| `solicitudes_credito` / `aprobaciones` | Solicitudes y cadena de aprobación configurable |
| `documentos` | Adjuntos por entidad (sin carga de archivos en esta etapa) |
| `bitacora_auditoria` | Quién, cuándo y qué cambió |
| `analisis_ia` | Análisis generados por IA sobre minutas, créditos o finanzas |
| `productos_convenio` | Catálogo de productos y servicios de cada convenio, con precio referencial y costo en puntos |
| `movimientos_puntos` | Historial de puntos por asociado (bono de bienvenida, ruleta, visitas, canjes y ajustes) |
| `canjes` | Solicitudes de canje con código, estado (pendiente, aprobado, entregado, rechazado) y resolución |

## 5. Backend e integraciones

- **Base de datos**: PostgreSQL en Supabase (proyecto propio del cliente). El esquema se ejecuta desde `schema.sql` y se puebla con `seed.sql`.
- **Autenticación**: Supabase Auth. Las cuentas las crea el administrador; no hay registro público.
- **Archivos**: tabla `documentos` lista, sin almacenamiento conectado todavía.
- **IA (OpenAI)**: usada para resumir minutas, sugerir acuerdos y analizar solicitudes de crédito. Se ejecuta desde una Edge Function para que la clave nunca llegue al navegador.
- **Sistema externo de ahorro y salario**: se accede solo a través de una capa de servicios (`financeService`) con adaptador mock marcado como dato de ejemplo.
- **Pagos**: no aplica en esta fase.

## 5.1 Programa de puntos y tienda de convenios

**Acceso**: el catálogo es público (`/tienda`); el canje requiere sesión de asociado.

**Cómo se ganan puntos**
- Bono de bienvenida de 800 puntos, una sola vez por asociado.
- Ruleta diaria: un giro por día con premios de 20, 30, 40, 50, 70 o 100 puntos.
- Visita a convenio: 10 puntos por comercio por día (se registra desde la ficha del producto).

**Niveles** (según puntos ganados acumulados): Semilla (0), Brote (500), Cosecha (1.500) y Embajador (3.000).

**Insignias**: primer canje, cliente frecuente (5 canjes), explorador (3 comercios distintos), nivel Brote, constante (5 giros), curioso (3 visitas) y boleto de sorteo.

**Canjes**: al solicitar se descuenta el saldo y el canje queda pendiente. La administración lo aprueba o lo rechaza; al rechazar, los puntos vuelven automáticamente. Cada canje aprobado acredita un boleto para el sorteo del mes.

**Seguridad**: RLS permite a cada asociado ver solo sus movimientos y canjes; el catálogo se lee públicamente solo si el convenio está publicado y el producto activo; la administración gestiona catálogo y canjes.

## 5.2 Seguros colectivos

- **Página pública** `/seguros`: comunicado informativo, datos del intermediario y la aseguradora, vigencia de la póliza y el detalle de cada plan con sus coberturas.
- **Edición**: pestaña **Seguros** en `/admin/contenido`. Permite crear, editar, ocultar o eliminar planes, administrar sus coberturas y actualizar los textos del comunicado (título, introducción, compromiso, aviso legal y firma).
- **Textos del comunicado**: se guardan en `configuracion_sitio` con la clave `seguros`.
- **Seguridad**: lectura pública solo de planes activos y sus coberturas; la administración requiere rol interno (`fn_es_interno()`).

## 5.3 Minutas y actas

- **Minuta**: se escribe en prosa continua en la pestaña *Minuta*. El botón **Redactar con IA** arma un borrador a partir de la agenda, los acuerdos, el resumen y la lista de asistentes; el texto se puede editar y queda versionado.
- **Agenda previa opcional**: la sesión puede no tener agenda ni acuerdos cargados. En ese caso la IA redacta con el título, el resumen y la asistencia, y al generar el acta reconstruye el orden del día a partir de la minuta y toma de ella los acuerdos que no estén registrados en el módulo. Si no hay información suficiente, el resultado queda como borrador general editable.
- **Acta**: al aprobar la minuta se genera automáticamente el acta con IA (Edge Function `ia-sesiones`, modo acta) y se guarda en `actas`. Si la sesión ya tenía acta, se conserva la existente. También se puede generar manualmente desde la pestaña *Acta*, que muestra con qué insumos cuenta la sesión (agenda, acuerdos, minuta y resumen).
- **Formato del acta**: `ACTA No. XX-AAAA`, tipo de reunión, ASOCIACIÓN SOLIDARISTA DE ASEOLO, párrafo de apertura en estilo notarial, lista de asistencia, invitados, orden del día con el desarrollo y el acuerdo de cada punto, cierre con la hora de finalización y firmas de Presidencia y Secretaría.
- **Numeración**: correlativo por año (se propone el siguiente número al generar y se puede ajustar).
- **Descarga**: archivo Word (.docx) con el mismo formato, generado en el navegador.
- **Reprogramación**: el botón **Reprogramar sesión** (lista de sesiones y cabecera de la sesión) hace todo en un paso: crea la sesión nueva con la agenda, los convocados, los acuerdos y las tareas, y deja la original con el estado `no_realizada` para registrar que no hubo quórum, con la nueva fecha anotada en su resumen. El estado `no_realizada` se agregó al tipo `estado_sesion`.
- **Copia entre sesiones**: el botón **Copiar** permite pasar el contenido a una sesión nueva o existente, en modo copiar o mover, con selección de qué incluir.
- **Videollamada fija de la Junta**: Google Meet `https://meet.google.com/eak-ofgs-awk`, con marcación al +506 4010 2450 (PIN 754 825 244 3028) y números alternos. Es el enlace por defecto de las sesiones nuevas y el detalle de la sesión muestra el enlace, la zona horaria y las opciones de marcación. Los datos viven en `src/lib/reunionVirtual.ts`.
- **Seguridad**: RLS solo para roles internos (`fn_es_interno()`); el acta conserva una copia congelada de la lista de asistentes del día.

## 5.4 Calculadora de ahorro

- **Sección pública** `#ahorro` en la portada. Sirve para cualquier objetivo de ahorro, no solo diciembre: se elige el tipo de meta (Navidad, marchamo, viaje, estudios, fondo de emergencias u otra), el monto de la meta (₡100.000–₡5.000.000), el aporte mensual (₡10.000–₡500.000) y los meses de ahorro (3–24).
- **Resultado**: total estimado al final del plazo, aportes, intereses ganados y barra de avance de la meta con el faltante.
- **Cálculo**: interés simple devengado por cada depósito según los meses que permanece ahorrado, con una tasa anual de referencia.
- **Parámetros**: viven en `src/mocks/junta.ts` (`calculadoraAhorroConfig` y `metasAhorro`); el cálculo es informativo y la tasa vigente y las condiciones de retiro las define la Junta Directiva.
- **Inscripción**: no guarda datos; el botón lleva al formulario de contacto para coordinar el plan con la oficina.

## 5.5 Junta directiva en la portada

- Se lee públicamente de `junta_directiva` solo con `activo = true`, ordenada por `orden` (política `junta_lectura_publica`).
- Muestra foto, nombre y cargo; si un integrante no tiene foto cargada se usa una imagen predeterminada (`fotoPredeterminadaJunta` en `src/mocks/junta.ts`), nunca un espacio vacío.
- Se actualiza automáticamente cuando la administración edita los integrantes en el panel.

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
- Entregable adicional: minuta redactada en prosa con IA y acta oficial generada al aprobar la minuta, guardada en `actas` y descargable en Word.

### Fase 7 — Backlog
- Objetivo: Kanban y lista con filtros, comentarios e historial.

### Fase 8 — Créditos
- Objetivo: bandeja, aprobaciones por monto, auditoría y análisis asistido.

### Fase 9 — Configuración y cierre
- Objetivo: usuarios, roles, comités, tipos de crédito y parámetros.
- Entregable: panel de configuración completo, documentación final y pruebas de acceso.