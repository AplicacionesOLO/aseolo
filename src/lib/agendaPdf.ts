import { jsPDF } from 'jspdf';
import { formatFechaLarga } from '@/lib/format';
import type { AsistenteFila, PuntoAgenda, SesionFila } from '@/services/adminSesionesService';

interface AgendaDescargable {
  sesion: SesionFila;
  puntos: PuntoAgenda[];
  asistentes?: AsistenteFila[];
}

const ANCHO = 210;
const ALTO = 297;
const MARGEN = 20;
const ANCHO_UTIL = ANCHO - MARGEN * 2;
const TAM_CUERPO = 10;
const INTERLINEADO = 1.5;
const MM_POR_PUNTO = 0.3528;

const NEGRO: [number, number, number] = [21, 23, 26];
const GRIS: [number, number, number] = [98, 102, 108];
const GRIS_CLARO: [number, number, number] = [225, 227, 230];
const BLANCO: [number, number, number] = [252, 252, 251];

const NOMBRE_TIPO: Record<string, string> = {
  junta_directiva: 'Junta directiva',
  asamblea: 'Asamblea general',
  comite: 'Comité',
};

const NOMBRE_ESTADO: Record<string, string> = {
  programada: 'Programada',
  en_curso: 'En curso',
  cerrada: 'Cerrada',
  aprobada: 'Aprobada',
  no_realizada: 'No realizada por falta de quórum',
};

const NOMBRE_DECISION: Record<string, string> = {
  pendiente: 'Pendiente',
  aprobado: 'Aprobado',
  rechazado: 'Rechazado',
};

function altoLinea(tamano: number): number {
  return tamano * MM_POR_PUNTO * INTERLINEADO;
}

function limpiarNombre(texto: string): string {
  return (texto || 'agenda')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^0-9A-Za-z]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function nombreArchivoAgendaPdf(sesion: Pick<SesionFila, 'titulo' | 'fecha'>): string {
  const fecha = (sesion.fecha || '').slice(0, 10);
  const base = [fecha || limpiarNombre(sesion.titulo), 'agenda'].filter(Boolean).join('-');
  return `Agenda-${base}-ASEOLO.pdf`;
}

/** Arma la agenda de la sesión en PDF y la descarga en el navegador. */
export async function descargarAgendaPdf({ sesion, puntos, asistentes = [] }: AgendaDescargable): Promise<void> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  let y = MARGEN;

  const espacio = (alto: number) => {
    if (y + alto > ALTO - MARGEN - 6) {
      doc.addPage();
      y = MARGEN;
    }
  };

  const textoPlano = (texto: string, tamano: number, negrita: boolean, color: [number, number, number]) => {
    doc.setFont('helvetica', negrita ? 'bold' : 'normal');
    doc.setFontSize(tamano);
    doc.setTextColor(color[0], color[1], color[2]);
  };

  /* Encabezado oscuro con el nombre de la asociación y el título de la sesión */
  const altoEncabezado = 34;
  doc.setFillColor(NEGRO[0], NEGRO[1], NEGRO[2]);
  doc.rect(0, 0, ANCHO, altoEncabezado, 'F');

  textoPlano('ASOCIACIÓN SOLIDARISTA DE ASEOLO', 8, true, BLANCO);
  doc.text('ASOCIACIÓN SOLIDARISTA DE ASEOLO', MARGEN, 13);

  textoPlano('AGENDA DE LA SESIÓN', 8, true, [200, 205, 210]);
  doc.text('AGENDA DE LA SESIÓN', MARGEN, 19);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  const lineasTitulo = doc.splitTextToSize(sesion.titulo || 'Sesión sin título', ANCHO_UTIL) as string[];
  doc.setTextColor(BLANCO[0], BLANCO[1], BLANCO[2]);
  lineasTitulo.slice(0, 2).forEach((linea, indice) => {
    doc.text(linea, MARGEN, 27 + indice * 6);
  });

  y = altoEncabezado + 12;

  /* Ficha de datos de la sesión */
  const filas: { etiqueta: string; valor: string }[] = [];
  filas.push({ etiqueta: 'Tipo de sesión', valor: NOMBRE_TIPO[sesion.tipo] ?? 'Sesión' });
  if (sesion.fecha) filas.push({ etiqueta: 'Fecha', valor: formatFechaLarga(sesion.fecha) });
  const horaInicio = (sesion.horaInicio || '').slice(0, 5);
  const horaFin = (sesion.horaFin || '').slice(0, 5);
  if (horaInicio) filas.push({ etiqueta: 'Hora', valor: horaFin ? `${horaInicio} a ${horaFin}` : horaInicio });
  if (sesion.lugar) filas.push({ etiqueta: 'Lugar', valor: sesion.lugar });
  if (sesion.quorumRequerido > 0) filas.push({ etiqueta: 'Quórum requerido', valor: `${sesion.quorumRequerido} personas` });
  if (asistentes.length > 0) {
    const presentes = asistentes.filter((persona) => persona.presente).length;
    filas.push({ etiqueta: 'Convocados', valor: `${asistentes.length} (${presentes} presentes)` });
  }
  filas.push({ etiqueta: 'Estado', valor: NOMBRE_ESTADO[sesion.estado] ?? sesion.estado });

  const altoFila = altoLinea(9.5);
  const anchoEtiqueta = 42;
  const anchoValor = ANCHO_UTIL - anchoEtiqueta - 8;
  const filasConLineas = filas.map((fila) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    return { ...fila, lineas: doc.splitTextToSize(fila.valor, anchoValor) as string[] };
  });
  const altoFicha =
    filasConLineas.reduce((total, fila) => total + Math.max(1, fila.lineas.length) * altoFila, 0) + 8;

  espacio(altoFicha);
  doc.setFillColor(247, 247, 245);
  doc.setDrawColor(GRIS_CLARO[0], GRIS_CLARO[1], GRIS_CLARO[2]);
  doc.roundedRect(MARGEN, y, ANCHO_UTIL, altoFicha, 2.5, 2.5, 'FD');

  let yFila = y + 5.5;
  filasConLineas.forEach((fila) => {
    textoPlano(fila.etiqueta, 8.5, true, GRIS);
    doc.text(fila.etiqueta.toUpperCase(), MARGEN + 5, yFila);
    textoPlano(fila.valor, 9.5, false, NEGRO);
    fila.lineas.forEach((linea, indice) => {
      doc.text(linea, MARGEN + 5 + anchoEtiqueta, yFila + indice * altoFila);
    });
    yFila += Math.max(1, fila.lineas.length) * altoFila;
  });
  y += altoFicha + 12;

  /* Orden del día */
  textoPlano('Orden del día', 12, true, NEGRO);
  espacio(altoLinea(12));
  doc.text('Orden del día', MARGEN, y);
  y += 2.5;
  doc.setDrawColor(NEGRO[0], NEGRO[1], NEGRO[2]);
  doc.setLineWidth(0.6);
  doc.line(MARGEN, y, MARGEN + 26, y);
  doc.setLineWidth(0.2);
  y += 8;

  if (puntos.length === 0) {
    textoPlano('La agenda todavía no tiene puntos cargados.', TAM_CUERPO, false, GRIS);
    doc.text('La agenda todavía no tiene puntos cargados.', MARGEN, y);
    y += altoLinea(TAM_CUERPO);
  }

  const anchoTitulo = ANCHO_UTIL - 16;
  const altoCuerpo = altoLinea(TAM_CUERPO);

  puntos.forEach((punto, indice) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    const lineasTituloPunto = doc.splitTextToSize(punto.titulo || 'Punto sin título', anchoTitulo) as string[];
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(TAM_CUERPO);
    const lineasDescripcion = punto.descripcion
      ? (doc.splitTextToSize(punto.descripcion, ANCHO_UTIL - 13) as string[])
      : [];
    const altoPunto =
      Math.max(1, lineasTituloPunto.length) * altoLinea(11) +
      lineasDescripcion.length * altoCuerpo +
      (punto.ponente ? altoLinea(8.5) : 0) +
      6;

    espacio(altoPunto);

    /* Número del punto */
    doc.setFillColor(NEGRO[0], NEGRO[1], NEGRO[2]);
    doc.roundedRect(MARGEN, y - 4.6, 8, 8, 2, 2, 'F');
    textoPlano('', 9, true, BLANCO);
    doc.setFontSize(9);
    doc.text(String(indice + 1), MARGEN + 4, y + 0.4, { align: 'center' });

    /* Título y estado de la decisión */
    textoPlano(punto.titulo || 'Punto sin título', 11, true, NEGRO);
    lineasTituloPunto.forEach((linea, posicion) => {
      doc.text(linea, MARGEN + 13, y + posicion * altoLinea(11));
    });
    const estadoTexto = (NOMBRE_DECISION[punto.estadoDecision] ?? 'Pendiente').toUpperCase();
    textoPlano(estadoTexto, 7.5, true, GRIS);
    doc.text(estadoTexto, MARGEN + ANCHO_UTIL, y);
    y += Math.max(1, lineasTituloPunto.length) * altoLinea(11);

    /* Descripción */
    if (lineasDescripcion.length > 0) {
      textoPlano('', TAM_CUERPO, false, NEGRO);
      doc.setFontSize(TAM_CUERPO);
      lineasDescripcion.forEach((linea) => {
        espacio(altoCuerpo);
        doc.text(linea, MARGEN + 13, y);
        y += altoCuerpo;
      });
    }

    /* Ponente */
    if (punto.ponente) {
      textoPlano(`Ponente: ${punto.ponente}`, 8.5, false, GRIS);
      espacio(altoLinea(8.5));
      doc.text(`Ponente: ${punto.ponente}`, MARGEN + 13, y);
      y += altoLinea(8.5);
    }

    /* Separador entre puntos */
    y += 3;
    if (indice < puntos.length - 1) {
      doc.setDrawColor(GRIS_CLARO[0], GRIS_CLARO[1], GRIS_CLARO[2]);
      doc.line(MARGEN + 13, y, MARGEN + ANCHO_UTIL, y);
      y += 5;
    }
  });

  /* Pie de página con paginación */
  const paginas = doc.getNumberOfPages();
  const generado = new Date().toLocaleDateString('es-CR', { day: '2-digit', month: 'long', year: 'numeric' });
  for (let pagina = 1; pagina <= paginas; pagina += 1) {
    doc.setPage(pagina);
    doc.setDrawColor(GRIS_CLARO[0], GRIS_CLARO[1], GRIS_CLARO[2]);
    doc.setLineWidth(0.2);
    doc.line(MARGEN, ALTO - 18, ANCHO - MARGEN, ALTO - 18);
    textoPlano('ASEOLO · Agenda de la sesión', 7.5, false, GRIS);
    doc.text('ASEOLO · Agenda de la sesión', MARGEN, ALTO - 13);
    doc.text(`Generado el ${generado}`, ANCHO / 2, ALTO - 13, { align: 'center' });
    doc.text(`${pagina} / ${paginas}`, ANCHO - MARGEN, ALTO - 13, { align: 'right' });
  }

  doc.save(nombreArchivoAgendaPdf(sesion));
}