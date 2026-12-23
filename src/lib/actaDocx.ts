import { AlignmentType, BorderStyle, Document, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from 'docx';
import type { ActaAsistente, ActaEstructura, ActaFirma } from '@/services/adminActasService';

interface ActaDescargable extends ActaEstructura {
  asistentes: ActaAsistente[];
}

const TAMANO_TITULO = 26;
const TAMANO_SUBTITULO = 24;
const TAMANO_CUERPO = 22;

function titulo(texto: string, opciones?: { tamano?: number; salto?: number }) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: opciones?.salto ?? 100 },
    children: [
      new TextRun({
        text: texto.toUpperCase(),
        bold: true,
        size: opciones?.tamano ?? TAMANO_TITULO,
        font: 'Arial',
      }),
    ],
  });
}

function seccion(texto: string) {
  return new Paragraph({
    spacing: { before: 220, after: 120 },
    children: [new TextRun({ text: texto.toUpperCase(), bold: true, size: TAMANO_CUERPO, font: 'Arial' })],
  });
}

function parrafo(texto: string) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { after: 160, line: 300 },
    children: [new TextRun({ text: texto, size: TAMANO_CUERPO, font: 'Arial' })],
  });
}

function linea(texto: string) {
  return new Paragraph({
    spacing: { after: 40 },
    children: [new TextRun({ text: texto, size: TAMANO_CUERPO, font: 'Arial' })],
  });
}

function parrafoAcuerdo(texto: string) {
  const limpio = texto.replace(/^acuerdo\s*:?\s*/i, '').trim();
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { after: 160, line: 300 },
    children: [
      new TextRun({ text: 'Acuerdo: ', bold: true, size: TAMANO_CUERPO, font: 'Arial' }),
      new TextRun({ text: limpio, size: TAMANO_CUERPO, font: 'Arial' }),
    ],
  });
}

function bloqueFirmaEnTabla(firmas: ActaFirma[]) {
  const columnas = firmas.slice(0, 4);
  if (columnas.length === 0) return null;

  const sinBordes = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const ancho = Math.floor(100 / columnas.length);

  const celdas = columnas.map(
    (firma) =>
      new TableCell({
        width: { size: ancho, type: WidthType.PERCENTAGE },
        borders: { top: sinBordes, bottom: sinBordes, left: sinBordes, right: sinBordes },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 0 },
            children: [new TextRun({ text: '______________________________', size: TAMANO_CUERPO, font: 'Arial' })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 0 },
            children: [new TextRun({ text: firma.cargo || 'Firma', bold: true, size: TAMANO_CUERPO, font: 'Arial' })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 0 },
            children: [new TextRun({ text: firma.nombre, size: TAMANO_CUERPO, font: 'Arial' })],
          }),
        ],
      }),
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: { top: sinBordes, bottom: sinBordes, left: sinBordes, right: sinBordes, insideHorizontal: sinBordes, insideVertical: sinBordes },
    rows: [new TableRow({ children: celdas })],
  });
}

function construirDocumento(acta: ActaDescargable) {
  const hijos: Array<Paragraph | Table> = [];

  hijos.push(titulo(`Acta No. ${acta.numero || '—'}`, { tamano: TAMANO_TITULO }));
  hijos.push(titulo(acta.tipoReunion || 'REUNIÓN ORDINARIA', { tamano: TAMANO_SUBTITULO }));
  hijos.push(titulo('Asociación Solidarista de ASEOLO', { tamano: TAMANO_SUBTITULO, salto: 240 }));

  if (acta.encabezado) hijos.push(parrafo(acta.encabezado));

  const presentes = acta.asistentes.filter((persona) => persona.presente);
  const directivos = presentes.filter((persona) => persona.tipo !== 'invitado');
  const invitados = presentes.filter((persona) => persona.tipo === 'invitado');

  if (directivos.length > 0) {
    hijos.push(seccion('Lista de asistencia'));
    directivos.forEach((persona) => {
      hijos.push(linea(persona.nombre));
    });
  }

  if (invitados.length > 0) {
    hijos.push(seccion(invitados.length === 1 ? 'Invitada' : 'Invitados'));
    invitados.forEach((persona) => {
      hijos.push(linea(persona.nombre));
    });
  }

  hijos.push(seccion('Orden del día'));
  acta.ordenDia.forEach((punto, indice) => {
    hijos.push(
      new Paragraph({
        spacing: { before: 160, after: 80 },
        children: [
          new TextRun({ text: `${indice + 1}. `, bold: true, size: TAMANO_CUERPO, font: 'Arial' }),
          new TextRun({ text: punto.titulo, bold: true, size: TAMANO_CUERPO, font: 'Arial' }),
        ],
      }),
    );
    if (punto.desarrollo) hijos.push(parrafo(punto.desarrollo));
    if (punto.acuerdo) hijos.push(parrafoAcuerdo(punto.acuerdo));
  });

  if (acta.cierre) hijos.push(parrafo(acta.cierre));

  hijos.push(
    new Paragraph({
      spacing: { before: 260, after: 260 },
      children: [new TextRun({ text: 'En constancia de lo anterior, firman:', size: TAMANO_CUERPO, font: 'Arial' })],
    }),
  );

  const firmasTabla = bloqueFirmaEnTabla(acta.firmas);
  if (firmasTabla) hijos.push(firmasTabla);

  return new Document({
    creator: 'ASEOLO',
    title: `Acta ${acta.numero}`,
    description: 'Acta de sesión de la Asociación Solidarista de ASEOLO',
    styles: {
      default: {
        document: {
          run: { font: 'Arial', size: TAMANO_CUERPO },
        },
      },
    },
    sections: [
      {
        properties: {
          page: { margin: { top: 1134, bottom: 1134, left: 1247, right: 1247 } },
        },
        children: hijos,
      },
    ],
  });
}

export function nombreArchivoActa(numero: string): string {
  const limpio = (numero || 'sin-numero').replace(/[^0-9A-Za-z-]/g, '-').replace(/-+/g, '-');
  return `Acta-${limpio}-ASEOLO.docx`;
}

/** Genera el archivo de Word y lo descarga en el navegador. */
export async function descargarActaDocx(acta: ActaDescargable): Promise<void> {
  const documento = construirDocumento(acta);
  const blob = await Packer.toBlob(documento);
  const enlace = document.createElement('a');
  const url = URL.createObjectURL(blob);

  enlace.href = url;
  enlace.download = nombreArchivoActa(acta.numero);
  enlace.rel = 'noopener';
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);

  window.setTimeout(() => URL.revokeObjectURL(url), 3000);
}