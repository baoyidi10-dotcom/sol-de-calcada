// One art direction per print. The focal point keeps each face and each scarf
// visible as the viewport changes from a double-page spread to a phone.
const plates = {
  quadra:  {lines:['Sol','de','Quadra'],pos:73, tone:'#521f17', stamp:'São Paulo',pin:[64,66]},
  caju:    {lines:['Caju','de','Feira'],pos:76, tone:'#413b14', stamp:'Fortaleza',pin:[70,64]},
  frevo:   {lines:['Frevo','no','Pé'],pos:74, tone:'#222638', stamp:'Recife',pin:[68,64]},
  jade:    {lines:['Costa','de','Jade'],pos:78, tone:'#153c3d', stamp:'Litoral',pin:[70,66]},
  garoa:   {lines:['Garoa'],pos:75, tone:'#382822', stamp:'São Paulo',pin:[67,57]},
  vitrine: {lines:['Vitrine'],pos:73, tone:'#511926', stamp:'São Paulo',pin:[73,57]},
  neblina: {lines:['Neblina'],pos:77, tone:'#352737', stamp:'São Paulo',pin:[76,61]},
  serra:   {lines:['Serra','','Verde'],pos:76, tone:'#213528', stamp:'Serra',pin:[75,63]}
};
function glyph(icon){
  return '<svg class="glyph" aria-hidden="true"><use href="#i-'+icon+'"/></svg>';
}
function placeName(item){
  if(item.id==='jade')return t('coast');
  if(item.id==='serra')return t('mountains');
  return item.place;
}
function coverPath(id){return 'assets/cover-'+id+'.webp'}
function stampArt(index){
  const season=products[index].season;
  return 'url(assets/post-'+season+'.webp) '+(index%2?'99%':'1%')+' '+(index%4>=2?'99%':'1%')+' / 204% 204% no-repeat';
}
function titleType(product){
  const [first,join,last] = plates[product.id].lines;
  const word = join ? ' <em>'+join+'</em>' : '';
  return '<span class="line">'+first+word+'</span>'+(last?' <span class="line">'+last+'</span>':'');
}
let portraitTurn=0;
function setPlate(product,previous,direction){
  const hero=document.getElementById('top');
  const frames=hero.querySelector('.frames');
  const plate=plates[product.id];
  const src=coverPath(product.id);
  const seq=++portraitTurn;
  const flow=direction || 1;
  hero.dataset.scarf=product.id;
  hero.dataset.layout=plate.lines.length>1?'double':'single';
  hero.style.setProperty('--pin-x',plate.pin[0]+'%');
  hero.style.setProperty('--pin-y',plate.pin[1]+'%');
  hero.style.setProperty('--cover-ink',plate.tone);
  document.getElementById('stamp-city').textContent=plate.stamp;
  document.getElementById('cover-number').textContent=ordinal(products.indexOf(product));
  const original=frames.lastElementChild;
  const alt=t('modelIn')+' '+product.name;
  if(original.getAttribute('src')===src){
    original.alt=alt;
    original.style.setProperty('--face',plate.pos+'%');
    return;
  }
  const next=new Image();
  next.className='cover-shot';
  next.alt=alt;
  next.style.setProperty('--face',plate.pos+'%');
  next.src=src;
  next.decode().catch(()=>{
    next.src=asset(product.id,'city');
    next.classList.add('fallback-plate');
    return next.decode().catch(()=>{});
  }).then(()=>{
    if(seq!==portraitTurn)return;
    const old=frames.lastElementChild;
    frames.replaceChildren(old,next);
    old.alt='';
    if(!previous||reduceMotion.matches){old.remove();return}
    const entry=flow===1?'inset(0 0 0 100%)':'inset(0 100% 0 0)';
    const reveal=next.animate([{clipPath:entry,scale:'1.05'},{clipPath:'inset(0 0 0 0)',scale:'1'}],
      {duration:740,easing:'cubic-bezier(.69,0,.16,1)'});
    reveal.onfinish=()=>old.remove();
  });
  if(!reduceMotion.matches&&previous){
    const nodes=hero.querySelectorAll('#hero-title .line, .hero-desc,.post-office');
    nodes.forEach((node,i)=>{
      node.getAnimations().forEach(anim=>anim.cancel());
      node.animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],
        {delay:i*44,duration:490,easing:'cubic-bezier(.2,.75,.17,1)',fill:'backwards'});
    })
  }
}
function preloadPlate(id){
  if(navigator.connection?.saveData||!id)return;
  const img=new Image();
  img.fetchPriority='low';img.src=coverPath(id);
}
