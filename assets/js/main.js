/* Alameda Tainah Almeida — interações (v1). Sem dependências. */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.add('js');

  var WHATSAPP = '5585997938973';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Entrada do hero ---------- */
  var hero = document.querySelector('.hero');
  function startHero() {
    if (hero) hero.classList.add('is-ready');
    document.querySelectorAll('.hero .draw-star').forEach(function (s) { s.classList.add('is-drawn'); });
  }
  if (document.readyState === 'complete') requestAnimationFrame(startHero);
  else window.addEventListener('load', startHero);
  // Garantia: não segura o conteúdo se a imagem demorar
  setTimeout(startHero, 1200);

  /* ---------- Cabeçalho: sólido ao rolar, esconde ao descer ---------- */
  var header = document.querySelector('[data-header]');
  var waFloat = document.querySelector('.wa-float');
  var lastY = window.scrollY;
  var ticking = false;

  function onScroll() {
    var y = window.scrollY;
    var heroH = hero ? hero.offsetHeight : 400;
    if (header) {
      header.classList.toggle('is-solid', y > 40);
      var goingDown = y > lastY && y > heroH * 0.6;
      if (!document.body.classList.contains('menu-open')) header.classList.toggle('is-hidden', goingDown);
    }
    if (waFloat) waFloat.classList.toggle('is-visible', y > heroH * 0.5);
    lastY = y;
    updateParallax();
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector('[data-nav-toggle]');
  var nav = document.querySelector('[data-nav]');
  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.sr-only').textContent = open ? 'Fechar menu' : 'Abrir menu';
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    if (open) header.classList.remove('is-hidden');
  }
  if (toggle) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.matchMedia('(min-width: 1081px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  /* ---------- Revelação no scroll ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        // escalonamento entre irmãos que entram juntos
        var siblings = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) { return c.hasAttribute('data-reveal'); }) : [];
        var idx = siblings.indexOf(el);
        el.style.transitionDelay = (idx > 0 ? Math.min(idx, 6) * 80 : 0) + 'ms';
        el.classList.add('is-visible');
        el.querySelectorAll('.draw-star').forEach(function (s) { s.classList.add('is-drawn'); });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });

    // estrelas decorativas fora de [data-reveal]
    var starIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-drawn'); starIO.unobserve(e.target); } });
    }, { threshold: 0.2 });
    document.querySelectorAll('.draw-star').forEach(function (s) { if (!s.closest('.hero')) starIO.observe(s); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    document.querySelectorAll('.draw-star').forEach(function (s) { s.classList.add('is-drawn'); });
  }

  /* ---------- Contadores ---------- */
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var end = parseFloat(el.getAttribute('data-count'));
        var dur = 1600;
        var t0 = performance.now();
        (function step(t) {
          var p = Math.min((t - t0) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(end * eased);
          if (p < 1) requestAnimationFrame(step);
        })(t0);
        cio.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { el.textContent = '0'; cio.observe(el); });
  }

  /* ---------- Parallax suave das imagens ---------- */
  var parallaxEls = reduceMotion ? [] : Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  function updateParallax() {
    if (!parallaxEls.length || window.innerWidth < 768) return;
    var vh = window.innerHeight;
    parallaxEls.forEach(function (img) {
      var frame = img.parentElement;
      var r = frame.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      if (!frame.classList.contains('is-visible') && frame.hasAttribute('data-reveal')) return;
      var speed = parseFloat(img.getAttribute('data-parallax')) || 0.05;
      var offset = (r.top + r.height / 2 - vh / 2) * -speed;
      img.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0) scale(1.12)';
    });
  }

  /* ---------- Cards dos residenciais (toque no mobile) ---------- */
  document.querySelectorAll('[data-card]').forEach(function (card) {
    var btn = card.querySelector('[data-card-toggle]');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var open = !card.classList.contains('is-open');
      card.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.querySelector('span').textContent = open ? 'Fechar' : 'Saiba mais';
    });
  });

  /* ---------- Disponibilidade de unidades ---------- */
  document.querySelectorAll('[data-units]').forEach(function (box) {
    var total = parseInt(box.getAttribute('data-total'), 10) || 0;
    var free = parseInt(box.getAttribute('data-available'), 10) || 0;
    var grid = box.querySelector('[data-units-grid]');
    var count = box.querySelector('[data-units-count]');
    if (count) count.textContent = free;
    if (!grid) return;
    for (var i = 0; i < total; i++) {
      var u = document.createElement('span');
      u.className = 'unit ' + (i >= total - free ? 'is-free' : 'is-sold');
      u.style.transitionDelay = (i * 60) + 'ms';
      grid.appendChild(u);
    }
  });

  /* ---------- Galeria: botões + arrastar com o mouse ---------- */
  document.querySelectorAll('[data-gallery]').forEach(function (track) {
    var wrap = track.parentElement;
    function stepSize() { var item = track.children[0]; return item ? item.getBoundingClientRect().width + 16 : 300; }
    var prev = wrap.querySelector('[data-gallery-prev]');
    var next = wrap.querySelector('[data-gallery-next]');
    if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -stepSize(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { track.scrollBy({ left: stepSize(), behavior: 'smooth' }); });

    var down = false, startX = 0, startScroll = 0, moved = false;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; startX = e.clientX; startScroll = track.scrollLeft;
      track.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 3) moved = true;
      track.scrollLeft = startScroll - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false;
      track.classList.remove('is-dragging');
      // reencaixa no item mais próximo
      var s = stepSize();
      track.scrollTo({ left: Math.round(track.scrollLeft / s) * s, behavior: 'smooth' });
    });
    track.addEventListener('click', function (e) { if (moved) e.preventDefault(); }, true);
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); track.scrollBy({ left: stepSize(), behavior: 'smooth' }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); track.scrollBy({ left: -stepSize(), behavior: 'smooth' }); }
    });
  });

  /* ---------- Mapa sob demanda (não pesa no carregamento) ---------- */
  var mapBox = document.querySelector('[data-map]');
  if (mapBox) {
    var loadBtn = mapBox.querySelector('[data-map-load]');
    loadBtn.addEventListener('click', function () {
      var iframe = document.createElement('iframe');
      iframe.title = 'Mapa: Av. Paulo Sá, Maleitas, Paracuru (CE)';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      iframe.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Av. Paulo Sá, 1021, Maleitas, Paracuru - CE') + '&z=15&output=embed';
      mapBox.innerHTML = '';
      mapBox.appendChild(iframe);
    });
  }

  /* ---------- Links que pré-selecionam o interesse no formulário ---------- */
  document.querySelectorAll('[data-interest]').forEach(function (link) {
    link.addEventListener('click', function () {
      var val = link.getAttribute('data-interest');
      var radio = document.querySelector('input[name="interesse"][value="' + val + '"]');
      if (radio) radio.checked = true;
    });
  });

  /* ---------- Formulário → WhatsApp ---------- */
  var form = document.querySelector('[data-form]');
  if (form) {
    var tel = form.querySelector('#f-whats');
    tel.addEventListener('input', function () {
      var d = tel.value.replace(/\D/g, '').slice(0, 11);
      var out = d;
      if (d.length > 2) out = '(' + d.slice(0, 2) + ') ' + d.slice(2);
      if (d.length > 7) out = '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
      tel.value = out;
    });

    function setError(input, msg) {
      var field = input.closest('.field');
      field.classList.toggle('has-error', !!msg);
      var err = field.querySelector('.field-error');
      if (err) err.textContent = msg || '';
      if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.site.value) return; // honeypot

      var nome = form.nome.value.trim();
      var whats = form.whatsapp.value.replace(/\D/g, '');
      var email = form.email.value.trim();
      var interesse = (form.querySelector('input[name="interesse"]:checked') || {}).value;
      var objetivo = (form.querySelector('input[name="objetivo"]:checked') || {}).value;
      var ok = true;

      setError(form.nome, nome.length < 2 ? 'Conte para a gente o seu nome.' : '');
      if (nome.length < 2) ok = false;
      setError(form.whatsapp, whats.length < 10 ? 'Informe um WhatsApp com DDD.' : '');
      if (whats.length < 10) ok = false;
      var emailBad = email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      setError(form.email, emailBad ? 'Confira o e-mail.' : '');
      if (emailBad) ok = false;
      var radio = form.querySelector('input[name="interesse"]');
      setError(radio, interesse ? '' : 'Escolha uma opção.');
      if (!interesse) ok = false;

      if (!ok) {
        var first = form.querySelector('[aria-invalid="true"]');
        if (first) first.focus();
        return;
      }

      var linhas = [
        'Olá! Vim pelo site da Alameda Tainah Almeida.',
        '',
        'Nome: ' + nome,
        'WhatsApp: ' + form.whatsapp.value,
      ];
      if (email) linhas.push('E-mail: ' + email);
      linhas.push('Interesse: ' + interesse);
      if (objetivo) linhas.push('Objetivo: ' + objetivo);

      // Ponto para disparar o evento de conversão (Meta Pixel / GA4) quando as contas estiverem ligadas
      if (typeof window.fbq === 'function') window.fbq('track', 'Lead', { content_name: interesse });
      if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { item_name: interesse });

      window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(linhas.join('\n')), '_blank', 'noopener');
    });
  }

  /* ---------- Link ativo no menu ---------- */
  var navLinks = document.querySelectorAll('.nav-list a');
  // seções sem link próprio acendem o item do menu ao qual pertencem
  var navParent = { 'paracuru-beach': 'residenciais', 'villa-marina': 'residenciais' };
  if ('IntersectionObserver' in window) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = navParent[entry.target.id] || entry.target.id;
        navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { sio.observe(s); });
  }

  /* ---------- Ano no rodapé ---------- */
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();

  onScroll();
})();
