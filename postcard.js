// Two illustrated sheets, with the cloth itself as postage. All writing and
// image composition stay in this tab. Only an explicit save creates a file.
(() => {
  const $=selector=>document.querySelector(selector);
  const dialog=$('#postcard'), preview=$('.post-pile canvas'), proof=$('#post-proof');
  const places=$('.post-places'), download=$('[data-save-card]'), status=$('#paper-status');
  const inputs=['to','words','sign'].map(id=>$('#card-'+id));
  const images=new Map(), sequences=new WeakMap();
  const ink='#572131';
  let current=1, touched=false, hasScene=false, dirty=true, inView=false, ready=false;
  const defaults=()=>[
    local('亲爱的妈妈，','Dear Mum,','Mãe,'),
    local('我看到这些颜色，就想起了你。捎一小片风景回家，等见面时再讲给你听。','I saw these colours and thought of you. A little piece of this place, until I can tell you all about it.','Vi essas cores e lembrei de você. Levo um pedacinho daqui até poder te contar tudo de perto.'),
    local('想你。','Com saudade','Com saudade')
  ];
  function load(src){
    if(!images.has(src)){
      const img=new Image();
      img.src='assets/'+src;
      images.set(src,img.decode().then(()=>img).catch(error=>{images.delete(src);throw error}));
    }
    return images.get(src);
  }
  function arc(ctx,text,r,start,end) {
    const chars=Array.from(text);
    for(let i=0;i<chars.length;i++){
      const l=start+(end-start)*(i/(chars.length-1));
      ctx.save();
      ctx.rotate(l);
      ctx.translate(0,-r);
      if(start>end)ctx.rotate(Math.PI);
      ctx.fillText(chars[i],0,0);
      ctx.restore();
    }
  }
  function stamp(ctx,index,sun,cloth){
    const item=products[index];
    ctx.save();
    ctx.translate(1360,136);ctx.rotate(.065);
    ctx.fillStyle='#fffaf0';
    ctx.shadowColor='#33141560';ctx.shadowOffsetX=2;ctx.shadowOffsetY=5;ctx.shadowBlur=8;
    ctx.beginPath();ctx.rect(-84,-90,168,180);
    for(let x=-78;x<84;x+=12){
      for(const y of [-90,90]) {ctx.moveTo(x+3.2,y);ctx.arc(x,y,3.2,0,Math.PI*2)}
    }
    for(let y=-84;y<90;y+=12){
      for(const x of [-84,84]) {ctx.moveTo(x+3.2,y);ctx.arc(x,y,3.2,0,Math.PI*2)}
    }
    ctx.fill('evenodd');
    ctx.shadowColor='transparent';
    const [,,x,y,w,h]=fabricCrops[item.id];
    ctx.drawImage(cloth,x,y,w,h,-69,-75,138,131);
    ctx.fillStyle=ink;ctx.textAlign='center';ctx.font='17px SolWork, sans-serif';
    ctx.fillText('BRASIL    •    '+ordinal(index),0,77);
    ctx.restore();
    ctx.save();
    ctx.translate(1206,144);ctx.rotate(-.23);ctx.lineWidth=2.6;ctx.globalAlpha=.79;
    ctx.strokeStyle=ctx.fillStyle=ink;
    for(const r of [54,88]){
      ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.stroke();
    }
    ctx.textAlign='center';ctx.font='500 17px SolWork, sans-serif';
    arc(ctx,plates[item.id].stamp.toUpperCase(),66,-1.01,1.01);
    arc(ctx,'BRASIL',78,Math.PI+.76,Math.PI-.76);
    for(const x of [-71,71]){
      ctx.beginPath();ctx.arc(x,0,3,0,2*Math.PI);ctx.fill();
    }
    ctx.drawImage(sun,-38,-32,76,66);
    ctx.globalAlpha=.65;
    for(let y=-21;y<36;y+=14){
      ctx.beginPath();ctx.moveTo(62,y);ctx.bezierCurveTo(113,y-26,140,y+30,201,y-2);ctx.stroke();
    }
    ctx.restore();
  }
  // Break long words and uninterrupted Chinese copy on grapheme boundaries.
  function wrap(ctx,text,limit){
    const parts=text.trim().replace(/\s+/g,' ').split(' ');
    const lines=[];
    let line='';
    for(const part of parts){
      const next=(line?line+' ':'')+part;
      if(ctx.measureText(next).width<=limit){line=next;continue}
      if(line)lines.push(line);
      line='';
      const units=typeof Intl.Segmenter==='function'?
        Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(part),s=>s.segment):Array.from(part);
      for(const ch of units){
        if(line&&ctx.measureText(line+ch).width>limit){lines.push(line);line=''}
        line+=ch;
      }
    }
    if(line)lines.push(line);
    return lines;
  }
  function compose(canvas,index,fields,resources){
    const [sheet,cloth,sun,logo,grain]=resources;
    const ctx=canvas.getContext('2d');
    ctx.save();
    ctx.scale(canvas.width/1600,canvas.height/1000);
    ctx.imageSmoothingQuality='high';
    ctx.fillStyle='#fcf0d6';ctx.fillRect(0,0,1600,1000);
    const i=index%4;
    const w=sheet.naturalWidth/2,h=sheet.naturalHeight/2;
    ctx.drawImage(sheet,(i%2)*w+8,Math.floor(i/2)*h+8,w-16,h-16,30,30,705,940);
    ctx.fillStyle=ink;
    ctx.drawImage(logo,800,74,210,108);
    stamp(ctx,index,sun,cloth);
    const [to,message,sign]=fields;
    ctx.fillStyle=ink;
    ctx.textAlign='left';
    const cjk=/[\u3000-\u9fff]/.test(fields.join(''));
    const handwriting=cjk?'"Kaiti SC",STKaiti,serif':'Poente, Georgia, serif';
    const body=cjk?'"Kaiti SC",STKaiti,serif':'"Snell Roundhand","Segoe Print","Bradley Hand",Georgia,serif';
    ctx.font=(cjk?49:69)+'px '+handwriting;
    ctx.fillText(to,802,350,710);
    let size=cjk?43:56, lines=[];
    for(;size>=19;size--){
      ctx.font=size+'px '+body;
      lines=wrap(ctx,message,698);
      if(lines.length<=5&&lines.length*size*1.45<=345)break;
    }
    const leading=Math.min(92,Math.max(57,size*1.5));
    ctx.save();
    for(let row=0;row<Math.max(3,lines.length);row++){
      const y=430+leading*row;
      ctx.strokeStyle='#9f716065';ctx.lineWidth=1.1;
      ctx.beginPath();ctx.moveTo(802,y+18);ctx.lineTo(1500,y+18);ctx.stroke();
      if(lines[row])ctx.fillText(lines[row],803,y,696);
    }
    ctx.restore();
    if(sign){
      ctx.font=(cjk?41:56)+'px '+body;
      ctx.fillText(sign,804,805,668);
      const under=Math.min(ctx.measureText(sign).width,668);
      ctx.save();ctx.translate(805,821);ctx.scale(under/190,1);ctx.lineWidth=3.1;ctx.strokeStyle='#c37539';
      ctx.beginPath();ctx.moveTo(0,4);ctx.quadraticCurveTo(67,-9,166,-1);
      ctx.bezierCurveTo(183,0,169,2,132,8);ctx.stroke();ctx.restore();
    }
    ctx.strokeStyle='#6a343e8c';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(802,893);ctx.lineTo(1500,893);ctx.stroke();
    ctx.font='24px SolWork, sans-serif';
    ctx.fillText(products[index].name,802,939);
    ctx.textAlign='right';ctx.fillText(plates[products[index].id].stamp+'   /   Brasil',1500,939,355);
    if(grain){
      // Rasterise our own paper tile before repeating it. WebKit marks a
      // pattern made directly from a filtered SVG as unsafe to export.
      const tile=document.createElement('canvas');
      tile.width=grain.naturalWidth;tile.height=grain.naturalHeight;
      tile.getContext('2d').drawImage(grain,0,0);
      ctx.globalCompositeOperation='multiply';ctx.globalAlpha=.16;
      ctx.fillStyle=ctx.createPattern(tile,'repeat');ctx.fillRect(0,0,1600,1000);
    }
    ctx.restore();
    canvas.setAttribute('aria-label',[products[index].name,...fields].join(' · '));
  }
  async function render(canvas,index,fields){
    const generation=(sequences.get(canvas)||0)+1;
    sequences.set(canvas,generation);
    const product=products[index],editing=canvas===proof;
    if(editing){download.disabled=true;status.textContent=''}
    try {
      await document.fonts.ready;
      const resources=await Promise.all([load('post-'+product.season+'.webp'),load(product.id+'-print.webp'),
        load('sign.svg'),load('sol-logo.svg'),load('paper.svg').catch(()=>null)]);
      if(sequences.get(canvas)!==generation)return;
      compose(canvas,index,fields,resources);
      if(editing)download.disabled=false;
    }catch(error){
      if(editing)status.textContent=t('saveError');
      if(!editing)canvas.closest('.post-pile').classList.add('art-fallback');
    }
  }
  function drawPile(){
    dirty=true;
    if(!inView)return;
    dirty=false;
    render(preview,kitSeason==='winter'?7:1,defaults());
  }
  const watcher=new IntersectionObserver(entries=>{
    inView=entries[0].isIntersecting;
    if(inView&&dirty)drawPile();
  },{rootMargin:'600px 0px'});
  watcher.observe(preview);
  document.addEventListener('store:language',drawPile);
  document.addEventListener('store:featured',drawPile);
  document.querySelectorAll('[data-kit-season]').forEach(b=>b.addEventListener('click',()=>requestAnimationFrame(drawPile)));
  function refresh(){
    const item=products[current];
    $('#card-place').textContent=item.name+' · '+placeName(item);
    $('#card-count').textContent=ordinal(current)+' / 08';
    $('#post-limit').textContent=inputs[1].value.length+' / 120';
    [...places.children].forEach((b,i)=>{
      b.setAttribute('aria-label',products[i].name+' · '+placeName(products[i]));
      b.setAttribute('aria-pressed',String(current===i));
    });
    render(proof,current,inputs.map(node=>node.value.trim()));
  }
  function reset(){
    defaults().forEach((str,i)=>inputs[i].value=str);
    touched=false;
  }
  function open(id){
    if(!ready){
      for(let i=0;i<products.length;i++){
        const button=document.createElement('button');
        button.type='button';
        button.style.background=stampArt(i);
        button.onclick=()=>{current=i;refresh()};
        places.append(button);
      }
      ready=true;
    }
    const source=id==='kit'?kitPicks[Number(panel.querySelector('[data-slot][aria-pressed=true]')?.dataset.slot)||0].id:id;
    if(source==='featured'){
      if(!hasScene)current=kitSeason==='winter'?7:1;
    } else current=Math.max(0,products.findIndex(p=>p.id===source));
    hasScene=true;
    if(!touched)reset();
    dialog.showModal();
    dialog.scrollTop=0;syncWalk();refresh();
  }
  document.addEventListener('click',event=>{
    const link=event.target.closest('button[data-card]');
    if(link)open(link.dataset.card);
  });
  for(const field of inputs){
    field.addEventListener('input',()=>{touched=true;refresh()});
  }
  dialog.querySelector('[data-clear-card]').onclick=()=>{reset();refresh();inputs[0].focus()};
  dialog.querySelector('[data-post-close]').onclick=()=>dialog.close();
  dialog.addEventListener('close',syncWalk);
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
  download.onclick=()=>{
    try{
      const link=document.createElement('a');
      link.href=proof.toDataURL('image/jpeg',.95);
      link.download='Sol-de-Calcada-'+products[current].id+'.jpg';
      document.body.append(link);
      link.click();link.remove();
    }catch{status.textContent=t('saveError')}
  };
})();
