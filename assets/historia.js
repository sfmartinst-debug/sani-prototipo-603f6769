// História — animações GSAP locais (assets/vendor/gsap). As fotos nunca são escondidas nem animadas.
// Sem JS, sem GSAP ou com movimento reduzido, todo o conteúdo fica visível e parado.
(function(){
  function start(){
    if(!window.gsap||!window.ScrollTrigger)return;
    gsap.registerPlugin(ScrollTrigger);
    var mm=gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)",function(){
      var list=document.querySelector(".timeline-hist");
      if(!list)return;
      var items=gsap.utils.toArray(".timeline-hist .tl-item");
      // só os itens abaixo da dobra começam deslocados; o que já está visível não pisca
      var vh=window.innerHeight, pending=items.filter(function(el){return el.getBoundingClientRect().top>vh*0.9});
      if(!pending.length)return;
      gsap.set(pending,{autoAlpha:0,y:24});
      var sts=ScrollTrigger.batch(pending,{start:"top 90%",once:true,onEnter:function(batch){
        gsap.to(batch,{autoAlpha:1,y:0,duration:.55,ease:"expo.out",stagger:.05,overwrite:true,clearProps:"willChange"})}});
      return function(){sts.forEach(function(t){t.kill()});gsap.set(items,{clearProps:"all"})};
    });
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
