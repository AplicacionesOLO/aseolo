export const textosSegurosRespaldo = {
  titulo: 'Beneficios de protección, salud y bienestar',
  subtitulo:
    'Seguro colectivo de Vida, Gastos Médicos y Plan Dental para las personas asociadas de ASEOLO y su familia.',
  saludo: 'Estimados asociados: reciban un cordial saludo.',
  introduccion:
    'Por este medio, les informamos que Comercial de Seguros Corredores de Seguros, S.A. es actualmente el intermediario encargado de brindar asesoría y acompañamiento en la administración de las pólizas colectivas de seguros de ASEOLO.\n\nAsimismo, les comunicamos que la póliza colectiva de Vida y Gastos Médicos, contratada con MAPFRE Costa Rica, ha sido renovada para el período del 1.º de noviembre de 2026 al 1.º de noviembre de 2027, manteniendo la continuidad de las coberturas y beneficios contratados.\n\nAdicionalmente, como parte del compromiso de ASEOLO con el bienestar de sus asociados, se ha implementado un nuevo Plan Dental Colectivo, ampliando los beneficios disponibles para el cuidado de su salud.',
  corredor: 'Comercial de Seguros Corredores de Seguros, S.A.',
  aseguradora: 'MAPFRE Costa Rica',
  vigencia: '1.º de noviembre de 2026 al 1.º de noviembre de 2027',
  compromiso:
    'Desde Comercial de Seguros Corredores de Seguros, S.A. y Parasistencias, ponemos a su disposición nuestros equipos de atención para brindarles asesoría y acompañamiento en consultas sobre coberturas, autorizaciones médicas, servicios odontológicos, trámites y gestión de reclamos, según corresponda.',
  aviso:
    'La información anterior constituye un resumen general de los beneficios. Todas las coberturas y asistencias están sujetas a los términos, condiciones, exclusiones y límites establecidos en las pólizas contratadas.',
  firma: 'Atentamente, ASEOLO',
};

export const planesSegurosRespaldo = [
  {
    id: 'respaldo-gastos-medicos',
    slug: 'gastos-medicos',
    nombre: 'Seguro Colectivo de Gastos Médicos',
    resumen:
      'Protección ante gastos médicos derivados de enfermedades y accidentes cubiertos, tanto en atención ambulatoria como hospitalaria. Póliza colectiva con MAPFRE Costa Rica.',
    icono: 'ri-heart-pulse-line',
    nota: 'Cobertura máxima de $10.000 por asegurado por año póliza. Deducible de $150 por año calendario.',
    orden: 1,
    coberturas: [
      { id: 'gm-1', etiqueta: 'Cobertura máxima', detalle: '$10.000 por asegurado, por año póliza.' },
      { id: 'gm-2', etiqueta: 'Deducible', detalle: '$150 por año calendario.' },
      {
        id: 'gm-3',
        etiqueta: 'Coaseguro',
        detalle:
          '80% cubierto por la aseguradora y 20% a cargo del asegurado. En casos no preautorizados aplica 60% y 40%, respectivamente.',
      },
      {
        id: 'gm-4',
        etiqueta: 'Consultas médicas',
        detalle: 'Copago de $30 por consulta, con un máximo reconocido de $90.',
      },
      {
        id: 'gm-5',
        etiqueta: 'Hospitalización',
        detalle:
          'Cobertura de internamientos, cirugías, honorarios médicos y otros gastos hospitalarios, según los límites contratados.',
      },
      {
        id: 'gm-6',
        etiqueta: 'Atención ambulatoria',
        detalle: 'Consultas médicas, medicamentos, laboratorios, rayos X y terapias físicas.',
      },
      {
        id: 'gm-7',
        etiqueta: 'Urgencias',
        detalle:
          'Atención por accidentes y enfermedades críticas detalladas, con cobertura del 100% de los gastos elegibles, según las condiciones de la póliza.',
      },
      {
        id: 'gm-8',
        etiqueta: 'Beneficios especiales',
        detalle:
          'Se incluyen coberturas para enfermedades graves, atención psicológica y psiquiátrica, terapias físicas y exámenes preventivos como mamografías, Papanicolaou y PSA, conforme a los límites y requisitos establecidos.',
      },
    ],
  },
  {
    id: 'respaldo-asistencias',
    slug: 'asistencias',
    nombre: 'Asistencias y servicios complementarios',
    resumen:
      'Beneficios adicionales incluidos en el Seguro de Gastos Médicos: consultas, telemedicina, odontología preventiva y servicios de asistencia para el hogar y el vehículo.',
    icono: 'ri-customer-service-2-line',
    nota:
      'Las asistencias deben coordinarse mediante la Central de Asistencia y están sujetas a las condiciones y límites de utilización correspondientes.',
    orden: 2,
    coberturas: [
      {
        id: 'as-1',
        etiqueta: 'Consulta médica presencial',
        detalle: '3 servicios al año, hasta $150 por servicio.',
      },
      { id: 'as-2', etiqueta: 'Telemedicina', detalle: '4 consultas médicas virtuales al año, hasta $50 por servicio.' },
      { id: 'as-3', etiqueta: 'Consulta odontológica preventiva', detalle: '1 servicio al año, hasta $50.' },
      { id: 'as-4', etiqueta: 'Exámenes de laboratorio', detalle: 'Según indicación médica y condiciones del plan.' },
      {
        id: 'as-5',
        etiqueta: 'Otros servicios de asistencia',
        detalle:
          'Orientación médica y nutricional telefónica, cerrajería de emergencia y asistencia de grúa vehicular, según los límites contratados.',
      },
    ],
  },
  {
    id: 'respaldo-vida',
    slug: 'vida',
    nombre: 'Seguro Colectivo de Vida',
    resumen:
      'Respaldo económico para los beneficiarios en caso de fallecimiento del asegurado, con adelantos por gastos funerarios y enfermedad terminal.',
    icono: 'ri-shield-user-line',
    nota: 'Póliza colectiva contratada con MAPFRE Costa Rica.',
    orden: 3,
    coberturas: [
      { id: 'vi-1', etiqueta: 'Fallecimiento por cualquier causa', detalle: '$5.000.' },
      {
        id: 'vi-2',
        etiqueta: 'Adelanto de gastos funerarios',
        detalle: 'Hasta $2.500, descontables de la suma asegurada.',
      },
      {
        id: 'vi-3',
        etiqueta: 'Adelanto por enfermedad terminal',
        detalle: 'Hasta el 50% de la suma asegurada.',
      },
    ],
  },
  {
    id: 'respaldo-dental',
    slug: 'dental',
    nombre: 'Plan Dental Colectivo · e-Dental Costa Rica',
    resumen:
      'Plan de atención odontológica con servicios preventivos, urgencias y tratamientos especializados, con un monto máximo de gastos de $1.000.',
    icono: 'ri-tooth-line',
    nota:
      'Citas en www.e-dentalsys.com · Línea Dental: 2505-3650. Los servicios dentales están sujetos a las condiciones, límites y períodos de espera del plan.',
    orden: 4,
    coberturas: [
      {
        id: 'de-1',
        etiqueta: 'Emergencias odontológicas y radiología',
        detalle: 'Cobertura del 100%, desde el primer día.',
      },
      {
        id: 'de-2',
        etiqueta: 'Limpiezas, prevención, restauraciones, cirugía oral, odontopediatría, endodoncia y periodoncia',
        detalle: 'Cobertura del 80%, desde el día 31.',
      },
      {
        id: 'de-3',
        etiqueta: 'Rehabilitación oral (coronas y prótesis)',
        detalle: 'Cobertura del 50%, desde el día 181.',
      },
      {
        id: 'de-4',
        etiqueta: 'Beneficio adicional',
        detalle: '20% de descuento en tratamientos no cubiertos dentro de la red e-Dental.',
      },
    ],
  },
];