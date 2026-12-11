// História — animações GSAP (local, assets/vendor/gsap). Sem JS ou com movimento reduzido, tudo fica visível e parado.
(function(){
  if(!window.gsap||!window.ScrollTrigger)return;
  gsap.registerPlugin(ScrollTrigger);
  var mm=gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)",function(){
    var list=document.querySelector(".timeline-hist");
    if(!list)return;
    var items=gsap.utils.toArray(".timeline-hist .tl-item");
    
    gsap.set(items,{autoAlpha:0,y:26});
    ScrollTrigger.batch(items,{start:"top 88%",once:true,onEnter:function(batch){gsap.to(batch,{autoAlpha:1,y:0,duration:.7,ease:"power2.out",stagger:.12,overwrite:true})}});
    gsap.from(".hist-gallery .hist-fig",{autoAlpha:0,y:30,duration:.8,ease:"power2.out",stagger:.15,scrollTrigger:{trigger:".hist-gallery",start:"top 85%",once:true}});
    return function(){gsap.set(items,{clearProps:"all"})};
  });
})();
