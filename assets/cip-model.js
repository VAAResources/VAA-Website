// An original exterior illustration in arbitrary drawing units.
// The proportions, number of sections and scenery are illustrative.
function createCipModel() {
  'use strict';
  const points = [];
  const triangles = [];
  const tau = Math.PI * 2;
  const steel = 0x38484a, silver = 0xa9b5ac, green = 0x226056;
  const deepGreen = 0x16423c, enamel = 0xeee8d6, safety = 0xffba32;
  let seed = 774;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }

  function ring(x, y, z, radius, count) {
    return Array.from({length:count}, (_, i) => {
      const angle = i * tau / count;
      return [x + radius * Math.cos(angle), y, z + radius * Math.sin(angle)];
    });
  }

  // Orthographic views share the same projection for the scene and its sunlight.
  function basis(yaw, tilt) {
    const sy = Math.sin(yaw), cy = Math.cos(yaw);
    const st = Math.sin(tilt), ct = Math.cos(tilt);
    return [[cy, 0, -sy], [sy*st, -ct, cy*st], [sy*ct, st, cy*ct]];
  }
  const dot = (v, axis) => v[0]*axis[0] + v[1]*axis[1] + v[2]*axis[2];
  const light = basis(-0.89, 0.96);
  function face(vertices, colour) {
    const first = points.length;
    const [a,b,c] = vertices;
    const u = b.map((v,i) => v-a[i]), v = c.map((n,i) => n-a[i]);
    const normal = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]];
    const length = Math.hypot(...normal);
    if (!length) return;
    const sun = Math.max(0, dot(normal, light[2])/length);
    const brightness = 0.68 + 0.13*normal[1]/length + 0.34*sun;
    // Grazing surfaces need more clearance than those facing the light.
    const bias = 0.025 / Math.max(0.10,sun);
    const rgb = [colour>>16, (colour>>8)&255, colour&255].map(n => Math.min(255, Math.round(n*brightness)));
    points.push(...vertices);
    for (let k=2; k<vertices.length; k++) {
      triangles.push({a:first, b:first+k-1, c:first+k, rgb, bias});
    }
  }

  // Lower and upper rings wind clockwise when seen from above.
  function solid(lower, upper, paint, top=paint) {
    lower.forEach((p,i) => {
      const next = (i+1) % lower.length;
      face([p,upper[i],upper[next],lower[next]],paint);
    });
    face(upper.slice().reverse(),top);
    face(lower,paint);
  }
  function box(x,y,z,width,height,depth,paint,top) {
    const w=width/2, d=depth/2;
    const corners = h => [[x-w,h,z-d],[x+w,h,z-d],[x+w,h,z+d],[x-w,h,z+d]];
    solid(corners(y),corners(y+height),paint,top);
  }
  function round(x,y,z,r,h,paint,top=paint,count=36) {
    solid(ring(x,y,z,r,count),ring(x,y+h,z,r,count),paint,top);
  }
  function beam(start,end,side,paint) {
    const [x,y,z] = start;
    const dx=end[0]-x, dy=end[1]-y, dz=end[2]-z;
    const run=Math.hypot(dx,dz);
    if (!run) return box(x,Math.min(y,end[1]),z,side,Math.abs(dy),side,paint);
    const length=Math.hypot(run,dy);
    const cross=[-dz/run,0,dx/run];
    const up=[-dy*dx/(run*length),run/length,-dy*dz/(run*length)];
    const corners = p => [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b]) =>
      p.map((n,i) => n + side/2*(cross[i]*a + up[i]*b)));
    solid(corners(start),corners(end),paint);
  }

  // A cut edge of red earth, a graded pad and sparse Goldfields scrub.
  const outline = [[-11,-4.1],[-10.3,-4.8],[10.3,-4.8],[11,-4.1],
                   [11,4.1],[10.3,4.8],[-10.3,4.8],[-11,4.1]];
  const edge = (h,s) => outline.map(([x,z])=>[x*s,h,z*s]);
  solid(edge(-0.96,0.97),edge(-0.66,1),0x884329);
  solid(edge(-0.66,1),edge(-0.14,1),0xb76c42);
  solid(edge(-0.14,1),edge(0,0.994),0xd4935c,0xdba670);
  box(0,0,0,19.95,0.11,6.75,0xae8869,0xc7b599);
  for (let i=0;i<8;i++) box(-8.68+i*2.48,0.11,0,2.46,0.04,6.62,0xdbceb2);
  const stone = [0xb97043,0xe1b17b,0xc9905e,0x9e6644];
  const leaves = [0x657341,0x728450,0x9b995a,0x4f6243];
  function mound(x,z,r,h,colour) {
    const lower=ring(x,0,z,r,6);
    const upper=ring(x+r*0.1,h,z,r*0.5,6);
    for (const p of upper) p[1]*=0.65+0.5*random();
    solid(lower,upper,colour);
  }
  for (let i=0;i<230;i++) {
    const x=(random()-0.5)*20.35;
    const z=(i%2 ? -1 : 1)*(3.63+random()*0.79);
    const r=0.045+random()*0.15;
    mound(x,z,r,r*0.63,stone[i%4]);
    if (i%5===0 && !(z>0 && x>4)) {
      mound(x,z,r+0.11,r*2.8,leaves[i%4]);
      mound(x+0.19,z+0.12,r+0.05,r*1.8,leaves[(i+1)%4]);
    }
  }

  // Only the outside shell and opaque liquid surface are drawn.
  function ripples(x,y,z,r,paint) {
    for (let i=0;i<3;i++) {
      const radius=r*(0.46+0.26*i);
      for (const arc of [0.32,3.48]) {
        const p=(a,d)=>[x+Math.cos(a)*d,y+0.003,z+Math.sin(a)*d];
        for (let k=0;k<9;k++) {
          const a=arc+0.19*k+i*0.25, b=a+0.19;
          const width=t=>0.035*Math.sin(t*Math.PI/9);
          face([p(a,radius),p(b,radius),p(b,radius+width(k+1)),p(a,radius+width(k))],paint);
        }
      }
    }
  }

  // Open tank modules, external stiffeners and narrow equipment supports.
  for (const x of [-3.78,0,3.78]) {
    box(x,0.16,0,3.71,0.27,3.62,steel);
    const edge=(y,d)=>[[x-1.8,y,-d],[x+1.8,y,-d],[x+1.8,y,d],[x-1.8,y,d]];
    solid(edge(0.43,1.31),edge(2.19,1.68),green,0x887860);
    ripples(x,2.19,0,1.26,0xb6a88e);
    for (const s of [-1,1]) {
      box(x,2.18,s*1.635,3.62,0.29,0.115,deepGreen);
      box(x+s*1.747,2.18,0,0.115,0.29,3.24,deepGreen);
      box(x,2.47,s*1.65,3.7,0.067,0.17,silver);
      box(x+s*1.76,2.47,0,0.165,0.067,3.14,silver);
      for (const offset of [-1.73,-0.86,0,0.86,1.73]) {
        beam([x+offset,0.43,s*1.33],[x+offset,2.41,s*1.71],0.105,
             Math.abs(offset)>1.7 ? silver : 0x36796c);
      }
      box(x,2.345,s*1.734,3.62,0.055,0.05,safety);
      box(x+s*0.235,2.53,0,0.1,0.14,3.44,steel,silver);
    }
    box(x,2.67,0,0.75,0.08,0.76,silver);
    round(x,2.75,0,0.34,0.17,steel,silver,16);
    round(x,2.92,0,0.265,0.39,green,green,16);
    round(x,3.31,0,0.28,0.095,steel,enamel,16);
  }

  // A painted VAA sign on the outer casing.
  box(0,1.36,1.752,2.65,1.06,0.09,deepGreen);
  function letter(x,up) {
    const end=up?1.58:2.18, middle=up?2.18:1.58;
    beam([x-0.29,end,1.82],[x,middle,1.82],0.087,enamel);
    beam([x,middle,1.82],[x+0.29,end,1.82],0.087,enamel);
    if (up) box(x,1.74,1.82,0.44,0.07,0.07,enamel);
  }
  letter(-0.72,false);
  letter(0,true);
  letter(0.72,true);

  // Open service tank with a narrow rim and perimeter rail.
  const cx=-7.74, cz=-0.37;
  round(cx,0.15,cz,1.68,0.21,steel);
  round(cx,0.36,cz,1.55,3.19,0xe5e3d6);
  for (const y of [0.43,1.36,2.31,3.46]) round(cx,y,cz,1.59,0.07,0x98a89f);
  round(cx,2.72,cz,1.565,0.46,green);
  round(cx,3.55,cz,1.55,0.015,steel,0x477c7c);
  ripples(cx,3.565,cz,1.16,0x79a39d);
  const lip=ring(cx,3.62,cz,1.49,36);
  lip.forEach((p,i)=>beam(p,lip[(i+1)%lip.length],0.158,steel));
  const circle=ring(cx,3.69,cz,1.49,16);
  circle.forEach(([x,y,z],i) => {
    const next=circle[(i+1)%circle.length];
    box(x,y,z,0.044,0.55,0.044,safety);
    for (const h of [0.26,0.55]) beam([x,y+h,z],[next[0],y+h,next[2]],0.04,safety);
  });
  for (const x of [cx-0.23,cx+0.23]) box(x,0.16,1.29,0.056,3.85,0.06,safety);
  for (let i=0;i<14;i++) box(cx,0.32+i*0.26,1.29,0.49,0.034,0.05,safety);

  // Generic outdoor equipment on a steel base.
  box(7.75,0.15,-0.58,3.35,0.22,2.86,steel,silver);
  for (const z of [-1.23,0.07]) {
    const spindle=(x,length,r,colour)=>{
      const end=u=>ring(0,0,0,r,16).map(([a,,b])=>[u,1.02+b,z+a]);
      solid(end(x),end(x+length),colour);
    };
    box(7.75,0.37,z,2.88,0.15,0.87,steel);
    box(8.3,0.52,z,1.17,0.27,0.58,deepGreen);
    box(6.97,0.52,z,0.62,0.28,0.62,green);
    spindle(6.35,0.6,0.17,silver);
    spindle(6.64,0.57,0.48,green);
    spindle(6.69,0.07,0.5,silver);
    spindle(7.21,0.49,0.24,safety);
    spindle(7.7,1.37,0.37,deepGreen);
    for (let i=0;i<8;i++) spindle(7.78+0.125*i,0.058,0.411,green);
    spindle(8.85,0.18,0.395,steel);
    round(6.95,1.37,z,0.155,0.49,green,green,16);
    round(6.95,1.8,z,0.24,0.095,silver,steel,16);
  }
  for (const x of [6.14,9.35]) {
    round(x,0.15,1.16,0.09,0.74,safety,safety,10);
    round(x,0.66,1.16,0.093,0.1,steel,steel,10);
  }

  // Walkway, handrails and an external stair.
  box(-0.16,0.97,2.35,12.06,0.16,1.02,steel,silver);
  for (let i=0;i<=10;i++) {
    const x=-6.12+1.19*i;
    box(x,0.15,2.75,0.096,0.82,0.096,steel);
    box(x,1.13,2.8,0.045,0.78,0.045,safety);
  }
  for (let i=0;i<10;i++) {
    const x=-6.12+1.19*i;
    beam([x,0.22,2.75],[x+1.19,0.96,2.75],0.052,steel);
  }
  box(-0.16,1.12,2.84,12.06,0.085,0.04,safety);
  for (const h of [1.5,1.91]) box(-0.17,h,2.8,11.96,0.046,0.045,safety);
  for (const z of [1.90,2.80]) {
    beam([5.79,1.02,z],[7.46,0.17,z],0.09,steel);
    beam([5.79,1.93,z],[7.46,1.08,z],0.052,safety);
    box(7.46,0.15,z,0.052,0.95,0.052,safety);
  }
  for (let i=0;i<7;i++) {
    const x=5.98+i*0.23, y=0.94-i*0.13;
    box(x,y,2.35,0.24,0.06,0.93,steel,silver);
    box(x+0.11,y,2.35,0.036,0.066,0.93,safety);
  }

  // A depth buffer hides distant faces at every angle.
  // Flat shading and a light-space depth pass work without a WebGL dependency.
  function project(axes,centre,scale,width,height) {
    const origin=axes.map(axis => dot(centre,axis));
    return points.map(p=>[
      width/2 + scale*(dot(p,axes[0])-origin[0]),
      height/2 + scale*(dot(p,axes[1])-origin[1]),
      dot(p,axes[2])-origin[2]
    ]);
  }
  const shadowSize=1024;
  const shadowPoints=project(light,[0,0,0],shadowSize/26,shadowSize,shadowSize);
  const shadowDepth=new Float32Array(shadowSize*shadowSize);
  function raster(vertices,width,height,depth,rgba) {
    depth.fill(-Infinity);
    for (const {a,b,c,rgb,bias} of triangles) {
      const [x,y,z]=vertices[a], [bx,by,bz]=vertices[b], [cx,cy,cz]=vertices[c];
      const dx=bx-x, dy=by-y, ex=cx-x, ey=cy-y;
      const area=dx*ey-dy*ex;
      if (area>=-0.00001) continue;
      const left=Math.max(0,Math.ceil(Math.min(x,bx,cx)));
      const right=Math.min(width-1,Math.floor(Math.max(x,bx,cx)));
      const top=Math.max(0,Math.ceil(Math.min(y,by,cy)));
      const bottom=Math.min(height-1,Math.floor(Math.max(y,by,cy)));
      const l=shadowPoints[a], m=shadowPoints[b], n=shadowPoints[c];
      for (let row=top;row<=bottom;row++) {
        for (let col=left;col<=right;col++) {
          const u=((col-x)*ey-(row-y)*ex)/area;
          const v=((row-y)*dx-(col-x)*dy)/area;
          if (u<0 || v<0 || u+v>1) continue;
          const distance=z+u*(bz-z)+v*(cz-z);
          const index=row*width+col;
          if (distance<=depth[index]) continue;
          depth[index]=distance;
          if (!rgba) continue;
          const w=1-u-v;
          const sx=Math.round(w*l[0]+u*m[0]+v*n[0]);
          const sy=Math.round(w*l[1]+u*m[1]+v*n[1]);
          const sz=w*l[2]+u*m[2]+v*n[2];
          const shade=shadowDepth[sy*shadowSize+sx] > sz+bias ? 0.71 : 1;
          const offset=index*4;
          rgba[offset]=rgb[0]*shade;
          rgba[offset+1]=rgb[1]*shade;
          rgba[offset+2]=rgb[2]*(0.15+0.85*shade);
          rgba[offset+3]=255;
        }
      }
    }
  }
  raster(shadowPoints,shadowSize,shadowSize,shadowDepth);
  let buffer;
  return function render(rgba,width,height,{yaw,tilt,centre,zoom}) {
    const axes=basis(yaw,tilt);
    const span=axis=>22*Math.abs(axis[0])+5.25*Math.abs(axis[1])+9.6*Math.abs(axis[2]);
    const scale=zoom*Math.min(width*0.94/span(axes[0]),height*0.92/span(axes[1]));
    const vertices=project(axes,centre,scale,width,height);
    if (buffer?.length!==width*height) buffer=new Float32Array(width*height);
    rgba.fill(0);
    raster(vertices,width,height,buffer,rgba);
  };
}
