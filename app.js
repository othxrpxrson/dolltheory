// Catálogo Doll Theory: los datos se editan en productos.json
const $ = id => document.getElementById(id);
// Colores de fondo de cada tarjeta (se alternan, dentro de la paleta de la marca)
const TONOS = [['#8a1462', '#3D0A28'], ['#5a1a6e', '#1f0a24'], ['#b0106a', '#3D0A28'], ['#6b0f2e', '#1a070d'], ['#c0328f', '#45093a']];

fetch('productos.json', { cache: 'no-cache' }).then(r => r.json()).then(d => {
  // Vendido = se oculta · Separado = se muestra con etiqueta «Separado»
  d.productos = d.productos.filter(p => p.disponible !== false && p.estado !== 'vendido');
  const sep = p => p.estado === 'separado';
  const ig = `https://ig.me/m/${d.instagram}`;
  $('envios').textContent = d.envios;
  $('pago').textContent = d.pago;
  $('separar').textContent = d.separar;
  $('ig').href = `https://instagram.com/${d.instagram}`;
  const frases = [...d.promos.split(' · '), d.separar, 'Pago con ' + d.pago, 'Envíos a todo el Perú', 'Talla S', 'Piezas únicas'];
  const tira = frases.map(f => `<span>✦ ${f}</span>`).join('');
  $('cinta').innerHTML = tira + tira;

  // Mensaje para el chat: nombre, precio y enlace a la foto de la prenda
  const mensaje = p => `Hola! Quiero pedir: ${p.nombre}${p.talla ? ` (talla ${p.talla})` : ''} - S/ ${p.precio}
${new URL(p.foto, location.href).href}`;
  // Un producto puede tener su propio WhatsApp (campo «whatsapp»)
  const pedir = p => (p.whatsapp || d.whatsapp)
    ? `<a class="btn" href="https://wa.me/${p.whatsapp || d.whatsapp}?text=${encodeURIComponent(mensaje(p))}" target="_blank" rel="noopener">Pedir por WhatsApp</a>`
    : `<a class="btn" data-pedir="${p.id}" href="${ig}?text=${encodeURIComponent(mensaje(p))}" target="_blank" rel="noopener">Pedir por Instagram</a>`;
  // Instagram no deja adjuntar fotos por enlace: se copia el mensaje con la foto para pegarlo en el chat
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-pedir]'); if (!a) return;
    const p = d.productos.find(x => x.id === a.dataset.pedir);
    navigator.clipboard && navigator.clipboard.writeText(mensaje(p)).catch(() => {});
    document.querySelectorAll('.aviso').forEach(t => { t.classList.add('on'); clearTimeout(t.h); t.h = setTimeout(() => t.classList.remove('on'), 4500); });
  });
  const tono = i => `--c1:${TONOS[i % TONOS.length][0]};--c2:${TONOS[i % TONOS.length][1]}`;

  // Aparición al hacer scroll
  const obs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
  }), { threshold: .12 });

  const lst = v => [].concat(v || []).filter(Boolean);
  const SING = { Abrigos: 'Abrigo', Vestidos: 'Vestido', Tops: 'Top', Pantalones: 'Pantalón', Conjuntos: 'Conjunto', Corsets: 'Corset', Faldas: 'Falda', Shorts: 'Short' };
  const filtro = { tipo: 'Todo', estilo: 'Todo' };
  const otro = p => p.seccion === 'otros';
  const pintar = () => {
    const lista = d.productos.filter(p => !otro(p) && (filtro.tipo === 'Todo' || p.tipo === filtro.tipo) && (filtro.estilo === 'Todo' || lst(p.estilo).includes(filtro.estilo)));
    if (!lista.length) { $('grid').innerHTML = '<p class="vacio">No hay prendas con ese filtro ✦</p>'; return; }
    $('grid').innerHTML = lista.map((p, i) => `<article class="card${sep(p) ? ' separado' : ''}" style="transition-delay:${(i % 4) * 80}ms">
      <div class="card-in">
        <div class="escena" data-id="${p.id}" style="${tono(+p.id)};animation-delay:-${(i * .7) % 4.5}s">
          <span class="etiqueta">${SING[p.tipo] || p.tipo}</span>
          ${sep(p) ? '<span class="sello">Separado</span>' : ''}
          ${lst(p.estilo).length ? `<span class="etiqueta estilo">${lst(p.estilo).join(' · ')}</span>` : ''}
          <img src="${p.foto}" alt="${p.nombre}" loading="lazy">
        </div>
        <div class="info"><h2>${p.nombre}</h2>
          <div class="meta"><span class="precio">S/ ${p.precio}</span><span>Talla ${p.talla}</span></div>
          ${p.detalle ? `<p class="detalle">⚠ Detalle de uso</p>` : ''}
          ${pedir(p)}</div>
      </div></article>`).join('');
    $('grid').querySelectorAll('.card').forEach(c => obs.observe(c));
  };

  // Apartado «Otros»: no entra en los filtros de ropa
  const otros = d.productos.filter(otro);
  $('otros').hidden = !otros.length;
  $('grid-otros').innerHTML = otros.map((p, i) => `<article class="card${sep(p) ? ' separado' : ''}" style="transition-delay:${(i % 4) * 80}ms">
    <div class="card-in">
      <div class="escena foto" data-id="${p.id}" style="${tono(i)}">
        <span class="etiqueta">${p.tipo}</span>
        ${sep(p) ? '<span class="sello">Separado</span>' : ''}
        <img src="${p.foto}" alt="${p.nombre}" loading="lazy">
      </div>
      <div class="info"><h2>${p.nombre}</h2>
        <div class="meta"><span class="precio">S/ ${p.precio}</span></div>
        ${pedir(p)}</div>
    </div></article>`).join('');
  $('grid-otros').querySelectorAll('.card').forEach(c => obs.observe(c));

  // Vista ampliada al tocar la prenda
  $('grid').onclick = $('grid-otros').onclick = e => {
    const esc = e.target.closest('.escena'); if (!esc) return;
    const p = d.productos.find(x => x.id === esc.dataset.id);
    $('vista').querySelector('.vista-escena').style.cssText = tono(+p.id || 0);
    $('vista-img').src = p.foto; $('vista-img').alt = p.nombre;
    $('vista-nombre').textContent = p.nombre;
    $('vista-precio').textContent = `S/ ${p.precio}`;
    $('vista-talla').textContent = otro(p) ? '' : `Talla ${p.talla}`;
    $('vista-datos').innerHTML = otro(p) ? p.specs.map(x => `<li>${x}</li>`).join('') : '';
    $('vista').querySelector('.vista-escena').classList.toggle('foto', otro(p));
    $('vista-detalle').textContent = p.detalle ? `⚠ ${p.detalle}` : '';
    const fotos = p.fotos || (p.foto2 ? [p.foto, p.foto2] : []);
    $('vista-fotos').innerHTML = fotos.length ? fotos.map((f, i) => `<button class="mini${i ? '' : ' activa'}" data-f="${f}"><img src="${f}" alt="Foto ${i + 1}"></button>`).join('') : '';
    $('vista-sep').textContent = sep(p) || otro(p) ? '' : `✦ ${d.separar}`;
    $('vista-btn').innerHTML = sep(p) ? '<p class="sello-txt">Separado · escríbenos por si se libera</p>' + pedir(p) : pedir(p);
    $('vista').showModal();
  };
  $('vista').onclick = e => { if (e.target === $('vista')) $('vista').close(); };
  $('vista-fotos').onclick = e => {
    const b = e.target.closest('.mini'); if (!b) return;
    $('vista-img').src = b.dataset.f;
    $('vista-fotos').querySelectorAll('.mini').forEach(x => x.classList.toggle('activa', x === b));
  };

  // Inclinación 3D suave al pasar el mouse
  $('grid').onpointermove = e => {
    const c = e.target.closest('.card-in'); if (!c || e.pointerType !== 'mouse') return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
  };
  $('grid').onpointerout = e => { const c = e.target.closest('.card-in'); if (c && !c.contains(e.relatedTarget)) c.style.transform = ''; };

  const fila = (clave, nombre) => `<div class="fila" data-clave="${clave}"><span class="fila-nombre">${nombre}</span>` +
    ['Todo', ...new Set(d.productos.filter(p => !otro(p)).flatMap(p => lst(p[clave])))].map(t => `<button aria-pressed="${t === 'Todo'}">${t}</button>`).join('') + '</div>';
  $('filtros').innerHTML = fila('tipo', 'Prenda') + fila('estilo', 'Estilo');
  $('filtros').onclick = e => {
    if (e.target.tagName !== 'BUTTON') return;
    const f = e.target.parentElement;
    [...f.querySelectorAll('button')].forEach(b => b.setAttribute('aria-pressed', b === e.target));
    filtro[f.dataset.clave] = e.target.textContent;
    pintar();
  };
  pintar();
});

// Logo: se inclina y refleja la luz donde está el dedo/mouse; al tocarlo rebota y suelta chispas
(() => {
  const L = $('logo3d');
  const mover = (x, y) => {
    const r = L.getBoundingClientRect(), cl = v => Math.max(-.5, Math.min(.5, v)) + .5;
    const px = cl((x - r.left) / r.width - .5), py = cl((y - r.top) / r.height - .5);
    L.style.setProperty('--ry', `${(px - .5) * 22}deg`); L.style.setProperty('--rx', `${(.5 - py) * 22}deg`);
    L.style.setProperty('--gx', `${px * 100}%`); L.style.setProperty('--gy', `${py * 100}%`);
  };
  addEventListener('pointermove', e => { if (e.clientY < innerHeight) mover(e.clientX, e.clientY); });
  // En celular, la inclinación sigue al giro del teléfono
  addEventListener('deviceorientation', e => {
    if (e.gamma == null) return;
    const r = L.getBoundingClientRect();
    mover(r.left + r.width * (.5 + e.gamma / 60), r.top + r.height * (.5 + (e.beta - 45) / 60));
  });
  L.addEventListener('click', e => {
    L.classList.remove('toque'); void L.offsetWidth; L.classList.add('toque');
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('span'), ang = Math.random() * 6.28, dist = 60 + Math.random() * 90;
      s.className = 'chispa'; s.textContent = Math.random() < .5 ? '✦' : '✧';
      s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--dx:${Math.cos(ang) * dist}px;--dy:${Math.sin(ang) * dist}px;--t:${10 + Math.random() * 16}px`;
      document.body.append(s); setTimeout(() => s.remove(), 950);
    }
  });
})();

// Brillos que suben lentamente (destellos rosas)
(() => {
  const cv = $('brillos'), cx = cv.getContext('2d');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let W, H, ps;
  const nuevo = () => ({ x: Math.random() * W, y: H + Math.random() * H, r: Math.random() * 1.8 + .4, v: Math.random() * .4 + .15, f: Math.random() * 6 });
  const medir = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; ps = Array.from({ length: Math.min(70, W / 12) }, nuevo); };
  addEventListener('resize', medir); medir();
  (function tick(t) {
    cx.clearRect(0, 0, W, H);
    for (const p of ps) {
      p.y -= p.v; p.x += Math.sin(t / 1500 + p.f) * .3;
      if (p.y < -10) Object.assign(p, nuevo(), { y: H + 10 });
      const a = .35 + .35 * Math.sin(t / 400 + p.f);
      cx.fillStyle = `rgba(255,159,224,${a})`; cx.shadowColor = '#E054BC'; cx.shadowBlur = 8;
      cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill();
    }
    requestAnimationFrame(tick);
  })(0);
})();
