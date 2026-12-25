// Use the original board at full resolution. At 100%, both hems must fit.
(() => {
  const viewer=document.querySelector('#loupe');
  const field=viewer.querySelector('.loupe-field');
  const frame=field.querySelector('span'), image=field.querySelector('img');
  const smaller=viewer.querySelector('[data-loupe=out]'), larger=viewer.querySelector('[data-loupe=in]');
  const fingers=new Map();
  let zoom=1,x=0,y=0,w=0,h=0,port,drag,pinch,moved,source;
  let ignoreUntil=0;
  const limit=(n,absolute)=>Math.min(absolute,Math.max(-absolute,n));
  function draw(){
    if(!port)return;
    x=limit(x,Math.max(0,(w*zoom-port.width)/2+14));
    y=limit(y,Math.max(0,(h*zoom-port.height)/2+14));
    frame.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+zoom+')';
    field.classList.toggle('enlarged',zoom>1);
    field.setAttribute('aria-label',t(zoom>1?'zoomOut':'zoomIn'));
    smaller.disabled=zoom===1;
    larger.disabled=zoom===4;
    viewer.querySelector('output').textContent=Math.round(zoom*100)+'%';
  }
  function layout(){
    if(!viewer.open||!image.naturalWidth||!image.complete)return;
    port=field.getBoundingClientRect();
    // Several winter boards include part of the adjacent portrait; keep it off canvas.
    const crops={neblina:[.12,0,.56,1],serra:[.04,0,.85,1],frevo:[0,.214,1,.55],garoa:[0,.36,1,.49]};
    const [left,top,width,height]=crops[source]||[0,0,1,1];
    const rw=image.naturalWidth*width,rh=image.naturalHeight*height;
    const fit=Math.min((port.width-36)/rw,(port.height-20)/rh);
    w=rw*fit;h=rh*fit;
    frame.style.width=w+'px';frame.style.height=h+'px';
    image.style.cssText='width:'+100/width+'%;height:'+100/height+'%;left:'+(-left*100/width)+'%;top:'+(-top*100/height)+'%';
    frame.style.visibility='visible';
    draw();
  }
  function change(next,cx,cy){
    if(!port)return;
    next=Math.min(4,Math.max(1,next));
    const anchorX=cx==null?0:cx-port.x-port.width/2;
    const anchorY=cy==null?0:cy-port.y-port.height/2;
    const ratio=next/zoom;
    x=next===1?0:anchorX-(anchorX-x)*ratio;
    y=next===1?0:anchorY-(anchorY-y)*ratio;
    zoom=next;draw();
  }
  panel.addEventListener('click',e=>{
    const el=e.target.closest('.inspect-print');
    if(!el||!currentProduct)return;
    source=productView==='flat'?currentProduct.id:'';
    const photo=el.querySelector('img.detail-photo');
    viewer.querySelector('h2').textContent=currentProduct.name;
    image.alt=photo?.alt||currentProduct.name+' · '+t('flat');
    frame.style.visibility='hidden';
    image.src=photo?.src||asset(currentProduct.id,'print');
    zoom=1;x=0;y=0;port=null;ignoreUntil=0;
    viewer.showModal();
    layout();
  });
  image.addEventListener('load',layout);
  new ResizeObserver(layout).observe(field);
  viewer.addEventListener('close',()=>{
    fingers.clear();port=null;drag=pinch=null;
  });
  viewer.querySelector('[data-loupe=close]').onclick=()=>viewer.close();
  smaller.onclick=()=>change(zoom/1.6);
  larger.onclick=()=>change(zoom*1.6);
  field.addEventListener('click',e=>{
    if(e.detail&&performance.now()<ignoreUntil)return;
    change(zoom>1?1:2.45,e.detail?e.clientX:null,e.detail?e.clientY:null);
  });
  const measure=()=>{
    const [a,b]=[...fingers.values()];
    return {distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2};
  };
  field.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    field.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fingers.size===1){drag={x:x-e.clientX,y:y-e.clientY};moved=false}
    if(fingers.size===2){pinch=measure();moved=true}
    field.classList.add('holding');
  });
  field.addEventListener('pointermove',e=>{
    if(!port||!fingers.has(e.pointerId))return;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fingers.size>=2&&pinch){
      const pair=measure();
      x+=pair.x-pinch.x;y+=pair.y-pinch.y;
      change(zoom*pair.distance/pinch.distance,pair.x,pair.y);
      pinch=pair;return;
    }
    if(zoom<=1||!drag)return;
    const nx=e.clientX+drag.x,ny=e.clientY+drag.y;
    if(!moved&&Math.hypot(nx-x,ny-y)<4)return;
    moved=true;
    x=nx;y=ny;draw();
  });
  function release(e){
    if(!fingers.delete(e.pointerId))return;
    if(moved)ignoreUntil=performance.now()+250;
    if(fingers.size===1){
      const a=fingers.values().next().value;
      drag={x:x-a.x,y:y-a.y};pinch=null;
    }
    if(!fingers.size){field.classList.remove('holding');drag=null}
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(name,release);
  viewer.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const keys={ArrowUp:[0,58],ArrowDown:[0,-58],ArrowLeft:[58,0],ArrowRight:[-58,0]};
    if(Object.hasOwn(keys,e.key)&&zoom>1){
      e.preventDefault();const [dx,dy]=keys[e.key];x+=dx;y+=dy;draw();
    }else if(['+','=','-','0'].includes(e.key)){
      e.preventDefault();change(e.key==='0'?1:e.key==='-'?zoom/1.6:zoom*1.6);
    }
  };
})();
