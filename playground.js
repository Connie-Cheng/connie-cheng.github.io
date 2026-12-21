// Playground: videos autoplay (paused with reduced motion);
// opening a piece shows it large with its label, and the arrows walk the catalogue.
(function(){
  const hits = [...document.querySelectorAll('.gx-hit')]; if (!hits.length) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // videos autoplay like the rest of the site; with reduced motion they stay on their first frame
  if (still) document.querySelectorAll('.gx-hit video').forEach(v => { v.autoplay = false; v.pause(); });

  const lb = document.querySelector('.gx-lb'), stage = lb.querySelector('.gx-stage');
  const $ = s => lb.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let cur = -1;
  function show(i){
    cur = (i + hits.length) % hits.length; const b = hits[cur], d = b.dataset;
    const src = b.querySelector('video,img'), m = document.createElement(src.tagName === 'VIDEO' ? 'video' : 'img');
    if (m.tagName === 'VIDEO'){ m.src = src.getAttribute('src'); m.poster = src.getAttribute('poster'); m.muted = true; m.loop = true; m.playsInline = true; m.autoplay = !still; }
    else { m.src = src.getAttribute('src'); m.alt = d.t; }
    m.className = src.className;
    const crop = src.closest('.crop');
    if (crop){ const w = document.createElement('span'); w.className = crop.className; w.append(m); stage.replaceChildren(w); }
    else stage.replaceChildren(m);
    $('.gx-ln').textContent = 'N° ' + d.n;
    $('h2').textContent = d.t;
    $('.gx-meta').textContent = d.meta || '';
    $('.gx-what').textContent = d.what || '';
    $('.gx-why').textContent = d.why || '';
    $('.gx-links').innerHTML = (d.case ? `<a href="${esc(d.case)}">case study &rarr;</a>` : '') +
      (d.try ? `<a href="${esc(d.try)}" target="_blank" rel="noopener">${esc(d.tl)} &#8599;</a>` : '');
    if (!lb.open){
      // the custom cursor lives in <body>, under the dialog's top layer: carry it inside while open
      const dot = document.querySelector('.cursor'); if (dot) lb.appendChild(dot);
      lb.showModal();
    }
    if (m.play && !still) m.play().catch(() => {});
  }
  hits.forEach((b, i) => b.addEventListener('click', () => show(i)));
  const close = () => lb.close();
  $('.gx-x').addEventListener('click', close);
  $('.gx-prev').addEventListener('click', () => show(cur - 1));
  $('.gx-next').addEventListener('click', () => show(cur + 1));
  // clicks inside the open piece never reach the page's sticker wall
  lb.addEventListener('click', e => { e.stopPropagation(); if (e.target === lb) close(); });
  lb.addEventListener('close', () => { stage.replaceChildren();
    const dot = lb.querySelector('.cursor'); if (dot) document.body.appendChild(dot); if (hits[cur]) hits[cur].focus({preventScroll:true}); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight'){ e.preventDefault(); show(cur + 1); }
    else if (e.key === 'ArrowLeft'){ e.preventDefault(); show(cur - 1); }
  });
})();

// Title easter egg: pull the lever and the title spins like a slot reel through eight names,
// each in its own font and colour, landing on a different one each pull.
(function(){
  const lever = document.querySelector('.gx-lever'), h1 = document.querySelector('.pg-title h1');
  if (!lever || !h1) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WORDS = ['Playground', 'Workshop', 'Experiments', 'Toybox', 'Sketchbook', 'Sandbox', 'Side quests', 'fun_builds()'];
  const rnd = n => Math.floor(Math.random() * n);
  const mk = k => {
    const w = WORDS[k], o = document.createElement('span'), i = document.createElement('span');
    o.className = 'rw'; i.className = 'rw-i rw-' + w.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, '');
    if (w === 'Toybox') [...w].forEach(c => { const l = document.createElement('i'); l.textContent = c; i.append(l); });
    else if (w.endsWith('()')){ const f = document.createElement('span'), p = document.createElement('span'); f.textContent = w.slice(0, -2); p.className = 'pn'; p.textContent = '()'; i.append(f, p); }
    else i.textContent = w;
    o.append(i); return o;
  };
  let cur = 0, win = null, strip = null, busy = false;
  function setup(){
    win = document.createElement('span'); win.className = 'reel'; win.setAttribute('aria-hidden', 'true');
    strip = document.createElement('span'); strip.className = 'reel-s'; win.append(strip);
    strip.append(mk(cur)); h1.replaceChildren(win); h1.setAttribute('aria-label', WORDS[cur]);
    win.style.width = strip.firstChild.offsetWidth + 'px';
  }
  lever.addEventListener('click', () => {
    if (busy) return; busy = true;
    if (!win) setup();
    let next; do next = rnd(WORDS.length); while (next === cur);
    const seq = [cur], laps = still ? 0 : 11 + rnd(4);
    for (let i = 0; i < laps; i++){ let k; do k = rnd(WORDS.length); while (k === seq[seq.length - 1] || (i === laps - 1 && k === next)); seq.push(k); }
    seq.push(next);
    strip.style.transition = 'none'; strip.style.transform = 'none';
    strip.replaceChildren(...seq.map(mk));
    const target = strip.lastChild, h = win.offsetHeight, D = still ? 0 : 1600;
    lever.classList.remove('pulled'); void lever.offsetWidth; lever.classList.add('pulled');
    requestAnimationFrame(() => {
      strip.style.transition = `transform ${D}ms cubic-bezier(.12,.7,.16,1)`;
      strip.style.transform = `translateY(${-(seq.length - 1) * h}px)`;
      win.style.transition = D ? `width ${D * .5}ms ease ${D * .5}ms` : 'none';
      win.style.width = target.offsetWidth + 'px';
    });
    setTimeout(() => {
      cur = next; const w = mk(cur);
      strip.style.transition = 'none'; strip.style.transform = 'none'; strip.replaceChildren(w);
      h1.setAttribute('aria-label', WORDS[cur]); w.classList.add('land');
      setTimeout(() => lever.classList.remove('pulled'), 300);
      busy = false;
    }, D + 40);
  });
})();
