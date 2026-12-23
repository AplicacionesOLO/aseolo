import { jsPDF } from 'jspdf';
import type { ActaAsistente, ActaEstructura, ActaFirma } from '@/services/adminActasService';

interface ActaDescargable extends ActaEstructura {
  asistentes: ActaAsistente[];
}

const ANCHO = 210;
const ALTO = 297;
const MARGEN = 22;
const ANCHO_UTIL = ANCHO - MARGEN * 2;
const TAM_TITULO = 13;
const TAM_SUBTITULO = 12;
const TAM_CUERPO = 10.5;
const INTERLINEADO = 1.55;
const MM_POR_PUNTO = 0.3528;

function altoLinea(tamano: number): number {
  return tamano * MM_POR_PUNTO * INTERLINEADO;
}

export function nombreArchivoActaPdf(numero: string): string {
  const limpio = (numero || 'sin-numero').replace(/[^0-9A-Za-z-]/g, '-').replace(/-+/g, '-');
  return `Acta-${limpio}-ASEOLO.pdf`;
}

/** Arma el acta en PDF y la descarga en el navegador. */
export async function descargarActaPdf(acta: ActaDescargable): Promise<void> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  let y = MARGEN;

  const espacio = (alto: number) => {
    if (y + alto > ALTO - MARGEN) {
      doc.addPage();
      y = MARGEN;
    }
  };

  const centrado = (texto: string, tamano: number, negrita: boolean) => {
    doc.setFont('helvetica', negrita ? 'bold' : 'normal');
    doc.setFontSize(tamano);
    const alto = altoLinea(tamano);
    espacio(alto);
    doc.text(texto, ANCHO / 2, y, { align: 'center' });
    y += alto;
  };

  const titulo = (texto: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(TAM_CUERPO);
    const alto = altoLinea(TAM_CUERPO);
    y += alto * 0.45;
    espacio(alto);
    doc.text(texto.toUpperCase(), MARGEN, y);
    y += alto * 0.7;
  };

  /** Párrafo justificado; puede llevar una etiqueta en negrita al inicio (por ejemplo "Acuerdo:"). */
  const parrafo = (texto: string, etiqueta?: string) => {
    const alto = altoLinea(TAM_CUERPO);
    doc.setFontSize(TAM_CUERPO);

    let anchoEtiqueta = 0;
    if (etiqueta) {
      doc.setFont('helvetica', 'bold');
      anchoEtiqueta = doc.getTextWidth(etiqueta);
    }

    doc.setFont('helvetica', 'normal');
    const lineas: string[] = [];
    let actual = '';

    texto
      .split(/\s+/)
      .filter(Boolean)
      .forEach((palabra) => {
        const disponible = lineas.length === 0 ? ANCHO_UTIL - anchoEtiqueta : ANCHO_UTIL;
        const prueba = actual ? `${actual} ${palabra}` : palabra;
        if (actual && doc.getTextWidth(prueba) > disponible) {
          lineas.push(actual);
          actual = palabra;
        } else {
          actual = prueba;
        }
      });
    if (actual) lineas.push(actual);

    lineas.forEach((linea, indice) => {
      espacio(alto);
      const primera = indice === 0 && Boolean(etiqueta);
      const x = primera ? MARGEN + anchoEtiqueta : MARGEN;
      const anchoLinea = primera ? ANCHO_UTIL - anchoEtiqueta : ANCHO_UTIL;

      if (primera && etiqueta) {
        doc.setFont('helvetica', 'bold');
        doc.text(etiqueta, MARGEN, y);
        doc.setFont('helvetica', 'normal');
      }

      const esUltima = indice === lineas.length - 1;
      if (esUltima) {
        doc.text(linea, x, y);
      } else {
        doc.text(linea, x, y, { align: 'justify', maxWidth: anchoLinea });
      }
      y += alto;
    });

    y += alto * 0.35;
  };

  const nombreSuelto = (texto: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(TAM_CUERPO);
    const alto = altoLinea(TAM_CUERPO) * 0.9;
    espacio(alto);
    doc.text(texto, MARGEN, y);
    y += alto;
  };

  const firmasEnColumnas = (firmas: ActaFirma[]) => {
    const columnas = firmas.slice(0, 4);
    if (columnas.length === 0) return;

    const alto = altoLinea(TAM_CUERPO);
    espacio(alto * 5);
    const inicio = y;
    const anchoColumna = ANCHO_UTIL / columnas.length;

    columnas.forEach((firma, indice) => {
      const centro = MARGEN + anchoColumna * (indice + 0.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(TAM_CUERPO);
      doc.text('______________________________', centro, inicio, { align: 'center' });

      doc.setFont('helvetica', 'bold');
      doc.text(firma.cargo || 'Firma', centro, inicio + alto, { align: 'center' });

      doc.setFont('helvetica', 'normal');
      const nombre = doc.splitTextToSize(firma.nombre || '—', anchoColumna - 4) as string[];
      nombre.slice(0, 2).forEach((linea, posicion) => {
        doc.text(linea, centro, inicio + alto * (1.9 + posicion), { align: 'center' });
      });
    });

    y = inicio + alto * 4;
  };

  centrado(`Acta No. ${acta.numero || '—'}`, TAM_TITULO, true);
  centrado(acta.tipoReunion || 'REUNIÓN ORDINARIA', TAM_SUBTITULO, true);
  centrado('Asociación Solidarista de ASEOLO', TAM_SUBTITULO, true);
  y += altoLinea(TAM_CUERPO) * 0.6;

  if (acta.encabezado) parrafo(acta.encabezado);

  const presentes = acta.asistentes.filter((persona) => persona.presente);
  const directivos = presentes.filter((persona) => persona.tipo !== 'invitado');
  const invitados = presentes.filter((persona) => persona.tipo === 'invitado');

  if (directivos.length > 0) {
    titulo('Lista de asistencia');
    directivos.forEach((persona) => nombreSuelto(persona.nombre));
  }

  if (invitados.length > 0) {
    titulo(invitados.length === 1 ? 'Invitada' : 'Invitados');
    invitados.forEach((persona) => nombreSuelto(persona.nombre));
  }

  titulo('Orden del día');
  acta.ordenDia.forEach((punto, indice) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(TAM_CUERPO);
    const alto = altoLinea(TAM_CUERPO);
    y += alto * 0.25;
    const tituloPunto = `${indice + 1}. ${punto.titulo}`;
    const lineas = doc.splitTextToSize(tituloPunto, ANCHO_UTIL) as string[];
    lineas.forEach((linea) => {
      espacio(alto);
      doc.text(linea, MARGEN, y);
      y += alto;
    });
    y += alto * 0.15;

    if (punto.desarrollo) parrafo(punto.desarrollo);
    if (punto.acuerdo) {
      const limpio = punto.acuerdo.replace(/^acuerdo\s*:?\s*/i, '').trim();
      parrafo(limpio, 'Acuerdo: ');
    }
  });

  if (acta.cierre) parrafo(acta.cierre);

  y += altoLinea(TAM_CUERPO) * 0.6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(TAM_CUERPO);
  espacio(altoLinea(TAM_CUERPO) * 2);
  doc.text('En constancia de lo anterior, firman:', MARGEN, y);
  y += altoLinea(TAM_CUERPO) * 1.6;

  firmasEnColumnas(acta.firmas);

  const paginas = doc.getNumberOfPages();
  for (let pagina = 1; pagina <= paginas; pagina += 1) {
    doc.setPage(pagina);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(`${pagina} / ${paginas}`, ANCHO / 2, ALTO - 12, { align: 'center' });
  }

  doc.save(nombreArchivoActaPdf(acta.numero));
}