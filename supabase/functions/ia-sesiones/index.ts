import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const MODELO = 'gpt-4o-mini';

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
  datos.asistentes
    .filter((persona) => persona.presente)
    .forEach((persona) => lineas.push(`- ${persona.nombre}${persona.cargo ? ` (${persona.cargo})` : ''}${persona.tipo === 'invitado' ? ' — invitada' : ''}`));

  lineas.push('');
  lineas.push('Orden del día y desarrollo:');
  datos.puntos.forEach((punto) => {
    lineas.push(`${punto.orden}. ${punto.titulo}`);
    if (punto.descripcion) lineas.push(`   Desarrollo: ${punto.descripcion}`);
    if (punto.ponente) lineas.push(`   Presenta: ${punto.ponente}`);
  });

  if (datos.acuerdos.length > 0) {
    lineas.push('');
    lineas.push('Acuerdos registrados:');
    datos.acuerdos.forEach((acuerdo) => {
      const votos = `A favor: ${acuerdo.votosAFavor}, en contra: ${acuerdo.votosEnContra}, abstenciones: ${acuerdo.abstenciones}.`;
      lineas.push(`- ${acuerdo.texto} (${acuerdo.estadoDecision}). ${votos}`);
    });
  }

  if (datos.minuta) {
    lineas.push('');
    lineas.push('Minuta redactada hasta ahora (usala como base para el acta):');
    lineas.push(datos.minuta);
  }

  return lineas.join('\n');
}

function limpiarTexto(valor: unknown): string {
  return typeof valor === 'string' ? valor.replace(/\s+/g, ' ').trim() : '';
}

function construirActa(crudo: Record<string, unknown>, datos: ReturnType<typeof normalizarDatos>) {
  const ordenDiaCrudo = Array.isArray(crudo.ordenDia) ? crudo.ordenDia : [];
  const ordenDia = ordenDiaCrudo
    .map((item) => {
      const fila = (item ?? {}) as Record<string, unknown>;
      return {
        titulo: limpiarTexto(fila.titulo),
        desarrollo: limpiarTexto(fila.desarrollo),
        acuerdo: limpiarTexto(fila.acuerdo),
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

  return {
    numero: limpiarTexto(crudo.numero) || datos.numeroActa,
    tipoReunion: limpiarTexto(crudo.tipoReunion).toUpperCase() || (datos.tipo === 'asamblea' ? 'ASAMBLEA GENERAL' : datos.tipo === 'comite' ? 'SESIÓN DE COMITÉ' : 'REUNIÓN ORDINARIA'),
    encabezado: limpiarTexto(crudo.encabezado),
    ordenDia: ordenDia.length > 0 ? ordenDia : resumenPuntos,
    cierre: limpiarTexto(crudo.cierre),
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

  if (datos.puntos.length === 0 && datos.acuerdos.length === 0 && datos.minuta === '') {
    return json({ error: 'La sesión no tiene agenda, acuerdos ni minuta para trabajar.' }, 400);
  }

  try {
    if (modo === 'minuta') {
      const sistema = `Sos el secretario de actas de la Asociación Solidarista de ASEOLO, en Costa Rica. Redactás minutas en prosa continua, con párrafos bien unidos, sin listas ni numeración, sin markdown. ${REGLAS_ESTILO} Devolvés únicamente un JSON con la forma {"contenido": "texto completo de la minuta"}.`;
      const usuario = `Redactá la minuta de la sesión con los datos de abajo. Debe ser prosa continua de entre tres y siete párrafos: primero la apertura y la hora, luego el desarrollo de cada punto del orden del día explicando lo discutido, después los acuerdos adoptados con su votación cuando exista, y al final el cierre con la hora de finalización. No repitas los nombres de las personas en una lista; mencionálas de forma natural dentro del texto.

DATOS DE LA SESIÓN:
${textoMinuta(datos)}`;

      const resultado = await llamarOpenAI(clave, sistema, usuario);
      const contenido = limpiarTexto((resultado as Record<string, unknown>).contenido);
      if (!contenido) return json({ error: 'La IA no devolvió la minuta.' }, 502);
      return json({ ok: true, modo, contenido });
    }

    const sistema = `Sos el secretario de actas de la Asociación Solidarista de ASEOLO, en Costa Rica. Redactás actas formales siguiendo exactamente el formato institucional. ${REGLAS_ESTILO}

FORMATO DE REFERENCIA (respetá el orden y el tono, no el contenido):
${REFERENCIA}

Devolvés únicamente un JSON con esta forma:
{"numero": "", "tipoReunion": "", "encabezado": "", "ordenDia": [{"titulo": "", "desarrollo": "", "acuerdo": ""}], "cierre": "", "firmas": [{"cargo": "", "nombre": ""}]}`;

    const usuario = `Generá el acta de la sesión. Reglas:
1. "numero" debe ser exactamente "${datos.numeroActa}" cuando venga indicado.
2. "tipoReunion" en mayúsculas: REUNIÓN ORDINARIA, REUNIÓN EXTRAORDINARIA, ASAMBLEA GENERAL o SESIÓN DE COMITÉ, según el tipo de sesión.
3. "encabezado" es un solo párrafo que empieza con "En la ciudad de ${datos.ciudad}, a las ..." e indica el día, el mes y el año en letras, el tipo de sesión y la convocatoria conforme a los estatutos. Usá la hora de inicio real de la sesión.
4. "ordenDia" debe traer un elemento por cada punto del orden del día, en el mismo orden y con el mismo título. "desarrollo" explica en tercera persona lo discutido y presentado. "acuerdo" empieza con "Acuerdo: " y describe la decisión, la votación (por ejemplo "con ocho de nueve votos") y quién da seguimiento. Si un punto no tuvo acuerdo, dejá "acuerdo" vacío.
5. "cierre" es un párrafo que empieza con "Sin más asuntos que tratar, se da por finalizada la sesión al ser las ..." usando la hora de finalización real.
6. "firmas" solo incluye Presidente y Secretaria, con el nombre que aparezca en la lista de asistentes.
7. Basate en la minuta redactada: el acta debe respetar sus acuerdos y no agregar información nueva.

DATOS DE LA SESIÓN:
${textoMinuta(datos)}`;

    const resultado = await llamarOpenAI(clave, sistema, usuario);
    const acta = construirActa(resultado as Record<string, unknown>, datos);
    if (!acta.encabezado && acta.ordenDia.length === 0) {
      return json({ error: 'La IA no devolvió el acta completa. Intentá de nuevo.' }, 502);
    }
    return json({ ok: true, modo, acta });
  } catch (error) {
    const mensaje = error instanceof Error ? error.message : 'No pudimos generar el documento.';
    console.error('generar documento', error);
    return json({ error: mensaje }, 500);
  }
});
