// Navigation and camera. Content and the purchasing flow remain in the storefront.
(()=>{
  const $=s=>document.querySelector(s);
  document.querySelectorAll('.store-strip a').forEach(node=>{
    const label=document.createElement('span');
    if(node.hasAttribute('data-t')){
      label.dataset.t=node.dataset.t;
      delete node.dataset.t;
      label.textContent=node.textContent;
      node.replaceChildren(label);
    }
    node.insertAdjacentHTML('beforeend',glyph('ne'));
  });
  const header=$('.masthead'), hero=$('#top'), menu=$('#chapter-menu'), trigger=$('.open-index');
  const art=$('.index-photo'), sceneName=$('.photo-label');
  const indexLinks=[...menu.querySelectorAll('[data-scene]')];
  const locations={
    looks:['quadra-city.webp','Sol de Quadra'],
    collection:['jade-print.webp','Costa de Jade'],
    fitting:['frevo-outfit-1.webp','Frevo no Pé'],
    gifts:['gift-collection.webp','Sol de Calçada'],
    letter:['letter-suitcase.webp','Me traz um lenço'],
    wear:['wear-guangzhou-quadra-1.jpg','Sol de Quadra'],
    sleeves:['sleeve-caju.webp','Caju de Feira'],
    origin:['caju-market.webp','Fortaleza'],
    radio:['serra-city.webp','Serra Verde']
  };
  let seq=0;
  function changePhoto(el){
    const name=el.dataset.scene;
    if(!name||art.dataset.scene===name||!art.offsetWidth)return;
    const [src,caption]=locations[name];
    const id=++seq;
    art.dataset.scene=name;
    const img=new Image();
    img.src='assets/'+src;
    img.decode().then(()=>{
      if(seq!==id)return;
      const old=art.querySelector('img');
      img.alt='';
      old.replaceWith(img);
      sceneName.textContent=caption;
      if(!reduceMotion.matches)img.animate([{transform:'scale(1.055)'},{transform:'none'}],{duration:570,easing:'cubic-bezier(.22,.73,.24,1)'});
    }).catch(()=>{});
  }
  function content(){
    $('#locale-label').textContent=lang==='zh'?'简中':lang==='pt'?'PT':'EN';
    for(const el of document.querySelectorAll('[data-lang]'))el.setAttribute('aria-pressed',String(el.dataset.lang===lang));
    const meta=$('meta[name=description]');
    meta.content=t('collectionTitle')+' · Sol de Calçada. '+t('collectionBody');
    document.title='Sol de Calçada — '+t('shortTitle');
    document.querySelectorAll('.sample-fabric').forEach(s=>s.style.cssText=fabricStyle(s.dataset.print));
  }
  indexLinks.forEach(el=>{
    if(el.closest('.chapter-links'))el.insertAdjacentHTML('beforeend',glyph('ne'));
    for(const type of ['pointerenter','focus'])el.addEventListener(type,()=>changePhoto(el));
  });
  function jumpToAnchor(hash){
    if(hash==='#top'){
      topLink.click();
      topLink.focus({preventScroll:true});
      return;
    }
    if(hash==='#looks')return enterLooks();
    const dest=document.getElementById(hash.slice(1));
    if(!dest)return;
    dest.tabIndex=-1;
    dest.focus({preventScroll:true});
    dest.scrollIntoView({behavior:'instant',block:'start'});
    if(location.hash!==hash){
      try{history.pushState(null,'',hash)}catch{}
    }
  }
  document.querySelector('.footer').addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const button=e.target.closest('[data-lang]');
    if(button){changeLanguage(button.dataset.lang);return}
    const link=e.target.closest('a[href^="#"]');
    if(!link)return;
    e.preventDefault();
    jumpToAnchor(link.hash);
  });
  trigger.onclick=()=>{
    menu.showModal();
    trigger.setAttribute('aria-expanded','true');
    syncWalk();
    changePhoto(menu.querySelector('[data-scene=letter]'));
    if(!reduceMotion.matches){
      menu.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:460,easing:'cubic-bezier(.24,.72,.18,1)'});
      [...menu.querySelector('.chapter-links').children].forEach((link,i)=>{
        link.animate([{translate:'0 24%',opacity:0},{translate:'0 0',opacity:1}],{duration:420,delay:110+i*45,fill:'backwards',easing:'cubic-bezier(.22,.72,.18,1)'});
      });
    }
  };
  menu.addEventListener('click',e=>{
    const nav=e.target.closest('button,a');
    if(!nav||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    if(nav.dataset.lang){changeLanguage(nav.dataset.lang);return}
    if(nav.tagName==='A'){
      e.preventDefault();
      menu.close();
      jumpToAnchor(nav.hash);
      return;
    }
    menu.close();
    if(nav.hasAttribute('data-open-studio'))openStudio(products[selected].id);
  });
  menu.addEventListener('close',()=>{
    trigger.setAttribute('aria-expanded','false');
    syncWalk();
  });
  document.addEventListener('store:language',content);
  content();

  // Stay out of the shot on the way down and bring the tools back on deliberate upward travel.
  let cursor=scrollY, waiting=false;
  function scrollNav(){
    waiting=false;
    const y=Math.max(0,window.scrollY);
    if(y<40){header.classList.remove('bar-paper','away');cursor=y;return}
    if(menu.open||document.querySelector('dialog[open]'))return;
    if(Math.abs(y-cursor)>9){
      const down=y>cursor;
      const jumped=Math.abs(y-cursor)>Math.min(innerHeight*.7,380);
      header.classList.toggle('away',(down||jumped)&&y>86);
      if(!down||y>190)header.classList.toggle('bar-paper',y>130);
      cursor=y;
    }
  }
  window.addEventListener('scroll',()=>{if(!waiting){waiting=true;requestAnimationFrame(scrollNav)}},{passive:true});
  header.addEventListener('focusin',()=>{
    if(header.querySelector(':focus-visible')){
      header.classList.remove('away');
      header.classList.toggle('bar-paper',scrollY>100);
    }
  });
  const topLink=$('.masthead .brand');
  topLink.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();
    scrollTo({top:0,behavior:reduceMotion.matches||scrollY>innerHeight*1.8?'instant':'smooth'});
    if(location.hash)history.replaceState(null,'',location.pathname+location.search);
  });
  scrollNav();

  // On a cold, linked visit WebKit can position the fragment before
  // the variable-height sections have finished using the local fonts.
  // Respect restored scroll positions and any gesture during start-up.
  const fragment=location.hash;
  const target=fragment ? document.getElementById(fragment.slice(1)) : null;
  if(target?.closest('main')&&performance.getEntriesByType('navigation')[0]?.type==='navigate'){
    const stop=new AbortController();
    for(const type of ['pointerdown','touchstart','wheel','keydown'])
      window.addEventListener(type,()=>stop.abort(),{passive:true,signal:stop.signal});
    let queued=false;
    const adjust=()=>{
      if(queued||stop.signal.aborted)return;
      queued=true;
      requestAnimationFrame(()=>{
        queued=false;
        if(stop.signal.aborted||location.hash!==fragment)return;
        const margin=parseFloat(getComputedStyle(target).scrollMarginTop)||0;
        if(Math.abs(target.getBoundingClientRect().top-margin)>2)
          target.scrollIntoView({block:'start',behavior:'instant'});
      });
    };
    const shifts=new ResizeObserver(adjust);
    // Only watch layout during the first paint and the initial asset decode.
    const finish=()=>{
      adjust();
      setTimeout(()=>stop.abort(),2400);
    };
    stop.signal.addEventListener('abort',()=>shifts.disconnect(),{once:true});
    shifts.observe(document.querySelector('main'));
    document.fonts.ready.then(adjust);
    if(document.readyState==='complete')finish();
    else window.addEventListener('load',finish,{once:true,signal:stop.signal});
  }
  function preloadNext(button){
    if(button?.dataset.heroLook)preloadPlate(button.dataset.heroLook);
    if(button?.dataset.heroSeason)preloadPlate(heroPicks[button.dataset.heroSeason]);
    if(button?.dataset.cover)preloadPlate(products[modulo(products.indexOf(currentHero())+Number(button.dataset.cover),products.length)].id);
  }
  hero.addEventListener('pointerover',e=>preloadNext(e.target.closest('button')));
  hero.addEventListener('focusin',e=>preloadNext(e.target.closest('button')));
  let swipe;
  hero.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||e.target.closest('a,button')||hero.classList.contains('departing'))return;
    swipe={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  hero.addEventListener('pointercancel',()=>swipe=null);
  hero.addEventListener('dragstart',e=>e.preventDefault());
  hero.addEventListener('pointerup',e=>{
    if(!swipe||e.pointerId!==swipe.id)return;
    const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
    swipe=null;
    if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.55)hero.querySelector('[data-cover="'+(dx>0?-1:1)+'"]').click();
  });
  hero.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    const fromSwatch=Boolean(e.target.closest('[data-hero-look]'));
    hero.querySelector('[data-cover="'+(e.key==='ArrowLeft'?-1:1)+'"]').click();
    if(fromSwatch)$('#hero-scarves [aria-pressed=true]').focus({preventScroll:true});
  });
  document.addEventListener('store:featured',e=>{
    const item=e.detail;
    wearSeason=packageSeason=kitSeason=item.season;
    wearPicks[wearSeason]=item.id;
    renderWear();renderPackages();renderKits();
    if(activeFilter!=='all'&&activeFilter!==item.season){
      activeFilter=item.season;renderCatalog();
    }
  });
  if(!reduceMotion.matches&&!scrollY){
    const cover=$('.cover-shot');
    cover.animate([{transform:'scale(1.04)'},{transform:'none'}],{duration:2800,easing:'cubic-bezier(.2,.56,.25,1)'});
    const intro=hero.querySelectorAll('#hero-title .line,.post-office,.hero-desc,.hero-actions,.cover-baseline');
    intro.forEach((node,i)=>{
      // Buttons stay under the finger, even when tapped during the entrance.
      const from=node.matches('.hero-actions,.cover-baseline,.post-office')?{opacity:.1}:{opacity:.06,translate:'0 14px'};
      node.animate([from,{opacity:1,translate:'0 0'}],
        {duration:690,delay:i*47,fill:'backwards',easing:'cubic-bezier(.2,.75,.17,1)'});
    });
  }
})();
