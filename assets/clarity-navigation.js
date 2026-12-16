const chapters=[['inicio','Início'],['sobre','Sobre'],['experiencia','Experiência'],['cases','Cases'],['podcast','Podcast'],['servicos','Serviços'],['contato','Contato']].map(([id,label])=>({el:document.getElementById(id),id,label})).filter(c=>c.el);
const route=document.querySelector('.clarity-route'),progress=document.querySelector('.clarity-progress'),mobile=document.querySelector('.clarity-mobile-chapter');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(chapters.length&&route&&progress&&mobile){
 chapters.forEach((c,i)=>{if(i){c.el.classList.add('clarity-chapter');c.el.style.setProperty('--chapter-x',i%2?'15%':'85%')}});
 const links=[...document.querySelectorAll('.clarity-route a,#navigation a')];
 let active='',pending=false;
 function render(){
  pending=false;const vh=innerHeight,limit=Math.max(1,document.documentElement.scrollHeight-vh);
  progress.style.setProperty('--clarity-progress',Math.max(0,Math.min(1,scrollY/limit)));
  let current=chapters[0];
  for(const c of chapters){const r=c.el.getBoundingClientRect();if(r.top<=vh*.38)current=c;if(c.id!=='inicio'&&r.top<vh&&r.bottom>0){const light=reduced.matches?1:Math.max(.15,1-Math.abs(r.top-vh*.2)/vh);c.el.style.setProperty('--chapter-light',light)}}
  if(scrollY>=limit-4)current=chapters[chapters.length-1];
  if(active!==current.id){active=current.id;links.forEach(a=>{if(a.hash==='#'+active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});mobile.textContent=String(chapters.indexOf(current)+1).padStart(2,'0')+' / '+current.label;mobile.hidden=current.id==='inicio'||current.id==='contato'}
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(render)}}
 route.hidden=false;addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});addEventListener('pageshow',schedule);render();
}
