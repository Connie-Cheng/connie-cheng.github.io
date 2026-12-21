(function(){
  // ----- Draggable notes and specimens (desktop) -----
  const canDrag = () => matchMedia('(min-width: 701px)').matches;
  document.querySelectorAll('[data-drag-area]').forEach(area => {
    let z = 5;
    area.querySelectorAll('.note').forEach(el => {
      let sx, sy, ol, ot, on = false;
      el.addEventListener('pointerdown', e => {
        if (!canDrag() || e.button !== 0) return;
        on = true; el.setPointerCapture(e.pointerId); el.classList.add('dragging');
        el.style.zIndex = ++z; sx = e.clientX; sy = e.clientY; ol = el.offsetLeft; ot = el.offsetTop;
      });
      el.addEventListener('pointermove', e => {
        if (!on) return;
        el.style.left = Math.max(0, Math.min(area.clientWidth - el.offsetWidth, ol + e.clientX - sx)) + 'px';
        el.style.top  = Math.max(0, Math.min(area.clientHeight - el.offsetHeight, ot + e.clientY - sy)) + 'px';
      });
      const end = () => { on = false; el.classList.remove('dragging'); };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    });
  });

  // ----- Footer clock -----
  const clock = document.getElementById('clock');
  if (clock){
    const tick = () => { try { clock.textContent = new Date().toLocaleTimeString('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'}).toLowerCase(); } catch(e){} };
    tick(); setInterval(tick, 30000);
  }

  // ----- Cursor: a small dot that follows the pointer exactly (no easing).
  // Over anything clickable it turns red (same size); over an image or video you can open,
  // it becomes a small looking glass. Same on every page. -----
  const fine = matchMedia('(pointer: fine)').matches;
  if (fine){
    document.documentElement.classList.add('has-cursor');
    const dot = document.createElement('div');
    dot.className = 'cursor'; dot.setAttribute('aria-hidden','true');
    dot.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l5.5 5.5"/></svg>';
    document.body.appendChild(dot);
    addEventListener('pointermove', e => { dot.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; dot.classList.add('on'); }, {passive:true});
    document.documentElement.addEventListener('pointerleave', () => dot.classList.remove('on'));
    document.addEventListener('pointerover', e => {
      const t = e.target;
      const view = !!t.closest('[data-pigment="view"],.piece .pc-link,.piece .zoom');
      dot.classList.toggle('c-view', view);
      dot.classList.toggle('c-link', !view && !!t.closest('a,button,summary,label,[role="button"]'));
    });
  }
})();

(function(){
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // ----- Cycle artifact variants, staggered so they never all change at once -----
  document.querySelectorAll('.art').forEach((art, i) => {
    const vs = art.querySelectorAll('.v');
    if (!vs.length) return;
    vs[0].classList.add('on');
    if (vs.length < 2 || still) return;
    let k = 0;
    setTimeout(() => setInterval(() => {
      vs[k].classList.remove('on'); k = (k + 1) % vs.length; vs[k].classList.add('on');
    }, 3600), i * 520);
  });

  // ----- Work filter: all / design / research -----
  const buttons = document.querySelectorAll('.filters button');
  const cards = document.querySelectorAll('[data-kinds]');
  function filter(kind){
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === kind)));
    cards.forEach(c => c.classList.toggle('hide', kind !== 'all' && !c.dataset.kinds.includes(kind)));
  }
  buttons.forEach(b => b.addEventListener('click', () => filter(b.dataset.filter)));
  // "designer" / "researcher" in the tagline jump to work, pre-filtered
  document.querySelectorAll('.role').forEach(r => r.addEventListener('click', () => filter(r.dataset.kind)));
  const m = location.hash.match(/work-(design|research)/);
  if (m) filter(m[1]);
})();

// ===== Lab desktop =====
(function(){
  const desk = document.querySelector('.desk');
  if (!desk) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = () => matchMedia('(min-width: 761px)').matches;
  let z = 10;

  // menubar clock
  const mclock = desk.querySelector('#desk-clock');
  const tick = () => { const d = new Date(); mclock.textContent = d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'America/New_York'}) + '  ' + d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/New_York'}); };
  tick(); setInterval(tick, 30000);

  // drag anything; windows drag by their title bar; a click without movement opens files
  function makeDraggable(el){
    let sx, sy, ol, ot, on = false, moved = false;
    el.addEventListener('pointerdown', e => {
      if (!wide() || e.button !== 0) return;
      if (el.querySelector('.titlebar') && !e.target.closest('.titlebar')) return;
      if (e.target.closest('.dots i')) return;
      on = true; moved = false; el.setPointerCapture(e.pointerId); el.classList.add('dragging');
      el.style.zIndex = ++z; sx = e.clientX; sy = e.clientY; ol = el.offsetLeft; ot = el.offsetTop;
    });
    el.addEventListener('pointermove', e => {
      if (!on) return;
      if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 4) moved = true;
      el.style.left = Math.max(0, Math.min(desk.clientWidth - el.offsetWidth, ol + e.clientX - sx)) + 'px';
      el.style.top = Math.max(30, Math.min(desk.clientHeight - el.offsetHeight, ot + e.clientY - sy)) + 'px';
    });
    const end = () => { if (!on) return; on = false; el.classList.remove('dragging'); if (!moved && el.dataset.open) openFile(el); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    if (el.dataset.open) el.addEventListener('keydown', e => { if (e.key === 'Enter') openFile(el); });
    if (el.dataset.open) el.addEventListener('click', () => { if (!wide()) openFile(el); });
  }
  desk.querySelectorAll('.item').forEach(makeDraggable);

  // open a file into a window
  function openFile(el){
    const tpl = document.getElementById('open-' + el.dataset.open);
    if (!tpl) return;
    const w = document.createElement('div');
    w.className = 'item win shadow opened';
    w.innerHTML = `<div class="titlebar"><span class="dots"><i title="close"></i><i></i><i></i></span><span class="t">${el.dataset.name}</span></div>` + tpl.innerHTML;
    desk.appendChild(w);
    const x = Math.min(desk.clientWidth - w.offsetWidth - 16, el.offsetLeft + 40);
    w.style.left = Math.max(16, x) + 'px'; w.style.top = Math.max(44, Math.min(desk.clientHeight - w.offsetHeight - 70, el.offsetTop - 40)) + 'px';
    w.style.zIndex = ++z;
    w.querySelector('.dots i').addEventListener('click', () => w.remove());
    makeDraggable(w);
    w.querySelectorAll('canvas[data-sketch]').forEach(startSketch);
    w.querySelectorAll('[data-book]').forEach(initBook);
    if (!wide()) w.scrollIntoView({block:'center'});
  }

  // view menu in the menubar filters the desk
  const mbtn = desk.querySelector('.menu-btn'), mlist = desk.querySelector('.menu-list');
  if (mbtn){
    const close = () => { mlist.hidden = true; mbtn.setAttribute('aria-expanded','false'); };
    mbtn.addEventListener('click', e => { e.stopPropagation(); const o = mlist.hidden; mlist.hidden = !o; mbtn.setAttribute('aria-expanded', String(o)); });
    document.addEventListener('click', e => { if (!e.target.closest('.menu')) close(); });
    mlist.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      const cat = b.dataset.cat;
      mlist.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', String(x === b)));
      desk.querySelectorAll('.item[data-cat]').forEach(it => it.classList.toggle('off', cat !== 'all' && it.dataset.cat !== cat));
      close();
    }));
  }

  // sketchbook: flip through pages
  function initBook(book){
    const pages = book.querySelectorAll('.bpage'), count = book.querySelector('.count'); let k = 0;
    const show = () => { pages.forEach((p, i) => p.classList.toggle('on', i === k)); count.textContent = (k + 1) + ' / ' + pages.length; };
    book.querySelectorAll('[data-dir]').forEach(b => b.addEventListener('click', () => { k = (k + (+b.dataset.dir) + pages.length) % pages.length; show(); }));
    show();
  }

  // tiny generative sketches
  function startSketch(c){
    const ctx = c.getContext('2d'); const kind = c.dataset.sketch;
    const fit = () => { const r = c.getBoundingClientRect(); c.width = r.width * devicePixelRatio; c.height = r.height * devicePixelRatio; };
    fit(); let t = 0, mx = .5, my = .5;
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; my = (e.clientY - r.top) / r.height; });
    const frame = () => {
      if (!c.isConnected) return;
      const W = c.width, H = c.height; ctx.clearRect(0,0,W,H);
      if (kind === 'sound'){
        for (let k = 0; k < 5; k++){
          ctx.beginPath(); ctx.lineWidth = 1.5 * devicePixelRatio;
          ctx.strokeStyle = ['#E5482A','#B9D8F3','#D9DD6A','#D5D0F7','#F7CDB9'][k];
          for (let x = 0; x <= W; x += 4){
            const y = H/2 + Math.sin(x*.012 + t*(1+k*.2) + k) * H*.18 * Math.sin(t*.4+k) + (k-2)*H*.07;
            x ? ctx.lineTo(x,y) : ctx.moveTo(x,y);
          }
          ctx.stroke();
        }
      } else { // 'orbit' p5-style sketch that follows the pointer
        for (let i = 0; i < 60; i++){
          const a = i*.3 + t*.6, r = (i/60) * Math.min(W,H) * .45;
          ctx.fillStyle = i % 7 ? '#E9E7E1' : '#E5482A';
          ctx.beginPath(); ctx.arc(W*mx + Math.cos(a)*r, H*my + Math.sin(a*1.3)*r*.7, 2.2*devicePixelRatio, 0, 7); ctx.fill();
        }
      }
      t += .02; if (!still) requestAnimationFrame(frame);
    };
    frame();
  }
  desk.querySelectorAll('canvas[data-sketch]').forEach(startSketch);
})();

// ===== Hero: icons (and my name, .nm) type out a short note =====
(function(){
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.ic, .nm').forEach(b => {
    // the note follows the icon, or follows its no-wrap wrapper
    const g = b.nextElementSibling || b.parentElement.nextElementSibling; let timer = null;
    const toggle = () => {
      const open = b.getAttribute('aria-expanded') === 'true';
      clearInterval(timer); clearTimeout(timer);
      b.setAttribute('aria-expanded', String(!open));
      if (open){ g.textContent = ''; g.classList.remove('typing'); return; }
      const text = g.dataset.text;
      if (still){ g.textContent = text; return; }
      let i = 0; g.classList.add('typing');
      timer = setInterval(() => {
        i += 2; g.textContent = text.slice(0, i);
        if (i >= text.length){ clearInterval(timer); g.textContent = text; setTimeout(() => g.classList.remove('typing'), 600); }
      }, 14);
    };
    b.addEventListener('click', toggle);
    // my Chinese name (About) comes out on hover, and goes when the pointer leaves
    if (g && g.classList.contains('zh')){
      b.addEventListener('mouseenter', () => { if (b.getAttribute('aria-expanded') !== 'true') toggle(); });
      b.addEventListener('mouseleave', () => { if (b.getAttribute('aria-expanded') === 'true') toggle(); });
    }
  });
})();

// ===== Footer: hover a word to light up its phrase; read it in German =====
(function(){
  const tree = document.getElementById('tree'); if (!tree) return;
  tree.querySelectorAll('.wd').forEach(wd => {
    const on = () => { const c = wd.closest('.c'); if (c) c.classList.add('hot'); };
    const off = () => tree.querySelectorAll('.hot').forEach(x => x.classList.remove('hot'));
    wd.addEventListener('mouseenter', on); wd.addEventListener('focus', on);
    wd.addEventListener('mouseleave', off); wd.addEventListener('blur', off);
    wd.dataset.en = wd.textContent;
  });
  const btn = document.getElementById('to-de');
  btn.addEventListener('click', () => {
    const de = !tree.classList.contains('de'); tree.classList.toggle('de', de);
    tree.querySelectorAll('.wd').forEach(wd => {
      const target = de ? wd.dataset.de : wd.dataset.en; let i = 0; wd.textContent = '';
      const t = setInterval(() => { i++; wd.textContent = target.slice(0, i); if (i >= target.length) clearInterval(t); }, 28);
    });
    btn.textContent = de ? 'back to english' : 'read it in the original';
  });
})();

// ===== Stickers: click to leave one; every sticker appears once before any repeats =====
(function(){
  document.querySelectorAll('[data-stickers]').forEach(wall => {
    const src = wall.querySelector('.stk-src'); if (!src) return;
    const all = [...src.querySelectorAll('img')].map(i => ({src: i.src, kind: i.dataset.kind, size: +i.dataset.size || 50}));
    if (!all.length) return;
    let bag = [], last = null, count = 0;
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // weave photos, shapes, and gems: draw from a different kind than the last whenever possible
    const refill = () => {
      const byKind = {}; shuffle(all.slice()).forEach(s => (byKind[s.kind] = byKind[s.kind] || []).push(s));
      const out = []; let prev = last ? last.kind : null;
      while (Object.values(byKind).some(l => l.length)){
        const kinds = Object.keys(byKind).filter(k => byKind[k].length);
        const pool = kinds.filter(k => k !== prev); const pick = (pool.length ? pool : kinds);
        const weights = pick.map(k => byKind[k].length); let r = Math.random() * weights.reduce((a, b) => a + b, 0);
        let k = pick[0]; for (let i = 0; i < pick.length; i++){ r -= weights[i]; if (r <= 0){ k = pick[i]; break; } }
        const s = byKind[k].pop(); out.push(s); prev = k;
      }
      if (last && out[0].src === last.src && out.length > 1) out.push(out.shift());
      bag = out;
    };
    wall.addEventListener('click', e => {
      if (e.target.closest('a,button,summary,video,img,.piece,.journal,.pg-filter,.lightbox,input')) return;
      // keep a clear margin around anything marked data-no-stickers (the Playground title and its lever)
      if ([...wall.querySelectorAll('[data-no-stickers]')].some(z => { const q = z.getBoundingClientRect(), m = 70;
        return e.clientX > q.left - m && e.clientX < q.right + m && e.clientY > q.top - m && e.clientY < q.bottom + m; })) return;
      if (!bag.length) refill();
      const s = bag.shift(); last = s;
      const r = wall.getBoundingClientRect();
      const el = document.createElement('img'); el.className = 'sticker2'; el.src = s.src; el.alt = '';
      const size = s.size * (0.85 + Math.random() * 0.3);
      el.style.width = el.style.height = size.toFixed(0) + 'px';
      el.style.left = (e.clientX - r.left) + 'px'; el.style.top = (e.clientY - r.top) + 'px';
      el.style.setProperty('--r', (Math.random() * 28 - 14).toFixed(1) + 'deg');
      wall.appendChild(el);
      if (++count > 60) wall.querySelector('.sticker2').remove();
    });
  });
})();

// ===== Case studies: compare redesign and previous =====
document.querySelectorAll('.ba').forEach(box => {
  box.querySelectorAll('.ba-tabs button').forEach(b => b.addEventListener('click', () => {
    box.querySelectorAll('.ba-tabs button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    box.querySelectorAll('.ba-v').forEach(f => f.hidden = f.dataset.v !== b.dataset.v);
  }));
});

// ===== Product tours: steps play through like a video; click to take over =====
document.querySelectorAll('[data-tour]').forEach(tour => {
  const steps = [...tour.querySelectorAll('.t-step')], screens = [...tour.querySelectorAll('.t-screen')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DUR = 5000; let k = 0, timer = null;
  tour.style.setProperty('--dur', DUR + 'ms');
  const show = i => {
    k = i;
    steps.forEach((s, j) => s.setAttribute('aria-pressed', String(j === i)));
    screens.forEach((s, j) => { s.hidden = j !== i; const v = s.querySelector('video'); if (v){ if (j === i) { v.currentTime = 0; v.play().catch(()=>{}); } else v.pause(); } });
  };
  // each step lasts as long as its recording (5s for still images), so clips aren't cut off
  const durOf = i => { const v = screens[i] && screens[i].querySelector('video'); return v && v.duration ? Math.min(v.duration * 1000, 25000) : DUR; };
  const play = () => { clearTimeout(timer); const d = durOf(k); tour.style.setProperty('--dur', d + 'ms'); timer = setTimeout(() => { show((k + 1) % steps.length); play(); }, d); };
  steps.forEach((s, i) => s.addEventListener('click', () => { clearTimeout(timer); tour.classList.add('paused'); show(i); }));
  if (still) tour.classList.add('paused');
  else {
    // only play while visible
    new IntersectionObserver(es => es.forEach(e => {
      if (tour.classList.contains('paused')) return;
      if (e.isIntersecting){ show(k); play(); } else clearTimeout(timer);
    }), {threshold: .4}).observe(tour);
  }
  show(0);
});

// ===== Carousels =====
document.querySelectorAll('[data-car]').forEach(car => {
  const track = car.querySelector('.car-track'), items = [...track.children], count = car.querySelector('.car-count');
  const [prev, next] = car.querySelectorAll('.car-nav button');
  const current = () => { let best = 0, d = Infinity; items.forEach((it, i) => { const x = Math.abs(it.offsetLeft - track.offsetLeft - track.scrollLeft); if (x < d){ d = x; best = i; } }); return best; };
  const update = () => { const i = current(); count.textContent = (i + 1) + ' / ' + items.length; prev.disabled = i === 0; next.disabled = i === items.length - 1; };
  const go = d => { const i = Math.max(0, Math.min(items.length - 1, current() + d)); track.scrollTo({left: items[i].offsetLeft - track.offsetLeft, behavior: 'smooth'}); };
  prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
  track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
  let t; track.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(update, 60); });
  update();
});

// ===== Journal: highlights with margin notes (sidenotes) =====
document.querySelectorAll('[data-notes]').forEach(sheet => {
  const marks = [...sheet.querySelectorAll('mark.hl')];
  const noteFor = m => sheet.querySelector(`.side[data-n="${m.dataset.n}"]`);
  const layout = () => {
    if (!sheet.offsetWidth) return;                       // hidden (e.g. another route); try again when shown
    const wide = innerWidth >= 1320;  // sheet is 820px; notes need ~180px beside it
    sheet.classList.toggle('margins', wide);
    if (!wide){ sheet.querySelectorAll('.side').forEach(s => s.style.top = ''); return; }
    const base = sheet.getBoundingClientRect().top;
    let floor = 0;
    marks.forEach(m => {
      const s = noteFor(m); if (!s) return;
      const line = m.getClientRects()[0] || m.getBoundingClientRect();
      const top = Math.max(line.top - base - 3, floor);   // sit level with the first highlighted line, never overlap the note above
      s.style.top = top + 'px'; floor = top + s.offsetHeight + 16;
    });
  };
  marks.forEach(m => {
    const s = noteFor(m);
    const on = v => { m.classList.toggle('on', v); s && s.classList.toggle('on', v); };
    m.addEventListener('mouseenter', () => on(true)); m.addEventListener('mouseleave', () => on(false));
    if (s){ s.addEventListener('mouseenter', () => on(true)); s.addEventListener('mouseleave', () => on(false)); }
    const toggle = () => { if (!sheet.classList.contains('margins') && s) s.classList.toggle('open'); };
    m.addEventListener('click', toggle);
    m.addEventListener('keydown', e => { if (e.key === 'Enter') toggle(); });
  });
  // re-measure whenever the sheet's size changes (fonts load, page becomes visible, window resizes)
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(sheet);
  addEventListener('resize', layout); addEventListener('hashchange', () => setTimeout(layout, 30));
  if (document.fonts) document.fonts.ready.then(layout);
  layout();
});

// ===== Playground: filter + lightbox =====
(function(){
  const pg = document.querySelector('.pg'); if (!pg) return;
  const pieces = pg.querySelectorAll('.piece');
  // Gallery: lay pieces out left to right across columns (CSS columns would fill top to bottom),
  // so the first pieces sit along the top row.
  const mas = pg.querySelector('.masonry.organic'), order = mas ? [...mas.querySelectorAll('.piece')] : [];
  let cols = 0;
  const layout = (force) => {
    if (!mas) return;
    const n = innerWidth < 640 ? 1 : innerWidth < 1000 ? 2 : 3;
    if (n === cols && !force) return; cols = n;
    const cs = Array.from({length:n}, () => { const c = document.createElement('div'); c.className = 'mcol'; return c; });
    order.filter(p => !p.classList.contains('hide')).forEach((p, i) => cs[i % n].appendChild(p));
    order.filter(p => p.classList.contains('hide')).forEach(p => cs[0].appendChild(p));
    mas.replaceChildren(...cs); mas.classList.add('cols');
    mas.querySelectorAll('video').forEach(v => { if (v.paused) v.play().catch(() => {}); });
  };
  layout(); addEventListener('resize', () => layout());
  pg.querySelectorAll('.pg-filter button').forEach(b => b.addEventListener('click', () => {
    pg.querySelectorAll('.pg-filter button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    pieces.forEach(p => p.classList.toggle('hide', b.dataset.f !== 'all' && p.dataset.cat !== b.dataset.f));
    layout(true);
  }));
  const lb = pg.querySelector('.lightbox'), stage = lb.querySelector('.lb-stage'), cap = lb.querySelector('.lb-cap');
  const close = () => { lb.hidden = true; stage.innerHTML = ''; };
  pg.querySelectorAll('.zoom').forEach(z => z.addEventListener('click', () => {
    const m = z.firstElementChild.cloneNode(true); if (m.tagName === 'VIDEO'){ m.muted = true; m.autoplay = true; m.loop = true; }
    stage.innerHTML = ''; stage.appendChild(m);
    const fc = z.parentElement.querySelector('figcaption'); cap.textContent = fc ? fc.innerText.replace('\n', ' \u2014 ') : '';
    lb.hidden = false; if (m.play) m.play().catch(()=>{});
  }));
  lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.lb-close')) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });
})();

// ===== About: "What I've been up to" carousel follows the list =====
(function(){
  const wrap = document.querySelector('.up-wrap'); if (!wrap) return;
  const items = [...wrap.querySelectorAll('.up')], slides = [...wrap.querySelectorAll('.uc-slide')], count = wrap.querySelector('.uc-count');
  let k = 0;
  const show = i => {
    k = (i + slides.length) % slides.length;
    slides.forEach((s, j) => s.classList.toggle('on', j === k));
    items.forEach((it, j) => it.classList.toggle('active', j === k));
    count.textContent = (k + 1) + ' / ' + slides.length;
  };
  items.forEach((it, i) => {
    it.addEventListener('mouseenter', () => show(i));
    it.querySelector('summary').addEventListener('click', () => show(i));
  });
  wrap.querySelectorAll('.uc-nav button').forEach(b => b.addEventListener('click', () => show(k + (+b.dataset.d))));
  show(0);
})();

// ===== About: contact sheet — pick a frame, the grease-pencil circle follows =====
document.querySelectorAll('[data-csheet]').forEach(cs => {
  const big = [...cs.querySelectorAll('.cs-big img')], cap = cs.querySelector('.cs-cap'), btns = [...cs.querySelectorAll('.cs-strip button')];
  const show = i => {
    big.forEach((im, j) => im.classList.toggle('on', j === i));
    btns.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    cap.textContent = big[i].alt;
  };
  btns.forEach((b, i) => { b.addEventListener('click', () => show(i)); b.addEventListener('mouseenter', () => show(i)); });
});

// ===== Password-protected client pages: a quiet in-page pop-up instead of a jump to a new page =====
// The page is checked in a hidden frame (its template exposes ccUnlock). On success the password is
// remembered for 30 days, then we navigate and the page opens without asking again.
(function(){
  const LOCKED = {'vienna-research.html':'Eliza, for Vienna Research','intelligence.html':'Intelligence.ai'};
  // match with or without .html (Netlify serves pretty URLs like /vienna-research)
  const keyOf = href => { const n = (href || '').split('#')[0].split('?')[0].replace(/\.html$/,'').replace(/\/$/,'').split('/').pop(); return Object.keys(LOCKED).find(k => k.replace(/\.html$/,'') === n); };
  const remembered = () => {
    try { return localStorage.getItem('staticrypt_passphrase') && +localStorage.getItem('staticrypt_expiration') > Date.now(); }
    catch(e){ return false; }
  };
  let dlg = null, target = null;
  const build = () => {
    dlg = document.createElement('dialog'); dlg.className = 'lock';
    dlg.innerHTML = '<form method="dialog" class="lock-card"><button type="button" class="lock-x" aria-label="Close">&times;</button>'
      + '<p class="lock-eyebrow">client work &middot; shared by request</p><h2 class="lock-title"></h2>'
            + '<div class="lock-field"><input type="password" autocomplete="current-password" placeholder="Password" aria-label="Password" required><button type="submit" class="lock-btn">Open</button></div>'
      + '<p class="lock-err" role="alert"></p></form>';
    document.body.appendChild(dlg);
    dlg.addEventListener('close', () => { const cur = dlg.querySelector('.cursor'); if (cur) document.body.appendChild(cur); });
    const form = dlg.querySelector('form'), input = dlg.querySelector('input'), err = dlg.querySelector('.lock-err'), card = dlg.querySelector('.lock-card');
    dlg.querySelector('.lock-x').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    form.addEventListener('submit', e => {
      e.preventDefault(); err.textContent = 'Opening\u2026';
      const fr = document.createElement('iframe'); fr.hidden = true; fr.src = target;
      fr.addEventListener('load', async () => {
        try {
          const { isSuccessful } = await fr.contentWindow.ccUnlock(input.value);
          if (isSuccessful){ location.href = target; return; }
        } catch(x){}
        fr.remove(); err.textContent = 'That password didn\u2019t work. Try again?';
        card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); input.select();
      }, {once:true});
      document.body.appendChild(fr);
    });
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a) return;
    const k = keyOf(a.getAttribute('href')); if (!k || remembered() || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); target = a.href;
    if (!dlg) build();
    dlg.querySelector('.lock-title').textContent = LOCKED[k];
    dlg.querySelector('.lock-err').textContent = ''; dlg.querySelector('input').value = '';
    const cur = document.querySelector('.cursor'); if (cur) dlg.appendChild(cur);
    dlg.showModal(); dlg.querySelector('input').focus();
  });
})();

// ===== Typewriter titles: an <h1 data-type> types itself out once when the page opens =====
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('[data-type]').forEach(h1 => {
    if (h1.children.length || h1.tagName !== 'H1'){
      // a title with elements inside (About greeting, home hero): type its text nodes in order and keep the elements;
      // hero icons (.ic) stay hidden until the typing reaches them. data-type="fast" types a long sentence quicker.
      const fast = h1.dataset.type === 'fast';
      const items = [], w = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {acceptNode: n =>
        n.nodeType === 3 ? (n.parentElement.closest('.ic, .gloss') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
                         : (n.matches('.ic') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP)});
      while (w.nextNode()){ const n = w.currentNode; items.push(n.nodeType === 3 ? {t: n, s: n.nodeValue} : {e: n}); }
      items.forEach(it => { if (it.t) it.t.nodeValue = ''; else it.e.style.display = 'none'; });
      const caret = document.createElement('span'); caret.className = 'tw-caret'; caret.setAttribute('aria-hidden', 'true'); h1.append(caret);
      let k = 0, j = 0;
      const step = () => {
        while (k < items.length && (items[k].e || j >= items[k].s.length)){ if (items[k].e) items[k].e.style.display = ''; k++; j = 0; }
        if (k >= items.length){ caret.classList.add('done'); return; }
        items[k].t.nodeValue = items[k].s.slice(0, ++j);
        setTimeout(step, fast ? 22 + Math.random() * 26 : 75 + Math.random() * 60);
      };
      setTimeout(step, +h1.dataset.delay || 350); return;
    }
    const text = h1.textContent.trim(); h1.setAttribute('aria-label', text);
    const out = document.createElement('span'), caret = document.createElement('span');
    out.setAttribute('aria-hidden', 'true'); caret.className = 'tw-caret'; caret.setAttribute('aria-hidden', 'true');
    h1.replaceChildren(out, caret);
    let i = 0;
    const tick = () => { out.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(tick, 75 + Math.random() * 60); else caret.classList.add('done'); };
    setTimeout(tick, 350);
  });
})();

// ===== Home: a card with no page yet (.pcard.soon): hover (or tap) blurs the cover and shows a short note =====
(function(){
  document.querySelectorAll('.pcard.soon .cover').forEach(c => {
    c.addEventListener('click', () => c.classList.toggle('said'));
    c.addEventListener('mouseleave', () => c.classList.remove('said'));
  });
})();

// ===== Home: some covers play a short recording on hover (.cover.hv > video.hv-v) =====
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover)').matches) return;
  document.querySelectorAll('.cover.hv').forEach(c => {
    const v = c.querySelector('.hv-v'); if (!v) return;
    v.addEventListener('playing', () => c.classList.add('playing'));
    c.addEventListener('mouseenter', () => { v.preload = 'auto'; const p = v.play(); if (p && p.catch) p.catch(() => {}); });
    // fade back to the still first, then pause, so leaving is as smooth as arriving
    let t; c.addEventListener('mouseenter', () => { clearTimeout(t); if (!v.paused) c.classList.add('playing'); });
    c.addEventListener('mouseleave', () => { c.classList.remove('playing'); clearTimeout(t); t = setTimeout(() => v.pause(), 800); });
  });
})();

