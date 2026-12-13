// Catálogo: filtros por aplicação, linha, documento e busca por nome. Dentro de cada grupo vale "ou" (aplicação, linha); em documento vale "e". Entre os grupos vale "e".
(function(){var cards=[].slice.call(document.querySelectorAll('.pgrid.cat .pcard'));if(!cards.length)return;
var inputs=[].slice.call(document.querySelectorAll('.filters input[type=checkbox]')),q=document.getElementById('q'),cnt=document.getElementById('cat-count'),emp=document.getElementById('cat-empty');
function norm(t){return (t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')}
function sel(name){return inputs.filter(function(i){return i.name===name&&i.checked}).map(function(i){return i.value})}
function has(c,attr,v){return (c.getAttribute(attr)||'').split(' ').indexOf(v)>-1}
function run(){var ap=sel('ap'),ln=sel('linha'),dc=sel('doc'),t=norm(q&&q.value),n=0;
cards.forEach(function(c){var ok=(!ap.length||ap.some(function(v){return has(c,'data-ap',v)}))&&(!ln.length||ln.some(function(v){return has(c,'data-linha',v)}))&&dc.every(function(v){return has(c,'data-doc',v)})&&(!t||norm(c.dataset.nome).indexOf(t)>-1);c.hidden=!ok;if(ok)n++});
if(cnt)cnt.textContent=n+(n===1?' produto':' produtos');if(emp)emp.hidden=n>0;
var k=ap.length+ln.length+dc.length,b=document.querySelector('.filter-open');if(b)b.textContent=k?'Filtros ('+k+')':'Filtros'}
inputs.forEach(function(i){i.addEventListener('change',run)});
if(q)q.addEventListener('input',run);
var clr=document.querySelector('.sheet-foot .btn-secondary');if(clr)clr.addEventListener('click',function(){inputs.forEach(function(i){i.checked=false});if(q)q.value='';run()});
run()})();
