// Catálogo: filtros por aplicação, linha, documento e busca por nome (turno noturno 13/12/2026)
(function(){var cards=[].slice.call(document.querySelectorAll('.pgrid.cat .pcard'));if(!cards.length)return;
var aps=[].slice.call(document.querySelectorAll('.filters input[name=ap]')),q=document.getElementById('q'),cnt=document.getElementById('cat-count'),emp=document.getElementById('cat-empty');
function norm(t){return (t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')}
function run(){var sel=aps.filter(function(i){return i.checked}).map(function(i){return i.value}),t=norm(q&&q.value),n=0;
cards.forEach(function(c){var a=(c.dataset.ap||'').split(' '),ok=(!sel.length||sel.some(function(v){return a.indexOf(v)>-1}))&&(!t||norm(c.dataset.nome).indexOf(t)>-1);c.hidden=!ok;if(ok)n++});
if(cnt)cnt.textContent=n+(n===1?' produto':' produtos');if(emp)emp.hidden=n>0;
var b=document.querySelector('.filter-open');if(b)b.textContent=sel.length?'Filtros ('+sel.length+')':'Filtros'}
document.querySelectorAll('.filters input').forEach(function(i){i.addEventListener('change',run)});
if(q)q.addEventListener('input',run);
var clr=document.querySelector('.sheet-foot .btn-secondary');if(clr)clr.addEventListener('click',function(){document.querySelectorAll('.filters input[type=checkbox]').forEach(function(i){i.checked=false});if(q)q.value='';run()});
run()})();
