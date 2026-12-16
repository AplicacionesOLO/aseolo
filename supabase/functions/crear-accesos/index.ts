import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const DOMINIO = 'aseolo.cr';
const LOTE_POR_DEFECTO = 25;
const LOTE_MAXIMO = 50;

function responder(cuerpo: unknown, estado = 200) {
  return new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
}

/**
 * La contraseña inicial son "los últimos 5 dígitos de la cédula".
 * Supabase exige un mínimo de 6 caracteres, por eso se completa con
 * ceros a la izquierda hasta llegar a 6 (30509 -> 030509).
 */
function claveDeCedula(cedula: string) {
  const digitos = String(cedula ?? '').replace(/\D/g, '');
  if (!digitos) return '';
  return digitos.slice(-5).padStart(6, '0');
}

/**
 * El usuario de acceso es el número de ficha convertido en correo interno.
 * Ejemplo: ficha 0045 -> 0045@aseolo.cr
 */
function correoDeFicha(ficha: string) {
  const limpio = String(ficha ?? '').replace(/[^0-9a-z]/gi, '').toLowerCase();
  return limpio ? `${limpio}@${DOMINIO}` : '';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return responder({ error: 'Metodo no permitido.' }, 405);

  const url = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!url || !anonKey || !serviceKey) {
    return responder({ error: 'La funcion no tiene configuradas las claves del proyecto.' }, 500);
  }

  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return responder({ error: 'Falta la sesion del usuario.' }, 401);

  const clienteSesion = createClient(url, anonKey, { auth: { persistSession: false } });
  const { data: usuario, error: errorUsuario } = await clienteSesion.auth.getUser(token);
  if (errorUsuario || !usuario?.user) return responder({ error: 'La sesion no es valida.' }, 401);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });

  const { data: perfilSolicitante } = await admin
    .from('perfiles')
    .select('id')
    .eq('auth_user_id', usuario.user.id)
    .maybeSingle();

  if (!perfilSolicitante) {
    return responder({ error: 'Tu usuario no tiene un perfil de asociado vinculado.' }, 403);
  }

  const { data: rolesSolicitante } = await admin
    .from('perfil_roles')
    .select('roles(codigo)')
    .eq('perfil_id', perfilSolicitante.id);

  const roles = ((rolesSolicitante ?? []) as Array<{ roles?: { codigo?: string } | null }>).map(
    (fila) => fila.roles?.codigo ?? '',
  );

  if (!roles.includes('administrador')) {
    return responder({ error: 'Solo la administracion puede crear accesos.' }, 403);
  }

  let limite = LOTE_POR_DEFECTO;
  try {
    const cuerpo = await req.json();
    if (cuerpo && typeof cuerpo.limite === 'number' && Number.isFinite(cuerpo.limite)) {
      limite = Math.min(Math.max(Math.trunc(cuerpo.limite), 1), LOTE_MAXIMO);
    }
  } catch {
    limite = LOTE_POR_DEFECTO;
  }

  const mapaCorreos = new Map<string, string>();
  for (let pagina = 1; pagina <= 10; pagina += 1) {
    const { data: lista, error: errorLista } = await admin.auth.admin.listUsers({ page: pagina, perPage: 200 });
    if (errorLista) return responder({ error: errorLista.message }, 500);
    for (const cuenta of lista.users) {
      if (cuenta.email) mapaCorreos.set(cuenta.email.toLowerCase(), cuenta.id);
    }
    if (lista.users.length < 200) break;
  }

  const { data: pendientes, error: errorPendientes } = await admin
    .from('perfiles')
    .select('id, email, codigo_asociado, nombre_completo, cedula')
    .is('auth_user_id', null)
    .order('codigo_asociado', { ascending: true })
    .limit(limite);

  if (errorPendientes) return responder({ error: errorPendientes.message }, 500);

  const errores: string[] = [];
  let creados = 0;
  let enlazados = 0;

  for (const perfil of pendientes ?? []) {
    const ficha = String(perfil.codigo_asociado ?? '').trim();
    const cedula = String(perfil.cedula ?? '').trim();
    const correo = correoDeFicha(ficha);

    if (!ficha) {
      errores.push(perfil.nombre_completo + ': no tiene numero de ficha.');
      continue;
    }
    if (!cedula) {
      errores.push(perfil.nombre_completo + ': no tiene cedula registrada.');
      continue;
    }
    if (!correo) {
      errores.push(perfil.nombre_completo + ': la ficha no es valida para generar el usuario.');
      continue;
    }

    let idCuenta = mapaCorreos.get(correo) ?? null;

    if (!idCuenta) {
      const { data: creada, error: errorCrear } = await admin.auth.admin.createUser({
        email: correo,
        password: claveDeCedula(cedula),
        email_confirm: true,
        user_metadata: {
          nombre_completo: perfil.nombre_completo,
          codigo_asociado: ficha,
        },
      });

      if (errorCrear || !creada?.user) {
        errores.push(perfil.nombre_completo + ' (' + correo + '): ' + (errorCrear?.message ?? 'error al crear la cuenta'));
        continue;
      }

      idCuenta = creada.user.id;
      mapaCorreos.set(correo, idCuenta);
      creados += 1;
    } else {
      enlazados += 1;
    }

    const { error: errorVinculo } = await admin
      .from('perfiles')
      .update({ auth_user_id: idCuenta, updated_at: new Date().toISOString() })
      .eq('id', perfil.id);

    if (errorVinculo) {
      errores.push(perfil.nombre_completo + ': ' + errorVinculo.message);
    }
  }

  const { count } = await admin
    .from('perfiles')
    .select('id', { count: 'exact', head: true })
    .is('auth_user_id', null);

  return responder({
    procesados: (pendientes ?? []).length,
    creados,
    enlazados,
    errores,
    restantes: count ?? 0,
    dominio: DOMINIO,
  });
});
