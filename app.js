/* Tabell Communications — website concept
   Motion budget: one hero entrance, two moments (flipbook, process), hover layer. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* hero entrance, once */
  const start = () => root.classList.add('is-loaded');
  (document.fonts?.ready || Promise.resolve()).then(() => requestAnimationFrame(start));
  setTimeout(start, 1200);

  /* mobile menu */
  const burger = $('.nav__burger'), drawer = $('#drawer');
  const setDrawer = open => {
    drawer.hidden = !open;
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setDrawer(drawer.hidden));
  $$('a', drawer).forEach(a => a.addEventListener('click', () => setDrawer(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) setDrawer(false); });

  /* ---------- moment 1: flipbook ---------- */
  const SPREADS = ['06', '03', '16', '05', '11', '02', '08', '12'];
  const page = (id, side) => `<img src="assets/pages/s${id}-${side}.jpg" alt="" draggable="false">`;
  const cover = `<div class="cover"><img src="assets/logo.png" alt=""><div class="cover__title">Sample pages</div><div class="cover__sub">Custom publications for distributors, manufacturers and associations</div></div>`;
  const backCover = `<div class="cover cover--back"><div class="cover__title">Your company could be next</div><div class="cover__sub">info@tabell.com · 1.877.889.3417</div></div>`;
  const faces = [[cover, page(SPREADS[0], 'L')]];
  SPREADS.forEach((id, i) => faces.push([page(id, 'R'), SPREADS[i + 1] ? page(SPREADS[i + 1], 'L') : backCover]));

  const book = $('#book');
  const leaves = faces.map(([f, b], i) => {
    const leaf = document.createElement('div');
    leaf.className = 'leaf';
    leaf.innerHTML = `<div class="face face--front">${f}</div><div class="face face--back">${b}</div>`;
    leaf.style.zIndex = faces.length - i;
    book.appendChild(leaf);
    return leaf;
  });
  const N = leaves.length;
  let cur = 0;
  const count = $('#flipCount'), prev = $('#flipPrev'), next = $('#flipNext');
  const update = () => {
    book.classList.toggle('at-start', cur === 0);
    book.classList.toggle('at-end', cur === N);
    count.textContent = cur === 0 ? 'Cover' : cur === N ? 'Back cover' : `Spread ${cur} of ${N - 1}`;
    prev.disabled = cur === 0;
    next.disabled = cur === N;
  };
  const turn = dir => {
    if (dir > 0 && cur < N) {
      const leaf = leaves[cur], i = cur;
      leaf.style.zIndex = 100;
      leaf.classList.add('is-flipped');
      setTimeout(() => { leaf.style.zIndex = i + 1; }, 900);
      cur++;
    } else if (dir < 0 && cur > 0) {
      cur--;
      const leaf = leaves[cur], i = cur;
      leaf.style.zIndex = 100;
      leaf.classList.remove('is-flipped');
      setTimeout(() => { leaf.style.zIndex = N - i; }, 900);
    }
    update();
  };
  next.addEventListener('click', () => turn(1));
  prev.addEventListener('click', () => turn(-1));

  // click a side to turn; a real drag (button held) turns once
  let downX = null, dragged = false;
  book.addEventListener('pointerdown', e => { downX = e.clientX; dragged = false; });
  book.addEventListener('pointermove', e => {
    if (downX === null || !e.buttons || dragged) return;
    const d = e.clientX - downX;
    if (Math.abs(d) > 40) { dragged = true; turn(d < 0 ? 1 : -1); }
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => book.addEventListener(t, () => { downX = null; }));
  book.addEventListener('click', e => {
    if (dragged) { dragged = false; return; }
    const r = book.getBoundingClientRect();
    turn(e.clientX > r.left + r.width / 2 ? 1 : -1);
  });
  book.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); turn(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); turn(-1); }
  });
  update();

  /* ---------- moment 2: process visual follows the step being read ---------- */
  const steps = $$('.step'), pvs = $$('.pv');
  const setStep = n => {
    steps.forEach(s => s.classList.toggle('is-on', +s.dataset.step === n));
    pvs.forEach(p => p.classList.toggle('is-on', +p.dataset.step === n));
  };
  if (matchMedia('(min-width: 1024px)').matches) {
    const sio = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) setStep(+e.target.dataset.step);
    }), { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(s => sio.observe(s));
  } else {
    steps.forEach(s => s.classList.add('is-on'));
  }

  /* ---------- sample spreads + lightbox ---------- */
  const IDS = ['16', '06', '03', '05', '12', '10', '07', '15'];
  $('#spreads').innerHTML = IDS.map(id =>
    `<button class="spread" data-id="${id}" aria-label="See this spread larger"><img src="assets/pages/s${id}-L.jpg" alt="" loading="lazy"><img src="assets/pages/s${id}-R.jpg" alt="" loading="lazy"></button>`
  ).join('');
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbClose = $('.lightbox__x');
  let lastFocus = null;
  const openLb = id => {
    lastFocus = document.activeElement;
    lbImg.src = `assets/spreads/s${id}.jpg`;
    lbImg.alt = 'Sample spread from a Tabell publication';
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add('is-open'));
    lbClose.focus();
    document.body.style.overflow = 'hidden';
  };
  const closeLb = () => {
    lb.classList.remove('is-open');
    setTimeout(() => { lb.hidden = true; }, 200);
    document.body.style.overflow = '';
    lastFocus?.focus();
  };
  $('#spreads').addEventListener('click', e => {
    const b = e.target.closest('.spread');
    if (b) openLb(b.dataset.id);
  });
  lb.addEventListener('click', e => { if (e.target !== lbImg) closeLb(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

  /* ---------- form: errors under fields, then a pre-filled email ---------- */
  const form = $('#form'), note = $('#formNote');
  form.addEventListener('submit', e => {
    e.preventDefault();
    let first = null;
    $$('input[required]', form).forEach(i => {
      const v = i.value.trim();
      const msg = !v ? 'Please fill this in.' : (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) ? 'Please enter a valid email address.' : '';
      i.setAttribute('aria-invalid', !!msg);
      i.nextElementSibling.textContent = msg;
      if (msg && !first) first = i;
    });
    if (first) { first.focus(); return; }
    const d = new FormData(form);
    const body = [
      `Name: ${d.get('name')}`, `Company: ${d.get('company')}`, `Email: ${d.get('email')}`,
      `Phone: ${d.get('phone') || '-'}`, `Interested in: ${d.getAll('want').join(', ') || 'Not sure yet'}`, '', d.get('msg') || ''
    ].join('\n');
    location.href = `mailto:info@tabell.com?subject=${encodeURIComponent('Publication enquiry: ' + d.get('company'))}&body=${encodeURIComponent(body)}`;
    note.textContent = 'Your email app should now open with the message ready to send.';
  });

  /* ---------- motion layer ---------- */
  if (!reduce) {
    const desk = matchMedia('(min-width: 1024px)');
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

    /* reveals */
    const groups = ['.sec__head', '.cards', '.benefits', '.quotes', '.assoc', '.toc', '.chips', '.facts', '.sponsors__head', '.sponsors__wall', '.flow', '.usage__photo', '.contact__grid > div', '.form', '.offices'];
    const rv = [];
    groups.forEach(g => $$(g).forEach(el => {
      const kids = el.matches('.cards,.quotes,.assoc,.toc,.chips,.offices,.benefits,.facts') ? [...el.children] : [el];
      kids.forEach((k, i) => { k.classList.add('rv'); k.style.setProperty('--i', Math.min(i, 8)); rv.push(k); });
    }));
    const rio = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(el => rio.observe(el));

    /* hero: mouse tilt (eased) */
    const stack = $('.stack'), hero = $('.hero'), copy = $('.hero__copy');
    let mx = 0, my = 0, tx = 0, ty = 0;
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width * 2 - 1;
      ty = (e.clientY - r.top) / r.height * 2 - 1;
    });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; });

    /* portfolio pin */
    const work = $('#work'), track = $('#spreads'), prog = $('#workProg');
    let extra = 0;
    const layoutWork = () => {
      if (desk.matches) {
        work.classList.add('is-h');
        extra = Math.max(0, track.scrollWidth - innerWidth);
        work.style.height = `${innerHeight - 72 + extra}px`;
      } else {
        work.classList.remove('is-h');
        work.style.height = '';
        track.style.transform = '';
        extra = 0;
      }
    };
    layoutWork();
    addEventListener('resize', layoutWork);
    addEventListener('load', layoutWork);

    const rows = $$('.band__row'), band = $('.band');

    const frame = () => {
      mx += (tx - mx) * .06; my += (ty - my) * .06;
      const hr = hero.getBoundingClientRect();
      const hsp = clamp(-hr.top / (hr.height * .9));
      stack.style.setProperty('--mx', mx.toFixed(4));
      stack.style.setProperty('--my', my.toFixed(4));
      stack.style.setProperty('--sp', hsp.toFixed(4));
      copy.style.setProperty('--hsp', hsp.toFixed(4));

      if (extra) {
        const p = clamp((72 - work.getBoundingClientRect().top) / extra);
        track.style.transform = `translate3d(${-p * extra}px,0,0)`;
        prog.style.transform = `scaleX(${p})`;
      }
      const br = band.getBoundingClientRect();
      if (br.bottom > 0 && br.top < innerHeight) {
        const bp = (innerHeight - br.top) / (innerHeight + br.height);
        rows.forEach(r => { r.style.transform = `translate3d(${(+r.dataset.dir * (bp - .5) * 30) - 10}%,0,0)`; });
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);

    /* spread tilt while the track moves */
    track.addEventListener('pointermove', e => {
      const b = e.target.closest('.spread'); if (!b || !work.classList.contains('is-h')) return;
      const r = b.getBoundingClientRect();
      b.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * 10}deg`);
    });
    track.addEventListener('pointerout', e => { const b = e.target.closest('.spread'); if (b) b.style.setProperty('--ry', '0deg'); });
  }
})();
