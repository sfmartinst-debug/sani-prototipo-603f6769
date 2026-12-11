/* Demo de animações GSAP (Sani Química protótipo). Só carrega em animacoes-demo.html.
   Regras: apenas transform e opacity; sem scroll-jacking; movimento só com prefers-reduced-motion: no-preference. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function show() { root.classList.remove('gs-init'); }
  if (!window.gsap || !window.ScrollTrigger) { show(); }
  else {
    gsap.registerPlugin(ScrollTrigger);
    var mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', function () {
      var $ = function (s, c) { return (c || document).querySelector(s); };
      var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

      // 1) Entrada do topo: eyebrow, título, texto, botões e dica de rolagem em sequência; imagem entra logo depois.
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo($$('[data-fx="h"]'), { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.09 })
        .fromTo($('[data-fx="shot"]'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, clearProps: 'transform' }, 0.25);

      // 3) Cabeçalho compacto + barra de progresso (transform apenas; a altura do cabeçalho não muda).
      var hdr = $('header.site'), logo = $('header.site .logo');
      if (hdr && logo) {
        var bar = document.createElement('div');
        bar.className = 'fx-progress'; bar.setAttribute('aria-hidden', 'true');
        hdr.appendChild(bar);
        gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.2 } });
        var shrink = gsap.to(logo, { scale: 0.82, duration: 0.3, ease: 'power2.out', paused: true });
        ScrollTrigger.create({ trigger: document.body, start: 'top -60', end: 'max', onEnter: function () { shrink.play(); }, onLeaveBack: function () { shrink.reverse(); } });
      }

      // 4) Títulos de seção, contador e faixa de contato.
      $$('[data-fxsec]').forEach(function (s) {
        gsap.fromTo(s.children, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: s, start: 'top 85%', once: true } });
      });
      $$('[data-fxcount]').forEach(function (el) {
        var end = parseInt(el.getAttribute('data-count'), 10), o = { v: 0 };
        el.textContent = '0';
        gsap.to(o, { v: end, duration: 1.4, ease: 'power2.out', snap: { v: 1 }, onUpdate: function () { el.textContent = o.v; }, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      });
      var cta = $('[data-fxcta]');
      if (cta) gsap.fromTo(cta, { y: 40, scale: 0.98, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: cta, start: 'top 88%', once: true } });

      // 5) Cards do catálogo entram em sequência conforme aparecem.
      var cards = $$('[data-fx="card"]');
      gsap.set(cards, { y: 36, opacity: 0 });
      ScrollTrigger.batch(cards, {
        start: 'top 90%', once: true, interval: 0.1,
        onEnter: function (b) { gsap.to(b, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.08, overwrite: 'auto' }); }
      });

      // tudo montado: libera a regra de ocultação do CSS (os estados iniciais já estão inline)
      show();
      return function () { show(); };
    });

    // 2) Paralaxe só em telas largas e sem movimento reduzido.
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 900px)', function () {
      var img = document.querySelector('.hero-shot img');
      if (img) gsap.to(img, { y: 36, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });
    });

    // 6) Hover suave dos cards: só com mouse e sem movimento reduzido.
    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', function () {
      var offs = [];
      document.querySelectorAll('[data-fx="card"]').forEach(function (c) {
        var im = c.querySelector('.pshot img');
        var on = function () { gsap.to(c, { y: -6, duration: 0.35, ease: 'power2.out', overwrite: 'auto' }); if (im) gsap.to(im, { scale: 1.05, y: -4, duration: 0.6, ease: 'power2.out', overwrite: 'auto' }); };
        var off = function () { gsap.to(c, { y: 0, duration: 0.45, ease: 'power2.out', overwrite: 'auto' }); if (im) gsap.to(im, { scale: 1, y: 0, duration: 0.6, ease: 'power2.out', overwrite: 'auto' }); };
        c.addEventListener('pointerenter', on); c.addEventListener('pointerleave', off);
        c.addEventListener('focusin', on); c.addEventListener('focusout', off);
        offs.push(function () { c.removeEventListener('pointerenter', on); c.removeEventListener('pointerleave', off); c.removeEventListener('focusin', on); c.removeEventListener('focusout', off); });
      });
      return function () { offs.forEach(function (f) { f(); }); };
    });

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  // 7) Galeria do Udder San: a faixa desliza (power3.inOut, 0,7 s) e a imagem que chega assenta (scale 1,06 a 1, 0,9 s).
  // Sem GSAP ou com movimento reduzido, a troca é instantânea.
  (function () {
    var g = document.querySelector('.fx-gal .ug'); if (!g) return;
    var tr = g.querySelector('.ug-track'), sl = [].slice.call(g.querySelectorAll('.ug-slide')), th = [].slice.call(g.querySelectorAll('.ug-thumbs button')),
      pv = g.querySelector('.ug-prev'), nx = g.querySelector('.ug-next'), ct = g.querySelector('.ug-count'), i = 0, first = true;
    function go(n) {
      i = Math.max(0, Math.min(sl.length - 1, n));
      var anim = window.gsap && !reduce.matches && !first;
      if (window.gsap) {
        if (anim) {
          gsap.to(tr, { xPercent: -100 * i, duration: 0.7, ease: 'power3.inOut', overwrite: 'auto' });
          var im = sl[i].querySelector('img');
          if (im) gsap.fromTo(im, { scale: 1.06 }, { scale: 1, duration: 0.9, ease: 'power2.out', overwrite: 'auto' });
        } else gsap.set(tr, { xPercent: -100 * i });
      } else tr.style.transform = 'translateX(-' + i * 100 + '%)';
      th.forEach(function (b, k) { b.setAttribute('aria-current', k === i); });
      pv.disabled = i === 0; nx.disabled = i === sl.length - 1; ct.textContent = (i + 1) + '/' + sl.length;
      sl.forEach(function (s, k) { var off = k !== i; s.setAttribute('aria-hidden', off); s.inert = off; var v = s.querySelector('video'); if (v && off) v.pause(); });
      first = false;
    }
    pv.onclick = function () { go(i - 1); }; nx.onclick = function () { go(i + 1); };
    th.forEach(function (b, k) { b.onclick = function () { go(k); }; });
    g.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'ArrowRight') go(i + 1); });
    var x0 = null, st = g.querySelector('.ug-stage');
    st.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    st.addEventListener('pointerup', function (e) { if (x0 === null) return; var d = e.clientX - x0; if (Math.abs(d) > 40) go(i + (d < 0 ? 1 : -1)); x0 = null; });
    go(0);
  })();
})();
