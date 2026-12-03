-- ============================================================================
--  ASEOLO · Datos de ejemplo (seed)
--  Ejecutar DESPUÉS de schema.sql
--  Todos los identificadores son fijos para que el seed sea reproducible.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. ROLES
-- ----------------------------------------------------------------------------

insert into public.roles (id, codigo, nombre, descripcion, es_interno, orden) values
  ('10000000-0000-4000-8000-000000000001', 'asociado', 'Asociado', 'Persona asociada con acceso a su perfil, convenios, calculadora y solicitudes.', false, 1),
  ('10000000-0000-4000-8000-000000000002', 'administrador', 'Administrador', 'Acceso total a la configuración, contenido, créditos y auditoría.', true, 2),
  ('10000000-0000-4000-8000-000000000003', 'junta_directiva', 'Junta Directiva', 'Aprueba créditos, sesiones y acuerdos; lectura completa del panel.', true, 3),
  ('10000000-0000-4000-8000-000000000004', 'tesoreria', 'Tesorería', 'Revisa y aprueba créditos, consulta estados financieros y parámetros.', true, 4),
  ('10000000-0000-4000-8000-000000000005', 'secretaria', 'Secretaría', 'Gestiona sesiones, agenda, actas y acuerdos.', true, 5),
  ('10000000-0000-4000-8000-000000000006', 'miembro_comite', 'Miembro de comité', 'Trabaja en el backlog de su comité y comenta tareas.', true, 6);

-- ----------------------------------------------------------------------------
-- 2. COMITÉS
-- ----------------------------------------------------------------------------

insert into public.comites (id, nombre, descripcion, correo, color, orden) values
  ('20000000-0000-4000-8000-000000000001', 'Comité de Crédito', 'Analiza solicitudes, valida reglas de elegibilidad y recomienda aprobaciones.', 'credito@aseolo.cr', '#0f6b5c', 1),
  ('20000000-0000-4000-8000-000000000002', 'Comité de Bienestar Social', 'Organiza actividades, apoyos y acompañamiento a personas asociadas.', 'bienestar@aseolo.cr', '#b8863b', 2),
  ('20000000-0000-4000-8000-000000000003', 'Comité de Comunicación', 'Gestiona noticias, redes sociales y comunicación institucional.', 'comunicacion@aseolo.cr', '#4b6b52', 3),
  ('20000000-0000-4000-8000-000000000004', 'Comité de Educación y Capacitación', 'Coordina talleres, becas y formación financiera.', 'educacion@aseolo.cr', '#7a6a3a', 4),
  ('20000000-0000-4000-8000-000000000005', 'Comité de Fiscalización', 'Revisa la administración de fondos y el cumplimiento de acuerdos.', 'fiscalizacion@aseolo.cr', '#6b4a3a', 5);

-- ----------------------------------------------------------------------------
-- 3. PERFILES
--    auth_user_id queda nulo: se enlaza al crear el usuario en Supabase Auth.
-- ----------------------------------------------------------------------------

insert into public.perfiles (
  id, external_id, codigo_asociado, nombre_completo, cedula, email, telefono, direccion,
  fecha_nacimiento, fecha_ingreso, ahorro_acumulado, salario_mensual, estado
) values
  ('30000000-0000-4000-8000-000000000001', 'EXT-10042', 'ASO-1042', 'Ana Lucía Ramírez Solano', '1-1234-0567', 'ana.ramirez@aseolo.cr', '8712-4455', 'San Isidro de El General, Pérez Zeledón', '1985-04-12', '2016-03-01', 4850000.00, 1250000.00, 'activo'),
  ('30000000-0000-4000-8000-000000000002', 'EXT-10001', 'ASO-0001', 'Carlos Jiménez Mora', '1-0987-0112', 'carlos.jimenez@aseolo.cr', '8301-7788', 'San José, Barrio México', '1979-09-23', '2011-01-15', 12400000.00, 1980000.00, 'activo'),
  ('30000000-0000-4000-8000-000000000003', 'EXT-10002', 'ASO-0002', 'Marta Vargas Chaves', '1-0765-0234', 'marta.vargas@aseolo.cr', '8899-1122', 'Heredia, San Francisco', '1972-02-08', '2009-06-01', 18600000.00, 2350000.00, 'activo'),
  ('30000000-0000-4000-8000-000000000004', 'EXT-10003', 'ASO-0003', 'José Pablo Mora Rojas', '1-1122-0389', 'jose.mora@aseolo.cr', '8455-6677', 'Cartago, Oriental', '1981-11-30', '2012-08-20', 15200000.00, 2100000.00, 'activo'),
  ('30000000-0000-4000-8000-000000000005', 'EXT-10004', 'ASO-0004', 'Karla Solís Ureña', '1-1456-0455', 'karla.solis@aseolo.cr', '8621-3399', 'Alajuela, Grecia', '1987-07-17', '2014-02-10', 9200000.00, 1680000.00, 'activo'),
  ('30000000-0000-4000-8000-000000000006', 'EXT-10005', 'ASO-0005', 'Luis Diego Araya Vargas', '1-1789-0678', 'luis.araya@aseolo.cr', '8730-2244', 'Puntarenas, El Roble', '1990-01-05', '2018-09-03', 5600000.00, 1420000.00, 'activo'),
  ('30000000-0000-4000-8000-000000000007', 'EXT-10088', 'ASO-1088', 'María Fernanda Rojas Castro', '1-1533-0912', 'maria.rojas@aseolo.cr', '8566-9911', 'Pérez Zeledón, Barrio Los Ángeles', '1992-05-21', '2019-04-22', 3200000.00, 980000.00, 'activo'),
  ('30000000-0000-4000-8000-000000000008', 'EXT-10110', 'ASO-1110', 'Jorge Andrés Ulate Pérez', '1-1901-0344', 'jorge.ulate@aseolo.cr', '8412-7755', 'Liberia, Guanacaste', '1988-12-02', '2020-01-13', 2450000.00, 1150000.00, 'activo');

insert into public.perfil_roles (perfil_id, rol_id) values
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001'),
  ('30000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000001'),
  ('30000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000001'),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002'),
  ('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000003'),
  ('30000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000004'),
  ('30000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000005'),
  ('30000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000006');

insert into public.perfil_comites (perfil_id, comite_id, cargo) values
  ('30000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000001', 'Enlace de tesorería'),
  ('30000000-0000-4000-8000-000000000006', '20000000-0000-4000-8000-000000000001', 'Analista de crédito'),
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000002', 'Coordinadora'),
  ('30000000-0000-4000-8000-000000000005', '20000000-0000-4000-8000-000000000003', 'Enlace de secretaría'),
  ('30000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000005', 'Presidenta');

-- ----------------------------------------------------------------------------
-- 4. CATEGORÍAS
-- ----------------------------------------------------------------------------

insert into public.categorias (id, tipo, nombre, slug, descripcion, orden) values
  ('40000000-0000-4000-8000-000000000001', 'beneficio', 'Salud', 'salud', 'Atención médica, seguros y bienestar físico.', 1),
  ('40000000-0000-4000-8000-000000000002', 'beneficio', 'Educación', 'educacion', 'Becas, capacitaciones y apoyo académico.', 2),
  ('40000000-0000-4000-8000-000000000003', 'beneficio', 'Recreación', 'recreacion', 'Actividades familiares, paseos y cultura.', 3),
  ('40000000-0000-4000-8000-000000000004', 'beneficio', 'Financiero', 'financiero', 'Ahorro programado, crédito y asesoría.', 4),
  ('40000000-0000-4000-8000-000000000005', 'convenio', 'Salud', 'salud', 'Clínicas, farmacias y laboratorios aliados.', 1),
  ('40000000-0000-4000-8000-000000000006', 'convenio', 'Gastronomía', 'gastronomia', 'Restaurantes, cafeterías y panaderías.', 2),
  ('40000000-0000-4000-8000-000000000007', 'convenio', 'Educación', 'educacion', 'Centros de idiomas y formación técnica.', 3),
  ('40000000-0000-4000-8000-000000000008', 'convenio', 'Comercio', 'comercio', 'Tiendas, ferreterías y servicios del hogar.', 4),
  ('40000000-0000-4000-8000-000000000009', 'convenio', 'Turismo', 'turismo', 'Hoteles, tours y transporte.', 5),
  ('40000000-0000-4000-8000-000000000010', 'noticia', 'Comunicados', 'comunicados', 'Comunicados oficiales de la asociación.', 1),
  ('40000000-0000-4000-8000-000000000011', 'noticia', 'Eventos', 'eventos', 'Actividades y convocatorias.', 2),
  ('40000000-0000-4000-8000-000000000012', 'noticia', 'Finanzas', 'finanzas', 'Información financiera y de ahorro.', 3);

-- ----------------------------------------------------------------------------
-- 5. BENEFICIOS
-- ----------------------------------------------------------------------------

insert into public.beneficios (
  id, titulo, slug, resumen, descripcion, categoria_id, icono, imagen_url,
  requisitos, destacado, estado, orden, vigencia_desde, created_by
) values
  ('41000000-0000-4000-8000-000000000001', 'Seguro de vida colectivo', 'seguro-de-vida-colectivo',
   'Cobertura por fallecimiento e incapacidad total, sin costo adicional para la persona asociada.',
   'Toda persona asociada activa queda cubierta automáticamente por la póliza colectiva negociada por ASEOLO. La cobertura se calcula sobre el ahorro acumulado y se mantiene vigente mientras la asociación al día esté activa.',
   '40000000-0000-4000-8000-000000000001', 'ri-shield-check-line', null,
   'Estar activo y al día con la cuota de asociación.', true, 'publicado', 1, '2026-01-01', '30000000-0000-4000-8000-000000000005'),
  ('41000000-0000-4000-8000-000000000002', 'Beca para estudios superiores', 'beca-estudios-superiores',
   'Apoyo económico semestral para carreras técnicas y universitarias.',
   'El Comité de Educación y Capacitación evalúa las solicitudes dos veces al año. La beca cubre hasta el 40% de la matrícula y se renueva con promedio mínimo de 80.',
   '40000000-0000-4000-8000-000000000002', 'ri-graduation-cap-line', null,
   'Mínimo 24 meses de asociación y admisión comprobada.', true, 'publicado', 2, '2026-01-15', '30000000-0000-4000-8000-000000000005'),
  ('41000000-0000-4000-8000-000000000003', 'Ahorro programado con interés preferencial', 'ahorro-programado-preferencial',
   'Depósitos mensuales con una tasa 2 puntos por encima del ahorro ordinario.',
   'La persona asociada define el monto y el plazo del ahorro programado. Al vencimiento recibe el capital más los intereses acumulados. Se puede retirar de forma anticipada con 30 días de aviso.',
   '40000000-0000-4000-8000-000000000004', 'ri-safe-2-line', null,
   'Ahorro mínimo de ₡25.000 mensuales.', true, 'publicado', 3, '2026-02-01', '30000000-0000-4000-8000-000000000004'),
  ('41000000-0000-4000-8000-000000000004', 'Jornadas de salud gratuitas', 'jornadas-de-salud',
   'Consulta general, presión arterial y charlas de nutrición cuatro veces al año.',
   'Se realizan en coordinación con la clínica aliada y el Comité de Bienestar Social. La persona asociada puede llevar a un familiar directo sin costo.',
   '40000000-0000-4000-8000-000000000001', 'ri-heart-pulse-line', null,
   'Presentar el carné de asociación vigente.', false, 'publicado', 4, '2026-01-20', '30000000-0000-4000-8000-000000000001'),
  ('41000000-0000-4000-8000-000000000005', 'Paseos familiares subsidiados', 'paseos-familiares',
   'Dos giras anuales con transporte y alimentación incluidos.',
   'El Comité de Bienestar Social define los destinos cada año. La asociación cubre el 50% del costo y la persona asociada paga la diferencia en tractos.',
   '40000000-0000-4000-8000-000000000003', 'ri-bus-2-line', null,
   'Estar al día con la cuota de asociación.', false, 'publicado', 5, '2026-03-01', '30000000-0000-4000-8000-000000000001'),
  ('41000000-0000-4000-8000-000000000006', 'Asesoría financiera personalizada', 'asesoria-financiera',
   'Acompañamiento para ordenar deudas y armar un plan de ahorro.',
   'Un asesor del Comité de Crédito revisa el presupuesto familiar y propone un plan por escrito. Incluye seguimiento trimestral.',
   '40000000-0000-4000-8000-000000000004', 'ri-line-chart-line', null,
   'Solicitud previa en la oficina.', false, 'borrador', 6, '2026-04-01', '30000000-0000-4000-8000-000000000004');

-- ----------------------------------------------------------------------------
-- 6. CONVENIOS
-- ----------------------------------------------------------------------------

insert into public.convenios (
  id, comercio, slug, categoria_id, descripcion, descuento, condiciones,
  vigencia_desde, vigencia_hasta, contacto_nombre, contacto_telefono, contacto_email,
  sitio_web, logo_url, destacado, estado, orden, created_by
) values
  ('42000000-0000-4000-8000-000000000001', 'Clínica San Rafael', 'clinica-san-rafael',
   '40000000-0000-4000-8000-000000000005',
   'Consulta médica general, odontología y laboratorio clínico en Pérez Zeledón.',
   '20% de descuento', 'Válido de lunes a viernes de 7:00 a 17:00. No aplica con otros descuentos ni con el seguro de la CCSS.',
   '2026-01-01', '2026-12-31', 'Dra. Silvia Quesada', '2771-2233', 'citas@clinicasanrafael.cr',
   'https://clinicasanrafael.cr', null, true, 'publicado', 1, '30000000-0000-4000-8000-000000000005'),
  ('42000000-0000-4000-8000-000000000002', 'Café Los Trapiches', 'cafe-los-trapiches',
   '40000000-0000-4000-8000-000000000006',
   'Cafetería y restaurante de comida casera en San Isidro de El General.',
   '15% de descuento', 'Aplica en consumo en sitio. Presentar carné de asociación al pedir la cuenta. No válido en fechas festivas.',
   '2026-02-01', '2027-01-31', 'Andrés Brenes', '2772-8890', 'hola@cafelostrapiches.cr',
   'https://cafelostrapiches.cr', null, true, 'publicado', 2, '30000000-0000-4000-8000-000000000005'),
  ('42000000-0000-4000-8000-000000000003', 'Instituto de Idiomas Andina', 'instituto-andina',
   '40000000-0000-4000-8000-000000000007',
   'Cursos de inglés, portugués y francés para personas adultas.',
   '30% en matrícula', 'Descuento aplicable a la primera matrícula de cada año. Requiere mínimo de 6 personas asociadas inscritas.',
   '2026-01-15', '2026-12-15', 'Marielos Esquivel', '2245-1177', 'matricula@andina.cr',
   'https://andina.cr', null, false, 'publicado', 3, '30000000-0000-4000-8000-000000000005'),
  ('42000000-0000-4000-8000-000000000004', 'Ferretería El Tornillo', 'ferreteria-el-tornillo',
   '40000000-0000-4000-8000-000000000008',
   'Materiales de construcción, herramientas y artículos para el hogar.',
   '10% de descuento', 'Válido en tienda física sobre precio de contado. No aplica a promociones ni a productos marca exclusiva.',
   '2026-01-01', '2026-11-30', 'Gerardo Morúa', '2745-6612', 'ventas@eltornillo.cr',
   'https://eltornillo.cr', null, false, 'publicado', 4, '30000000-0000-4000-8000-000000000005'),
  ('42000000-0000-4000-8000-000000000005', 'Hotel Bellavista Manuel Antonio', 'hotel-bellavista',
   '40000000-0000-4000-8000-000000000009',
   'Hotel con vista al mar en Manuel Antonio, desayuno incluido.',
   '25% en tarifa rack', 'Reserva con 8 días de anticipación y pago directo con la asociación. Sujeto a disponibilidad en temporada alta.',
   '2026-03-01', '2027-02-28', 'Lucía Fonseca', '2777-4455', 'reservas@bellavistama.cr',
   'https://bellavistama.cr', null, false, 'publicado', 5, '30000000-0000-4000-8000-000000000005');

-- ----------------------------------------------------------------------------
-- 7. NOTICIAS
-- ----------------------------------------------------------------------------

insert into public.noticias (
  id, titulo, slug, extracto, contenido, categoria_id, imagen_destacada_url,
  autor_id, fecha_publicacion, destacada, estado, visitas
) values
  ('43000000-0000-4000-8000-000000000001',
   'Asamblea General Ordinaria 2026: fecha y convocatoria',
   'asamblea-general-ordinaria-2026',
   'La Asamblea se realizará el 14 de marzo en el Salón Comunal de San Isidro. La convocatoria formal ya está disponible.',
   'La Junta Directiva convoca a todas las personas asociadas a la Asamblea General Ordinaria 2026, que se realizará el sábado 14 de marzo a las 9:00 a. m. en el Salón Comunal de San Isidro de El General.\n\nEn la agenda se presentarán los estados financieros del período 2025, el informe de la Junta Directiva y la proyección del fondo de crédito para el nuevo año.\n\nEl quórum requerido es de la mitad más uno de las personas asociadas activas. Se ruega puntualidad y portar el carné de asociación.',
   '40000000-0000-4000-8000-000000000011', null,
   '30000000-0000-4000-8000-000000000005', '2026-02-10 09:00:00-06', true, 'publicado', 342),
  ('43000000-0000-4000-8000-000000000002',
   'Nuevo convenio con Clínica San Rafael',
   'nuevo-convenio-clinica-san-rafael',
   'Las personas asociadas y su núcleo familiar obtienen 20% de descuento en consulta general y laboratorio.',
   'A partir de enero, ASEOLO firmó un convenio con la Clínica San Rafael que otorga un 20% de descuento en consulta médica general, odontología y laboratorio clínico.\n\nEl beneficio cubre también al cónyuge e hijos menores de edad. Para aplicarlo basta presentar el carné de asociación y la cédula en recepción.\n\nEl convenio tiene vigencia hasta el 31 de diciembre de 2026 y se revisará antes del vencimiento.',
   '40000000-0000-4000-8000-000000000010', null,
   '30000000-0000-4000-8000-000000000003', '2026-01-28 14:30:00-06', false, 'publicado', 189),
  ('43000000-0000-4000-8000-000000000003',
   'Resultados del fondo de crédito al cierre de 2025',
   'resultados-fondo-credito-2025',
   'Se colocaron 148 créditos por ₡612 millones, con una morosidad del 2,1%.',
   'El Comité de Crédito presentó el cierre del período 2025. Durante el año se colocaron 148 créditos por un monto total de ₡612.450.000, con un saldo pendiente de ₡318.200.000 al 31 de diciembre.\n\nLa morosidad se mantuvo en 2,1%, por debajo de la meta del 3%. El 62% de las solicitudes fueron de crédito personal y un 24% de emergencia.\n\nPara 2026 se ajustaron las reglas de elegibilidad: la relación cuota-ingreso máxima baja a 35% y el plazo máximo de crédito personal se mantiene en 60 meses.',
   '40000000-0000-4000-8000-000000000012', null,
   '30000000-0000-4000-8000-000000000004', '2026-01-12 10:15:00-06', false, 'publicado', 267);

-- ----------------------------------------------------------------------------
-- 8. MENSAJES DE CONTACTO Y CONFIGURACIÓN
-- ----------------------------------------------------------------------------

insert into public.mensajes_contacto (id, nombre, email, telefono, asunto, mensaje, estado, asignado_a, notas_internas) values
  ('44000000-0000-4000-8000-000000000001', 'Randall Céspedes Mora', 'randall.cespedes@correo.cr', '8811-2030', 'Consulta sobre requisitos para asociarse',
   'Buenas tardes. Trabajo en el sector salud y quisiera saber cuáles son los requisitos para asociarme y cuánto es la cuota mensual. Gracias.',
   'nuevo', null, null),
  ('44000000-0000-4000-8000-000000000002', 'Ericka Villalobos', 'ericka.villalobos@correo.cr', '8722-4411', 'Actualización de datos de contacto',
   'Necesito actualizar mi número de teléfono y mi correo porque cambié de trabajo. ¿Debo ir a la oficina o lo puedo hacer desde el sitio?',
   'en_proceso', '30000000-0000-4000-8000-000000000005', 'Se le indicó el formulario del área de asociados. Pendiente confirmar cambio.'),
  ('44000000-0000-4000-8000-000000000003', 'Mario Quesada Solano', 'mario.quesada@correo.cr', '8990-1122', 'Solicitud de charla financiera',
   'Soy docente y me gustaría coordinar una charla de educación financiera para el personal del centro educativo donde trabajo.',
   'resuelto', '30000000-0000-4000-8000-000000000002', 'Se coordinó la charla para el 20 de marzo. Caso cerrado.');

insert into public.configuracion_sitio (id, clave, valor, descripcion, es_publica, updated_by) values
  ('45000000-0000-4000-8000-000000000001', 'contacto',
   '{"nombre_oficial": "Asociación Solidarista ASEOLO", "siglas": "ASEOLO", "telefono": "2771-8080", "whatsapp": "8721-3000", "correo": "info@aseolo.cr", "direccion": "100 m norte del Banco Nacional, San Isidro de El General, Pérez Zeledón, Costa Rica", "horario": "Lunes a viernes de 8:00 a. m. a 4:00 p. m.", "provincia": "San José", "canton": "Pérez Zeledón"}'::jsonb,
   'Datos de contacto y dirección que se muestran en el sitio público.', true, '30000000-0000-4000-8000-000000000002'),
  ('45000000-0000-4000-8000-000000000002', 'redes_sociales',
   '{"facebook": "https://facebook.com/aseolo", "instagram": "https://instagram.com/aseolo", "linkedin": "https://linkedin.com/company/aseolo"}'::jsonb,
   'Perfiles sociales oficiales.', true, '30000000-0000-4000-8000-000000000003'),
  ('45000000-0000-4000-8000-000000000003', 'textos_home',
   '{"lema": "Solidaridad que construye patrimonio", "propuesta": "Ahorro, crédito y bienestar para las personas asociadas y su familia.", "asociados": 1284, "anios": 27, "convenios": 42}'::jsonb,
   'Textos y cifras de portada editables desde el panel.', true, '30000000-0000-4000-8000-000000000003'),
  ('45000000-0000-4000-8000-000000000004', 'ubicacion',
   '{"latitud": 9.3735, "longitud": -83.7022, "mostrar_mapa": false, "indicaciones": "Frente al parque central, contiguo a la Farmacia del Pueblo."}'::jsonb,
   'Coordenadas de la oficina. El mapa se activará en una fase posterior.', true, '30000000-0000-4000-8000-000000000002'),
  ('45000000-0000-4000-8000-000000000005', 'calculadora',
   '{"aviso_datos": "Los datos de ahorro y salario mostrados son de ejemplo hasta conectar el sistema externo.", "moneda": "CRC"}'::jsonb,
   'Configuración de la calculadora financiera.', true, '30000000-0000-4000-8000-000000000004');

-- ----------------------------------------------------------------------------
-- 9. TIPOS DE CRÉDITO Y REGLAS
-- ----------------------------------------------------------------------------

insert into public.tipos_credito (
  id, codigo, nombre, descripcion, tasa_anual, metodo_calculo,
  plazo_min_meses, plazo_max_meses, monto_min, monto_max, aprobaciones_requeridas, orden
) values
  ('50000000-0000-4000-8000-000000000001', 'personal', 'Crédito personal',
   'Para gastos personales, compra de equipo o consolidación de deudas menores.',
   18.500, 'interes_simple', 6, 60, 100000, 6000000, 1, 1),
  ('50000000-0000-4000-8000-000000000002', 'vivienda', 'Crédito de vivienda',
   'Mejoras, ampliación o compra de vivienda. Requiere avalúo y dos aprobaciones.',
   14.000, 'amortizacion_francesa', 24, 120, 1000000, 25000000, 2, 2),
  ('50000000-0000-4000-8000-000000000003', 'emergencia', 'Crédito de emergencia',
   'Atención de situaciones médicas o familiares imprevistas.',
   12.000, 'interes_simple', 3, 24, 50000, 1500000, 1, 3);

insert into public.reglas_credito (
  id, tipo_credito_id, clave, nombre, descripcion, tipo_valor, valor, unidad, mensaje_incumplimiento, orden
) values
  ('51000000-0000-4000-8000-000000000001', null, 'antiguedad_minima_meses', 'Antigüedad mínima',
   'Meses mínimos de asociación antes de solicitar crédito.', 'numero', 12, 'meses',
   'Necesitás al menos 12 meses de estar asociado.', 1),
  ('51000000-0000-4000-8000-000000000002', null, 'relacion_cuota_ingreso_max', 'Relación cuota / ingreso máxima',
   'Porcentaje máximo del salario mensual que puede representar la cuota.', 'porcentaje', 35, '%',
   'La cuota supera el 35% de tu ingreso mensual.', 2),
  ('51000000-0000-4000-8000-000000000003', null, 'porcentaje_max_ahorro', 'Porcentaje máximo del ahorro',
   'Porcentaje máximo del ahorro acumulado que se puede solicitar.', 'porcentaje', 80, '%',
   'El monto solicitado excede el porcentaje permitido de tu ahorro acumulado.', 3),
  ('51000000-0000-4000-8000-000000000004', '50000000-0000-4000-8000-000000000001', 'monto_maximo', 'Monto máximo personal',
   'Tope de monto para crédito personal.', 'numero', 6000000, 'CRC',
   'El monto máximo para crédito personal es ₡6.000.000.', 1),
  ('51000000-0000-4000-8000-000000000005', '50000000-0000-4000-8000-000000000001', 'plazo_max_meses', 'Plazo máximo personal',
   'Plazo máximo autorizado para crédito personal.', 'numero', 60, 'meses',
   'El plazo máximo para crédito personal es de 60 meses.', 2),
  ('51000000-0000-4000-8000-000000000006', '50000000-0000-4000-8000-000000000002', 'monto_maximo', 'Monto máximo vivienda',
   'Tope de monto para crédito de vivienda.', 'numero', 25000000, 'CRC',
   'El monto máximo para vivienda es ₡25.000.000.', 1),
  ('51000000-0000-4000-8000-000000000007', '50000000-0000-4000-8000-000000000002', 'requiere_aval', 'Requiere avalúo',
   'Si el crédito de vivienda exige avalúo formal.', 'booleano', 1, 'booleano',
   'Este crédito requiere presentar un avalúo formal.', 2),
  ('51000000-0000-4000-8000-000000000008', '50000000-0000-4000-8000-000000000003', 'monto_maximo', 'Monto máximo emergencia',
   'Tope de monto para crédito de emergencia.', 'numero', 1500000, 'CRC',
   'El monto máximo de emergencia es ₡1.500.000.', 1);

-- ----------------------------------------------------------------------------
-- 10. SESIÓN CON MINUTA, AGENDA, ASISTENTES Y ACUERDOS
-- ----------------------------------------------------------------------------

insert into public.sesiones (
  id, titulo, tipo, comite_id, fecha, hora_inicio, hora_fin, lugar, enlace_virtual,
  estado, quorum_requerido, resumen, created_by, cerrada_en
) values
  ('60000000-0000-4000-8000-000000000001', 'Junta Directiva ordinaria N.° 04-2026',
   'junta_directiva', null, '2026-11-18', '18:00', '20:15',
   'Oficinas de ASEOLO, San Isidro de El General', null,
   'cerrada', 4,
   'Se revisó el estado del fondo de crédito, se aprobaron dos solicitudes y se ajustó el techo de crédito personal.',
   '30000000-0000-4000-8000-000000000005', '2026-11-18 20:15:00-06'),
  ('60000000-0000-4000-8000-000000000002', 'Asamblea General Ordinaria 2026',
   'asamblea', null, '2027-03-14', '09:00', null,
   'Salón Comunal de San Isidro de El General', null,
   'programada', 60, null, '30000000-0000-4000-8000-000000000005', null),
  ('60000000-0000-4000-8000-000000000003', 'Comité de Crédito · sesión mensual',
   'comite', '20000000-0000-4000-8000-000000000001', '2026-12-02', '17:00', null,
   'Videollamada', 'https://meet.google.com/aseolo-credito',
   'en_curso', 3, null, '30000000-0000-4000-8000-000000000006', null);

insert into public.puntos_agenda (id, sesion_id, orden, titulo, descripcion, notas, ponente, estado_decision) values
  ('61000000-0000-4000-8000-000000000001', '60000000-0000-4000-8000-000000000001', 1,
   'Lectura y aprobación del acta anterior', 'Revisión del acta de la sesión N.° 03-2026.',
   'Se aprobó sin observaciones.', 'Karla Solís', 'aprobado'),
  ('61000000-0000-4000-8000-000000000002', '60000000-0000-4000-8000-000000000001', 2,
   'Estado del fondo de crédito', 'Informe de colocación, morosidad y disponibilidad.',
   'Saldo disponible ₡84.300.000. Morosidad 2,1%.', 'José Pablo Mora', 'aprobado'),
  ('61000000-0000-4000-8000-000000000003', '60000000-0000-4000-8000-000000000001', 3,
   'Solicitudes de crédito pendientes', 'Análisis de tres solicitudes presentadas en noviembre.',
   'Dos aprobadas, una pasa a revisión ampliada por relación cuota/ingreso.', 'Luis Diego Araya', 'aprobado'),
  ('61000000-0000-4000-8000-000000000004', '60000000-0000-4000-8000-000000000001', 4,
   'Revisión del techo de crédito personal', 'Propuesta de mantener ₡6.000.000 para 2027.',
   'Se mantiene el techo actual.', 'Marta Vargas', 'aprobado');

insert into public.asistentes (sesion_id, perfil_id, cargo, tipo, presente) values
  ('60000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000003', 'Presidenta', 'directivo', true),
  ('60000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000004', 'Tesorero', 'directivo', true),
  ('60000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000005', 'Secretaria', 'directivo', true),
  ('60000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000006', 'Vocal del comité de crédito', 'directivo', true),
  ('60000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000002', 'Administrador', 'invitado', false);

insert into public.minutas (id, sesion_id, contenido, version, aprobada, aprobada_por, aprobada_en, editada_por) values
  ('62000000-0000-4000-8000-000000000001', '60000000-0000-4000-8000-000000000001',
   'Acta N.° 04-2026 de la Junta Directiva de ASEOLO, celebrada el 18 de noviembre de 2026 en las oficinas de la asociación, con la participación de cuatro miembros en propiedad.\n\nSe verificó el quórum con cuatro miembros presentes de cinco convocados, y se dio inicio a la sesión a las 18:05.\n\nPunto 1: se aprobó el acta de la sesión anterior sin modificaciones.\n\nPunto 2: el tesorero presentó el estado del fondo de crédito. Al cierre de octubre el saldo disponible es de ₡84.300.000 con una morosidad del 2,1%. La Junta recibió el informe con satisfacción.\n\nPunto 3: se analizaron tres solicitudes. Se aprobaron las solicitudes SC-2026-0005 y SC-2026-0006. La solicitud SC-2026-0007 se mantiene en revisión ampliada porque la cuota supera la relación permitida respecto al ingreso.\n\nPunto 4: se acordó mantener en ₡6.000.000 el techo de crédito personal para 2027.\n\nNo habiendo otros puntos, se cerró la sesión a las 20:15.',
   1, true, '30000000-0000-4000-8000-000000000003', '2026-11-18 20:10:00-06', '30000000-0000-4000-8000-000000000005');

insert into public.acuerdos (
  id, sesion_id, punto_agenda_id, texto, estado_decision,
  votos_a_favor, votos_en_contra, abstenciones, responsable_id, fecha_limite
) values
  ('63000000-0000-4000-8000-000000000001', '60000000-0000-4000-8000-000000000001', '61000000-0000-4000-8000-000000000001',
   'Aprobar el acta de la sesión ordinaria N.° 03-2026 sin modificaciones.', 'aprobado', 4, 0, 0,
   '30000000-0000-4000-8000-000000000005', '2026-11-25'),
  ('63000000-0000-4000-8000-000000000002', '60000000-0000-4000-8000-000000000001', '61000000-0000-4000-8000-000000000002',
   'Solicitar al Comité de Crédito un informe trimestral de morosidad para seguimiento de la Junta.', 'aprobado', 3, 0, 1,
   '30000000-0000-4000-8000-000000000006', '2026-12-15'),
  ('63000000-0000-4000-8000-000000000003', '60000000-0000-4000-8000-000000000001', '61000000-0000-4000-8000-000000000003',
   'Ampliar el plazo de revisión de la solicitud SC-2026-0007 para validar el ingreso declarado.', 'aprobado', 3, 1, 0,
   '30000000-0000-4000-8000-000000000006', '2026-11-30'),
  ('63000000-0000-4000-8000-000000000004', '60000000-0000-4000-8000-000000000001', '61000000-0000-4000-8000-000000000004',
   'Mantener en ₡6.000.000 el monto máximo de crédito personal para el período 2027.', 'aprobado', 4, 0, 0,
   '30000000-0000-4000-8000-000000000004', '2027-01-15');

insert into public.votaciones (acuerdo_id, perfil_id, tipo_voto, registrado_por) values
  ('63000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000003', 'a_favor', '30000000-0000-4000-8000-000000000005'),
  ('63000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000004', 'a_favor', '30000000-0000-4000-8000-000000000005'),
  ('63000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000005', 'a_favor', '30000000-0000-4000-8000-000000000005'),
  ('63000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000006', 'a_favor', '30000000-0000-4000-8000-000000000005'),
  ('63000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000003', 'a_favor', '30000000-0000-4000-8000-000000000005'),
  ('63000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000004', 'a_favor', '30000000-0000-4000-8000-000000000005'),
  ('63000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000005', 'abstencion', '30000000-0000-4000-8000-000000000005'),
  ('63000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000006', 'a_favor', '30000000-0000-4000-8000-000000000005'),
  ('63000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000003', 'a_favor', '30000000-0000-4000-8000-000000000005'),
  ('63000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000004', 'en_contra', '30000000-0000-4000-8000-000000000005'),
  ('63000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000005', 'a_favor', '30000000-0000-4000-8000-000000000005'),
  ('63000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000006', 'a_favor', '30000000-0000-4000-8000-000000000005'),
  ('63000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000003', 'a_favor', '30000000-0000-4000-8000-000000000005'),
  ('63000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000004', 'a_favor', '30000000-0000-4000-8000-000000000005'),
  ('63000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000005', 'a_favor', '30000000-0000-4000-8000-000000000005'),
  ('63000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000006', 'a_favor', '30000000-0000-4000-8000-000000000005');

-- ----------------------------------------------------------------------------
-- 11. TAREAS, COMENTARIOS E HISTORIAL
-- ----------------------------------------------------------------------------

insert into public.tareas (
  id, codigo, titulo, descripcion, comite_id, responsable_id, prioridad, estado,
  fecha_limite, sesion_origen_id, acuerdo_origen_id, etiquetas, orden, created_by
) values
  ('64000000-0000-4000-8000-000000000001', 'T-2026-041', 'Enviar informe trimestral de morosidad',
   'Preparar el informe con corte al 30 de noviembre y presentarlo a la Junta Directiva.',
   '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000006',
   'alta', 'en_progreso', '2026-12-15', '60000000-0000-4000-8000-000000000001', '63000000-0000-4000-8000-000000000002',
   '{"crédito","informe"}', 1, '30000000-0000-4000-8000-000000000005'),
  ('64000000-0000-4000-8000-000000000002', 'T-2026-042', 'Validar ingreso de la solicitud SC-2026-0007',
   'Solicitar comprobante de salario y verificar la relación cuota/ingreso antes de decidir.',
   '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000004',
   'urgente', 'bloqueado', '2026-11-30', '60000000-0000-4000-8000-000000000001', '63000000-0000-4000-8000-000000000003',
   '{"crédito","verificación"}', 2, '30000000-0000-4000-8000-000000000005'),
  ('64000000-0000-4000-8000-000000000003', 'T-2026-043', 'Actualizar el techo de crédito en el sistema',
   'Cambiar el parámetro monto_maximo del crédito personal a ₡6.000.000 para el período 2027.',
   '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000002',
   'media', 'pendiente', '2027-01-15', '60000000-0000-4000-8000-000000000001', '63000000-0000-4000-8000-000000000004',
   '{"configuración","crédito"}', 3, '30000000-0000-4000-8000-000000000005'),
  ('64000000-0000-4000-8000-000000000004', 'T-2026-044', 'Publicar convocatoria de Asamblea General',
   'Redactar y publicar la noticia con la convocatoria, agenda y quórum requerido.',
   '20000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000005',
   'alta', 'hecho', '2026-02-10', null, null,
   '{"comunicación","asamblea"}', 4, '30000000-0000-4000-8000-000000000005'),
  ('64000000-0000-4000-8000-000000000005', 'T-2026-045', 'Coordinar jornada de salud de marzo',
   'Confirmar con la Clínica San Rafael la fecha y el cupo para 60 personas.',
   '20000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000001',
   'media', 'pendiente', '2026-12-20', null, null,
   '{"bienestar","salud"}', 5, '30000000-0000-4000-8000-000000000001'),
  ('64000000-0000-4000-8000-000000000006', 'T-2026-046', 'Taller de educación financiera para asociados',
   'Diseñar el contenido del taller y reservar el espacio para 40 personas.',
   '20000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000001',
   'baja', 'pendiente', '2027-01-30', null, null,
   '{"educación","taller"}', 6, '30000000-0000-4000-8000-000000000001');

update public.acuerdos
   set tarea_id = '64000000-0000-4000-8000-000000000001'
 where id = '63000000-0000-4000-8000-000000000002';

update public.acuerdos
   set tarea_id = '64000000-0000-4000-8000-000000000002'
 where id = '63000000-0000-4000-8000-000000000003';

update public.acuerdos
   set tarea_id = '64000000-0000-4000-8000-000000000003'
 where id = '63000000-0000-4000-8000-000000000004';

insert into public.comentarios_tarea (tarea_id, autor_id, contenido) values
  ('64000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000004',
   'Ya tengo los datos de colocación. Falta el detalle de morosidad por tipo de crédito.'),
  ('64000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000006',
   'Lo subo mañana antes del mediodía.'),
  ('64000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000004',
   'Se envió la solicitud de comprobante el 20 de noviembre. Sin respuesta todavía.'),
  ('64000000-0000-4000-8000-000000000005', '30000000-0000-4000-8000-000000000001',
   'La clínica propone el sábado 14 de marzo por la mañana.');

insert into public.historial_tarea (tarea_id, campo, valor_anterior, valor_nuevo, cambiado_por) values
  ('64000000-0000-4000-8000-000000000001', 'estado', 'pendiente', 'en_progreso', '30000000-0000-4000-8000-000000000006'),
  ('64000000-0000-4000-8000-000000000002', 'estado', 'pendiente', 'bloqueado', '30000000-0000-4000-8000-000000000004'),
  ('64000000-0000-4000-8000-000000000004', 'estado', 'en_progreso', 'hecho', '30000000-0000-4000-8000-000000000005');

-- ----------------------------------------------------------------------------
-- 12. SIMULACIÓN Y SOLICITUD DE CRÉDITO
-- ----------------------------------------------------------------------------

insert into public.simulaciones (
  id, perfil_id, tipo_credito_id, monto, plazo_meses, tasa_anual, metodo_calculo,
  cuota_estimada, total_intereses, total_pagar, cumple_reglas, resultado_reglas
) values
  ('65000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000007',
   '50000000-0000-4000-8000-000000000001', 2000000.00, 36, 18.500, 'interes_simple',
   105138.89, 785000.00, 2785000.00, true,
   '[{"clave":"antiguedad_minima_meses","cumple":true,"limite":12,"valor":81},{"clave":"relacion_cuota_ingreso_max","cumple":true,"limite":35,"valor":10.73},{"clave":"porcentaje_max_ahorro","cumple":true,"limite":80,"valor":62.5},{"clave":"monto_maximo","cumple":true,"limite":6000000,"valor":2000000},{"clave":"plazo_max_meses","cumple":true,"limite":60,"valor":36}]'::jsonb);

insert into public.solicitudes_credito (
  id, codigo, perfil_id, tipo_credito_id, simulacion_id, monto, plazo_meses, tasa_anual,
  metodo_calculo, cuota_estimada, proposito, estado, aprobaciones_requeridas,
  aprobaciones_completadas, revisado_por
) values
  ('66000000-0000-4000-8000-000000000001', 'SC-2026-0007',
   '30000000-0000-4000-8000-000000000007', '50000000-0000-4000-8000-000000000001',
   '65000000-0000-4000-8000-000000000001', 2000000.00, 36, 18.500,
   'interes_simple', 105138.89,
   'Compra de equipo de cómputo y pago de estudios del segundo semestre.',
   'en_revision', 1, 0, '30000000-0000-4000-8000-000000000004'),
  ('66000000-0000-4000-8000-000000000002', 'SC-2026-0005',
   '30000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000001',
   null, 1500000.00, 24, 18.500, 'interes_simple', 85625.00,
   'Reparación de techo de la vivienda.',
   'aprobada', 1, 1, '30000000-0000-4000-8000-000000000004'),
  ('66000000-0000-4000-8000-000000000003', 'SC-2026-0006',
   '30000000-0000-4000-8000-000000000008', '50000000-0000-4000-8000-000000000003',
   null, 800000.00, 12, 12.000, 'interes_simple', 74666.67,
   'Gastos médicos de un familiar directo.',
   'desembolsada', 1, 1, '30000000-0000-4000-8000-000000000004');

update public.simulaciones
   set solicitud_id = '66000000-0000-4000-8000-000000000001'
 where id = '65000000-0000-4000-8000-000000000001';

insert into public.aprobaciones (solicitud_id, orden, rol_requerido, aprobador_id, estado, comentario, decidido_en) values
  ('66000000-0000-4000-8000-000000000001', 1, 'tesoreria', '30000000-0000-4000-8000-000000000004', 'pendiente', null, null),
  ('66000000-0000-4000-8000-000000000002', 1, 'tesoreria', '30000000-0000-4000-8000-000000000004', 'aprobada',
   'Capacidad de pago verificada. Ahorro suficiente.', '2026-11-18 19:40:00-06'),
  ('66000000-0000-4000-8000-000000000003', 1, 'tesoreria', '30000000-0000-4000-8000-000000000004', 'aprobada',
   'Caso de emergencia documentado. Se autoriza desembolso inmediato.', '2026-11-05 10:20:00-06');

insert into public.documentos (entidad_tipo, entidad_id, nombre, descripcion, url, mime_type, tamano_bytes, subido_por) values
  ('solicitud_credito', '66000000-0000-4000-8000-000000000002', 'Comprobante de salario - noviembre 2026.pdf',
   'Documento de ejemplo. La carga real se habilita en una fase posterior.', 'https://example.com/docs/comprobante-ana-ramirez.pdf', 'application/pdf', 184320, '30000000-0000-4000-8000-000000000001'),
  ('solicitud_credito', '66000000-0000-4000-8000-000000000003', 'Boleta de gastos médicos.pdf',
   'Documento de ejemplo del expediente de emergencia.', 'https://example.com/docs/boleta-jorge-ulate.pdf', 'application/pdf', 96400, '30000000-0000-4000-8000-000000000008');

-- ----------------------------------------------------------------------------
-- 13. BITÁCORA Y ANÁLISIS DE IA
-- ----------------------------------------------------------------------------

insert into public.bitacora_auditoria (
  entidad_tipo, entidad_id, accion, campo, valor_anterior, valor_nuevo, comentario, actor_id, actor_email, actor_rol
) values
  ('solicitud_credito', '66000000-0000-4000-8000-000000000002', 'cambio_estado', 'estado',
   '"pendiente"'::jsonb, '"aprobada"'::jsonb, 'Capacidad de pago verificada. Ahorro suficiente.',
   '30000000-0000-4000-8000-000000000004', 'jose.mora@aseolo.cr', 'tesoreria'),
  ('solicitud_credito', '66000000-0000-4000-8000-000000000003', 'cambio_estado', 'estado',
   '"aprobada"'::jsonb, '"desembolsada"'::jsonb, 'Transferencia realizada el 06/11/2026.',
   '30000000-0000-4000-8000-000000000004', 'jose.mora@aseolo.cr', 'tesoreria'),
  ('solicitud_credito', '66000000-0000-4000-8000-000000000001', 'cambio_estado', 'estado',
   '"pendiente"'::jsonb, '"en_revision"'::jsonb, 'Relación cuota/ingreso ajustada. Se solicita comprobante.',
   '30000000-0000-4000-8000-000000000006', 'luis.araya@aseolo.cr', 'miembro_comite'),
  ('sesion', '60000000-0000-4000-8000-000000000001', 'cambio_estado', 'estado',
   '"en_curso"'::jsonb, '"cerrada"'::jsonb, null,
   '30000000-0000-4000-8000-000000000005', 'karla.solis@aseolo.cr', 'secretaria'),
  ('perfil', '30000000-0000-4000-8000-000000000007', 'cambio_estado', 'estado',
   '"inactivo"'::jsonb, '"activo"'::jsonb, 'Reactivación por actualización de ahorro.',
   '30000000-0000-4000-8000-000000000002', 'carlos.jimenez@aseolo.cr', 'administrador');

insert into public.analisis_ia (entidad_tipo, entidad_id, tipo_analisis, modelo, prompt, respuesta, resumen, tokens_usados, solicitado_por) values
  ('sesion', '60000000-0000-4000-8000-000000000001', 'resumen_minuta', 'gpt-4o-mini',
   'Resuma la minuta, extraiga los acuerdos y señale riesgos operativos.',
   '{"resumen": "La Junta aprobó el acta anterior, recibió el informe del fondo de crédito, aprobó dos solicitudes y mantuvo el techo de crédito personal.", "acuerdos_detectados": 4, "riesgos": ["Informe de morosidad pendiente de entrega", "Solicitud en revisión ampliada sin comprobante de ingreso"]}'::jsonb,
   'Sesión cerrada con cuatro acuerdos aprobados y dos riesgos de seguimiento.', 812, '30000000-0000-4000-8000-000000000003'),
  ('solicitud_credito', '66000000-0000-4000-8000-000000000001', 'analisis_financiero', 'gpt-4o-mini',
   'Analice la capacidad de pago y el cumplimiento de reglas de la solicitud.',
   '{"capacidad_pago": "Cuota representa 10.7% del ingreso declarado.", "semaforo": "amarillo", "observaciones": ["Verificar que el ahorro acumulado se mantenga al día", "El plazo de 36 meses está dentro del máximo permitido"]}'::jsonb,
   'Cumple las reglas, pero requiere comprobante de ingreso antes de aprobar.', 640, '30000000-0000-4000-8000-000000000004');

commit;

-- ============================================================================
-- Fin del seed
-- ============================================================================