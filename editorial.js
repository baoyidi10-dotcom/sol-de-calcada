const chapters = [
  ['#96d0c2',
    '在圣保罗的球场上，夕阳像一只橙色的球，落在乳白色的弧线上。沿着蓝色的场地边线，可以看到一层层广州窗格般的回纹。',
    'On a São Paulo court, the setting sun lands right on the chalk line. Follow the ivory curve into the blue and you’ll find the stepped geometry of a Guangzhou window.',
    'No fim da tarde, o sol cai bem na linha da quadra em São Paulo. A curva de giz atravessa o azul e encontra o desenho de uma janela de Guangzhou.'],
  ['#ebb19d',
    '福塔莱萨的早市里，摊主把鲜红的腰果堆成小山。我们在果枝间添了几朵广州的木棉花，最后用一道粉色波浪收边。',
    'At the morning market in Fortaleza, cashew apples spill over the edges of wooden crates. We tucked Guangzhou’s kapok flowers between their branches and finished the border with a pink ripple.',
    'Na feira de Fortaleza, os cajus vermelhos transbordam dos caixotes. Entre os galhos, surgem flores de sumaúma de Guangzhou. Uma onda cor-de-rosa arremata a borda.'],
  ['#efb1c4',
    '累西腓的街头，弗雷沃舞伞旋转出橙色与紫色的光影。看一看其中一把伞，伞骨之间藏着细细的竹叶。',
    'A frevo dancer turns a parasol above the crowd in Recife. The orange and violet panels spin together. Look inside one canopy for a few fine bamboo leaves.',
    'No meio do frevo, uma sombrinha gira sobre a multidão do Recife. Laranja e violeta se misturam. Em uma das sombrinhas, folhas de bambu acompanham as varetas.'],
  ['#ccd590',
    '海面上，两只白鸟掠过浪尖。我们沿着浪花画出绳结，在深绿色里留下一枝淡紫色的梅花。',
    'Two white birds skim the Brazilian coast. A rope frames the curling waves, and a branch of lilac plum blossom reaches into the jade from one corner.',
    'Duas aves brancas passam rente à água no litoral brasileiro. Uma corda contorna a espuma. No canto do lenço, um ramo de flor de ameixeira avança sobre o verde.'],
  ['#edc77c',
    '细雨落在圣保罗的人行道上，黑白石块的波浪渐渐清晰。琥珀色的一角藏着广州西关的窗格。',
    'A fine rain brings out the black and white stones underfoot in São Paulo. Above the waves, the lines of a Xiguan window appear in amber.',
    'Basta uma garoa para as pedras pretas e brancas da calçada ganharem brilho em São Paulo. Acima das ondas, a trama de uma janela de Xiguan aparece em âmbar.'],
  ['#db9b8b',
    '傍晚，圣保罗橱窗里的灯光被玻璃拉成长条。我们把铜色与淡紫色的倒影织入酒红色，让一枝竹子从流苏旁长出。',
    'At dusk, a São Paulo shop window stretches the streetlights into bars of copper and lilac. A slender bamboo stem grows up from the fringe.',
    'Ao anoitecer, a vitrine de São Paulo alonga os reflexos da rua em faixas de cobre e lilás. Perto da franja, desponta um ramo de bambu.'],
  ['#c5bed7',
    '清晨的雾把圣保罗的天际线晕染成灰色和墨蓝。银白色的花影从雾中浮现，沿着这条短围巾向上延伸。',
    'On a foggy morning, the São Paulo skyline softens into grey and ink blue. A silver flower emerges from the haze, just above the end of this shorter scarf.',
    'Na neblina da manhã, os prédios de São Paulo se dissolvem em cinza e azul-tinta. Uma flor prateada aparece perto da ponta do cachecol curto.'],
  ['#b7c6ab',
    '巴西山间，林影深浅交错。我们用人字纹留下这层绿意，再添上一朵淡紫色的牡丹，呼应围巾的细边。',
    'On a walk in the hills, the forest changes colour with every turn. We kept its deepest green for the herringbone and matched the fine edge to a single mauve peony.',
    'A cada curva da serra, a mata muda de tom. Guardamos o verde mais fechado para a trama espinha de peixe. O lilás da peônia volta no fio que contorna o cachecol.']
];
(() => {
  const chapter=document.querySelector('#stories');
  const photo=chapter.querySelector('.story-art img');
  const art=chapter.querySelector('.story-art'), reveal=art.querySelector('.story-print');
  const cloth=art.querySelector('.unfolded'), slider=art.querySelector('.story-slider');
  const card=chapter.querySelector('.journey-note');
  let index=1,revision=0,stampReady=false;
  // The illustration sheet is shared with the postcard desk. Fetch only
  // when a reader is approaching this chapter or opening the desk.
  const waiting=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    stampReady=true;
    card.querySelector('i').style.background=stampArt(index);
    waiting.disconnect();
  },{rootMargin:'600px 0px'});
  waiting.observe(chapter);
  function updateDetail(value,animate=false){
    slider.value=value;
    const state=Number(slider.value);
    const opened=state>=50;
    art.classList.toggle('showing-print',opened);
    art.classList.toggle('at-limit',state<3||state>97);
    art.classList.toggle('unfurl',animate&&!reduceMotion.matches);
    art.style.setProperty('--edge',(100-state)+'%');
    reveal.setAttribute('aria-pressed',String(opened));
    reveal.querySelector('span').textContent=t(opened?'streetView':'unveil');
    const description=[state+'% 印花',state+'% print',state+'% de estampa'][languages[lang].index];
    slider.setAttribute('aria-valuetext',description);
    slider.setAttribute('aria-label',t('compare')+' · '+products[index].name);
  }
  slider.oninput=()=>updateDetail(slider.value);
  slider.addEventListener('keydown',e=>{if(e.key==='Escape')updateDetail(12,true)});
  reveal.onclick=()=>updateDetail(slider.valueAsNumber>=50?12:100,true);
  function paintStory(direction=0) {
    const item=products[index], request=++revision;
    const [shade,...text]=chapters[index];
    const src=index===1?'assets/caju-market.webp':asset(item.id,'city');
    const ease=direction&&!reduceMotion.matches&&window.gsap;
    const previous=ease&&photo.complete&&photo.naturalWidth?photo.cloneNode(false):null;
    art.querySelectorAll('.outgoing').forEach(el=>el.remove());
    photo.src=src;
    photo.alt=item.name+' · '+placeName(item);
    if(direction)photo.loading='eager';
    chapter.style.backgroundColor=shade;
    chapter.dataset.scarf=item.id;
    chapter.querySelector('#story-title').textContent=item.name;
    chapter.querySelector('#story-place').textContent=placeName(item)+'   /   Guangzhou';
    chapter.querySelector('#story-body').textContent=text[languages[lang].index];
    chapter.querySelector('#story-count').textContent=ordinal(index)+' / 08';
    chapter.querySelector('.story-line').style.setProperty('--pos',index);
    card.dataset.card=item.id;
    if(stampReady)card.querySelector('i').style.background=stampArt(index);
    cloth.style.cssText=fabricStyle(item.id);
    updateDetail(12);
    if(!ease)return;
    if(previous){
      previous.className='outgoing';
      previous.alt='';
      photo.after(previous);
    }
    photo.decode().catch(()=>{}).then(()=>{
      if(request!==revision)return;
      if(previous)gsap.to(previous,{clipPath:direction>0?'inset(0 100% 0 0)':'inset(0 0 0 100%)',ease:'power3.inOut',duration:.68,onComplete:()=>previous.remove()});
      gsap.fromTo(photo,{scale:1.09,xPercent:direction*3},{scale:1,xPercent:0,duration:.85,ease:'power3.out',overwrite:'auto'});
    });
    gsap.fromTo('.story-copy > *',{y:14,opacity:0},{y:0,opacity:1,stagger:.05,duration:.38,ease:'power2.out',overwrite:'auto'});
  }
  const step=n=>{index=modulo(index+n,products.length);paintStory(n)};
  chapter.querySelectorAll('[data-story]').forEach(b=>b.onclick=()=>step(+b.dataset.story));
  chapter.querySelector('.story-try').onclick=()=>openStudio(products[index].id);
  chapter.onkeydown=e=>{
    if(e.target===slider||e.altKey||e.metaKey)return;
    if(/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  };
  // Keep the photograph swipe distinct from the two-sided comparison handle.
  let start;
  art.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||e.target.closest('button,input'))return;
    start=e;art.setPointerCapture(e.pointerId);
  };
  art.onpointercancel=()=>start=null;
  art.onpointerup=e=>{
    if(!start||e.pointerId!==start.pointerId)return;
    const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)step(dx>0?-1:1);
    start=null;
  };
  document.addEventListener('store:language',()=>paintStory());
  document.addEventListener('store:origin',e=>{
    index=products.indexOf(e.detail);
    paintStory(0);
    chapter.tabIndex=-1;
    chapter.focus({preventScroll:true});
    chapter.scrollIntoView({behavior:'instant'});
    try{history.pushState(null,'','#stories')}catch{}
  });
  paintStory();
})();
