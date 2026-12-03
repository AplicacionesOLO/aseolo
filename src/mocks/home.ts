export const navegacionPrincipal = [
  { etiqueta: 'Inicio', destino: '#inicio' },
  { etiqueta: 'Beneficios', destino: '#beneficios' },
  { etiqueta: 'Convenios', destino: '#convenios' },
  { etiqueta: 'Noticias', destino: '#noticias' },
  { etiqueta: 'Contacto', destino: '#contacto' },
];

export const cifrasInstitucionales = [
  { numero: 181, prefijo: '', sufijo: '', etiqueta: 'personas asociadas', detalle: 'una comunidad cercana', tono: 'primary' },
  { numero: 10, prefijo: '+', sufijo: '', etiqueta: 'años de solidaridad', detalle: 'y seguimos creciendo', tono: 'accent' },
  { numero: 42, prefijo: '', sufijo: '', etiqueta: 'convenios vigentes', detalle: 'comercios aliados', tono: 'secondary' },
];

export const cintilloAliados = [
  'Alir Joyeria',
  'Nura',
  'Soluciones Virtuales',
  'Macrobiotica',
  'G&C Store',
  'MIA',
  'Brilla',
  'Joha Marcas Originales',
  'LM Store',
  'Stephanie Marin Cordero',
  'Nutrivial',
  'Solar',
  'Pricesmart',
  'Zapateria Meneses',
  'Grupo Impera',
  'Asoclick',
  'Klaz Creations',
  'Margarita Espedes',
  'Asefire',
  'Cofersa',
  'Funeraria Valle de Paz',
  'Funeraria Vida',
  'Vacacionando',
  'EPA',
  'Hotel Alof',
  'Mana y Beto',
];

export const testimonios = [
  {
    id: 't1',
    nombre: 'Marcela Rojas Solís',
    cargo: 'Asociada desde 2016 · Comité de Educación',
    testimonio:
      'Con el ahorro programado pude pagar la carrera de mi hija sin endeudarme. Lo que más valoro es que las reglas del crédito se explican claras desde el inicio.',
    iniciales: 'MR',
  },
  {
    id: 't2',
    nombre: 'Gerardo Jiménez Vargas',
    cargo: 'Asociado desde 2011 · Comité de Crédito',
    testimonio:
      'Pedí un crédito de emergencia un viernes y el lunes ya tenía respuesta. La junta revisa cada caso con cuidado, pero sin trámites eternos.',
    iniciales: 'GJ',
  },
  {
    id: 't3',
    nombre: 'Yorleny Castro Mora',
    cargo: 'Asociada desde 2019 · Comité de Bienestar',
    testimonio:
      'Los paseos familiares y las jornadas de salud son lo que más disfrutamos en casa. Se siente como una comunidad, no como un banco.',
    iniciales: 'YC',
  },
];

export const tiposCreditoSimulador = [
  { id: 'personal', nombre: 'Crédito personal', tasa: 14.5, plazoMax: 60, montoMax: 6000000, montoMin: 200000 },
  { id: 'emergencia', nombre: 'Emergencia', tasa: 9.5, plazoMax: 24, montoMax: 1500000, montoMin: 50000 },
  { id: 'vivienda', nombre: 'Vivienda', tasa: 12.0, plazoMax: 120, montoMax: 25000000, montoMin: 1000000 },
];

export const perfilSimulacion = {
  ahorroAcumulado: 2450000,
  salarioMensual: 780000,
  antiguedadMeses: 64,
  cuotaIngresoMaxima: 0.35,
  porcentajeAhorroMaximo: 3,
};

export const beneficios = [
  {
    id: 'b1',
    titulo: 'Seguro de vida colectivo',
    resumen: 'Cobertura por fallecimiento e incapacidad total, sin costo adicional para la persona asociada.',
    detalle:
      'Toda persona asociada activa queda cubierta automáticamente por la póliza colectiva negociada por ASEOLO. La cobertura se calcula sobre el ahorro acumulado y se mantiene vigente mientras la afiliación esté al día. El trámite se hace una sola vez, al momento de asociarse, y no requiere examen médico.',
    requisitos: 'Estar activo y al día con la cuota de asociación.',
    categoria: 'Salud',
    icono: 'ri-shield-check-line',
    destacado: true,
  },
  {
    id: 'b2',
    titulo: 'Beca para estudios superiores',
    resumen: 'Apoyo económico semestral para carreras técnicas y universitarias.',
    detalle:
      'El Comité de Educación y Capacitación evalúa las solicitudes dos veces al año. La beca cubre hasta el 40% de la matrícula y se renueva con un promedio mínimo de 80. Se puede combinar con el ahorro programado para cubrir materiales y transporte.',
    requisitos: 'Mínimo 24 meses de asociación y admisión comprobada.',
    categoria: 'Educación',
    icono: 'ri-graduation-cap-line',
    destacado: true,
  },
  {
    id: 'b3',
    titulo: 'Ahorro programado preferencial',
    resumen: 'Depósitos mensuales con una tasa dos puntos por encima del ahorro ordinario.',
    detalle:
      'La persona asociada define el monto y el plazo del ahorro programado. Al vencimiento recibe el capital más los intereses acumulados. Se puede retirar de forma anticipada con 30 días de aviso, sin penalidad sobre el capital.',
    requisitos: 'Ahorro mínimo de ₡25.000 mensuales.',
    categoria: 'Financiero',
    icono: 'ri-safe-2-line',
    destacado: true,
  },
  {
    id: 'b4',
    titulo: 'Jornadas de salud gratuitas',
    resumen: 'Consulta general, presión arterial y charlas de nutrición cuatro veces al año.',
    detalle:
      'Se realizan en coordinación con la clínica aliada y el Comité de Bienestar Social. La persona asociada puede llevar a un familiar directo sin costo adicional. Las fechas se anuncian en la sección de noticias y por correo.',
    requisitos: 'Presentar el carné de asociación vigente.',
    categoria: 'Salud',
    icono: 'ri-heart-pulse-line',
    destacado: false,
  },
  {
    id: 'b5',
    titulo: 'Paseos familiares subsidiados',
    resumen: 'Dos giras anuales con transporte y alimentación incluidos.',
    detalle:
      'El Comité de Bienestar Social define los destinos cada año. La asociación cubre el 50% del costo y la persona asociada paga la diferencia en tractos. Los cupos se asignan por orden de inscripción.',
    requisitos: 'Estar al día con la cuota de asociación.',
    categoria: 'Recreación',
    icono: 'ri-bus-2-line',
    destacado: false,
  },
  {
    id: 'b6',
    titulo: 'Asesoría financiera personalizada',
    resumen: 'Acompañamiento para ordenar deudas y armar un plan de ahorro.',
    detalle:
      'Un asesor del Comité de Crédito revisa el presupuesto familiar y propone un plan por escrito. Incluye seguimiento trimestral y una revisión anual de metas de ahorro.',
    requisitos: 'Solicitud previa en la oficina o por el formulario de contacto.',
    categoria: 'Financiero',
    icono: 'ri-line-chart-line',
    destacado: false,
  },
];

export const convenios = [
  {
    id: 'c1',
    comercio: 'Clínica San Rafael',
    categoria: 'Salud',
    descuento: '20%',
    detalle: 'Consulta médica general, odontología y laboratorio clínico en Pérez Zeledón.',
    condiciones: 'Válido de lunes a viernes de 7:00 a 17:00. No aplica con otros descuentos ni con el seguro de la CCSS.',
    vigencia: 'Vence el 31 de diciembre de 2026',
    iniciales: 'SR',
  },
  {
    id: 'c2',
    comercio: 'Café Los Trapiches',
    categoria: 'Gastronomía',
    descuento: '15%',
    detalle: 'Cafetería y restaurante de comida casera en San Isidro de El General.',
    condiciones: 'Aplica en consumo en sitio. Presentar el carné de asociación al pedir la cuenta. No válido en fechas festivas.',
    vigencia: 'Vence el 31 de enero de 2027',
    iniciales: 'LT',
  },
  {
    id: 'c3',
    comercio: 'Instituto de Idiomas Andina',
    categoria: 'Educación',
    descuento: '30%',
    detalle: 'Cursos de inglés, portugués y francés para personas adultas.',
    condiciones: 'Descuento aplicable a la primera matrícula de cada año. Requiere un mínimo de seis personas asociadas inscritas.',
    vigencia: 'Vence el 15 de diciembre de 2026',
    iniciales: 'IA',
  },
  {
    id: 'c4',
    comercio: 'Ferretería El Tornillo',
    categoria: 'Comercio',
    descuento: '10%',
    detalle: 'Materiales de construcción, herramientas y artículos para el hogar.',
    condiciones: 'Válido en tienda física sobre precio de contado. No aplica a promociones ni a productos de marca exclusiva.',
    vigencia: 'Vence el 30 de noviembre de 2026',
    iniciales: 'ET',
  },
  {
    id: 'c5',
    comercio: 'Hotel Bellavista Manuel Antonio',
    categoria: 'Turismo',
    descuento: '25%',
    detalle: 'Hotel con vista al mar en Manuel Antonio, desayuno incluido.',
    condiciones: 'Reserva con ocho días de anticipación y pago directo con la asociación. Sujeto a disponibilidad en temporada alta.',
    vigencia: 'Vence el 28 de febrero de 2027',
    iniciales: 'HB',
  },
];

export const noticias = [
  {
    id: 'n1',
    titulo: 'Asamblea General Ordinaria 2026: fecha y convocatoria',
    categoria: 'Eventos',
    fecha: '10 de febrero de 2026',
    extracto:
      'La Asamblea se realizará el 14 de marzo en el Salón Comunal de San Isidro. La convocatoria formal ya está disponible.',
    contenido:
      'La Junta Directiva convoca a todas las personas asociadas a la Asamblea General Ordinaria 2026, que se realizará el sábado 14 de marzo a las 9:00 a. m. en el Salón Comunal de San Isidro de El General.\n\nEn la agenda se presentarán los estados financieros del período 2025, el informe de la Junta Directiva y la proyección del fondo de crédito para el nuevo año. También se someterá a votación la propuesta de mantener el techo de crédito personal en ₡6.000.000.\n\nEl quórum requerido es de la mitad más uno de las personas asociadas activas. Se ruega puntualidad y portar el carné de asociación. Quien no pueda asistir puede otorgar poder a otra persona asociada mediante carta firmada.',
    imagen:
      'https://readdy.ai/api/search-image?query=Community%20assembly%20meeting%20in%20a%20community%20hall%20in%20Costa%20Rica%2C%20adults%20seated%20in%20rows%20listening%20attentively%2C%20natural%20daylight%20through%20windows%2C%20warm%20neutral%20interior%20with%20wooden%20furniture%2C%20documentary%20photography%2C%20muted%20green%20and%20cream%20tones&width=900&height=600&seq=aseolo-noticia-asamblea-01&orientation=landscape',
    destacada: true,
  },
  {
    id: 'n2',
    titulo: 'Nuevo convenio con Clínica San Rafael',
    categoria: 'Comunicados',
    fecha: '28 de enero de 2026',
    extracto:
      'Las personas asociadas y su núcleo familiar obtienen 20% de descuento en consulta general y laboratorio.',
    contenido:
      'A partir de enero, ASEOLO firmó un convenio con la Clínica San Rafael que otorga un 20% de descuento en consulta médica general, odontología y laboratorio clínico.\n\nEl beneficio cubre también al cónyuge e hijos menores de edad. Para aplicarlo basta presentar el carné de asociación y la cédula en recepción. No es necesario presentar una carta de la asociación.\n\nEl convenio tiene vigencia hasta el 31 de diciembre de 2026 y se revisará antes del vencimiento. Si tenés comentarios sobre la atención recibida, podés escribirlos por el formulario de contacto.',
    imagen:
      'https://readdy.ai/api/search-image?query=Clean%20modern%20medical%20consultation%20room%20with%20a%20friendly%20doctor%20greeting%20a%20patient%2C%20soft%20natural%20light%2C%20white%20and%20sage%20green%20palette%2C%20minimal%20furniture%2C%20editorial%20healthcare%20photography%2C%20calm%20and%20trustworthy%20atmosphere&width=900&height=600&seq=aseolo-noticia-clinica-02&orientation=landscape',
    destacada: false,
  },
  {
    id: 'n3',
    titulo: 'Resultados del fondo de crédito al cierre de 2025',
    categoria: 'Finanzas',
    fecha: '12 de enero de 2026',
    extracto: 'Se colocaron 148 créditos por ₡612 millones, con una morosidad del 2,1%.',
    contenido:
      'El Comité de Crédito presentó el cierre del período 2025. Durante el año se colocaron 148 créditos por un monto total de ₡612.450.000, con un saldo pendiente de ₡318.200.000 al 31 de diciembre.\n\nLa morosidad se mantuvo en 2,1%, por debajo de la meta del 3%. El 62% de las solicitudes fueron de crédito personal y un 24% de emergencia. El resto se repartió entre vivienda y consolidación de deudas.\n\nPara 2026 se ajustaron las reglas de elegibilidad: la relación cuota-ingreso máxima baja a 35% y el plazo máximo de crédito personal se mantiene en 60 meses. Las reglas completas están publicadas en el área de asociados.',
    imagen:
      'https://readdy.ai/api/search-image?query=Financial%20documents%20and%20a%20calculator%20on%20a%20wooden%20desk%2C%20soft%20morning%20light%2C%20notebook%20with%20handwritten%20figures%2C%20coffee%20cup%2C%20warm%20neutral%20tones%2C%20clean%20editorial%20still%20life%20photography%20with%20shallow%20depth%20of%20field&width=900&height=600&seq=aseolo-noticia-finanzas-03&orientation=landscape',
    destacada: false,
  },
];

export const datosContacto = {
  nombreOficial: 'Asociación Solidarista ASEOLO',
  telefono: '+506 8604 5079',
  telefonoEnlace: '+50686045079',
  whatsapp: '+506 8604 5079',
  correo: 'aseolo@ologistics.com',
  direccion: 'El Coyol, Provincia de Alajuela, San José, Costa Rica',
  horario: 'Lunes a viernes de 7:00 a. m. a 4:30 p. m.',
};

export const indicadoresConfianza = [
  'Ahorro con interés preferencial',
  'Crédito con reglas claras',
  'Convenios en todo el país',
];