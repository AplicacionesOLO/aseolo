export interface MiembroJuntaPublico {
  id: string;
  nombre: string;
  cargo: string;
  fotoUrl: string | null;
  orden: number;
}

export const fotoPredeterminadaJunta =
  'https://readdy.ai/api/search-image?query=Neutral%20corporate%20avatar%20placeholder%20illustration%2C%20faceless%20person%20silhouette%20wearing%20business%20attire%2C%20soft%20light%20blue%20and%20warm%20gray%20gradient%20background%2C%20clean%20modern%20minimal%20flat%20vector%20style%2C%20centered%20upper%20body%20composition%2C%20calm%20professional%20editorial%20look%2C%20no%20text&width=800&height=1000&seq=junta-foto-predeterminada-01&orientation=portrait';

export const juntaDirectivaRespaldo: MiembroJuntaPublico[] = [
  { id: 'junta-01', nombre: 'Antonio Cuevillas', cargo: 'Presidente', fotoUrl: null, orden: 1 },
  { id: 'junta-02', nombre: 'Andrey Jiménez Sánchez', cargo: 'Vicepresidente', fotoUrl: null, orden: 2 },
  { id: 'junta-03', nombre: 'Edwin Bermúdez', cargo: 'Tesorero', fotoUrl: null, orden: 3 },
  { id: 'junta-04', nombre: 'Diana Flores', cargo: 'Pro-Tesorera', fotoUrl: null, orden: 4 },
  { id: 'junta-05', nombre: 'Ana Cristina Orozco', cargo: 'Secretaria', fotoUrl: null, orden: 5 },
  { id: 'junta-06', nombre: 'Pamela Sandoval', cargo: 'Pro-Secretaria', fotoUrl: null, orden: 6 },
  { id: 'junta-07', nombre: 'José Rojas', cargo: 'Vocal 1', fotoUrl: null, orden: 7 },
  { id: 'junta-08', nombre: 'Juan Carlos Mena', cargo: 'Vocal 2', fotoUrl: null, orden: 8 },
  { id: 'junta-09', nombre: 'Jean Carlo Álvarez', cargo: 'Vocal 3', fotoUrl: null, orden: 9 },
  { id: 'junta-10', nombre: 'Ricardo Pérez', cargo: 'Fiscal', fotoUrl: null, orden: 10 },
];

export interface MetaAhorro {
  id: string;
  etiqueta: string;
  icono: string;
  monto: number;
}

export const metasAhorro: MetaAhorro[] = [
  { id: 'navidad', etiqueta: 'Navidad', icono: 'ri-gift-line', monto: 600000 },
  { id: 'marchamo', etiqueta: 'Marchamo', icono: 'ri-car-line', monto: 350000 },
  { id: 'viaje', etiqueta: 'Viaje', icono: 'ri-plane-line', monto: 900000 },
  { id: 'estudios', etiqueta: 'Estudios', icono: 'ri-book-open-line', monto: 1200000 },
  { id: 'emergencia', etiqueta: 'Emergencias', icono: 'ri-shield-check-line', monto: 1500000 },
  { id: 'libre', etiqueta: 'Otra meta', icono: 'ri-flag-line', monto: 500000 },
];

export const calculadoraAhorroConfig = {
  tasaAnualReferencia: 6.5,
  aporteMin: 10000,
  aporteMax: 500000,
  aportePaso: 5000,
  aporteInicial: 50000,
  mesesMin: 3,
  mesesMax: 24,
  mesesInicial: 12,
  metaMin: 100000,
  metaMax: 5000000,
  metaPaso: 50000,
};