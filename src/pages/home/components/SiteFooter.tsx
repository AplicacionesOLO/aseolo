import { Link } from 'react-router-dom';
import { navegacionPrincipal } from '@/mocks/home';
import { useContenidoPublico } from '@/hooks/useContenidoPublico';
import EnlaceSeccion from '@/components/feature/EnlaceSeccion';

const LOGO_ASEOLO =
  'https://static.readdy.ai/image/96746b7ba583c55b81aa58d37fd022fd/755c35b725719e1952bbe548e35f6a5b.png';

const redes = [
  { icono: 'ri-facebook-fill', etiqueta: 'Facebook', color: 'hover:bg-primary-600' },
  { icono: 'ri-instagram-line', etiqueta: 'Instagram', color: 'hover:bg-secondary-500' },
  { icono: 'ri-whatsapp-line', etiqueta: 'WhatsApp', color: 'hover:bg-accent-500' },
];

const enlacesInstitucionales = [
  { etiqueta: 'Junta directiva', destino: '#junta' },
  { etiqueta: 'Calculadora de ahorro', destino: '#ahorro' },
  { etiqueta: 'Beneficios', destino: '#beneficios' },
  { etiqueta: 'Convenios', destino: '#convenios' },
  { etiqueta: 'Noticias', destino: '#noticias' },
  { etiqueta: 'Contacto', destino: '#contacto' },
];

export default function SiteFooter() {
  const anioActual = new Date().getFullYear();
  const { contacto } = useContenidoPublico();

  return (
    <footer className="w-full bg-background-100">
      <div className="mx-auto w-full max-w-shell px-4 pt-12 md:px-6">
        <div className="relative overflow-hidden rounded-[1.75rem] bg-primary-600 p-7 text-background-50 md:p-10">
          <div
            className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-accent-400/40 blur-2xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-secondary-500/40 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent-300">¡Crecemos juntos!</p>
              <h2 className="mt-2 font-heading text-2xl font-extrabold leading-tight text-balance md:text-[2.1rem]">
                Sumate a la comunidad que ahorra, crece y se apoya.
              </h2>
              <p className="mt-2 text-sm text-background-50/85">
                Asociarte toma menos de diez minutos y podés hacerlo en línea o en la oficina.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <EnlaceSeccion
                destino="#contacto"
                className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-background-50 px-6 py-3 text-sm font-bold text-primary-800 transition-transform hover:-translate-y-0.5"
              >
                Quiero asociarme
                <i className="ri-arrow-right-line text-base" aria-hidden="true" />
              </EnlaceSeccion>
              <Link
                to="/acceso"
                className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-background-50/40 px-6 py-3 text-sm font-bold text-background-50 transition-colors hover:bg-background-50/10"
              >
                Ya soy asociado
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-shell px-4 py-12 md:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-background-50">
                <img
                  src={LOGO_ASEOLO}
                  alt="Logo de ASEOLO"
                  title="ASEOLO · ¡Crecemos juntos!"
                  className="h-8 w-8 object-contain"
                />
              </span>
              <div className="flex flex-col leading-none">
                <span className="font-heading text-lg font-extrabold text-foreground-950">ASEOLO</span>
                <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-secondary-600">
                  ¡Crecemos juntos!
                </span>
              </div>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-foreground-600">
              Ahorro, crédito y bienestar para las personas asociadas y su familia desde hace más de una década.
            </p>
            <div className="mt-5 flex gap-2">
              {redes.map((red) => (
                <button
                  key={red.etiqueta}
                  type="button"
                  aria-label={red.etiqueta}
                  className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-background-50 text-foreground-700 transition-colors hover:text-background-50 ${red.color}`}
                >
                  <i className={`${red.icono} text-base`} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="label-caps text-[10px] text-foreground-500">Navegación</h2>
            <ul className="mt-4 space-y-2.5">
              {navegacionPrincipal.map((item) => (
                <li key={item.etiqueta}>
                  <EnlaceSeccion
                    destino={item.destino}
                    className="cursor-pointer text-sm font-medium text-foreground-700 transition-colors hover:text-primary-700"
                  >
                    {item.etiqueta}
                  </EnlaceSeccion>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="label-caps text-[10px] text-foreground-500">Asociados</h2>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link
                  to="/acceso"
                  className="cursor-pointer text-sm font-medium text-foreground-700 transition-colors hover:text-primary-700"
                >
                  Ingresar al área de asociados
                </Link>
              </li>
              <li>
                <Link
                  to="/seguros"
                  className="cursor-pointer text-sm font-medium text-foreground-700 transition-colors hover:text-primary-700"
                >
                  Seguros y bienestar
                </Link>
              </li>
              {enlacesInstitucionales.map((enlace) => (
                <li key={enlace.etiqueta}>
                  <EnlaceSeccion
                    destino={enlace.destino}
                    className="cursor-pointer text-sm font-medium text-foreground-700 transition-colors hover:text-primary-700"
                  >
                    {enlace.etiqueta}
                  </EnlaceSeccion>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="label-caps text-[10px] text-foreground-500">Oficina</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-foreground-700">
              <li className="leading-relaxed">{contacto.direccion}</li>
              <li>
                <a
                  href={`tel:${contacto.telefonoEnlace}`}
                  className="cursor-pointer transition-colors hover:text-primary-700"
                >
                  {contacto.telefono}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${contacto.correo}`}
                  className="cursor-pointer transition-colors hover:text-primary-700"
                >
                  {contacto.correo}
                </a>
              </li>
              <li className="text-foreground-500">{contacto.horario}</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-foreground-950/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-foreground-500">
            © {anioActual} {contacto.nombreOficial}. Todos los derechos reservados.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-foreground-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-accent-500" aria-hidden="true" />
              {contacto.ubicacionCorta}, Costa Rica
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-primary-500" aria-hidden="true" />
              Moneda: colones (CRC)
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}