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
