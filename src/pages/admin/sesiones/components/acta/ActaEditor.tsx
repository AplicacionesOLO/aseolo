import type { ActaAsistente, ActaEstructura, ActaFirma, ActaPunto } from '@/services/adminActasService';
import { AreaTexto, BotonSecundario, Campo, Entrada } from '@/pages/admin/components/ui';

export default function ActaEditor({
  estructura,
  asistentes,
  onChange,
  onAsistentesChange,
}: {
  estructura: ActaEstructura;
  asistentes: ActaAsistente[];
  onChange: (siguiente: ActaEstructura) => void;
  onAsistentesChange: (siguiente: ActaAsistente[]) => void;
}) {
  const cambiar = (parcial: Partial<ActaEstructura>) => onChange({ ...estructura, ...parcial });

  const cambiarPunto = (indice: number, parcial: Partial<ActaPunto>) => {
    cambiar({ ordenDia: estructura.ordenDia.map((punto, posicion) => (posicion === indice ? { ...punto, ...parcial } : punto)) });
  };

  const cambiarFirma = (indice: number, parcial: Partial<ActaFirma>) => {
    cambiar({ firmas: estructura.firmas.map((firma, posicion) => (posicion === indice ? { ...firma, ...parcial } : firma)) });
  };

  const cambiarAsistente = (indice: number, parcial: Partial<ActaAsistente>) => {
    onAsistentesChange(asistentes.map((persona, posicion) => (posicion === indice ? { ...persona, ...parcial } : persona)));
  };

  const quitarPunto = (indice: number) => {
    cambiar({ ordenDia: estructura.ordenDia.filter((_, posicion) => posicion !== indice) });
  };

  const agregarPunto = () => {
    cambiar({ ordenDia: [...estructura.ordenDia, { titulo: '', desarrollo: '', acuerdo: '' }] });
  };

  const quitarFirma = (indice: number) => {
    cambiar({ firmas: estructura.firmas.filter((_, posicion) => posicion !== indice) });
  };

  const agregarFirma = () => {
    cambiar({ firmas: [...estructura.firmas, { cargo: '', nombre: '' }] });
  };

  const presentes = asistentes.filter((persona) => persona.presente).length;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo etiqueta="Número de acta">
          <Entrada value={estructura.numero} onChange={(evento) => cambiar({ numero: evento.target.value })} placeholder="14-2026" />
        </Campo>
        <Campo etiqueta="Tipo de reunión">
          <Entrada value={estructura.tipoReunion} onChange={(evento) => cambiar({ tipoReunion: evento.target.value })} placeholder="REUNIÓN ORDINARIA" />
        </Campo>
      </div>

      <Campo etiqueta="Párrafo de apertura" ayuda="Ciudad, fecha y hora en letras, tipo de sesión y convocatoria.">
        <AreaTexto rows={5} value={estructura.encabezado} onChange={(evento) => cambiar({ encabezado: evento.target.value })} />
      </Campo>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-foreground-600">Lista de asistencia</h3>
          <span className="whitespace-nowrap rounded-full bg-background-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-foreground-600">
            {presentes} presente{presentes === 1 ? '' : 's'} de {asistentes.length}
          </span>
        </div>

        {asistentes.length === 0 ? (
          <p className="rounded-xl border border-dashed border-foreground-950/15 bg-background-50 px-3 py-4 text-center text-xs text-foreground-500">
            Esta sesión no tiene personas registradas. Cargalas en la pestaña Asistencia y volvé a generar el acta.
          </p>
        ) : (
          <div className="space-y-2">
            {asistentes.map((persona, indice) => (
              <div key={`asistente-${indice}`} className="grid min-w-0 items-center gap-2 rounded-xl border border-foreground-950/10 bg-background-50 p-2.5 sm:grid-cols-[auto_1fr_1fr]">
                <button
                  type="button"
                  onClick={() => cambiarAsistente(indice, { presente: !persona.presente })}
                  aria-pressed={persona.presente}
                  aria-label={persona.presente ? `Marcar ausente a ${persona.nombre || 'esta persona'}` : `Marcar presente a ${persona.nombre || 'esta persona'}`}
                  className={`flex h-9 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full px-3 text-[11px] font-bold transition-colors ${
                    persona.presente
                      ? 'bg-accent-600 text-background-50 hover:bg-accent-700'
                      : 'bg-background-200 text-foreground-600 hover:bg-background-300'
                  }`}
                >
                  <i className={persona.presente ? 'ri-check-line text-sm' : 'ri-close-line text-sm'} aria-hidden="true" />
                  {persona.presente ? 'Presente' : 'Ausente'}
                </button>
                <Entrada
                  value={persona.nombre}
                  onChange={(evento) => cambiarAsistente(indice, { nombre: evento.target.value })}
                  placeholder="Nombre y apellidos"
                  aria-label={`Nombre de la persona ${indice + 1}`}
                />
                <Entrada
                  value={persona.cargo}
                  onChange={(evento) => cambiarAsistente(indice, { cargo: evento.target.value })}
                  placeholder="Cargo"
                  aria-label={`Cargo de la persona ${indice + 1}`}
                />
              </div>
            ))}
          </div>
        )}

        <p className="text-[11px] leading-relaxed text-foreground-500">
          En el acta solo se imprimen las personas marcadas como presentes, en este mismo orden. Los invitados aparecen en su propio bloque.
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-foreground-600">Orden del día</h3>
          <BotonSecundario type="button" icono="ri-add-line" onClick={agregarPunto} className="!px-3 !py-1.5 !text-[11px]">
            Agregar punto
          </BotonSecundario>
        </div>

        {estructura.ordenDia.length === 0 ? (
          <p className="rounded-xl border border-dashed border-foreground-950/15 bg-background-50 px-3 py-4 text-center text-xs text-foreground-500">
            El acta no tiene puntos todavía.
          </p>
        ) : (
          estructura.ordenDia.map((punto, indice) => (
            <div key={`punto-${indice}`} className="min-w-0 rounded-xl border border-foreground-950/10 bg-background-50 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-foreground-500">Punto {indice + 1}</p>
                <button
                  type="button"
                  onClick={() => quitarPunto(indice)}
                  aria-label={`Quitar el punto ${indice + 1}`}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-secondary-700 transition-colors hover:bg-secondary-100"
                >
                  <i className="ri-delete-bin-line text-sm" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-2 space-y-2.5">
                <Entrada value={punto.titulo} onChange={(evento) => cambiarPunto(indice, { titulo: evento.target.value })} placeholder="Título del punto" />
                <AreaTexto
                  rows={3}
                  value={punto.desarrollo}
                  onChange={(evento) => cambiarPunto(indice, { desarrollo: evento.target.value })}
                  placeholder="Desarrollo de lo discutido"
                />
                <AreaTexto
                  rows={2}
                  value={punto.acuerdo}
                  onChange={(evento) => cambiarPunto(indice, { acuerdo: evento.target.value })}
                  placeholder="Acuerdo adoptado (opcional)"
                />
              </div>
            </div>
          ))
        )}
      </div>

      <Campo etiqueta="Párrafo de cierre" ayuda="Hora de finalización en letras.">
        <AreaTexto rows={3} value={estructura.cierre} onChange={(evento) => cambiar({ cierre: evento.target.value })} />
      </Campo>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-foreground-600">Firmas</h3>
          <BotonSecundario type="button" icono="ri-add-line" onClick={agregarFirma} className="!px-3 !py-1.5 !text-[11px]">
            Agregar firma
          </BotonSecundario>
        </div>

        {estructura.firmas.map((firma, indice) => (
          <div key={`firma-${indice}`} className="grid min-w-0 gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <Entrada value={firma.cargo} onChange={(evento) => cambiarFirma(indice, { cargo: evento.target.value })} placeholder="Cargo" />
            <Entrada value={firma.nombre} onChange={(evento) => cambiarFirma(indice, { nombre: evento.target.value })} placeholder="Nombre completo" />
            <button
              type="button"
              onClick={() => quitarFirma(indice)}
              aria-label={`Quitar la firma de ${firma.nombre || `la posición ${indice + 1}`}`}
              className="flex h-11 w-11 cursor-pointer items-center justify-center self-center rounded-full text-secondary-700 transition-colors hover:bg-secondary-100"
            >
              <i className="ri-delete-bin-line text-base" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}