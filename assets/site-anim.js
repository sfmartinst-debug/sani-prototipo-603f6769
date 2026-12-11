/* Animações do site principal (Sani Química protótipo). Carrega só nas páginas com <body class="sa …">, com GSAP + ScrollTrigger locais.
   Conjunto aprovado (demo v4): topo com deslize leve e títulos sempre visíveis; blocos de texto revelados ao rolar;
   cards em leque só com transform, depois do decode; cabeçalho compacto com barra de progresso; paralaxe só em formas decorativas (≥ 900 px);
   hover de cards e botões magnéticos só com mouse; galeria com deslize suave. Sem scroll-jacking, sem pin.
   IMAGENS: nunca escondidas, sem fade, máscara, desfoque ou scrub. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function show() { root.classList.remove('gs-init'); }
  function decoded(img) { return !!(img && img.complete && img.naturalWidth > 0); }
  function decodeAll(imgs) {
    return Promise.all(imgs.map(function (im) {
      if (decoded(im)) return Promise.resolve(true);
      if (im.decode) return im.decode().then(function () { return true; }, function () { return false; });
      return new Promise(function (res) { im.addEventListener('load', function () { res(true); }, { once: true }); im.addEventListener('error', function () { res(false); }, { once: true }); });
    }));
  }
  function wc(targets) {
    var els = gsap.utils.toArray(targets);
    return {
      onStart: function () { els.forEach(function (e) { e.style.willChange = 'transform, opacity'; }); },
      onComplete: function () { els.forEach(function (e) { e.style.willChange = ''; }); }
    };
  }
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var hasImg = function (el) { return !!el.querySelector('img,video,picture'); };
  var hasTitle = function (el) { return el.matches('h1,h2') || !!el.querySelector('h1,h2'); };

  function start() {
    if (!window.gsap || !window.ScrollTrigger) { show(); return; }
    gsap.registerPlugin(ScrollTrigger);
    var mm = gsap.matchMedia();

    mm.add({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 900px)' }, function (ctx) {
      var motion = ctx.conditions.motion, wide = ctx.conditions.wide;
      if (!motion) { show(); return function () { show(); }; }
      var cleanups = [];
      var vh = window.innerHeight;

      // ---------- 1) Topo: deslize leve, sem opacidade. O h1 (y 16 a 0, 0,5 s, expo.out) nunca fica escondido. Imagens do topo não são animadas.
      var hero = $('.hero');
      if (hero) {
        var copy = $('.copy', hero) || hero;
        // AURORA: nas páginas de produto o h1 fica fora de .hero; usa o h1 do conteúdo, com o mesmo deslize e sem opacidade.
        var h1 = $('h1', hero) || $('main h1');
        var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
        var before = [], after = [];
        $$(':scope > *', copy).forEach(function (el) {
          if (el === h1) return;
          if (h1 && (h1.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING)) before.push(el); else after.push(el);
        });
        if (before.length) tl.fromTo(before, { y: 12 }, Object.assign({ y: 0, duration: 0.6, stagger: 0.05 }, wc(before)), 0);
        if (h1) tl.fromTo(h1, { y: 16 }, Object.assign({ y: 0, duration: 0.5, ease: 'expo.out' }, wc(h1)), 0.05);
        if (after.length) tl.fromTo(after, { y: 16 }, Object.assign({ y: 0, duration: 0.6, stagger: 0.05 }, wc(after)), 0.15);
        var trust = $$('.trust li', hero);
        if (trust.length) tl.fromTo(trust, { y: 12 }, { y: 0, duration: 0.5, stagger: 0.05 }, 0.3);
      }

      // ---------- 3) Cabeçalho compacto + barra de progresso (a altura do cabeçalho não muda).
      var hdr = $('header.site'), logo = $('header.site .logo');
      if (hdr && logo) {
        var bar = document.createElement('div');
        bar.className = 'sa-progress'; bar.setAttribute('aria-hidden', 'true');
        hdr.appendChild(bar);
        cleanups.push(function () { bar.remove(); });
        gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1 } });
        var shrink = gsap.to(logo, { scale: 0.82, duration: 0.3, ease: 'power2.out', paused: true });
        ScrollTrigger.create({ trigger: document.body, start: 'top -60', end: 'max', onEnter: function () { shrink.play(); }, onLeaveBack: function () { shrink.reverse(); } });
      }

      // ---------- 4) Blocos .reveal abaixo da dobra. Blocos com imagem ou card: nada (ficam visíveis).
      // Blocos com título: só deslize (y 16 a 0), sem opacidade. Demais blocos de texto: y 24 + opacidade, 0,6 s, expo.out.
      var reveals = $$('main .reveal').filter(function (el) {
        return !el.closest('.hero') && !el.matches('.pcard') && !hasImg(el) && !el.querySelector('.pcard');
      });
      var pending = reveals.filter(function (el) { return el.getBoundingClientRect().top > vh * 0.92; });
      var slide = pending.filter(hasTitle), fade = pending.filter(function (el) { return !hasTitle(el); });
      fade.forEach(function (el) { el.classList.add('sa-pre'); });
      if (slide.length) {
        gsap.set(slide, { y: 16 });
        ScrollTrigger.batch(slide, { start: 'top 88%', once: true, interval: 0.1, onEnter: function (b) {
          gsap.to(b, Object.assign({ y: 0, duration: 0.5, ease: 'expo.out', stagger: 0.05, overwrite: 'auto' }, wc(b)));
        } });
      }
      if (fade.length) {
        gsap.set(fade, { y: 24, opacity: 0 });
        fade.forEach(function (el) { el.classList.remove('sa-pre'); });
        ScrollTrigger.batch(fade, { start: 'top 90%', once: true, interval: 0.1, onEnter: function (b) {
          gsap.to(b, Object.assign({ y: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.05, overwrite: 'auto' }, wc(b)));
        } });
      }

      // ---------- 5) Cards com imagem: em leque só com transform (y 24; ±2° só a partir de 900 px), depois do decode.
      var cards = $$('main .pcard');
      var pcards = cards.filter(function (c) { return c.getBoundingClientRect().top > vh * 0.92; });
      pcards.forEach(function (c, k) { gsap.set(c, { y: 24, rotation: (k % 2 ? 1 : -1) * (wide ? 2 : 0), transformOrigin: '50% 100%' }); });
      if (pcards.length) ScrollTrigger.batch(pcards, {
        start: 'top 92%', once: true, interval: 0.1,
        onEnter: function (b) {
          var imgs = b.map(function (c) { return c.querySelector('img'); }).filter(Boolean);
          var done = false;
          var play = function () {
            if (done) return; done = true;
            gsap.to(b, Object.assign({ y: 0, rotation: 0, duration: 0.6, ease: 'expo.out', stagger: 0.05, overwrite: 'auto' }, wc(b)));
          };
          if (imgs.every(decoded)) { play(); return; }
          var timer = setTimeout(function () { done = true; gsap.set(b, { y: 0, rotation: 0 }); }, 150);
          decodeAll(imgs).then(function () { clearTimeout(timer); play(); });
        }
      });

      // ---------- 9) Rodapé: a palavra decorativa "sani" sobe ao chegar ao fim (texto decorativo, aria-hidden).
      var big = $('footer.site .big-word');
      if (big && big.getBoundingClientRect().top > vh * 0.92) {
        gsap.fromTo(big, { yPercent: 25, opacity: 0 }, Object.assign({ yPercent: 0, opacity: 1, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: big, start: 'top 95%', once: true } }, wc(big)));
      }

      show();
      return function () {
        cleanups.forEach(function (f) { f(); });
        $$('.sa-pre').forEach(function (el) { el.classList.remove('sa-pre'); });
        show();
      };
    });

    // ---------- 2) Paralaxe só nas formas decorativas (nunca em imagens), só a partir de 900 px, scrub: 1.
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 900px)', function () {
      var paths = $$('.hero .hero-line .draw');
      if (paths[0]) gsap.to(paths[0], { y: -40, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
      if (paths[1]) gsap.to(paths[1], { y: 30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
      var dropG = $('.hero .hero-line .drop');
      if (dropG) gsap.to(dropG, { yPercent: 60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
      var bandSvg = $('.cta-band > svg');
      if (bandSvg) gsap.fromTo(bandSvg, { y: -40, rotation: -6 }, { y: 40, rotation: 6, ease: 'none', scrollTrigger: { trigger: '.cta-band', start: 'top bottom', end: 'bottom top', scrub: 1 } });
      var bigW = $('footer.site .big-word');
      if (bigW) gsap.fromTo(bigW, { xPercent: -3 }, { xPercent: 3, ease: 'none', scrollTrigger: { trigger: 'footer.site', start: 'top bottom', end: 'bottom bottom', scrub: 1 } });
    });

    // ---------- 6) Hover dos cards: sobe, inclina em 3D, brilho diagonal, imagem aproxima um pouco e seta avança. Só com mouse.
    // O contorno de foco do teclado não é alterado.
    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', function () {
      var offs = [];
      $$('main .pcard').forEach(function (c) {
        var im = c.querySelector('.pshot img'), arr = c.querySelector('.arr');
        var shine = document.createElement('span'); shine.className = 'sa-shine'; shine.setAttribute('aria-hidden', 'true'); c.appendChild(shine);
        var rx = gsap.quickTo(c, 'rotationX', { duration: 0.5, ease: 'power3.out' });
        var ry = gsap.quickTo(c, 'rotationY', { duration: 0.5, ease: 'power3.out' });
        var on = function () {
          gsap.to(c, { y: -8, duration: 0.45, ease: 'expo.out', overwrite: 'auto' });
          gsap.set(c, { transformPerspective: 900 });
          if (im && decoded(im)) gsap.to(im, { scale: 1.04, duration: 0.6, ease: 'expo.out', overwrite: 'auto' });
          if (arr) gsap.to(arr, { x: 6, duration: 0.4, ease: 'expo.out', overwrite: 'auto' });
          gsap.fromTo(shine, { xPercent: -160, opacity: 1 }, { xPercent: 160, duration: 0.9, ease: 'power2.inOut', overwrite: 'auto', onComplete: function () { gsap.set(shine, { opacity: 0 }); } });
        };
        var move = function (e) {
          if (e.pointerType && e.pointerType !== 'mouse') return;
          var r = c.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 8); rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
        };
        var off = function () {
          gsap.to(c, { y: 0, rotationX: 0, rotationY: 0, duration: 0.6, ease: 'expo.out', overwrite: 'auto' });
          if (im) gsap.to(im, { scale: 1, duration: 0.6, ease: 'expo.out', overwrite: 'auto' });
          if (arr) gsap.to(arr, { x: 0, duration: 0.4, ease: 'expo.out', overwrite: 'auto' });
        };
        var focus = function () { if (c.querySelector(':focus-visible')) on(); };
        c.addEventListener('pointerenter', on); c.addEventListener('pointermove', move); c.addEventListener('pointerleave', off);
        c.addEventListener('focusin', focus); c.addEventListener('focusout', off);
        offs.push(function () { shine.remove(); c.removeEventListener('pointerenter', on); c.removeEventListener('pointermove', move); c.removeEventListener('pointerleave', off); c.removeEventListener('focusin', focus); c.removeEventListener('focusout', off); });
      });

      // ---------- 10) Botões de ação magnéticos (até 8 px nos primários, 6 px nos demais) e onda ao clicar. Só com mouse.
      $$('main .btn, header.site .btn').forEach(function (b) {
        b.classList.add('sa-magnet');
        var xTo = gsap.quickTo(b, 'x', { duration: 0.4, ease: 'power3.out' });
        var yTo = gsap.quickTo(b, 'y', { duration: 0.4, ease: 'power3.out' });
        var move = function (e) {
          if (e.pointerType && e.pointerType !== 'mouse') return;
          var r = b.getBoundingClientRect();
          var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
          var lim = b.classList.contains('btn-primary') ? 8 : 6;
          xTo(gsap.utils.clamp(-lim, lim, dx * lim)); yTo(gsap.utils.clamp(-lim, lim, dy * lim - 2));
        };
        var leave = function () { xTo(0); yTo(0); };
        var down = function (e) {
          var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 1.2;
          var rp = document.createElement('span'); rp.className = 'sa-ripple'; rp.setAttribute('aria-hidden', 'true');
          rp.style.width = rp.style.height = d + 'px';
          rp.style.left = (e.clientX - r.left - d / 2) + 'px'; rp.style.top = (e.clientY - r.top - d / 2) + 'px';
          b.appendChild(rp);
          gsap.fromTo(rp, { scale: 0, opacity: 0.25 }, { scale: 1, opacity: 0, duration: 0.7, ease: 'power2.out', onComplete: function () { rp.remove(); } });
        };
        b.addEventListener('pointermove', move); b.addEventListener('pointerleave', leave); b.addEventListener('pointerdown', down);
        offs.push(function () { b.classList.remove('sa-magnet'); b.removeEventListener('pointermove', move); b.removeEventListener('pointerleave', leave); b.removeEventListener('pointerdown', down); });
      });
      return function () { offs.forEach(function (f) { f(); }); };
    });

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

})();
