import {
  CATEGORIAS, CONFIG_INICIAL, DIAS, ahoraMadrid, sumarDias, diaSemana, huecosLibres, diaAbierto,
  precioTexto, limpiarConfig, validarReserva, configPublica, ocupacionPublica, aMin,
} from './nucleo.mjs';

const TEL_JUANI = '34672817183';
const ICONO_CAT = { depilacion: 'i-hoja', manicura: 'i-uña', pedicura: 'i-pie', facial: 'i-cara', corporal: 'i-cuerpo', masajes: 'i-masaje', maquillaje: 'i-pincel', pestanas: 'i-ojo' };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const wa = (tel, txt) => `https://wa.me/${tel}?text=${encodeURIComponent(txt)}`;
const telIntl = (t) => { const d = String(t || '').replace(/\D/g, ''); return d.length === 9 ? '34' + d : d; };

const fechaLarga = (f) => {
  const [y, m, d] = f.split('-').map(Number);
  const s = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
  return s.charAt(0).toUpperCase() + s.slice(1);
};
const fechaCorta = (f) => {
  const [y, m, d] = f.split('-').map(Number);
  return new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
};
const durTxt = (min) => (min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? ' ' + (min % 60) + ' min' : ''}` : `${min} min`);

function toast(txt) {
  const t = $('#toast');
  t.textContent = txt;
  t.classList.add('ver');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('ver'), 2600);
}

/* =====================================================================
   Datos: servidor de Cloudflare o, si no lo hay, modo demostración
   (guarda en este navegador; sirve para ver y probar la web).
   ===================================================================== */
const almacen = {
  get(k, def) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } },
};

function citasDeEjemplo() {
  const hoy = ahoraMadrid().fecha;
  const sig = (n) => { let f = sumarDias(hoy, n); while (!diaAbierto(CONFIG_INICIAL, f)) f = sumarDias(f, 1); return f; };
  const base = { tel: '600000000', nota: '', creada: new Date().toISOString() };
  return [
    { ...base, id: 'demo-1', servicio: 'mani-semi', servicioNombre: 'Manicura semipermanente', fecha: sig(1), hora: '10:00', min: 60, nombre: 'Laura (ejemplo)', estado: 'pendiente', nota: 'Color nude, por favor' },
    { ...base, id: 'demo-2', servicio: 'limpieza', servicioNombre: 'Limpieza facial', fecha: sig(1), hora: '17:00', min: 60, nombre: 'Carmen (ejemplo)', estado: 'confirmada' },
    { ...base, id: 'demo-3', servicio: 'lifting', servicioNombre: 'Lifting y tinte de pestañas', fecha: sig(3), hora: '11:30', min: 60, nombre: 'Marta (ejemplo)', estado: 'pendiente' },
  ];
}

const demo = {
  config() { return limpiarConfig(almacen.get('mimate-config', CONFIG_INICIAL)); },
  citas() { const c = almacen.get('mimate-citas', null); if (c) return c; const e = citasDeEjemplo(); almacen.set('mimate-citas', e); return e; },
  guardarCitas(c) { almacen.set('mimate-citas', c.sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))); return this.citas(); },
  codigo() { return almacen.get('mimate-codigo', '1234'); },
};

const api = {
  modo: 'demo',
  codigo: '',
  async iniciar() {
    try {
      const r = await fetch('/api/publico', { cache: 'no-store' });
      const j = await r.json();
      if (r.ok && j.config) { this.modo = 'servidor'; return j; }
    } catch { /* sin servidor: demostración */ }
    this.modo = 'demo';
    return this.publico();
  },
  async llamar(ruta, opciones = {}) {
    const r = await fetch('/api/' + ruta, {
      ...opciones,
      headers: { 'content-type': 'application/json', ...(this.codigo ? { 'x-codigo': this.codigo } : {}) },
    });
    let j = {};
    try { j = await r.json(); } catch { /* respuesta vacía */ }
    if (!r.ok) throw new Error(j.error || 'No se ha podido completar. Inténtalo de nuevo.');
    return j;
  },
  async publico() {
    if (this.modo === 'servidor') return this.llamar('publico');
    const hoy = ahoraMadrid().fecha;
    return { config: configPublica(demo.config()), ocupado: ocupacionPublica(demo.citas().filter((c) => c.fecha >= hoy)) };
  },
  async reservar(datos) {
    if (this.modo === 'servidor') return this.llamar('citas', { method: 'POST', body: JSON.stringify(datos) });
    const citas = demo.citas();
    const r = validarReserva(demo.config(), citas, datos);
    if (r.error) throw new Error(r.error);
    citas.push(r.cita);
    demo.guardarCitas(citas);
    return { ok: true, cita: r.cita };
  },
  async entrar(codigo) {
    this.codigo = codigo;
    if (this.modo === 'servidor') return this.llamar('admin/entrar', { method: 'POST' });
    if (codigo !== demo.codigo()) throw new Error('Código incorrecto.');
    return { ok: true };
  },
  async datos() {
    if (this.modo === 'servidor') return this.llamar('admin/datos');
    return { config: demo.config(), citas: demo.citas() };
  },
  async guardarConfig(config) {
    if (this.modo === 'servidor') return this.llamar('admin/config', { method: 'PUT', body: JSON.stringify(config) });
    const c = limpiarConfig(config);
    almacen.set('mimate-config', c);
    return { ok: true, config: c };
  },
  async cambiarCita(id, cambios) {
    if (this.modo === 'servidor') return this.llamar('admin/citas/' + id, { method: 'PATCH', body: JSON.stringify(cambios) });
    const citas = demo.citas();
    const c = citas.find((x) => x.id === id);
    if (c) Object.assign(c, cambios);
    return { ok: true, citas: demo.guardarCitas(citas) };
  },
  async borrarCita(id) {
    if (this.modo === 'servidor') return this.llamar('admin/citas/' + id, { method: 'DELETE' });
    return { ok: true, citas: demo.guardarCitas(demo.citas().filter((x) => x.id !== id)) };
  },
  async citaManual(d) {
    if (this.modo === 'servidor') return this.llamar('admin/citas', { method: 'POST', body: JSON.stringify(d) });
    const s = demo.config().servicios.find((x) => x.id === d.servicio);
    const citas = demo.citas();
    citas.push({
      id: 'm-' + Date.now(), servicio: s?.id || 'otro', servicioNombre: s?.nombre || 'Otro', fecha: d.fecha, hora: d.hora,
      min: Number(d.min) || s?.min || 60, nombre: d.nombre, tel: d.tel || '', nota: d.nota || '', estado: 'confirmada', manual: true, creada: new Date().toISOString(),
    });
    return { ok: true, citas: demo.guardarCitas(citas) };
  },
  async cambiarCodigo(nuevo) {
    if (this.modo === 'servidor') return this.llamar('admin/codigo', { method: 'POST', body: JSON.stringify({ nuevo }) });
    if (nuevo.length < 4) throw new Error('El código debe tener al menos 4 caracteres.');
    almacen.set('mimate-codigo', nuevo);
    return { ok: true };
  },
};

/* =====================================================================
   Web pública
   ===================================================================== */
let publico = { config: limpiarConfig(CONFIG_INICIAL), ocupado: [] };
const R = { paso: 1, cat: 'todo', serv: null, fecha: null, hora: null, mes: null, enviando: false, hecha: null };

const servicio = (id) => publico.config.servicios.find((s) => s.id === id);

function pintarCarta() {
  const cats = CATEGORIAS.map((c) => ({ ...c, items: publico.config.servicios.filter((s) => s.cat === c.id) })).filter((c) => c.items.length);
  $('#carta').innerHTML = cats.map((c) => `
    <div class="grupo aparece">
      <h3><span class="ic">${ico(ICONO_CAT[c.id])}</span><em class="oro">${esc(c.nombre)}</em></h3>
      <ul>${c.items.map((s) => `
        <li><span class="n">${esc(s.nombre)}</span><span class="pts"></span>
        <span class="p${s.precio === null || s.precio === 0 ? ' txt' : ''}">${esc(precioTexto(s))}</span>
        <button class="res" type="button" data-reservar="${esc(s.id)}" aria-label="Reservar ${esc(s.nombre)}">Reservar</button></li>`).join('')}
      </ul>
    </div>`).join('');
  observar($$('#carta .aparece'));
}

function pintarHorario() {
  const h = publico.config.horario;
  const clave = (d) => (h[d] || []).map((t) => t.join('–')).join(' y ');
  const orden = [1, 2, 3, 4, 5, 6, 0];
  const grupos = [];
  for (const d of orden) {
    const k = clave(d);
    const ult = grupos[grupos.length - 1];
    if (ult && ult.k === k) ult.dias.push(d); else grupos.push({ k, dias: [d] });
  }
  const partes = grupos.filter((g) => g.k).map((g) => {
    const nom = g.dias.length > 2 ? `${DIAS[g.dias[0]]} a ${DIAS[g.dias[g.dias.length - 1]].toLowerCase()}`
      : g.dias.map((d, i) => (i ? DIAS[d].toLowerCase() : DIAS[d])).join(' y ');
    return `${nom}: ${g.k.replace(/:00/g, ':00')}`;
  });
  $('#horario-txt').innerHTML = partes.length ? partes.map(esc).join('<br>') + '<br><small style="letter-spacing:0;text-transform:none;font-size:13px;color:var(--apagado)">Siempre con cita previa</small>' : 'Con cita previa';
}

function pintarResumen() {
  const s = R.serv && servicio(R.serv);
  $('#r-serv').textContent = s ? s.nombre : '';
  $('#r-dia').textContent = R.fecha ? fechaCorta(R.fecha) : '';
  $('#r-hora').textContent = R.hora || '';
  $('#r-datos').textContent = R.hecha ? '✓' : '';
  $$('#pasos li').forEach((li) => {
    const p = Number(li.dataset.p);
    li.classList.toggle('activo', p === R.paso && !R.hecha);
    li.classList.toggle('hecho', p < R.paso || !!R.hecha);
    const b = $('button', li);
    if (b) b.hidden = !(p < R.paso) || !!R.hecha;
  });
}

function irPaso(n) {
  R.paso = n;
  pintarPaso();
}

function pintarPaso() {
  pintarResumen();
  const cont = $('#paso');
  const aviso = publico.config.aviso ? `<p class="aviso-reserva">${esc(publico.config.aviso)}</p>` : '';
  if (R.hecha) { cont.innerHTML = vistaExito(); return; }
  if (R.paso === 1) cont.innerHTML = aviso + vistaServicios();
  if (R.paso === 2) cont.innerHTML = aviso + vistaCalendario();
  if (R.paso === 3) cont.innerHTML = vistaHoras();
  if (R.paso === 4) cont.innerHTML = vistaDatos();
}

function vistaServicios() {
  const cats = CATEGORIAS.filter((c) => publico.config.servicios.some((s) => s.cat === c.id));
  const lista = publico.config.servicios.filter((s) => R.cat === 'todo' || s.cat === R.cat);
  return `
    <h3>¿Qué te apetece?</h3>
    <p class="ayuda">Elige el servicio. Si quieres varios, reserva el principal y coméntalo en la nota.</p>
    <div class="chips" role="group" aria-label="Categorías">
      <button class="chip" type="button" data-cat="todo" aria-pressed="${R.cat === 'todo'}">Todo</button>
      ${cats.map((c) => `<button class="chip" type="button" data-cat="${c.id}" aria-pressed="${R.cat === c.id}">${esc(c.nombre.replace('Tratamientos ', ''))}</button>`).join('')}
    </div>
    <div class="lista-serv">
      ${lista.map((s) => `
        <button class="serv" type="button" data-serv="${esc(s.id)}" aria-pressed="${R.serv === s.id}">
          <span><b>${esc(s.nombre)}</b><small>${durTxt(s.min)}</small></span>
          <span class="pr${s.precio === null || s.precio === 0 ? ' txt' : ''}">${esc(precioTexto(s))}</span>
        </button>`).join('')}
    </div>`;
}

function huecosDe(fecha) {
  const s = servicio(R.serv);
  return s ? huecosLibres(publico.config, publico.ocupado, fecha, s.min) : [];
}

function vistaCalendario() {
  const hoy = ahoraMadrid().fecha;
  const max = sumarDias(hoy, publico.config.diasMax);
  if (!R.mes) R.mes = (R.fecha || hoy).slice(0, 7);
  const [y, m] = R.mes.split('-').map(Number);
  const primero = `${R.mes}-01`;
  const diasMes = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const hueco = (diaSemana(primero) + 6) % 7;
  const nombreMes = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1)));
  const mesTxt = nombreMes.charAt(0).toUpperCase() + nombreMes.slice(1).replace(' de ', ' ');
  const mesAnt = new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
  const mesSig = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7);
  let celdas = '';
  for (let i = 0; i < hueco; i++) celdas += '<span class="dia vacio"></span>';
  for (let d = 1; d <= diasMes; d++) {
    const f = `${R.mes}-${String(d).padStart(2, '0')}`;
    const libres = f >= hoy && f <= max ? huecosDe(f).length : 0;
    celdas += `<button class="dia${f === hoy ? ' hoy' : ''}" type="button" data-fecha="${f}" ${libres ? '' : 'disabled'} aria-pressed="${R.fecha === f}" aria-label="${fechaLarga(f)}${libres ? ', ' + libres + ' horas libres' : ', no disponible'}">${d}${libres ? '<small>libre</small>' : ''}</button>`;
  }
  return `
    <h3>Elige el día</h3>
    <p class="ayuda">Los días marcados tienen horas libres para <b style="color:var(--crema);font-weight:400">${esc(servicio(R.serv)?.nombre || '')}</b>.</p>
    <div class="cal-cab">
      <button type="button" data-mes="${mesAnt}" ${mesAnt < hoy.slice(0, 7) ? 'disabled' : ''} aria-label="Mes anterior">‹</button>
      <b>${mesTxt}</b>
      <button type="button" data-mes="${mesSig}" ${mesSig > max.slice(0, 7) ? 'disabled' : ''} aria-label="Mes siguiente">›</button>
    </div>
    <div class="cal">
      ${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((x) => `<span class="sem">${x}</span>`).join('')}
      ${celdas}
    </div>
    <div class="pie-paso"><button class="btn btn-suave btn-pq" type="button" data-ir="1">‹ Servicio</button></div>`;
}

function vistaHoras() {
  const libres = huecosDe(R.fecha);
  const man = libres.filter((h) => aMin(h) < 15 * 60);
  const tar = libres.filter((h) => aMin(h) >= 15 * 60);
  const bloque = (t, hs) => (hs.length ? `<div class="franja"><h4>${t}</h4><div class="horas">${hs.map((h) => `<button class="hora" type="button" data-hora="${h}" aria-pressed="${R.hora === h}">${h}</button>`).join('')}</div></div>` : '');
  return `
    <h3>${esc(fechaLarga(R.fecha))}</h3>
    <p class="ayuda">Elige la hora de inicio. Duración aproximada: ${durTxt(servicio(R.serv)?.min || 60)}.</p>
    ${libres.length ? bloque('Mañana', man) + bloque('Tarde', tar) : '<div class="vacio-msg">Ya no quedan horas libres este día. Prueba otro.</div>'}
    <div class="pie-paso"><button class="btn btn-suave btn-pq" type="button" data-ir="2">‹ Cambiar día</button></div>`;
}

function vistaDatos() {
  const s = servicio(R.serv);
  const g = almacen.get('mimate-datos', {});
  return `
    <h3>Tus datos</h3>
    <p class="ayuda">${esc(s?.nombre)} · ${esc(fechaLarga(R.fecha))} a las ${esc(R.hora)}</p>
    <form class="form" id="form-reserva" novalidate>
      <div class="campo"><label for="f-nombre">Nombre</label><input id="f-nombre" name="nombre" autocomplete="name" required value="${esc(g.nombre || '')}"><span class="err" id="e-nombre"></span></div>
      <div class="campo"><label for="f-tel">Teléfono (WhatsApp)</label><input id="f-tel" name="tel" type="tel" inputmode="tel" autocomplete="tel" required value="${esc(g.tel || '')}"><span class="err" id="e-tel"></span></div>
      <div class="campo ancho"><label for="f-nota">Nota (opcional)</label><textarea id="f-nota" name="nota" maxlength="300" placeholder="Ej.: color de esmalte, alergias, si vienes con alguien…"></textarea></div>
      <input class="trampa" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">
      <label class="check"><input type="checkbox" id="f-ok" required> Acepto que Estética Mímate use mi nombre y teléfono solo para gestionar esta cita.</label>
      <div class="pie-paso ancho" style="grid-column:1/-1">
        <button class="btn btn-suave btn-pq" type="button" data-ir="3">‹ Cambiar hora</button>
        <button class="btn btn-oro" type="submit" ${R.enviando ? 'disabled' : ''}>${ico('i-check')}${R.enviando ? 'Reservando…' : 'Confirmar reserva'}</button>
      </div>
      <p class="error-global" id="e-global" role="alert" style="grid-column:1/-1"></p>
    </form>`;
}

function vistaExito() {
  const c = R.hecha;
  const pendiente = c.estado === 'pendiente';
  const msg = `Hola Juani, acabo de reservar en la web:\n• ${c.servicioNombre}\n• ${fechaLarga(c.fecha)} a las ${c.hora}\n• A nombre de ${c.nombre}`;
  return `
    <div class="exito">
      <div class="sello">${ico('i-check')}</div>
      <h3>${pendiente ? '¡Reserva recibida!' : '¡Cita confirmada!'}</h3>
      <dl class="ficha">
        <dt>Servicio</dt><dd>${esc(c.servicioNombre)}</dd>
        <dt>Día</dt><dd>${esc(fechaLarga(c.fecha))}</dd>
        <dt>Hora</dt><dd>${esc(c.hora)}</dd>
      </dl>
      <p>${pendiente ? 'Juani revisará tu reserva y te confirmará por WhatsApp. Si quieres, avísale ahora para que lo vea antes.' : 'Te esperamos. Si no puedes venir, avísanos por WhatsApp para dejar el hueco libre.'}</p>
      <div class="botones">
        <a class="btn btn-oro" href="${wa(TEL_JUANI, msg)}" target="_blank" rel="noopener">${ico('i-wa')}Avisar a Juani por WhatsApp</a>
        <button class="btn btn-linea" type="button" data-nueva>Hacer otra reserva</button>
      </div>
    </div>`;
}

async function enviarReserva(form) {
  const datos = Object.fromEntries(new FormData(form));
  let mal = false;
  $('#e-nombre').textContent = ''; $('#e-tel').textContent = ''; $('#e-global').textContent = '';
  if (String(datos.nombre).trim().length < 2) { $('#e-nombre').textContent = 'Escribe tu nombre.'; mal = true; }
  if (String(datos.tel).replace(/\D/g, '').length < 9) { $('#e-tel').textContent = 'Necesitamos un teléfono de 9 cifras.'; mal = true; }
  if (!$('#f-ok').checked) { $('#e-global').textContent = 'Marca la casilla para poder reservar.'; mal = true; }
  if (mal) return;
  R.enviando = true;
  const btn = form.querySelector('[type=submit]');
  btn.disabled = true; btn.lastChild.textContent = 'Reservando…';
  try {
    const r = await api.reservar({ ...datos, servicio: R.serv, fecha: R.fecha, hora: R.hora });
    almacen.set('mimate-datos', { nombre: datos.nombre, tel: datos.tel });
    R.hecha = { ...r.cita, nombre: String(datos.nombre).trim() };
    publico = await api.publico();
  } catch (e) {
    R.enviando = false;
    btn.disabled = false; btn.lastChild.textContent = 'Confirmar reserva';
    $('#e-global').textContent = e.message;
    try { publico = await api.publico(); } catch { /* seguimos */ }
    return;
  }
  R.enviando = false;
  pintarPaso();
}

function empezarCon(id) {
  if (!servicio(id)) return;
  Object.assign(R, { serv: id, fecha: null, hora: null, mes: null, hecha: null });
  irPaso(2);
  $('#reservar').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('button,[data-reservar]');
  if (!t) return;
  if (t.dataset.reservar) { e.preventDefault(); empezarCon(t.dataset.reservar); return; }
  if (!t.closest('#reservar')) return;
  if (t.dataset.cat) { R.cat = t.dataset.cat; pintarPaso(); }
  else if (t.dataset.serv) { R.serv = t.dataset.serv; R.fecha = null; R.hora = null; irPaso(2); }
  else if (t.dataset.mes) { R.mes = t.dataset.mes; pintarPaso(); }
  else if (t.dataset.fecha) { R.fecha = t.dataset.fecha; R.hora = null; irPaso(3); }
  else if (t.dataset.hora) { R.hora = t.dataset.hora; irPaso(4); }
  else if (t.dataset.ir) { irPaso(Number(t.dataset.ir)); }
  else if ('nueva' in t.dataset) { Object.assign(R, { serv: null, fecha: null, hora: null, hecha: null, mes: null }); irPaso(1); }
});
document.addEventListener('submit', (e) => {
  if (e.target.id === 'form-reserva') { e.preventDefault(); enviarReserva(e.target); }
});

function pintarGaleria() {
  const fichas = [['i-loto-txt', 'Mímate'], ['i-uña', 'Manicura'], ['i-pincel', 'Maquillaje'], ['i-cara', 'Faciales'], ['i-ojo', 'Pestañas'], ['i-pie', 'Pedicura']];
  $('#galeria').innerHTML = fichas.map(([i, t], n) => `
    <a href="https://www.instagram.com/mimatejs/" target="_blank" rel="noopener" aria-label="Ver ${t} en Instagram">
      <div class="ph">${ico(i === 'i-loto-txt' ? 'loto' : i)}<b>${t}</b></div>
      <img src="assets/instagram/${n + 1}.webp" alt="" loading="lazy">
    </a>`).join('');
  $$('#galeria img').forEach((img) => img.addEventListener('error', () => img.remove()));
}

/* ---------- efectos y menú ---------- */
const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -8% 0px' }) : null;
function observar(els) { els.forEach((el, i) => { if (io) { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); } else el.classList.add('visto'); }); }

{
  const cab = $('#cab');
  const fijar = () => cab.classList.toggle('solida', scrollY > 30);
  fijar(); addEventListener('scroll', fijar, { passive: true });
  const menu = $('#menu'); const hamb = $('#hamb');
  hamb.addEventListener('click', () => hamb.setAttribute('aria-expanded', menu.classList.toggle('abierto')));
  menu.addEventListener('click', (e) => { if (e.target.tagName === 'A') { menu.classList.remove('abierto'); hamb.setAttribute('aria-expanded', 'false'); } });
  const ch = $('#chispas');
  ch.innerHTML = Array.from({ length: 22 }, (_, i) => `<i style="left:${(i * 37) % 100}%;top:${30 + ((i * 53) % 60)}%;animation-delay:${(i * 0.61) % 7}s;animation-duration:${6 + (i % 4)}s"></i>`).join('');
  $('#anio').textContent = new Date().getFullYear();
  observar($$('.aparece'));
}

/* =====================================================================
   Panel de Juani
   ===================================================================== */
const P = { datos: null, borrador: null, cambios: false, pestana: 'citas', filtro: 'proximas', reloj: null };
const panel = $('#panel');

function abrirPanel() {
  panel.hidden = false;
  document.body.classList.add('bloqueo');
  let guardado = '';
  try { guardado = sessionStorage.getItem('mimate-codigo') || ''; } catch { /* nada */ }
  if (guardado) { entrar(guardado, true); } else pintarEntrada();
}
function cerrarPanel() {
  if (P.cambios && !panel.dataset.salir) { panel.dataset.salir = '1'; toast('Tienes cambios sin guardar. Pulsa otra vez para salir.'); return; }
  delete panel.dataset.salir;
  panel.hidden = true;
  document.body.classList.remove('bloqueo');
  clearInterval(P.reloj);
  if (location.hash === '#panel') history.replaceState(null, '', location.pathname + location.search);
  api.publico().then((j) => { publico = j; pintarCarta(); pintarHorario(); pintarPaso(); }).catch(() => {});
}

const cabPanel = (titulo = '') => `
  <div class="panel-cab">
    <a class="logo" href="#inicio" data-cerrar><small>Estética</small><b>Mímate</b></a>
    <span class="titulo">${titulo}</span>
    <div style="display:flex;gap:8px">
      ${P.datos ? '<button class="mini" type="button" data-salir-sesion>Cerrar sesión</button>' : ''}
      <button class="mini" type="button" data-cerrar>✕ Volver a la web</button>
    </div>
  </div>`;

function pintarEntrada(error = '') {
  panel.innerHTML = cabPanel() + `
    <div class="panel-cuerpo">
      <form class="entrada" id="f-entrar">
        <span class="script oro">Hola, Juani</span>
        <h2>Panel de citas</h2>
        <div class="campo"><label for="codigo">Código de acceso</label><input id="codigo" type="password" inputmode="numeric" autocomplete="current-password" required autofocus></div>
        <p class="error-global" role="alert">${esc(error)}</p>
        <button class="btn btn-oro" type="submit">${ico('i-candado')}Entrar</button>
        ${api.modo === 'demo' ? '<p class="demo-nota">Vista de demostración: el código es <b style="color:var(--oro-claro)">1234</b>. Las citas se guardan solo en este navegador. Al subir la web a Cloudflare, el código será el que pongas allí.</p>' : ''}
      </form>
    </div>`;
  setTimeout(() => $('#codigo')?.focus(), 50);
}

async function entrar(codigo, silencioso = false) {
  try {
    await api.entrar(codigo);
    try { sessionStorage.setItem('mimate-codigo', codigo); } catch { /* nada */ }
    await recargar();
    clearInterval(P.reloj);
    P.reloj = setInterval(() => { if (!P.cambios) recargar(true); }, 60000);
  } catch (e) {
    api.codigo = '';
    try { sessionStorage.removeItem('mimate-codigo'); } catch { /* nada */ }
    pintarEntrada(silencioso ? '' : e.message);
  }
}

async function recargar(soloCitas = false) {
  const d = await api.datos();
  if (soloCitas && P.datos) { P.datos.citas = d.citas; if (P.pestana === 'citas') pintarPanel(); return; }
  P.datos = d;
  P.borrador = structuredClone(d.config);
  P.cambios = false;
  pintarPanel();
}

function pintarPanel() {
  const hoy = ahoraMadrid().fecha;
  const pend = P.datos.citas.filter((c) => c.estado === 'pendiente' && c.fecha >= hoy).length;
  const tabs = [['citas', 'Citas', pend], ['horario', 'Horario'], ['cerrados', 'Días cerrados'], ['servicios', 'Servicios y precios'], ['codigo', 'Código']];
  const y = panel.scrollTop;
  panel.innerHTML = cabPanel('Panel de citas' + (api.modo === 'demo' ? ' · demostración' : '')) + `
    <div class="panel-cuerpo">
      <div class="pestanas-panel" role="tablist">
        ${tabs.map(([id, t, n]) => `<button type="button" role="tab" data-tab="${id}" aria-selected="${P.pestana === id}">${t}${n ? `<span class="cnt">${n}</span>` : ''}</button>`).join('')}
      </div>
      <div id="contenido-panel">${({ citas: vistaCitas, horario: vistaHorarioP, cerrados: vistaCerrados, servicios: vistaServiciosP, codigo: vistaCodigo })[P.pestana]()}</div>
      ${P.pestana !== 'citas' && P.pestana !== 'codigo' ? `<div class="barra-guardar"><span>${P.cambios ? 'Tienes cambios sin guardar' : ''}</span><button class="btn btn-oro" type="button" data-guardar ${P.cambios ? '' : 'disabled'}>Guardar cambios</button></div>` : ''}
    </div>`;
  panel.scrollTop = y;
}

function vistaCitas() {
  const { fecha: hoy, min: ahoraMin } = ahoraMadrid();
  const citas = P.datos.citas;
  const en7 = sumarDias(hoy, 7);
  const activas = citas.filter((c) => c.estado !== 'cancelada');
  const met = [
    [activas.filter((c) => c.fecha === hoy).length, 'Citas hoy'],
    [citas.filter((c) => c.estado === 'pendiente' && c.fecha >= hoy).length, 'Por confirmar'],
    [activas.filter((c) => c.fecha >= hoy && c.fecha <= en7).length, 'Próximos 7 días'],
    [activas.filter((c) => c.fecha.slice(0, 7) === hoy.slice(0, 7)).length, 'Este mes'],
  ];
  const filtros = { proximas: 'Próximas', pendientes: 'Por confirmar', hoy: 'Hoy', pasadas: 'Pasadas', canceladas: 'Canceladas' };
  let lista = citas;
  if (P.filtro === 'proximas') lista = citas.filter((c) => c.fecha >= hoy && c.estado !== 'cancelada');
  if (P.filtro === 'pendientes') lista = citas.filter((c) => c.fecha >= hoy && c.estado === 'pendiente');
  if (P.filtro === 'hoy') lista = citas.filter((c) => c.fecha === hoy);
  if (P.filtro === 'pasadas') lista = citas.filter((c) => c.fecha < hoy || (c.fecha === hoy && aMin(c.hora) + c.min < ahoraMin)).reverse();
  if (P.filtro === 'canceladas') lista = citas.filter((c) => c.estado === 'cancelada');
  const porDia = {};
  lista.forEach((c) => { (porDia[c.fecha] = porDia[c.fecha] || []).push(c); });
  const dias = Object.keys(porDia);
  return `
    <div class="metricas">${met.map(([n, t]) => `<div class="metrica"><b>${n}</b><span>${t}</span></div>`).join('')}</div>
    <div class="barra-filtros">
      <div class="chips">${Object.entries(filtros).map(([k, t]) => `<button class="chip" type="button" data-filtro="${k}" aria-pressed="${P.filtro === k}">${t}</button>`).join('')}</div>
      <button class="btn btn-oro btn-pq" type="button" data-nueva-cita>+ Apuntar cita</button>
    </div>
    ${dias.length ? dias.map((f) => `
      <div class="dia-citas">
        <h4>${esc(fechaLarga(f))}${f === hoy ? '<small>Hoy</small>' : ''}<small>${porDia[f].filter((c) => c.estado !== 'cancelada').length} citas</small></h4>
        ${porDia[f].map(filaCita).join('')}
      </div>`).join('') : '<div class="vacio-msg">No hay citas en esta lista.</div>'}`;
}

function filaCita(c) {
  const t = telIntl(c.tel);
  const msgConf = `Hola ${c.nombre.split(' ')[0]}, soy Juani de Estética Mímate. Te confirmo tu cita de ${c.servicioNombre} el ${fechaLarga(c.fecha).toLowerCase()} a las ${c.hora}. ¡Te espero!`;
  const msgCanc = `Hola ${c.nombre.split(' ')[0]}, soy Juani de Estética Mímate. Lo siento, no puedo atenderte el ${fechaLarga(c.fecha).toLowerCase()} a las ${c.hora}. ¿Te viene bien otro día?`;
  return `
    <div class="cita ${esc(c.estado)}">
      <div class="h">${esc(c.hora)}<small>${durTxt(c.min)}</small></div>
      <div class="q">
        <b>${esc(c.nombre)}</b><span class="estado ${esc(c.estado)}">${esc(c.estado)}</span>
        <div>${esc(c.servicioNombre)}${c.tel ? ' · ' + esc(c.tel) : ''}${c.manual ? ' · apuntada por ti' : ''}</div>
        ${c.nota ? `<div class="nota">«${esc(c.nota)}»</div>` : ''}
      </div>
      <div class="acc">
        ${c.estado === 'pendiente' ? `<button class="mini ok" type="button" data-estado="confirmada" data-id="${esc(c.id)}">${ico('i-check')}Confirmar</button>` : ''}
        ${t ? `<a class="mini wa" href="${wa(t, c.estado === 'cancelada' ? msgCanc : msgConf)}" target="_blank" rel="noopener">${ico('i-wa')}WhatsApp</a>` : ''}
        ${c.estado === 'confirmada' ? `<button class="mini" type="button" data-estado="hecha" data-id="${esc(c.id)}">Hecha</button>` : ''}
        ${c.estado !== 'cancelada' ? `<button class="mini no" type="button" data-estado="cancelada" data-id="${esc(c.id)}">Cancelar</button>` : `<button class="mini" type="button" data-estado="pendiente" data-id="${esc(c.id)}">Recuperar</button>`}
        <button class="mini no" type="button" data-borrar="${esc(c.id)}" aria-label="Borrar cita">✕</button>
      </div>
    </div>`;
}

function vistaHorarioP() {
  const b = P.borrador;
  const orden = [1, 2, 3, 4, 5, 6, 0];
  return `
    <div class="tarjeta-panel">
      <h3>Horario de cada día</h3>
      <p>Las clientas solo podrán reservar dentro de estas horas. Puedes poner mañana y tarde.</p>
      ${orden.map((d) => {
        const tr = b.horario[d] || [];
        return `<div class="fila-dia">
          <label class="interruptor"><input type="checkbox" data-abre="${d}" ${tr.length ? 'checked' : ''}> ${DIAS[d]}</label>
          <div class="tramos">
            ${tr.length ? tr.map((t, i) => `<span class="tramo"><input type="time" value="${t[0]}" data-tramo="${d}-${i}-0" aria-label="${DIAS[d]} desde"> – <input type="time" value="${t[1]}" data-tramo="${d}-${i}-1" aria-label="${DIAS[d]} hasta"><button type="button" data-quitar-tramo="${d}-${i}" aria-label="Quitar tramo">×</button></span>`).join('') : '<span class="cerrado">Cerrado</span>'}
            ${tr.length && tr.length < 3 ? `<button class="mini" type="button" data-mas-tramo="${d}">+ Tramo</button>` : ''}
          </div>
        </div>`;
      }).join('')}
    </div>
    <div class="tarjeta-panel">
      <h3>Ajustes de reserva</h3>
      <p>Cómo funcionan las reservas online.</p>
      <div class="ajustes">
        <div class="campo"><label for="a-int">Huecos cada</label><select id="a-int" data-ajuste="intervalo">${[15, 30, 45, 60].map((n) => `<option value="${n}" ${b.intervalo === n ? 'selected' : ''}>${n} minutos</option>`).join('')}</select></div>
        <div class="campo"><label for="a-ant">Antelación mínima (horas)</label><input id="a-ant" type="number" min="0" max="168" value="${b.antelacion}" data-ajuste="antelacion"></div>
        <div class="campo"><label for="a-max">Reservar hasta (días vista)</label><input id="a-max" type="number" min="1" max="365" value="${b.diasMax}" data-ajuste="diasMax"></div>
        <label class="interruptor" style="grid-column:1/-1"><input type="checkbox" data-ajuste="autoConfirmar" ${b.autoConfirmar ? 'checked' : ''}> Confirmar las citas automáticamente (si está apagado, entran como «por confirmar»)</label>
        <div class="campo" style="grid-column:1/-1"><label for="a-aviso">Aviso para las clientas (opcional)</label><input id="a-aviso" maxlength="300" value="${esc(b.aviso)}" placeholder="Ej.: Del 24 al 26 de diciembre cerrado. ¡Felices fiestas!" data-ajuste="aviso"></div>
      </div>
    </div>`;
}

function vistaCerrados() {
  const b = P.borrador;
  const hoy = ahoraMadrid().fecha;
  const futuros = b.bloqueados.filter((f) => f >= hoy);
  return `
    <div class="tarjeta-panel">
      <h3>Días cerrados</h3>
      <p>Vacaciones, festivos o días que no puedes atender. Esos días nadie podrá reservar.</p>
      <div class="ajustes">
        <div class="campo"><label for="c-desde">Desde</label><input id="c-desde" type="date" min="${hoy}"></div>
        <div class="campo"><label for="c-hasta">Hasta (opcional)</label><input id="c-hasta" type="date" min="${hoy}"></div>
        <div class="campo" style="justify-content:flex-end"><button class="btn btn-oro btn-pq" type="button" data-cerrar-dias>Cerrar esos días</button></div>
      </div>
      <div class="bloqueados">${futuros.length ? futuros.map((f) => `<span>${esc(fechaCorta(f))}<button type="button" data-abrir-dia="${f}" aria-label="Abrir ${fechaLarga(f)}">×</button></span>`).join('') : '<span class="cerrado" style="border:0;padding:0">No hay días cerrados.</span>'}</div>
    </div>`;
}

function vistaServiciosP() {
  const b = P.borrador;
  return `
    <div class="tarjeta-panel">
      <h3>Servicios y precios</h3>
      <p>Lo que cambies aquí se ve en la carta de precios y en las reservas. Deja el precio vacío para «Consultar precio» y pon 0 para «Gratis». La duración decide cuánto tiempo ocupa la cita.</p>
      <div class="scroll">
      <table class="tabla-serv">
        <thead><tr><th>Servicio</th><th>Categoría</th><th>Precio €</th><th>Desde</th><th>Minutos</th><th>Ocultar</th><th></th></tr></thead>
        <tbody>${b.servicios.map((s, i) => `
          <tr>
            <td style="min-width:220px"><input type="text" value="${esc(s.nombre)}" data-s="${i}" data-k="nombre" aria-label="Nombre"></td>
            <td style="min-width:150px"><select data-s="${i}" data-k="cat" aria-label="Categoría">${CATEGORIAS.map((c) => `<option value="${c.id}" ${c.id === s.cat ? 'selected' : ''}>${c.nombre}</option>`).join('')}</select></td>
            <td style="min-width:90px"><input type="text" inputmode="decimal" value="${s.precio === null ? '' : (s.precio / 100).toFixed(2).replace('.', ',')}" data-s="${i}" data-k="precio" aria-label="Precio"></td>
            <td><input type="checkbox" ${s.desde ? 'checked' : ''} data-s="${i}" data-k="desde" aria-label="Precio desde"></td>
            <td style="min-width:80px"><input type="number" min="5" max="480" step="5" value="${s.min}" data-s="${i}" data-k="min" aria-label="Minutos"></td>
            <td><input type="checkbox" ${s.oculto ? 'checked' : ''} data-s="${i}" data-k="oculto" aria-label="Ocultar"></td>
            <td><button class="x" type="button" data-borrar-serv="${i}" aria-label="Quitar servicio">×</button></td>
          </tr>`).join('')}</tbody>
      </table>
      </div>
      <button class="mini" type="button" data-nuevo-serv style="margin-top:14px">+ Añadir servicio</button>
    </div>`;
}

function vistaCodigo() {
  return `
    <form class="tarjeta-panel" id="f-codigo" style="max-width:520px">
      <h3>Cambiar código de acceso</h3>
      <p>Mínimo 4 caracteres. Guárdalo bien: es la llave de tu panel.</p>
      <div class="campo"><label for="n1">Nuevo código</label><input id="n1" type="password" autocomplete="new-password" required minlength="4"></div>
      <div class="campo" style="margin-top:12px"><label for="n2">Repítelo</label><input id="n2" type="password" autocomplete="new-password" required minlength="4"></div>
      <p class="error-global" id="e-cod" role="alert"></p>
      <button class="btn btn-oro" type="submit" style="margin-top:8px">Cambiar código</button>
    </form>`;
}

function marcarCambio() {
  P.cambios = true;
  const barra = $('.barra-guardar', panel);
  if (barra) { barra.querySelector('span').textContent = 'Tienes cambios sin guardar'; barra.querySelector('button').disabled = false; }
}

function confirmar(texto, accion, boton = 'Sí, borrar') {
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `<div class="caja" role="alertdialog" aria-modal="true"><h3>¿Seguro?</h3><p>${esc(texto)}</p><div class="botones" style="justify-content:flex-end;margin-top:20px"><button class="btn btn-suave btn-pq" type="button" data-no>No</button><button class="btn btn-oro btn-pq" type="button" data-si>${esc(boton)}</button></div></div>`;
  document.body.append(m);
  m.querySelector('[data-si]').focus();
  m.addEventListener('click', (e) => {
    if (e.target.closest('[data-si]')) { m.remove(); accion(); }
    else if (e.target.closest('[data-no]') || e.target === m) m.remove();
  });
}

function modalNuevaCita() {
  const hoy = ahoraMadrid().fecha;
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `<form class="caja" id="f-manual">
    <h3>Apuntar cita</h3>
    <p style="color:var(--apagado);font-size:14px;margin:-8px 0 16px">Para citas que te piden por teléfono o en persona. Ocupa el hueco en la web.</p>
    <div class="form">
      <div class="campo ancho"><label for="m-serv">Servicio</label><select id="m-serv" name="servicio">${P.datos.config.servicios.map((s) => `<option value="${esc(s.id)}">${esc(s.nombre)}</option>`).join('')}</select></div>
      <div class="campo"><label for="m-fecha">Día</label><input id="m-fecha" name="fecha" type="date" value="${hoy}" required></div>
      <div class="campo"><label for="m-hora">Hora</label><input id="m-hora" name="hora" type="time" required step="300"></div>
      <div class="campo"><label for="m-nombre">Nombre</label><input id="m-nombre" name="nombre" required></div>
      <div class="campo"><label for="m-tel">Teléfono</label><input id="m-tel" name="tel" type="tel"></div>
      <div class="campo ancho"><label for="m-nota">Nota</label><input id="m-nota" name="nota"></div>
    </div>
    <p class="error-global" id="e-manual"></p>
    <div class="botones" style="justify-content:flex-end;margin-top:16px"><button class="btn btn-suave btn-pq" type="button" data-no>Cancelar</button><button class="btn btn-oro btn-pq" type="submit">Guardar cita</button></div>
  </form>`;
  document.body.append(m);
  m.addEventListener('click', (e) => { if (e.target.closest('[data-no]') || e.target === m) m.remove(); });
  m.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    if (!d.hora || !d.nombre.trim()) { $('#e-manual').textContent = 'Pon al menos la hora y el nombre.'; return; }
    try {
      const r = await api.citaManual(d);
      P.datos.citas = r.citas;
      m.remove();
      toast('Cita apuntada');
      pintarPanel();
    } catch (err) { $('#e-manual').textContent = err.message; }
  });
  setTimeout(() => $('#m-hora')?.focus(), 50);
}

const precioDeTexto = (v) => {
  const t = String(v).trim().replace(',', '.');
  if (t === '') return null;
  const n = Math.round(parseFloat(t) * 100);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

panel.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (e.target.id === 'f-entrar') {
    const b = e.target.querySelector('button');
    b.disabled = true;
    await entrar($('#codigo').value.trim());
  }
  if (e.target.id === 'f-codigo') {
    const a = $('#n1').value; const b2 = $('#n2').value;
    if (a.length < 4) { $('#e-cod').textContent = 'Mínimo 4 caracteres.'; return; }
    if (a !== b2) { $('#e-cod').textContent = 'Los dos códigos no coinciden.'; return; }
    try {
      await api.cambiarCodigo(a);
      api.codigo = a;
      try { sessionStorage.setItem('mimate-codigo', a); } catch { /* nada */ }
      toast('Código cambiado');
      e.target.reset();
    } catch (err) { $('#e-cod').textContent = err.message; }
  }
});

panel.addEventListener('click', async (e) => {
  const t = e.target.closest('button,a');
  if (!t) return;
  const b = P.borrador;
  if ('cerrar' in t.dataset) { e.preventDefault(); cerrarPanel(); return; }
  if ('salirSesion' in t.dataset) {
    try { sessionStorage.removeItem('mimate-codigo'); } catch { /* nada */ }
    api.codigo = ''; P.datos = null; P.cambios = false; clearInterval(P.reloj); pintarEntrada(); return;
  }
  if (t.dataset.tab) { P.pestana = t.dataset.tab; pintarPanel(); return; }
  if (t.dataset.filtro) { P.filtro = t.dataset.filtro; pintarPanel(); return; }
  if ('nuevaCita' in t.dataset) { modalNuevaCita(); return; }
  if (t.dataset.estado) {
    try {
      const r = await api.cambiarCita(t.dataset.id, { estado: t.dataset.estado });
      P.datos.citas = r.citas;
      toast({ confirmada: 'Cita confirmada. Avísale por WhatsApp.', cancelada: 'Cita cancelada. El hueco vuelve a estar libre.', hecha: 'Marcada como hecha', pendiente: 'Cita recuperada' }[t.dataset.estado]);
      pintarPanel();
    } catch (err) { toast(err.message); }
    return;
  }
  if (t.dataset.borrar) {
    confirmar('La cita se borrará para siempre. Si solo quieres liberar el hueco, mejor «Cancelar».', async () => {
      try { const r = await api.borrarCita(t.dataset.borrar); P.datos.citas = r.citas; pintarPanel(); toast('Cita borrada'); } catch (err) { toast(err.message); }
    });
    return;
  }
  if (t.dataset.masTramo) { const d = t.dataset.masTramo; const tr = b.horario[d]; const ult = tr[tr.length - 1]; tr.push([ult ? ult[1] : '16:00', '20:00']); marcarCambio(); pintarPanel(); return; }
  if (t.dataset.quitarTramo) { const [d, i] = t.dataset.quitarTramo.split('-').map(Number); b.horario[d].splice(i, 1); marcarCambio(); pintarPanel(); return; }
  if ('cerrarDias' in t.dataset) {
    const desde = $('#c-desde').value; const hasta = $('#c-hasta').value || desde;
    if (!desde) { toast('Elige al menos el día «Desde»'); return; }
    if (hasta < desde) { toast('«Hasta» no puede ser antes que «Desde»'); return; }
    let f = desde; let n = 0;
    while (f <= hasta && n < 370) { if (!b.bloqueados.includes(f)) b.bloqueados.push(f); f = sumarDias(f, 1); n++; }
    b.bloqueados.sort();
    const choques = P.datos.citas.filter((c) => c.estado !== 'cancelada' && c.fecha >= desde && c.fecha <= hasta).length;
    marcarCambio(); pintarPanel();
    if (choques) toast(`Ojo: tienes ${choques} cita(s) esos días. Revísalas en «Citas».`);
    return;
  }
  if (t.dataset.abrirDia) { b.bloqueados = b.bloqueados.filter((f) => f !== t.dataset.abrirDia); marcarCambio(); pintarPanel(); return; }
  if ('nuevoServ' in t.dataset) { b.servicios.push({ id: 's-' + Date.now().toString(36), cat: 'facial', nombre: 'Nuevo servicio', precio: 0, desde: false, min: 60, oculto: false }); marcarCambio(); pintarPanel(); return; }
  if (t.dataset.borrarServ) {
    const i = Number(t.dataset.borrarServ);
    confirmar(`¿Quitar «${b.servicios[i].nombre}» de la web?`, () => { b.servicios.splice(i, 1); marcarCambio(); pintarPanel(); }, 'Sí, quitar');
    return;
  }
  if ('guardar' in t.dataset) {
    t.disabled = true;
    try {
      const r = await api.guardarConfig(P.borrador);
      P.datos.config = r.config; P.borrador = structuredClone(r.config); P.cambios = false;
      toast('Cambios guardados');
      pintarPanel();
    } catch (err) { t.disabled = false; toast(err.message); }
  }
});

panel.addEventListener('change', (e) => {
  const t = e.target; const b = P.borrador;
  if (!b) return;
  if (t.dataset.abre) {
    const d = t.dataset.abre;
    b.horario[d] = t.checked ? [['09:30', '14:00'], ['17:00', '20:30']] : [];
    marcarCambio(); pintarPanel(); return;
  }
  if (t.dataset.tramo) { const [d, i, k] = t.dataset.tramo.split('-').map(Number); b.horario[d][i][k] = t.value; marcarCambio(); return; }
  if (t.dataset.ajuste) {
    const k = t.dataset.ajuste;
    b[k] = t.type === 'checkbox' ? t.checked : (k === 'aviso' ? t.value : Number(t.value));
    marcarCambio(); return;
  }
  if (t.dataset.s !== undefined) {
    const s = b.servicios[Number(t.dataset.s)]; const k = t.dataset.k;
    if (k === 'precio') s.precio = precioDeTexto(t.value);
    else if (k === 'min') s.min = Number(t.value) || 60;
    else if (t.type === 'checkbox') s[k] = t.checked;
    else s[k] = t.value;
    marcarCambio();
  }
});
panel.addEventListener('input', (e) => { if (e.target.dataset.ajuste === 'aviso' || e.target.dataset.k === 'nombre') e.target.dispatchEvent(new Event('change', { bubbles: true })); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden && !$('.modal')) cerrarPanel(); });

function rutaHash() { if (location.hash === '#panel' && panel.hidden) abrirPanel(); }
addEventListener('hashchange', rutaHash);
document.addEventListener('click', (e) => { const a = e.target.closest('a[href="#panel"]'); if (a) { e.preventDefault(); abrirPanel(); } });

/* ---------- arranque ---------- */
(async () => {
  pintarGaleria();
  try { publico = await api.iniciar(); } catch { /* usamos la configuración inicial */ }
  pintarCarta();
  pintarHorario();
  pintarPaso();
  rutaHash();
})();
