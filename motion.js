  // x, y, width and height of fabric in each Guangzhou board, in percent.
  const printBounds = {
    quadra:[8,6,85,87], caju:[5.5,4,90,91], frevo:[5,23,92,51.5], jade:[8,4,90,89.5],
    garoa:[2.5,39,95,41], vitrine:[25,2,59,95], neblina:[32,2.5,16.3,95], serra:[27,2,39,96]
  };
(() => {
  const passage = document.querySelector('.passage');
  const hero = document.querySelector('#top');
  const photo = hero.querySelector('.hero-image');
  const copyLayer = hero.querySelector('.hero-copy');
  const bridge = hero.querySelector('.interlude');
  const portrait = hero.querySelector('.transfer');
  const postage = hero.querySelector('.postage');
  const sample = postage.querySelector('.postal-print');
  const imprint = postage.querySelector('.postage-credit');
  const signature = hero.querySelector('.court-trace');
  const sun = hero.querySelector('.passage-sun');
  const brand = bridge.querySelector('.brand-line');
  const city = bridge.querySelector('.city-line');
  const bead = document.createElementNS('http://www.w3.org/2000/svg','circle');
  bead.setAttribute('r','5');
  bead.setAttribute('fill','var(--gold)');
  bead.setAttribute('stroke','none');
  signature.append(bead);
  const flight = window.gsap && window.MotionPathPlugin && gsap.to(bead,{paused:true,duration:1,ease:'none',motionPath:{path:signature.querySelector('path'),resolution:100}});
  const space = matchMedia('(min-height: 550px)');
  const clamp = n => Math.min(1, Math.max(0, n));
  const ramp = (a,b,n) => {
    const x = clamp((n - a) / (b - a));
    return x * x * (3 - 2 * x);
  };
  const cycleText = value => (value + '  ·  ').repeat(5).slice(0,-5);
  brand.textContent = cycleText('Sol de Calçada');
  function updateLook() {
    const item = products[selected];
    const img = portrait.querySelector('img');
    if (img.getAttribute('src') !== asset(item.id,'city')) img.src = asset(item.id,'city');
    city.textContent = cycleText(placeName(item) + ' — Guangzhou');
    sample.style.cssText=fabricStyle(item.id);
    imprint.firstElementChild.textContent=item.name;
    imprint.lastElementChild.textContent=ordinal(selected);
  }
  updateLook();
  document.addEventListener('store:look', updateLook);

  // Read the layout once per resize. A normal scroll always reaches the gallery,
  // including when motion is disabled or the browser restores a deep link.
  let frame, metrics, last, enabled;
  // Give the typographic interlude its own distance. The native scroll position,
  // the Looks anchor, and the track arriving from below all share the same end.
  const travelLength = () => Math.round(hero.offsetHeight * 1.83);
  function syncFilmPause(pause) {
    if (pastFilm === pause) return;
    pastFilm = pause;
    syncWalk();
  }
  function layout() {
    enabled = !reduceMotion.matches && space.matches;
    passage.classList.toggle('moving', enabled);
    last = -1;
    if (!enabled) {
      for (const el of [photo,copyLayer,gallery]) el.removeAttribute('style');
      progress.style.removeProperty('opacity');
      hero.classList.remove('departing','departed');
      syncFilmPause(false);
      return;
    }
    const height = hero.offsetHeight;
    const travel = travelLength();
    passage.style.setProperty('--film-height',height+'px');
    passage.style.setProperty('--extra-travel',(travel-height)+'px');
    const w = track.offsetWidth, h = track.offsetHeight;
    const y = stage.offsetTop + (stage.offsetHeight-h)/2;
    metrics = {height, travel, w, h, y, edge:(hero.offsetWidth-w)/2};
    portrait.style.width = w+'px';
    portrait.style.height = h+'px';
    portrait.style.top = '0px';
    paint();
  }
  function paint() {
    frame = 0;
    if (!enabled) return;
    const {height,travel,h,y,edge} = metrics;
    const p = clamp(-passage.getBoundingClientRect().top/travel);
    if (p === last) return;
    last = p;
    hero.classList.toggle('departing',p>.18);
    hero.classList.toggle('departed',p===1);
    syncFilmPause(p>.61);
    // Slide the side portraits into view at the same height as the incoming frame.
    gallery.classList.toggle('arriving',p>.88);
    gallery.style.opacity = ramp(.71,.94,p);
    const advance = travel*(1-p);
    gallery.style.setProperty('--advance', p>0 && p<1 ? -advance+'px' : '0px');
    // An anchor jump or fast fling can skip the end of the interlude.
    // A child with explicit visibility can still paint over a hidden parent.
    bridge.style.visibility = p>0 && p<.815 ? 'visible' : 'hidden';
    postage.style.visibility=p>.24&&p<.61?'inherit':'hidden';
    if (p===1) {photo.style.opacity=0;return;}

    const fade = ramp(0,.22,p);
    const shrink = ramp(.025,.32,p);
    const swap = ramp(.484,.612,p);
    const release = ramp(.645,.815,p);
    const top = (height-h)/2;
    const offset = top + (y - top) * ramp(.55,.73,p);
    copyLayer.style.opacity = 1-fade;
    progress.style.opacity = fade ? 0 : '';
    copyLayer.style.transform = 'translateY('+(-34*fade)+'px)';
    photo.style.setProperty('--drift',shrink);
    const fold=ramp(.284,.362,p);
    photo.style.clipPath = p===0 ? 'none' : 'inset('+(top*shrink+.5*h*fold)+'px '+(edge*shrink+.5*metrics.w*fold)+'px)';
    // The same cloth bridges the two locations. Let the cover uncover
    // the perforated print, hold for a beat, then bring in the portrait.
    photo.style.opacity = p<.363 ? 1 : 0;
    const send = ramp(.244,.387,p);
    const cut = ramp(.245,.341,p);
    const receive = ramp(.47,.60,p);
    postage.style.clipPath=cut===1?'none':'inset('+(100-cut*100)+'% 0 0 0)';
    postage.style.transform='translateY('+((1-send)*17-receive*5)+'%) rotate('+(-13+send*6+receive*9)+'deg) scale('+(.76+.24*send-.17*receive)+')';
    bridge.style.opacity = 1-release;
    brand.style.transform = 'translate3d('+((.54-p)*47)+'vw,0,0)';
    city.style.transform = 'translate3d('+((p-.62)*36)+'vw,0,0)';
    portrait.style.opacity = 1-ramp(.91,.99,p);
    portrait.style.clipPath=swap===1?'none':'inset('+(100-swap*100)+'% 0 0 0)';
    portrait.style.transform = 'translateY('+offset+'px) scale('+(1+.07*(1-swap))+')';
    const line = ramp(.14,.71,p);
    signature.style.strokeDashoffset = 1-line;
    if (flight) flight.progress(line);
    signature.style.opacity = ramp(.1,.2,p)*(1-ramp(.66,.86,p));
    sun.style.opacity = ramp(.32,.54,p)*(1-ramp(.67,.89,p));
    sun.style.transform = 'rotate('+((p-.55)*65)+'deg) scale('+(.5+.5*ramp(.26,.57,p))+')';
  }
  if (window.ScrollTrigger) ScrollTrigger.create({trigger:passage,start:'top top',
    end:()=>'+='+travelLength(),invalidateOnRefresh:true,onUpdate:paint,onRefresh:layout});
  else addEventListener('scroll',()=>{if (enabled && !frame) frame=requestAnimationFrame(paint)}, {passive:true});
  addEventListener('resize',layout);
  reduceMotion.addEventListener('change',layout);
  document.addEventListener('store:language',layout);
  new ResizeObserver(layout).observe(gallery);
  new ResizeObserver(layout).observe(hero);
  gallery.addEventListener('focusin',e=>{
    if (enabled && last<.88 && e.target!==stage) gallery.scrollIntoView({behavior:'instant'});
  });
  hero.addEventListener('focusin',()=>{
    if (enabled && last>.18 && !stopJourney) passage.scrollIntoView({block:'start',behavior:'instant'});
  });
  layout();
})();

(() => {
  const rail = document.querySelector('#varal');
  const rod = rail.querySelector('.rail-rod');
  const viewport = rail.querySelector('.rail-window');
  const modes = document.querySelector('#view-switch');
  const small = matchMedia('(max-width: 760px)');
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const fitting = document.querySelector('#rail-fit');
  const names = rail.querySelector('.rail-names');
  let active, items, fromRail = false;
  const initialView = new URLSearchParams(location.search).get('view');
  let choice = ['rail','grid'].includes(initialView) ? initialView : undefined;

  function setMode(mode) {
    const on = mode === 'rail';
    catalog.hidden = on;
    rail.hidden = !on;
    for (const btn of modes.children) btn.setAttribute('aria-pressed',btn.dataset.mode===mode);
    if (on) centerItem(false);
  }
  function centerItem(smooth) {
    const el = rod.children[active];
    swiping=false;
    if (!el || rail.hidden || viewport.scrollWidth <= viewport.clientWidth) return;
    viewport.scrollTo({left:el.offsetLeft + el.offsetWidth/2 - viewport.clientWidth/2,
      behavior:smooth && !reduceMotion.matches ? 'smooth' : 'instant'});
  }
  function makeRail() {
    const filterChanged = rod.dataset.season && rod.dataset.season !== activeFilter;
    const held = items?.[active]?.id;
    items = products.filter(p=>activeFilter==='all' || p.season===activeFilter);
    rod.dataset.season = activeFilter;
    rod.innerHTML = items.map((item,index)=>{
      const [x,y,w,h] = printBounds[item.id];
      const background = 'url("'+ asset(item.id,'print') +'") '+100*x/(100-w)+'% '+100*y/(100-h)+'% / '+10000/w+'% '+10000/h+'% no-repeat';
      const long = item.season==='winter' && item.id!=='garoa';
      const [length,width]=flatSize(item,initialSize(item));
      const hangerScale=long?'--fall:'+length/185+';--laid:'+width/35+';':'';
      const angle = [-3.4,2,-1.7,3,-3,2,-3,1.6][index];
      return `<button type="button" class="hanger${long?' long':''}" data-id="${item.id}" data-index="${index}"
           aria-label="${t('heroDetail')} · ${item.name}" aria-haspopup="dialog" style="${hangerScale}--angle:${angle}deg">
          <span class="bundle" aria-hidden="true"><i class="peg"></i>
            <span class="drape"><span class="cloth" style='background:${background}'></span></span>
          <i class="peg"></i></span>
        </button>`;
    }).join('');
    active = undefined;
    select(Math.max(0,items.findIndex(p=>p.id===held)),false);
    setMode(choice || (small.matches?'grid':'rail'));
    if (filterChanged && !rail.hidden && !reduceMotion.matches) {
      [...rod.children].forEach((hanger, i)=>{
        hanger.querySelector('.drape').animate([
          {transform:'rotate('+(i%2?6:-6)+'deg)',opacity:.35},
          {transform:'rotate('+(i%2?-2:2)+'deg)',opacity:1,offset:.62},
          {transform:'rotate(0deg)'}
        ],{duration:400,delay:i*23,easing:'ease-out',fill:'backwards'});
      });
    }
  }
  function select(index, swing=true) {
    const next = modulo(index,items.length);
    if (next===active) return;
    const direction = next > active ? 1 : -1;
    active = next;
    const item = items[active];
    [...rod.children].forEach((el,i)=>{
      el.classList.toggle('is-front',i===active);
      el.setAttribute('aria-current',String(i===active));
      const distance = i - active;
      const spread = Math.abs(distance)===1 ? (el.classList.contains('long')?16:9) : 0;
      el.style.setProperty('--lean',Math.sign(distance)*spread+'%');
    });
    names.querySelector('h3').textContent = item.name;
    names.querySelector('p').textContent = placeName(item)+' · '+sizeText(item,initialSize(item));
    rail.querySelector('output').textContent = ordinal(active)+' / '+ordinal(items.length-1);
    fitting.setAttribute('aria-label',t('try')+' · '+item.name);
    if (swing && !reduceMotion.matches) {
      const cloth = rod.children[active].querySelector('.drape');
      cloth.animate([0,-5,2.8,-1,0].map(n=>({transform:'rotate('+(n*direction)+'deg)'})),
        {duration:680,easing:'ease-out'});
      names.animate([{opacity:.35,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:180});
    }
  }
  modes.addEventListener('click',e=>{
    const btn = e.target.closest('[data-mode]');
    if (btn) setMode(choice=btn.dataset.mode);
  });
  rod.addEventListener('pointerover',e=>{
    const el = e.target.closest('.hanger');
    if (el && fine.matches && e.pointerType!=='touch' && !panel.open) select(+el.dataset.index);
  });
  rod.addEventListener('focusin',e=>{
    if (e.target.matches('.hanger')) {
      select(+e.target.dataset.index);
      if (e.target.matches(':focus-visible')) centerItem(false);
    }
  });
  rail.addEventListener('keydown',e=>{
    if (!e.target.matches('.hanger') || !['ArrowRight','ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    select(active+(e.key==='ArrowRight'?1:-1));
    rod.children[active].focus({preventScroll:true});
    centerItem(true);
  });
  // Native horizontal swipes update the selection once the rail settles.
  let swiping = false, settle;
  viewport.addEventListener('pointerdown',()=>{swiping=true});
  viewport.addEventListener('wheel',e=>{if (e.deltaX) swiping=true},{passive:true});
  viewport.addEventListener('scroll',()=>{
    if (!swiping) return;
    clearTimeout(settle);
    settle = setTimeout(()=>{
      if (!swiping || panel.open || rail.hidden) return;
      swiping = false;
      const middle = viewport.scrollLeft + viewport.clientWidth/2;
      const distance = el => Math.abs(el.offsetLeft + el.offsetWidth/2 - middle);
      const nearest = [...rod.children].reduce((a,b)=>distance(a)<distance(b)?a:b);
      select(+nearest.dataset.index);
    },130);
  },{passive:true});
  document.addEventListener('store:product',()=>{
    panel.classList.toggle('rail-product',fromRail);
    if (!fromRail) return;
    const i = items.indexOf(currentProduct);
    if (i===-1) return;
    if (active!==i) {
      select(i,false);
      centerItem(false);
      if (focusReturn!==fitting) focusReturn = rod.children[i];
    }
    if (productView!=='flat') return;
    // Keep the hanging fabric in the fitting room, with the original logo on a swing tag.
    const image = panel.querySelector('.detail-photo');
    const scene = document.createElement('div');
    scene.className = 'detail-photo showcase';
    scene.setAttribute('role','img');
    scene.setAttribute('aria-label',currentProduct.name+' · '+t('flat'));
    const button = rod.children[i];
    const stand = document.createElement('div');
    stand.className = 'show-piece' + (button.classList.contains('long')?' long':'');
    stand.dataset.id = currentProduct.id;
    stand.append(button.querySelector('.bundle').cloneNode(true));
    stand.querySelector('canvas')?.remove();
    stand.insertAdjacentHTML('beforeend','<span class="swing-tag"><img src="assets/sol-logo.svg" alt=""></span>');
    scene.append(stand);
    image.replaceWith(scene);
  });
  function bringForward(worn) {
    const origin = rod.children[active].querySelector('.cloth').getBoundingClientRect();
    fromRail = true;
    openProduct(items[active].id,worn);
    if (reduceMotion.matches) return;
    const image = panel.querySelector('.show-piece .drape') || panel.querySelector('.detail-photo');
    const dest = image.getBoundingClientRect();
    image.style.transformOrigin = "center";
    const x = origin.left - dest.left + (origin.width-dest.width)/2;
    const y = origin.top - dest.top + (origin.height-dest.height)/2;
    const scale = Math.max(.33,Math.min(.8,origin.width/dest.width));
    image.animate([{transform:`translate(${x}px,${y}px) rotate(-4deg) scale(${scale})`},{transform:'none'}],
      {duration:440,easing:'cubic-bezier(.18,.82,.22,1)'});
  }
  rail.addEventListener('click',e=>{
    const btn = e.target.closest('button');
    if (!btn) return;
    swiping=false;
    if (btn.dataset.step) {
      select(active+Number(btn.dataset.step));
      centerItem(true);
    } else if (btn.dataset.action==='rail-print') bringForward(false);
    else if (btn===fitting) openStudio(items[active].id);
    else if (btn.matches('.hanger')) {
      select(+btn.dataset.index);
      bringForward(false);
    }
  });
  panel.addEventListener('close',()=>{
    fromRail=false;
    panel.classList.remove('rail-product');
  });
  panel.addEventListener('click',e=>{
    const btn = e.target.closest('[data-cycle]');
    if (!btn || view!=='product') return;
    const change = Number(btn.dataset.cycle);
    const list = fromRail ? items : products;
    const i = modulo(list.indexOf(currentProduct)+change,list.length);
    openProduct(list[i].id,productView!=='flat',true);
    panel.querySelector(`[data-cycle="${change}"]`).focus({preventScroll:true});
    if (!reduceMotion.matches) (panel.querySelector('.show-piece') || panel.querySelector('.detail-photo')).animate([
      {transform:'translateX('+change*22+'px)',opacity:.4},{transform:'none',opacity:1}
    ],{duration:260,easing:'ease-out'});
  });
  small.addEventListener('change',()=>{choice=undefined;setMode(small.matches?'grid':'rail')});
  document.addEventListener('store:catalog',makeRail);
  document.addEventListener('store:look',()=>{
    const i=items.indexOf(products[selected]);
    if(i!==-1){select(i,false);centerItem(false)}
  });
  makeRail();
  modes.hidden = false;
})();
