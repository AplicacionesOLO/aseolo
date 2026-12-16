import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { datosContacto } from '@/mocks/home';
import { useAuth } from '@/hooks/useAuth';

const LOGO_ASEOLO =
  'https://static.readdy.ai/image/96746b7ba583c55b81aa58d37fd022fd/755c35b725719e1952bbe548e35f6a5b.png';

const DOMINIO_CORREO = 'aseolo.cr';

/**
 * Los asociados ingresan con su número de ficha y el sistema completa el correo interno.
 * Si la persona escribe un correo completo (por ejemplo la junta directiva), se respeta tal cual.
 */
function resolverCorreo(valor: string) {
  const limpio = valor.trim().toLowerCase();
  if (limpio.includes('@')) return limpio;
  const soloAlfanumerico = limpio.replace(/[^0-9a-z]/g, '');
  return `${soloAlfanumerico}@${DOMINIO_CORREO}`;
}

export default function Acceso() {
  const { sesion, cargandoSesion, iniciarSesion } = useAuth();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [verClave, setVerClave] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const destino = (ubicacion.state as { desde?: string } | null)?.desde ?? '/mi/perfil';

  useEffect(() => {
    setError(null);
  }, [correo, clave]);

  if (!cargandoSesion && sesion) {
    return <Navigate to={destino} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEnviando(true);
    setError(null);

    const resultado = await iniciarSesion(resolverCorreo(correo), clave.trim());
    setEnviando(false);

    if (resultado.error) {
      setError(resultado.error);
      return;
    }

    navegar(destino, { replace: true });
  };

  return (
    <div className="flex min-h-screen w-full bg-background-50">
      <aside className="relative hidden w-[46%] flex-col justify-between overflow-hidden bg-foreground-950 p-10 text-background-50 lg:flex xl:p-14">
        <div
          className="pointer-events-none absolute -bottom-28 -right-24 h-[420px] w-[420px] rounded-full opacity-30"
          style={{ background: 'radial-gradient(circle, oklch(var(--accent-500)) 0%, transparent 70%)' }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-24 -left-16 h-[320px] w-[320px] rounded-full opacity-25"
          style={{ background: 'radial-gradient(circle, oklch(var(--primary-500)) 0%, transparent 70%)' }}
          aria-hidden="true"
        />

        <Link to="/" className="relative flex cursor-pointer items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-background-50">
            <img src={LOGO_ASEOLO} alt="Logo de ASEOLO" title="ASEOLO" className="h-9 w-9 object-contain" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-heading text-xl font-extrabold tracking-tight">ASEOLO</span>
            <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-accent-300">
              ¡Crecemos juntos!
            </span>
          </span>
        </Link>

        <div className="relative max-w-md">
          <h2 className="font-heading text-[2.6rem] leading-[1.08] text-balance">
            Tu ahorro, tus beneficios y tus créditos en un solo lugar.
          </h2>
          <ul className="mt-8 space-y-4">
            {[
              'Consultá tu ahorro y tus datos de afiliación.',
              'Simulá un crédito con las reglas vigentes.',
              'Revisá el estado de tus solicitudes.',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-background-50/80">
                <i className="ri-check-double-line mt-0.5 text-base text-accent-400" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-background-50/50">
          {datosContacto.nombreOficial} · El Coyol, Alajuela, Costa Rica
        </p>
      </aside>

      <main className="flex w-full flex-1 flex-col justify-center px-4 py-12 md:px-10 lg:w-[54%] xl:px-20">
        <div className="mx-auto w-full max-w-md">
          <Link
            to="/"
            className="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground-600 transition-colors hover:text-primary-700"
          >
            <i className="ri-arrow-left-line text-base" aria-hidden="true" />
            Volver al sitio
          </Link>

          <div className="mt-8 lg:hidden">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-background-100">
                <img src={LOGO_ASEOLO} alt="Logo de ASEOLO" title="ASEOLO" className="h-8 w-8 object-contain" />
              </span>
              <span className="font-heading text-lg font-extrabold text-foreground-950">ASEOLO</span>
            </div>
          </div>

          <h1 className="mt-8 font-heading text-3xl font-extrabold leading-tight text-foreground-950 md:text-4xl">
            Acceso al sistema
          </h1>
          <p className="mt-2 text-sm text-foreground-600">
            Ingresá con tu <strong className="font-semibold text-foreground-800">número de ficha</strong>. Tu contraseña inicial son los <strong className="font-semibold text-foreground-800">últimos 6 dígitos de tu cédula</strong>. Si tu cuenta es de la junta directiva, escribí el correo completo.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div className="min-w-0">
              <label htmlFor="correo" className="text-xs font-semibold text-foreground-700">
                Número de ficha o correo
              </label>
              <input
                id="correo"
                name="correo"
                type="text"
                required
                autoComplete="username"
                value={correo}
                onChange={(evento) => setCorreo(evento.target.value)}
                placeholder="0045"
                className="mt-1.5 w-full box-border rounded-lg border border-foreground-950/15 bg-background-50 px-3.5 py-3 text-sm text-foreground-900 outline-none transition-colors placeholder:text-foreground-400 focus:border-primary-700"
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="clave" className="text-xs font-semibold text-foreground-700">
                Contraseña
              </label>
              <div className="relative mt-1.5">
                <input
                  id="clave"
                  name="clave"
                  type={verClave ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={clave}
                  onChange={(evento) => setClave(evento.target.value)}
                  placeholder="Últimos 6 dígitos de tu cédula"
                  className="w-full box-border rounded-lg border border-foreground-950/15 bg-background-50 px-3.5 py-3 pr-11 text-sm text-foreground-900 outline-none transition-colors placeholder:text-foreground-400 focus:border-primary-700"
                />
                <button
                  type="button"
                  onClick={() => setVerClave((valor) => !valor)}
                  aria-label={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-foreground-500 transition-colors hover:text-foreground-900"
                >
                  <i className={verClave ? 'ri-eye-off-line text-base' : 'ri-eye-line text-base'} aria-hidden="true" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={enviando}
              className="flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-5 py-3 text-sm font-bold text-background-50 shadow-glow transition-all hover:-translate-y-0.5 hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {enviando ? (
                <i className="ri-loader-4-line animate-spin text-base" aria-hidden="true" />
              ) : (
                <i className="ri-arrow-right-line text-base" aria-hidden="true" />
              )}
              {enviando ? 'Verificando…' : 'Ingresar'}
            </button>

            {error ? (
              <p className="rounded-lg border border-secondary-200 bg-secondary-50 px-3.5 py-3 text-xs leading-relaxed text-secondary-900">
                <i className="ri-error-warning-line mr-1.5 text-sm" aria-hidden="true" />
                {error}
              </p>
            ) : null}
          </form>

          <div className="mt-8 rounded-xl bg-background-100 px-4 py-3">
            <p className="text-[11px] leading-relaxed text-foreground-600">
              <span className="font-bold text-foreground-800">¿Todavía no tenés cuenta?</span> Escribinos a{' '}
              <a href={`mailto:${datosContacto.correo}`} className="cursor-pointer font-semibold text-primary-700">
                {datosContacto.correo}
              </a>{' '}
              o llamá al {datosContacto.telefono} para que la administración te habilite el acceso.
            </p>
          </div>

          <div className="mt-6 border-t border-foreground-950/10 pt-5">
            <p className="text-sm text-foreground-600">
              Horario de atención: <span className="font-semibold text-foreground-800">{datosContacto.horario}</span>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}