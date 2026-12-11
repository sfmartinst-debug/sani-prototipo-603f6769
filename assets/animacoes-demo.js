/* Demo de animações GSAP v2 (Sani Química protótipo). Só carrega em animacoes-demo.html.
   Regras: apenas transform, opacity, filter (e clip-path nas imagens); sem scroll-jacking; sem pin;
   movimento só com prefers-reduced-motion: no-preference; efeitos pesados só a partir de 900 px. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function show() { root.classList.remove('gs-init'); }

  // FORGE: o contador tem aria-label "15 produtos"; o número que muda fica oculto para o leitor de tela.
  [].slice.call(document.querySelectorAll('[data-fxcount]')).forEach(function (el) {
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', el.getAttribute('data-count') + ' produtos');
    if (!el.querySelector('[data-fxnum]')) { var n = document.createElement('span'); n.setAttribute('aria-hidden', 'true'); n.setAttribute('data-fxnum', ''); n.textContent = el.textContent; el.textContent = ''; el.appendChild(n); }
  });

  if (!window.gsap || !window.ScrollTrigger) { show(); }
  else {
    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);
    var mm = gsap.matchMedia();

    mm.add({
      motion: '(prefers-reduced-motion: no-preference)',
      wide: '(min-width: 900px)',
      fine: '(hover: hover) and (pointer: fine)'
    }, function (ctx) {
      var motion = ctx.conditions.motion, wide = ctx.conditions.wide, fine = ctx.conditions.fine;
      if (!motion) { show(); return function () { show(); }; }

      var $ = function (s, c) { return (c || document).querySelector(s); };
      var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
      var splits = [], cleanups = [];
      var D = wide ? 1 : 0.66; // celular: distâncias menores

      // Divide um título em palavras (SplitText local, gratuito desde a 3.13; sem ele, divisão manual).
      function splitWords(el) {
        if (!el) return [];
        if (window.SplitText) {
          var sp = SplitText.create(el, { type: 'words', wordsClass: 'fx-w', aria: 'auto' });
          splits.push(sp);
          return sp.words;
        }
        var out = [];
        (function walk(node) {
          [].slice.call(node.childNodes).forEach(function (ch) {
            if (ch.nodeType === 3) {
              var frag = document.createDocumentFragment();
              ch.textContent.split(/(\s+)/).forEach(function (p) {
                if (!p) return;
                if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p));
                else { var s = document.createElement('span'); s.className = 'fx-w'; s.textContent = p; frag.appendChild(s); out.push(s); }
              });
              node.replaceChild(frag, ch);
            } else if (ch.nodeType === 1) walk(ch);
          });
        })(el);
        return out;
      }

      // ---------- 1) Entrada do topo (reforçada): etiqueta, título palavra por palavra, texto, botões; imagem com escala, leve rotação e desfoque que nitidifica.
      var heroH = $$('.hero [data-fx="h"]');
      var h1 = $('.hero h1[data-fx="h"]');
      var words = splitWords(h1);
      var others = heroH.filter(function (el) { return el !== h1; });
      var shot = $('[data-fx="shot"]'), shotImg = shot && shot.querySelector('img');
      var baseRot = wide ? -1.5 : 0; // rotação original do CSS (.hero-shot)
      gsap.set(heroH, { opacity: 1 });
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.1 });
      if (others[0]) tl.fromTo(others[0], { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, 0);
      if (words.length) tl.fromTo(words, { yPercent: 110, rotation: 4, opacity: 0 }, { yPercent: 0, rotation: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: 'power4.out' }, 0.1);
      else if (h1) tl.fromTo(h1, { y: 60 * D, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 }, 0.1);
      tl.fromTo(others.slice(1), { y: 60 * D, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.1 }, 0.45);
      if (shot) {
        tl.fromTo(shot, { y: 50 * D, scale: 0.92, rotation: baseRot + (wide ? 3 : 1.5), opacity: 0 }, { y: 0, scale: 1, rotation: baseRot, opacity: 1, duration: 1.2, ease: 'power3.out' }, 0.3);
        if (shotImg) tl.fromTo(shotImg, { filter: 'blur(12px)', scale: 1.06 }, { filter: 'blur(0px)', scale: 1, duration: 1.3, ease: 'power2.out', clearProps: 'filter' }, 0.3);
      }
      var trust = $$('.trust li');
      if (trust.length) tl.fromTo(trust, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.1 }, 0.9);

      // ---------- 3) Cabeçalho compacto + barra de progresso (a altura do cabeçalho não muda).
      var hdr = $('header.site'), logo = $('header.site .logo');
      if (hdr && logo) {
        var bar = document.createElement('div');
        bar.className = 'fx-progress'; bar.setAttribute('aria-hidden', 'true');
        hdr.appendChild(bar);
        cleanups.push(function () { bar.remove(); });
        gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.2 } });
        var shrink = gsap.to(logo, { scale: 0.82, duration: 0.3, ease: 'power2.out', paused: true });
        ScrollTrigger.create({ trigger: document.body, start: 'top -60', end: 'max', onEnter: function () { shrink.play(); }, onLeaveBack: function () { shrink.reverse(); } });
      }

      // ---------- 4) Títulos de seção (reforçado): sobem 60 px alternando esquerda/direita; títulos das seções divididos por palavra.
      $$('[data-fxsec]').forEach(function (s, idx) {
        var dir = idx % 2 === 0 ? -1 : 1;
        var kids = [].slice.call(s.children);
        var st = gsap.timeline({ scrollTrigger: { trigger: s, start: 'top 85%', once: true } });
        st.fromTo(kids, { x: dir * 48 * D, y: 60 * D, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.95, ease: 'power3.out', stagger: 0.14 }, 0);
        var h2 = s.querySelector('h2');
        var w2 = splitWords(h2);
        if (w2.length) st.fromTo(w2, { yPercent: 80, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.06 }, 0.15);
      });
      // Bloco de apresentação da demo: revelação alternada (direita).
      var intro = $('.fx-intro .container');
      if (intro) gsap.fromTo(intro.children, { x: 48 * D, y: 40 * D, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: intro, start: 'top 88%', once: true } });

      // Contador até 15 (com leve escala ao chegar).
      $$('[data-fxcount]').forEach(function (el) {
        var end = parseInt(el.getAttribute('data-count'), 10), o = { v: 0 }, num = el.querySelector('[data-fxnum]') || el;
        num.textContent = '0';
        var box = el.parentNode;
        var ct = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
        ct.fromTo(box, { y: 40 * D, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, 0)
          .to(o, { v: end, duration: 1.6, ease: 'power2.out', snap: { v: 1 }, onUpdate: function () { num.textContent = o.v; } }, 0.1)
          .fromTo(el, { scale: 0.85 }, { scale: 1, duration: 1.6, ease: 'power3.out' }, 0.1);
      });

      // Faixa de contato.
      var cta = $('[data-fxcta]');
      if (cta) {
        var cb = gsap.timeline({ scrollTrigger: { trigger: cta, start: 'top 88%', once: true } });
        cb.fromTo(cta, { y: 60 * D, scale: 0.96, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 1, ease: 'power3.out' }, 0)
          .fromTo(cta.querySelectorAll('.eyebrow,h2,p,.ctas'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.08 }, 0.2);
      }

      // ---------- 5) Cards do catálogo em leque: y 60, rotação alternada 2° a 0°, intervalo 0,12 s; imagem revelada por máscara.
      var cards = $$('[data-fx="card"]');
      cards.forEach(function (c, k) { gsap.set(c, { y: 60 * D, rotation: (k % 2 ? 1 : -1) * (wide ? 2 : 1.2), scale: 0.97, opacity: 0, transformOrigin: '50% 100%' }); });
      var shots = cards.map(function (c) { return c.querySelector('.pshot'); }).filter(Boolean);
      gsap.set(shots, { clipPath: 'inset(0% 0% 100% 0%)' });
      ScrollTrigger.batch(cards, {
        start: 'top 90%', once: true, interval: 0.1,
        onEnter: function (b) {
          gsap.to(b, { y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.12, overwrite: 'auto' });
          var bs = b.map(function (c) { return c.querySelector('.pshot'); }).filter(Boolean);
          gsap.to(bs, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power3.inOut', stagger: 0.12, delay: 0.1, clearProps: 'clipPath' });
        }
      });
      // Galeria: moldura revelada por máscara ao entrar na tela.
      var stage = $('.fx-gal .ug-stage');
      if (stage) {
        gsap.fromTo(stage, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: stage, start: 'top 85%', once: true } });
        var galHead = $('.fx-gal .fx-tag');
        if (galHead) gsap.fromTo(galHead, { x: -48 * D, y: 30, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: galHead, start: 'top 90%', once: true } });
      }

      // ---------- 8) NOVO: imagens dos cards com zoom suave ligado à rolagem (só a imagem, dentro do card).
      cards.forEach(function (c) {
        var im = c.querySelector('.pshot img'); if (!im) return;
        gsap.fromTo(im, { scale: wide ? 1.12 : 1.06 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'center 55%', scrub: 0.6 } });
      });

      // ---------- 9) NOVO: rodapé — a palavra decorativa "sani" sobe e aparece ao chegar ao fim.
      var big = $('footer.site .big-word');
      if (big) gsap.fromTo(big, { yPercent: 35, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: big, start: 'top 95%', once: true } });

      // tudo montado: libera a regra de ocultação do CSS (os estados iniciais já estão inline)
      show();
      return function () { splits.forEach(function (s) { s.revert(); }); cleanups.forEach(function (f) { f(); }); show(); };
    });

    // ---------- 2) Paralaxe (reforçada) só em telas largas: imagem do topo ~80 px; linhas e gota decorativas em velocidades diferentes.
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 900px)', function () {
      var img = document.querySelector('.hero-shot img');
      var st = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 };
      if (img) gsap.to(img, { y: 80, ease: 'none', scrollTrigger: st });
      var paths = document.querySelectorAll('.hero-line .draw');
      if (paths[0]) gsap.to(paths[0], { y: -40, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.8 } });
      if (paths[1]) gsap.to(paths[1], { y: 30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.8 } });
      // 8b) NOVO: paralaxe leve nas faixas decorativas — gota do SVG do topo e gota da faixa de contato.
      var dropG = document.querySelector('.hero-line .drop');
      if (dropG) gsap.to(dropG, { yPercent: 60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.8 } });
      var bandSvg = document.querySelector('.cta-band > svg');
      if (bandSvg) gsap.fromTo(bandSvg, { y: -40, rotation: -6 }, { y: 40, rotation: 6, ease: 'none', scrollTrigger: { trigger: '.cta-band', start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
      var bigW = document.querySelector('footer.site .big-word');
      if (bigW) gsap.fromTo(bigW, { xPercent: -3 }, { xPercent: 3, ease: 'none', scrollTrigger: { trigger: 'footer.site', start: 'top bottom', end: 'bottom bottom', scrub: 0.8 } });
    });

    // ---------- 2b) Celular: paralaxe bem leve só na imagem do topo (12 px).
    mm.add('(prefers-reduced-motion: no-preference) and (max-width: 899px)', function () {
      var img = document.querySelector('.hero-shot img');
      if (img) gsap.to(img, { y: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });
    });

    // ---------- 6) Hover dos cards (reforçado): sobe, inclina em 3D seguindo o mouse, brilho diagonal, imagem aproxima e seta avança. Só com mouse.
    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', function () {
      var offs = [];
      document.querySelectorAll('[data-fx="card"]').forEach(function (c) {
        var im = c.querySelector('.pshot img'), arr = c.querySelector('.arr');
        var shine = document.createElement('span'); shine.className = 'fx-shine'; shine.setAttribute('aria-hidden', 'true'); c.appendChild(shine);
        var rx = gsap.quickTo(c, 'rotationX', { duration: 0.5, ease: 'power3.out' });
        var ry = gsap.quickTo(c, 'rotationY', { duration: 0.5, ease: 'power3.out' });
        var on = function () {
          gsap.to(c, { y: -8, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
          gsap.set(c, { transformPerspective: 900 });
          if (im) gsap.to(im, { scale: 1.07, y: -4, duration: 0.6, ease: 'power2.out', overwrite: 'auto' });
          if (arr) gsap.to(arr, { x: 6, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
          gsap.fromTo(shine, { xPercent: -160, opacity: 1 }, { xPercent: 160, duration: 0.9, ease: 'power2.inOut', overwrite: 'auto', onComplete: function () { gsap.set(shine, { opacity: 0 }); } });
        };
        var move = function (e) {
          var r = c.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
          ry(px * 8); rx(-py * 8);
        };
        var off = function () {
          gsap.to(c, { y: 0, rotationX: 0, rotationY: 0, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
          if (im) gsap.to(im, { scale: 1, y: 0, duration: 0.6, ease: 'power2.out', overwrite: 'auto' });
          if (arr) gsap.to(arr, { x: 0, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
        };
        c.addEventListener('pointerenter', on); c.addEventListener('pointermove', move); c.addEventListener('pointerleave', off);
        c.addEventListener('focusin', on); c.addEventListener('focusout', off);
        offs.push(function () { shine.remove(); c.removeEventListener('pointerenter', on); c.removeEventListener('pointermove', move); c.removeEventListener('pointerleave', off); c.removeEventListener('focusin', on); c.removeEventListener('focusout', off); });
      });

      // ---------- 10) NOVO: botões de ação magnéticos (até 6 px) e com onda (ripple) ao clicar. Só com mouse.
      document.querySelectorAll('main .btn, header.site .btn').forEach(function (b) {
        b.classList.add('fx-magnet');
        var xTo = gsap.quickTo(b, 'x', { duration: 0.4, ease: 'power3.out' });
        var yTo = gsap.quickTo(b, 'y', { duration: 0.4, ease: 'power3.out' });
        var move = function (e) {
          var r = b.getBoundingClientRect();
          var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
          xTo(gsap.utils.clamp(-6, 6, dx * 6)); yTo(gsap.utils.clamp(-6, 6, dy * 6 - 2));
        };
        var leave = function () { xTo(0); yTo(0); };
        var down = function (e) {
          var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 1.2;
          var rp = document.createElement('span'); rp.className = 'fx-ripple'; rp.setAttribute('aria-hidden', 'true');
          rp.style.width = rp.style.height = d + 'px';
          rp.style.left = (e.clientX - r.left - d / 2) + 'px'; rp.style.top = (e.clientY - r.top - d / 2) + 'px';
          b.appendChild(rp);
          gsap.fromTo(rp, { scale: 0, opacity: 0.45 }, { scale: 1, opacity: 0, duration: 0.7, ease: 'power2.out', onComplete: function () { rp.remove(); } });
        };
        b.addEventListener('pointermove', move); b.addEventListener('pointerleave', leave); b.addEventListener('pointerdown', down);
        offs.push(function () { b.classList.remove('fx-magnet'); b.removeEventListener('pointermove', move); b.removeEventListener('pointerleave', leave); b.removeEventListener('pointerdown', down); });
      });
      return function () { offs.forEach(function (f) { f(); }); };
    });

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  // ---------- 7) Galeria do Udder San (reforçada): a faixa desliza e a imagem que chega assenta de 112 % com leve desfoque.
  // Sem GSAP ou com movimento reduzido, a troca é instantânea.
  (function () {
    var g = document.querySelector('.fx-gal .ug'); if (!g) return;
    var tr = g.querySelector('.ug-track'), sl = [].slice.call(g.querySelectorAll('.ug-slide')), th = [].slice.call(g.querySelectorAll('.ug-thumbs button')),
      pv = g.querySelector('.ug-prev'), nx = g.querySelector('.ug-next'), ct = g.querySelector('.ug-count'), i = 0, first = true;
    function go(n) {
      var prev = i;
      i = Math.max(0, Math.min(sl.length - 1, n));
      var anim = window.gsap && !reduce.matches && !first;
      if (window.gsap) {
        if (anim) {
          gsap.to(tr, { xPercent: -100 * i, duration: 0.8, ease: 'power3.inOut', overwrite: 'auto' });
          var im = sl[i].querySelector('img,video');
          if (im) gsap.fromTo(im, { scale: 1.12, filter: 'blur(6px)' }, { scale: 1, filter: 'blur(0px)', duration: 1, ease: 'power2.out', overwrite: 'auto', clearProps: 'filter' });
          var out = sl[prev] && prev !== i && sl[prev].querySelector('img,video');
          if (out) gsap.fromTo(out, { scale: 1 }, { scale: 0.96, duration: 0.4, ease: 'power2.in', yoyo: true, repeat: 1, overwrite: 'auto' });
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
