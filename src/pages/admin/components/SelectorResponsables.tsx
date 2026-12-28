import { useMemo, useState } from 'react';
import { inicialesDe } from '@/lib/format';

export interface OpcionResponsable {
  id: string;
  nombreCompleto: string;
}

/**
 * Permite elegir uno o varios responsables para una tarea.
 * Se usa tanto en el tablero de tareas como al convertir acuerdos en tareas.
 */
export default function SelectorResponsables({
  valor,
  opciones,
  onChange,
}: {
  valor: string[];
  opciones: OpcionResponsable[];
  onChange: (seleccionados: string[]) => void;
}) {
  const [busqueda, setBusqueda] = useState('');

  const seleccionados = useMemo(
    () => valor.map((id) => opciones.find((opcion) => opcion.id === id)).filter((opcion): opcion is OpcionResponsable => Boolean(opcion)),
    [valor, opciones],
  );

  const filtradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return opciones;
    return opciones.filter((opcion) => opcion.nombreCompleto.toLowerCase().includes(texto));
  }, [busqueda, opciones]);

  const alternar = (id: string) => {
    if (valor.includes(id)) {
      onChange(valor.filter((actual) => actual !== id));
      return;
    }
    onChange([...valor, id]);
  };

  return (
    <div className="rounded-xl border-2 border-foreground-950/10 bg-background-50">
      <div className="flex flex-col gap-2 border-b border-foreground-950/10 p-2.5">
        <div className="relative">
          <i className="ri-search-line pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-foreground-400" aria-hidden="true" />
          <input
            type="search"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Buscar persona…"
            className="w-full box-border rounded-full border border-foreground-950/10 bg-background-100 py-1.5 pl-8 pr-3 text-xs text-foreground-900 outline-none focus:border-primary-500"
          />
        </div>

        {seleccionados.length === 0 ? (
          <p className="px-1 text-[11px] font-semibold text-foreground-500">Sin responsables asignados: podés elegir varios.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {seleccionados.map((persona) => (
              <span key={persona.id} className="flex items-center gap-1 rounded-full bg-primary-100 py-0.5 pl-1 pr-1.5 text-[11px] font-bold text-primary-900">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-[8px] font-extrabold text-background-50">
                  {inicialesDe(persona.nombreCompleto)}
                </span>
                <span className="max-w-[9rem] truncate">{persona.nombreCompleto}</span>
                <button
                  type="button"
                  onClick={() => alternar(persona.id)}
                  aria-label={`Quitar a ${persona.nombreCompleto}`}
                  className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-primary-700 hover:bg-primary-200"
                >
                  <i className="ri-close-line text-xs" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="max-h-44 overflow-y-auto p-1.5">
        {filtradas.length === 0 ? (
          <p className="px-2 py-3 text-center text-[11px] text-foreground-400">No encontramos a nadie con ese nombre.</p>
        ) : (
          <ul className="space-y-0.5">
            {filtradas.map((persona) => {
              const activo = valor.includes(persona.id);
              return (
                <li key={persona.id}>
                  <button
                    type="button"
                    onClick={() => alternar(persona.id)}
                    className={`flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors ${
                      activo ? 'bg-primary-50' : 'hover:bg-background-100'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 ${
                        activo ? 'border-primary-600 bg-primary-600 text-background-50' : 'border-foreground-950/20 bg-background-50'
                      }`}
                    >
                      {activo ? <i className="ri-check-line text-[10px]" aria-hidden="true" /> : null}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-xs font-semibold text-foreground-800">{persona.nombreCompleto}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-foreground-950/10 px-2.5 py-1.5">
        <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-foreground-500">
          {valor.length === 0 ? 'Ninguno' : `${valor.length} ${valor.length === 1 ? 'responsable' : 'responsables'}`}
        </span>
        {valor.length > 0 ? (
          <button
            type="button"
            onClick={() => onChange([])}
            className="cursor-pointer whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold text-secondary-700 hover:bg-secondary-50"
          >
            Quitar todos
          </button>
        ) : null}
      </div>
    </div>
  );
}