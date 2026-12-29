import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const MODELO = 'gpt-4o-mini';

const LIMITE_DESARROLLO = 520;
const LIMITE_ACUERDO = 380;
const LIMITE_CIERRE = 320;

function json(cuerpo: unknown, estado = 200) {
  return new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}

interface Punto {
  orden?: number;
  titulo?: string;
  descripcion?: string;
  ponente?: string;
  estadoDecision?: string;
}

interface Asistente {
  nombre?: string;
  cargo?: string;
  tipo?: string;
  presente?: boolean;
}

interface Acuerdo {
  texto?: string;
  estadoDecision?: string;
  votosAFavor?: number;
  votosEnContra?: number;
  abstenciones?: number;
}

interface Datos {
  sesion?: {
    titulo?: string;
    tipo?: string;
    fecha?: string;
    horaInicio?: string;
    horaFin?: string;
    lugar?: string;
    resumen?: string;
    quorumRequerido?: number;
  };
  puntos?: Punto[];
  asistentes?: Asistente[];
  acuerdos?: Acuerdo[];
  minuta?: string;
  numeroActa?: string;
  ciudad?: string;
}

const REFERENCIA = `ACTA No. 14-2026
REUNIÓN ORDINARIA
ASOCIACIÓN SOLIDARISTA DE ASEOLO
En la ciudad de Alajuela, a las quince horas del día dieciséis de diciembre del año dos mil veintiséis, se celebra la sesión ordinaria de la Junta Directiva de la Asociación Solidarista de ASEOLO, previa convocatoria realizada conforme a los estatutos vigentes.
LISTA DE ASISTENCIA
INVITADA
ORDEN DEL DÍA
1. Cambio del sistema administrativo
Se presenta la propuesta de sustituir el sistema actual por un nuevo sistema en la nube. La propuesta incluye conciliación bancaria, aplicación móvil para los asociados y capacitación del personal.
Acuerdo: La propuesta es sometida a votación y resulta aprobada con ocho de nueve votos. La coordinación queda a cargo de la secretaría.
2. Calendario de sesiones y plan de trabajo
Se plantea la necesidad de mantener una periodicidad fija en las sesiones de Junta Directiva.
Acuerdo: La Junta Directiva sesionará cada quince días, los miércoles, en la Sala 12. La próxima sesión será el 30 de diciembre.
Sin más asuntos que tratar, se da por finalizada la sesión al ser las dieciséis horas con treinta minutos del día indicado.
En constancia de lo anterior, firman:`;

function normalizarDatos(datos: Datos) {
  const sesion = datos.sesion ?? {};
  const asistentes = (datos.asistentes ?? []).map((persona) => ({
    nombre: (persona.nombre ?? '').toString().trim(),
    cargo: (persona.cargo ?? '').toString().trim(),
    tipo: (persona.tipo ?? 'asociado').toString(),
    presente: persona.presente !== false,
  }));

  return {
    titulo: sesion.titulo ?? 'Sesión de Junta Directiva',
    tipo: sesion.tipo ?? 'junta_directiva',
    fecha: sesion.fecha ?? '',
    horaInicio: sesion.horaInicio ?? '',
    horaFin: sesion.horaFin ?? '',
    lugar: sesion.lugar ?? '',
    resumen: sesion.resumen ?? '',
    ciudad: (datos.ciudad ?? 'Alajuela').toString(),
    puntos: (datos.puntos ?? []).map((punto, indice) => ({
      orden: punto.orden ?? indice + 1,
      titulo: (punto.titulo ?? '').toString(),
      descripcion: (punto.descripcion ?? '').toString(),
      ponente: (punto.ponente ?? '').toString(),
      estadoDecision: (punto.estadoDecision ?? 'pendiente').toString(),
    })),
    asistentes,
    acuerdos: (datos.acuerdos ?? []).map((acuerdo) => ({
      texto: (acuerdo.texto ?? '').toString(),
      estadoDecision: (acuerdo.estadoDecision ?? 'pendiente').toString(),
      votosAFavor: Number(acuerdo.votosAFavor ?? 0),
      votosEnContra: Number(acuerdo.votosEnContra ?? 0),
      abstenciones: Number(acuerdo.abstenciones ?? 0),
    })),
    minuta: (datos.minuta ?? '').toString(),
    numeroActa: (datos.numeroActa ?? '').toString(),
  };
}

const REGLAS_ESTILO = `Escribís en español de Costa Rica, con registro formal administrativo, en tercera persona y en tiempo pasado. No usás viñetas, ni markdown, ni negritas, ni tablas, ni encabezados con asteriscos. Las fechas, las horas y las cantidades se escriben en letras cuando corresponde al estilo notarial (por ejemplo: "a las quince horas del día dieciséis de diciembre del año dos mil veintiséis"). Nunca inventás acuerdos, montos, nombres ni datos que no estén en la información recibida; si falta un dato, lo redactás de la forma más general posible sin inventarlo.`;

/** Recorta un párrafo en el límite de oración más cercano, para que el acta no se extienda. */
function recortarParrafo(valor: string, limite: number): string {
  const limpio = valor.replace(/\s+/g, ' ').trim();
  if (limpio.length <= limite) return limpio;
  const corte = limpio.slice(0, limite);
  const ultimoPunto = Math.max(corte.lastIndexOf('. '), corte.lastIndexOf('.'));
  const base = ultimoPunto > limite * 0.45 ? corte.slice(0, ultimoPunto + 1) : corte;
  const sinCortes = base.trim().replace(/[,;:]$/, '');
  return /\.$/.test(sinCortes) ? sinCortes : `${sinCortes}.`;
}

async function llamarOpenAI(clave: string, sistema: string, usuario: string) {
  const respuesta = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${clave}`,
    },
    body: JSON.stringify({
      model: MODELO,
      temperature: 0.25,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: sistema },
        { role: 'user', content: usuario },
      ],
    }),
  });

  if (!respuesta.ok) {
    const detalle = await respuesta.text();
    console.error('OpenAI error', respuesta.status, detalle);
    if (respuesta.status === 401 || respuesta.status === 403) {
      throw new Error('OpenAI rechazó la clave. Revisá que el secreto OPENAI_API_KEY esté vigente y bien copiado, sin espacios.');
    }
    if (respuesta.status === 429) {
      throw new Error('OpenAI rechazó la solicitud por límite de uso o por falta de saldo. Revisá el saldo y el método de pago de la cuenta.');
    }
    if (respuesta.status === 404) {
      throw new Error('El modelo configurado no está disponible para esta cuenta de OpenAI.');
    }
    if (respuesta.status >= 500) {
      throw new Error('OpenAI está teniendo problemas en este momento. Probá de nuevo en unos minutos.');
    }
    throw new Error(`El servicio de IA respondió con error ${respuesta.status}.`);
  }

  const cuerpo = await respuesta.json();
  const contenido = cuerpo?.choices?.[0]?.message?.content;
  if (typeof contenido !== 'string' || contenido.trim() === '') {
    throw new Error('La IA no devolvió contenido utilizable.');
  }

  try {
    return JSON.parse(contenido);
  } catch {
    const inicio = contenido.indexOf('{');
    const fin = contenido.lastIndexOf('}');
    if (inicio >= 0 && fin > inicio) return JSON.parse(contenido.slice(inicio, fin + 1));
    throw new Error('La IA no devolvió un JSON válido.');
  }
}

function textoMinuta(datos: ReturnType<typeof normalizarDatos>) {
  const lineas: string[] = [];
  lineas.push(`Sesión: ${datos.titulo}`);
  lineas.push(`Tipo: ${datos.tipo}`);
  lineas.push(`Fecha: ${datos.fecha}`);
  if (datos.horaInicio) lineas.push(`Hora de inicio: ${datos.horaInicio}`);
  if (datos.horaFin) lineas.push(`Hora de cierre: ${datos.horaFin}`);
  if (datos.lugar) lineas.push(`Lugar: ${datos.lugar}`);
  if (datos.resumen) lineas.push(`Resumen previo: ${datos.resumen}`);

  lineas.push('');
  lineas.push('Personas asistentes:');
  const presentes = datos.asistentes.filter((persona) => persona.presente);
  if (presentes.length === 0) {
    lineas.push('- No se registró la lista de asistencia.');
  } else {
    presentes.forEach((persona) =>
      lineas.push(`- ${persona.nombre}${persona.cargo ? ` (${persona.cargo})` : ''}${persona.tipo === 'invitado' ? ' — invitada' : ''}`),
    );
  }

  lineas.push('');
  if (datos.puntos.length > 0) {
    lineas.push('Orden del día y desarrollo:');
    datos.puntos.forEach((punto) => {
      lineas.push(`${punto.orden}. ${punto.titulo}`);
      if (punto.descripcion) lineas.push(`   Desarrollo: ${punto.descripcion}`);
      if (punto.ponente) lineas.push(`   Presenta: ${punto.ponente}`);
    });
  } else {
    lineas.push('Orden del día: la sesión no tiene agenda previa cargada.');
  }

  lineas.push('');
  if (datos.acuerdos.length > 0) {
    lineas.push('Acuerdos registrados:');
    datos.acuerdos.forEach((acuerdo) => {
      const totalVotos = acuerdo.votosAFavor + acuerdo.votosEnContra + acuerdo.abstenciones;
      const conVotacion = acuerdo.estadoDecision !== 'pendiente' || totalVotos > 0;
      const detalle = conVotacion
        ? `A favor: ${acuerdo.votosAFavor}, en contra: ${acuerdo.votosEnContra}, abstenciones: ${acuerdo.abstenciones}.`
        : 'Sin votación: acuerdo de ejecución directa, no se sometió a votación.';
      lineas.push(`- ${acuerdo.texto} (${acuerdo.estadoDecision}). ${detalle}`);
    });
  } else {
    lineas.push('Acuerdos registrados: ninguno cargado en el módulo de acuerdos.');
  }

  if (datos.minuta) {
    lineas.push('');
    lineas.push('Texto base redactado hasta ahora (usalo como base, sin copiarlo literalmente):');
    lineas.push(datos.minuta);
  }

  return lineas.join('\n');
}

function limpiarTexto(valor: unknown): string {
  return typeof valor === 'string' ? valor.replace(/\s+/g, ' ').trim() : '';
}

/** Conserva los saltos de línea: limpia espacios dentro de cada párrafo y deja una línea en blanco entre párrafos. */
function limpiarParrafos(valor: unknown): string {
  if (typeof valor !== 'string') return '';
  return valor
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((linea) => linea.replace(/[ \t\u00a0]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function construirActa(crudo: Record<string, unknown>, datos: ReturnType<typeof normalizarDatos>) {
  const ordenDiaCrudo = Array.isArray(crudo.ordenDia) ? crudo.ordenDia : [];
  const ordenDia = ordenDiaCrudo
    .map((item) => {
      const fila = (item ?? {}) as Record<string, unknown>;
      return {
        titulo: limpiarTexto(fila.titulo),
        desarrollo: recortarParrafo(limpiarParrafos(fila.desarrollo), LIMITE_DESARROLLO),
        acuerdo: recortarParrafo(limpiarParrafos(fila.acuerdo), LIMITE_ACUERDO),
      };
    })
    .filter((item) => item.titulo !== '' || item.desarrollo !== '' || item.acuerdo !== '');

  const firmasCrudo = Array.isArray(crudo.firmas) ? crudo.firmas : [];
  let firmas = firmasCrudo
    .map((item) => {
      const fila = (item ?? {}) as Record<string, unknown>;
      return { cargo: limpiarTexto(fila.cargo), nombre: limpiarTexto(fila.nombre) };
    })
    .filter((item) => item.nombre !== '' || item.cargo !== '');

  if (firmas.length === 0) {
    const presidente = datos.asistentes.find((persona) => /president/i.test(persona.cargo));
    const secretaria = datos.asistentes.find((persona) => /secretar/i.test(persona.cargo));
    const presentes = datos.asistentes.filter((persona) => persona.presente);
    firmas = [
      { cargo: 'Presidente', nombre: presidente?.nombre ?? presentes[0]?.nombre ?? '' },
      { cargo: 'Secretaria', nombre: secretaria?.nombre ?? presentes[1]?.nombre ?? '' },
    ].filter((firma) => firma.nombre !== '');
  }

  const resumenPuntos = datos.puntos.map((punto) => ({
    titulo: punto.titulo,
    desarrollo: punto.descripcion,
    acuerdo: '',
  }));

  const respaldo =
    resumenPuntos.length > 0
      ? resumenPuntos
      : [{ titulo: datos.titulo || 'Desarrollo de la sesión', desarrollo: datos.resumen, acuerdo: '' }];

  return {
    numero: limpiarTexto(crudo.numero) || datos.numeroActa,
    tipoReunion: limpiarTexto(crudo.tipoReunion).toUpperCase() || (datos.tipo === 'asamblea' ? 'ASAMBLEA GENERAL' : datos.tipo === 'comite' ? 'SESIÓN DE COMITÉ' : 'REUNIÓN ORDINARIA'),
    encabezado: limpiarTexto(crudo.encabezado),
    asistentes: datos.asistentes,
    ordenDia: ordenDia.length > 0 ? ordenDia : respaldo,
    cierre: recortarParrafo(limpiarParrafos(crudo.cierre), LIMITE_CIERRE),
    firmas: firmas.length > 0 ? firmas : [{ cargo: 'Presidente', nombre: '' }, { cargo: 'Secretaria', nombre: '' }],
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Método no permitido.' }, 405);

  const urlSupabase = Deno.env.get('SUPABASE_URL') ?? '';
  const claveAnonima = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const autorizacion = req.headers.get('Authorization') ?? '';
  const token = autorizacion.toLowerCase().startsWith('bearer ') ? autorizacion.slice(7) : '';

  if (urlSupabase && claveAnonima && token) {
    try {
      const cliente = createClient(urlSupabase, claveAnonima, {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data: esInterno, error: errorRol } = await cliente.rpc('fn_es_interno');
      if (!errorRol && esInterno === false) {
        return json({ error: 'Solo el equipo interno puede usar el asistente de actas.' }, 403);
      }
    } catch (error) {
      console.error('No se pudo verificar el rol', error);
    }
  }

  const clave = Deno.env.get('OPENAI_API_KEY');
  if (!clave) {
    return json(
      { error: 'Falta la clave de OpenAI en el backend. Agregá el secreto OPENAI_API_KEY en Supabase para activar el asistente.' },
      500,
    );
  }

  let cuerpo: { modo?: string; datos?: Datos } | null = null;
  try {
    cuerpo = await req.json();
  } catch {
    return json({ error: 'No pudimos leer la solicitud.' }, 400);
  }

  const modo = cuerpo?.modo === 'minuta' ? 'minuta' : 'acta';
  const datos = normalizarDatos(cuerpo?.datos ?? {});

  if (!datos.titulo && !datos.fecha) {
    return json({ error: 'Faltan los datos básicos de la sesión para redactar el documento.' }, 400);
  }

  try {
    if (modo === 'minuta') {
      const sistema = `Sos el secretario de actas de la Asociación Solidarista de ASEOLO, en Costa Rica. Redactás minutas en prosa continua pero SIEMPRE dividida en párrafos: cada párrafo trata un solo asunto y se separa del siguiente con una línea en blanco. Nunca devolvés un bloque único de texto, ni listas, ni numeración, ni markdown. ${REGLAS_ESTILO} La sesión puede no tener agenda ni acuerdos cargados: en ese caso redactás con el título, el resumen y la asistencia, sin inventar decisiones. Devolvés únicamente un JSON con la forma {"contenido": "texto completo de la minuta"}.`;
      const usuario = `Redactá la minuta de la sesión con los datos de abajo. Debe ser prosa ordenada de entre cuatro y siete párrafos, cada uno de tres a seis oraciones, separados entre sí por una línea en blanco:
1) Apertura: hora de inicio, tipo de sesión y quién preside.
2) Asistencia y quórum, mencionando a las personas de forma natural dentro del texto.
3) Un párrafo por cada punto del orden del día, explicando lo discutido y lo presentado.
4) Un párrafo con los acuerdos adoptados y su votación cuando exista.
5) Cierre con la hora de finalización y la firma de quien da constancia.

Reglas:
1. Si hay agenda cargada, desarrollá cada punto en el orden recibido y en su propio párrafo.
2. Si NO hay agenda cargada, ordená la minuta con los temas que aparezcan en el resumen previo o en el texto base. Si no hay información suficiente, dejá constancia de la apertura, la asistencia, el objeto de la sesión y el cierre, sin inventar temas, acuerdos, montos ni decisiones.
3. Mencioná a las personas de forma natural dentro del texto, sin listas de nombres.
4. Separá los párrafos con una línea en blanco: está prohibido devolver todo el texto en un solo bloque.

DATOS DE LA SESIÓN:
${textoMinuta(datos)}`;

      const resultado = await llamarOpenAI(clave, sistema, usuario);
      const contenido = limpiarParrafos((resultado as Record<string, unknown>).contenido);
      if (!contenido) return json({ error: 'La IA no devolvió la minuta.' }, 502);
      return json({ ok: true, modo, contenido });
    }

    const sistema = `Sos el secretario de actas de la Asociación Solidarista de ASEOLO, en Costa Rica. Redactás actas formales siguiendo exactamente el formato institucional. ${REGLAS_ESTILO} La sesión puede no tener agenda ni acuerdos cargados: en ese caso reconstruís el orden del día y los acuerdos a partir de la minuta redactada, sin inventar datos que no aparezcan.

El acta es breve y sobria: cada punto se resuelve en un párrafo de desarrollo de dos a cuatro oraciones y, si hubo decisión, un párrafo de acuerdo de una a tres oraciones. No repetís en el acuerdo lo que ya dice el desarrollo, no resumís la asistencia dentro del texto y no agregás frases de relleno. La lista de asistencia no forma parte del JSON: el sistema la agrega automáticamente con las personas marcadas como presentes.

FORMATO DE REFERENCIA (respetá el orden y el tono, no el contenido):
${REFERENCIA}

Devolvés únicamente un JSON con esta forma:
{"numero": "", "tipoReunion": "", "encabezado": "", "ordenDia": [{"titulo": "", "desarrollo": "", "acuerdo": ""}], "cierre": "", "firmas": [{"cargo": "", "nombre": ""}]}`;

    const usuario = `Generá el acta de la sesión. Reglas:
1. "numero" debe ser exactamente "${datos.numeroActa}" cuando venga indicado.
2. "tipoReunion" en mayúsculas: REUNIÓN ORDINARIA, REUNIÓN EXTRAORDINARIA, ASAMBLEA GENERAL o SESIÓN DE COMITÉ, según el tipo de sesión.
3. "encabezado" es un solo párrafo que empieza con "En la ciudad de ${datos.ciudad}, a las ..." e indica el día, el mes y el año en letras, el tipo de sesión y la convocatoria conforme a los estatutos. Usá la hora de inicio real de la sesión.
4. "ordenDia": si hay puntos cargados, un elemento por cada punto, en el mismo orden y con el mismo título. Si NO hay puntos cargados, reconstruí el orden del día a partir de los temas tratados en la minuta, con un título breve por tema. Si tampoco hay minuta, usá un único punto general titulado como la sesión.
5. "desarrollo": extensión máxima ${LIMITE_DESARROLLO} caracteres, entre dos y cuatro oraciones. Explicá solo qué se presentó y qué se discutió, con los datos indispensables (montos, plazos, responsables). Nada de introducciones, repeticiones ni valoraciones.
6. "acuerdo": extensión máxima ${LIMITE_ACUERDO} caracteres, entre una y tres oraciones. Empieza con "Acuerdo: " y describe la decisión, la votación (por ejemplo "con ocho de nueve votos") y quién da seguimiento. No repitas lo que ya dice el desarrollo. Si no hay acuerdos registrados en el módulo, extraé de la minuta las decisiones adoptadas y redactalas como acuerdo. Si no hubo decisiones, dejá "acuerdo" vacío. Nunca inventes acuerdos, votaciones ni montos que no estén en la información recibida. Cuando un acuerdo figure expresamente como "sin votación", redactalo como decisión adoptada por la Junta sin indicar conteos de votos.
7. "cierre": un solo párrafo breve (máximo ${LIMITE_CIERRE} caracteres) que empieza con "Sin más asuntos que tratar, se da por finalizada la sesión al ser las ..." usando la hora de finalización real.
8. "firmas" solo incluye Presidente y Secretaria, con el nombre que aparezca en la lista de asistentes.
9. El acta debe respetar los acuerdos de la minuta, no agregar información nueva y no exceder en total unas 700 palabras.
10. No escribas la lista de asistencia dentro del JSON ni la menciones como lista en el encabezado: se agrega sola con la asistencia real.

DATOS DE LA SESIÓN:
${textoMinuta(datos)}`;

    const resultado = await llamarOpenAI(clave, sistema, usuario);
    const crudo = (resultado ?? {}) as Record<string, unknown>;
    const sinContenido = !limpiarTexto(crudo.encabezado) && !limpiarTexto(crudo.cierre) && !Array.isArray(crudo.ordenDia);
    if (sinContenido) {
      return json({ error: 'La IA no devolvió el acta completa. Intentá de nuevo.' }, 502);
    }
    const acta = construirActa(crudo, datos);
    return json({ ok: true, modo, acta });
  } catch (error) {
    const mensaje = error instanceof Error ? error.message : 'No pudimos generar el documento.';
    console.error('generar documento', error);
    return json({ error: mensaje }, 500);
  }
});
