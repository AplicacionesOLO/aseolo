import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { inicialesDe } from '@/lib/format';

const LOGO_ASEOLO =
  'https://static.readdy.ai/image/96746b7ba583c55b81aa58d37fd022fd/755c35b725719e1952bbe548e35f6a5b.png';

interface EnlaceAdmin {
  ruta: string;
  etiqueta: string;
  icono: string;
  descripcion: string;
}

const grupos: Array<{ titulo: string; enlaces: EnlaceAdmin[] }> = [
  {
    titulo: 'General',
    enlaces: [{ ruta: '/admin', etiqueta: 'Tablero', icono: 'ri-dashboard-line', descripcion: 'Resumen operativo' }],
  },
  {
    titulo: 'Comunicación',
    enlaces: [
      { ruta: '/admin/contenido', etiqueta: 'Contenido', icono: 'ri-article-line', descripcion: 'Beneficios, convenios y noticias' },
      { ruta: '/admin/mensajes', etiqueta: 'Mensajes', icono: 'ri-mail-line', descripcion: 'Bandeja de contacto' },
    ],
  },
  {
    titulo: 'Gobernanza',
    enlaces: [
      { ruta: '/admin/minutas', etiqueta: 'Minutas', icono: 'ri-book-open-line', descripcion: 'Actas de junta' },
      { ruta: '/admin/sesiones', etiqueta: 'Sesiones', icono: 'ri-calendar-event-line', descripcion: 'Agenda y acuerdos' },
      { ruta: '/admin/tareas', etiqueta: 'Tareas', icono: 'ri-layout-column-line', descripcion: 'Backlog del equipo' },
    ],
  },
  {
    titulo: 'Operación',
    enlaces: [
      { ruta: '/admin/creditos', etiqueta: 'Créditos', icono: 'ri-wallet-3-line', descripcion: 'Bandeja y aprobaciones' },
      { ruta: '/admin/tienda', etiqueta: 'Tienda y puntos', icono: 'ri-store-3-line', descripcion: 'Catálogo y canjes' },
      { ruta: '/admin/configuracion', etiqueta: 'Configuración', icono: 'ri-settings-4-line', descripcion: 'Usuarios, roles y reglas' },
    ],
  },
];

export default function AdminLayout() {
  const { perfil, roles, cerrarSesion } = useAuth();
  const navegar = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const salir = async () => {
    await cerrarSesion();
    navegar('/acceso', { replace: true });
  };

  return (
    <div className="flex min-h-screen w-full bg-background-100">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-foreground-950/10 bg-foreground-950 text-background-50 lg:flex">
        <div className="flex items-center gap-3 border-b border-background-50/10 px-5 py-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-background-50">
            <img src={LOGO_ASEOLO} alt="Logo de ASEOLO" title="ASEOLO" className="h-8 w-8 object-contain" />
          </span>
          <div className="leading-none">
            <p className="font-heading text-lg font-extrabold tracking-tight">ASEOLO</p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-accent-400">Panel interno</p>
          </div>
        </div>

        <nav aria-label="Navegación del panel" className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
          {grupos.map((grupo) => (
            <div key={grupo.titulo}>
              <p className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-background-50/40">{grupo.titulo}</p>
              <div className="mt-2 space-y-1">
                {grupo.enlaces.map((enlace) => (
                  <NavLink
                    key={enlace.ruta}
                    to={enlace.ruta}
                    end={enlace.ruta === '/admin'}
                    className={({ isActive }) =>
                      `group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                        isActive ? 'bg-background-50/10 text-background-50' : 'text-background-50/65 hover:bg-background-50/5 hover:text-background-50'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            isActive ? 'bg-accent-400 text-foreground-950' : 'bg-background-50/5 text-background-50/70'
                          }`}
                        >
                          <i className={`${enlace.icono} text-base`} aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-tight">{enlace.etiqueta}</span>
                          <span className="mt-0.5 block truncate text-[11px] text-background-50/40">{enlace.descripcion}</span>
                        </span>
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-background-50/10 px-4 py-4">
          <div className="flex items-center gap-2 rounded-xl bg-background-50/5 px-3 py-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-400 text-[11px] font-extrabold text-foreground-950">
              {inicialesDe(perfil?.nombreCompleto ?? 'Equipo ASEOLO')}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold">{perfil?.nombreCompleto ?? 'Equipo ASEOLO'}</p>
              <p className="truncate text-[10px] text-background-50/50">{roles.join(' · ') || 'Sin rol asignado'}</p>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <Link
              to="/"
              className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-background-50/15 px-2 py-2 text-[11px] font-bold text-background-50/80 transition-colors hover:border-background-50/30 hover:text-background-50"
            >
              <i className="ri-external-link-line text-sm" aria-hidden="true" />
              Ver sitio
            </Link>
            <button
              type="button"
              onClick={() => {
                void salir();
              }}
              className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-secondary-500 px-2 py-2 text-[11px] font-bold text-background-50 transition-colors hover:bg-secondary-600"
            >
              <i className="ri-logout-box-r-line text-sm" aria-hidden="true" />
              Salir
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex w-full items-center justify-between gap-3 border-b border-foreground-950/10 bg-background-50/95 px-4 py-3 backdrop-blur lg:hidden">
          <Link to="/admin" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-background-50 ring-1 ring-foreground-950/10">
              <img src={LOGO_ASEOLO} alt="Logo de ASEOLO" title="ASEOLO" className="h-6 w-6 object-contain" />
            </span>
            <span className="font-heading text-base font-extrabold text-primary-900">Panel ASEOLO</span>
          </Link>
          <button
            type="button"
            onClick={() => setMenuAbierto((valor) => !valor)}
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuAbierto}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-foreground-950/10 text-foreground-800"
          >
            <i className={menuAbierto ? 'ri-close-line text-xl' : 'ri-menu-line text-xl'} aria-hidden="true" />
          </button>
        </header>

        {menuAbierto ? (
          <div className="border-b border-foreground-950/10 bg-background-50 px-4 py-4 lg:hidden">
            <nav aria-label="Navegación del panel en móvil" className="flex flex-col gap-1">
              {grupos.flatMap((grupo) => grupo.enlaces).map((enlace) => (
                <NavLink
                  key={enlace.ruta}
                  to={enlace.ruta}
                  end={enlace.ruta === '/admin'}
                  onClick={() => setMenuAbierto(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                      isActive ? 'bg-primary-100 text-primary-800' : 'text-foreground-700'
                    }`
                  }
                >
                  <i className={`${enlace.icono} text-base`} aria-hidden="true" />
                  {enlace.etiqueta}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={() => {
                  void salir();
                }}
                className="mt-2 flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-secondary-700"
              >
                <i className="ri-logout-box-r-line text-base" aria-hidden="true" />
                Cerrar sesión
              </button>
            </nav>
          </div>
        ) : null}

        <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-9">
          <div className="mx-auto w-full max-w-[1200px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}