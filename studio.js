// The same portraits, on location and in the studio, in all three languages.
const studio = document.querySelector('#studio');
const local = (zh,en,pt)=>[zh,en,pt][languages[lang].index];
const photoLooks = {
  shirt:['衬衫','Shirt','Camisa'], dress:['连衣裙','Dress','Vestido'],
  skirt:['背心与半裙','Top & skirt','Regata e saia'], vest:['马甲','Waistcoat','Colete'],
  jacket:['夹克','Jacket','Jaqueta'], blazer:['西装','Blazer','Blazer'],
  coat:['大衣','Coat','Sobretudo'], knit:['针织裙','Knit dress','Tricô']
};
const photoEdits = {
  quadra:['dress','skirt','vest'], caju:['shirt','dress','vest'],
  frevo:['shirt','dress','vest'], jade:['dress','skirt','vest'],
  garoa:['coat','knit','jacket'], vitrine:['blazer','knit','jacket'],
  neblina:['blazer','knit','jacket'], serra:['coat','knit','jacket']
};
let fitting;
function openStudio(id,size) {
  const item = findProduct(id) || currentHero();
  fitting={index:products.indexOf(item),size:size||initialSize(item),style:0,zoom:false};
  walk.pause();
  studio.innerHTML=`
    <header class="studio-bar">
      <div><img src="assets/sign.svg" alt="">${t('studio')}</div>
      <button type="button" class="close" data-do="leave" autofocus aria-label="${t('close')}">${glyph('close')}</button>
    </header>
    <div class="studio-body">
      <div class="atelier-stage">
        <button class="photo-window" type="button" data-do="zoom" aria-label="${t('heroDetail')}">
          <img class="studio-shot" alt="" draggable="false">
          <span class="magnifier" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="7"/><path d="M15 15L21 21M6 10h8"/><path class="plus" d="M10 6v8"/></svg></span>
        </button>
        <div class="outfit-nav">
          <button type="button" data-look-step="-1" aria-label="${t('previous')}">${glyph('left')}</button>
          <span aria-live="polite"></span>
          <button type="button" data-look-step="1" aria-label="${t('next')}">${glyph('right')}</button>
        </div>
      </div>
      <article class="wardrobe">
        <header><div aria-live="polite"><span id="studio-city"></span><h2 id="studio-name"></h2></div>
          <div class="small-nav"><button data-do="back" aria-label="${t('previous')}">${glyph('left')}</button><button data-do="forward" aria-label="${t('next')}">${glyph('right')}</button></div>
        </header>
        <div class="fabric-bar" role="group" aria-label="${t('chooseScarf')}">${products.map((p,i)=>`<button title="${p.name}" aria-label="${p.name}" data-swatch="${i}"><i style="${fabricStyle(p.id)}"></i></button>`).join('')}</div>
        <fieldset class="look-panel"><legend>${local('造型','Outfit','Look')} <span id="look-label"></span></legend>
          <div class="fit-choices">${[0,1,2,3].map(i=>`<button data-outfit="${i}"><img alt=""></button>`).join('')}</div>
        </fieldset>
        <fieldset class="studio-scale"><legend>${t('size')}</legend>
          <div class="studio-sizes"><button></button><button></button></div>
        </fieldset>
        <p class="studio-note"></p>
        <div class="fit-checkout">
          <button type="button" class="print-text" data-do="details">${t('heroDetail')}</button>
          <button type="button" class="cta ink" data-do="add">${t('add')} ${glyph('plus')}</button>
        </div>
      </article>
    </div>`;
  paintStudio();
  studio.showModal();
  studio.scrollTop=0;
}
function paintStudio(){
  const q=s=>studio.querySelector(s);
  const {index,style,size,zoom}=fitting;
  const item=products[index], bag=size==='small';
  // Keep like-for-like studio portraits first when comparing prints.
  const looks=[...photoEdits[item.id].map(k=>local(...photoLooks[k])),local('街拍','On location','Na rua')];
  const labels=bag?[t('wearBag')]:looks;
  const sources=[...[1,2,3].map(i=>asset(item.id,'outfit-'+i)),asset(item.id,'city')];
  const onLocation=!bag && style===sources.length-1;
  const label=labels[bag?0:style];
  q('#studio-name').textContent=item.name;
  q('#studio-city').textContent=placeName(item)+'   /   '+t(item.season);
  q('#look-label').textContent=label;
  q('.look-panel').hidden=q('.outfit-nav').hidden=bag;
  q('.outfit-nav span').textContent=ordinal(style)+'  /  04';
  studio.querySelectorAll('[data-swatch]').forEach((btn,i)=>btn.setAttribute('aria-pressed',i===index));
  studio.querySelectorAll('[data-outfit]').forEach((btn,i)=>{
    btn.setAttribute('aria-pressed',style===i);
    btn.setAttribute('aria-label',looks[i]);
    btn.title=looks[i];
    if(btn.firstChild.getAttribute('src')!==sources[i])btn.firstChild.src=sources[i];
  });
  studio.querySelectorAll('.studio-sizes button').forEach((btn,i)=>{
    const option=sizes(item)[i];
    btn.dataset.measure=option;
    btn.setAttribute('aria-pressed',option===size);
    btn.innerHTML=`${t(option+'Label')} <small>${sizeText(item,option)}</small>`;
  });
  const note=bag?local('小方巾适合系在包上。','The small square is shown on a bag.','O lenço pequeno aparece na bolsa.'):
    local('照片仅作搭配参考，比例可能与实物有差异。','Styling photos are illustrative. Scarf scale may vary.','Fotos ilustrativas. A proporção do lenço pode variar.');
  q('.studio-note').textContent=note+' '+(item.season==='winter'?
    local('尺寸待确认。≈ 为拟定尺寸。','Measurements await samples. ≈ marks a proposed size.','Medidas sujeitas à aprovação. ≈ indica uma proposta.'):
    local('尺寸待确认。','Final measurements await samples.','Medidas sujeitas à aprovação da amostra.'));
  const photo=q('.studio-shot');
  studio.dataset.scarf=item.id;
  const source=bag?stylingAsset(item.id,2):sources[style];
  q('.photo-window').setAttribute('aria-pressed',zoom);
  q('.photo-window').classList.toggle('on-location',onLocation);
  q('.photo-window').classList.toggle('bag-shot',bag);
  q('.atelier-stage').classList.toggle('long-shot',!onLocation && !bag && ['serra','neblina'].includes(item.id));
  q('.photo-window').setAttribute('aria-label',zoom?local('查看全身','Full look','Look completo'):t('heroDetail'));
  photo.alt=item.name+' · '+label;
  if(photo.getAttribute('src')!==source){
    photo.src=source;
    photo.decode().then(()=>{
      if(photo.isConnected&&photo.getAttribute('src')===source&&!reduceMotion.matches){
        photo.getAnimations().filter(a=>a instanceof Animation && a.id==='portrait').forEach(a=>a.cancel());
        photo.animate([{opacity:.72,scale:'1.04'},{opacity:1,scale:'1'}],{id:'portrait',duration:395,easing:'cubic-bezier(.23,.7,.2,1)'});
      }
    }).catch(()=>{});
  }
}
function stepOutfit(delta){
  if(fitting.size==='small')return;
  fitting.style=modulo(fitting.style+delta,4);
  fitting.zoom=false;
  paintStudio();
}
let swipeOrigin,ignoreTap=0;
studio.addEventListener('pointerdown',e=>{
  if(!e.target.closest('.photo-window')||!e.isPrimary||e.button!==0)return;
  swipeOrigin=[e.clientX,e.clientY];
  e.target.closest('.photo-window').setPointerCapture(e.pointerId);
});
studio.addEventListener('pointercancel',()=>swipeOrigin=null);
studio.addEventListener('pointerup',e=>{
  if(!swipeOrigin)return;
  const dx=e.clientX-swipeOrigin[0],dy=e.clientY-swipeOrigin[1];
  swipeOrigin=null;
  if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)){
    ignoreTap=performance.now()+300;
    stepOutfit(dx<0?1:-1);
  }
});
studio.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    const step=e.key==='ArrowLeft'?-1:1;
    if(e.target.closest('[data-swatch]')){
      const btn=studio.querySelectorAll('[data-swatch]')[modulo(fitting.index+step,products.length)];
      btn.click();btn.focus({preventScroll:true});return;
    }
    if(e.target.closest('[data-measure]')){
      const btn=studio.querySelector('[data-measure][aria-pressed=false]');
      btn.click();btn.focus({preventScroll:true});return;
    }
    stepOutfit(step);
    if(e.target.closest('[data-outfit]'))studio.querySelector('[data-outfit][aria-pressed=true]').focus({preventScroll:true});
  }
});
studio.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn){
    if(e.target===studio)studio.close();
    return;
  }
  const {do:op,swatch,outfit,measure,lookStep}=btn.dataset;
  const f=fitting;
  if(op==='leave')return studio.close();
  if(op==='add'){
    studio.close();
    addToCart({id:products[f.index].id,size:f.size});
    return;
  }
  if(op==='details'){
    studio.close();
    openProduct(products[f.index].id,false,false,f.size);
    return;
  }
  if(lookStep)return stepOutfit(+lookStep);
  if(op==='zoom'){
    if(performance.now()<ignoreTap)return;
    f.zoom=!f.zoom;
  }else f.zoom=false;
  if(op==='back'||op==='forward'||swatch!==undefined){
    const next=swatch!==undefined?+swatch:modulo(f.index+(op==='back'?-1:1),products.length);
    if(next!==f.index){
      if(products[next].season!==products[f.index].season||products[next].season==='winter')f.size=initialSize(products[next]);
      f.index=next;
    }
  }
  if(measure)f.size=measure;
  if(outfit!==undefined)f.style=+outfit;
  paintStudio();
});
studio.addEventListener('close',()=>{
  if(studio.open)return;
  if(location.hash==='#studio'){
    const url=new URL(location.href);
    url.hash='';url.searchParams.delete('scarf');url.searchParams.delete('size');
    try{history.replaceState(null,'',url)}catch{}
  }
  studio.replaceChildren();
  syncWalk();
});
document.addEventListener('click',e=>{
  const entry=e.target.closest('[data-atelier]');
  if(entry)openStudio(entry.dataset.atelier,currentSize);
});
if(location.hash==='#studio'){
  const params=new URLSearchParams(location.search),product=findProduct(params.get('scarf'))||currentHero();
  const choice=params.get('size');
  openStudio(product.id,sizes(product).includes(choice)?choice:initialSize(product));
}
let sceneLoading;
function startEngine(){
  if (!sceneLoading) sceneLoading = ['vendor/three.min.js','drape.js?v=rail6'].reduce((p,src)=>p.then(()=>new Promise((ok,fail)=>{
    const script=document.createElement('script');
    script.src=src;
    script.onload=ok;
    script.onerror=fail;
    document.head.append(script);
  })),Promise.resolve());
  return sceneLoading;
}

(() => {
  const rail=document.querySelector('#varal');
  const rod=rail.querySelector('.rail-rod');
  let inFrame=false, surface,failed=false;
  async function connect(){
    if(failed)return;
    if(!inFrame||rail.hidden||reduceMotion.matches){
      surface?.attach(null);
      return;
    }
    try {
      await startEngine();
      if(!inFrame||rail.hidden||reduceMotion.matches)return;
      surface??=buildRail();
      surface.attach(rod.querySelector('.is-front'));
    }catch(err){
      failed=true;
      console.warn('Using the static print on the rail',err);
    }
  }
  new IntersectionObserver(([entry])=>{inFrame=entry.isIntersecting;connect()}).observe(rail);
  new MutationObserver(connect).observe(rod,{attributes:true,attributeFilter:['class'],subtree:true});
  reduceMotion.addEventListener('change',connect);
  rail.addEventListener('pointermove',e=>surface?.wake(e.movementX*.1));
  for(const el of [studio,panel])el.addEventListener('close',()=>surface?.wake());
  document.addEventListener('visibilitychange',()=>surface?.wake());
})();

// Reuse the original vector sun and keep the wordmark still.
(() => {
  if(!window.gsap)return;
  const home=document.querySelector('.masthead .brand');
  const sun=document.createElement('span');
  sun.className='home-sun';
  home.append(sun);
  home.classList.add('sunrise');
  function rise(){
    if(reduceMotion.matches)return;
    gsap.fromTo(sun,{y:5,opacity:.35,scale:.86},{y:0,opacity:1,scale:1,duration:.74,ease:'power3.out',overwrite:true});
  }
  home.addEventListener('pointerenter',rise);
  home.addEventListener('focus',rise);
  rise();
})();
