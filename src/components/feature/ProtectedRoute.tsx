import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

interface ProtectedRouteProps {
  children: ReactNode;
  requiereInterno?: boolean;
}

function PantallaCarga({ texto }: { texto: string }) {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-background-50 px-4">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-100">
        <i className="ri-loader-4-line animate-spin text-2xl text-primary-700" aria-hidden="true" />
      </span>
      <p className="text-sm font-semibold text-foreground-600">{texto}</p>
    </div>
  );
}

export default function ProtectedRoute({ children, requiereInterno = false }: ProtectedRouteProps) {
  const { sesion, cargandoSesion, perfil, cargandoPerfil, errorPerfil, esInterno, cerrarSesion } = useAuth();
  const ubicacion = useLocation();

  if (cargandoSesion) return <PantallaCarga texto="Verificando tu sesión…" />;

  if (!sesion) {
    return <Navigate to="/acceso" state={{ desde: ubicacion.pathname }} replace />;
  }

  if (cargandoPerfil) return <PantallaCarga texto="Cargando tus datos de asociado…" />;

  if (!perfil) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background-50 px-4 py-16">
        <div className="w-full max-w-lg rounded-card border-2 border-secondary-200 bg-background-50 p-8 text-center shadow-soft">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary-100">
            <i className="ri-user-unfollow-line text-2xl text-secondary-700" aria-hidden="true" />
          </span>
          <h1 className="mt-5 font-heading text-2xl font-bold text-foreground-950">Perfil no vinculado</h1>
          <p className="mt-3 text-sm leading-relaxed text-foreground-600">
            {errorPerfil ??
              'Tu usuario existe, pero todavía no está vinculado a un perfil de asociado. Escribinos para completar el enlace.'}
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <a
              href="mailto:aseolo@ologistics.com"
              className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-5 py-2.5 text-sm font-bold text-background-50"
            >
              <i className="ri-mail-send-line text-base" aria-hidden="true" />
              Escribir a ASEOLO
            </a>
            <button
              type="button"
              onClick={() => {
                void cerrarSesion();
              }}
              className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-foreground-950/10 px-5 py-2.5 text-sm font-bold text-foreground-800"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (requiereInterno && !esInterno) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background-50 px-4 py-16">
        <div className="w-full max-w-lg rounded-card border-2 border-foreground-950/10 bg-background-50 p-8 text-center shadow-soft">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-foreground-100">
            <i className="ri-lock-2-line text-2xl text-foreground-700" aria-hidden="true" />
          </span>
          <h1 className="mt-5 font-heading text-2xl font-bold text-foreground-950">Acceso reservado</h1>
          <p className="mt-3 text-sm leading-relaxed text-foreground-600">
            Esta sección es solo para la administración de ASEOLO.
          </p>
          <Link
            to="/mi/perfil"
            className="mt-6 inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-5 py-2.5 text-sm font-bold text-background-50"
          >
            Volver a mi área
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}