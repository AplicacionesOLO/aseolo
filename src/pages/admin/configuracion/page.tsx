import { useEffect, useState } from 'react';
import Modal from '@/components/base/Modal';
import { formatCRC } from '@/lib/format';
import {
  cambiarEstadoPerfil,
  eliminarComite,
  guardarComite,
  guardarPerfil,
  listarComites,
  listarPerfilesAdmin,
  listarRoles,
  type ComiteFila,
  type EstadoPerfil,
  type PerfilAdmin,
  type RolFila,
} from '@/services/adminOrganizacionService';
import {
  guardarRegla,
  guardarTipoCredito,
  listarReglasAdmin,
  listarTiposCreditoAdmin,
  type ReglaAdmin,
  type TipoCreditoAdmin,
} from '@/services/adminCreditosService';
import type { MetodoCalculo } from '@/lib/finance';
import {
  AreaTexto,
  AvisoError,
  AvisoExito,
  BotonPrimario,
  BotonSecundario,
  Campo,
  Cargando,
  Confirmacion,
  EncabezadoPagina,
  Entrada,
  EstadoVacio,
  EtiquetaEstado,
  Pestanas,
  Selector,
} from '@/pages/admin/components/ui';
import CuentasAcceso from '@/pages/admin/configuracion/components/CuentasAcceso';

const opciones = [
  { id: 'usuarios', etiqueta: 'Usuarios', icono: 'ri-team-line' },
  { id: 'comites', etiqueta: 'Comités', icono: 'ri-group-line' },
  { id: 'creditos', etiqueta: 'Créditos', icono: 'ri-wallet-3-line' },
  { id: 'reglas', etiqueta: 'Reglas', icono: 'ri-filter-3-line' },
];

const perfilVacio = { id: '', nombreCompleto: '', email: '', telefono: '', cedula: '', codigoAsociado: '', direccion: '', estado: 'activo' as EstadoPerfil, salarioMensual: 0, ahorroAcumulado: 0, rolIds: [] as string[], comiteIds: [] as string[] };
const comiteVacio = { id: '', nombre: '', descripcion: '', correo: '', color: '#0f6b5c', activo: true, orden: 0 };
const tipoVacio = { id: '', codigo: '', nombre: '', descripcion: '', tasaAnual: 0, metodoCalculo: 'interes_simple' as MetodoCalculo, plazoMinMeses: 1, plazoMaxMeses: 60, montoMin: 0, montoMax: 0, aprobacionesRequeridas: 1, activo: true, orden: 0 };
const reglaVacia = { id: '', tipoCreditoId: '', clave: '', nombre: '', descripcion: '', tipoValor: 'numero', valor: 0, unidad: '', mensajeIncumplimiento: '', activo: true, orden: 0 };

export default function AdminConfiguracion() {
  const [pestana, setPestana] = useState('usuarios');
  const [perfiles, setPerfiles] = useState<PerfilAdmin[]>([]);
  const [roles, setRoles] = useState<RolFila[]>([]);
  const [comites, setComites] = useState<ComiteFila[]>([]);
  const [tipos, setTipos] = useState<TipoCreditoAdmin[]>([]);
  const [reglas, setReglas] = useState<ReglaAdmin[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const [modalPerfil, setModalPerfil] = useState(false);
  const [perfilForm, setPerfilForm] = useState(perfilVacio);
  const [modalComite, setModalComite] = useState(false);
  const [comiteForm, setComiteForm] = useState(comiteVacio);
  const [modalTipo, setModalTipo] = useState(false);
  const [tipoForm, setTipoForm] = useState(tipoVacio);
  const [modalRegla, setModalRegla] = useState(false);
  const [reglaForm, setReglaForm] = useState(reglaVacia);
  const [guardando, setGuardando] = useState(false);
  const [errorForm, setErrorForm] = useState('');

  const [comiteEliminar, setComiteEliminar] = useState<ComiteFila | null>(null);

  const cargar = async () => {
    setCargando(true);
    setError('');
    try {
      const [p, r, c, t, g] = await Promise.all([listarPerfilesAdmin(), listarRoles(), listarComites(), listarTiposCreditoAdmin(), listarReglasAdmin()]);
      setPerfiles(p);
      setRoles(r);
      setComites(c);
      setTipos(t);
      setReglas(g);
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos cargar la configuración.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    void cargar();
  }, []);

  const ejecutar = async (accion: () => Promise<void>, mensaje: string, cerrar?: () => void) => {
    setGuardando(true);
    setErrorForm('');
    setExito('');
    try {
      await accion();
      cerrar?.();
      setExito(mensaje);
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setErrorForm(errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos guardar los cambios.');
    } finally {
      setGuardando(false);
    }
  };

  const toggleEnArreglo = (arreglo: string[], valor: string) =>
    arreglo.includes(valor) ? arreglo.filter((item) => item !== valor) : [...arreglo, valor];

  if (cargando) return <Cargando texto="Cargando configuración…" />;

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Configuración" descripcion="Administrá usuarios y roles, comités de trabajo, productos de crédito y las reglas del negocio." />

      {error ? <AvisoError mensaje={error} /> : null}
      {exito ? <AvisoExito mensaje={exito} /> : null}

      <Pestanas opciones={opciones} activa={pestana} onCambiar={setPestana} />

      {pestana === 'usuarios' ? (
        <div className="space-y-3">
          <CuentasAcceso />
          <div className="flex justify-end">
            <BotonPrimario type="button" icono="ri-user-add-line" onClick={() => { setPerfilForm(perfilVacio); setErrorForm(''); setModalPerfil(true); }}>Nuevo usuario</BotonPrimario>
          </div>
          {perfiles.length === 0 ? <EstadoVacio titulo="Sin usuarios" icono="ri-team-line" /> : (
            <div className="divide-y divide-foreground-950/5 overflow-hidden rounded-card border border-foreground-950/10 bg-background-50">
              {perfiles.map((p) => (
                <div key={p.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-bold text-foreground-950">{p.nombreCompleto}</p>
                      <EtiquetaEstado estado={p.estado} />
                    </div>
                    <p className="truncate text-[11px] text-foreground-500">{p.email} · {p.codigoAsociado || 'Sin código'}</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {p.roles.map((rol) => <span key={rol} className="rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-semibold text-primary-800">{rol}</span>)}
                      {p.comites.map((comite) => <span key={comite} className="rounded-full bg-background-200 px-2 py-0.5 text-[10px] font-semibold text-foreground-600">{comite}</span>)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => { setPerfilForm({ id: p.id, nombreCompleto: p.nombreCompleto, email: p.email, telefono: p.telefono, cedula: p.cedula, codigoAsociado: p.codigoAsociado, direccion: p.direccion, estado: p.estado, salarioMensual: p.salarioMensual, ahorroAcumulado: p.ahorroAcumulado, rolIds: p.rolIds, comiteIds: p.comiteIds }); setErrorForm(''); setModalPerfil(true); }} aria-label={`Editar ${p.nombreCompleto}`} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-foreground-600 hover:bg-background-200"><i className="ri-edit-line text-base" aria-hidden="true" /></button>
                    <button type="button" onClick={() => void ejecutar(() => cambiarEstadoPerfil(p.id, p.estado === 'activo' ? 'inactivo' : 'activo'), 'Estado del usuario actualizado.')} aria-label="Cambiar estado" className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-foreground-600 hover:bg-background-200"><i className={p.estado === 'activo' ? 'ri-user-unfollow-line text-base' : 'ri-user-follow-line text-base'} aria-hidden="true" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {pestana === 'comites' ? (
        <div className="space-y-3">
          <div className="flex justify-end">
            <BotonPrimario type="button" icono="ri-add-line" onClick={() => { setComiteForm(comiteVacio); setErrorForm(''); setModalComite(true); }}>Nuevo comité</BotonPrimario>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {comites.map((comite) => (
              <article key={comite.id} className="rounded-card border border-foreground-950/10 bg-background-50 p-4 shadow-soft">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-8 w-8 rounded-lg" style={{ backgroundColor: comite.color }} aria-hidden="true" />
                    <div>
                      <p className="text-sm font-bold text-foreground-950">{comite.nombre}</p>
                      <p className="text-[11px] text-foreground-500">{comite.correo || 'Sin correo'}</p>
                    </div>
                  </div>
                  <EtiquetaEstado estado={comite.activo ? 'activo' : 'inactivo'} />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-foreground-600">{comite.descripcion || 'Sin descripción.'}</p>
                <div className="mt-3 flex justify-end gap-1 border-t border-foreground-950/10 pt-2.5">
                  <button type="button" onClick={() => { setComiteForm({ ...comite }); setErrorForm(''); setModalComite(true); }} aria-label={`Editar ${comite.nombre}`} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-foreground-600 hover:bg-background-200"><i className="ri-edit-line text-base" aria-hidden="true" /></button>
                  <button type="button" onClick={() => setComiteEliminar(comite)} aria-label={`Eliminar ${comite.nombre}`} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-secondary-700 hover:bg-secondary-50"><i className="ri-delete-bin-line text-base" aria-hidden="true" /></button>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {pestana === 'creditos' ? (
        <div className="space-y-3">
          <div className="flex justify-end">
            <BotonPrimario type="button" icono="ri-add-line" onClick={() => { setTipoForm(tipoVacio); setErrorForm(''); setModalTipo(true); }}>Nuevo producto</BotonPrimario>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {tipos.map((tipo) => (
              <article key={tipo.id} className="rounded-card border border-foreground-950/10 bg-background-50 p-4 shadow-soft">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-foreground-950">{tipo.nombre}</p>
                    <p className="text-[11px] text-foreground-500">{tipo.codigo} · {tipo.metodoCalculo === 'interes_simple' ? 'Interés simple' : 'Amortización francesa'}</p>
                  </div>
                  <EtiquetaEstado estado={tipo.activo ? 'activo' : 'inactivo'} />
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 rounded-xl bg-background-100 p-2.5 text-center">
                  <div><p className="text-sm font-extrabold text-foreground-950">{tipo.tasaAnual}%</p><p className="text-[10px] text-foreground-500">Tasa anual</p></div>
                  <div><p className="text-sm font-extrabold text-foreground-950">{tipo.plazoMaxMeses}</p><p className="text-[10px] text-foreground-500">Plazo máx.</p></div>
                  <div><p className="text-sm font-extrabold text-foreground-950">{formatCRC(tipo.montoMax)}</p><p className="text-[10px] text-foreground-500">Monto máx.</p></div>
                </div>
                <div className="mt-3 flex justify-end border-t border-foreground-950/10 pt-2.5">
                  <button type="button" onClick={() => { setTipoForm({ ...tipo }); setErrorForm(''); setModalTipo(true); }} aria-label={`Editar ${tipo.nombre}`} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-foreground-600 hover:bg-background-200"><i className="ri-edit-line text-base" aria-hidden="true" /></button>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {pestana === 'reglas' ? (
        <div className="space-y-3">
          <div className="flex justify-end">
            <BotonPrimario type="button" icono="ri-add-line" onClick={() => { setReglaForm(reglaVacia); setErrorForm(''); setModalRegla(true); }}>Nueva regla</BotonPrimario>
          </div>
          {reglas.length === 0 ? <EstadoVacio titulo="Sin reglas configuradas" icono="ri-filter-3-line" /> : (
            <div className="divide-y divide-foreground-950/5 overflow-hidden rounded-card border border-foreground-950/10 bg-background-50">
              {reglas.map((regla) => (
                <div key={regla.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-700"><i className="ri-filter-3-line text-base" aria-hidden="true" /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-foreground-950">{regla.nombre}</p>
                      <span className="rounded-full bg-background-200 px-2 py-0.5 text-[10px] font-semibold text-foreground-600">{regla.tipoCreditoNombre}</span>
                    </div>
                    <p className="truncate text-[11px] text-foreground-500">{regla.clave} · {regla.valor} {regla.unidad}</p>
                  </div>
                  <button type="button" onClick={() => { setReglaForm({ id: regla.id, tipoCreditoId: regla.tipoCreditoId ?? '', clave: regla.clave, nombre: regla.nombre, descripcion: regla.descripcion, tipoValor: regla.tipoValor, valor: regla.valor, unidad: regla.unidad, mensajeIncumplimiento: regla.mensajeIncumplimiento, activo: regla.activo, orden: regla.orden }); setErrorForm(''); setModalRegla(true); }} aria-label={`Editar ${regla.nombre}`} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-foreground-600 hover:bg-background-200"><i className="ri-edit-line text-base" aria-hidden="true" /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* Modal usuario */}
      <Modal open={modalPerfil} onClose={() => setModalPerfil(false)} title={perfilForm.id ? 'Editar usuario' : 'Nuevo usuario'} description="El acceso se crea en Supabase Auth; acá se vincula el perfil." wide>
        <div className="space-y-4">
          {errorForm ? <AvisoError mensaje={errorForm} /> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Nombre completo"><Entrada value={perfilForm.nombreCompleto} onChange={(e) => setPerfilForm({ ...perfilForm, nombreCompleto: e.target.value })} /></Campo>
            <Campo etiqueta="Correo"><Entrada type="email" value={perfilForm.email} onChange={(e) => setPerfilForm({ ...perfilForm, email: e.target.value })} /></Campo>
            <Campo etiqueta="Teléfono"><Entrada value={perfilForm.telefono} onChange={(e) => setPerfilForm({ ...perfilForm, telefono: e.target.value })} /></Campo>
            <Campo etiqueta="Cédula"><Entrada value={perfilForm.cedula} onChange={(e) => setPerfilForm({ ...perfilForm, cedula: e.target.value })} /></Campo>
            <Campo etiqueta="Código de asociado"><Entrada value={perfilForm.codigoAsociado} onChange={(e) => setPerfilForm({ ...perfilForm, codigoAsociado: e.target.value })} /></Campo>
            <Campo etiqueta="Estado"><Selector value={perfilForm.estado} onChange={(e) => setPerfilForm({ ...perfilForm, estado: e.target.value as EstadoPerfil })}><option value="activo">Activo</option><option value="inactivo">Inactivo</option><option value="suspendido">Suspendido</option></Selector></Campo>
            <Campo etiqueta="Salario mensual"><Entrada type="number" value={perfilForm.salarioMensual} onChange={(e) => setPerfilForm({ ...perfilForm, salarioMensual: Number(e.target.value) })} /></Campo>
            <Campo etiqueta="Ahorro acumulado"><Entrada type="number" value={perfilForm.ahorroAcumulado} onChange={(e) => setPerfilForm({ ...perfilForm, ahorroAcumulado: Number(e.target.value) })} /></Campo>
          </div>
          <Campo etiqueta="Dirección"><Entrada value={perfilForm.direccion} onChange={(e) => setPerfilForm({ ...perfilForm, direccion: e.target.value })} /></Campo>
          <div>
            <p className="text-xs font-bold text-foreground-700">Roles</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {roles.map((rol) => <button key={rol.id} type="button" onClick={() => setPerfilForm({ ...perfilForm, rolIds: toggleEnArreglo(perfilForm.rolIds, rol.id) })} aria-pressed={perfilForm.rolIds.includes(rol.id)} className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold ${perfilForm.rolIds.includes(rol.id) ? 'border-primary-500 bg-primary-100 text-primary-800' : 'border-foreground-950/10 text-foreground-600'}`}>{rol.nombre}</button>)}
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-foreground-700">Comités</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {comites.map((comite) => <button key={comite.id} type="button" onClick={() => setPerfilForm({ ...perfilForm, comiteIds: toggleEnArreglo(perfilForm.comiteIds, comite.id) })} aria-pressed={perfilForm.comiteIds.includes(comite.id)} className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold ${perfilForm.comiteIds.includes(comite.id) ? 'border-accent-500 bg-accent-100 text-accent-900' : 'border-foreground-950/10 text-foreground-600'}`}>{comite.nombre}</button>)}
            </div>
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={() => setModalPerfil(false)} disabled={guardando}>Cancelar</BotonSecundario>
            <BotonPrimario type="button" onClick={() => void ejecutar(() => guardarPerfil(perfilForm), 'Usuario guardado.', () => setModalPerfil(false))} disabled={guardando} icono="ri-save-3-line">{guardando ? 'Guardando…' : 'Guardar usuario'}</BotonPrimario>
          </div>
        </div>
      </Modal>

      {/* Modal comité */}
      <Modal open={modalComite} onClose={() => setModalComite(false)} title={comiteForm.id ? 'Editar comité' : 'Nuevo comité'}>
        <div className="space-y-4">
          {errorForm ? <AvisoError mensaje={errorForm} /> : null}
          <Campo etiqueta="Nombre"><Entrada value={comiteForm.nombre} onChange={(e) => setComiteForm({ ...comiteForm, nombre: e.target.value })} /></Campo>
          <Campo etiqueta="Descripción"><AreaTexto rows={2} value={comiteForm.descripcion} onChange={(e) => setComiteForm({ ...comiteForm, descripcion: e.target.value })} /></Campo>
          <div className="grid gap-4 sm:grid-cols-3">
            <Campo etiqueta="Correo"><Entrada type="email" value={comiteForm.correo} onChange={(e) => setComiteForm({ ...comiteForm, correo: e.target.value })} /></Campo>
            <Campo etiqueta="Color"><Entrada type="color" value={comiteForm.color} onChange={(e) => setComiteForm({ ...comiteForm, color: e.target.value })} className="!p-1" /></Campo>
            <Campo etiqueta="Orden"><Entrada type="number" value={comiteForm.orden} onChange={(e) => setComiteForm({ ...comiteForm, orden: Number(e.target.value) })} /></Campo>
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={() => setModalComite(false)} disabled={guardando}>Cancelar</BotonSecundario>
            <BotonPrimario type="button" onClick={() => void ejecutar(() => guardarComite(comiteForm), 'Comité guardado.', () => setModalComite(false))} disabled={guardando} icono="ri-save-3-line">{guardando ? 'Guardando…' : 'Guardar comité'}</BotonPrimario>
          </div>
        </div>
      </Modal>

      {/* Modal tipo crédito */}
      <Modal open={modalTipo} onClose={() => setModalTipo(false)} title={tipoForm.id ? 'Editar producto' : 'Nuevo producto de crédito'} wide>
        <div className="space-y-4">
          {errorForm ? <AvisoError mensaje={errorForm} /> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Código"><Entrada value={tipoForm.codigo} onChange={(e) => setTipoForm({ ...tipoForm, codigo: e.target.value })} placeholder="personal" /></Campo>
            <Campo etiqueta="Nombre"><Entrada value={tipoForm.nombre} onChange={(e) => setTipoForm({ ...tipoForm, nombre: e.target.value })} /></Campo>
            <Campo etiqueta="Tasa anual (%)"><Entrada type="number" step="0.001" value={tipoForm.tasaAnual} onChange={(e) => setTipoForm({ ...tipoForm, tasaAnual: Number(e.target.value) })} /></Campo>
            <Campo etiqueta="Método de cálculo"><Selector value={tipoForm.metodoCalculo} onChange={(e) => setTipoForm({ ...tipoForm, metodoCalculo: e.target.value as MetodoCalculo })}><option value="interes_simple">Interés simple</option><option value="amortizacion_francesa">Amortización francesa</option></Selector></Campo>
            <Campo etiqueta="Plazo mínimo (meses)"><Entrada type="number" value={tipoForm.plazoMinMeses} onChange={(e) => setTipoForm({ ...tipoForm, plazoMinMeses: Number(e.target.value) })} /></Campo>
            <Campo etiqueta="Plazo máximo (meses)"><Entrada type="number" value={tipoForm.plazoMaxMeses} onChange={(e) => setTipoForm({ ...tipoForm, plazoMaxMeses: Number(e.target.value) })} /></Campo>
            <Campo etiqueta="Monto mínimo"><Entrada type="number" value={tipoForm.montoMin} onChange={(e) => setTipoForm({ ...tipoForm, montoMin: Number(e.target.value) })} /></Campo>
            <Campo etiqueta="Monto máximo"><Entrada type="number" value={tipoForm.montoMax} onChange={(e) => setTipoForm({ ...tipoForm, montoMax: Number(e.target.value) })} /></Campo>
            <Campo etiqueta="Aprobaciones requeridas"><Entrada type="number" min={1} value={tipoForm.aprobacionesRequeridas} onChange={(e) => setTipoForm({ ...tipoForm, aprobacionesRequeridas: Number(e.target.value) })} /></Campo>
            <Campo etiqueta="Orden"><Entrada type="number" value={tipoForm.orden} onChange={(e) => setTipoForm({ ...tipoForm, orden: Number(e.target.value) })} /></Campo>
          </div>
          <Campo etiqueta="Descripción"><AreaTexto rows={2} value={tipoForm.descripcion} onChange={(e) => setTipoForm({ ...tipoForm, descripcion: e.target.value })} /></Campo>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-background-100 px-3.5 py-3"><input type="checkbox" checked={tipoForm.activo} onChange={(e) => setTipoForm({ ...tipoForm, activo: e.target.checked })} className="h-4 w-4 cursor-pointer accent-primary-600" /><span className="text-xs font-semibold text-foreground-800">Producto activo</span></label>
          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={() => setModalTipo(false)} disabled={guardando}>Cancelar</BotonSecundario>
            <BotonPrimario type="button" onClick={() => void ejecutar(() => guardarTipoCredito(tipoForm), 'Producto guardado.', () => setModalTipo(false))} disabled={guardando} icono="ri-save-3-line">{guardando ? 'Guardando…' : 'Guardar producto'}</BotonPrimario>
          </div>
        </div>
      </Modal>

      {/* Modal regla */}
      <Modal open={modalRegla} onClose={() => setModalRegla(false)} title={reglaForm.id ? 'Editar regla' : 'Nueva regla'} wide>
        <div className="space-y-4">
          {errorForm ? <AvisoError mensaje={errorForm} /> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Producto"><Selector value={reglaForm.tipoCreditoId} onChange={(e) => setReglaForm({ ...reglaForm, tipoCreditoId: e.target.value })}><option value="">Global</option>{tipos.map((tipo) => <option key={tipo.id} value={tipo.id}>{tipo.nombre}</option>)}</Selector></Campo>
            <Campo etiqueta="Clave"><Entrada value={reglaForm.clave} onChange={(e) => setReglaForm({ ...reglaForm, clave: e.target.value })} placeholder="antiguedad_minima_meses" /></Campo>
            <Campo etiqueta="Nombre"><Entrada value={reglaForm.nombre} onChange={(e) => setReglaForm({ ...reglaForm, nombre: e.target.value })} /></Campo>
            <Campo etiqueta="Tipo de valor"><Selector value={reglaForm.tipoValor} onChange={(e) => setReglaForm({ ...reglaForm, tipoValor: e.target.value })}><option value="numero">Número</option><option value="porcentaje">Porcentaje</option><option value="booleano">Booleano</option></Selector></Campo>
            <Campo etiqueta="Valor"><Entrada type="number" step="0.0001" value={reglaForm.valor} onChange={(e) => setReglaForm({ ...reglaForm, valor: Number(e.target.value) })} /></Campo>
            <Campo etiqueta="Unidad"><Entrada value={reglaForm.unidad} onChange={(e) => setReglaForm({ ...reglaForm, unidad: e.target.value })} placeholder="meses, %, colones" /></Campo>
          </div>
          <Campo etiqueta="Descripción"><AreaTexto rows={2} value={reglaForm.descripcion} onChange={(e) => setReglaForm({ ...reglaForm, descripcion: e.target.value })} /></Campo>
          <Campo etiqueta="Mensaje al incumplir"><AreaTexto rows={2} value={reglaForm.mensajeIncumplimiento} onChange={(e) => setReglaForm({ ...reglaForm, mensajeIncumplimiento: e.target.value })} /></Campo>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-background-100 px-3.5 py-3"><input type="checkbox" checked={reglaForm.activo} onChange={(e) => setReglaForm({ ...reglaForm, activo: e.target.checked })} className="h-4 w-4 cursor-pointer accent-primary-600" /><span className="text-xs font-semibold text-foreground-800">Regla activa</span></label>
          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={() => setModalRegla(false)} disabled={guardando}>Cancelar</BotonSecundario>
            <BotonPrimario type="button" onClick={() => void ejecutar(() => guardarRegla({ ...reglaForm, tipoCreditoId: reglaForm.tipoCreditoId || null }), 'Regla guardada.', () => setModalRegla(false))} disabled={guardando} icono="ri-save-3-line">{guardando ? 'Guardando…' : 'Guardar regla'}</BotonPrimario>
          </div>
        </div>
      </Modal>

      <Confirmacion abierto={comiteEliminar !== null} titulo="Eliminar comité" mensaje={`¿Confirmás que querés eliminar "${comiteEliminar?.nombre ?? ''}"?`} onConfirmar={() => { if (comiteEliminar) void ejecutar(() => eliminarComite(comiteEliminar.id), 'Comité eliminado.', () => setComiteEliminar(null)); }} onCancelar={() => setComiteEliminar(null)} />
    </div>
  );
}