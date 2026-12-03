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