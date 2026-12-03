import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { inicialesDe } from '@/lib/format';

const LOGO_ASEOLO =
  'https://static.readdy.ai/image/96746b7ba583c55b81aa58d37fd022fd/755c35b725719e1952bbe548e35f6a5b.png';

const secciones = [
  { ruta: '/mi/perfil', etiqueta: 'Mi perfil', icono: 'ri-user-3-line' },
  { ruta: '/mi/beneficios', etiqueta: 'Beneficios y convenios', icono: 'ri-gift-line' },
  { ruta: '/mi/tienda', etiqueta: 'Mis puntos', icono: 'ri-trophy-line' },
  { ruta: '/mi/calculadora', etiqueta: 'Calculadora de crédito', icono: 'ri-calculator-line' },
  { ruta: '/mi/solicitudes', etiqueta: 'Mis solicitudes', icono: 'ri-file-list-3-line' },
];

export default function AsociadoLayout() {
  const { perfil, cerrarSesion, esInterno } = useAuth();
  const navegar = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const salir = async () => {
    await cerrarSesion();
    navegar('/acceso', { replace: true });
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background-100">
      <header className="sticky top-0 z-40 w-full border-b border-foreground-950/10 bg-background-50/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-shell items-center justify-between gap-4 px-4 py-3 md:px-6">
          <Link to="/" className="flex cursor-pointer items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-background-50 ring-1 ring-foreground-950/10">
              <img src={LOGO_ASEOLO} alt="Logo de ASEOLO" title="ASEOLO" className="h-8 w-8 object-contain" />
            </span>
            <span className="hidden flex-col leading-none sm:flex">
              <span className="font-heading text-lg font-extrabold tracking-tight text-primary-900">ASEOLO</span>
              <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-secondary-600">
                Área de asociados
              </span>
            </span>
          </Link>

          <nav aria-label="Secciones del área de asociados" className="hidden items-center gap-1 lg:flex">
            {secciones.map((seccion) => (
              <NavLink
                key={seccion.ruta}
                to={seccion.ruta}
                className={({ isActive }) =>
                  `flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-primary-100 text-primary-800'
                      : 'text-foreground-600 hover:bg-background-100 hover:text-foreground-900'
                  }`
                }
              >
                <i className={`${seccion.icono} text-base`} aria-hidden="true" />
                {seccion.etiqueta}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {esInterno ? (
              <Link
                to="/admin"
                className="hidden cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-primary-600 px-3.5 py-2 text-xs font-bold text-background-50 transition-colors hover:bg-primary-700 sm:flex"
              >
                <i className="ri-dashboard-3-line text-base" aria-hidden="true" />
                Panel administrativo
              </Link>
            ) : null}
            <div className="hidden items-center gap-2 rounded-full border border-foreground-950/10 py-1 pl-1 pr-3 md:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-100 text-[11px] font-extrabold text-accent-800">
                {inicialesDe(perfil?.nombreCompleto ?? 'Asociado ASEOLO')}
              </span>
              <span className="max-w-[150px] truncate text-xs font-bold text-foreground-800">
                {perfil?.nombreCompleto}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                void salir();
              }}
              className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-foreground-950/10 px-3.5 py-2 text-xs font-bold text-foreground-700 transition-colors hover:border-secondary-400 hover:text-secondary-700"
            >
              <i className="ri-logout-box-r-line text-base" aria-hidden="true" />
              <span className="hidden sm:inline">Salir</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuAbierto((valor) => !valor)}
              aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={menuAbierto}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-foreground-950/10 text-foreground-800 lg:hidden"
            >
              <i className={menuAbierto ? 'ri-close-line text-lg' : 'ri-menu-line text-lg'} aria-hidden="true" />
            </button>
          </div>
        </div>

        {menuAbierto ? (
          <div className="border-t border-foreground-950/10 bg-background-50 px-4 pb-4 pt-2 lg:hidden">
            <nav aria-label="Secciones del área de asociados en móvil" className="flex flex-col">
              {secciones.map((seccion) => (
                <NavLink
                  key={seccion.ruta}
                  to={seccion.ruta}
                  onClick={() => setMenuAbierto(false)}
                  className={({ isActive }) =>
                    `flex cursor-pointer items-center justify-between border-b border-foreground-950/5 py-3 text-sm font-semibold ${
                      isActive ? 'text-primary-800' : 'text-foreground-700'
                    }`
                  }
                >
                  <span className="flex items-center gap-2">
                    <i className={`${seccion.icono} text-base`} aria-hidden="true" />
                    {seccion.etiqueta}
                  </span>
                  <i className="ri-arrow-right-s-line text-base text-foreground-400" aria-hidden="true" />
                </NavLink>
              ))}
              {esInterno ? (
                <Link
                  to="/admin"
                  onClick={() => setMenuAbierto(false)}
                  className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-full bg-primary-600 px-4 py-2.5 text-sm font-bold text-background-50"
                >
                  <i className="ri-dashboard-3-line text-base" aria-hidden="true" />
                  Ir al panel administrativo
                </Link>
              ) : null}
            </nav>
          </div>
        ) : null}
      </header>

      <main className="mx-auto w-full max-w-shell flex-1 px-4 py-8 md:px-6 md:py-10">
        <Outlet />
      </main>

      <footer className="w-full border-t border-foreground-950/10 bg-background-50">
        <div className="mx-auto flex w-full max-w-shell flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-foreground-500 sm:flex-row md:px-6">
          <p>Asociación Solidarista ASEOLO · ¡Crecemos juntos!</p>
          <p className="flex items-center gap-1.5">
            <i className="ri-shield-check-line text-sm text-accent-600" aria-hidden="true" />
            Tus datos solo son visibles para vos y la administración
          </p>
        </div>
      </footer>
    </div>
  );
}