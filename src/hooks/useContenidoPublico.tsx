import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  beneficios as beneficiosMock,
  cifrasInstitucionales,
  convenios as conveniosMock,
  datosContacto,
  noticias as noticiasMock,
} from '@/mocks/home';
import {
  listarBeneficiosVigentes,
  listarConveniosVigentes,
  listarNoticiasPublicadas,
  obtenerConfiguracionPublica,
  type BeneficioVigente,
  type ConvenioVigente,
  type NoticiaPublicada,
} from '@/services/contenidoService';

export interface ContactoSitio {
  nombreOficial: string;
  siglas: string;
  telefono: string;
  telefonoEnlace: string;
  whatsapp: string;
  whatsappEnlace: string;
  correo: string;
  direccion: string;
  horario: string;
  provincia: string;
  canton: string;
  ubicacionCorta: string;
}

export interface TextosHome {
  lema: string;
  propuesta: string;
  asociados: number;
  anios: number;
  convenios: number;
}

export interface BeneficioVista extends BeneficioVigente {
  descripcion: string;
  requisitos: string;
}

export interface ConvenioVista extends ConvenioVigente {
  descripcion: string;
  condiciones: string;
  vigenciaTexto: string;
}

export interface NoticiaVista {
  id: string;
  titulo: string;
  categoria: string;
  fechaTexto: string;
  extracto: string;
  contenido: string;
  imagen: string;
}

interface ValorContenidoPublico {
  contacto: ContactoSitio;
  textos: TextosHome;
  beneficios: BeneficioVista[];
  convenios: ConvenioVista[];
  noticias: NoticiaVista[];
  cargando: boolean;
  recargar: () => void;
}

const IMAGEN_RESPALDO =
  'https://readdy.ai/api/search-image?query=Notebook%20with%20pen%20and%20coffee%20on%20a%20warm%20wooden%20desk%2C%20soft%20natural%20window%20light%2C%20clean%20editorial%20still%20life%20in%20calm%20cream%20and%20green%20tones&width=900&height=600&seq=aseolo-noticia-respaldo-01&orientation=landscape';

const contactoRespaldo: ContactoSitio = {
  nombreOficial: datosContacto.nombreOficial,
  siglas: 'ASEOLO',
  telefono: datosContacto.telefono,
  telefonoEnlace: datosContacto.telefonoEnlace,
  whatsapp: datosContacto.whatsapp,
  whatsappEnlace: datosContacto.telefonoEnlace,
  correo: datosContacto.correo,
  direccion: datosContacto.direccion,
  horario: datosContacto.horario,
  provincia: 'Alajuela',
  canton: 'El Coyol',
  ubicacionCorta: 'El Coyol, Alajuela',
};

const textosRespaldo: TextosHome = {
  lema: 'Solidaridad que construye patrimonio',
  propuesta: 'Ahorro, crédito y bienestar para las personas asociadas y su familia.',
  asociados: cifrasInstitucionales[0]?.numero ?? 181,
  anios: cifrasInstitucionales[1]?.numero ?? 10,
  convenios: cifrasInstitucionales[2]?.numero ?? 42,
};

const beneficiosRespaldo: BeneficioVista[] = beneficiosMock.map((item) => ({
  id: item.id,
  titulo: item.titulo,
  resumen: item.resumen,
  descripcion: item.detalle,
  requisitos: item.requisitos,
  icono: item.icono,
  imagenUrl: null,
  categoria: item.categoria,
  destacado: item.destacado,
  vigenciaHasta: null,
}));

const conveniosRespaldo: ConvenioVista[] = conveniosMock.map((item) => ({
  id: item.id,
  comercio: item.comercio,
  descripcion: item.detalle,
  descuento: item.descuento,
  condiciones: item.condiciones,
  categoria: item.categoria,
  contactoNombre: null,
  contactoTelefono: null,
  vigenciaHasta: null,
  vigenciaTexto: item.vigencia.replace('Vence el ', 'Hasta el '),
  logoUrl: null,
}));

const noticiasRespaldo: NoticiaVista[] = noticiasMock.map((item) => ({
  id: item.id,
  titulo: item.titulo,
  categoria: item.categoria,
  fechaTexto: item.fecha,
  extracto: item.extracto,
  contenido: item.contenido,
  imagen: item.imagen,
}));

function aTexto(valor: unknown, porDefecto = ''): string {
  return valor === null || valor === undefined || valor === '' ? porDefecto : String(valor);
}

function aNumeroSeguro(valor: unknown, porDefecto: number): number {
  const numero = Number(valor);
  return Number.isFinite(numero) && numero > 0 ? numero : porDefecto;
}

function soloDigitos(valor: string): string {
  return valor.replace(/[^\d+]/g, '');
}

function fechaLarga(fecha: string | null): string {
  if (!fecha) return 'Sin fecha';
  const objeto = new Date(fecha.length <= 10 ? `${fecha}T12:00:00` : fecha);
  if (Number.isNaN(objeto.getTime())) return 'Sin fecha';
  return new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'long', year: 'numeric' }).format(objeto);
}

function construirContacto(valor: Record<string, unknown> | undefined): ContactoSitio {
  if (!valor) return contactoRespaldo;
  const telefono = aTexto(valor.telefono, contactoRespaldo.telefono);
  const whatsapp = aTexto(valor.whatsapp, telefono);
  const canton = aTexto(valor.canton, contactoRespaldo.canton);
  const provincia = aTexto(valor.provincia, contactoRespaldo.provincia);
  return {
    nombreOficial: aTexto(valor.nombre_oficial, contactoRespaldo.nombreOficial),
    siglas: aTexto(valor.siglas, contactoRespaldo.siglas),
    telefono,
    telefonoEnlace: soloDigitos(telefono) || contactoRespaldo.telefonoEnlace,
    whatsapp,
    whatsappEnlace: soloDigitos(whatsapp) || contactoRespaldo.whatsappEnlace,
    correo: aTexto(valor.correo, contactoRespaldo.correo),
    direccion: aTexto(valor.direccion, contactoRespaldo.direccion),
    horario: aTexto(valor.horario, contactoRespaldo.horario),
    provincia,
    canton,
    ubicacionCorta: [canton, provincia].filter(Boolean).join(', ') || contactoRespaldo.ubicacionCorta,
  };
}

function construirTextos(valor: Record<string, unknown> | undefined): TextosHome {
  if (!valor) return textosRespaldo;
  return {
    lema: aTexto(valor.lema, textosRespaldo.lema),
    propuesta: aTexto(valor.propuesta, textosRespaldo.propuesta),
    asociados: aNumeroSeguro(valor.asociados, textosRespaldo.asociados),
    anios: aNumeroSeguro(valor.anios, textosRespaldo.anios),
    convenios: aNumeroSeguro(valor.convenios, textosRespaldo.convenios),
  };
}

function construirBeneficios(filas: BeneficioVigente[]): BeneficioVista[] {
  return filas.map((fila) => ({
    ...fila,
    descripcion: fila.descripcion ?? fila.resumen,
    requisitos: fila.requisitos ?? 'Consultá los requisitos con la oficina de ASEOLO.',
  }));
}

function construirConvenios(filas: ConvenioVigente[]): ConvenioVista[] {
  return filas.map((fila) => ({
    ...fila,
    descripcion: fila.descripcion ?? '',
    condiciones: fila.condiciones ?? 'Consultá las condiciones en la oficina de ASEOLO.',
    vigenciaTexto: fila.vigenciaHasta ? `Hasta el ${fechaLarga(fila.vigenciaHasta)}` : 'Vigencia abierta',
  }));
}

function construirNoticias(filas: NoticiaPublicada[]): NoticiaVista[] {
  return [...filas]
    .sort((a, b) => Number(b.destacada) - Number(a.destacada))
    .map((fila) => ({
      id: fila.id,
      titulo: fila.titulo,
      categoria: fila.categoria,
      fechaTexto: fechaLarga(fila.fecha),
      extracto: fila.extracto,
      contenido: fila.contenido,
      imagen: fila.imagen || IMAGEN_RESPALDO,
    }));
}

const ContenidoPublicoContext = createContext<ValorContenidoPublico | undefined>(undefined);

export function ContenidoPublicoProvider({ children }: { children: ReactNode }) {
  const [contacto, setContacto] = useState<ContactoSitio>(contactoRespaldo);
  const [textos, setTextos] = useState<TextosHome>(textosRespaldo);
  const [beneficios, setBeneficios] = useState<BeneficioVista[]>(beneficiosRespaldo);
  const [convenios, setConvenios] = useState<ConvenioVista[]>(conveniosRespaldo);
  const [noticias, setNoticias] = useState<NoticiaVista[]>(noticiasRespaldo);
  const [cargando, setCargando] = useState(true);
  const [refresco, setRefresco] = useState(0);

  useEffect(() => {
    let vigente = true;

    (async () => {
      setCargando(true);
      try {
        const [configuracion, beneficiosDb, conveniosDb, noticiasDb] = await Promise.allSettled([
          obtenerConfiguracionPublica(),
          listarBeneficiosVigentes(),
          listarConveniosVigentes(),
          listarNoticiasPublicadas(),
        ]);

        if (!vigente) return;

        if (configuracion.status === 'fulfilled') {
          setContacto(construirContacto(configuracion.value.contacto));
          setTextos(construirTextos(configuracion.value.textos_home));
        }

        if (beneficiosDb.status === 'fulfilled' && beneficiosDb.value.length > 0) {
          setBeneficios(construirBeneficios(beneficiosDb.value));
        }

        if (conveniosDb.status === 'fulfilled' && conveniosDb.value.length > 0) {
          setConvenios(construirConvenios(conveniosDb.value));
        }

        if (noticiasDb.status === 'fulfilled' && noticiasDb.value.length > 0) {
          setNoticias(construirNoticias(noticiasDb.value));
        }
      } finally {
        if (vigente) setCargando(false);
      }
    })();

    return () => {
      vigente = false;
    };
  }, [refresco]);

  const recargar = useCallback(() => setRefresco((valor) => valor + 1), []);

  const valor = useMemo<ValorContenidoPublico>(
    () => ({ contacto, textos, beneficios, convenios, noticias, cargando, recargar }),
    [contacto, textos, beneficios, convenios, noticias, cargando, recargar],
  );

  return <ContenidoPublicoContext.Provider value={valor}>{children}</ContenidoPublicoContext.Provider>;
}

export function useContenidoPublico(): ValorContenidoPublico {
  const contexto = useContext(ContenidoPublicoContext);
  if (!contexto) throw new Error('useContenidoPublico debe usarse dentro de ContenidoPublicoProvider');
  return contexto;
}