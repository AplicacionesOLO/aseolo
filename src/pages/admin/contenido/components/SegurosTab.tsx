import { useEffect, useState } from 'react';
import Modal from '@/components/base/Modal';
import {
  actualizarPlanSeguro,
  crearPlanSeguro,
  eliminarPlanSeguro,
  guardarCoberturas,
  guardarTextosSeguros,
  listarPlanesSegurosAdmin,
  obtenerTextosSegurosAdmin,
  type EntradaCobertura,
  type EntradaPlanSeguro,
  type PlanSeguroAdmin,
} from '@/services/adminSegurosService';
import type { TextosSeguros } from '@/services/segurosService';
import { textosSegurosRespaldo } from '@/mocks/seguros';
import {
  AreaTexto,
  AvisoError,
  AvisoExito,
  BotonPrimario,
  BotonSecundario,
  Campo,
  Cargando,
  Confirmacion,
  Entrada,
  EstadoVacio,
} from '@/pages/admin/components/ui';

interface CoberturaFormulario {
  clave: string;
  id?: string;
  etiqueta: string;
  detalle: string;
}

interface PlanFormulario {
  nombre: string;
  resumen: string;
  icono: string;
  nota: string;
  orden: number;
  activo: boolean;
  coberturas: CoberturaFormulario[];
}

const planVacio: PlanFormulario = {
  nombre: '',
  resumen: '',
  icono: 'ri-shield-check-line',
  nota: '',
  orden: 0,
  activo: true,
  coberturas: [],
};

const iconosSugeridos = [
  'ri-shield-check-line',
  'ri-heart-pulse-line',
  'ri-shield-user-line',
  'ri-tooth-line',
  'ri-customer-service-2-line',
  'ri-hospital-line',
  'ri-first-aid-kit-line',
];

function nuevaClave(): string {
  return `fila-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function SegurosTab() {
  const [planes, setPlanes] = useState<PlanSeguroAdmin[]>([]);
  const [textos, setTextos] = useState<TextosSeguros>(textosSegurosRespaldo);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const [modalPlan, setModalPlan] = useState(false);
  const [editando, setEditando] = useState<PlanSeguroAdmin | null>(null);
  const [formulario, setFormulario] = useState<PlanFormulario>(planVacio);
  const [guardando, setGuardando] = useState(false);
  const [errorPlan, setErrorPlan] = useState('');
  const [paraEliminar, setParaEliminar] = useState<PlanSeguroAdmin | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const [modalTextos, setModalTextos] = useState(false);
  const [textosFormulario, setTextosFormulario] = useState<TextosSeguros>(textosSegurosRespaldo);
  const [guardandoTextos, setGuardandoTextos] = useState(false);
  const [errorTextos, setErrorTextos] = useState('');

  const cargar = async () => {
    setCargando(true);
    setError('');
    try {
      const [planesDb, textosDb] = await Promise.all([listarPlanesSegurosAdmin(), obtenerTextosSegurosAdmin()]);
      setPlanes(planesDb);
      setTextos(textosDb);
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos cargar la información de seguros. Revisá tu conexión e intentá de nuevo.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    void cargar();
  }, []);

  const abrirNuevo = () => {
    setEditando(null);
    setFormulario({ ...planVacio, orden: planes.length + 1 });
    setErrorPlan('');
    setModalPlan(true);
  };

  const abrirEdicion = (plan: PlanSeguroAdmin) => {
    setEditando(plan);
    setFormulario({
      nombre: plan.nombre,
      resumen: plan.resumen,
      icono: plan.icono,
      nota: plan.nota,
      orden: plan.orden,
      activo: plan.activo,
      coberturas: plan.coberturas.map((cobertura) => ({
        clave: cobertura.id,
        id: cobertura.id,
        etiqueta: cobertura.etiqueta,
        detalle: cobertura.detalle,
      })),
    });
    setErrorPlan('');
    setModalPlan(true);
  };

  const agregarCobertura = () => {
    setFormulario((actual) => ({
      ...actual,
      coberturas: [...actual.coberturas, { clave: nuevaClave(), etiqueta: '', detalle: '' }],
    }));
  };

  const quitarCobertura = (clave: string) => {
    setFormulario((actual) => ({ ...actual, coberturas: actual.coberturas.filter((item) => item.clave !== clave) }));
  };

  const cambiarCobertura = (clave: string, campo: 'etiqueta' | 'detalle', valor: string) => {
    setFormulario((actual) => ({
      ...actual,
      coberturas: actual.coberturas.map((item) => (item.clave === clave ? { ...item, [campo]: valor } : item)),
    }));
  };

  const guardarPlan = async () => {
    if (!formulario.nombre.trim()) {
      setErrorPlan('El nombre del plan es obligatorio.');
      return;
    }

    const coberturasValidas = formulario.coberturas.filter((item) => item.etiqueta.trim());
    if (coberturasValidas.length === 0) {
      setErrorPlan('Agregá al menos una cobertura con su etiqueta.');
      return;
    }

    setGuardando(true);
    setErrorPlan('');
    try {
      const entrada: EntradaPlanSeguro = {
        nombre: formulario.nombre,
        resumen: formulario.resumen,
        icono: formulario.icono,
        nota: formulario.nota,
        orden: formulario.orden,
        activo: formulario.activo,
      };

      const id = editando ? editando.id : await crearPlanSeguro(entrada);
      if (editando) await actualizarPlanSeguro(editando.id, entrada);

      const lista: EntradaCobertura[] = coberturasValidas.map((item, indice) => ({
        id: item.id,
        etiqueta: item.etiqueta,
        detalle: item.detalle,
        orden: indice + 1,
      }));
      await guardarCoberturas(id, lista);

      setModalPlan(false);
      setExito(editando ? 'Plan actualizado correctamente.' : 'Plan de seguro creado correctamente.');
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      const mensaje = errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos guardar el plan.';
      setErrorPlan(mensaje.includes('duplicate') ? 'Ya existe un plan con ese nombre.' : mensaje);
    } finally {
      setGuardando(false);
    }
  };

  const alternarActivo = async (plan: PlanSeguroAdmin) => {
    try {
      await actualizarPlanSeguro(plan.id, {
        nombre: plan.nombre,
        slug: plan.slug,
        resumen: plan.resumen,
        icono: plan.icono,
        nota: plan.nota,
        orden: plan.orden,
        activo: !plan.activo,
      });
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos cambiar la visibilidad del plan.');
    }
  };

  const confirmarEliminar = async () => {
    if (!paraEliminar) return;
    setEliminando(true);
    try {
      await eliminarPlanSeguro(paraEliminar.id);
      setParaEliminar(null);
      setExito('Plan eliminado.');
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos eliminar el plan.');
    } finally {
      setEliminando(false);
    }
  };

  const abrirTextos = () => {
    setTextosFormulario(textos);
    setErrorTextos('');
    setModalTextos(true);
  };

  const guardarTextos = async () => {
    setGuardandoTextos(true);
    setErrorTextos('');
    try {
      await guardarTextosSeguros(textosFormulario);
      setTextos(textosFormulario);
      setModalTextos(false);
      setExito('Textos del comunicado actualizados.');
    } catch (errorCapturado) {
      console.error(errorCapturado);
      const mensaje = errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos guardar los textos.';
      setErrorTextos(mensaje);
    } finally {
      setGuardandoTextos(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-foreground-600">
          Editá los planes de seguros, sus coberturas y los textos del comunicado que se muestran en la página
          <span className="font-bold text-foreground-900"> /seguros</span> del sitio.
        </p>
        <div className="flex flex-wrap gap-2">
          <BotonSecundario type="button" icono="ri-file-text-line" onClick={abrirTextos}>
            Textos del comunicado
          </BotonSecundario>
          <BotonPrimario type="button" icono="ri-add-line" onClick={abrirNuevo}>
            Nuevo plan
          </BotonPrimario>
        </div>
      </div>

      {error ? <AvisoError mensaje={error} /> : null}
      {exito ? <AvisoExito mensaje={exito} /> : null}

      {cargando ? (
        <Cargando texto="Cargando seguros…" />
      ) : planes.length === 0 ? (
        <EstadoVacio
          titulo="Sin planes de seguros"
          mensaje="Creá el primer plan para mostrarlo en la página de seguros del sitio."
          icono="ri-shield-check-line"
        />
      ) : (
        <div className="grid gap-3">
          {planes.map((plan) => (
            <article
              key={plan.id}
              className="flex flex-col gap-4 rounded-card border border-foreground-950/10 bg-background-50 p-4 shadow-soft md:flex-row md:items-start"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-100 text-primary-700">
                <i className={`${plan.icono} text-2xl`} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] ${
                      plan.activo ? 'bg-accent-100 text-accent-900' : 'bg-background-200 text-foreground-600'
                    }`}
                  >
                    {plan.activo ? 'Visible en el sitio' : 'Oculto'}
                  </span>
                  <span className="rounded-full bg-background-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-foreground-600">
                    {plan.coberturas.length} coberturas
                  </span>
                  <span className="text-[11px] text-foreground-500">Orden {plan.orden}</span>
                </div>
                <h3 className="mt-1.5 font-heading text-base font-bold leading-snug text-foreground-950">
                  {plan.nombre}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-foreground-600">{plan.resumen}</p>
              </div>
              <div className="flex items-center gap-1 md:flex-col md:items-end">
                <button
                  type="button"
                  onClick={() => void alternarActivo(plan)}
                  title={plan.activo ? 'Ocultar del sitio' : 'Mostrar en el sitio'}
                  aria-label={plan.activo ? `Ocultar ${plan.nombre}` : `Mostrar ${plan.nombre}`}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-foreground-600 hover:bg-background-200"
                >
                  <i className={plan.activo ? 'ri-eye-line text-base' : 'ri-eye-off-line text-base'} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => abrirEdicion(plan)}
                  title="Editar"
                  aria-label={`Editar ${plan.nombre}`}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-foreground-600 hover:bg-background-200"
                >
                  <i className="ri-edit-line text-base" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setParaEliminar(plan)}
                  title="Eliminar"
                  aria-label={`Eliminar ${plan.nombre}`}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-secondary-700 hover:bg-secondary-50"
                >
                  <i className="ri-delete-bin-line text-base" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalPlan}
        onClose={() => setModalPlan(false)}
        title={editando ? 'Editar plan de seguro' : 'Nuevo plan de seguro'}
        description="Los cambios se publican de inmediato en la página de seguros del sitio."
        wide
      >
        <div className="space-y-4">
          {errorPlan ? <AvisoError mensaje={errorPlan} /> : null}

          <Campo etiqueta="Nombre del plan">
            <Entrada
              value={formulario.nombre}
              onChange={(evento) => setFormulario({ ...formulario, nombre: evento.target.value })}
              placeholder="Seguro Colectivo de Gastos Médicos"
            />
          </Campo>

          <Campo etiqueta="Resumen" ayuda="Texto breve que explica qué cubre este plan.">
            <AreaTexto
              rows={3}
              value={formulario.resumen}
              onChange={(evento) => setFormulario({ ...formulario, resumen: evento.target.value })}
            />
          </Campo>

          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Ícono" ayuda="Elegí uno de los íconos disponibles.">
              <div className="flex flex-wrap gap-1.5">
                {iconosSugeridos.map((icono) => (
                  <button
                    key={icono}
                    type="button"
                    onClick={() => setFormulario({ ...formulario, icono })}
                    aria-label={`Usar ícono ${icono}`}
                    className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl ring-1 transition-colors ${
                      formulario.icono === icono
                        ? 'bg-primary-600 text-background-50 ring-primary-600'
                        : 'bg-background-100 text-foreground-700 ring-foreground-950/10 hover:bg-background-200'
                    }`}
                  >
                    <i className={`${icono} text-base`} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </Campo>
            <div className="grid grid-cols-2 gap-3">
              <Campo etiqueta="Orden">
                <Entrada
                  type="number"
                  min={0}
                  value={formulario.orden}
                  onChange={(evento) => setFormulario({ ...formulario, orden: Number(evento.target.value) })}
                />
              </Campo>
              <label className="flex cursor-pointer items-center gap-2 self-end rounded-xl bg-background-100 px-3.5 py-3">
                <input
                  type="checkbox"
                  checked={formulario.activo}
                  onChange={(evento) => setFormulario({ ...formulario, activo: evento.target.checked })}
                  className="h-4 w-4 cursor-pointer accent-primary-600"
                />
                <span className="text-xs font-semibold text-foreground-800">Visible</span>
              </label>
            </div>
          </div>

          <Campo etiqueta="Nota destacada" ayuda="Condiciones, teléfonos o sitios web relacionados con el plan.">
            <AreaTexto
              rows={2}
              value={formulario.nota}
              onChange={(evento) => setFormulario({ ...formulario, nota: evento.target.value })}
            />
          </Campo>

          <div className="rounded-2xl border border-foreground-950/10 bg-background-100 p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-heading text-sm font-bold text-foreground-950">Coberturas del plan</h3>
                <p className="mt-0.5 text-[11px] text-foreground-500">
                  Cada fila se muestra como etiqueta y detalle en la página.
                </p>
              </div>
              <BotonSecundario type="button" icono="ri-add-line" onClick={agregarCobertura}>
                Agregar cobertura
              </BotonSecundario>
            </div>

            <div className="mt-3 space-y-3">
              {formulario.coberturas.length === 0 ? (
                <p className="rounded-xl bg-background-50 p-4 text-xs text-foreground-500">
                  Todavía no agregaste coberturas a este plan.
                </p>
              ) : (
                formulario.coberturas.map((cobertura, indice) => (
                  <div key={cobertura.clave} className="rounded-xl bg-background-50 p-3 ring-1 ring-foreground-950/5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500">
                        Cobertura {indice + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => quitarCobertura(cobertura.clave)}
                        aria-label={`Quitar cobertura ${indice + 1}`}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-secondary-700 hover:bg-secondary-50"
                      >
                        <i className="ri-close-line text-base" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1.4fr]">
                      <Entrada
                        value={cobertura.etiqueta}
                        onChange={(evento) => cambiarCobertura(cobertura.clave, 'etiqueta', evento.target.value)}
                        placeholder="Cobertura máxima"
                      />
                      <Entrada
                        value={cobertura.detalle}
                        onChange={(evento) => cambiarCobertura(cobertura.clave, 'detalle', evento.target.value)}
                        placeholder="$10.000 por asegurado, por año póliza."
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={() => setModalPlan(false)} disabled={guardando}>
              Cancelar
            </BotonSecundario>
            <BotonPrimario
              type="button"
              onClick={() => void guardarPlan()}
              disabled={guardando}
              icono={guardando ? 'ri-loader-4-line' : 'ri-save-3-line'}
            >
              {guardando ? 'Guardando…' : 'Guardar plan'}
            </BotonPrimario>
          </div>
        </div>
      </Modal>

      <Modal
        open={modalTextos}
        onClose={() => setModalTextos(false)}
        title="Textos del comunicado de seguros"
        description="Encabezado, introducción y avisos legales de la página de seguros."
        wide
      >
        <div className="space-y-4">
          {errorTextos ? <AvisoError mensaje={errorTextos} /> : null}

          <Campo etiqueta="Título">
            <Entrada
              value={textosFormulario.titulo}
              onChange={(evento) => setTextosFormulario({ ...textosFormulario, titulo: evento.target.value })}
            />
          </Campo>

          <Campo etiqueta="Subtítulo">
            <AreaTexto
              rows={2}
              value={textosFormulario.subtitulo}
              onChange={(evento) => setTextosFormulario({ ...textosFormulario, subtitulo: evento.target.value })}
            />
          </Campo>

          <Campo etiqueta="Saludo">
            <Entrada
              value={textosFormulario.saludo}
              onChange={(evento) => setTextosFormulario({ ...textosFormulario, saludo: evento.target.value })}
            />
          </Campo>

          <Campo etiqueta="Introducción" ayuda="Separá los párrafos con una línea en blanco.">
            <AreaTexto
              rows={8}
              value={textosFormulario.introduccion}
              onChange={(evento) => setTextosFormulario({ ...textosFormulario, introduccion: evento.target.value })}
            />
          </Campo>

          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Intermediario">
              <Entrada
                value={textosFormulario.corredor}
                onChange={(evento) => setTextosFormulario({ ...textosFormulario, corredor: evento.target.value })}
              />
            </Campo>
            <Campo etiqueta="Aseguradora">
              <Entrada
                value={textosFormulario.aseguradora}
                onChange={(evento) => setTextosFormulario({ ...textosFormulario, aseguradora: evento.target.value })}
              />
            </Campo>
          </div>

          <Campo etiqueta="Vigencia de la póliza">
            <Entrada
              value={textosFormulario.vigencia}
              onChange={(evento) => setTextosFormulario({ ...textosFormulario, vigencia: evento.target.value })}
            />
          </Campo>

          <Campo etiqueta="Nuestro compromiso">
            <AreaTexto
              rows={3}
              value={textosFormulario.compromiso}
              onChange={(evento) => setTextosFormulario({ ...textosFormulario, compromiso: evento.target.value })}
            />
          </Campo>

          <Campo etiqueta="Aviso importante">
            <AreaTexto
              rows={3}
              value={textosFormulario.aviso}
              onChange={(evento) => setTextosFormulario({ ...textosFormulario, aviso: evento.target.value })}
            />
          </Campo>

          <Campo etiqueta="Firma">
            <Entrada
              value={textosFormulario.firma}
              onChange={(evento) => setTextosFormulario({ ...textosFormulario, firma: evento.target.value })}
            />
          </Campo>

          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={() => setModalTextos(false)} disabled={guardandoTextos}>
              Cancelar
            </BotonSecundario>
            <BotonPrimario
              type="button"
              onClick={() => void guardarTextos()}
              disabled={guardandoTextos}
              icono={guardandoTextos ? 'ri-loader-4-line' : 'ri-save-3-line'}
            >
              {guardandoTextos ? 'Guardando…' : 'Guardar textos'}
            </BotonPrimario>
          </div>
        </div>
      </Modal>

      <Confirmacion
        abierto={paraEliminar !== null}
        titulo="Eliminar plan de seguro"
        mensaje={`¿Confirmás que querés eliminar "${paraEliminar?.nombre ?? ''}" y todas sus coberturas? Esta acción no se puede deshacer.`}
        cargando={eliminando}
        onConfirmar={() => void confirmarEliminar()}
        onCancelar={() => setParaEliminar(null)}
      />
    </div>
  );
}