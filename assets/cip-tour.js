(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const canvas = get('cip-scene');
  const context = canvas.getContext('2d');
  if (!context || typeof createCipModel !== 'function') return;
  const render = createCipModel();
  const buttons = [...document.querySelectorAll('.stops button')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value,low,high) => Math.max(low,Math.min(high,value));
  const views = [
    {
      title:'The plant concept',
      body:'VAA is designing a carbon-in-pulp system that our team could build in sections and assemble on site.',
      yaw:-0.43, tilt:0.53, centre:[0,1.08,0], zoom:1
    },
    {
      title:'Repeatable modules',
      body:'Repeating the same basic sections could reduce custom fabrication. The enclosed forms illustrate the modular approach.',
      yaw:0.34, tilt:0.42, centre:[0,1.65,0], zoom:1.59
    },
    {
      title:'Access for the crew',
      body:'The stairs and raised walkway illustrate how a crew could reach the modules for inspection and maintenance.',
      yaw:0.68, tilt:0.29, centre:[3.7,1.22,2.25], zoom:2.03
    },
    {
      title:'Assembly on site',
      body:'Building sections off site could simplify installation in remote locations. The arrangement would depend on the site and the material to be treated.',
      yaw:-0.08, tilt:1.26, centre:[0,0.9,0], zoom:1.02
    }
  ];
  let camera={...views[0]};
  let current=0, frame=0, playTimer=0, sharpenTimer=0;
  let drag=null, pixels;
  function draw(moving=false) {
    const width=canvas.clientWidth, height=canvas.clientHeight;
    if (!width || !height) return;
    // Use a smaller buffer during movement, then resolve fine edges at rest.
    const ratio=moving ? Math.min(1.5,640/width) : Math.min(2.3,1950/width);
    const w=Math.round(width*ratio), h=Math.round(height*ratio);
    if (!pixels || pixels.width!==w || pixels.height!==h) {
      canvas.width=w;
      canvas.height=h;
      pixels=context.createImageData(w,h);
    }
    render(pixels.data,w,h,camera);
    context.putImageData(pixels,0,0);
  }
  function pause() {
    clearTimeout(playTimer);
    playTimer=0;
    get('play').textContent=current===views.length-1 ? 'Restart tour' : 'Play tour';
  }
  function interrupt() {
    cancelAnimationFrame(frame);
    clearTimeout(sharpenTimer);
  }
  function show(index) {
    interrupt();
    current=index;
    const target=views[index];
    const start=camera;
    const turn=Math.atan2(Math.sin(target.yaw-start.yaw),Math.cos(target.yaw-start.yaw));
    const began=performance.now();
    get('stop-title').textContent=target.title;
    get('stop-body').textContent=target.body;
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    function animate(now) {
      const t=reducedMotion.matches ? 1 : clamp((now-began)/850,0,1);
      const ease=t*t*(3-2*t);
      const blend=(a,b)=>a+(b-a)*ease;
      camera={
        centre:start.centre.map((v,i)=>blend(v,target.centre[i])),
        yaw:start.yaw+turn*ease,
        tilt:blend(start.tilt,target.tilt),
        zoom:blend(start.zoom,target.zoom)
      };
      draw(t<1);
      if (t<1) frame=requestAnimationFrame(animate);
    }
    frame=requestAnimationFrame(animate);
  }
  function select(index) {
    show(index);
    pause();
  }
  function advance() {
    if (current===views.length-1) return pause();
    show(current+1);
    playTimer=setTimeout(advance,5800);
  }
  get('play').addEventListener('click',()=>{
    if (playTimer) return pause();
    if (current===views.length-1) show(0);
    get('play').textContent='Pause tour';
    playTimer=setTimeout(advance,2600);
  });
  buttons.forEach((button,i)=>button.addEventListener('click',()=>select(i)));
  get('reset').addEventListener('click',()=>select(0));
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) pause(); });

  function adjust(yaw,tilt,zoom=1) {
    pause();
    interrupt();
    camera.yaw+=yaw;
    camera.tilt=clamp(camera.tilt+tilt,0.16,1.42);
    camera.zoom=clamp(camera.zoom*zoom,0.72,2.8);
    frame=requestAnimationFrame(()=>draw(true));
    sharpenTimer=setTimeout(()=>draw(),145);
  }
  get('left').addEventListener('click',()=>adjust(-0.28,0));
  get('right').addEventListener('click',()=>adjust(0.28,0));
  get('closer').addEventListener('click',()=>adjust(0,0,1.2));
  get('wider').addEventListener('click',()=>adjust(0,0,1/1.2));
  canvas.addEventListener('keydown',event=>{
    const keys={ArrowLeft:[-0.2,0],ArrowRight:[0.2,0],ArrowUp:[0,0.1],ArrowDown:[0,-0.1],
      '+':[0,0,1.2],'=':[0,0,1.2],'-':[0,0,1/1.2]};
    if (event.key==='Home') select(0);
    else if (Object.hasOwn(keys,event.key)) adjust(...keys[event.key]);
    else return;
    event.preventDefault();
  });
  canvas.addEventListener('pointerdown',event=>{
    if (!event.isPrimary || event.button!==0) return;
    canvas.setPointerCapture(event.pointerId);
    drag={x:event.clientX,y:event.clientY};
  });
  canvas.addEventListener('pointermove',event=>{
    if (!event.isPrimary || !drag) return;
    adjust((event.clientX-drag.x)*0.009,(event.clientY-drag.y)*0.008);
    drag={x:event.clientX,y:event.clientY};
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});
  get('viewer').hidden=false;
  draw();
  get('poster').hidden=true;
  window.addEventListener('resize',()=>draw());
})();
