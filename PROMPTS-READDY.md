# Prompts listos para pegar en Readdy

Un prompt por módulo. Se pegan **en orden**, confirmando el resultado de cada etapa antes de pasar a la siguiente. Todos comparten el mismo contexto, así que no hace falta repetirlo entero cada vez.

Contexto general que ya está aplicado en el proyecto: ASEOLO (asociación solidarista de Costa Rica), español es-CR, colones, identidad sobria y confiable, paleta con `primary` verde institucional, `accent` ocre y `secondary` salvia.

---

## 1. Sitio público — beneficios, convenios y noticias

```
Construí el sitio público informativo de ASEOLO (asociación solidarista costarricense), en español de Costa Rica y con la identidad visual ya definida del proyecto.

Páginas:
- /beneficios: listado en tarjetas con imagen o icono, filtro por categoría (Salud, Educación, Recreación, Financiero) y búsqueda por texto. Solo se muestran los beneficios con estado publicado y vigencia activa.
- /beneficios/:slug: detalle con descripción completa, requisitos, categoría y botón "Consultar por este beneficio".
- /convenios: listado con logo del comercio, descuento destacado, condiciones, vigencia, contacto y categoría. Filtro por categoría y por vigencia (vigentes / por vencer).
- /noticias: listado con imagen destacada, categoría y fecha de publicación, paginado de 9 en 9.
- /noticias/:slug: detalle con imagen de portada, autor, fecha, contenido y noticias relacionadas.

Requisitos:
- Datos de demostración realistas en archivos de mocks separados por módulo, con la misma estructura que las tablas beneficios, convenios, noticias y categorias, para reemplazarlos después por Supabase.
- Encabezado con navegación (Inicio, Beneficios, Convenios, Noticias, Contacto) y botón "Acceso de asociados".
- Estados vacíos y de carga bien diseñados, filtros funcionales y URL compartible cuando aplique.
- Tarjetas con hover sutil, sin sombras exageradas. Diseño responsivo desde 360 px.
- No agregues mapa ni sección de pagos.
```

---

## 2. Contacto

```
Agregá la página /contacto de ASEOLO.

Contenido: formulario (nombre, correo, teléfono, asunto, mensaje) y al lado la información de la asociación leída de la configuración del sitio: nombre oficial, teléfono, WhatsApp, correo, dirección y horario de lunes a viernes de 8:00 a. m. a 4:00 p. m.

El formulario debe usar el servicio de formularios integrado del proyecto (no una tabla propia) con validación en línea, límite de 500 caracteres en el mensaje, estado de envío, mensaje de éxito y mensaje de error visible en la misma página. Incluí el campo antispam oculto que exige la plataforma.

Diseño: dos columnas en escritorio (formulario 60% / datos 40%), una columna en móvil. Nada de mapa.
```

---

## 3. Acceso y área de asociados

```
Construí el acceso de asociados de ASEOLO.

- /acceso: inicio de sesión con correo y contraseña, diseño sobrio de dos columnas con imagen institucional. Mensajes de error claros en español. Sin registro público: un texto indica que las cuentas las crea la administración.
- Guardas de ruta: sin sesión, cualquier ruta /mi/* redirige a /acceso; con sesión, /acceso redirige a /mi/perfil.
- /mi/perfil: datos personales y de contacto editables (teléfono, dirección, correo). El ahorro acumulado, el salario y el identificador externo se muestran en solo lectura con una nota de que provienen del sistema de ahorro.
- /mi/beneficios: beneficios y convenios vigentes, en el mismo lenguaje visual del sitio público.
- /mi/solicitudes: listado de mis solicitudes con estado, monto, plazo, cuota y fecha. Detalle con línea de tiempo de aprobaciones y bitácora visible para el asociado.
- Menú lateral del área privada con Perfil, Beneficios, Calculadora y Mis solicitudes, y botón de cerrar sesión.

Usá datos de demostración claramente identificados mientras no exista conexión a la base de datos. Nunca muestres datos de otras personas asociadas.
```

---

## 4. Calculadora financiera

```
Construí la calculadora de crédito en /mi/calculadora para ASEOLO.

Entradas: tipo de crédito (personal, vivienda, emergencia), monto con control deslizante y campo numérico, plazo en meses con control deslizante.

Salidas en un panel lateral fijo: cuota estimada, tasa anual, total de intereses, total a pagar y semáforo de elegibilidad. Debajo, una lista de cada regla evaluada con su resultado: cumple o no cumple, valor límite y el mensaje explicativo que viene de la regla.

Reglas:
- Las reglas NO se escriben en el componente. Se leen de un arreglo de configuración que replica la tabla reglas_credito (clave, valor, unidad, mensaje): antigüedad mínima, porcentaje máximo del ahorro, relación cuota/ingreso, plazo máximo y monto máximo.
- El cálculo debe vivir en un módulo aparte (motor financiero), no en el componente de la página, y soportar interés simple (por defecto) y amortización francesa.
- El ahorro acumulado y el salario se leen de una capa de servicios aislada con datos de ejemplo, mostrando el aviso "Datos de ejemplo: se conectarán con el sistema de ahorro".
- Formato de moneda ₡1.234.567,89 y porcentajes con un decimal.
- Botones: "Guardar simulación" y "Convertir en solicitud formal" (abre un formulario con propósito del crédito y confirmación).
- Si una regla no se cumple, el botón de solicitud se deshabilita con explicación, pero la simulación se puede guardar.
```

---

## 5. Panel administrativo — contenido

```
Construí el panel administrativo de contenido de ASEOLO en /admin/contenido, con un layout propio (barra lateral con secciones: Resumen, Contenido, Mensajes, Sesiones, Tareas, Créditos, Configuración).

Pestañas internas: Beneficios, Convenios, Noticias, Categorías y Datos del sitio.

Cada listado debe tener: búsqueda, filtros por categoría y estado, tabla con acciones en línea, badges de estado borrador/publicado/archivado y edición en un panel lateral deslizante (no en otra página).

- Beneficios: título, categoría, resumen, descripción, requisitos, icono, destacado, vigencia y estado.
- Convenios: comercio, logo, descuento, condiciones, vigencia, contacto y estado. Arrastrar y soltar para reordenar.
- Noticias: título, extracto, contenido, imagen destacada, categoría, fecha de publicación y destacada.
- Categorías: alta y edición por tipo (beneficio, convenio, noticia) con reordenamiento.
- Datos del sitio: nombre oficial, teléfono, WhatsApp, correo, dirección, horario y redes sociales.
- Mensajes: bandeja con tres columnas (Nuevo, En proceso, Resuelto), cambio de estado con confirmación, nota interna y datos de contacto del remitente.

Todo cambio muestra una notificación de confirmación. Los borradores nunca aparecen en el sitio público. Usá datos de demostración realistas de ASEOLO.
```

---

## 6. Sesiones, agenda y minutas

```
Construí el módulo de sesiones en /admin/sesiones para ASEOLO.

- Listado e historial: búsqueda por texto, filtros por tipo (Junta Directiva, Asamblea, Comité), estado y rango de fechas. Cada fila muestra título, fecha, tipo, quórum y estado.
- /admin/sesiones/:id con tres columnas: agenda ordenable a la izquierda (arrastrar y soltar puntos), editor de minuta en el centro, panel de decisiones a la derecha.
- Cabecera: datos de la sesión, selector de estado (programada → en curso → cerrada → aprobada), contador de quórum con asistentes presentes y ausentes.
- Cada punto de agenda permite escribir notas, marcar acuerdo, registrar votación (a favor, en contra, abstención) y ver el resultado.
- Botón "Convertir acuerdo en tarea" que crea la tarea con comité responsable, responsable, prioridad y fecha límite, y muestra el vínculo con la sesión de origen.
- Al cerrar la sesión, la minuta se conserva en solo lectura y la sesión aparece en el historial buscable. Al aprobarla, se registra quién y cuándo.

Todo debe ser interactivo y funcionar con datos de demostración; sin recargas de página.
```

---

## 7. Backlog y tareas

```
Construí el módulo de tareas de ASEOLO en /admin/tareas.

- Dos vistas conmutables: tablero Kanban (Pendiente, En progreso, Bloqueado, Hecho) y lista.
- Arrastrar y soltar tarjetas entre columnas, con actualización inmediata del estado y notificación de confirmación.
- Filtros por comité, persona responsable, prioridad y estado, más búsqueda por texto.
- Tarjeta: título, comité, responsable con iniciales, prioridad con color, fecha límite y etiquetas. Si la tarea viene de un acuerdo, mostrar un enlace a la sesión de origen.
- Panel de detalle lateral con descripción editable, comentarios con autor y fecha, y pestaña de historial de cambios (campo, valor anterior, valor nuevo, quién y cuándo).
- Contadores por columna y aviso visual de tareas vencidas.
- Botón "Nueva tarea" con formulario en modal.

Usá datos de demostración realistas con las 6 tareas de ejemplo y sus comentarios.
```

---

## 8. Créditos (bandeja y aprobaciones)

```
Construí el módulo de créditos de ASEOLO en /admin/creditos.

- Bandeja con pestañas por estado (Pendiente, En revisión, Aprobada, Rechazada, Desembolsada), contadores y búsqueda por asociado o código de solicitud.
- Tabla: código, asociado, tipo de crédito, monto, plazo, cuota, relación cuota/ingreso, estado y fecha.
- Detalle en página completa con: datos del asociado, simulación original, resultado de las reglas, documentos adjuntos listados y cadena de aprobaciones con el nivel actual resaltado.
- Acciones "Aprobar" y "Rechazar" en modal. El comentario es obligatorio al rechazar y opcional al aprobar. Al confirmar, se avanza el nivel de aprobación y se registra en la bitácora.
- Bitácora de auditoría al final del detalle: quién, cuándo, qué cambió, valor anterior y valor nuevo. Sin opción de borrar.
- Bloque de análisis asistido: botón "Analizar solicitud" que muestra un resumen, un semáforo y observaciones, con nota de que usa un modelo de IA.
- Indicador de cuántas aprobaciones faltan y quién debe aprobar.

Datos de demostración con las tres solicitudes de ejemplo y sus aprobaciones.
```

---

## 9. Configuración

```
Construí la página /admin/configuracion de ASEOLO con cuatro secciones en pestañas.

- Usuarios y roles: tabla de personas con roles asignados (asociado, administrador, junta directiva, tesorería, secretaría, miembro de comité), alta de usuario con invitación, activar o desactivar y asignación múltiple de roles y comités.
- Comités: nombre, descripción, correo, color e integrantes con cargo, con reordenamiento.
- Tipos de crédito: tasa anual, método de cálculo (interés simple o amortización francesa), plazo mínimo y máximo, monto mínimo y máximo, aprobaciones requeridas y estado activo.
- Parámetros de reglas: tabla editable por tipo de crédito y global, con clave, nombre, valor, unidad y mensaje de incumplimiento. Edición en línea con guardado y notificación. Un texto explica que estos valores alimentan directamente la calculadora del asociado.

Todos los formularios con validación y confirmación visible. Datos de demostración coherentes con los tipos de crédito y las ocho reglas de ejemplo.
```