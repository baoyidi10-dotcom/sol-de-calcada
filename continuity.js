// Carry the court line into the rest of the collection. No pinned sections here.
(() => {
  const $=s=>document.querySelector(s);
  const paths=[
    'M-20 46 C180 118 322 4 486 50 S792 94 1012 47 C1138 20 1097 109 1046 65 S1150 5 1220 27',
    'M-20 30 C80 10 226 82 152 92 C99 99 128 27 245 47 S494 104 680 54 S978 7 1220 62',
    'M-20 52 C182 115 357 5 568 44 S930 106 1220 31'
  ];
  const seams=[['#collection','wine'],['#presentes','wine'],['#embalagem','light']];
  for (const [i,[selector,shade]] of seams.entries()){
    const host=$(selector);
    const element=document.createElement('div');
    element.className='seam '+shade;
    element.setAttribute('aria-hidden','true');
    element.innerHTML=`<svg viewBox="0 0 1200 112" preserveAspectRatio="none" fill="none">
      <path class="selvedge" d="M0 0H1200V38 Q920 86 620 43T0 38Z"/>
      <path class="thread" stroke="currentColor" pathLength="1" d="${paths[i]}"/>
    </svg><span class="seam-sun"></span>`;
    host.prepend(element);
  }

  // Observing the actual media keeps the phone layout one product at a time.
  // Content remains visible if animations are disabled or the script is unavailable.
  const entrances=[
    ['#collection .section-head,.store-section .section-head,.story-page,.music-controls,.footer', 'title'],
    ['#catalog .product,.wear-views figure,.gift-kit,.package-button', 'item'],
    ['.rail-window,.story-art,.record,.store-strip,#gift-collection-art','art']
  ];
  const played=new WeakSet();
  const motion=new Map();
  const show=new IntersectionObserver(entries=>{
    for(const {target:node,isIntersecting} of entries){
      if(!isIntersecting)continue;
      show.unobserve(node);
      if(reduceMotion.matches || !node.isConnected || played.has(node))continue;
      played.add(node);
      const kind=node.dataset.reveal;
      const order=Array.prototype.indexOf.call(node.parentElement.children,node);
      const sameRow=node.previousElementSibling?.offsetTop===node.offsetTop;
      const delay=kind==='item'&&sameRow?(order%4)*65:0;
      const start=kind==='title'?{opacity:.38,translate:'0 21px'}:
        kind==='art'?{clipPath:'inset(0 0 12% 0)',opacity:.65,translate:'0 14px'}:
        node.matches('.package-button')?{rotate:(order-1.5)*6+'deg',translate:'0 44px',opacity:.22}:
        {opacity:.3,translate:'0 32px'};
      const end={opacity:1,translate:'0 0'};
      if(start.rotate)end.rotate='0deg';
      if(start.clipPath)end.clipPath='inset(0 0 0 0)';
      const a=node.animate([start,end],{duration:kind==='title'?680:850,easing:'cubic-bezier(.18,.76,.18,1)',delay,fill:'backwards'});
      motion.set(node,a);
      a.oncancel=a.onfinish=()=>motion.delete(node);
    }
  },{rootMargin:'0px 0px -3% 0px',threshold:0});
  function register(root){
    entrances.forEach(([selector,type])=>root.querySelectorAll(selector).forEach(node=>{
      node.dataset.reveal=type;
      show.observe(node);
    }));
  }
  register(document);
  const refresh=new MutationObserver(entries=>{
    for(const {target,removedNodes} of entries){
      for(const el of removedNodes)if(el.nodeType===1)show.unobserve(el);
      register(target);
    }
  });
  for(const el of [catalog,packageGrid,giftGrid,$('#wear-views')])refresh.observe(el,{childList:true});
  reduceMotion.addEventListener('change',()=>{for(const anim of motion.values())anim.cancel()});

  // A single, reversible scroll rhythm for line drawing, photography and the record.
  if(window.gsap && window.ScrollTrigger){
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
      document.querySelectorAll('main:not(.draw-signatures) .seam').forEach(seam=>{
        const play=gsap.timeline({scrollTrigger:{trigger:seam,start:'top 98%',end:'bottom 34%',scrub:.55}});
        play.fromTo(seam.querySelector('.thread'),{strokeDashoffset:1},{strokeDashoffset:0,ease:'none',duration:1})
            .from(seam.querySelector('.seam-sun'),{scale:.55,opacity:0,rotation:-30,duration:.44,ease:'power2.out'},.38);
      });
      gsap.fromTo('.story-art img:first-child',{objectPosition:'50% 14%'},{objectPosition:'50% 56%',ease:'none',
        scrollTrigger:{trigger:'#stories',start:'top bottom',end:'bottom top',scrub:.65}});
      gsap.fromTo('.album',{rotation:-21,yPercent:6},{rotation:0,yPercent:0,ease:'none',
        scrollTrigger:{trigger:'#som',start:'top bottom',end:'center 60%',scrub:.8}});
      gsap.fromTo('.footer-ribbon span',{x:'-5vw'},{x:'-24vw',ease:'none',
        scrollTrigger:{trigger:'#som',start:'top bottom',end:'max',scrub:.85}});
    });
    // Filter changes and expanding the mobile catalogue move all subsequent sections.
    let pending;
    const schedule=()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>ScrollTrigger.refresh())};
    const resize=new ResizeObserver(schedule);
    document.querySelectorAll('#collection,.store-section,.story').forEach(n=>resize.observe(n));
  }
})();

(() => {
  const player=document.querySelector('#som');
  const record=player.querySelector('.record');
  const label=player.querySelector('.record-label');
  let visible=false;
  function sync(){
    const running=!soundtrack.paused&&!soundtrack.ended;
    record.setAttribute('aria-label',t(running?'pauseMusic':'playMusic')+' · '+tracks[playingTrack].name);
    label.style.cssText=fabricStyle(products[playingTrack].id);
    player.classList.toggle('playing',running);
    player.classList.toggle('spinning',running&&visible&&!document.hidden);
  }
  record.hidden=false;
  record.onclick=()=>setTrack(playingTrack,true);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(player);
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('store:sound',sync);
  sync();
})();

// Keep the gift image and the printed pieces together while they move.
(() => {
  const frame=document.querySelector('#gift-collection-art');
  new MutationObserver(()=>{
    if(!reduceMotion.matches)frame.firstElementChild?.animate(
      [{opacity:.45,transform:'scale(1.035)'},{opacity:1,transform:'scale(1)'}],
      {duration:490,easing:'cubic-bezier(.22,.74,.17,1)'});
  }).observe(frame,{childList:true});
  const strip=document.querySelector('.store-strip');
  strip.addEventListener('click',e=>{
    const link=e.target.closest('a');
    if(!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
    const dest=document.querySelector(link.hash);
    if(!dest)return;
    e.preventDefault();
    dest.setAttribute('tabindex','-1');
    dest.focus({preventScroll:true});
    dest.scrollIntoView({behavior:reduceMotion.matches?'instant':'smooth'});
    try{history.pushState(null,'',link.hash)}catch{}
  });
})();

// One audio element serves the header, the disc and this transport.
(() => {
  const controls=document.createElement('div');
  controls.className='transport';
  controls.innerHTML=`<button class="sound-play"><span class="play-icon"></span></button>
    <span class="elapsed">0:00</span><input class="seek" type="range" min="0" value="0" step="1">
    <span class="length"></span>
    <button class="sound-mute"><svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="waves" d="M16 8Q20 12 16 16M19 5Q26 12 19 19"/><path class="muted" d="m16 10 5 5m-5 0 5-5"/></svg></button>
    <input class="level" type="range" min="0" max="1" value="1" step=".01">`;
  const q=s=>controls.querySelector(s);
  const play=q('.sound-play'),seek=q('.seek'),mute=q('.sound-mute'),volume=q('.level');
  const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  const fill=r=>r.style.setProperty('--filled',100*r.value/r.max+'%');
  const miniSeek=document.querySelector('.scrub');
  const needle=document.querySelector('.needle');
  function syncPosition(){
    const [m,s]=tracks[playingTrack].time.split(':').map(Number);
    const total=Number.isFinite(soundtrack.duration)?soundtrack.duration:m*60+s;
    seek.max=Math.ceil(total);
    seek.value=soundtrack.currentTime;
    seek.setAttribute('aria-valuetext',time(soundtrack.currentTime)+' / '+time(total));
    fill(seek);
    q('.elapsed').textContent=time(soundtrack.currentTime);
    q('.length').textContent=time(total);
    miniSeek.max=seek.max;
    miniSeek.value=seek.value;
    miniSeek.setAttribute('aria-valuetext',seek.getAttribute('aria-valuetext'));
    fill(miniSeek);
    needle.style.setProperty('--travel',Math.min(1,soundtrack.currentTime/(total||1))*27+'deg');
  }
  function refreshControls(){
    const paused=soundtrack.paused;
    const quiet=soundtrack.muted||soundtrack.volume===0;
    play.setAttribute('aria-label',t(paused?'playMusic':'pauseMusic'));
    mute.setAttribute('aria-label',quiet?local('打开声音','Unmute','Ativar som'):local('静音','Mute','Silenciar'));
    mute.setAttribute('aria-pressed',quiet);
    volume.setAttribute('aria-label',local('音量','Volume','Volume'));
    seek.setAttribute('aria-label',local('进度','Track position','Posição da faixa'));
    volume.value=quiet?0:soundtrack.volume;
    fill(volume);
    syncPosition();
  }
  play.onclick=()=>setTrack(playingTrack,true);
  mute.onclick=()=>{
    if(!soundtrack.volume){soundtrack.volume=.7;soundtrack.muted=false}
    else soundtrack.muted=!soundtrack.muted;
  };
  volume.oninput=()=>{soundtrack.muted=false;soundtrack.volume=+volume.value;fill(volume)};
  miniSeek.oninput=seek.oninput=event=>{
    const point=Number(event.currentTarget.value);
    soundtrack.currentTime=point;
    if(!soundtrack.readyState&&soundtrack.preload==='none')soundtrack.preload='metadata';
    q('.elapsed').textContent=time(point);
    for(const el of [seek,miniSeek]){el.value=point;fill(el)}
  };
  for(const ev of ['timeupdate','loadedmetadata','durationchange'])soundtrack.addEventListener(ev,syncPosition);
  soundtrack.addEventListener('volumechange',refreshControls);
  document.addEventListener('store:sound',refreshControls);
  refreshControls();
  soundtrack.after(controls);
  soundtrack.controls=false;
})();
