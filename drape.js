// Cloth simulation for the hanging display only.
function integrate(cloth,clock,dt,spin,wind){

  for (const {g,nx,ny,rest,vel,forces} of cloth){
    const p=g.attributes.position.array, stride=3*(nx+1);
    for(let j=1;j<=ny;j++){
      const v=j/ny;
      for(let i=0;i<=nx;i++){
        const k=j*stride+3*i,phase=.28*i+clock*3-4*v;
        for(let axis=0;axis<3;axis++){
          const a=k+axis,def=p[a]-rest[a];
          let bend=p[a-stride]-rest[a-stride]-def;
          if(j<ny)bend+=p[a+stride]-rest[a+stride]-def;
          if(i) bend+=p[a-3]-rest[a-3]-def;
          if(i<nx)bend+=p[a+3]-rest[a+3]-def;
          const air=axis===0?.63*Math.sin(clock*2-3*v)-spin:axis===1?.128*Math.sin(phase):.19+.36*Math.cos(phase);
          forces[a]=330*bend-(95-49*v)*def-7*vel[a]+v*v*(wind?air:axis===0?-spin:0);
        }
      }
    }
    for(let a=stride;a<p.length;a++){
      vel[a]+=dt*forces[a];
      p[a]+=dt*vel[a];
      if(a%3===2&&p[a]<rest[a]-.002){p[a]=rest[a]-.002;vel[a]=0}
    }
  }
}

// One travelling WebGL canvas on the active hanger. The other scarves retain
// their printed stills. Both views share the spring solver and source artwork.
function buildRail(){
  const T=THREE,renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  const canvas=renderer.domElement;
  canvas.className='moving-fabric';
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-.62,.62,.55,-.55,.1,8);
  cam.position.z=4;
  const light=new T.DirectionalLight('#fffaec',2.01);
  light.position.set(-4,3,5);
  scene.add(new T.HemisphereLight(0xfff7ef,0xffeed5,1.65),light);
  let cloth,mesh,active,started=0,previous,raf,push=0;
  const maps=new Map();
  const observer=new ResizeObserver(resize);
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide});
  function resize(){
    if(!active?.isConnected)return;
    const el=active.querySelector('.cloth');
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.setSize(Math.max(1,el.offsetWidth*1.24),Math.max(1,el.offsetHeight*1.1),false);
    wake();
  }
  function paint(now){
    raf=0;
    if(!active?.isConnected||document.hidden||studio.open||panel.open||reduceMotion.matches)return;
    const delta=Math.min((now-previous)*.001||.01,.04),steps=Math.ceil(delta*100);
    previous=now;
    const time=now/1000;
    const impulse=push+Math.sin(time*2.9)*1.65;
    push*=.89;
    for(let i=0;i<steps;i++)integrate([cloth],time,delta/steps,impulse,true);
    cloth.g.attributes.position.needsUpdate=true;
    cloth.g.computeVertexNormals();
    renderer.render(scene,cam);
    if(mat.map.image && !canvas.isConnected)active.querySelector('.drape').append(canvas);
    if(now-started<3200)raf=requestAnimationFrame(paint);
  }
  function wake(amount=0){
    if(!active)return;
    if(typeof amount==='number')push+=Math.max(-1,Math.min(1,amount));
    started=performance.now();
    if(!raf)raf=requestAnimationFrame(paint);
  }
  function attach(el){
    if(el===active)return;
    observer.disconnect();
    canvas.remove();
    if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh=null}
    active=el;
    if(!el)return;
    const id=el.dataset.id;
    if(!maps.has(id)){
      const texture=new T.TextureLoader().load(asset(id,'print'),()=>wake());
      texture.colorSpace=T.SRGBColorSpace;
      maps.set(id,texture);
    }
    mat.map=maps.get(id);
    const [x,y,w,h]=printBounds[id].map(n=>n/100);
    const g=new T.PlaneGeometry(1,1,32,28),pos=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<pos.count;i++){
      const s=uv.getX(i),v=1-uv.getY(i),u=id==='garoa'?.5+(s-.5)*(1-.995*v):s;
      const t=2*Math.PI*(u+.012*v);
      const fold=.011*Math.sin(5*t)+.005*Math.sin(9*t+v);
      pos.setXYZ(i,u-.5,.5-v-.021*Math.cos(Math.PI*(u-.5))**10*(1-.6*v),fold);
      uv.setXY(i,x+u*w,1-y-v*h);
    }
    const rest=pos.array.slice();
    cloth={g,nx:32,ny:28,rest,vel:new Float32Array(rest.length),forces:new Float32Array(rest.length)};
    mesh=new T.Mesh(g,mat);
    scene.add(mesh);
    push=3;
    observer.observe(el.querySelector('.cloth'));
    resize();
  }
  return {wake,attach};
}
