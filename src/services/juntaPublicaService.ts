import { supabase } from '@/lib/supabase';
import { aNumero } from '@/lib/format';
import { juntaDirectivaRespaldo, type MiembroJuntaPublico } from '@/mocks/junta';

type Fila = Record<string, unknown>;

function texto(valor: unknown, porDefecto = ''): string {
  return valor === null || valor === undefined ? porDefecto : String(valor);
}

function normalizarMiembros(filas: Fila[]): MiembroJuntaPublico[] {
  return filas
    .map((fila) => {
      const foto = texto(fila.foto_url).trim();
      return {
        id: texto(fila.id),
        nombre: texto(fila.nombre, 'Miembro de la junta'),
        cargo: texto(fila.cargo, 'Junta Directiva'),
        fotoUrl: foto.length > 0 ? foto : null,
        orden: aNumero(fila.orden),
      };
    })
    .sort((a, b) => a.orden - b.orden);
}

/** Integrantes activos de la Junta Directiva (lectura pública de la base). */
export async function listarJuntaPublica(): Promise<MiembroJuntaPublico[]> {
  try {
    const { data, error } = await supabase
      .from('junta_directiva')
      .select('id, nombre, cargo, foto_url, orden')
      .eq('activo', true)
      .order('orden', { ascending: true });

    if (error) throw new Error(error.message);

    const miembros = normalizarMiembros((data ?? []) as Fila[]);
    return miembros.length > 0 ? miembros : juntaDirectivaRespaldo;
  } catch {
    return juntaDirectivaRespaldo;
  }
}