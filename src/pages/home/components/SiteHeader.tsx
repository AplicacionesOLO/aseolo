import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { navegacionPrincipal } from '@/mocks/home';
import { useAuth } from '@/hooks/useAuth';
import { useContenidoPublico } from '@/hooks/useContenidoPublico';
import EnlaceSeccion from '@/components/feature/EnlaceSeccion';

const LOGO_ASEOLO =
  'https://static.readdy.ai/image/96746b7ba583c55b81aa58d37fd022fd/755c35b725719e1952bbe548e35f6a5b.png';

export default function SiteHeader() {
  const [abierto, setAbierto] = useState(false);
  const [conScroll, setConScroll] = useState(false);
  const { sesion } = useAuth();
  const { contacto } = useContenidoPublico();

  const destinoAcceso = sesion ? '/mi/perfil' : '/acceso';
  const etiquetaAcceso = sesion ? 'Mi área de asociado' : 'Acceso de asociados';

  useEffect(() => {
    const alDesplazar = () => setConScroll(window.scrollY > 12);
    alDesplazar();
    window.addEventListener('scroll', alDesplazar, { passive: true });
    return () => window.removeEventListener('scroll', alDesplazar);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="w-full bg-foreground-950 text-background-50">
        <div className="mx-auto flex w-full max-w-shell items-center justify-between gap-4 px-4 py-2 text-[11px] md:px-6">
          <p className="flex items-center gap-2 font-semibold">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-accent-400 text-foreground-950">
              <i className="ri-heart-3-fill text-[9px]" aria-hidden="true" />
            </span>
            <span className="text-accent-300">¡Crecemos juntos!</span>
            <span className="hidden text-background-50/60 sm:inline">
              · {contacto.horario}
            </span>
          </p>
          <div className="flex items-center gap-4">
            <a
              href={`tel:${contacto.telefonoEnlace}`}
              className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap transition-colors hover:text-accent-300"
            >
              <i className="ri-phone-line text-sm" aria-hidden="true" />
              {contacto.telefono}
            </a>
            <span className="hidden h-3 w-px bg-background-50/20 sm:block" aria-hidden="true" />
            <span className="hidden whitespace-nowrap text-background-50/70 sm:inline">
              {contacto.ubicacionCorta}
            </span>
          </div>
        </div>
      </div>

      <div
        className={`w-full border-b bg-background-50/95 backdrop-blur transition-shadow ${
          conScroll ? 'border-foreground-950/10 shadow-soft' : 'border-transparent'
        }`}
      >
        <div className="mx-auto flex w-full max-w-shell items-center justify-between gap-6 px-4 py-3 md:px-6">
          <Link to="/" className="group flex cursor-pointer items-center gap-3">
            <span className="relative flex h-12 w-12 items-center justify-center">
              <span className="absolute inset-0 rounded-2xl bg-background-50 ring-1 ring-foreground-950/10 transition-transform duration-300 group-hover:-rotate-6" aria-hidden="true" />
              <img
                src={LOGO_ASEOLO}
                alt="Logo de ASEOLO, asociación solidarista"
                title="ASEOLO · ¡Crecemos juntos!"
                className="relative h-9 w-9 object-contain"
              />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-heading text-[22px] font-extrabold tracking-tight text-primary-900">ASEOLO</span>
              <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-secondary-600">
                ¡Crecemos juntos!
              </span>
            </span>
          </Link>

          <nav aria-label="Navegación principal" className="hidden items-center gap-1 lg:flex">
            {navegacionPrincipal.map((item) => (
              <EnlaceSeccion
                key={item.etiqueta}
                destino={item.destino}
                className="group relative cursor-pointer whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-semibold text-foreground-700 transition-colors hover:text-primary-800"
              >
                {item.etiqueta}
                <span
                  className="absolute inset-x-3.5 -bottom-0.5 h-[3px] origin-left scale-x-0 rounded-full bg-accent-500 transition-transform duration-300 group-hover:scale-x-100"
                  aria-hidden="true"
                />
              </EnlaceSeccion>
            ))}
            <Link
              to="/seguros"
              className="group relative flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-bold text-primary-800 transition-colors hover:text-primary-950"
            >
              <i className="ri-shield-check-line text-base" aria-hidden="true" />
              Seguros
              <span
                className="absolute inset-x-3.5 -bottom-0.5 h-[3px] origin-left scale-x-0 rounded-full bg-primary-500 transition-transform duration-300 group-hover:scale-x-100"
                aria-hidden="true"
              />
            </Link>
            <Link
              to="/tienda"
              className="group relative flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-bold text-secondary-700 transition-colors hover:text-secondary-900"
            >
              <i className="ri-store-2-line text-base" aria-hidden="true" />
              Tienda de puntos
              <span
                className="absolute inset-x-3.5 -bottom-0.5 h-[3px] origin-left scale-x-0 rounded-full bg-secondary-500 transition-transform duration-300 group-hover:scale-x-100"
                aria-hidden="true"
              />
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to={destinoAcceso}
              className="hidden cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border-2 border-foreground-950/10 px-4 py-2 text-sm font-bold text-foreground-800 transition-all hover:border-primary-500 hover:text-primary-800 md:flex"
            >
              <i className="ri-user-smile-line text-base" aria-hidden="true" />
              {etiquetaAcceso}
            </Link>
            <EnlaceSeccion
              destino="#contacto"
              className="hidden cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-secondary-500 px-5 py-2.5 text-sm font-bold text-background-50 shadow-soft transition-all hover:-translate-y-0.5 hover:bg-secondary-600 sm:flex"
            >
              Quiero asociarme
              <i className="ri-arrow-right-line text-base" aria-hidden="true" />
            </EnlaceSeccion>
            <button
              type="button"
              onClick={() => setAbierto((valor) => !valor)}
              aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={abierto}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-foreground-950/10 text-foreground-800 lg:hidden"
            >
              <i className={abierto ? 'ri-close-line text-xl' : 'ri-menu-line text-xl'} aria-hidden="true" />
            </button>
          </div>
        </div>

        {abierto ? (
          <div className="border-t border-foreground-950/10 bg-background-50 px-4 pb-5 pt-3 lg:hidden">
            <nav aria-label="Navegación móvil" className="flex flex-col">
              {navegacionPrincipal.map((item) => (
                <EnlaceSeccion
                  key={item.etiqueta}
                  destino={item.destino}
                  onClick={() => setAbierto(false)}
                  className="flex cursor-pointer items-center justify-between border-b border-foreground-950/5 py-3 text-sm font-semibold text-foreground-800"
                >
                  {item.etiqueta}
                  <i className="ri-arrow-right-s-line text-base text-primary-600" aria-hidden="true" />
                </EnlaceSeccion>
              ))}
              <Link
                to="/seguros"
                onClick={() => setAbierto(false)}
                className="flex cursor-pointer items-center justify-between border-b border-foreground-950/5 py-3 text-sm font-bold text-primary-800"
              >
                <span className="flex items-center gap-2">
                  <i className="ri-shield-check-line text-base" aria-hidden="true" />
                  Seguros y bienestar
                </span>
                <i className="ri-arrow-right-s-line text-base text-primary-500" aria-hidden="true" />
              </Link>
              <Link
                to="/tienda"
                onClick={() => setAbierto(false)}
                className="flex cursor-pointer items-center justify-between border-b border-foreground-950/5 py-3 text-sm font-bold text-secondary-700"
              >
                <span className="flex items-center gap-2">
                  <i className="ri-store-2-line text-base" aria-hidden="true" />
                  Tienda de puntos
                </span>
                <i className="ri-arrow-right-s-line text-base text-secondary-500" aria-hidden="true" />
              </Link>
            </nav>
            <div className="mt-4 flex flex-col gap-2">
              <Link
                to={destinoAcceso}
                onClick={() => setAbierto(false)}
                className="flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-foreground-950/10 px-4 py-2.5 text-sm font-bold text-foreground-800"
              >
                <i className="ri-user-smile-line text-base" aria-hidden="true" />
                {etiquetaAcceso}
              </Link>
              <EnlaceSeccion
                destino="#contacto"
                onClick={() => setAbierto(false)}
                className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-secondary-500 px-4 py-2.5 text-sm font-bold text-background-50"
              >
                Quiero asociarme
              </EnlaceSeccion>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}