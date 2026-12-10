// Lógica común de reservas: la usan la web (navegador) y el servidor (Cloudflare).
// No contiene datos personales.

export const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

export const CATEGORIAS = [
  { id: 'depilacion', nombre: 'Depilación' },
  { id: 'manicura', nombre: 'Manicura' },
  { id: 'pedicura', nombre: 'Pedicura' },
  { id: 'facial', nombre: 'Tratamientos faciales' },
  { id: 'corporal', nombre: 'Tratamientos corporales' },
  { id: 'masajes', nombre: 'Masajes relajantes' },
  { id: 'maquillaje', nombre: 'Maquillaje' },
  { id: 'pestanas', nombre: 'Pestañas' },
];

// precio en céntimos; null = consultar. min = duración en minutos.
export const SERVICIOS_INICIALES = [
  { id: 'cera', cat: 'depilacion', nombre: 'Cera', precio: 200, desde: true, min: 30 },
  { id: 'laser', cat: 'depilacion', nombre: 'Láser', precio: 1900, desde: true, min: 30 },
  { id: 'mani-simple', cat: 'manicura', nombre: 'Manicura simple', precio: 1300, min: 30 },
  { id: 'mani-semi', cat: 'manicura', nombre: 'Manicura semipermanente', precio: 1900, min: 60 },
  { id: 'mani-refuerzo', cat: 'manicura', nombre: 'Refuerzo', precio: 2500, min: 60 },
  { id: 'mani-acrilico', cat: 'manicura', nombre: 'Uñas de acrílico', precio: 3000, desde: true, min: 90 },
  { id: 'mani-gel', cat: 'manicura', nombre: 'Uñas de gel', precio: 3000, desde: true, min: 90 },
  { id: 'pedi-spa', cat: 'pedicura', nombre: 'Pedicura spa', precio: 2400, min: 60 },
  { id: 'pedi-spa-perm', cat: 'pedicura', nombre: 'Pedicura spa + permanente', precio: 3400, min: 60 },
  { id: 'pedi-acrilico', cat: 'pedicura', nombre: 'Pedicura acrílico', precio: 4000, min: 90 },
  { id: 'limpieza', cat: 'facial', nombre: 'Limpieza facial', precio: 4500, min: 60 },
  { id: 'radiofrecuencia', cat: 'facial', nombre: 'Radiofrecuencia facial', precio: 5000, min: 60 },
  { id: 'punta-diamante', cat: 'facial', nombre: 'Microdermoabrasión con punta de diamante', precio: 4900, min: 60 },
  { id: 'fototerapia', cat: 'facial', nombre: 'Fototerapia', precio: 4900, min: 60 },
  { id: 'preso-ocular', cat: 'facial', nombre: 'Presoterapia ocular', precio: 1500, desde: true, min: 30 },
  { id: 'diagnostico', cat: 'facial', nombre: 'Diagnóstico facial personalizado', precio: 0, min: 30 },
  { id: 'maderoterapia', cat: 'corporal', nombre: 'Maderoterapia', precio: 3000, min: 60 },
  { id: 'presoterapia', cat: 'corporal', nombre: 'Presoterapia', precio: 1500, min: 30 },
  { id: 'electro', cat: 'corporal', nombre: 'Electroestimulación muscular', precio: 1500, desde: true, min: 30 },
  { id: 'masaje-parcial', cat: 'masajes', nombre: 'Masaje parcial (25 min)', precio: 2800, min: 30 },
  { id: 'masaje-completo', cat: 'masajes', nombre: 'Masaje completo (50 min)', precio: 4500, min: 60 },
  { id: 'masaje-deluxe', cat: 'masajes', nombre: 'Masaje Deluxe (1 h 20 min)', precio: 6000, min: 90 },
  { id: 'maq-social', cat: 'maquillaje', nombre: 'Maquillaje social', precio: 2900, min: 60 },
  { id: 'maq-noche', cat: 'maquillaje', nombre: 'Maquillaje de noche', precio: 2900, min: 60 },
  { id: 'maq-novia', cat: 'maquillaje', nombre: 'Maquillaje de novia', precio: null, min: 90 },
  { id: 'maq-fantasia', cat: 'maquillaje', nombre: 'Maquillaje de fantasía', precio: null, min: 90 },
  { id: 'lifting', cat: 'pestanas', nombre: 'Lifting y tinte de pestañas', precio: 3500, min: 60 },
];

// Horario de ejemplo: Juani lo cambia desde su panel. Índice = día de la semana (0 domingo).
export const CONFIG_INICIAL = {
  horario: {
    0: [],
    1: [['09:30', '14:00'], ['17:00', '20:30']],
    2: [['09:30', '14:00'], ['17:00', '20:30']],
    3: [['09:30', '14:00'], ['17:00', '20:30']],
    4: [['09:30', '14:00'], ['17:00', '20:30']],
    5: [['09:30', '14:00'], ['17:00', '20:30']],
    6: [['10:00', '14:00']],
  },
  intervalo: 30,        // cada cuántos minutos empieza un hueco
  antelacion: 2,        // horas mínimas de antelación para reservar
  diasMax: 45,          // hasta cuántos días vista se puede reservar
  bloqueados: [],       // ["2026-12-25", ...] días cerrados (vacaciones, festivos)
  autoConfirmar: false, // false: las citas entran como "pendiente" y Juani las confirma
  aviso: '',            // texto opcional que se muestra encima del calendario
  servicios: SERVICIOS_INICIALES,
};

export const aMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
export const aHora = (min) => String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
export const diaSemana = (fecha) => { const [y, m, d] = fecha.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
export const sumarDias = (fecha, n) => {
  const [y, m, d] = fecha.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
};
export const esFecha = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
export const esHora = (s) => typeof s === 'string' && /^\d{2}:\d{2}$/.test(s);

// Fecha y minuto actuales en España, sea cual sea el reloj de quien lo ejecute.
export function ahoraMadrid(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(d).map((x) => [x.type, x.value]));
  return { fecha: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute) };
}

export const precioTexto = (s) => {
  if (s.precio === null || s.precio === undefined) return 'Consultar precio';
  if (s.precio === 0) return 'Gratis';
  return (s.desde ? 'desde ' : '') + (s.precio / 100).toFixed(2).replace('.', ',') + ' €';
};

export function diaAbierto(config, fecha) {
  if (config.bloqueados.includes(fecha)) return false;
  return (config.horario[diaSemana(fecha)] || []).length > 0;
}

// Huecos libres de un día para un servicio de "min" minutos.
// citas: lista de { fecha, hora, min, estado } (las canceladas no ocupan).
export function huecosLibres(config, citas, fecha, min, ahora = ahoraMadrid()) {
  if (!esFecha(fecha) || !diaAbierto(config, fecha)) return [];
  const hoy = ahora.fecha;
  if (fecha < hoy || fecha > sumarDias(hoy, config.diasMax)) return [];
  const limite = fecha === hoy ? ahora.min + config.antelacion * 60 : -1;
  // Si la antelación cruza días, se aplica también al día siguiente.
  const limiteManana = fecha === sumarDias(hoy, 1) ? ahora.min + config.antelacion * 60 - 1440 : -1;
  const ocupadas = citas
    .filter((c) => c.fecha === fecha && c.estado !== 'cancelada')
    .map((c) => [aMin(c.hora), aMin(c.hora) + c.min]);
  const paso = Math.max(5, Number(config.intervalo) || 30);
  const salida = [];
  for (const [ini, fin] of config.horario[diaSemana(fecha)] || []) {
    for (let t = aMin(ini); t + min <= aMin(fin); t += paso) {
      if (t < limite || t < limiteManana) continue;
      if (ocupadas.some(([a, b]) => t < b && t + min > a)) continue;
      salida.push(aHora(t));
    }
  }
  return salida;
}

// Limpia y valida la configuración que manda el panel.
export function limpiarConfig(c) {
  const base = structuredClone(CONFIG_INICIAL);
  if (!c || typeof c !== 'object') return base;
  const horario = {};
  for (let d = 0; d < 7; d++) {
    const tramos = Array.isArray(c.horario?.[d]) ? c.horario[d] : [];
    horario[d] = tramos
      .filter((t) => Array.isArray(t) && esHora(t[0]) && esHora(t[1]) && aMin(t[0]) < aMin(t[1]))
      .slice(0, 4)
      .map((t) => [t[0], t[1]]);
  }
  const num = (v, def, lo, hi) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : def; };
  const servicios = (Array.isArray(c.servicios) ? c.servicios : base.servicios)
    .filter((s) => s && typeof s.id === 'string' && typeof s.nombre === 'string')
    .slice(0, 80)
    .map((s) => ({
      id: s.id.slice(0, 40),
      cat: CATEGORIAS.some((k) => k.id === s.cat) ? s.cat : 'facial',
      nombre: s.nombre.slice(0, 80),
      precio: s.precio === null ? null : num(s.precio, 0, 0, 1000000),
      desde: !!s.desde,
      min: num(s.min, 60, 5, 480),
      oculto: !!s.oculto,
    }));
  return {
    horario,
    intervalo: num(c.intervalo, 30, 5, 120),
    antelacion: num(c.antelacion, 2, 0, 168),
    diasMax: num(c.diasMax, 45, 1, 365),
    bloqueados: (Array.isArray(c.bloqueados) ? c.bloqueados : []).filter(esFecha).slice(0, 400).sort(),
    autoConfirmar: !!c.autoConfirmar,
    aviso: typeof c.aviso === 'string' ? c.aviso.slice(0, 300) : '',
    servicios,
  };
}

// Valida una reserva de clienta. Devuelve { error } o { cita }.
export function validarReserva(config, citas, datos, ahora = ahoraMadrid()) {
  const d = datos || {};
  const servicio = config.servicios.find((s) => s.id === d.servicio && !s.oculto);
  if (!servicio) return { error: 'Elige un servicio.' };
  if (!esFecha(d.fecha) || !esHora(d.hora)) return { error: 'Elige día y hora.' };
  const nombre = String(d.nombre || '').trim().slice(0, 80);
  const tel = String(d.tel || '').replace(/[^\d+]/g, '').slice(0, 16);
  const nota = String(d.nota || '').trim().slice(0, 300);
  if (nombre.length < 2) return { error: 'Escribe tu nombre.' };
  if (tel.replace(/\D/g, '').length < 9) return { error: 'Escribe un teléfono válido (9 cifras).' };
  if (!huecosLibres(config, citas, d.fecha, servicio.min, ahora).includes(d.hora)) {
    return { error: 'Esa hora ya no está libre. Elige otra, por favor.' };
  }
  return {
    cita: {
      id: crypto.randomUUID(),
      servicio: servicio.id,
      servicioNombre: servicio.nombre,
      fecha: d.fecha,
      hora: d.hora,
      min: servicio.min,
      nombre,
      tel,
      nota,
      estado: config.autoConfirmar ? 'confirmada' : 'pendiente',
      creada: new Date().toISOString(),
    },
  };
}

// Lo que ve el público: configuración sin nada privado.
export const configPublica = (c) => ({
  horario: c.horario, intervalo: c.intervalo, antelacion: c.antelacion, diasMax: c.diasMax,
  bloqueados: c.bloqueados, autoConfirmar: c.autoConfirmar, aviso: c.aviso,
  servicios: c.servicios.filter((s) => !s.oculto),
});

// Ocupación sin datos personales, para que la web calcule huecos.
export const ocupacionPublica = (citas) => citas
  .filter((c) => c.estado !== 'cancelada')
  .map((c) => ({ fecha: c.fecha, hora: c.hora, min: c.min }));
