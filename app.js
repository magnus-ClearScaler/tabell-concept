/* Tabell Communications: website concept */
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

  /* ---------- the book ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const desk = matchMedia('(min-width: 1024px) and (min-height: 620px)');
  const SPREADS = [
    ['16', 'Grey Goose and Heineken'], ['03', 'Conair and Revlon'], ['02', 'Bic and General Mills'],
    ['12', 'Bryant and CaptiveAire'], ['14', 'Neil Medical Group and Ecolab'], ['06', '3M and Milwaukee']
  ];
  const page = (id, side) => `<img src="assets/pages/s${id}-${side}.jpg" alt="" draggable="false">`;
  const cover = '<div class="cover"><span class="cover__name" data-cover>Your company</span><span class="cover__foot">Company profile</span></div>';
  const N = SPREADS.length;
  const reader = $('#flipbook'), book = $('#book'), cap = $('#flipCap');
  const count = $('#flipCount'), prev = $('#flipPrev'), next = $('#flipNext');
  const leaves = SPREADS.map(([id], i) => {
    const leaf = document.createElement('div');
    leaf.className = 'leaf';
    leaf.innerHTML = `<div class="face face--front">${i ? page(SPREADS[i - 1][0], 'R') : cover}</div><div class="face face--back">${page(id, 'L')}</div>`;
    book.appendChild(leaf);
    return leaf;
  });
  const last = document.createElement('div');
  last.className = 'leaf';
  last.innerHTML = `<div class="face">${page(SPREADS[N - 1][0], 'R')}</div>`;
  last.style.zIndex = 0;
  book.prepend(last);

  // pos runs from 0 (closed) to N (last spread); whole numbers are pages at rest
  let pos = -1, target = 0, shown = -1, pinned = false;
  const draw = p => {
    leaves.forEach((leaf, i) => {
      const t = clamp(p - i);
      leaf.style.transform = `rotateY(${-180 * t}deg)`;
      leaf.style.zIndex = t > 0 && t < 1 ? 100 : t < .5 ? N - i : i + 1;
      leaf.style.setProperty('--sh', Math.sin(t * Math.PI).toFixed(3));
    });
    const open = clamp(p);
    last.style.visibility = p > N - 1 ? 'visible' : 'hidden';
    book.style.setProperty('--shift', `${-25 * (1 - open)}%`);
    book.style.setProperty('--lean', `${(1 - open) * 14}deg`);
    const n = Math.round(p);
    if (n !== shown) {
      const first = shown < 0;
      shown = n;
      count.textContent = n ? `${n} of ${N}` : 'Cover';
      prev.disabled = n === 0;
      next.disabled = n === N;
      const text = n ? SPREADS[n - 1][1] : 'Real sponsor pages from Tabell publications.';
      if (first) cap.textContent = text;
      else { cap.classList.add('is-out'); setTimeout(() => { cap.textContent = text; cap.classList.remove('is-out'); }, 200); }
    }
  };
  const span = () => reader.offsetHeight - innerHeight + 72;
  // each page rests for a while, then turns
  const settle = v => { const i = Math.floor(v), f = clamp((v - i - .2) / .6); return i + f * f * (3 - 2 * f); };
  const go = n => {
    n = clamp(n, 0, N);
    if (pinned) scrollTo({ top: reader.getBoundingClientRect().top + scrollY - 72 + n / N * span(), behavior: reduce ? 'auto' : 'smooth' });
    else target = n;
    if (reduce) { target = n; pos = n; draw(n); }
  };
  next.addEventListener('click', () => go(shown + 1));
  prev.addEventListener('click', () => go(shown - 1));
  let downX = null, dragged = false;
  book.addEventListener('pointerdown', e => { downX = e.clientX; dragged = false; });
  book.addEventListener('pointermove', e => {
    if (downX === null || !e.buttons || dragged) return;
    const d = e.clientX - downX;
    if (Math.abs(d) > 36) { dragged = true; go(shown + (d < 0 ? 1 : -1)); }
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => book.addEventListener(t, () => { downX = null; }));
  book.addEventListener('click', e => {
    if (dragged) { dragged = false; return; }
    const r = book.getBoundingClientRect();
    go(shown + (e.clientX > r.left + r.width / 2 ? 1 : -1));
  });
  book.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(shown + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(shown - 1); }
  });
  const layout = () => {
    pinned = desk.matches && !reduce;
    reader.classList.toggle('is-pinned', pinned);
    reader.style.height = pinned ? `${innerHeight - 72 + N * innerHeight * .55}px` : '';
    if (!pinned && pos < 0) target = 1; // phones start on an open spread
  };
  layout();
  addEventListener('resize', layout);
  if (reduce) { pos = target; draw(pos); }

  /* ---------- moment 2: process visual follows the step being read ---------- */
  const steps = $$('.step'), pvs = $$('.pv');
  const setStep = n => {
    steps.forEach(s => s.classList.toggle('is-on', +s.dataset.step === n));
    pvs.forEach(p => p.classList.toggle('is-on', p.dataset.step.split(' ').includes(String(n))));
  };
  if (matchMedia('(min-width: 1024px)').matches) {
    const sio = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) setStep(+e.target.dataset.step);
    }), { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(s => sio.observe(s));
  } else {
    steps.forEach(s => s.classList.add('is-on'));
  }

  /* ---------- industries + lightbox ---------- */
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
  const ind = $('#ind'), indL = $('#indL'), indR = $('#indR'), indOpen = $('#indOpen'), indCap = $('#indCap');
  let indId = '05';
  const pick = b => {
    if (!b || b.dataset.id === indId) return;
    indId = b.dataset.id;
    $$('button', ind).forEach(x => x.setAttribute('aria-pressed', x === b));
    indL.src = `assets/pages/s${indId}-L.jpg`;
    indR.src = `assets/pages/s${indId}-R.jpg`;
    indL.alt = `Sponsor pages by ${b.dataset.cap}`;
    indCap.textContent = b.dataset.cap;
    indOpen.classList.remove('is-turning'); void indOpen.offsetWidth; indOpen.classList.add('is-turning');
  };
  ind.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') pick(e.target.closest('button')); });
  ind.addEventListener('focusin', e => pick(e.target.closest('button')));
  ind.addEventListener('click', e => pick(e.target.closest('button')));
  indOpen.addEventListener('click', () => openLb(indId));
  // fetch the spreads once the section is near, so hovering is instant
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { $$('button', ind).forEach(b => { ['L', 'R'].forEach(x => { new Image().src = `assets/pages/s${b.dataset.id}-${x}.jpg`; }); }); o.disconnect(); } }, { rootMargin: '600px' }).observe(ind);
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

  /* ---------- the visitor's name on the cover ---------- */
  const covers = $$('[data-cover]');
  form.elements.company.addEventListener('input', e => {
    const name = e.target.value.trim() || 'Your company';
    const longest = Math.max(...name.split(/\s+/).map(w => w.length));
    covers.forEach(c => { c.textContent = name; });
    $('.mock').style.setProperty('--fs', `${clamp(Math.min(400 / longest, 210 / Math.sqrt(name.length)), 20, 58)}px`);
  });

  /* ---------- one frame loop for everything tied to scroll or pointer ---------- */
  if (!reduce) {
    const stack = $('.stack'), hero = $('.hero'), proof = $('.proof__pages'), mock = $('.mock'), contact = $('#contact');
    const seen = r => r.bottom > 0 && r.top < innerHeight;
    const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      ptr.tx = e.clientX / innerWidth * 2 - 1;
      ptr.ty = e.clientY / innerHeight * 2 - 1;
    });
    const frame = () => {
      ptr.x += (ptr.tx - ptr.x) * .07; ptr.y += (ptr.ty - ptr.y) * .07;
      const h = hero.getBoundingClientRect(), r = reader.getBoundingClientRect(), p = proof.getBoundingClientRect();
      if (seen(h)) {
        stack.style.setProperty('--mx', ptr.x.toFixed(3));
        stack.style.setProperty('--my', ptr.y.toFixed(3));
        stack.style.setProperty('--sp', clamp((72 - h.top) / (h.height * .9)).toFixed(3));
      }
      if (seen(r)) {
        if (pinned) target = settle(clamp((72 - r.top) / span()) * N);
        const nx = pos < 0 ? target : Math.abs(target - pos) < .001 ? target : pos + (target - pos) * (pinned ? .2 : .11);
        if (nx !== pos) { pos = nx; draw(pos); }
      }
      if (seen(p)) proof.style.setProperty('--p', clamp((innerHeight - p.top) / (innerHeight + p.height)).toFixed(3));
      if (seen(contact.getBoundingClientRect())) { mock.style.setProperty('--mx', ptr.x.toFixed(3)); mock.style.setProperty('--my', ptr.y.toFixed(3)); }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
})();
