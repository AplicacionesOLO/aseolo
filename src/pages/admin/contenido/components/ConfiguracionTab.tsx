import { useEffect, useState } from 'react';
import { guardarConfiguracion, listarConfiguracion } from '@/services/adminContenidoService';
import {
  AvisoError,
  AvisoExito,
  BotonPrimario,
  Campo,
  Cargando,
  Entrada,
  Tarjeta,
} from '@/pages/admin/components/ui';

type Valores = Record<string, string>;

const contactoVacio: Valores = {
  nombre_oficial: '',
  siglas: '',
  telefono: '',
  whatsapp: '',
  correo: '',
  direccion: '',
  horario: '',
  provincia: '',
  canton: '',
};

const textosVacio: Valores = {
  lema: '',
  propuesta: '',
  asociados: '',
  anios: '',
  convenios: '',
};

function aValores(registro: Record<string, unknown> | undefined, base: Valores): Valores {
  const resultado = { ...base };
  if (!registro) return resultado;
  Object.keys(base).forEach((clave) => {
    const valor = registro[clave];
    if (valor !== null && valor !== undefined) resultado[clave] = String(valor);
  });
  return resultado;
}

export default function ConfiguracionTab() {
  const [contacto, setContacto] = useState<Valores>(contactoVacio);
  const [textos, setTextos] = useState<Valores>(textosVacio);
  const [descripcionContacto, setDescripcionContacto] = useState('');
  const [descripcionTextos, setDescripcionTextos] = useState('');

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const [guardandoContacto, setGuardandoContacto] = useState(false);
  const [guardandoTextos, setGuardandoTextos] = useState(false);

  useEffect(() => {
    let vigente = true;
    (async () => {
      setCargando(true);
      setError('');
      try {
        const filas = await listarConfiguracion();
        if (!vigente) return;
        const filaContacto = filas.find((fila) => fila.clave === 'contacto');
        const filaTextos = filas.find((fila) => fila.clave === 'textos_home');
        setContacto(aValores(filaContacto?.valor, contactoVacio));
        setTextos(aValores(filaTextos?.valor, textosVacio));
        setDescripcionContacto(filaContacto?.descripcion ?? '');
        setDescripcionTextos(filaTextos?.descripcion ?? '');
      } catch (errorCapturado) {
        console.error(errorCapturado);
        if (vigente) setError('No pudimos cargar la configuración del sitio.');
      } finally {
        if (vigente) setCargando(false);
      }
    })();
    return () => {
      vigente = false;
    };
  }, []);

  const guardarContacto = async () => {
    setGuardandoContacto(true);
    setError('');
    setExito('');
    try {
      await guardarConfiguracion('contacto', { ...contacto }, descripcionContacto || undefined);
      setExito('Los datos de contacto se actualizaron. La portada y el pie de página ya reflejan los cambios.');
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos guardar los datos de contacto.');
    } finally {
      setGuardandoContacto(false);
    }
  };

  const guardarTextos = async () => {
    setGuardandoTextos(true);
    setError('');
    setExito('');
    try {
      const valor = {
        ...textos,
        asociados: Number(textos.asociados) || 0,
        anios: Number(textos.anios) || 0,
        convenios: Number(textos.convenios) || 0,
      };
      await guardarConfiguracion('textos_home', valor, descripcionTextos || undefined);
      setExito('Las cifras y textos de la portada se actualizaron.');
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos guardar los textos de portada.');
    } finally {
      setGuardandoTextos(false);
    }
  };

  if (cargando) return <Cargando texto="Cargando configuración del sitio…" />;

  return (
    <div className="space-y-4">
      {error ? <AvisoError mensaje={error} /> : null}
      {exito ? <AvisoExito mensaje={exito} /> : null}

      <Tarjeta>
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
            <i className="ri-contacts-book-line text-lg" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-heading text-lg font-bold text-foreground-950">Datos de contacto</h2>
            <p className="mt-0.5 text-xs leading-relaxed text-foreground-600">
              Se muestran en la sección de contacto, el pie de página y la pantalla de acceso.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Nombre oficial">
            <Entrada value={contacto.nombre_oficial} onChange={(evento) => setContacto({ ...contacto, nombre_oficial: evento.target.value })} />
          </Campo>
          <Campo etiqueta="Siglas">
            <Entrada value={contacto.siglas} onChange={(evento) => setContacto({ ...contacto, siglas: evento.target.value })} />
          </Campo>
          <Campo etiqueta="Teléfono">
            <Entrada value={contacto.telefono} onChange={(evento) => setContacto({ ...contacto, telefono: evento.target.value })} placeholder="+506 8604 5079" />
          </Campo>
          <Campo etiqueta="WhatsApp">
            <Entrada value={contacto.whatsapp} onChange={(evento) => setContacto({ ...contacto, whatsapp: evento.target.value })} />
          </Campo>
          <Campo etiqueta="Correo electrónico">
            <Entrada type="email" value={contacto.correo} onChange={(evento) => setContacto({ ...contacto, correo: evento.target.value })} />
          </Campo>
          <Campo etiqueta="Horario de atención">
            <Entrada value={contacto.horario} onChange={(evento) => setContacto({ ...contacto, horario: evento.target.value })} placeholder="Lunes a viernes de 7:00 a. m. a 4:30 p. m." />
          </Campo>
          <Campo etiqueta="Provincia">
            <Entrada value={contacto.provincia} onChange={(evento) => setContacto({ ...contacto, provincia: evento.target.value })} />
          </Campo>
          <Campo etiqueta="Cantón">
            <Entrada value={contacto.canton} onChange={(evento) => setContacto({ ...contacto, canton: evento.target.value })} />
          </Campo>
          <div className="sm:col-span-2">
            <Campo etiqueta="Dirección completa">
              <Entrada value={contacto.direccion} onChange={(evento) => setContacto({ ...contacto, direccion: evento.target.value })} />
            </Campo>
          </div>
        </div>

        <div className="mt-5 flex justify-end border-t border-foreground-950/10 pt-4">
          <BotonPrimario type="button" onClick={() => void guardarContacto()} disabled={guardandoContacto} icono={guardandoContacto ? 'ri-loader-4-line' : 'ri-save-3-line'}>
            {guardandoContacto ? 'Guardando…' : 'Guardar contacto'}
          </BotonPrimario>
        </div>
      </Tarjeta>

      <Tarjeta>
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-100 text-accent-800">
            <i className="ri-bar-chart-box-line text-lg" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-heading text-lg font-bold text-foreground-950">Textos y cifras de portada</h2>
            <p className="mt-0.5 text-xs leading-relaxed text-foreground-600">
              La franja de números y el lema institucional de la página principal.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Lema">
            <Entrada value={textos.lema} onChange={(evento) => setTextos({ ...textos, lema: evento.target.value })} />
          </Campo>
          <Campo etiqueta="Propuesta de valor">
            <Entrada value={textos.propuesta} onChange={(evento) => setTextos({ ...textos, propuesta: evento.target.value })} />
          </Campo>
          <Campo etiqueta="Personas asociadas">
            <Entrada type="number" min={0} value={textos.asociados} onChange={(evento) => setTextos({ ...textos, asociados: evento.target.value })} />
          </Campo>
          <Campo etiqueta="Años de solidaridad">
            <Entrada type="number" min={0} value={textos.anios} onChange={(evento) => setTextos({ ...textos, anios: evento.target.value })} />
          </Campo>
          <Campo etiqueta="Convenios vigentes">
            <Entrada type="number" min={0} value={textos.convenios} onChange={(evento) => setTextos({ ...textos, convenios: evento.target.value })} />
          </Campo>
        </div>

        <div className="mt-5 flex justify-end border-t border-foreground-950/10 pt-4">
          <BotonPrimario type="button" onClick={() => void guardarTextos()} disabled={guardandoTextos} icono={guardandoTextos ? 'ri-loader-4-line' : 'ri-save-3-line'}>
            {guardandoTextos ? 'Guardando…' : 'Guardar textos'}
          </BotonPrimario>
        </div>
      </Tarjeta>
    </div>
  );
}