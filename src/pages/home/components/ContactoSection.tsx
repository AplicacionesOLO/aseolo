import { useState, type FormEvent } from 'react';
import { useContenidoPublico } from '@/hooks/useContenidoPublico';

interface RespuestaFormulario {
  code?: string;
  message?: string;
  meta?: { message?: string; detail?: string };
}

const DESTINO_FORMULARIO = 'https://readdy.ai/api/form/dc8d3iekshiv156ld61g';

const asuntos = [
  'Quiero asociarme',
  'Información sobre crédito',
  'Convenios y beneficios',
  'Actualización de datos',
  'Otro tema',
];

const canalesBase = [
  { icono: 'ri-phone-line', titulo: 'Teléfono', tono: 'bg-primary-500' },
  { icono: 'ri-whatsapp-line', titulo: 'WhatsApp', tono: 'bg-accent-500' },
  { icono: 'ri-mail-line', titulo: 'Correo', tono: 'bg-secondary-500' },
];

export default function ContactoSection() {
  const { contacto } = useContenidoPublico();
  const canales = [
    { ...canalesBase[0], detalle: contacto.telefono },
    { ...canalesBase[1], detalle: contacto.whatsapp },
    { ...canalesBase[2], detalle: contacto.correo },
  ];
  const [estado, setEstado] = useState<'idle' | 'enviando' | 'exito' | 'error'>('idle');
  const [mensajeError, setMensajeError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formulario = event.currentTarget;
    const datos = new FormData(formulario);

    const trampa = String(datos.get('website_alt') ?? '').trim();
    if (trampa !== '') {
      setEstado('exito');
      formulario.reset();
      return;
    }
    datos.delete('website_alt');

    const cuerpo = new URLSearchParams();
    datos.forEach((valor, clave) => {
      cuerpo.append(clave, String(valor));
    });

    setEstado('enviando');
    setMensajeError('');

    try {
      const respuesta = await fetch(DESTINO_FORMULARIO, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: cuerpo.toString(),
      });

      const textoRespuesta = await respuesta.text();
      let parseado: RespuestaFormulario | null = null;
      try {
        parseado = textoRespuesta ? (JSON.parse(textoRespuesta) as RespuestaFormulario) : null;
      } catch {
        parseado = null;
      }

      const mensajeServidor =
        parseado?.meta?.message || parseado?.meta?.detail || parseado?.message || textoRespuesta;
      const esSpam = typeof mensajeServidor === 'string' && mensajeServidor.toLowerCase().includes('spam');

      if (!respuesta.ok || parseado?.code !== 'OK' || esSpam) {
        setEstado('error');
        setMensajeError(
          typeof mensajeServidor === 'string' && mensajeServidor.length > 0
            ? mensajeServidor
            : 'No pudimos enviar tu mensaje. Intentá de nuevo en un momento.',
        );
        return;
      }

      setEstado('exito');
      formulario.reset();
    } catch {
      setEstado('error');
      setMensajeError('No pudimos conectar con el servicio de mensajes. Revisá tu conexión e intentá otra vez.');
    }
  };

  return (
    <section id="contacto" className="relative w-full overflow-hidden bg-foreground-950 py-14 text-background-50 md:py-20">
      <div
        className="pointer-events-none absolute -left-20 top-0 h-80 w-80 rounded-full opacity-20 blur-3xl"
        style={{ background: 'oklch(var(--primary-500))' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full opacity-20 blur-3xl"
        style={{ background: 'oklch(var(--secondary-500))' }}
        aria-hidden="true"
      />

      <div className="relative mx-auto grid w-full max-w-shell gap-10 px-4 md:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-accent-400">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-400 text-foreground-950">
              <i className="ri-send-plane-line text-[11px]" aria-hidden="true" />
            </span>
            Contacto
          </p>
          <h2 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-balance md:text-[2.6rem]">
            Hablemos de tu afiliación
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-background-50/70 md:text-base">
            Escribinos y una persona del equipo te responde en horario de oficina. También podés llamarnos o
            visitarnos en El Coyol, Alajuela.
          </p>

          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {canales.map((canal) => (
              <div key={canal.titulo} className="rounded-2xl border border-background-50/10 bg-background-50/5 p-4">
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl text-foreground-950 ${canal.tono}`}>
                  <i className={`${canal.icono} text-base`} aria-hidden="true" />
                </span>
                <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.1em] text-background-50/50">
                  {canal.titulo}
                </p>
                <p className="mt-0.5 break-words text-[13px] font-semibold leading-snug">{canal.detalle}</p>
              </div>
            ))}
          </div>

          <dl className="mt-7 space-y-4">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-background-50/10 text-accent-400">
                <i className="ri-map-pin-line text-base" aria-hidden="true" />
              </span>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-background-50/50">Oficina</dt>
                <dd className="mt-0.5 max-w-xs text-sm leading-relaxed">{contacto.direccion}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-background-50/10 text-primary-300">
                <i className="ri-time-line text-base" aria-hidden="true" />
              </span>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-background-50/50">Horario</dt>
                <dd className="mt-0.5 text-sm">{contacto.horario}</dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="relative overflow-hidden rounded-[1.75rem] bg-background-50 p-5 text-foreground-950 shadow-lift md:p-7">
          {estado === 'exito' ? (
            <div className="flex min-h-[380px] flex-col items-center justify-center text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-100 text-accent-700">
                <i className="ri-checkbox-circle-line text-4xl" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-heading text-2xl font-extrabold">¡Mensaje enviado!</h3>
              <p className="mt-2 max-w-sm text-sm text-foreground-600">
                Gracias por escribirnos. El equipo de ASEOLO revisará tu mensaje y te responderá al correo indicado.
              </p>
              <button
                type="button"
                onClick={() => setEstado('idle')}
                className="mt-6 cursor-pointer rounded-full border-2 border-foreground-950/10 px-5 py-2.5 text-sm font-bold text-foreground-800 transition-colors hover:border-primary-500 hover:text-primary-700"
              >
                Enviar otro mensaje
              </button>
            </div>
          ) : (
            <form data-readdy-form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label htmlFor="nombre" className="text-xs font-bold text-foreground-700">
                    Nombre completo
                  </label>
                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="María Fernández"
                    className="mt-1.5 w-full box-border rounded-xl border-2 border-foreground-950/10 bg-background-100 px-3.5 py-2.5 text-sm text-foreground-900 outline-none transition-colors placeholder:text-foreground-400 focus:border-primary-500 focus:bg-background-50"
                  />
                </div>
                <div className="min-w-0">
                  <label htmlFor="email" className="text-xs font-bold text-foreground-700">
                    Correo electrónico
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="nombre@correo.cr"
                    className="mt-1.5 w-full box-border rounded-xl border-2 border-foreground-950/10 bg-background-100 px-3.5 py-2.5 text-sm text-foreground-900 outline-none transition-colors placeholder:text-foreground-400 focus:border-primary-500 focus:bg-background-50"
                  />
                </div>
                <div className="min-w-0">
                  <label htmlFor="telefono" className="text-xs font-bold text-foreground-700">
                    Teléfono
                  </label>
                  <input
                    id="telefono"
                    name="telefono"
                    type="tel"
                    autoComplete="tel"
                    placeholder="8888-8888"
                    className="mt-1.5 w-full box-border rounded-xl border-2 border-foreground-950/10 bg-background-100 px-3.5 py-2.5 text-sm text-foreground-900 outline-none transition-colors placeholder:text-foreground-400 focus:border-primary-500 focus:bg-background-50"
                  />
                </div>
                <div className="min-w-0">
                  <label htmlFor="asunto" className="text-xs font-bold text-foreground-700">
                    Asunto
                  </label>
                  <select
                    id="asunto"
                    name="asunto"
                    required
                    defaultValue={asuntos[0]}
                    className="mt-1.5 w-full box-border cursor-pointer rounded-xl border-2 border-foreground-950/10 bg-background-100 px-3.5 py-2.5 text-sm text-foreground-900 outline-none transition-colors focus:border-primary-500 focus:bg-background-50"
                  >
                    {asuntos.map((asunto) => (
                      <option key={asunto} value={asunto}>
                        {asunto}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="min-w-0">
                <label htmlFor="mensaje" className="text-xs font-bold text-foreground-700">
                  Mensaje
                </label>
                <textarea
                  id="mensaje"
                  name="mensaje"
                  required
                  rows={5}
                  maxLength={500}
                  placeholder="Contanos en qué te podemos ayudar."
                  className="mt-1.5 w-full box-border resize-none rounded-xl border-2 border-foreground-950/10 bg-background-100 px-3.5 py-2.5 text-sm text-foreground-900 outline-none transition-colors placeholder:text-foreground-400 focus:border-primary-500 focus:bg-background-50"
                />
                <p className="mt-1 text-[11px] text-foreground-500">Máximo 500 caracteres.</p>
              </div>

              <div className="campo-verificacion" aria-hidden="true">
                <label htmlFor="website_alt">No completar este campo</label>
                <input
                  id="website_alt"
                  name="website_alt"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  readOnly
                />
              </div>

              {estado === 'error' ? (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-secondary-300 bg-secondary-50 px-3 py-2.5 text-xs leading-relaxed text-secondary-950"
                >
                  <i className="ri-error-warning-line mt-0.5 text-base" aria-hidden="true" />
                  {mensajeError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={estado === 'enviando'}
                className="flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-5 py-3.5 text-sm font-bold text-background-50 shadow-glow transition-all hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {estado === 'enviando' ? (
                  <>
                    <i className="ri-loader-4-line animate-spin text-base" aria-hidden="true" />
                    Enviando
                  </>
                ) : (
                  <>
                    Enviar mensaje
                    <i className="ri-send-plane-line text-base" aria-hidden="true" />
                  </>
                )}
              </button>
              <p className="text-center text-[11px] leading-relaxed text-foreground-500">
                Al enviar aceptás que te contactemos por correo o teléfono para dar seguimiento a tu consulta.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}