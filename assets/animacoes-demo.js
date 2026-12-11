/* Demo de animações GSAP v3 (Sani Química protótipo). Só carrega em animacoes-demo.html.
   Regras: apenas transform e opacity em textos, cards e botões; sem scroll-jacking; sem pin;
   movimento só com prefers-reduced-motion: no-preference; efeitos pesados só a partir de 900 px.
   IMAGENS (pedido do senhor Thaynan, 11/12: "parecendo que a internet está lenta"): nunca começam escondidas,
   sem fade de opacidade, sem máscara (clip-path), sem desfoque e sem scrub. Ficam visíveis desde o primeiro quadro. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function show() { root.classList.remove('gs-init'); }

  // FORGE: o contador tem aria-label "15 produtos"; o número que muda fica oculto para o leitor de tela.
  [].slice.call(document.querySelectorAll('[data-fxcount]')).forEach(function (el) {
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', el.getAttribute('data-count') + ' produtos');
    if (!el.querySelector('[data-fxnum]')) { var n = document.createElement('span'); n.setAttribute('aria-hidden', 'true'); n.setAttribute('data-fxnum', ''); n.textContent = el.textContent; el.textContent = ''; el.appendChild(n); }
  });

  // A imagem já foi decodificada? Só então um transform sutil pode ser aplicado; senão ela aparece parada.
  function decoded(img) { return !!(img && img.complete && img.naturalWidth > 0); }
  function decodeAll(imgs) {
    return Promise.all(imgs.map(function (im) {
      if (decoded(im)) return Promise.resolve(true);
      if (im.decode) return im.decode().then(function () { return true; }, function () { return false; });
      return new Promise(function (res) { im.addEventListener('load', function () { res(true); }, { once: true }); im.addEventListener('error', function () { res(false); }, { once: true }); });
    }));
  }
  // will-change só enquanto o tween roda.
  function wc(targets) {
    var els = gsap.utils.toArray(targets);
    return {
      onStart: function () { els.forEach(function (e) { e.style.willChange = 'transform, opacity'; }); },
      onComplete: function () { els.forEach(function (e) { e.style.willChange = ''; }); }
    };
  }

  function start() {
    if (!window.gsap || !window.ScrollTrigger) { show(); return; }
    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);
    var mm = gsap.matchMedia();

    mm.add({
      motion: '(prefers-reduced-motion: no-preference)',
      wide: '(min-width: 900px)',
      fine: '(hover: hover) and (pointer: fine)'
    }, function (ctx) {
      var motion = ctx.conditions.motion, wide = ctx.conditions.wide;
      if (!motion) { show(); return function () { show(); }; }

      var $ = function (s, c) { return (c || document).querySelector(s); };
      var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
      var splits = [], cleanups = [];

      // Divide um título em palavras dentro de máscaras overflow:hidden (SplitText local; sem ele, divisão manual).
      function splitWords(el) {
        if (!el) return [];
        if (window.SplitText) {
          var sp = SplitText.create(el, { type: 'words', wordsClass: 'fx-w', mask: 'words', aria: 'auto' });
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
                else {
                  var m = document.createElement('span'); m.className = 'fx-wm';
                  var s = document.createElement('span'); s.className = 'fx-w'; s.textContent = p;
                  m.appendChild(s); frag.appendChild(m); out.push(s);
                }
              });
              node.replaceChild(frag, ch);
            } else if (ch.nodeType === 1) walk(ch);
          });
        })(el);
        return out;
      }

      // ---------- 1) Entrada do topo. O hero NÃO fica escondido pelo gs-init: o texto aparece no primeiro quadro
      // e só desliza um y leve (sem partir de opacidade 0). A imagem do topo não é animada na entrada.
      var heroH = $$('.hero [data-fx="h"]');
      var h1 = $('.hero h1[data-fx="h"]');
      var words = splitWords(h1);
      var others = heroH.filter(function (el) { return el !== h1; });
      var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      if (others[0]) tl.fromTo(others[0], { y: 12 }, Object.assign({ y: 0, duration: 0.6 }, wc(others[0])), 0);
      if (words.length) tl.fromTo(words, { yPercent: 100 }, Object.assign({ yPercent: 0, duration: 0.7, stagger: 0.05 }, wc(words)), 0.05);
      else if (h1) tl.fromTo(h1, { y: 24 }, { y: 0, duration: 0.6 }, 0.05);
      tl.fromTo(others.slice(1), { y: 24 }, Object.assign({ y: 0, duration: 0.6, stagger: 0.05 }, wc(others.slice(1))), 0.2);
      var trust = $$('.trust li');
      if (trust.length) tl.fromTo(trust, { y: 12 }, { y: 0, duration: 0.5, stagger: 0.05 }, 0.35);

      // ---------- 3) Cabeçalho compacto + barra de progresso (a altura do cabeçalho não muda).
      var hdr = $('header.site'), logo = $('header.site .logo');
      if (hdr && logo) {
        var bar = document.createElement('div');
        bar.className = 'fx-progress'; bar.setAttribute('aria-hidden', 'true');
        hdr.appendChild(bar);
        cleanups.push(function () { bar.remove(); });
        gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1 } });
        var shrink = gsap.to(logo, { scale: 0.82, duration: 0.3, ease: 'power2.out', paused: true });
        ScrollTrigger.create({ trigger: document.body, start: 'top -60', end: 'max', onEnter: function () { shrink.play(); }, onLeaveBack: function () { shrink.reverse(); } });
      }

      // ---------- 4) Títulos de seção: sobem 24 px alternando esquerda/direita; título por palavra em máscara; expo.out; once.
      $$('[data-fxsec]').forEach(function (s, idx) {
        var dir = idx % 2 === 0 ? -1 : 1;
        var kids = [].slice.call(s.children);
        var st = gsap.timeline({ scrollTrigger: { trigger: s, start: 'top 85%', once: true } });
        st.fromTo(kids, { y: 24, opacity: 0 }, Object.assign({ x: 0, y: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.06 }, wc(kids)), 0);
        var w2 = splitWords(s.querySelector('h2'));
        var desc = s.querySelector('.d');
        if (desc && wide) st.fromTo(desc, { x: dir * 32 }, { x: 0, duration: 0.6, ease: 'expo.out' }, 0);
        if (w2.length) st.fromTo(w2, { yPercent: 100 }, Object.assign({ yPercent: 0, duration: 0.6, ease: 'expo.out', stagger: 0.05 }, wc(w2)), 0.08);
      });
      var intro = $('.fx-intro .container');
      if (intro) gsap.fromTo(intro.children, { x: wide ? 24 : 0, y: 24, opacity: 0 }, Object.assign({ x: 0, y: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: intro, start: 'top 88%', once: true } }, wc(intro.children)));

      // Contador até 15 (com leve escala ao chegar).
      $$('[data-fxcount]').forEach(function (el) {
        var end = parseInt(el.getAttribute('data-count'), 10), o = { v: 0 }, num = el.querySelector('[data-fxnum]') || el;
        num.textContent = '0';
        var box = el.parentNode;
        var ct = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
        ct.fromTo(box, { y: 24, opacity: 0 }, Object.assign({ y: 0, opacity: 1, duration: 0.6, ease: 'expo.out' }, wc(box)), 0)
          .to(o, { v: end, duration: 1.2, ease: 'power2.out', snap: { v: 1 }, onUpdate: function () { num.textContent = o.v; } }, 0.05)
          .fromTo(el, { scale: 0.9 }, { scale: 1, duration: 1.2, ease: 'expo.out' }, 0.05);
      });

      // Faixa de contato.
      var cta = $('[data-fxcta]');
      if (cta) {
        var cb = gsap.timeline({ scrollTrigger: { trigger: cta, start: 'top 88%', once: true } });
        cb.fromTo(cta, { y: 32, scale: 0.98, opacity: 0 }, Object.assign({ y: 0, scale: 1, opacity: 1, duration: 0.7, ease: 'expo.out' }, wc(cta)), 0)
          .fromTo(cta.querySelectorAll('.eyebrow,h2,p,.ctas'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.05 }, 0.1);
      }

      // ---------- 5) Cards do catálogo em leque: y 24, rotação alternada 2° a 0°, intervalo 0,05 s.
      // O card inteiro (com a imagem) nunca parte de opacidade 0: só transform. A animação de cada lote só começa
      // depois de Promise.all(img.decode()); se alguma imagem do lote ainda não estiver pronta em 150 ms, o lote aparece parado.
      var cards = $$('[data-fx="card"]');
      cards.forEach(function (c, k) { gsap.set(c, { y: 24, rotation: (k % 2 ? 1 : -1) * (wide ? 2 : 1.2), transformOrigin: '50% 100%' }); });
      ScrollTrigger.batch(cards, {
        start: 'top 92%', once: true, interval: 0.1,
        onEnter: function (b) {
          var imgs = b.map(function (c) { return c.querySelector('.pshot img'); }).filter(Boolean);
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
      var galHead = $('.fx-gal .fx-tag');
      if (galHead) gsap.fromTo(galHead, { x: -24, y: 16, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.6, ease: 'expo.out', scrollTrigger: { trigger: galHead, start: 'top 90%', once: true } });

      // ---------- 9) NOVO: rodapé — a palavra decorativa "sani" sobe ao chegar ao fim.
      var big = $('footer.site .big-word');
      if (big) gsap.fromTo(big, { yPercent: 25, opacity: 0 }, Object.assign({ yPercent: 0, opacity: 1, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: big, start: 'top 95%', once: true } }, wc(big)));

      // tudo montado: libera a regra de ocultação do CSS (os estados iniciais já estão inline)
      show();
      return function () { splits.forEach(function (s) { s.revert(); }); cleanups.forEach(function (f) { f(); }); show(); };
    });

    // ---------- 2) Paralaxe só nas formas decorativas (nunca em imagens), só em telas largas, scrub: 1.
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 900px)', function () {
      var paths = document.querySelectorAll('.hero-line .draw');
      if (paths[0]) gsap.to(paths[0], { y: -40, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
      if (paths[1]) gsap.to(paths[1], { y: 30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
      var dropG = document.querySelector('.hero-line .drop');
      if (dropG) gsap.to(dropG, { yPercent: 60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
      var bandSvg = document.querySelector('.cta-band > svg');
      if (bandSvg) gsap.fromTo(bandSvg, { y: -40, rotation: -6 }, { y: 40, rotation: 6, ease: 'none', scrollTrigger: { trigger: '.cta-band', start: 'top bottom', end: 'bottom top', scrub: 1 } });
      var bigW = document.querySelector('footer.site .big-word');
      if (bigW) gsap.fromTo(bigW, { xPercent: -3 }, { xPercent: 3, ease: 'none', scrollTrigger: { trigger: 'footer.site', start: 'top bottom', end: 'bottom bottom', scrub: 1 } });
    });

    // ---------- 6) Hover dos cards: sobe, inclina em 3D seguindo o mouse, brilho diagonal, imagem aproxima um pouco e seta avança. Só com mouse.
    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', function () {
      var offs = [];
      document.querySelectorAll('[data-fx="card"]').forEach(function (c) {
        var im = c.querySelector('.pshot img'), arr = c.querySelector('.arr');
        var shine = document.createElement('span'); shine.className = 'fx-shine'; shine.setAttribute('aria-hidden', 'true'); c.appendChild(shine);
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
          var r = c.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
          ry(px * 8); rx(-py * 8);
        };
        var off = function () {
          gsap.to(c, { y: 0, rotationX: 0, rotationY: 0, duration: 0.6, ease: 'expo.out', overwrite: 'auto' });
          if (im) gsap.to(im, { scale: 1, duration: 0.6, ease: 'expo.out', overwrite: 'auto' });
          if (arr) gsap.to(arr, { x: 0, duration: 0.4, ease: 'expo.out', overwrite: 'auto' });
        };
        c.addEventListener('pointerenter', on); c.addEventListener('pointermove', move); c.addEventListener('pointerleave', off);
        c.addEventListener('focusin', on); c.addEventListener('focusout', off);
        offs.push(function () { shine.remove(); c.removeEventListener('pointerenter', on); c.removeEventListener('pointermove', move); c.removeEventListener('pointerleave', off); c.removeEventListener('focusin', on); c.removeEventListener('focusout', off); });
      });

      // ---------- 10) NOVO: botões de ação magnéticos (até 8 px nos primários, 6 px nos demais) e com onda (ripple) ao clicar. Só com mouse.
      document.querySelectorAll('main .btn, header.site .btn').forEach(function (b) {
        b.classList.add('fx-magnet');
        var xTo = gsap.quickTo(b, 'x', { duration: 0.4, ease: 'power3.out' });
        var yTo = gsap.quickTo(b, 'y', { duration: 0.4, ease: 'power3.out' });
        var move = function (e) {
          var r = b.getBoundingClientRect();
          var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
          var lim = b.classList.contains('btn-primary') ? 8 : 6;
          xTo(gsap.utils.clamp(-lim, lim, dx * lim)); yTo(gsap.utils.clamp(-lim, lim, dy * lim - 2));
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

  // Scripts com defer: no DOMContentLoaded o GSAP já foi executado. Não espera o load.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  // ---------- 7) Galeria do Udder San: deslize suave da faixa (power3.inOut). A imagem que chega não muda de escala nem de nitidez.
  // Sem GSAP ou com movimento reduzido, a troca é instantânea.
  (function () {
    var g = document.querySelector('.fx-gal .ug'); if (!g) return;
    var tr = g.querySelector('.ug-track'), sl = [].slice.call(g.querySelectorAll('.ug-slide')), th = [].slice.call(g.querySelectorAll('.ug-thumbs button')),
      pv = g.querySelector('.ug-prev'), nx = g.querySelector('.ug-next'), ct = g.querySelector('.ug-count'), i = 0, first = true;
    function go(n) {
      i = Math.max(0, Math.min(sl.length - 1, n));
      var anim = window.gsap && !reduce.matches && !first;
      if (window.gsap) {
        if (anim) gsap.to(tr, { xPercent: -100 * i, duration: 0.6, ease: 'power3.inOut', overwrite: 'auto' });
        else gsap.set(tr, { xPercent: -100 * i });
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
