// A fractional position is shared by touch, wheel, keyboard and button navigation.
// Taking hold midway through a glide starts at the visible angle.
if (window.gsap && window.ScrollTrigger && window.MotionPathPlugin)
  gsap.registerPlugin(ScrollTrigger,MotionPathPlugin);
const turntable = {position:0};
let coast, wheelTimer, wheel, displayStep=0;
// Project the two edges of each portrait onto the stage. Keeping all the
// layers in one plane avoids WebKit drawing the back of a nested 3D ring.
let projection;
function measureTurn(){
  if (reduceMotion.matches) {
    projection=null;
    for(const el of track.children) {
      el.removeAttribute('style');
      el.firstElementChild.style.removeProperty('scale');
    }
    return;
  }
  const width=track.getBoundingClientRect().width;
  const narrow=matchMedia('(max-width:760px)').matches;
  projection={width,radius:width*(narrow?1.29:1.337),lens:width*(narrow?4.5:5.35)};
  drawTurn();
}
function drawTurn() {
  if (!projection || reduceMotion.matches) return;
  const {width,radius,lens}=projection;
  const count=track.children.length;
  if(!width || !count)return;
  const half=width/2;
  for(let i=0;i<count;i++){
    const card=track.children[i];
    const angle=(i-turntable.position)*2*Math.PI/count;
    const cos=Math.cos(angle),sin=Math.sin(angle);
    const depth=lens+radius*(1-cos);
    // Past the tangent, the far edge would cross the near edge.
    if(cos*(lens+radius)<=radius){
      if(card.style.visibility!=='hidden')card.style.visibility='hidden';
      continue;
    }
    const leftScale=lens/(depth-half*sin), rightScale=lens/(depth+half*sin);
    const left=(radius*sin-half*cos)*leftScale;
    const right=(radius*sin+half*cos)*rightScale;
    const tall=Math.max(leftScale,rightScale);
    const inset=50*(1-Math.min(leftScale,rightScale)/tall);
    const a=sin<0?inset:0, b=sin>0?inset:0;
    card.style.transform='translateX('+((left+right)/2)+'px) scale('+((right-left)/width)+','+tall+')';
    card.style.clipPath=inset<.001?'none':'polygon(0 '+a+'%,100% '+b+'%,100% '+(100-b)+'%,0 '+(100-a)+'%)';
    // The frame follows the perspective of the turntable. Crop the print within it
    // so a passing face never gets squeezed into the aspect ratio of a side panel.
    const horizontal=(right-left)/width;
    card.firstElementChild.style.scale=Math.min(4.6,Math.max(1,tall/horizontal))+' 1';
    card.style.visibility='visible';
  }
}
function stopTurn(){
  coast?.kill();
  clearTimeout(wheelTimer);
}
function glideTo(step,released=false) {
  stopTurn();
  wheel = null;
  const delta = step - turntable.position;
  if (!window.gsap || reduceMotion.matches || Math.abs(delta)<.0002) {
    turntable.position=step;
    drawTurn();
  } else {
    coast = gsap.to(turntable,{position:step,duration:Math.min(.96,.35+.40*Math.sqrt(Math.abs(delta))),
      ease:released?'power2.out':'power2.inOut',onUpdate:drawTurn,overwrite:true});
    if (displayStep!==step) {
      gsap.fromTo('.ring-current',{x:Math.sign(delta)*16,opacity:.35},{x:0,opacity:1,duration:.43,ease:'power2.out',overwrite:true});
    }
  }
  displayStep=step;
}
function bindGlide(){
  new ResizeObserver(measureTurn).observe(track);
  const span=()=>Math.max(160,(projection?.width||track.clientWidth)*1.07);
  function settle(next) {
    const step = Math.round(next);
    ringStep=step;
    selected=modulo(step,products.length);
    syncRing(true);
  }
  stage.addEventListener('pointerdown',e=>{
    if (reduceMotion.matches || e.button!==0 || !e.isPrimary) return;
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,time:e.timeStamp,v:0,active:false};
  });
  stage.addEventListener('pointermove',e=>{
    const d=pointer;
    if (!d || e.pointerId!==d.id) return;
    const dx=d.x-e.clientX;
    if (!d.active) {
      if(Math.abs(dx)<6 || Math.abs(dx)<Math.abs(d.y-e.clientY))return;
      stopTurn();
      wheel=null;
      d.active=true;
      d.base=turntable.position;
      stage.setPointerCapture(d.id);
      stage.classList.add('is-dragging');
    }
    const dt=Math.max(8,e.timeStamp-d.time);
    const v=(d.lastX-e.clientX)/dt;
    d.v=dt>100 ? v : d.v*.48+v*.52;
    d.lastX=e.clientX;
    d.time=e.timeStamp;
    turntable.position=d.base+dx/span();
    drawTurn();
  });
  function finish(e){
    if(!pointer || pointer.id!==e.pointerId)return;
    const d=pointer;
    pointer=undefined;
    stage.classList.remove('is-dragging');
    if(!d.active)return;
    suppressClickUntil=performance.now()+270;
    const dx=d.x-e.clientX, pos=turntable.position;
    if(e.type!=='pointerup')return settle(pos);
    const impulse=e.timeStamp-d.time>95 ? 0 : Math.max(-.68,Math.min(.68,d.v*122/span()));
    let landing=Math.round(pos+impulse);
    if (landing===Math.round(d.base) && Math.abs(dx)>Math.min(72,span()*.18) && d.v*dx>=-1)
      landing+=Math.sign(dx);
    settle(landing);
  }
  for (const name of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(name,finish);
  stage.addEventListener('pointerleave',()=>{if(!pointer?.active)pointer=undefined});
  stage.addEventListener('wheel',e=>{
    const dx=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX;
    if (pointer || e.ctrlKey || reduceMotion.matches || !dx || (!e.shiftKey&&Math.abs(e.deltaY)>Math.abs(dx)))return;
    e.preventDefault();
    stopTurn();
    wheel??={start:turntable.position,travel:0};
    wheel.travel+=dx*(e.deltaMode===1?16:1);
    turntable.position=wheel.start+wheel.travel/span();
    drawTurn();
    wheelTimer=setTimeout(()=>{
      let dest=Math.round(turntable.position);
      if(dest===Math.round(wheel.start)&&Math.abs(wheel.travel)>40)dest+=Math.sign(wheel.travel);
      settle(dest);
    },120);
  },{passive:false});
}
