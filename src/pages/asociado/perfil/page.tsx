import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { antiguedadEnMeses, formatCRC, formatFechaLarga, inicialesDe } from '@/lib/format';

export default function PerfilAsociado() {
  const { perfil, recargarPerfil } = useAuth();
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  useEffect(() => {
    setTelefono(perfil?.telefono ?? '');
    setDireccion(perfil?.direccion ?? '');
  }, [perfil?.telefono, perfil?.direccion]);

  if (!perfil) return null;

  const antiguedad = antiguedadEnMeses(perfil.fechaIngreso);
  const anos = Math.floor(antiguedad / 12);
  const mesesRestantes = antiguedad % 12;

  const guardar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    setGuardando(true);
    setAviso(null);

    try {
      const { error } = await supabase
        .from('perfiles')
        .update({ telefono: telefono.trim() || null, direccion: direccion.trim() || null })
        .eq('id', perfil.id);

      if (error) throw new Error(error.message);

      setAviso({ tipo: 'ok', texto: 'Tus datos de contacto quedaron actualizados.' });
      recargarPerfil();
    } catch {
      setAviso({ tipo: 'error', texto: 'No pudimos guardar los cambios. Intentá de nuevo en un momento.' });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="label-caps text-secondary-700">Mi perfil</p>
          <h1 className="mt-1 font-heading text-3xl font-extrabold text-foreground-950 md:text-4xl">
            Hola, {perfil.nombreCompleto.split(' ')[0]}
          </h1>
          <p className="mt-2 text-sm text-foreground-600">
            Estos son tus datos de afiliación. El ahorro y el salario los administra ASEOLO desde el sistema de ahorro.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 self-start rounded-full bg-accent-100 px-4 py-2 text-xs font-extrabold uppercase tracking-wide text-accent-800">
          <i className="ri-verified-badge-line text-base" aria-hidden="true" />
          Asociado {perfil.estado}
        </span>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <section className="rounded-card border-2 border-foreground-950/10 bg-background-50 p-5 md:p-6 lg:col-span-2">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-100 font-heading text-lg font-extrabold text-primary-800">
              {inicialesDe(perfil.nombreCompleto)}
            </span>
            <div className="min-w-0">
              <p className="truncate font-heading text-lg font-bold text-foreground-950">{perfil.nombreCompleto}</p>
              <p className="truncate text-xs text-foreground-500">
                {perfil.codigoAsociado ? `Código ${perfil.codigoAsociado}` : 'Asociado ASEOLO'} · {perfil.email}
              </p>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-background-100 px-4 py-3">
              <dt className="label-caps text-foreground-500">Cédula</dt>
              <dd className="mt-1 text-sm font-semibold text-foreground-900">{perfil.cedula ?? 'No registrada'}</dd>
            </div>
            <div className="rounded-xl bg-background-100 px-4 py-3">
              <dt className="label-caps text-foreground-500">Fecha de ingreso</dt>
              <dd className="mt-1 text-sm font-semibold text-foreground-900">{formatFechaLarga(perfil.fechaIngreso)}</dd>
            </div>
            <div className="rounded-xl bg-background-100 px-4 py-3">
              <dt className="label-caps text-foreground-500">Antigüedad</dt>
              <dd className="mt-1 text-sm font-semibold text-foreground-900">
                {anos > 0 ? `${anos} año${anos === 1 ? '' : 's'}` : ''}
                {anos > 0 && mesesRestantes > 0 ? ' y ' : ''}
                {mesesRestantes > 0 ? `${mesesRestantes} mes${mesesRestantes === 1 ? '' : 'es'}` : ''}
                {antiguedad === 0 ? 'Recién asociado' : ''}
              </dd>
            </div>
            <div className="rounded-xl bg-background-100 px-4 py-3">
              <dt className="label-caps text-foreground-500">Correo electrónico</dt>
              <dd className="mt-1 truncate text-sm font-semibold text-foreground-900">{perfil.email}</dd>
            </div>
          </dl>

          <form onSubmit={guardar} className="mt-6 border-t border-foreground-950/10 pt-6">
            <h2 className="font-heading text-base font-bold text-foreground-950">Datos de contacto</h2>
            <p className="mt-1 text-xs text-foreground-500">
              Mantenelos al día para que podamos avisarte de beneficios y decisiones sobre tus solicitudes.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="telefono" className="text-xs font-semibold text-foreground-700">
                  Teléfono
                </label>
                <input
                  id="telefono"
                  name="telefono"
                  type="tel"
                  value={telefono}
                  onChange={(evento) => setTelefono(evento.target.value)}
                  placeholder="8888-8888"
                  className="mt-1.5 w-full box-border rounded-lg border border-foreground-950/15 bg-background-50 px-3.5 py-2.5 text-sm text-foreground-900 outline-none transition-colors placeholder:text-foreground-400 focus:border-primary-600"
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="direccion" className="text-xs font-semibold text-foreground-700">
                  Dirección
                </label>
                <input
                  id="direccion"
                  name="direccion"
                  type="text"
                  value={direccion}
                  onChange={(evento) => setDireccion(evento.target.value)}
                  placeholder="El Coyol, Alajuela"
                  className="mt-1.5 w-full box-border rounded-lg border border-foreground-950/15 bg-background-50 px-3.5 py-2.5 text-sm text-foreground-900 outline-none transition-colors placeholder:text-foreground-400 focus:border-primary-600"
                />
              </div>
            </div>

            {aviso ? (
              <p
                className={`mt-4 rounded-lg px-3.5 py-2.5 text-xs font-semibold ${
                  aviso.tipo === 'ok'
                    ? 'bg-accent-50 text-accent-900 ring-1 ring-accent-200'
                    : 'bg-secondary-50 text-secondary-900 ring-1 ring-secondary-200'
                }`}
              >
                {aviso.texto}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={guardando}
              className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-5 py-2.5 text-sm font-bold text-background-50 transition-all hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {guardando ? (
                <i className="ri-loader-4-line animate-spin text-base" aria-hidden="true" />
              ) : (
                <i className="ri-save-3-line text-base" aria-hidden="true" />
              )}
              {guardando ? 'Guardando…' : 'Guardar cambios'}
            </button>
          </form>
        </section>

        <aside className="flex flex-col gap-4">
          <div className="rounded-card border-2 border-foreground-950/10 bg-foreground-950 p-5 text-background-50">
            <p className="label-caps text-accent-300">Ahorro acumulado</p>
            <p className="mt-2 font-heading text-3xl font-extrabold tracking-tight">{formatCRC(perfil.ahorroAcumulado)}</p>
            <p className="mt-2 text-[11px] leading-relaxed text-background-50/70">
              Saldo espejo del sistema de ahorro. Se actualiza en cada corte mensual.
            </p>
          </div>

          <div className="rounded-card border-2 border-foreground-950/10 bg-background-50 p-5">
            <p className="label-caps text-foreground-500">Salario mensual reportado</p>
            <p className="mt-2 font-heading text-2xl font-extrabold text-foreground-950">
              {formatCRC(perfil.salarioMensual)}
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-foreground-500">
              Se usa solo para calcular la relación cuota/ingreso en las simulaciones.
            </p>
          </div>

          <div className="rounded-card border-2 border-secondary-200 bg-secondary-50 p-5">
            <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-secondary-800">
              <i className="ri-lock-2-line text-base" aria-hidden="true" />
              Solo lectura
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-secondary-900/80">
              El ahorro, el salario y el identificador externo se administran desde tesorería. Si ves un dato
              incorrecto, escribinos a aseolo@ologistics.com.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}