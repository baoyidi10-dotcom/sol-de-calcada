// The media clock keeps pause, replay and seeking in sync.
(()=>{
 const $=s=>document.querySelector(s);
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=(a,b,t)=>{let x=clamp((t-a)/(b-a));return x*x*(3-2*x)};
 const mix=(a,b,t)=>a+(b-a)*t;
 const narrow=matchMedia('(max-width:760px)');
 const hero=$('#top');
 const artwork=new Image();
 artwork.src='assets/quadra-print.webp';
 function bindCut(video,isHero){
   const parent=video.parentElement;
   const scene=document.createElement('div');
   scene.className='cut-scene';
   scene.setAttribute('aria-hidden','true');
   scene.hidden=true;
   scene.innerHTML=`
    <div class="sun-field"></div>
    <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" fill="none">
      <g class="court">
        <circle cx="1030" cy="158" r="308" fill="#ec6929"/>
        <path d="M-50 -90C210 436 882 -24 1290 642 M-250 730C200 168 534 650 682 840" stroke="#ffde9e" stroke-width="3"/>
        <path d="M-50 -100C210 426 882 -34 1290 632" stroke="#ffde9e" stroke-width="1"/>
      </g>
      <g class="fret" stroke="#81bac0" stroke-opacity=".32" stroke-width="17" transform="rotate(-17 460 300)">
       <path d="M-190 89H85V157H215V225H345V293H475V361H605V429H735V497H865V565H995V633H1125V701H1520"/>
       <path d="M-190 137H37V205H167V273H297V341H427V409H557V477H687V545H817V613H947V681H1077V749H1520"/>
      </g>
    </svg>
    <div class="cut-silk"></div>
    <div class="cut-name"><span>São Paulo</span><i></i><span>Guangzhou</span></div>`;
   parent.append(scene);
   const q=s=>scene.querySelector(s);
   const silk=q('.cut-silk'), court=q('.court'), fret=q('.fret'), line=q('.cut-name i');
   const words=scene.querySelectorAll('.cut-name span');
   let w,h,depth,side,cx,cy,raf=0;
   function measure(){
     w=parent.clientWidth; h=parent.clientHeight;
     if(!w||!h)return;
     const phone=isHero&&narrow.matches;
     depth=isHero?$('.hero-copy').offsetHeight-parseFloat(getComputedStyle($('.hero-copy')).paddingTop):0;
     scene.style.setProperty('--copy-depth',depth+'px');
     if(phone){
       const available=Math.max(140,h-depth-52);
       side=Math.min(w*.73,available*.83);
       cx=w*.50;cy=available*.53;
     }else{
       side=Math.min(w*.414,h*(isHero ? .66 : .69));
       cx=w*.706;cy=h*(isHero ? .43 : .465);
     }
     silk.style.width=silk.style.height=side+'px';
     paint();
   }
   function paint(){
     const t=video.currentTime;
     const enabled=!reduceMotion.matches && (!isHero||(hero.dataset.scarf==='quadra'&&video.classList.contains('visible')));
     const active=enabled&&t>=4.35&&t<9.36&&artwork.naturalWidth>0;
     if(isHero){
       const push=t<3?1+.22*smooth(1.2,3,t):1+.7*smooth(3.24,4.37,t);
       const progress=smooth(3.24,4.37,t);
       video.style.transform=enabled&&t>1.2&&t<5?'translate('+progress*9+'%,'+(t<3?-5*smooth(1.2,3,t):progress*6)+'%) scale('+push+')':'';
       hero.classList.toggle('print-frame',active);
     }
     scene.hidden=!active;
     if(!active||!side)return;
     const p=smooth(4.35,7.45,t), exit=smooth(8.55,9.36,t);
     // The lower-left elbow lands on the crease visible in the walking shot.
     const phone=isHero&&narrow.matches;
     if(isHero)scene.style.setProperty("--shade",1-.84*smooth(.52,1,p));
     const scale=Math.pow(Math.max(w*1.71,h*1.92)/side,1-p);
     const angle=-5*(1-p);
     const x=mix(w*(phone ? .2 : .431),cx,p),y=mix(h*(phone ? .44 : .554),cy,p);
     silk.style.transform='translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+scale+') translate('+mix(-27,-50,p)+'%,'+mix(-76,-50,p)+'%)';
     const drift=1-smooth(5.62,8.43,t);
     court.style.transform='translate('+drift*106+'px,'+drift*-45+'px)';
     fret.style.translate=-drift*135+'px '+drift*52+'px';
     const rise=smooth(6.12,7.22,t);
     line.parentElement.style.opacity=clamp(rise*2);
     words.forEach((word,i)=>word.style.transform='translate('+((i?1:-1)*(1-rise)*28)+'%,'+(1-rise)*110+'%)');
     line.style.transform='scaleX('+smooth(6.7,7.54,t)+')';
     scene.style.clipPath=exit?'polygon(0 0,'+(118-118*exit)+'% 0,'+(100-118*exit)+'% 100%,0 100%)':'none';
   }
   function render(){
     cancelAnimationFrame(raf);
     paint();
     if(!video.paused&&!video.ended&&video.isConnected&&!reduceMotion.matches)raf=requestAnimationFrame(render);
   }
   const observer=new ResizeObserver(measure);
   observer.observe(parent);
   if(isHero)observer.observe($('.hero-main'));
   for(const event of ['playing','pause','seeked','ended','emptied'])video.addEventListener(event,render);
   reduceMotion.addEventListener('change',render);
   measure();render();
   return ()=>{cancelAnimationFrame(raf);observer.disconnect();reduceMotion.removeEventListener('change',render)};
 }
 bindCut(walk,true);
 let cleanup;
 new MutationObserver(()=>{
   cleanup?.();cleanup=null;
   const movie=panelInner.querySelector('.film-frame');
   if(!movie)return;
   const frame=document.createElement('div');
   const playing=!movie.paused;
   frame.className='film-stage';movie.before(frame);frame.append(movie);
   if(playing)movie.play().catch(()=>movie.focus());
   cleanup=bindCut(movie,false);
 }).observe(panelInner,{childList:true});

 // Reveal the title from a clipped baseline at entry and on every story change.
 const title=$('#story-title');
 function revealTitle(){
   if(reduceMotion.matches)return;
   const parts=title.textContent.trim().split(/\s+/);
   const nodes=parts.map(word=>{const span=document.createElement('span');span.className='story-word';span.textContent=word;return span});
   title.replaceChildren(...nodes.flatMap((el,i)=>i?[' ',el]:[el]));
   nodes.forEach((el,i)=>el.animate([{transform:'translateY(120%)'},{transform:'translateY(0)'}],
     {delay:95*i,duration:900,easing:'cubic-bezier(.16,.72,.15,1)',fill:'backwards'}));
 }
 const watch=(node,action)=>{
   const io=new IntersectionObserver(rows=>{
     if(rows.some(r=>r.isIntersecting)){io.disconnect();action()}
   },{threshold:.32});
   io.observe(node);
 };
 watch(title,revealTitle);
 new MutationObserver(()=>{if(!title.querySelector('span'))revealTitle()}).observe(title,{childList:true});

 // The lid pivots around the top edge of the open box. Each photograph has its own outline.
 const area=$('#gift-collection-art');
 const replay=document.createElement('button');
 replay.type='button';replay.className='unpack';
 area.parentElement.append(replay);
 function label(){
   replay.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 11a8 8 0 1 1 2 7M4 4v7h7"/></svg>'+local('再次打开礼盒','Open again','Abrir de novo');
 }
 label();document.addEventListener('store:language',label);
 let generation=0,entered=false;
 async function openGift(){
   const ticket=++generation;
   const box=area.firstElementChild;
   area.querySelectorAll('.lid-wipe,.lid-backing').forEach(el=>el.remove());
   if(!box||reduceMotion.matches)return;
   const photo=box.querySelector('img');
   photo.loading='eager';
   try{await photo.decode()}catch{return}
   if(ticket!==generation||!box.isConnected)return;
   const kind=box.dataset.boxSeason;
   const [x,y,w,h,angle]=kind==='trio'?[44,27,51,63,6]:kind==='summer'?[51,34,43,52,0]:[55,32,40,56,3.7];
   // Cover the photographed upright lid until the moving edge passes the hinge.
   const backing=document.createElement('span');
   backing.className='lid-backing';
   backing.style.cssText='position:absolute;inset:0;pointer-events:none;clip-path:polygon(46% 0,100% 0,100% '+(y+4)+'%,46% '+(y-1)+'%)';
   if(kind==='trio')backing.style.clipPath='polygon(45% 0,100% 0,100% 38%,45% 28%)';
   box.append(backing);
   const lid=document.createElement('span');
   lid.className='lid-wipe';lid.setAttribute('aria-hidden','true');
   lid.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%;transform:rotate('+angle+'deg);transform-origin:50% 0;overflow:visible;perspective:850px';
   lid.innerHTML='<span class="lid-board"><span class="lid-mark"></span></span>';
   box.append(lid);
   const timing={duration:2240,easing:'cubic-bezier(.33,.05,.23,1)',fill:'forwards'};
   backing.animate([{transform:'translateY(0)',offset:0},{transform:'translateY(0)',offset:.45},{transform:'translateY(-42%)',offset:.83},{transform:'translateY(-44%)',offset:1}],timing);
   const anim=lid.firstChild.animate([
     {transform:'rotateX(0deg)',opacity:1,offset:0},
     {transform:'rotateX(0deg)',opacity:1,offset:.2},
     {transform:'rotateX(88deg)',opacity:1,offset:.59},
     {transform:'rotateX(93deg)',opacity:0,offset:.63},
     {transform:'rotateX(93deg)',opacity:0,offset:1}
   ],timing);
   anim.onfinish=()=>{lid.remove();backing.remove()};
 }
 watch(area,()=>{entered=true;openGift()});
 new MutationObserver(()=>{if(entered)openGift()}).observe(area,{childList:true});
 replay.onclick=openGift;
})();

// Retain the scroll-drawn stroke. A slower wave travels along the thread itself,
// so the bends and loops move in sequence even while the page is still.
(()=>{
  const lines = new Map();
  const active = new Set();
  let frame = 0;
  function drawThread(path, phase) {
    const original = path.getAttribute('d');
    const trace = path.closest('.court-trace');
    const bead = trace?.querySelector('circle');
    const length = path.getTotalLength();
    const count = Math.ceil(length / 14);
    const samples = Array.from({length: count + 1}, (_, i) => {
      const distance = length * i / count;
      const {x, y} = path.getPointAtLength(distance);
      return {x, y, distance};
    });
    function reset(){
      path.setAttribute('d', original);
      bead?.removeAttribute('cx');
      bead?.removeAttribute('cy');
    }
    function paint(seconds){
      let d = '', lastX, lastY;
      // MotionPath handles the bead's base position. Add only the local ripple.
      const tip = bead ? Math.round((1 - parseFloat(trace.style.strokeDashoffset || '1')) * count) : -1;
      for(let i=0; i<=count; i++){
        const {x, y, distance} = samples[i];
        const wave = distance * .009 - seconds * 1.08 + phase;
        const swell = distance * .014 - seconds * .74 - phase;
        const dx = 9 * Math.cos(wave * .72) + 3 * Math.sin(swell);
        const dy = 10.5 * Math.sin(wave) + 3.4 * Math.sin(swell);
        if(i === tip){
          bead.setAttribute('cx',dx);
          bead.setAttribute('cy',dy);
        }
        const px = x + dx, py = y + dy;
        if(!i) d = 'M'+px+' '+py;
        else d += 'Q'+lastX+' '+lastY+' '+(px+lastX)/2+' '+(py+lastY)/2;
        lastX = px; lastY = py;
      }
      path.setAttribute('d', d+'L'+lastX+' '+lastY);
    }
    return {paint, reset};
  }
  function tick(now){
    for(const line of active) line.paint(now * .001);
    frame = requestAnimationFrame(tick);
  }
  function sync(){
    active.clear();
    if(!document.hidden && !reduceMotion.matches){
      for(const [svg,line] of lines){
        if(line.visible && svg.style.opacity !== '0') active.add(line);
      }
    }
    if(active.size && !frame) frame = requestAnimationFrame(tick);
    if(!active.size){cancelAnimationFrame(frame);frame = 0}
  }
  const observer = new IntersectionObserver(entries=>{
    for(const entry of entries) lines.get(entry.target).visible = entry.isIntersecting;
    sync();
  });
  document.querySelectorAll('.court-trace path').forEach((path,i)=>{
    const svg = path.ownerSVGElement;
    lines.set(svg,drawThread(path,i * 1.7));
    observer.observe(svg);
    if(svg.matches('.court-trace')){
      new MutationObserver(sync).observe(svg,{attributes:true,attributeFilter:['style']});
    }
  });
  document.addEventListener('visibilitychange',sync);
  reduceMotion.addEventListener('change',()=>{
    if(reduceMotion.matches) for(const line of lines.values()) line.reset();
    sync();
  });
})();

// The arrow follows the physical length of each pen stroke. The sun follows
// the rightmost extent of the ink, including when the pen doubles back.
(()=>{
  const dividers=new Map();
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>x*x*(3-2*x);
  function signature(seam){
    const kind=seam.parentElement.id;
    const svg=seam.querySelector('svg'), thread=svg.querySelector('.thread');
    const edge=svg.querySelector('.selvedge'), mark=seam.querySelector('.seam-sun');
    mark.className='signature';
    thread.removeAttribute('pathLength');
    seam.removeAttribute('aria-hidden');
    svg.setAttribute('aria-hidden','true');
    const path=className=>{
      const item=document.createElementNS(svg.namespaceURI,'path');
      item.setAttribute('class',className);
      svg.append(item);
      return item;
    };
    const features=kind==='collection'?['eye','eye wink','smile'].map(name=>{
      const item=path('ink '+name);
      item.setAttribute('pathLength','1');
      return item;
    }):[];
    const tip=path('thread-tip');
    const control=document.createElement('button');
    control.type='button';control.className='draw-again';
    function label(){
      const title=seam.parentElement.querySelector('h2')?.innerText||'Sol de Calçada';
      control.title=local('轻触重绘，拖动金线绘制','Tap to replay or drag to draw','Toque para repetir ou arraste para desenhar');
      control.setAttribute('aria-label',title+' · '+control.title);
    }
    label();document.addEventListener('store:language',label);
    seam.append(control);
    let distance, logoWidth, lead, width, extent, faceAt, motifX, sunFloor, request=0;
    let entered=false, progress=0, gesture=null;
    const duration=kind==='collection'?3550:3260;
    // Invert the timing curve so the pen can resume smoothly after a drag.
    const timeAt=fraction=>.855*(.5-Math.sin(Math.asin(1-2*clamp(fraction))/3));
    function draw(p){
      progress=p;
      const at=ease(clamp(p/.855))*distance;
      const pt=thread.getPointAtLength(at);
      const prev=thread.getPointAtLength(Math.max(0,at-1));
      const angle=Math.atan2(pt.y-prev.y,pt.x-prev.x)*180/Math.PI;
      thread.style.strokeDashoffset=distance-at;
      tip.setAttribute('transform','translate('+pt.x+' '+pt.y+') rotate('+angle+')');
      const x=Math.max(pt.x,extent[Math.floor(at/3)]);
      const sunY=Math.max(pt.y,sunFloor);
      mark.style.transform='translate3d('+(x+lead-logoWidth/2)+'px,'+(sunY-logoWidth*.12)+'px,0)';
      const letters=ease(clamp((p-.845)/.155));
      mark.style.setProperty('--letters',letters);
      mark.style.opacity=tip.style.opacity=Math.min(1,p*11);
      features.forEach((item,i)=>{
        const ink=clamp((p-faceAt-i*.047)/(i===2 ? .128 : .042));
        item.style.strokeDashoffset=1-ink;
        item.style.opacity=ink>0?1:0;
      });
      seam.classList.toggle('drawn',p===1);
    }
    function layout(){
      const w=seam.clientWidth,h=seam.clientHeight;
      if(!w || !h)return;
      logoWidth=mark.offsetWidth;
      const gutter=parseFloat(getComputedStyle(mark).marginRight);
      lead=logoWidth*.14+Math.max(10,logoWidth*.095);
      sunFloor=h*.335+logoWidth*.12;
      const line=width=w-gutter-logoWidth/2-lead;
      svg.setAttribute('viewBox','0 0 '+w+' '+h);
      edge.setAttribute('d',`M0 0H${w}V${h*.21} Q${w*.76} ${h*.42} ${w*.51} ${h*.22}T0 ${h*.21}Z`);
      const xy=(x,y)=>line*x+' '+h*y;
      let stroke,faceEnd;
      if(kind==='collection'){
        // Draw a round loop from its lower tangent, then paint the eyes and grin.
        const x=motifX=line*.36, y=h*.594, r=h*.233;
        const point=(a,b)=>[x+a*r,y+b*r].join(' ');
        stroke=`M-3 ${h*.52} C${xy(.15,.18)} ${xy(.20,.827)} ${point(0,1)}
          A${r} ${r} 0 1 0 ${point(0,-1)} A${r} ${r} 0 1 0 ${point(0,1)}`;
        thread.setAttribute('d',stroke);
        faceEnd=thread.getTotalLength();
        stroke+=` C${xy(.535,.827)} ${xy(.51,.333)} ${xy(.70,.52)}
          S${xy(.862,.68)} ${xy(1,.585)}`;
        for(const [i,s] of [-.31,.31].entries()){
          features[i].setAttribute('d',`M${point(s,-.33)} l0 ${r*.217}`);
        }
        features[2].setAttribute('d',`M${point(-.475,.18)} C${point(-.30,.66)} ${point(.30,.66)} ${point(.475,.18)}`);
      }else if(kind==='presentes'){
        // Keep the original gift ribbon flourish.
        stroke=`M-3 ${h*.49} C${xy(.07,.31)} ${xy(.205,.74)} ${xy(.138,.80)}
          C${xy(.087,.85)} ${xy(.119,.405)} ${xy(.218,.505)}
          S${xy(.406,.89)} ${xy(.57,.612)}
          S${xy(.818,.45)} ${xy(.912,.541)}
          Q${xy(.957,.585)} ${xy(1,.585)}`;
      }else{
        // A hand-drawn heart sits near the right end of the packaging ribbon.
        const x=line*.646, y=h*.574;
        const point=(a,b)=>[x+a*h,y+b*h].join(' ');
        stroke=`M-3 ${h*.62} C${xy(.21,1.05)} ${xy(.22,.205)} ${xy(.411,.496)}
          C${xy(.496,.63)} ${point(-.30,.43)} ${point(0,.25)}
          C${point(.48,-.015)} ${point(.157,-.325)} ${point(0,-.089)}
          C${point(-.14,-.36)} ${point(-.45,-.036)} ${point(0,.25)}
          C${point(.29,.427)} ${xy(.835,.278)} ${xy(1,.585)}`;
      }
      thread.setAttribute('d',stroke);
      const a=w<760?7:9;
      tip.setAttribute('d',`M${-a} ${-a*.63}L0 0 ${-a} ${a*.63}`);
      distance=thread.getTotalLength();
      thread.style.strokeDasharray=distance+' '+(distance+2);
      if(faceEnd)faceAt=timeAt(faceEnd/distance);
      extent=[];
      let right=-Infinity;
      for(let d=0;d<=distance;d+=3){
        right=Math.max(right,thread.getPointAtLength(d).x);
        extent.push(right);
      }
      draw(progress);
    }
    function cancel(){
      cancelAnimationFrame(request);request=0;
    }
    function play(from=0){
      cancel();
      if(reduceMotion.matches){draw(1);return}
      let start;
      function frame(now){
        start??=now;
        const p=Math.min(1,from+(now-start)/duration);
        draw(p);
        if(p<1)request=requestAnimationFrame(frame);
      }
      request=requestAnimationFrame(frame);
    }
    // Keep vertical touch gestures available to the browser. A horizontal drag
    // gives the visitor control of the ink. Releasing finishes the signature.
    control.addEventListener('pointerdown',e=>{
      if(e.button!==0 || !e.isPrimary)return;
      gesture={id:e.pointerId,x:e.clientX,y:e.clientY,left:seam.getBoundingClientRect().left,drag:false};
      control.setPointerCapture(e.pointerId);
    });
    control.addEventListener('pointermove',e=>{
      if(!gesture){
        if(features.length && progress===1){
          seam.classList.toggle('over-smile',Math.abs(e.offsetX-motifX)<45);
        }
        return;
      }
      if(gesture.id!==e.pointerId)return;
      if(!gesture.drag){
        const dx=Math.abs(e.clientX-gesture.x);
        if(dx<6 || dx<Math.abs(e.clientY-gesture.y))return;
        cancel();gesture.drag=true;
      }
      // Include some arc length so loops can be traced in both directions
      // without the pen skipping ahead when the path turns left.
      const x=e.clientX-gesture.left;
      let low=0, high=extent.length;
      while(low<high){
        const mid=(low+high)>>1;
        const position=.74*extent[mid]+.26*width*(mid*3/distance);
        if(position<x)low=mid+1;
        else high=mid;
      }
      draw(timeAt(low*3/distance));
    });
    control.onpointerleave=()=>seam.classList.remove('over-smile');
    let suppressClick=false;
    function release(e){
      if(gesture?.id!==e.pointerId)return;
      suppressClick=gesture.drag;
      if(gesture.drag&&entered)play(progress);
      gesture=null;
    }
    control.onpointerup=control.onpointercancel=control.onlostpointercapture=release;
    control.onclick=e=>{
      if(!suppressClick||e.detail===0)play();
      suppressClick=false;
    };
    function visibility(entry){
      if(!entry.isIntersecting){
        entered=false;gesture=null;cancel();draw(reduceMotion.matches?1:0);
      }else if(!entered && entry.intersectionRatio>=.3){
        entered=true;
        if(!reduceMotion.matches)play();
      }
    }
    function motionChange(){
      cancel();gesture=null;control.hidden=reduceMotion.matches;
      draw(entered||reduceMotion.matches?1:0);
    }
    control.hidden=reduceMotion.matches;
    if(reduceMotion.matches)progress=1;
    layout();
    new ResizeObserver(layout).observe(seam);
    return {visibility,motionChange};
  }
  const io=new IntersectionObserver(entries=>{
    for(const e of entries)dividers.get(e.target).visibility(e);
  },{threshold:[0,.3]});
  document.querySelectorAll('.draw-signatures .seam').forEach(seam=>{
    dividers.set(seam,signature(seam));io.observe(seam);
  });
  reduceMotion.addEventListener('change',()=>dividers.forEach(d=>d.motionChange()));
})();
