(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  document.documentElement.classList.add('js');

  /* Preview note */
  $('#previewClose')?.addEventListener('click', () => { $('#previewBar').hidden = true; });

  /* Sticky nav shadow */
  const nav = $('.nav');
  const onScroll = () => nav.classList.toggle('is-stuck', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile menu */
  const toggle = $('#navToggle');
  const menu = $('#navMenu');
  const setMenu = (open) => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.nav')) setMenu(false); });

  /* Current section highlight */
  const links = $$('.nav__menu a:not(.btn)');
  const byId = Object.fromEntries(links.map((a) => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.classList.remove('is-current'));
        byId[en.target.id]?.classList.add('is-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach((id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* Reveal on scroll */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => {
      const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
      el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 5) * 70}ms`);
      io.observe(el);
    });
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* Tour buttons preselect a location */
  const locationSelect = $('#locationSelect');
  $$('[data-tour]').forEach((btn) => btn.addEventListener('click', () => {
    const loc = btn.dataset.location;
    if (loc) locationSelect.value = loc;
    setTimeout(() => $('#tourForm input[name="name"]')?.focus({ preventScroll: true }), 700);
  }));

  /* Gallery filters */
  const tiles = $$('#galleryGrid .tile');
  const chips = $$('.filters .chip');
  chips.forEach((chip) => chip.addEventListener('click', () => {
    const f = chip.dataset.filter;
    chips.forEach((c) => {
      const on = c === chip;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-pressed', String(on));
    });
    tiles.forEach((t) => {
      t.classList.toggle('is-hidden', f !== 'all' && t.dataset.cat !== f);
      t.classList.add('is-in');
    });
  }));

  /* Lightbox */
  const box = $('#lightbox');
  const boxImg = $('#lightboxImg');
  const boxCap = $('#lightboxCap');
  if (box && typeof box.showModal === 'function') {
    $$('[data-zoom]').forEach((b) => b.addEventListener('click', () => {
      const img = $('img', b);
      boxImg.src = img.currentSrc || img.src;
      boxImg.alt = img.alt;
      boxCap.textContent = `${$('.tile__cap b', b).textContent} · illustrative stock photo`;
      box.showModal();
    }));
    $('#lightboxClose').addEventListener('click', () => box.close());
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  }

  /* Demo-only form */
  const form = $('#tourForm');
  const done = $('#formDone');
  const messages = {
    name: 'Please tell us your name.',
    email: 'Please enter a valid email address.',
    phone: 'Please enter a phone number we can reach you at.',
    age: 'Please tell us your child’s age.',
    location: 'Please choose a location.',
  };
  const check = (input) => {
    const field = input.closest('.field');
    let ok = input.checkValidity();
    if (ok && input.name === 'phone') ok = input.value.replace(/\D/g, '').length >= 10;
    field.classList.toggle('is-invalid', !ok);
    let err = $('.err', field);
    if (!ok) {
      if (!err) {
        err = document.createElement('small');
        err.className = 'err';
        err.id = `err-${input.name}`;
        field.appendChild(err);
        input.setAttribute('aria-describedby', err.id);
      }
      err.textContent = messages[input.name] || 'Please complete this field.';
    } else if (err) {
      err.remove();
      input.removeAttribute('aria-describedby');
    }
    input.setAttribute('aria-invalid', String(!ok));
    return ok;
  };
  const required = $$('[required]', form);
  required.forEach((input) => {
    input.addEventListener('blur', () => { if (input.value) check(input); });
    input.addEventListener('input', () => { if (input.closest('.field').classList.contains('is-invalid')) check(input); });
    input.addEventListener('change', () => check(input));
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault(); // Demo only: nothing is sent anywhere.
    const bad = required.filter((input) => !check(input));
    if (bad.length) { bad[0].focus(); return; }
    const first = form.elements.name.value.trim().split(/\s+/)[0];
    $('#doneName').textContent = first ? `, ${first}` : '';
    done.hidden = false;
    $('#formReset').focus();
  });
  $('#formReset').addEventListener('click', () => {
    form.reset();
    done.hidden = true;
    form.elements.name.focus();
  });

  $('#year').textContent = new Date().getFullYear();
})();
