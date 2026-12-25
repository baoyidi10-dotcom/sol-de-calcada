const wearSection = document.querySelector('#jeitos');
const packageGrid = document.querySelector('#package-grid');
const giftGrid = document.querySelector('#gift-kits');
const soundtrack = document.querySelector('#soundtrack');
const playlist = document.querySelector('#playlist');
const musicStatus = document.querySelector('#music-status');
const musicToggle = document.querySelector('#music-toggle');
const miniPlayer = document.querySelector('#mini-player');
const miniTracks = document.querySelector('#mini-tracks');
const miniPlay = document.querySelector('#mini-play');

const tracks = [
  {src:'assets/som-0.mp3', name:'Bossa Antigua', time:'4:43', file:'Bossa_Antigua_%28ISRC_USUAN1700069%29.mp3'},
  {src:'assets/som-1.mp3', name:'Casa Bossa Nova', time:'4:02', file:'Casa_Bossa_Nova_%28ISRC_USUAN1600012%29.mp3'},
  {src:'assets/som-2.mp3', name:'Samba Isobel', time:'4:10', file:'Samba_Isobel_%28ISRC_USUAN1700071%29.mp3'},
  {src:'assets/som-3.mp3', name:'Modern Jazz Samba', time:'4:09', file:'Modern_Jazz_Samba_%28ISRC_USUAN1100153%29.mp3'}
];
// Keep each recording attached to its title, independent of playlist position.
const opener = tracks.findIndex(track => track.name === playlist.dataset.firstTrack);
if (opener > 0) tracks.unshift(...tracks.splice(opener, 1));
// These paper colours and the window ratios are taken from the original Verão na Rua cases.
const sleeves={
  quadra:['#88ccc1','#ffc34c'],caju:['#ffd57a','#f0964d'],frevo:['#fea89a','#925199'],jade:['#cbd78f','#2d7664'],
  garoa:['#e9b857','#905133'],vitrine:['#dea2aa','#8f334c'],neblina:['#bfb3cb','#55425f'],serra:['#b8cbaa','#385b48']
};
// Source crops isolate the revised textile from the flat Guangzhou boards.
const fabricCrops = {
  quadra:[760,764,54,55,646,646],
  caju:[760,764,39,31,682,696],
  frevo:[471,900,27,264,421,421],
  jade:[760,764,53,37,667,684],
  garoa:[760,596,328,244,157,157],
  vitrine:[281,900,71,625,164,170],
  neblina:[471,900,148,430,79,101],
  serra:[350,900,94,645,139,139]
};

// The carton, lid, tissue and lighting remain the original photographs.
const giftBoxes = {
  summer:{photo:'box-summer',width:1240,height:620,logo:true,pieces:[
    {id:'quadra',bounds:[650,229,245,234],edge:'9% 3%, 17% 0, 95% 1%, 99% 5%, 99% 96%, 95% 99%, 2% 98%, 0 95%'},
    {id:'caju',bounds:[899,231,255,232],edge:'4% 2%, 94% 0, 97% 4%, 100% 95%, 98% 99%, 1% 98%, 0 94%'}
  ]},
  winter:{photo:'box-winter',width:1240,height:620,logo:true,pieces:[
    {id:'serra',bounds:[694,230,231,265],edge:'20% 2%, 25% 0, 99% 4%, 86% 96%, 81% 99%, 2% 96%, 0 92%'},
    {id:'neblina',bounds:[895,235,254,277],edge:'13% 2%, 22% 0, 98% 5%, 100% 9%, 99% 99%, 4% 97%, 0 92%'}
  ]},
  winterTrio:{photo:'box-winter',width:1240,height:620,logo:true,pieces:[
    {id:'garoa',bounds:[694,230,188,263],edge:'25% 2%, 29% 0, 97% 3%, 100% 6%, 84% 99%, 4% 96%, 0 93%'},
    {id:'vitrine',bounds:[853,236,170,268],edge:'16% 0, 96% 3%, 100% 5%, 88% 99%, 0 96%'},
    {id:'neblina',bounds:[998,240,151,272],edge:'15% 1%, 22% 0, 98% 4%, 100% 9%, 99% 99%, 0 96%'}
  ]},
  trio:{photo:'gift-collection',width:960,height:640,logo:false,pieces:[
    {id:'quadra',bounds:[432,252,181,229],edge:'18% 0, 27% 0, 97% 8%, 100% 14%, 88% 96%, 82% 99%, 2% 94%, 0 92%'},
    {id:'caju',bounds:[590,273,153,226],edge:'16% 0, 33% 1%, 94% 4%, 99% 8%, 93% 96%, 89% 99%, 2% 96%, 0 93%'},
    {id:'frevo',bounds:[741,285,151,249],edge:'8% 2%, 15% 0, 97% 7%, 100% 10%, 98% 95%, 95% 99%, 4% 94%, 0 90%'}
  ]}
};
function percent(value, total) {
  return (100 * value / total).toFixed(3) + '%';
}
function fabricStyle(id) {
  const [width,height,x,y,cropWidth,cropHeight] = fabricCrops[id];
  return `--fabric:url(${asset(id,'print')});--fabric-size:${percent(width,cropWidth)} ${percent(height,cropHeight)};--fabric-position:${percent(x,width-cropWidth)} ${percent(y,height-cropHeight)}`;
}
function giftBoxVisual(key, extraClass = '', choices = []) {
  const box = giftBoxes[key];
  const pieces = box.pieces.map(({id,bounds:[x,y,width,height],edge}, index) =>
    `<span class="box-textile" style="${fabricStyle(choices[index]?.id ?? id)};--x:${percent(x,box.width)};--y:${percent(y,box.height)};--w:${percent(width,box.width)};--h:${percent(height,box.height)};--edge:polygon(${edge})" aria-hidden="true"></span>`).join('');
  return `<span class="gift-box-photo ${extraClass}" data-box-season="${key}" aria-hidden="true">
    <img src="assets/${box.photo}.webp" alt="" loading="lazy" width="${box.width}" height="${box.height}">
    ${pieces}${box.logo ? '<img class="gift-lid-logo" src="assets/sol-logo.svg" alt="" width="100" height="51">' : ''}
  </span>`;
}
function giftBoxKey(kit) {
  if (kit.id === 'trio') return 'trio';
  if (kit.id === 'trio-inverno') return 'winterTrio';
  return kit.season;
}
const wearPicks = {summer:'quadra', winter:'garoa'};
let wearSeason = 'summer';
let kitSeason = 'summer';
let packageSeason = 'summer';
let playingTrack = 0;
let activeKit;
let kitPicks = [];

function pressSeason(selector, key, season) {
  document.querySelectorAll(selector).forEach(button =>
    button.setAttribute('aria-pressed', String(button.dataset[key] === season)));
}
function renderWear() {
  const product = findProduct(wearPicks[wearSeason]);
  pressSeason('[data-wear-season]', 'wearSeason', wearSeason);
  document.getElementById('wear-current').textContent=product.name;
  document.querySelector('#wear-options').innerHTML = products
    .filter(item => item.season === wearSeason)
    .map(item => `<button type="button" title="${item.name}" aria-label="${item.name}" data-wear="${item.id}" aria-pressed="${item.id === product.id}">
      <i aria-hidden="true" style="${fabricStyle(item.id)}"></i>
    </button>`).join('');
  document.querySelector('#wear-title+p').textContent=wearSeason==='winter'?
    ['围巾系起来或自然垂下，看看两种搭配。','Tie it close or let it fall over a coat.','Use junto ao pescoço ou solto sobre o casaco.'][languages[lang].index]:t('wearIntro');
  const labels = wearSeason === 'summer' ? ['wearNeck','wearHair','wearBag'] : ['wearTied','wearLoose'];
  const views = document.querySelector('#wear-views');
  views.style.setProperty('--ways', labels.length);
  views.dataset.season = wearSeason;
  views.dataset.name=product.id;
  views.innerHTML = labels.map((label,index) => {
    const photo = index === 0 ? wornPhoto(product) : stylingAsset(product.id,index);
    const view=wearSeason==='summer'?['worn','hair','bag'][index]:['worn','draped'][index];
    return `<figure><button type="button" data-style-view="${view}" aria-describedby="wear-current"><span class="wear-frame"><img src="${photo}" alt="" loading="lazy"></span><span class="wear-label"><span class="style-no">${ordinal(index)}</span> ${t(label)} ${glyph("ne")}</span></button></figure>`;
  }).join('');
  views.scrollLeft=0;
}
const stylesFrame=document.querySelector('#wear-views');
wearSection.querySelectorAll('[data-style-step]').forEach(b=>b.addEventListener('click',()=>{
  const slides=Array.from(stylesFrame.children);
  const end=stylesFrame.scrollWidth-stylesFrame.clientWidth;
  const offsets=slides.map(slide=>Math.min(end,slide.offsetLeft-slides[0].offsetLeft));
  const delta=offsets.map(x=>Math.abs(x-stylesFrame.scrollLeft));
  const active=delta.indexOf(Math.min(...delta));
  const next=modulo(active+Number(b.dataset.styleStep),slides.length);
  stylesFrame.scrollTo({left:offsets[next],behavior:reduceMotion.matches?'instant':'smooth'});
}));
function openWear(id) {
  const product = findProduct(id);
  wearSeason = product.season;
  wearPicks[wearSeason] = product.id;
  renderWear();
  if (panel.open) panel.close();
  wearSection.scrollIntoView({behavior:'auto'});
}

function renderPackages() {
  pressSeason('[data-package-season]','packageSeason',packageSeason);
  packageGrid.innerHTML = products.filter(item => item.season === packageSeason).map(product => {
    const [paper,trim]=sleeves[product.id];
    const collection=packageSeason==='summer'?'Verão na Rua':'Inverno na Calçada';
    const type=packageSeason==='summer'||product.id==='garoa'?'Lenço':'Cachecol';
    return `<button type="button" class="package-button" data-detail="${product.id}" aria-haspopup="dialog">
      <span class="package-art" lang="pt-BR" style="--paper-tone:${paper};--edge-tone:${trim};${fabricStyle(product.id)}">
        <span class="silk-tip"></span>
        <span class="carton">
          <span class="carton-top"><img src="assets/sol-logo.svg" alt="" width="115" height="59"> <span>${collection}</span></span>
          <span class="aperture"><i></i></span>
          <span class="carton-label">${product.name}</span>
          <span class="carton-base"><span>${plates[product.id].stamp}</span> <b>${type}</b></span>
        </span>
      </span>
      <span class="inspect-sleeve">${t('heroDetail')} ${glyph('ne')}</span></button>`;
  }).join('');
}
let boxIndex=0;
function renderKits() {
  pressSeason('[data-kit-season]','kitSeason',kitSeason);
  giftGrid.innerHTML = kits.filter(kit => kit.season === kitSeason).map((kit,index) => {
    const items = giftBoxes[giftBoxKey(kit)].pieces.map(piece => findProduct(piece.id));
    return `<article class="gift-kit">
      <h3><button type="button" data-box="${index}" aria-controls="gift-collection-art">
        <span>${t(kit.title)}</span><span class="gift-prints" aria-hidden="true">${items.map(item=>`<i style="${fabricStyle(item.id)}"></i>`).join('')}</span>
      </button></h3>
      <p>${items.map(item => item.name).join(' + ')}</p>
      <button class="action dark" type="button" data-kit="${kit.id}">${t('buildKit')} ${glyph("ne")}</button></article>`;
  }).join('');
  previewKit(boxIndex);
}
function previewKit(index){
  boxIndex=index;
  const kit=kits.filter(k=>k.season===kitSeason)[index];
  const area=document.getElementById('gift-collection-art');
  area.setAttribute('role','img');
  area.setAttribute('aria-label',t(kit.title)+' · '+kit.members.map(id=>findProduct(id).name).join(' + '));
  area.innerHTML=giftBoxVisual(giftBoxKey(kit));
  giftGrid.querySelectorAll('[data-box]').forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
}
function renderKit() {
  const options = products.filter(product => product.season === activeKit.season);
  panelInner.innerHTML = panelHeader(t(activeKit.title)) + `<div class="dialog-body">
    <form class="kit-form" id="kit-form">
      <div class="kit-preview">
        <div id="live-box">${giftBoxVisual(giftBoxKey(activeKit),'',kitPicks)}</div>
        <p>${t('kitIntro')}</p>
        <button type="button" class="kit-post" data-card="kit" aria-haspopup="dialog">${glyph('letter')}${t('writeCard')}</button>
      </div>
      <div class="kit-custom">
      <div class="kit-tabs" role="group" aria-label="${t('chooseScarf')}">
        ${kitPicks.map((pick,i)=>`<button type="button" data-slot="${i}" aria-pressed="${i===0}" aria-controls="slot-${i}">${t('scarf')} ${i+1}<span>${findProduct(pick.id).name}</span></button>`).join('')}
      </div>
      <div class="kit-slots">${kitPicks.map((pick,index) => `<div class="kit-slot" id="slot-${index}" ${index?'hidden':''}>
        <fieldset class="choice-group"><legend>${t('chooseScarf')}</legend>
          <div class="kit-scarves">${options.map(product => `<label class="choice-tile kit-swatch">
            <input type="radio" name="kit-print-${index}" data-kit-print="${index}" value="${product.id}" ${product.id === pick.id ? 'checked' : ''}>
            <i aria-hidden="true" style="${fabricStyle(product.id)}"></i><span>${product.name}</span>
          </label>`).join('')}</div>
        </fieldset>
        <fieldset class="choice-group kit-formats"><legend>${t('size')}</legend>
          <div class="size-tiles">${kitSizes(findProduct(pick.id)).map(size => `<label class="choice-tile">
            <input type="radio" name="kit-size-${index}" data-kit-size="${index}" value="${size}" ${size === pick.size ? 'checked' : ''}>
            <span>${copy[size+'Label']?t(size+'Label')+'<small>'+sizeText(findProduct(pick.id),size)+'</small>':t(size).replace(' · ','<small>')+'</small>'}</span>
          </label>`).join('')}</div>
        </fieldset>
      </div>`).join('')}</div>
      <button type="submit" class="action dark">${t('kitAdd')} ${glyph('plus')}</button>
      </div>
    </form></div>`;
}
function openKit(id) {
  activeKit = findKit(id);
  kitPicks = activeKit.members.map((id,index) => ({id,size:activeKit.formats?.[index] ?? kitSizes(findProduct(id))[0]}));
  panelShow('kit');
}

function syncMusicControls() {
  const playing = !soundtrack.paused && !soundtrack.ended;
  const label = t(playing ? 'pauseMusic' : 'playMusic');
  musicToggle.dataset.playing = String(playing);
  miniPlay.setAttribute('aria-label',label+' · '+tracks[playingTrack].name);
  miniPlayer.classList.toggle('playing',playing);
  miniPlayer.querySelector('#current-tune').textContent=tracks[playingTrack].name;
  miniPlayer.querySelector('.mini-label').style.cssText=fabricStyle(products[playingTrack].id);
  document.dispatchEvent(new Event('store:sound'));
  document.querySelectorAll('[data-track]').forEach(button => {
    const index = Number(button.dataset.track);
    const current = index === playingTrack;
    button.setAttribute('aria-current',String(current));
    button.dataset.playing = String(current && playing);
    button.setAttribute('aria-label',t(current && playing ? 'pause' : 'play') + ' ' + tracks[index].name+' '+tracks[index].time);
  });
}
function renderMusic() {
  const trackButtons = tracks.map((track,index) => `<button type="button" data-track="${index}">
    <span class="play-icon" aria-hidden="true"></span> <span>${track.name}</span> <span>${track.time}</span></button>`).join('');
  playlist.innerHTML = trackButtons;
  miniTracks.innerHTML = trackButtons;
  document.querySelector('#music-sources').innerHTML = tracks.map(track =>
    `<a href="https://commons.wikimedia.org/wiki/File:${track.file}">${track.name}</a>`).join('');
  syncMusicControls();
}
function setTrack(index, play = false) {
  const changed = playingTrack !== index || !soundtrack.getAttribute('src');
  playingTrack = index;
  musicStatus.hidden = true;
  if (changed) soundtrack.src = tracks[index].src;
  if (play && (changed || soundtrack.paused)) {
    soundtrack.play().catch(error => { if (error.name !== 'AbortError') audioError(); });
  } else if (play) soundtrack.pause();
  syncMusicControls();
}
for(const button of miniPlayer.querySelectorAll('[data-track-step]')){
  button.onclick=()=>setTrack(modulo(playingTrack+Number(button.dataset.trackStep),tracks.length),true);
}
miniPlay.addEventListener('click',() => setTrack(playingTrack,true));
miniPlayer.addEventListener('toggle',event => musicToggle.setAttribute('aria-expanded',String(event.newState === 'open')));
for (const event of ['play','pause','ended','playing']) soundtrack.addEventListener(event,syncMusicControls);
function audioError() {
  musicStatus.textContent = t('musicError');
  musicStatus.hidden = false;
}
soundtrack.addEventListener('error',audioError);
soundtrack.addEventListener('ended',() => setTrack((playingTrack + 1) % tracks.length,true));

document.addEventListener('click',event => {
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if(data.slot!==undefined){
    panel.querySelectorAll('[data-slot]').forEach(b=>b.setAttribute('aria-pressed',b===button));
    panel.querySelectorAll('.kit-slot').forEach((slot,i)=>slot.hidden=i!==+data.slot);
  } else if (data.wearSeason) {
    wearSeason = data.wearSeason;
    renderWear();
  } else if (data.wear) {
    wearPicks[wearSeason] = data.wear;
    renderWear();
    wearSection.querySelector(`[data-wear="${data.wear}"]`).focus({preventScroll:true});
  } else if (data.wearFrom) {
    openWear(data.wearFrom);
  } else if (button.id === 'wear-try') {
    openStudio(wearPicks[wearSeason]);
  } else if (data.packageSeason) {
    packageSeason = data.packageSeason;
    renderPackages();
  } else if (data.kitSeason) {
    kitSeason = data.kitSeason;
    renderKits();
  } else if (data.styleView){
    const item=findProduct(wearPicks[wearSeason]);
    openProduct(item.id,true,false,data.styleView==='bag'?'small':initialSize(item),data.styleView);
  } else if (data.box!==undefined){
    previewKit(Number(data.box));
  } else if (data.kit) {
    previewKit(Number(button.closest('.gift-kit').querySelector('[data-box]').dataset.box));
    openKit(data.kit);
  } else if (data.track !== undefined) {
    setTrack(Number(data.track),true);

  }
});
panel.addEventListener('change',event => {
  const control = event.target;
  if (control.dataset.kitPrint !== undefined) {
    const index = Number(control.dataset.kitPrint);
    kitPicks[index].id = control.value;
    const product=findProduct(control.value);
    panel.querySelector(`[data-slot="${index}"] span`).textContent=product.name;
    if(product.season==='winter'){
      const fields=control.closest('.kit-slot').querySelectorAll('[data-kit-size]');
      fields.forEach(input=>input.nextElementSibling.querySelector('small').textContent=sizeText(product,input.value));
    }
    const tile=panel.querySelectorAll('#live-box .box-textile')[index];
    const source=control.nextElementSibling.style;
    for(const key of ['--fabric','--fabric-position','--fabric-size'])tile.style.setProperty(key,source.getPropertyValue(key));
    if(!reduceMotion.matches)tile.animate([{opacity:.28},{opacity:1}],{duration:330,easing:'ease-out'});

  } else if (control.dataset.kitSize !== undefined) {
    kitPicks[Number(control.dataset.kitSize)].size = control.value;
  }
});
panel.addEventListener('submit',event => {
  if (event.target.id !== 'kit-form') return;
  event.preventDefault();
  if (!validKitPicks(activeKit,kitPicks)) return;
  addToCart({id:activeKit.id,picks:kitPicks.map(pick => ({...pick}))});
});

function renderStorefront() {
  renderWear();
  renderPackages();
  renderKits();
  renderMusic();
  if (!musicStatus.hidden) musicStatus.textContent = t('musicError');
}
document.addEventListener('store:language',renderStorefront);
renderStorefront();

setTrack(0);
