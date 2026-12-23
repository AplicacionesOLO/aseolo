import { supabase } from '@/lib/supabase';
import type { AcuerdoFila, AsistenteFila, PuntoAgenda, SesionFila } from '@/services/adminSesionesService';

export interface ActaPunto {
  titulo: string;
  desarrollo: string;
  acuerdo: string;
}

export interface ActaFirma {
  cargo: string;
  nombre: string;
}

export interface ActaAsistente {
  nombre: string;
  cargo: string;
  tipo: string;
  presente: boolean;
}

export interface ActaEstructura {
  numero: string;
  tipoReunion: string;
  encabezado: string;
  ordenDia: ActaPunto[];
  cierre: string;
  firmas: ActaFirma[];
}

export interface ActaRegistro extends ActaEstructura {
  id: string;
  sesionId: string;
  asistentes: ActaAsistente[];
  contenido: string;
  generadaPorIa: boolean;
  actualizadaEn: string;
}

export interface ActaResumen {
  numero: string;
  actualizadaEn: string;
}

export interface DatosIa {
  sesion: {
    titulo: string;
    tipo: string;
    fecha: string;
    horaInicio: string;
    horaFin: string;
    lugar: string;
    resumen: string;
  };
  puntos: Array<{ orden: number; titulo: string; descripcion: string; ponente: string; estadoDecision: string }>;
  asistentes: ActaAsistente[];
  acuerdos: Array<{ texto: string; estadoDecision: string; votosAFavor: number; votosEnContra: number; abstenciones: number }>;
  minuta: string;
  numeroActa: string;
  ciudad: string;
}

type Fila = Record<string, unknown>;

const CIUDAD_POR_DEFECTO = 'Alajuela';

function texto(valor: unknown, porDefecto = ''): string {
  return valor === null || valor === undefined ? porDefecto : String(valor);
}

function objetos(valor: unknown): Fila[] {
  if (!Array.isArray(valor)) return [];
  return valor
    .filter((item): item is Record<string, unknown> => item !== null && typeof item === 'object')
    .map((item) => item as Fila);
}

function normalizarPuntos(valor: unknown): ActaPunto[] {
  return objetos(valor)
    .map((item) => ({
      titulo: texto(item.titulo).trim(),
      desarrollo: texto(item.desarrollo).trim(),
      acuerdo: texto(item.acuerdo).trim(),
    }))
    .filter((item) => item.titulo !== '' || item.desarrollo !== '' || item.acuerdo !== '');
}

function normalizarFirmas(valor: unknown): ActaFirma[] {
  return objetos(valor).map((item) => ({
    cargo: texto(item.cargo).trim(),
    nombre: texto(item.nombre).trim(),
  }));
}

function normalizarAsistentes(valor: unknown): ActaAsistente[] {
  return objetos(valor).map((item) => ({
    nombre: texto(item.nombre).trim(),
    cargo: texto(item.cargo).trim(),
    tipo: texto(item.tipo, 'asociado'),
    presente: item.presente !== false,
  }));
}

function normalizarEstructura(valor: unknown, numeroRespaldo = ''): ActaEstructura {
  const fila = valor !== null && typeof valor === 'object' ? (valor as Fila) : {};
  return {
    numero: texto(fila.numero, numeroRespaldo).trim(),
    tipoReunion: texto(fila.tipoReunion, 'REUNIÓN ORDINARIA').trim(),
    encabezado: texto(fila.encabezado).trim(),
    ordenDia: normalizarPuntos(fila.ordenDia),
    cierre: texto(fila.cierre).trim(),
    firmas: normalizarFirmas(fila.firmas),
  };
}

function aRegistro(fila: Fila): ActaRegistro {
  return {
    id: texto(fila.id),
    sesionId: texto(fila.sesion_id),
    numero: texto(fila.numero),
    tipoReunion: texto(fila.tipo_reunion, 'REUNIÓN ORDINARIA'),
    encabezado: texto(fila.encabezado),
    ordenDia: normalizarPuntos(fila.orden_dia),
    cierre: texto(fila.cierre),
    firmas: normalizarFirmas(fila.firmas),
    asistentes: normalizarAsistentes(fila.asistentes),
    contenido: texto(fila.contenido),
    generadaPorIa: fila.generada_por_ia !== false,
    actualizadaEn: texto(fila.updated_at),
  };
}

/** Año de la sesión, usado para numerar el acta. */
export function anioDe(fecha: string): number {
  const anio = Number(fecha.slice(0, 4));
  return Number.isFinite(anio) && anio > 2000 ? anio : new Date().getFullYear();
}

function normalizarCargo(valor: string): string {
  return valor
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function esPresidente(cargo: string): boolean {
  const limpio = normalizarCargo(cargo);
  return limpio.startsWith('presidente') || limpio.startsWith('presidencia');
}

function esSecretaria(cargo: string): boolean {
  const limpio = normalizarCargo(cargo);
  return limpio.startsWith('secretari') && !limpio.startsWith('pro');
}

/** Nombres de presidente y secretaria vigentes en la Junta Directiva activa. */
export async function firmasDeJunta(): Promise<ActaFirma[]> {
  const { data, error } = await supabase
    .from('junta_directiva')
    .select('nombre, cargo, orden')
    .eq('activo', true)
    .order('orden', { ascending: true });

  if (error) throw new Error(error.message);

  const filas = (data ?? []) as Fila[];
  const nombreDe = (buscar: (cargo: string) => boolean) =>
    texto(filas.find((fila) => buscar(texto(fila.cargo)))?.nombre).trim();

  const presidente = nombreDe(esPresidente);
  const secretaria = nombreDe(esSecretaria);

  return [
    { cargo: 'Presidente', nombre: presidente },
    { cargo: 'Secretaria', nombre: secretaria },
  ].filter((firma) => firma.nombre !== '');
}

/**
 * Ajusta las firmas de presidente y secretaria con los nombres vigentes de la Junta.
 * Con preferirJunta se impone el nombre de la Junta; si no, se respeta lo editado a mano
 * y solo se completa cuando falta el nombre.
 */
export function firmasConJunta(
  estructura: ActaEstructura,
  junta: ActaFirma[],
  opciones: { preferirJunta?: boolean } = {},
): ActaEstructura {
  if (junta.length === 0) return estructura;
  const preferirJunta = opciones.preferirJunta !== false;

  const resultado: ActaFirma[] = [];
  const roles: Array<{ cargo: string; esRol: (cargo: string) => boolean }> = [
    { cargo: 'Presidente', esRol: esPresidente },
    { cargo: 'Secretaria', esRol: esSecretaria },
  ];

  roles.forEach((rol) => {
    const deJunta = junta.find((firma) => rol.esRol(firma.cargo));
    const deActa = estructura.firmas.find((firma) => rol.esRol(firma.cargo));
    const enJunta = (deJunta?.nombre || '').trim();
    const enActa = (deActa?.nombre || '').trim();
    const nombre = preferirJunta ? enJunta || enActa : enActa || enJunta;
    if (nombre) resultado.push({ cargo: rol.cargo, nombre });
  });

  estructura.firmas.forEach((firma) => {
    if (esPresidente(firma.cargo) || esSecretaria(firma.cargo)) return;
    if (!firma.cargo.trim() && !firma.nombre.trim()) return;
    resultado.push(firma);
  });

  return resultado.length > 0 ? { ...estructura, firmas: resultado } : estructura;
}

export function listaAsistentesActa(asistentes: AsistenteFila[]): ActaAsistente[] {
  return asistentes.map((persona) => ({
    nombre: persona.nombre,
    cargo: persona.cargo,
    tipo: persona.tipo,
    presente: persona.presente,
  }));
}

export function construirDatosIa(entrada: {
  sesion: SesionFila;
  puntos: PuntoAgenda[];
  asistentes: AsistenteFila[];
  acuerdos: AcuerdoFila[];
  minuta: string;
  numeroActa: string;
  ciudad?: string;
}): DatosIa {
  return {
    sesion: {
      titulo: entrada.sesion.titulo,
      tipo: entrada.sesion.tipo,
      fecha: entrada.sesion.fecha,
      horaInicio: entrada.sesion.horaInicio,
      horaFin: entrada.sesion.horaFin,
      lugar: entrada.sesion.lugar,
      resumen: entrada.sesion.resumen,
    },
    puntos: entrada.puntos.map((punto) => ({
      orden: punto.orden,
      titulo: punto.titulo,
      descripcion: punto.descripcion,
      ponente: punto.ponente,
      estadoDecision: punto.estadoDecision,
    })),
    asistentes: listaAsistentesActa(entrada.asistentes),
    acuerdos: entrada.acuerdos.map((acuerdo) => ({
      texto: acuerdo.texto,
      estadoDecision: acuerdo.estadoDecision,
      votosAFavor: acuerdo.votosAFavor,
      votosEnContra: acuerdo.votosEnContra,
      abstenciones: acuerdo.abstenciones,
    })),
    minuta: entrada.minuta,
    numeroActa: entrada.numeroActa,
    ciudad: entrada.ciudad ?? CIUDAD_POR_DEFECTO,
  };
}

export function textoPlanoActa(estructura: ActaEstructura, asistentes: ActaAsistente[]): string {
  const lineas: string[] = [];
  lineas.push(`ACTA No. ${estructura.numero}`);
  lineas.push(estructura.tipoReunion);
  lineas.push('ASOCIACIÓN SOLIDARISTA DE ASEOLO');
  if (estructura.encabezado) lineas.push(estructura.encabezado);
  lineas.push('LISTA DE ASISTENCIA');
  asistentes
    .filter((persona) => persona.presente)
    .forEach((persona) => lineas.push(persona.nombre));
  lineas.push('ORDEN DEL DÍA');
  estructura.ordenDia.forEach((punto, indice) => {
    lineas.push(`${indice + 1}. ${punto.titulo}`);
    if (punto.desarrollo) lineas.push(punto.desarrollo);
    if (punto.acuerdo) lineas.push(punto.acuerdo.startsWith('Acuerdo') ? punto.acuerdo : `Acuerdo: ${punto.acuerdo}`);
  });
  if (estructura.cierre) lineas.push(estructura.cierre);
  lineas.push('En constancia de lo anterior, firman:');
  estructura.firmas.forEach((firma) => {
    lineas.push('______________________________');
    lineas.push(firma.cargo);
    lineas.push(firma.nombre);
  });
  return lineas.filter((linea) => linea.trim() !== '').join('\n');
}

async function invocarFuncion(cuerpo: Record<string, unknown>): Promise<Fila> {
  const { data, error } = await supabase.functions.invoke('ia-sesiones', { body: cuerpo });

  if (error) {
    let mensaje = 'No pudimos conectar con el asistente de IA.';
    const contexto = (error as unknown as { context?: Response }).context;
    if (contexto && typeof contexto.text === 'function') {
      try {
        const crudo = await contexto.text();
        try {
          const detalle = JSON.parse(crudo) as { error?: string };
          if (detalle?.error) mensaje = detalle.error;
        } catch {
          if (crudo && crudo.length < 300) mensaje = crudo;
        }
      } catch {
        // conservamos el mensaje general
      }
    }
    throw new Error(mensaje);
  }

  let respuesta: unknown = data;
  if (typeof respuesta === 'string') {
    try {
      respuesta = JSON.parse(respuesta);
    } catch {
      respuesta = null;
    }
  }

  if (!respuesta || typeof respuesta !== 'object') {
    throw new Error('El asistente devolvió una respuesta vacía.');
  }

  const objeto = respuesta as Fila;
  if (typeof objeto.error === 'string' && objeto.error) throw new Error(objeto.error);
  return objeto;
}

/**
 * Pide a la IA el acta completa en el formato institucional.
 * Devuelve también la lista de asistencia con la que se redactó, para que el acta
 * siempre muestre a las personas presentes aunque la respuesta de la IA no la traiga.
 */
export async function generarActaConIa(datos: DatosIa): Promise<{ estructura: ActaEstructura; asistentes: ActaAsistente[] }> {
  const respuesta = await invocarFuncion({ modo: 'acta', datos });
  const crudo = respuesta.acta as Fila | undefined;
  const estructura = acortarEstructura(normalizarEstructura(crudo, datos.numeroActa));
  const asistentesIa = normalizarAsistentes(crudo?.asistentes);
  const asistentes = asistentesIa.length > 0 ? asistentesIa : datos.asistentes;
  return { estructura, asistentes };
}

/**
 * Lista de asistencia que se muestra en el acta: la guardada cuando tiene nombres
 * y, si está vacía, la asistencia registrada hoy en la sesión.
 */
export function asistentesDelActa(acta: ActaRegistro | null, respaldo: ActaAsistente[]): ActaAsistente[] {
  const guardados = acta?.asistentes ?? [];
  const conNombre = guardados.filter((persona) => persona.nombre.trim() !== '');
  return conNombre.length > 0 ? guardados : respaldo;
}

const LIMITE_DESARROLLO = 520;
const LIMITE_ACUERDO = 380;
const LIMITE_CIERRE = 320;

/** Corta un párrafo en el final de oración más cercano al límite. */
function recortarParrafo(valor: string, limite: number): string {
  const limpio = valor.replace(/\s+/g, ' ').trim();
  if (limpio.length <= limite) return limpio;
  const corte = limpio.slice(0, limite);
  const ultimoPunto = Math.max(corte.lastIndexOf('. '), corte.lastIndexOf('.'));
  const base = ultimoPunto > limite * 0.45 ? corte.slice(0, ultimoPunto + 1) : corte;
  const sinCortes = base.trim().replace(/[,;:]$/, '');
  return /\.$/.test(sinCortes) ? sinCortes : `${sinCortes}.`;
}

/** Deja el acta dentro de una extensión razonable sin tocar lo que redactó el usuario. */
function acortarEstructura(estructura: ActaEstructura): ActaEstructura {
  return {
    ...estructura,
    ordenDia: estructura.ordenDia.map((punto) => ({
      ...punto,
      desarrollo: recortarParrafo(punto.desarrollo, LIMITE_DESARROLLO),
      acuerdo: recortarParrafo(punto.acuerdo, LIMITE_ACUERDO),
    })),
    cierre: recortarParrafo(estructura.cierre, LIMITE_CIERRE),
  };
}

/**
 * Deja la minuta ordenada en párrafos: respeta los que trae el texto y, si la IA
 * devolvió todo en un solo bloque, agrupa las oraciones en párrafos legibles.
 */
export function formatearParrafosMinuta(valor: string): string {
  const normalizado = valor.replace(/\r\n?/g, '\n');
  const lineas = normalizado.split('\n').map((linea) => linea.replace(/[ \t\u00a0]+/g, ' ').trim());
  const conParrafos = lineas.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  if (conParrafos.includes('\n')) return conParrafos;
  if (!conParrafos) return '';

  const oraciones = conParrafos.match(/[^.!?]+[.!?]+["'»”)]*\s*/g) ?? [conParrafos];
  const parrafos: string[] = [];
  let actual = '';
  oraciones.forEach((oracion, indice) => {
    actual = `${actual}${oracion.trim()} `;
    const cierraBloque = (indice + 1) % 3 === 0;
    if (cierraBloque) {
      parrafos.push(actual.trim());
      actual = '';
    }
  });
  const resto = actual.trim();
  if (resto) parrafos.push(resto);
  return parrafos.filter((parrafo) => parrafo !== '').join('\n\n');
}

/** Pide a la IA un borrador de minuta en prosa dividida en párrafos. */
export async function redactarMinutaConIa(datos: DatosIa): Promise<string> {
  const respuesta = await invocarFuncion({ modo: 'minuta', datos });
  const contenido = formatearParrafosMinuta(texto(respuesta.contenido));
  if (!contenido) throw new Error('La IA no devolvió la minuta.');
  return contenido;
}

/** Propone el número correlativo del acta para el año de la sesión. */
export async function sugerirNumeroActa(fechaSesion: string): Promise<string> {
  const anio = anioDe(fechaSesion);
  const { count, error } = await supabase.from('actas').select('id', { count: 'exact', head: true }).eq('anio', anio);
  if (error) throw new Error(error.message);
  const consecutivo = (count ?? 0) + 1;
  return `${String(consecutivo).padStart(2, '0')}-${anio}`;
}

export async function obtenerActaDeSesion(sesionId: string): Promise<ActaRegistro | null> {
  const { data, error } = await supabase.from('actas').select('*').eq('sesion_id', sesionId).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? aRegistro(data as Fila) : null;
}

export async function listarResumenActas(sesionIds: string[]): Promise<Record<string, ActaResumen>> {
  if (sesionIds.length === 0) return {};
  const { data, error } = await supabase.from('actas').select('sesion_id, numero, updated_at').in('sesion_id', sesionIds);
  if (error) throw new Error(error.message);

  const mapa: Record<string, ActaResumen> = {};
  ((data ?? []) as Fila[]).forEach((fila) => {
    mapa[texto(fila.sesion_id)] = {
      numero: texto(fila.numero),
      actualizadaEn: texto(fila.updated_at),
    };
  });
  return mapa;
}

export async function guardarActa(entrada: {
  sesionId: string;
  estructura: ActaEstructura;
  asistentes: ActaAsistente[];
  perfilId: string | null;
  anio: number;
}): Promise<ActaRegistro> {
  const contenido = textoPlanoActa(entrada.estructura, entrada.asistentes);
  const { data, error } = await supabase
    .from('actas')
    .upsert(
      {
        sesion_id: entrada.sesionId,
        numero: entrada.estructura.numero,
        anio: entrada.anio,
        tipo_reunion: entrada.estructura.tipoReunion,
        encabezado: entrada.estructura.encabezado,
        orden_dia: entrada.estructura.ordenDia,
        cierre: entrada.estructura.cierre,
        firmas: entrada.estructura.firmas,
        asistentes: entrada.asistentes,
        contenido,
        generada_por_ia: true,
        creada_por: entrada.perfilId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'sesion_id' },
    )
    .select('*')
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) throw new Error('No pudimos guardar el acta.');

  return aRegistro(data as Fila);
}