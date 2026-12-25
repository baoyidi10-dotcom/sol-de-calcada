const panel = document.querySelector('#panel');
const panelInner = document.querySelector('#panel-inner');
const stage = document.querySelector('#ring-stage');
const track = document.querySelector('#ring-track');
const picker = document.querySelector('#ring-picker');
const catalog = document.querySelector('#catalog');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const markets = {
  china: {currency:'CNY', sampleShipping:30, samplePrices:{summer:260,winter:360}},
  brazil: {currency:'BRL', sampleShipping:25, samplePrices:{summer:195,winter:270}}
};
// Replace the master, poster and the small cover-film.mp4 teaser together.
const campaign = {src:'assets/quadra-walk.mp4',poster:'assets/quadra-poster.jpg',detail:3.35};
const walk = document.querySelector('#walk');
function loadState(key, fallback) {
  try { return JSON.parse(localStorage.getItem('sol-private-' + key)) ?? fallback; }
  catch { return fallback; }
}
function saveState(key, value) {
  try { localStorage.setItem('sol-private-' + key, JSON.stringify(value)); }
  catch { /* The preview also works without local storage. */ }
}
function sizes(product) {
  return product.season === 'summer' ? ['small','large'] : ['compact','standard'];
}
function findProduct(id) {
  return products.find(product => product.id === id);
}
function findKit(id) {
  return kits.find(kit => kit.id === id);
}
function kitSizes(product) {
  return product.season === 'summer' ? ['kitMini','kitSquare','kitBand'] : sizes(product);
}
function validKitPicks(kit, picks) {
  return Array.isArray(picks) && picks.length === kit.members.length && picks.every(pick => {
    const product = pick && findProduct(pick.id);
    return product?.season === kit.season && kitSizes(product).includes(pick.size);
  });
}
function validCartLine(line) {
  if (!line || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 9) return false;
  const product = findProduct(line.id);
  const kit = findKit(line.id);
  return product ? sizes(product).includes(line.size) : Boolean(kit && validKitPicks(kit, line.picks));
}

const requestedLang = new URLSearchParams(location.search).get('lang');
const savedLang = loadState('language', 'en');
let lang = Object.hasOwn(languages, requestedLang) ? requestedLang : savedLang;
if (!Object.hasOwn(languages, lang)) lang = 'en';
const savedCart = loadState('cart', []);
let cart = Array.isArray(savedCart) ? savedCart.filter(validCartLine) : [];
let market = loadState('market', '');
if (!['','china','brazil','other'].includes(market)) market = '';

let selected = 0;
let ringStep = 0;
let activeFilter = 'all';
let heroSeason = 'summer';
const heroPicks = {summer:'quadra', winter:'garoa'};
let view = '';
let currentProduct = null;
let currentSize = '';
let productView = 'worn';
let bagNotice = '';
let order = null;
let inFrame = false;
let pastFilm = false;
let autoWalk = !reduceMotion.matches && !navigator.connection?.saveData;

let pointer;
let suppressClickUntil = 0;
let focusReturn;

function t(key) {
  return copy[key][languages[lang].index];
}
function modulo(value, count) {
  return ((value % count) + count) % count;
}
function asset(id, kind = 'look') {
  return 'assets/' + id + '-' + kind + '.webp';
}
function boardPhoto(item,detail=false){
  const image=`<img src="${asset(item.id,'print')}" alt="${detail?item.name+' · '+t('flat'):''}" ${detail?'':'loading="lazy"'}>`;
  return `<span class="print-board ${detail?'detail-photo':''}" data-board="${item.id}">${image}</span>`;
}
function wornPhoto(product) {
  return asset(product.id,product.id==='neblina'||product.id==='serra'?'city':'look');
}
function stylingAsset(id, position) {
  return `assets/wear-guangzhou-${id}-${position}.jpg`;
}
function ordinal(index) {
  return String(index + 1).padStart(2,'0');
}

function renderRing() {
  track.innerHTML = products.map((product, index) =>
    `<button class="ring-card" type="button" data-ring="${index}">
      <img ${index===0?'src':'data-src'}="${asset(product.id,"city")}" alt="" decoding="async" width="375" height="480">
    </button>`).join('');
  // Stage the remaining fashion portraits once the visitor moves into the
  // runway. The centre portrait is already in the transition above it.
  function loadLooks() {
    track.querySelectorAll('img[data-src]').forEach(img=>{
      img.src=img.dataset.src;
      img.removeAttribute('data-src');
    });
    approaching.disconnect();
  }
  const approaching=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting)loadLooks();
  },{rootMargin:'260px 0px'});
  approaching.observe(track.parentElement);
  track.parentElement.addEventListener('focusin',loadLooks,{once:true});
  picker.innerHTML = products.map((product, index) =>
    `<button type="button" data-pick="${index}" aria-label="${product.name}"></button>`).join('');
}
function syncRing(released=false) {
  // A reverse scroll must land on the same scarf as the portrait and stamp.
  const chosen=products[selected];
  if(chosen!==currentHero()){
    heroSeason=chosen.season;
    heroPicks[heroSeason]=chosen.id;
    renderHero();
    document.dispatchEvent(new CustomEvent('store:featured',{detail:chosen}));
  }
  document.dispatchEvent(new Event('store:look'));
  glideTo(ringStep,released);
  picker.style.setProperty('--pos',selected);
  track.querySelectorAll('[data-ring]').forEach((button, index) => {
    button.setAttribute('aria-current', String(index === selected));
    button.setAttribute('aria-label', index === selected ? t('try') + ' · ' + products[index].name : products[index].name);
    button.tabIndex = reduceMotion.matches || index === selected ? 0 : -1;
  });
  picker.querySelectorAll('button').forEach((button, index) =>
    button.setAttribute('aria-pressed', String(index === selected)));
  document.querySelector('#look-count').textContent = ordinal(selected) + ' / ' + String(products.length).padStart(2,'0');
  document.querySelector('#look-name').textContent = products[selected].name;
  document.querySelector('#look-place').textContent = placeName(products[selected]);
  const detail=document.querySelector('.swatch-detail');
  const swatch=detail.querySelector('i');
  swatch.dataset.print=products[selected].id;
  if(typeof fabricStyle==='function')swatch.style.cssText=fabricStyle(products[selected].id);
  detail.setAttribute('aria-label',t('heroDetail')+' · '+products[selected].name);
}
function moveRing(index, scroll = true) {
  const distance = modulo(index - selected + products.length / 2, products.length) - products.length / 2;
  ringStep += Math.abs(index - selected) <= 1 ? index - selected : distance;
  selected = modulo(index, products.length);
  syncRing();
  if (scroll && reduceMotion.matches) {
    const card = track.children[selected];
    stage.scrollTo({left:card.offsetLeft - track.offsetLeft, behavior:'instant'});
  }
}
function setFlatRing() {
  stage.classList.toggle('flat', reduceMotion.matches);
  stage.scrollLeft=0;
  measureTurn();
  syncRing();
  if (reduceMotion.matches) moveRing(selected);
}
function renderCatalog() {
  catalog.innerHTML = products.filter(product => activeFilter === 'all' || product.season === activeFilter)
    .map(product => `<article class="product">
      <button type="button" class="product-media" data-detail="${product.id}" aria-label="${t('product')} · ${product.name}">
        ${boardPhoto(product)}
        <img class="worn-preview" src="${wornPhoto(product)}" alt="" loading="lazy" width="640" height="760">
      </button>
      <h3>${product.name}</h3><p>${placeName(product)}</p>
      <div class="product-actions"><button type="button" data-detail="${product.id}">${t('product')}</button>
      <button type="button" data-fit="${product.id}">${t('try')} ${glyph('ne')}</button></div>
    </article>`).join('');
  document.dispatchEvent(new Event('store:catalog'));
  document.querySelectorAll('[data-filter]').forEach(button =>
    button.setAttribute('aria-pressed', String(button.dataset.filter === activeFilter)));
}
function currentHero() {
  return findProduct(heroPicks[heroSeason]);
}
function renderHero(direction=0) {
  const product = currentHero();
  const hero = document.querySelector('#top');
  const previous=hero.dataset.scarf;
  hero.dataset.season=heroSeason;
  const title=document.getElementById('hero-title');
  title.innerHTML=titleType(product);
  hero.querySelector('.hero-desc').textContent=product.id==='quadra'?t('heroBody'):product.description[languages[lang].index];
  document.getElementById('hero-name').textContent=product.name;
  document.getElementById('hero-place').textContent=placeName(product);
  setPlate(product,previous,direction);
  const hasFilm=product.id==='quadra';
  hero.querySelector('[data-action="film"]').hidden=!hasFilm;
  hero.querySelector('.hero-view').hidden=hasFilm;
  const stamp=hero.querySelector('.post-office');
  stamp.title=t('storyTitle')+' · '+placeName(product);
  stamp.setAttribute('aria-label',t('storyTitle')+' · '+plates[product.id].stamp+' Brasil');
  syncWalk();
  hero.querySelectorAll('[data-hero-season]').forEach(button =>
    button.setAttribute('aria-pressed',String(button.dataset.heroSeason === heroSeason)));
  const bar=document.querySelector('#hero-scarves');
  if(bar.dataset.season!==heroSeason){
    bar.dataset.season=heroSeason;
    bar.replaceChildren(...products.filter(item=>item.season===heroSeason).map(item=>{
      const button=document.createElement('button');
      button.type='button';
      button.dataset.heroLook=item.id;
      button.title=item.name;
      button.setAttribute('aria-label',item.name);
      const art=document.createElement('i');
      art.setAttribute('aria-hidden','true');
      art.className='sample-fabric';
      art.dataset.print=item.id;
      if(typeof fabricStyle==='function')art.style.cssText=fabricStyle(item.id);
      else art.style.backgroundImage='url('+asset(item.id,'print')+')';
      button.append(art);
      return button;
    }));
  }
  bar.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.heroLook===product.id)));
}
function switchHero(season,id,direction) {
  if(season===heroSeason && (!id||currentHero().id===id))return;
  const previous=products.indexOf(currentHero());
  heroSeason=season;
  if(id)heroPicks[season]=id;
  const index=products.indexOf(currentHero());
  renderHero(direction||Math.sign(index-previous));
  moveRing(index,true);
  document.dispatchEvent(new CustomEvent('store:featured',{detail:currentHero()}));
}
function changeLanguage(value) {
  lang = value;
  saveState('language', value);
  const url = new URL(location.href);
  url.searchParams.set('lang', value);
  try { history.replaceState(null, '', url.href); } catch { /* Local HTML does not need URL state. */ }
  translatePage();
}
function translatePage() {
  document.documentElement.lang = languages[lang].locale;
  document.title = 'Sol de Calçada — ' + t('title');
  document.querySelector('#language').value = lang;
  document.querySelectorAll('[data-t]').forEach(node => { node.textContent = t(node.dataset.t); });
  document.querySelectorAll('[data-aria]').forEach(node => node.setAttribute('aria-label', t(node.dataset.aria)));
  document.querySelectorAll('[data-alt]').forEach(node => { node.alt = t(node.dataset.alt); });
  renderCatalog();
  renderHero();
  updateCart();
  syncRing();
  document.dispatchEvent(new Event('store:language'));
}
function panelHeader(title, extra = '') {
  return `<header class="dialog-top"><h2 class="panel-heading" id="panel-title" tabindex="-1">${title}</h2>${extra}
    <button class="close" type="button" data-action="close" aria-label="${t('close')}">${glyph('close')}</button></header>`;
}
function panelShow(next) {
  walk.pause();
  view = next;
  panel.dataset.view=next;
  if (!panel.open) {
    focusReturn = document.activeElement;
    panel.showModal();
  }
  drawPanel();
  panel.scrollTop = 0;
  document.querySelector('#panel-title').focus({preventScroll:true});
}
function drawPanel() {
  if (view === 'product') renderProduct();
  if (view === 'kit') renderKit();
  if (view === 'bag' || view === 'checkout') renderCart();
  if (view === 'order') renderOrder();
  if (view === 'film') renderFilm();
}
function openProduct(id, showWorn, keepStyle = false, choice, initialView) {
  if (view === 'film') stopFilm();
  const previous = currentProduct;
  currentProduct = findProduct(id);
  if (!currentProduct) return;
  if (!keepStyle || previous?.season !== currentProduct.season) {
    currentSize = choice || initialSize(currentProduct);
    productView = initialView || (showWorn ? (currentSize==='small'?'bag':'worn') : 'flat');
  }

  panelShow('product');
}
function renderProduct() {
  const product = currentProduct;
  const views = [
    ['worn',product.season === 'summer' ? 'wearNeck' : 'wearTied', wornPhoto(product)],
    ...(product.season === 'summer' ? [['hair','wearHair',stylingAsset(product.id,1)],['bag','wearBag',stylingAsset(product.id,2)]] : [['draped','wearLoose',stylingAsset(product.id,1)]]),
    ['flat','flat',asset(product.id,'print')]
  ];
  const [,label,photo] = views.find(([option]) => option === productView);
  const switcher = `<div class="product-switch">
    <button type="button" data-cycle="-1" aria-label="${t('previous')}">${glyph('left')}</button>
    <button type="button" data-cycle="1" aria-label="${t('next')}">${glyph('right')}</button>
  </div>`;
  panelInner.innerHTML = panelHeader(product.name, switcher) + `<div class="dialog-body detail-grid">
    <div class="study-board">
      <button class="inspect-print" type="button" aria-label="${t('enlarge')} · ${product.name}" aria-haspopup="dialog">
        ${productView==='flat'?boardPhoto(product,true):`<img class="detail-photo" src="${photo}" alt="${product.name} · ${t(label)}">`}
        <span class="magnifier">${glyph('eye')}</span>
      </button>
      <div class="tab-list" role="group" aria-label="${t('product')}">
        ${views.map(([option, caption]) => `<button type="button" data-display="${option}" aria-pressed="${option === productView}">${t(caption)}</button>`).join('')}
      </div>
    </div>
    <div class="detail-info">
      <p class="eyebrow">${placeName(product)} · ${t(product.season)}</p>
      <p>${product.description[languages[lang].index]}</p>
      ${product.id === 'frevo' ? `<p class="note">${t('frevoNote')}</p>` : ''}
      <fieldset class="choice-group"><legend>${t('size')}</legend>
        <div class="size-tiles">${sizes(product).map(size => `<label class="choice-tile">
          <input type="radio" name="size" value="${size}" ${currentSize === size ? 'checked' : ''}>
          <i class="size-mark" data-size="${size}" aria-hidden="true"></i><span>${t(size + 'Label')}<small>${sizeText(product,size)}</small></span>
        </label>`).join('')}</div>
      </fieldset>
      <fieldset class="choice-group"><legend>${t('otherScarves')}</legend>
        <div class="scarf-tiles">${products.filter(item => item.season === product.season).map(item =>
          `<button type="button" class="scarf-tile" title="${item.name}" data-fit="${item.id}" aria-label="${item.name}" aria-pressed="${item.id === product.id}">
            <i aria-hidden="true" style="${fabricStyle(item.id)}"></i></button>`).join('')}</div>
      </fieldset>
      <div class="detail-links">
        <button type="button" class="print-text" data-wear-from="${product.id}">${t('wearTitle')}</button>
        <button class="print-text" data-atelier="${product.id}" type="button">${t('studio')} ${glyph('ne')}</button>
      </div>
      <p class="note">${t('fitNote')}${product.season==='summer'&&productView!=='flat' ? ' '+t(productView==='bag'?'bagShown':'largeShown'):''}</p>
      <button type="button" class="action dark" data-action="add">${t('add')} ${glyph('plus')}</button>
    </div>
  </div>`;
  document.dispatchEvent(new Event('store:product'));
}
function updateCart() {
  saveState('cart', cart);
  const countNode=document.getElementById('bag-count');
  const count=cart.reduce((sum,line) => sum+line.quantity,0);
  countNode.textContent=count;
  countNode.closest('button').setAttribute('aria-label',t('bag')+' '+count);
}
function addProduct() {
  addToCart({id:currentProduct.id, size:currentSize});
}
function addToCart(selection) {
  const signature = JSON.stringify(selection.picks);
  const line = cart.find(item => item.id === selection.id && item.size === selection.size &&
    JSON.stringify(item.picks) === signature);
  bagNotice = line?.quantity===9?'fullBag':'added';
  if (!line) cart.push({...selection, quantity:1});
  else if (line.quantity < 9) line.quantity++;
  updateCart();
  panelShow('bag');
}
function money(amount, country) {
  return new Intl.NumberFormat(languages[lang].locale, {
    style:'currency', currency:markets[country].currency, maximumFractionDigits:2
  }).format(amount);
}
function subtotal(country) {
  return cart.reduce((sum, line) => {
    const kit = findKit(line.id);
    const season = kit?.season ?? findProduct(line.id).season;
    return sum + markets[country].samplePrices[season] * (kit?.members.length ?? 1) * line.quantity;
  },0);
}
function renderLine(line, index, checkout) {
  const kit = findKit(line.id);
  const name = kit ? t(kit.title) : findProduct(line.id).name;
  const photo = kit ? giftBoxVisual(giftBoxKey(kit),'cart-photo',line.picks) : `<span class="cart-photo cart-print" style="${fabricStyle(line.id)}" aria-hidden="true"></span>`;
  const notation=pick=>copy[pick.size+'Label']?t(pick.size+'Label')+' · '+sizeText(findProduct(pick.id),pick.size):t(pick.size);
  const details = kit ? line.picks.map(pick =>
    `<span>${findProduct(pick.id).name} · ${notation(pick)}</span>`).join('') : `<span>${notation(line)}</span>`;
  return `<div class="cart-line">
  ${photo}
  <div class="cart-name"><strong>${name}</strong>${details}</div>
  <div class="cart-qty">${checkout ? `× ${line.quantity}` :
  `<button type="button" data-line="${index}" data-qty="-1" aria-label="${t('decrease')} · ${name}" ${line.quantity === 1 ? 'disabled' : ''}>${glyph('minus')}</button>
  <span>${line.quantity}</span>
  <button type="button" data-line="${index}" data-qty="1" aria-label="${t('increase')} · ${name}" ${line.quantity === 9 ? 'disabled' : ''}>${glyph('plus')}</button>`}</div>
  ${checkout ? '' : `<button type="button" class="remove" data-line="${index}" data-remove aria-label="${t('remove')} · ${name}">${t('remove')}</button>`}
  </div>`;
}
function renderCart() {
  if (!cart.length) view = 'bag';
  const isCheckout = view === 'checkout';
  const supported = Object.hasOwn(markets, market);
  if (isCheckout && !supported) view = 'bag';
  panelInner.innerHTML = panelHeader(t(view)) + `<div class="dialog-body cart-body ${cart.length ? 'has-lines' : ''}">${cart.length ?
    `<div class="cart-lines">
    ${bagNotice?`<p class="cart-notice" role="status">${glyph(bagNotice==='added'?'check':'minus')}${t(bagNotice)}</p>`:''}
    ${cart.map((line,index) => renderLine(line,index,isCheckout)).join('')}</div>
    <div class="cart-summary">
      <fieldset class="choice-group destinations"><legend>${t('country')}</legend>
        ${['china','brazil','other'].map(country => `<label class="choice-tile">
        <input type="radio" name="destination" value="${country}" ${market===country?'checked':''}><span>${t(country)}</span></label>`).join('')}
      </fieldset>
      ${market === 'other' ? `<p class="note" role="status">${t('unavailable')}</p>` : ''}
      ${market===''?`<p class="note">${t('testMode')}</p>`:''}
      ${supported ? `<p class="note">${t('pricesPending')}</p>
        <div class="price-row"><span>${t('subtotal')}</span><span>${money(subtotal(market),market)}</span></div>
        <div class="price-row"><span>${t('shipping')}</span><span>${money(markets[market].sampleShipping,market)}</span></div>
        <div class="price-row total"><span>${t('total')}</span><span>${money(subtotal(market) + markets[market].sampleShipping,market)}</span></div>` : ''}
      ${isCheckout ? `<div class="test-details"><strong>${t('testAddressLabel')}</strong><span>${t(market === 'china' ? 'addressCN' : 'addressBR')}</span><span>${t('testPayment')}</span></div>
        <button type="button" class="action dark" data-action="order">${t('placeOrder')}</button>
        <button type="button" class="action outline" data-action="bag">${t('viewBag')}</button>`
      : `<button type="button" class="action dark" data-action="checkout" ${supported ? '' : 'disabled'}>${t('checkout')} ${glyph('ne')}</button>`}
    </div>` : `<div class="empty-bag"><span class="empty-scarves">${[0,1,2].map(i=>`<i style="${fabricStyle(products[i].id)}"></i>`).join('')}</span>
        <p>${t('empty')}</p><button type="button" class="action dark" data-action="browse">${t('continueShopping')} ${glyph('ne')}</button></div>`}</div>`;
  bagNotice='';
}
function placeOrder() {
  if (view !== 'checkout' || !cart.length || !Object.hasOwn(markets, market)) return;
  order = {lines:cart.slice(), country:market, total:subtotal(market) + markets[market].sampleShipping};
  cart = [];
  updateCart();
  panelShow('order');
}
function renderOrder() {
  panelInner.innerHTML = panelHeader(t('orderDone')) + `<div class="dialog-body cart-body has-lines">
    <div class="cart-lines">${order.lines.map((line,index) => renderLine(line,index,true)).join('')}</div>
    <div class="cart-summary">
      <p>${t(order.country)}</p>
      <div class="price-row total"><span>${t('total')}</span><span>${money(order.total,order.country)}</span></div>
      <p class="note">${t('orderNote')}</p>
      <button type="button" class="action dark" data-action="browse">${t('finished')} ${glyph('ne')}</button>
    </div></div>`;
}
function walkUI(){
  const canShow=currentHero().id==='quadra'&&!walk.error;
  walk.hidden=!canShow;
  if(!canShow||walk.ended)walk.classList.remove('visible');
}
function startWalk() {
  if (!walk.hasAttribute('src')) walk.src = 'assets/cover-film.mp4';
  walk.muted = true;
  walk.play().catch(walkUI);
}
function syncWalk() {
  if (currentHero().id !== 'quadra') {
    walk.pause();
    if (walk.currentTime) walk.currentTime = 0;
  } else if (!inFrame || pastFilm || document.hidden || panel.open || document.querySelector('dialog[open]') || !autoWalk) walk.pause();
  else if (walk.paused && !walk.ended && !walk.error) startWalk();
  walkUI();
}
walk.addEventListener('playing', () => {
  if (currentHero().id === 'quadra') walk.classList.add('visible');
  walkUI();
});
walk.addEventListener('pause',walkUI);
walk.addEventListener('ended',()=>{autoWalk=false;walkUI()});
walk.addEventListener('error',walkUI);
new IntersectionObserver(([entry]) => {
  inFrame = entry.intersectionRatio >= .25;
  syncWalk();
},{threshold:[0,.25]}).observe(walk);
document.addEventListener('visibilitychange',syncWalk);
reduceMotion.addEventListener('change',()=>{autoWalk=!reduceMotion.matches && !navigator.connection?.saveData;syncWalk()});

let localFilm;
function renderFilm() {
  panelInner.innerHTML = `<div class="film-shell">${panelHeader('Sol de Quadra')}
    <video class="film-frame" controls muted playsinline poster="${campaign.poster}" src="${campaign.src}" aria-describedby="film-description"></video>
    <div class="film-tools">
      <button type="button" class="cue">▶ &nbsp;${t('closeShot')}</button>
      <button type="button" class="cue" data-action="film-looks">${t('ringTitle')} ↓</button>
      <button type="button" class="action" data-fit="quadra">${t('exploreLook')} ↗</button>
    </div><p class="film-note" id="film-description">${t('filmNote')}</p></div>`;
  const player = panelInner.querySelector('video');
  const cue = panelInner.querySelector('.cue');
  cue.onclick = async () => {
    // A simple local preview server can buffer the whole clip but reject range requests.
    if (location.protocol.startsWith('http') && (!player.seekable.length || player.seekable.end(0) < campaign.detail)) {
      cue.disabled = true;
      try {
        const response = await fetch(campaign.src);
        if (!response.ok) throw new Error('Film unavailable');
        const data = await response.blob();
        if (!player.isConnected || !panel.open) return;
        localFilm = URL.createObjectURL(data);
        player.src = localFilm;
      } catch {
        if (player.isConnected) player.focus();
      } finally { cue.disabled = false; }
    }
    if (!player.isConnected || !panel.open) return;
    player.currentTime = campaign.detail;
    player.play().catch(()=>player.focus());
  };
  player.onerror = () => {
    cue.hidden = true;
    panelInner.querySelector('.film-note').textContent = t('filmUnavailable');
  };
  player.play().catch(()=>player.focus());
}
function stopFilm() {
  panelInner.querySelector('video')?.pause();
  if (localFilm) {
    URL.revokeObjectURL(localFilm);
    localFilm = null;
  }
}
function openFilm() {
  autoWalk = false;
  walk.classList.remove('visible');
  walk.pause();
  if (walk.currentTime) walk.currentTime = 0;
  panelShow('film');
}

const progress = document.querySelector('.walk-progress');
walk.addEventListener('timeupdate', () => {
  const end = Math.min(4.75,walk.duration);
  progress.style.transform = 'scaleX(' + Math.min(1,walk.currentTime / end || 0) + ')';
  if (autoWalk && walk.currentTime>=end) {
    autoWalk=false;
    walk.pause();
  }
});
const gallery = document.querySelector('.looks');
let stopJourney;
function enterLooks() {
  stopJourney?.();
  moveRing(products.indexOf(currentHero()),true);
  stage.focus({preventScroll:true});
  const distance=gallery.getBoundingClientRect().top;
  if(!window.gsap||reduceMotion.matches||!gallery.closest('.moving')||distance<150){
    gallery.scrollIntoView({block:'start',behavior:'instant'});
    return;
  }
  // Only guide a deliberate click on Looks. Touch, wheel or keys always take over.
  const start=scrollY;
  const gesture=new AbortController();
  const position={y:start};
  const journey=gsap.to(position,{y:start+distance,duration:2.45,ease:'sine.inOut',
    onUpdate:()=>window.scrollTo({top:position.y,behavior:'instant'}),
    onComplete:()=>{gesture.abort();stopJourney=null;}
  });
  stopJourney=()=>{journey.kill();gesture.abort();stopJourney=null;};
  for(const type of ['touchstart','wheel','pointerdown','keydown','resize']){
    window.addEventListener(type,stopJourney,{signal:gesture.signal,passive:true});
  }
  reduceMotion.addEventListener('change',stopJourney,{signal:gesture.signal});
}
document.querySelectorAll('main a[href="#looks"]').forEach(link => link.addEventListener('click',event=>{
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  enterLooks();
}));
const actions = {
  film:openFilm,
  print:()=>openProduct(currentHero().id,false),
  origin:()=>document.dispatchEvent(new CustomEvent('store:origin',{detail:currentHero()})),
  'film-looks':() => {
    focusReturn = stage;
    panel.close();
    enterLooks();
  },
  studio:() => openStudio(products[selected].id),
  'hero-fit':() => openStudio(currentHero().id),
  'ring-print':() => openProduct(products[selected].id,false),
  'ring-fit':() => openStudio(products[selected].id),
  close:() => panel.close(),
  add:addProduct,
  bag:() => panelShow('bag'),
  checkout:() => { if (cart.length && Object.hasOwn(markets, market)) panelShow('checkout'); },
  order:placeOrder,
  browse:() => {
    panel.close();
    document.querySelector('#collection').scrollIntoView({behavior:'instant'});
  }
};

document.addEventListener('click', event => {
  const control = event.target.closest('button');
  if (!control || control.disabled) return;
  const {action, fit, detail, ring, pick, filter, display, line, qty} = control.dataset;
  if (action && Object.hasOwn(actions, action)) actions[action]();
  else if (fit && control.closest('#catalog')) openStudio(fit);
  else if (fit && control.classList.contains('scarf-tile')){
    openProduct(fit,productView!=='flat',true);
    panelInner.querySelector('.scarf-tile[aria-pressed=true]').focus({preventScroll:true});
  }
  else if (fit || detail) openProduct(fit || detail, Boolean(fit));
  else if (ring !== undefined && performance.now() > suppressClickUntil) {
    const index = Number(ring);
    if (reduceMotion.matches || index === selected) {
      moveRing(index, false);
      openStudio(products[index].id);
    } else moveRing(index);
  } else if (control.dataset.cover) {
    const step=Number(control.dataset.cover);
    const product=products[modulo(products.indexOf(currentHero())+step,products.length)];
    switchHero(product.season,product.id,step);
  } else if (control.dataset.heroSeason) switchHero(control.dataset.heroSeason);
  else if (control.dataset.heroLook) switchHero(heroSeason,control.dataset.heroLook);
  else if (pick !== undefined) moveRing(Number(pick));
  else if (filter) {
    activeFilter = filter;
    renderCatalog();
  } else if (display) {
    productView = display;
    // An image is a reference. Only an explicit size choice changes the order.
    renderProduct();
    panelInner.querySelector(`[data-display="${display}"]`).focus({preventScroll:true});
  } else if (line !== undefined && cart[line]) {
    if (qty) cart[line].quantity = Math.max(1,Math.min(9,cart[line].quantity + Number(qty)));
    else cart.splice(Number(line),1);
    updateCart();
    renderCart();
    const replacement = qty ? panelInner.querySelector(`[data-line="${line}"][data-qty="${qty}"]:enabled`) : null;
    (replacement || panelInner.querySelector('#panel-title')).focus({preventScroll:true});
  }
});

document.addEventListener('change', event => {
  const {id,value} = event.target;
  if (id === 'language') changeLanguage(value);
  if (event.target.name === 'size' && event.target.checked) {
    currentSize = value;
    if (currentProduct.season==='summer' && ['bag','worn','hair'].includes(productView)) {
      productView=value==='small'?'bag':'worn';
      renderProduct();
      panelInner.querySelector('input[name=size]:checked').focus({preventScroll:true});
    }
  }
  if (event.target.name === 'destination' && event.target.checked) {
    market = value;
    saveState('market',market);
    if (!Object.hasOwn(markets,market)) view = 'bag';
    renderCart();
    panelInner.querySelector('[name=destination]:checked').focus({preventScroll:true});
  }
});
panel.addEventListener('close', () => {
  if (panel.open) return;
  stopFilm();
  view = '';
  syncWalk();
  if (focusReturn?.isConnected&&!document.querySelector('dialog[open]')) focusReturn.focus({preventScroll:true});
});
panel.addEventListener('click', event => {
  if (event.target === panel) {
    const rect = panel.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) panel.close();
  }
});

document.querySelector('#previous').addEventListener('click',() => moveRing(selected - 1));
document.querySelector('#next').addEventListener('click',() => moveRing(selected + 1));
stage.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    moveRing(selected + (event.key === 'ArrowLeft' ? -1 : 1));
    if (event.target.matches('.ring-card')) {
      const target=track.children[selected];
      (target.style.visibility==='hidden'?stage:target).focus({preventScroll:true});
    }
  }
});
bindGlide();
reduceMotion.addEventListener('change',setFlatRing);

renderRing();
translatePage();
setFlatRing();
updateCart();
