// Illustrative geometry in arbitrary drawing units. No survey or operating data.
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const canvas = document.querySelector('.viewer canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const stops = [...document.querySelectorAll('.stops button')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const places = [
    ['The proposed supply line', 'Follow the blue line from the bore to the project site. Choose a stop to see its role in the plan.'],
    ['Bore', 'The bore would supply water for the proposed campaign. Water would enter the line here and travel towards the first booster station.'],
    ['First booster station', 'The concept divides the long transfer into shorter sections. The first station would help move water onwards from the bore.'],
    ['Second booster station', 'A second pumping stage would support the middle of the route. The model groups the equipment to show the role of each station.'],
    ['Third booster station', 'The final booster would move water towards the storage vat at the project site. The station positions shown here are illustrative.'],
    ['Water storage vat', 'The proposed vat would store incoming bore water at the project site. The separate leaching equipment is outside this model.']
  ];
  const lerp = (a,b,t) => a+(b-a)*t;
  const clamp = (v,a,b) => Math.min(b,Math.max(a,v));
  const ground = (x,z) => .22*Math.sin(x*.63+z*.19)+.14*Math.cos(z*.91+x*.24)+.16*Math.sin(x*.28-z*.72)+.03*x;
  const path = x => Math.sin(x*.53)*1.3-.32*Math.cos(x*.8);
  const sites = [-11,-5.5,0,5.5,11].map((x,i) => ({
    x, z:path(x), y:ground(x,path(x))+.17, name:['Bore','1','2','3','Vat'][i]
  }));
  let seed = 73;
  function random() { seed = seed*16807 % 2147483647; return seed/2147483647; }
  const terrain = [], shapes = [], shrubs = [], platforms = [], shadows = [];
  // Coordinates use x and z on the ground plane, y as height.
  function face(list, vertices, fill) {
    const centre = [0,1,2].map(k => vertices.reduce((n,p) => n+p[k],0)/vertices.length);
    list.push({vertices,fill,centre});
  }
  function solid(list,lower,upper,top,sides) {
    for (let k=0;k<lower.length;k++) {
      const j=(k+1)%lower.length;
      face(list,[lower[k],lower[j],upper[j],upper[k]],sides[k%sides.length]);
    }
    face(list,upper,top);
  }
  function block(x,y,z,w,h,d,top,light,dark,list=shapes) {
    const ring = a => [[x-w,a,z-d],[x+w,a,z-d],[x+w,a,z+d],[x-w,a,z+d]];
    solid(list,ring(y),ring(y+h),top,[dark,light,dark,light]);
  }
  function cylinder(x,y,z,r,h,top,colour) {
    const ring = a => Array.from({length:20},(_,i) =>
      [x+r*Math.cos(i*Math.PI/10),a,z+r*Math.sin(i*Math.PI/10)]);
    solid(shapes,ring(y),ring(y+h),top,Array.from({length:20},(_,i)=>
      'hsl('+colour+' 12% '+(55+17*Math.cos((i+5)*Math.PI/10))+'%)'));
  }
  const groundPoint = (x,z) => [x,ground(x,z),z];
  for (let x=-13;x<13;x++) for(let z=-5;z<5;z++) {
    const a=groundPoint(x,z), b=groundPoint(x+1,z), c=groundPoint(x+1,z+1), d=groundPoint(x,z+1);
    const shade=53+random()*4+(a[1]-c[1])*22;
    face(terrain,[a,b,c],'hsl(29 42% '+shade+'%)');
    face(terrain,[a,c,d],'hsl(31 43% '+(shade+3)+'%)');
    for(const [p,q] of [[a,b],[b,c],[c,d],[d,a]]) {
      if ((p[0]===q[0] && Math.abs(p[0])===13) || (p[2]===q[2] && Math.abs(p[2])===5)) {
        face(terrain,[p,q,[q[0],-1.55,q[2]],[p[0],-1.55,p[2]]],p[0]===q[0]?'#814c34':'#995f42');
      }
    }
  }
  for(let i=0;i<190;i++) {
    const x=random()*25-12.5, z=random()*9.4-4.7;
    if(Math.abs(z-path(x))<1.6) continue;
    const y=ground(x,z), r=.08+random()*.23;
    const base=[[x-r,y,z],[x,y,z+r],[x+r,y,z],[x,y,z-r]];
    shadows.push([x+r*.7,y,z+r*.35,r*1.34,r*.88]);
    solid(shrubs,base,base.map(([a,b,c])=>[lerp(x,a,.43),b+r*1.55,lerp(z,c,.43)]),
      '#8a9255',['#606939','#414f31','#53572b','#455630']);
  }
  sites.forEach(({x,y,z},i) => {
    shadows.push([x+.31,y-.19,z+.18,1.76,1.4]);
    block(x,y-.26,z,1.38,.26,1.14,'#e7ce9f','#b19a79','#927957',platforms);
    if (i===4) {
      cylinder(x,y,z,.98,1.12,'#eee8d4',83);
      cylinder(x,y+1.12,z,.86,.02,'#294a4c',90);
    } else {
      block(x+.78,y,z-.42,.42,.85,.42,'#f4e9c8','#bdbaa3','#898f7d');
      block(x+.78,y+.85,z-.42,.43,.06,.43,'#efc269','#ca8e36','#ab692b');
      block(x-.51,y,z-.4,.09,1.08,.08,'#bfc5ba','#878f83','#536258');
      for(let j=-1;j<=1;j++) for(let k=-1;k<=1;k++)
        block(x-.51+j*.46,y+1.08,z-.4+k*.34,.22,.07,.16,'#36556b','#687c84','#99a4a7');
      if (i===0) cylinder(x-.65,y,z+.5,.23,.71,'#6a9890',160);
      else {
        block(x-.35,y,z+.53,.68,.12,.29,'#403932','#303532','#2e2621');
        block(x-.35,y+.12,z+.53,.65,.4,.26,'#d89b4c','#c78133','#82482c');
        block(x-.76,y+.53,z+.53,.16,.04,.17,'#545651','#353732','#333731');
      }
      block(x+.83,y,z+.55,.25,.39,.25,'#416569','#27474c','#183236');
    }
  });
  const pipe = Array.from({length:133},(_,i)=>{
    const x=i/6-11, z=path(x);
    return [x,ground(x,z)+.24,z];
  });
  let width,height,scale, yaw,tilt,zoom=1,centre=[0,0,0],focus=0;
  let sa,ca,st,ct;
  function depth([x,y,z]) { return (x*sa+z*ca)*ct+y*st; }
  function project([x,y,z]) {
    x-=centre[0]; y-=centre[1]; z-=centre[2];
    return [width/2+(x*ca-z*sa)*scale,height*.53+((x*sa+z*ca)*st-y*ct)*scale];
  }
  function drawFaces(list) {
    for(const f of list) f.depth=depth(f.centre);
    list.sort((a,b)=>a.depth-b.depth);
    ctx.lineWidth=.7;
    for(const {vertices,fill} of list) {
      ctx.beginPath();
      for(const v of vertices) ctx.lineTo(...project(v));
      ctx.closePath();
      ctx.fillStyle=ctx.strokeStyle=fill;
      ctx.fill();
      ctx.stroke();
    }
  }
  function label(s,i) {
    const [x,y]=project([s.x,s.y+1.27,s.z]);
    const selected=focus===i+1;
    if(focus && (!selected || x<0 || x>width || y<0 || y>height)) return;
    const markerY=Math.max(63,y-(width<600?25:37));
    const w=s.name.length>1?46:25;
    const left=clamp(x,8+w/2,width-8-w/2);
    ctx.lineWidth=1.6;
    ctx.strokeStyle='#ffefc3';
    ctx.beginPath(); ctx.moveTo(x,y);ctx.lineTo(left,markerY);ctx.stroke();
    ctx.fillStyle=selected?'#eac77c':'#fff6dc';
    ctx.fillRect(left-w/2,markerY-12,w,24);
    ctx.fillStyle='#132a25';ctx.textAlign='center';ctx.font='bold 13px Arial';
    ctx.fillText(s.name,left,markerY+4.5);
  }
  function draw() {
    sa=Math.sin(yaw);ca=Math.cos(yaw);st=Math.sin(tilt);ct=Math.cos(tilt);
    const sx=26*Math.abs(ca)+10*Math.abs(sa);
    const sy=(26*Math.abs(sa)+10*Math.abs(ca))*st+3.5*ct;
    scale=zoom*Math.min((width-25)/sx,(height-95)/sy);
    ctx.clearRect(0,0,width,height);
    ctx.lineJoin='round';
    drawFaces(terrain);
    ctx.fillStyle='rgb(68 37 13 / 32%)';
    for(const [x,y,z,rx,rz] of shadows) {
      ctx.beginPath();
      ctx.ellipse(...project([x,y,z]),rx*scale,rz*scale*st,yaw,0,2*Math.PI);
      ctx.fill();
    }
    drawFaces(shrubs);
    ctx.beginPath();
    for(const p of pipe) ctx.lineTo(...project(p));
    ctx.lineWidth=clamp(scale*.20,5,12);ctx.strokeStyle='#233e42';ctx.stroke();
    ctx.lineWidth=clamp(scale*.11,2.5,7);ctx.strokeStyle='#8ee5fc';ctx.stroke();
    drawFaces(platforms);
    drawFaces(shapes);
    sites.forEach(label);
  }
  const play=get('play');
  let timer=0, animation=0, drag=null, finished=false;
  function pause() {
    clearTimeout(timer);
    timer=0;
    play.textContent=finished?'Restart tour':'Play tour';
  }
  function show(index, instant=false) {
    cancelAnimationFrame(animation);
    focus=index;
    const site=sites[index-1];
    const target=site?[site.x,site.y+.4,site.z]:[0,0,0];
    const heading=site?-.52:width<600?-.64:-.28;
    const start={yaw,tilt,zoom,centre};
    const delta=Math.atan2(Math.sin(heading-yaw),Math.cos(heading-yaw));
    const begun=performance.now();
    function frame(now) {
      const t=instant||reduced.matches ? 1 : clamp((now-begun)/900,0,1);
      const k=t*t*(3-2*t);
      centre=target.map((v,i)=>lerp(start.centre[i],v,k));
      yaw=start.yaw+delta*k;
      tilt=lerp(start.tilt,.68,k);
      zoom=lerp(start.zoom,site?3.4:1,k);
      draw();
      if(t<1) animation=requestAnimationFrame(frame);
    }
    frame(begun);
    get('stop-title').textContent=places[index][0];
    get('stop-body').textContent=places[index][1];
    stops.forEach((b,i)=>b.setAttribute('aria-pressed',i===index?'true':'false'));
  }
  function select(i) {
    finished=false;
    pause();
    show(i);
  }
  stops.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
  get('reset').addEventListener('click',()=>select(0));
  function next() {
    if(focus===stops.length-1) {
      finished=true;
      pause();
      return;
    }
    show(focus+1);
    timer=setTimeout(next,5500);
  }
  play.addEventListener('click',()=>{
    if(timer) return pause();
    if(finished||focus===stops.length-1) {
      show(0);
      finished=false;
    }
    play.textContent='Pause tour';
    timer=setTimeout(next,focus?900:2500);
  });
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) pause(); });
  function turn(dx,dy) {
    pause();
    cancelAnimationFrame(animation);
    yaw+=dx;
    tilt=clamp(tilt+dy,.4,1.22);
    draw();
  }
  get('left').addEventListener('click',()=>turn(-.3,0));
  get('right').addEventListener('click',()=>turn(.3,0));
  canvas.addEventListener('keydown',event=>{
    const dir={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[event.key];
    if(dir) { event.preventDefault(); turn(...dir); }
  });
  canvas.addEventListener('pointerdown',event=>{
    if(!event.isPrimary || event.button!==0) return;
    canvas.setPointerCapture(event.pointerId);
    drag={x:event.clientX,y:event.clientY};
  });
  canvas.addEventListener('pointermove',event=>{
    if(!event.isPrimary || !drag) return;
    turn((event.clientX-drag.x)*.009,(event.clientY-drag.y)*.007);
    drag={x:event.clientX,y:event.clientY};
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});
  function resize() {
    const ratio=Math.min(2,window.devicePixelRatio||1);
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    canvas.width=Math.round(width*ratio);
    canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    draw();
  }
  document.querySelector('.viewer').hidden=false;
  yaw=canvas.clientWidth<600?-.64:-.28;
  tilt=.68;
  resize();
  window.addEventListener('resize',resize);
})();

// Keep survey photographs independent from the illustrative 3D scene.
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const views = [...document.querySelectorAll('.survey-views button')];
  const photos = views.map(button => get(button.getAttribute('aria-controls')));
  const more = get('zoom-in'), less = get('zoom-out'), reset = get('zoom-reset');
  let index=0, zoom=1, panX=0, panY=0, drag=null;

  function render() {
    const frame=photos[index].querySelector('.photo');
    const edge=(zoom-1)/2;
    panX=Math.max(-edge,Math.min(edge,panX));
    panY=Math.max(-edge,Math.min(edge,panY));
    frame.classList.toggle('magnified',zoom>1);
    frame.querySelector('img').style.transform='translate('+(100*panX)+'%,'+(100*panY)+'%) scale('+zoom+')';
    get('magnification').value=(100*zoom)+'%';
    less.disabled=reset.disabled=zoom===1;
    more.disabled=zoom===3;
  }
  function magnify(amount) {
    const previous=zoom;
    zoom=Math.max(1,Math.min(3,zoom+amount));
    panX*=zoom/previous;
    panY*=zoom/previous;
    render();
  }
  function select(i) {
    index=i;
    drag=null;
    photos.forEach((photo,n)=>{
      photo.hidden=n!==i;
      views[n].setAttribute('aria-pressed',n===i?'true':'false');
    });
    magnify(-2);
  }
  photos.forEach((photo,i)=>{
    views[i].addEventListener('click',()=>select(i));
    const frame=photo.querySelector('.photo');
    frame.tabIndex=0;
    frame.setAttribute('role','group');
    frame.setAttribute('aria-label',views[i].textContent+' survey image');
    frame.setAttribute('aria-describedby','pan-hint');
    frame.addEventListener('keydown',event=>{
      if (event.key==='+'||event.key==='=') magnify(.5);
      else if(event.key==='-') magnify(-.5);
      else if(event.key==='0') magnify(-2);
      else {
        const move={ArrowLeft:[.12,0],ArrowRight:[-.12,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[event.key];
        if(!move || zoom===1) return;
        panX+=move[0];
        panY+=move[1];
        render();
      }
      event.preventDefault();
    });
    frame.addEventListener('pointerdown',event=>{
      if(!event.isPrimary || event.button!==0 || zoom===1) return;
      frame.setPointerCapture(event.pointerId);
      drag={x:event.clientX,y:event.clientY};
    });
    frame.addEventListener('pointermove',event=>{
      if(!event.isPrimary || !drag) return;
      panX+=(event.clientX-drag.x)/frame.clientWidth;
      panY+=(event.clientY-drag.y)/frame.clientHeight;
      drag={x:event.clientX,y:event.clientY};
      render();
    });
    frame.addEventListener('lostpointercapture',()=>{ drag=null; });
  });
  more.addEventListener('click',()=>magnify(.5));
  less.addEventListener('click',()=>magnify(-.5));
  reset.addEventListener('click',()=>magnify(-2));
  select(0);
  document.querySelector('.survey-views').hidden=false;
  document.querySelector('.zoom').hidden=false;
  get('pan-hint').hidden=false;
})();
