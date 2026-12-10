// Servidor de citas de Estética Mímate. Generado; no hace falta tocarlo.
// ../../../mnt/attach/project-files/mimate-web/assets/nucleo.mjs
var CATEGORIAS = [
  { id: "depilacion", nombre: "Depilaci\xF3n" },
  { id: "manicura", nombre: "Manicura" },
  { id: "pedicura", nombre: "Pedicura" },
  { id: "facial", nombre: "Tratamientos faciales" },
  { id: "corporal", nombre: "Tratamientos corporales" },
  { id: "masajes", nombre: "Masajes relajantes" },
  { id: "maquillaje", nombre: "Maquillaje" },
  { id: "pestanas", nombre: "Pesta\xF1as" }
];
var SERVICIOS_INICIALES = [
  { id: "cera", cat: "depilacion", nombre: "Cera", precio: 200, desde: true, min: 30 },
  { id: "laser", cat: "depilacion", nombre: "L\xE1ser", precio: 1900, desde: true, min: 30 },
  { id: "mani-simple", cat: "manicura", nombre: "Manicura simple", precio: 1300, min: 30 },
  { id: "mani-semi", cat: "manicura", nombre: "Manicura semipermanente", precio: 1900, min: 60 },
  { id: "mani-refuerzo", cat: "manicura", nombre: "Refuerzo", precio: 2500, min: 60 },
  { id: "mani-acrilico", cat: "manicura", nombre: "U\xF1as de acr\xEDlico", precio: 3e3, desde: true, min: 90 },
  { id: "mani-gel", cat: "manicura", nombre: "U\xF1as de gel", precio: 3e3, desde: true, min: 90 },
  { id: "pedi-spa", cat: "pedicura", nombre: "Pedicura spa", precio: 2400, min: 60 },
  { id: "pedi-spa-perm", cat: "pedicura", nombre: "Pedicura spa + permanente", precio: 3400, min: 60 },
  { id: "pedi-acrilico", cat: "pedicura", nombre: "Pedicura acr\xEDlico", precio: 4e3, min: 90 },
  { id: "limpieza", cat: "facial", nombre: "Limpieza facial", precio: 4500, min: 60 },
  { id: "radiofrecuencia", cat: "facial", nombre: "Radiofrecuencia facial", precio: 5e3, min: 60 },
  { id: "punta-diamante", cat: "facial", nombre: "Microdermoabrasi\xF3n con punta de diamante", precio: 4900, min: 60 },
  { id: "fototerapia", cat: "facial", nombre: "Fototerapia", precio: 4900, min: 60 },
  { id: "preso-ocular", cat: "facial", nombre: "Presoterapia ocular", precio: 1500, desde: true, min: 30 },
  { id: "diagnostico", cat: "facial", nombre: "Diagn\xF3stico facial personalizado", precio: 0, min: 30 },
  { id: "maderoterapia", cat: "corporal", nombre: "Maderoterapia", precio: 3e3, min: 60 },
  { id: "presoterapia", cat: "corporal", nombre: "Presoterapia", precio: 1500, min: 30 },
  { id: "electro", cat: "corporal", nombre: "Electroestimulaci\xF3n muscular", precio: 1500, desde: true, min: 30 },
  { id: "masaje-parcial", cat: "masajes", nombre: "Masaje parcial (25 min)", precio: 2800, min: 30 },
  { id: "masaje-completo", cat: "masajes", nombre: "Masaje completo (50 min)", precio: 4500, min: 60 },
  { id: "masaje-deluxe", cat: "masajes", nombre: "Masaje Deluxe (1 h 20 min)", precio: 6e3, min: 90 },
  { id: "maq-social", cat: "maquillaje", nombre: "Maquillaje social", precio: 2900, min: 60 },
  { id: "maq-noche", cat: "maquillaje", nombre: "Maquillaje de noche", precio: 2900, min: 60 },
  { id: "maq-novia", cat: "maquillaje", nombre: "Maquillaje de novia", precio: null, min: 90 },
  { id: "maq-fantasia", cat: "maquillaje", nombre: "Maquillaje de fantas\xEDa", precio: null, min: 90 },
  { id: "lifting", cat: "pestanas", nombre: "Lifting y tinte de pesta\xF1as", precio: 3500, min: 60 }
];
var CONFIG_INICIAL = {
  horario: {
    0: [],
    1: [["09:30", "14:00"], ["17:00", "20:30"]],
    2: [["09:30", "14:00"], ["17:00", "20:30"]],
    3: [["09:30", "14:00"], ["17:00", "20:30"]],
    4: [["09:30", "14:00"], ["17:00", "20:30"]],
    5: [["09:30", "14:00"], ["17:00", "20:30"]],
    6: [["10:00", "14:00"]]
  },
  intervalo: 30,
  // cada cuántos minutos empieza un hueco
  antelacion: 2,
  // horas mínimas de antelación para reservar
  diasMax: 45,
  // hasta cuántos días vista se puede reservar
  bloqueados: [],
  // ["2026-12-25", ...] días cerrados (vacaciones, festivos)
  autoConfirmar: false,
  // false: las citas entran como "pendiente" y Juani las confirma
  aviso: "",
  // texto opcional que se muestra encima del calendario
  servicios: SERVICIOS_INICIALES
};
var aMin = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
var aHora = (min) => String(Math.floor(min / 60)).padStart(2, "0") + ":" + String(min % 60).padStart(2, "0");
var diaSemana = (fecha) => {
  const [y, m, d] = fecha.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
};
var sumarDias = (fecha, n) => {
  const [y, m, d] = fecha.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
};
var esFecha = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
var esHora = (s) => typeof s === "string" && /^\d{2}:\d{2}$/.test(s);
function ahoraMadrid(d = /* @__PURE__ */ new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(d).map((x) => [x.type, x.value]));
  return { fecha: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute) };
}
function diaAbierto(config, fecha) {
  if (config.bloqueados.includes(fecha)) return false;
  return (config.horario[diaSemana(fecha)] || []).length > 0;
}
function huecosLibres(config, citas, fecha, min, ahora = ahoraMadrid()) {
  if (!esFecha(fecha) || !diaAbierto(config, fecha)) return [];
  const hoy = ahora.fecha;
  if (fecha < hoy || fecha > sumarDias(hoy, config.diasMax)) return [];
  const limite = fecha === hoy ? ahora.min + config.antelacion * 60 : -1;
  const limiteManana = fecha === sumarDias(hoy, 1) ? ahora.min + config.antelacion * 60 - 1440 : -1;
  const ocupadas = citas.filter((c) => c.fecha === fecha && c.estado !== "cancelada").map((c) => [aMin(c.hora), aMin(c.hora) + c.min]);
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
function limpiarConfig(c) {
  const base = structuredClone(CONFIG_INICIAL);
  if (!c || typeof c !== "object") return base;
  const horario = {};
  for (let d = 0; d < 7; d++) {
    const tramos = Array.isArray(c.horario?.[d]) ? c.horario[d] : [];
    horario[d] = tramos.filter((t) => Array.isArray(t) && esHora(t[0]) && esHora(t[1]) && aMin(t[0]) < aMin(t[1])).slice(0, 4).map((t) => [t[0], t[1]]);
  }
  const num = (v, def, lo, hi) => {
    const n = Math.round(Number(v));
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : def;
  };
  const servicios = (Array.isArray(c.servicios) ? c.servicios : base.servicios).filter((s) => s && typeof s.id === "string" && typeof s.nombre === "string").slice(0, 80).map((s) => ({
    id: s.id.slice(0, 40),
    cat: CATEGORIAS.some((k) => k.id === s.cat) ? s.cat : "facial",
    nombre: s.nombre.slice(0, 80),
    precio: s.precio === null ? null : num(s.precio, 0, 0, 1e6),
    desde: !!s.desde,
    min: num(s.min, 60, 5, 480),
    oculto: !!s.oculto
  }));
  return {
    horario,
    intervalo: num(c.intervalo, 30, 5, 120),
    antelacion: num(c.antelacion, 2, 0, 168),
    diasMax: num(c.diasMax, 45, 1, 365),
    bloqueados: (Array.isArray(c.bloqueados) ? c.bloqueados : []).filter(esFecha).slice(0, 400).sort(),
    autoConfirmar: !!c.autoConfirmar,
    aviso: typeof c.aviso === "string" ? c.aviso.slice(0, 300) : "",
    servicios
  };
}
function validarReserva(config, citas, datos, ahora = ahoraMadrid()) {
  const d = datos || {};
  const servicio = config.servicios.find((s) => s.id === d.servicio && !s.oculto);
  if (!servicio) return { error: "Elige un servicio." };
  if (!esFecha(d.fecha) || !esHora(d.hora)) return { error: "Elige d\xEDa y hora." };
  const nombre = String(d.nombre || "").trim().slice(0, 80);
  const tel = String(d.tel || "").replace(/[^\d+]/g, "").slice(0, 16);
  const nota = String(d.nota || "").trim().slice(0, 300);
  if (nombre.length < 2) return { error: "Escribe tu nombre." };
  if (tel.replace(/\D/g, "").length < 9) return { error: "Escribe un tel\xE9fono v\xE1lido (9 cifras)." };
  if (!huecosLibres(config, citas, d.fecha, servicio.min, ahora).includes(d.hora)) {
    return { error: "Esa hora ya no est\xE1 libre. Elige otra, por favor." };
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
      estado: config.autoConfirmar ? "confirmada" : "pendiente",
      creada: (/* @__PURE__ */ new Date()).toISOString()
    }
  };
}
var configPublica = (c) => ({
  horario: c.horario,
  intervalo: c.intervalo,
  antelacion: c.antelacion,
  diasMax: c.diasMax,
  bloqueados: c.bloqueados,
  autoConfirmar: c.autoConfirmar,
  aviso: c.aviso,
  servicios: c.servicios.filter((s) => !s.oculto)
});
var ocupacionPublica = (citas) => citas.filter((c) => c.estado !== "cancelada").map((c) => ({ fecha: c.fecha, hora: c.hora, min: c.min }));

// api.js
var json = (datos, estado = 200) => new Response(JSON.stringify(datos), {
  status: estado,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
async function leer(env, clave, def) {
  const v = await env.CITAS.get(clave, "json");
  return v ?? def;
}
async function leerConfig(env) {
  return limpiarConfig(await leer(env, "config", CONFIG_INICIAL));
}
async function leerCitas(env) {
  const citas = await leer(env, "citas", []);
  return Array.isArray(citas) ? citas : [];
}
async function guardarCitas(env, citas) {
  const corte = sumarDias(ahoraMadrid().fecha, -120);
  const limpias = citas.filter((c) => c.fecha >= corte).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
  await env.CITAS.put("citas", JSON.stringify(limpias));
  return limpias;
}
async function sha256(texto) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function igual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
async function autorizado(request, env) {
  const ip = request.headers.get("cf-connecting-ip") || "x";
  const claveFallos = "fallos:" + ip;
  const fallos = Number(await env.CITAS.get(claveFallos)) || 0;
  if (fallos >= 8) return { error: json({ error: "Demasiados intentos. Espera 15 minutos." }, 429) };
  const guardado = await env.CITAS.get("codigo");
  const esperado = guardado || (env.ADMIN_CODE ? await sha256(String(env.ADMIN_CODE)) : null);
  if (!esperado) return { error: json({ error: "Falta configurar ADMIN_CODE en Cloudflare." }, 503) };
  const dado = request.headers.get("x-codigo") || "";
  if (dado && igual(await sha256(dado), esperado)) return { ok: true };
  await env.CITAS.put(claveFallos, String(fallos + 1), { expirationTtl: 900 });
  return { error: json({ error: "C\xF3digo incorrecto." }, 401) };
}
async function cuerpo(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
async function api(request, env, ruta) {
  if (!env.CITAS) return json({ error: 'Falta enlazar el espacio KV "CITAS" en Cloudflare.' }, 503);
  const m = request.method;
  if (ruta === "publico" && m === "GET") {
    const [config, citas] = await Promise.all([leerConfig(env), leerCitas(env)]);
    const hoy = ahoraMadrid().fecha;
    return json({ config: configPublica(config), ocupado: ocupacionPublica(citas.filter((c) => c.fecha >= hoy)) });
  }
  if (ruta === "citas" && m === "POST") {
    const datos = await cuerpo(request);
    if (!datos) return json({ error: "Datos no v\xE1lidos." }, 400);
    if (datos.web) return json({ ok: true });
    const [config, citas] = await Promise.all([leerConfig(env), leerCitas(env)]);
    const r = validarReserva(config, citas, datos);
    if (r.error) return json({ error: r.error }, 409);
    const hoy = ahoraMadrid().fecha;
    const pendientesMismoTel = citas.filter((c) => c.tel === r.cita.tel && c.fecha >= hoy && c.estado !== "cancelada").length;
    if (pendientesMismoTel >= 4) return json({ error: "Ya tienes varias citas reservadas. Escr\xEDbenos por WhatsApp para m\xE1s." }, 429);
    citas.push(r.cita);
    await guardarCitas(env, citas);
    const { id, servicioNombre, fecha, hora, min, estado } = r.cita;
    return json({ ok: true, cita: { id, servicioNombre, fecha, hora, min, estado } });
  }
  if (ruta.startsWith("admin/")) {
    const a = await autorizado(request, env);
    if (a.error) return a.error;
    const sub = ruta.slice(6);
    if (sub === "entrar") return json({ ok: true });
    if (sub === "datos" && m === "GET") {
      const [config, citas] = await Promise.all([leerConfig(env), leerCitas(env)]);
      return json({ config, citas });
    }
    if (sub === "config" && m === "PUT") {
      const config = limpiarConfig(await cuerpo(request));
      await env.CITAS.put("config", JSON.stringify(config));
      return json({ ok: true, config });
    }
    if (sub === "codigo" && m === "POST") {
      const d = await cuerpo(request);
      const nuevo = String(d?.nuevo || "");
      if (nuevo.length < 4) return json({ error: "El c\xF3digo debe tener al menos 4 caracteres." }, 400);
      await env.CITAS.put("codigo", await sha256(nuevo));
      return json({ ok: true });
    }
    if (sub === "citas" && m === "POST") {
      const d = await cuerpo(request) || {};
      const config = await leerConfig(env);
      const s = config.servicios.find((x) => x.id === d.servicio);
      if (!esFecha(d.fecha) || !esHora(d.hora)) return json({ error: "Falta d\xEDa u hora." }, 400);
      if (!String(d.nombre || "").trim()) return json({ error: "Falta el nombre." }, 400);
      const citas = await leerCitas(env);
      citas.push({
        id: crypto.randomUUID(),
        servicio: s?.id || "otro",
        servicioNombre: s?.nombre || String(d.servicioNombre || "Otro").slice(0, 80),
        fecha: d.fecha,
        hora: d.hora,
        min: Math.min(480, Math.max(5, Number(d.min) || s?.min || 60)),
        nombre: String(d.nombre).trim().slice(0, 80),
        tel: String(d.tel || "").replace(/[^\d+]/g, "").slice(0, 16),
        nota: String(d.nota || "").slice(0, 300),
        estado: "confirmada",
        manual: true,
        creada: (/* @__PURE__ */ new Date()).toISOString()
      });
      return json({ ok: true, citas: await guardarCitas(env, citas) });
    }
    const mm = sub.match(/^citas\/([\w-]{8,64})$/);
    if (mm) {
      const citas = await leerCitas(env);
      const i = citas.findIndex((c) => c.id === mm[1]);
      if (i < 0) return json({ error: "Esa cita ya no existe." }, 404);
      if (m === "DELETE") {
        citas.splice(i, 1);
        return json({ ok: true, citas: await guardarCitas(env, citas) });
      }
      if (m === "PATCH") {
        const d = await cuerpo(request) || {};
        const c = citas[i];
        if (["pendiente", "confirmada", "cancelada", "hecha"].includes(d.estado)) c.estado = d.estado;
        if (esFecha(d.fecha)) c.fecha = d.fecha;
        if (esHora(d.hora)) c.hora = d.hora;
        if (typeof d.nota === "string") c.nota = d.nota.slice(0, 300);
        return json({ ok: true, citas: await guardarCitas(env, citas) });
      }
    }
  }
  return json({ error: "No encontrado." }, 404);
}
var api_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      try {
        return await api(request, env, url.pathname.slice(5).replace(/\/+$/, ""));
      } catch (e) {
        return json({ error: "Error del servidor. Int\xE9ntalo de nuevo." }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
export {
  api_default as default
};
