import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { aNumero } from '@/lib/format';

export interface PerfilSesion {
  id: string;
  nombreCompleto: string;
  email: string;
  telefono: string | null;
  direccion: string | null;
  codigoAsociado: string | null;
  externalId: string | null;
  cedula: string | null;
  fechaIngreso: string;
  ahorroAcumulado: number;
  salarioMensual: number;
  estado: string;
}

const ROLES_INTERNOS = ['administrador', 'junta_directiva', 'tesoreria', 'secretaria', 'miembro_comite'];

interface ValorAuth {
  sesion: Session | null;
  usuario: User | null;
  perfil: PerfilSesion | null;
  roles: string[];
  cargandoSesion: boolean;
  cargandoPerfil: boolean;
  errorPerfil: string | null;
  esInterno: boolean;
  tieneRol: (rol: string) => boolean;
  iniciarSesion: (email: string, contrasena: string) => Promise<{ error: string | null }>;
  cerrarSesion: () => Promise<void>;
  recargarPerfil: () => void;
}

const AuthContext = createContext<ValorAuth | undefined>(undefined);

function mapearPerfil(fila: Record<string, unknown>): PerfilSesion {
  return {
    id: String(fila.id),
    nombreCompleto: String(fila.nombre_completo ?? ''),
    email: String(fila.email ?? ''),
    telefono: (fila.telefono as string | null) ?? null,
    direccion: (fila.direccion as string | null) ?? null,
    codigoAsociado: (fila.codigo_asociado as string | null) ?? null,
    externalId: (fila.external_id as string | null) ?? null,
    cedula: (fila.cedula as string | null) ?? null,
    fechaIngreso: String(fila.fecha_ingreso ?? ''),
    ahorroAcumulado: aNumero(fila.ahorro_acumulado),
    salarioMensual: aNumero(fila.salario_mensual),
    estado: String(fila.estado ?? 'activo'),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Session | null>(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);
  const [perfil, setPerfil] = useState<PerfilSesion | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const [cargandoPerfil, setCargandoPerfil] = useState(false);
  const [errorPerfil, setErrorPerfil] = useState<string | null>(null);
  const [refresco, setRefresco] = useState(0);

  useEffect(() => {
    let vigente = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!vigente) return;
        setSesion(data.session ?? null);
      })
      .finally(() => {
        if (vigente) setCargandoSesion(false);
      });

    const { data: suscripcion } = supabase.auth.onAuthStateChange((_evento, sesionActual) => {
      setSesion(sesionActual);
    });

    return () => {
      vigente = false;
      suscripcion.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const usuarioId = sesion?.user?.id;
    if (!usuarioId) {
      setPerfil(null);
      setRoles([]);
      setErrorPerfil(null);
      setCargandoPerfil(false);
      return;
    }

    let vigente = true;
    setCargandoPerfil(true);

    (async () => {
      try {
        const { data, error } = await supabase
          .from('perfiles')
          .select('id, nombre_completo, email, telefono, direccion, codigo_asociado, external_id, cedula, fecha_ingreso, ahorro_acumulado, salario_mensual, estado')
          .eq('auth_user_id', usuarioId)
          .maybeSingle();

        if (error) throw new Error(error.message);
        if (!vigente) return;

        if (!data) {
          setPerfil(null);
          setRoles([]);
          setErrorPerfil(
            'Tu usuario existe, pero todavía no está vinculado a un perfil de asociado. Escribinos para completar el enlace.',
          );
          return;
        }

        const perfilMapeado = mapearPerfil(data as Record<string, unknown>);
        setPerfil(perfilMapeado);
        setErrorPerfil(null);

        try {
          const { data: filasRoles } = await supabase
            .from('perfil_roles')
            .select('rol_id')
            .eq('perfil_id', perfilMapeado.id);

          const rolesIds = ((filasRoles ?? []) as Array<{ rol_id: string }>).map((fila) => fila.rol_id);

          if (rolesIds.length > 0) {
            const { data: filasRolesDetalle } = await supabase.from('roles').select('codigo').in('id', rolesIds);
            if (vigente) {
              setRoles(((filasRolesDetalle ?? []) as Array<{ codigo: string }>).map((fila) => fila.codigo));
            }
          } else if (vigente) {
            setRoles([]);
          }
        } catch {
          if (vigente) setRoles([]);
        }
      } catch (error) {
        if (!vigente) return;
        setPerfil(null);
        setRoles([]);
        setErrorPerfil('No pudimos cargar tu perfil. Revisá tu conexión e intentá de nuevo.');
        console.error('[ASEOLO] Error al cargar el perfil:', error);
      } finally {
        if (vigente) setCargandoPerfil(false);
      }
    })();

    return () => {
      vigente = false;
    };
  }, [sesion?.user?.id, refresco]);

  const iniciarSesion = useCallback(async (email: string, contrasena: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password: contrasena,
    });

    if (error) {
      const mensaje = error.message.toLowerCase();
      if (mensaje.includes('invalid login credentials')) {
        return { error: 'El correo o la contraseña no son correctos. Verificá los datos e intentá otra vez.' };
      }
      if (mensaje.includes('email not confirmed')) {
        return { error: 'Tu correo todavía no está confirmado. Revisá tu bandeja de entrada.' };
      }
      if (mensaje.includes('too many requests')) {
        return { error: 'Demasiados intentos seguidos. Esperá un minuto y volvé a intentar.' };
      }
      return { error: error.message };
    }

    return { error: null };
  }, []);

  const cerrarSesion = useCallback(async () => {
    await supabase.auth.signOut();
    setPerfil(null);
    setRoles([]);
  }, []);

  const recargarPerfil = useCallback(() => setRefresco((valor) => valor + 1), []);

  const tieneRol = useCallback(
    (rol: string) => roles.includes('administrador') || roles.includes(rol),
    [roles],
  );
  const esInterno = useMemo(
    () => roles.some((rol) => ROLES_INTERNOS.includes(rol)) || roles.includes('administrador'),
    [roles],
  );

  const valor = useMemo<ValorAuth>(
    () => ({
      sesion,
      usuario: sesion?.user ?? null,
      perfil,
      roles,
      cargandoSesion,
      cargandoPerfil,
      errorPerfil,
      esInterno,
      tieneRol,
      iniciarSesion,
      cerrarSesion,
      recargarPerfil,
    }),
    [sesion, perfil, roles, cargandoSesion, cargandoPerfil, errorPerfil, esInterno, tieneRol, iniciarSesion, cerrarSesion, recargarPerfil],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth(): ValorAuth {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return contexto;
}