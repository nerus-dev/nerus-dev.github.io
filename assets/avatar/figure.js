import {portraitData, columns, rows} from './likeness.js';
// Original parametric study in centimetres. +Y is up, +Z faces the viewer.
// Each vertex stores a position, a unit normal, reflectance, rim and two joint weights.
export const STRIDE = 11;
export const TAU = 2 * Math.PI;
export const {sin, cos, abs, exp, pow, min, max, sqrt} = Math;
export const clamp = v => max(0, min(1, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const sub = (a,b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
export const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function unit(v) {
  const r = 1/(Math.hypot(...v) || 1);
  return v.map(c=>c*r);
}
export const joint = {
  base:0, body:1, head:2, jaw:3, eyes:4, right:5, left:8,
  rightFingers:11, leftFingers:15, count:19
};
export function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// The two parametric directions define the outward normal. The seam shares normals.
function sculpt() {
  const data = [], faces = [];
  function grid(cols, rows, point, tone, rig, rim, loop=true) {
    const base = data.length / STRIDE;
    const nu = cols + (loop ? 0 : 1);
    const p = [];
    for (let j=0;j<=rows;j++)
      for (let i=0;i<nu;i++) p.push(point(i/cols,j/rows,j,i));
    const at = (i,j) => p[min(rows,max(0,j))*nu + (loop ? (i+nu)%nu : min(cols,max(0,i)))];
    for(let j=0;j<=rows;j++) for(let i=0;i<nu;i++) {
      const v = at(i,j);
      const n = unit(cross(sub(at(i+1,j),at(i-1,j)),sub(at(i,j+1),at(i,j-1))));
      const bones = typeof rig === 'function' ? rig(v) : rig;
      data.push(v[0],v[1],v[2], ...n, v[3] ?? tone, v[4] ?? rim,
        ...(Array.isArray(bones) ? bones : [bones,bones,0]));
      if(j<rows && i<cols) {
        const a = base+j*nu+i, b = base+j*nu+(i+1)%nu;
        faces.push(a,b,a+nu,b,b+nu,a+nu);
      }
    }
  }
  // Cross sections from the bottom upwards: height, half width, half depth, offsets.
  function loft(sections, tone, rig, rim=1, n=24, warp=null) {
    grid(n,sections.length-1,(u,v,j)=>{
      const a=u*TAU, [y,w,d,x=0,z=0] = sections[j];
      const pt = [x+w*sin(a),y,z+d*cos(a)];
      return warp ? warp(pt,a,j,v) : pt;
    },tone,rig,rim);
  }
  function oval(x,y,z,w,h,d,tone,rig,rim=1,n=16) {
    grid(n, max(5,n/2|0), (u,v)=>{
      const a=u*TAU, b=(v-.5)*3.118;
      return [x+w*cos(b)*sin(a),y+h*sin(b),z+d*cos(b)*cos(a)];
    },tone,rig,rim);
  }
  function line(points, r, tone, rig, rim=.36, n=6) {
    // Parallel transport an orthogonal frame along a centreline.
    let last;
    const frames=points.map((p,i)=>{
      const dir=unit(sub(points[min(i+1,points.length-1)],points[max(i-1,0)]));
      const first = last || (abs(dir[2])<.86?[0,0,1]:[0,1,0]);
      const axis=unit(cross(dir,first));
      last=unit(cross(axis,dir));
      return [axis,last];
    });
    grid(n,points.length-1,(u,v,j)=>{
      const [x,y,z,scale=1]=points[j], [a,b]=frames[j], da=sin(TAU*u)*r*scale, db=cos(TAU*u)*r*scale;
      return [x+da*a[0]+db*b[0],y+da*a[1]+db*b[1],z+da*a[2]+db*b[2]];
    },tone,rig,rim);
  }
  return {loft,line,oval,grid,finish:()=>({vertices:new Float32Array(data),indices:new Uint32Array(faces)})};
}

function trousers(g) {
  const {loft,line,oval,grid} = g;
  for (const s of [-1,1]) {
    const rear=s>0?-2.4:2.4;
    const xFoot = 12.4*s;
    // Low leather sneaker with a raised sole.
    function shoe([x,y,z],a=0) {
      return [xFoot+x*(1+.15*cos(a))+s*z*.14,y,rear+z];
    }
    loft([[.4,5,13.8,0,6],[.75,5.35,14.2,0,6],[2.46,5.35,14.2,0,6],[2.72,5.12,13.94,0,6]],
      .86,0,.48,24,shoe);
    loft([[1.8,5.1,13.9,0,6],[3.5,5.1,13.7,0,6],[4.6,4.92,13,0,5.6],
      [5.55,4.72,10.4,0,3.6],[7.1,4.5,8.45,0,1.98],[9.3,4.18,6.55,0,.45],
      [13,4.03,5.13,0,0],[16,3.6,4.34]],.715,0,.42,24,shoe);
    for (let i=0;i<4;i++) {
      const z=11.1-i*1.17,y=5.9+i*.74;
      line([shoe([-2.36,y-.46,z]),shoe([0,y+.14,z]),shoe([2.36,y-.46,z])],.175,.98,0);
    }
    line([shoe([-4.12,3.7,13]),shoe([-2.7,4.62,13.15]),shoe([0,5.19,13.3]),
      shoe([2.7,4.62,13.15]),shoe([4.12,3.7,13])],.09,.48,0);
    const leg=[
      [9.5,5.24,6.6,12.38,.1],[10.3,5.48,6.7,12.38,.1],[12.6,5.2,6.45,12.44,.05],
      [14.4,5.49,6.27,12.36,-.2],[16.2,5.06,5.82,12.26,-.24],
      [18,5.01,5.91,12.21,0],[24,5.28,6.3,12.08,-.72],[32,5.99,7.11,11.9,-.87],
      [39,6.06,7.02,11.72,-.4],[44,5.96,6.64,11.55,.47],[46,5.84,6.41,11.47,.96],
      [47.5,6.18,6.45,11.29,1.24],[49,6.1,6.45,11.22,1.49],[53,6.2,6.72,10.97,1.27],
      [58,6.41,7.32,10.75,1.2],[66,6.93,8.43,10.24,.98],[75,7.7,9.57,9.89,.31],
      [80,8.01,9.9,9.48,-.1],[84,8.57,10.08,9.15,-.48],[87,8.86,10.15,8.69,-.74],
      [90,9.12,9.92,8.35,-.92],[94,8.94,9.54,8.31,-1.09],[96,8.51,9.3,8.24,-1.12]
    ].map(([y,w,d,x,z])=>[y,w*1.12,d*1.07,s*x,z+rear*clamp(1-y/88)]);
    // Open the inseam at the rise, morphing each leg into half the hip contour.
    leg.push([97.46,8.5,9.4,s*8.21,-.89]);
    const section=(u,i) => {
      const [y,w,d,cx,cz] = leg[i];
      const a=u*TAU-TAU/4, b=.5*u*TAU;
      const t=clamp((y-81.6)/7.2), l=t*t*(3-2*t);
      const crease = (y<18 || (y>=44 && y<=53)) ? .4 : .13;
      const f = crease*.52*sin(3*a+i*2.28+s);
      const hip=19.2-clamp((y-92)/5.4)*.83;
      const x0=abs(cx)+(w+f)*sin(a);
      const z0=cz+(d+f)*cos(a)+.22*pow(abs(cos(a)),13);
      const x=s*mix(x0,hip*sin(b),l);
      const tuck=exp(-pow((y-88.2)/4,2))*.31*sin(5*b+y);
      const z=mix(z0,-.31+cos(b)*(11.01+tuck),l);
      return [x,y+(1-l)*crease*.79*sin(a+i*1.92),z,
        .595+.022*cos(4*a+y*.16)+.025*sin(i*1.92)*crease+.029*tuck];
    };
    grid(32,leg.length-1,(u,v,j)=>section(s>0?u:1-u,j),.32,0,.63,false);
    line(leg.map((_,i)=>section(.5,i).slice(0,3)),.086,.39,0,.25);
    line(leg.slice(0,18).map((_,i)=>section(.25,i).slice(0,3)),.056,.59,0,.18);
  }
  loft([[84.23,.79,2.53],[85.09,1.61,4.59],[87.07,2.41,8.47],[89.3,2.49,9.71]],.48,0,.49,16);
}

const torsoRig = ([,y])=>[0,1,clamp((y-98)/11)];
function pullover(g) {
  const {loft,line,oval,grid} = g;
  const sections=[
    [88.9,19.68,12.52],[94.2,19.85,12.71],[95.5,20.52,13.63],[97,20.27,13.46],[99,19.51,13.08],
    [101,19.63,13.23],[107,19.21,13.21],[114,19.18,13.17],[119,19.5,13.28],
    [124,19.85,13.59],[129,20.05,13.54],[134,20.39,13.28],
    [138.7,20.68,13.24,0,-.15],[142,21.07,12.65,0,-.26],[145.8,21.62,11.58,0,-.47],
    [149.4,21.28,10.64,0,-.68],[151.42,19.44,9.63,0,-.83],[153.13,15.57,8.26,0,-.87],
    [154.72,9.88,7.34,0,-.83],[155.27,7.45,6.71,0,-.71]
  ];
  // Shared cross sections keep the zip and undershirt on the sweater surface.
  function shape(y) {
    const i=sections.findIndex(s=>s[0]>=y);
    if(i<1) return i<0 ? sections.at(-1) : sections[0];
    const a=sections[i-1],b=sections[i];
    const k=(y-a[0])/(b[0]-a[0]);
    return [y,mix(a[1],b[1],k),mix(a[2],b[2],k),0,mix(a[4]||0,b[4]||0,k)];
  }
  function fabric(x,y,z,a) {
    const side=abs(sin(a));
    const drape=exp(-pow((y-101)/7,2));
    const pull=exp(-pow((y-129+3.5*side)/10,2))*pow(side,3);
    const fold=(.26+.39*drape)*sin(.9*y+4*a)*drape+.45*sin(.72*y-9*side)*exp(-pow((y-117)/10,2))*side
      +.54*pull*sin(.93*y+11*side+sin(a))+.18*cos(a*8+.11*y)*exp(-pow((y-110)/16,2));
    const roll=.83*exp(-pow((y-138)/6,2))+.12*sin(y/9);
    const waist=1.24*exp(-pow((y-111)/12,2));
    return [x+(fold-waist)*sin(a),y+.46*sin(a*3+.26)*drape,z+(fold+roll-.45*waist)*cos(a)];
  }
  const pt=(x,y,h=0)=>{
    const [,w,d,,z=0]=shape(y);
    const a=Math.asin(x/w);
    const p=fabric(x,y,z+d*cos(a),a);
    p[2]+=h;
    return p;
  };
  grid(72,68,(u,v)=>{
    const y=mix(89,155.27,v),[,w,d,,z=0]=shape(y),a=u*TAU;
    return [...fabric(w*sin(a),y,z+d*cos(a),a),.286+.017*cos(a*36)+.016*sin(2*a+y*.24)];
  },.28,torsoRig,.75);
  // Elastic ribbed hem.
  loft([[88,19.11,12.19],[88.34,19.65,12.67],[93.64,20.07,13.05],[94.34,20.24,13.17]],
    .234,0,.54,128,([x,y,z],a)=>[x,y+.4*sin(3*a),z,.235+.033*cos(64*a)]);
  // A standing collar, open over the white crew neck.
  function collar(u,v) {
    const gap=mix(.705,1.04,v), a=gap+u*(TAU-2*gap);
    const flare=sin(v*Math.PI);
    return [(mix(10.4,9.6,v)-.51*flare+.29*sin(3*a)*v)*sin(a),
      mix(151.34,156.7,v)-1.55*sin(a)**2*v-1.54*v*cos(a)+.28*sin(a*3)*v,
      mix(11.34,9.04,v)*cos(a)-.1+.42*flare];
  }
  grid(72,8,(u,v)=>[...collar(u,v),.27+.035*cos(36*TAU*u)],.28,1,.6,false);
  line(Array.from({length:49},(_,k)=>collar(k/48,1)),.195,.35,1,.42);
  const width=t=>.12+6.62*pow(t,1.18);
  const insert=(u,t)=>{
    const x=(2*u-1)*width(t);
    return pt(x,138+12.31*t+1.03*(2*u-1)**2*t,.31);
  };
  grid(18,18,insert,.91,1,.19,false);
  grid(32,12,(u,v)=>{
    const [x,y]=insert(u,1);
    const endX=x*.85, ny=mix(y,156,v);
    const [sx,,sz]=pt(x,y,.33);
    const ez=6.64*sqrt(1-(endX/6.48)**2);
    const tendon=exp(-pow((abs(endX)-2.42-1.64*v)/.93,2));
    return [mix(sx,endX,v),ny,mix(sz,ez,v)+(.38+.31*tendon)*sin(v*Math.PI),
      .52-.077*v+.012*cos(1.84*endX),-.23];
  },.54,1,-.23,false);
  line(Array.from({length:23},(_,k)=>insert(k/22,1)),.3,.99,1,.18,8);
  for(const s of [-1,1]) {
    const path=Array.from({length:21},(_,k)=>insert(s>0?1:0,k/20));
    for(let k=1;k<=9;k++) path.push(collar(s>0?0:1,k/9));
    line(path,.38,.142,1,.24,8);
    line(path.map(([x,y,z])=>[x,y,z+.33]),.145,.91,1,.25,7);
  }
  line([pt(0,134.45,.14),pt(0,136.36,.14),pt(0,138,.14)],.41,.14,1,.27);
  oval(...pt(0,137.86,.58),.58,.58,.33,1.04,1,.32,12);
  const pull=[[0,137.85],[-.41,137.21],[-.48,135.47],[.28,135.47],[.34,137.21],[0,137.85]];
  line(pull.map(([x,y])=>pt(x,y,.95)),.146,1.15,1,.24,8);
  // Blend the nape into the trapezius and shade the throat below the jaw.
  loft([[151,8.35,8,0,-.3],[153.2,7.46,7.58,0,-.26],[155.1,6.55,7.2,0,-.27],
    [156.3,6.27,7,0,-.26],[157.6,6.11,6.96,0,-.24],[158.9,6.18,7.03,0,-.23],
    [160,6.36,7.25,0,-.19],[161.4,6.66,7.49,0,-.18],[162.6,6.84,7.6,0,-.09],
    [164.1,6.92,7.7,0,0],[165.2,6.94,7.8,0,0]],.49,([,y])=>[1,2,clamp((y-153)/10)],-.23,72,
    ([x,y,z],a)=>{
      const cord=exp(-pow((abs(x)-2.2-.42*(y-153))/1.16,2))*clamp(z/3);
      const throat=exp(-pow(x/1.5,2)-pow((y-155.8)/1.4,2));
      const shade=clamp((y-153.8)/5)*clamp((z+2)/7);
      return [x,y,z+.34*cord+.24*throat,.53+.06*cord-.24*shade-.08*throat,-.23];
    });
}

function arm(g,s) {
  const {loft,line,oval,grid} = g;
  const upper = s>0 ? joint.left : joint.right;
  const fore = upper+1, hand = upper+2;
  const sleeveRig = ([,y]) => y<121 ? [fore,upper,clamp((y-111)/10)] : [upper,1,clamp((y-146)/11)];
  const sleeve=[
    [92.54,3.36,3.89,23.87,1.84],[93.94,4.18,4.55,23.86,1.71],
    [95,4.39,4.71,23.86,1.65],[97,4.17,4.59,23.8,1.41],
    [99,4.42,4.81,23.76,1.22],[103,4.57,4.79,23.72,.95],
    [108.6,4.63,4.83,23.65,.17],[111,4.87,4.96,23.63,-.03],[113.3,5.15,5.33,23.51,-.42],
    [115.3,5.02,5.37,23.37,-.67],[117.76,5.32,5.56,23.06,-.7],[119.24,5.16,5.49,22.88,-.65],
    [121.14,5.4,5.83,22.76,-.48],[124.38,5.18,5.96,22.54,-.44],
    [129.1,5.66,6.66,22.15,-.31],[135.08,5.85,7.13,21.56,-.29],
    [139.84,6.05,7.24,20.93,-.38],[144.26,6.2,7.19,20.21,-.42],[147.03,5.83,6.61,19.81,-.51],
    [149.65,4.59,5.99,19.03,-.71],[151.39,2.91,4.17,17.68,-.77],[151.8,.24,.61,16.4,-.8]
  ].map(([y,w,d,x,z])=>[y,w,d,s*x,z]);
  grid(24,34,(u,v)=>{
    const t=v*(sleeve.length-1),i=min(sleeve.length-2,Math.floor(t)),k=t-i;
    const [y,w,d,cx,cz]=sleeve[i].map((n,j)=>mix(n,sleeve[i+1][j],k));
    const a=TAU*u, elbow=exp(-pow((y-116)/8,2)),cuff=exp(-pow((y-96)/5,2));
    const f=(.4*elbow+.32*cuff)*sin(.91*y+3*a+.54*sin(4*a))
      +.16*sin(4*a+y*.15)+.22*elbow*sin(2*y+cos(a*4));
    return [cx+(w+f)*sin(a),y+.33*sin(a+t),cz+(d+f)*cos(a),.28+.073*f];
  },.28,sleeveRig,.58);
  loft([[86.6,3.02,3.51,s*23.82,2.5],[87,3.26,3.68,s*23.82,2.5],
    [92.6,3.61,4.06,s*23.87,1.94],[93.1,3.75,4.13,s*23.87,1.89]],
    .23,fore,.57,48,([x,y,z],a)=>[x,y+.15*sin(a),z,.23+.035*cos(a*24)]);
  // The palm faces the thigh at rest and supinates with the forearm while speaking.
  const palmRig = ([,y])=>[hand,fore,clamp((y-85)/5)];
  loft([[78.14,1.34,3.28,s*23.49,2.92],[79.19,1.65,4.09,s*23.67,3.1],
    [81.35,1.79,4.25,s*23.78,3.12],[83.89,2.12,4.28,s*23.85,3.15],
    [86.53,2.47,3.68,s*23.86,2.71],[88.27,2.57,3.06,s*23.84,2.3],
    [89.97,2.69,3.08,s*23.84,2.16]],.71,palmRig,1,18);
  const fingers=[[5.95,7.15,.96,.84],[4.08,8.03,1,.14],[2.14,7.56,.91,-.43],[.31,5.84,.77,-1.08]];
  fingers.forEach(([z,length,w,spread],i)=>{
    const bx = 23.61-.12*i;
    const x=bx-1.48-i*.38;
    const by=79.77-.32*max(0,i-1);
    const base=(s>0?joint.leftFingers:joint.rightFingers)+(i<2?0:2);
    const fingerRig=([,y])=>y>77.6?[base,hand,clamp((y-77.6)/2.2)]:[base+1,base,clamp((y-73.24)/2.75)];
    line([[x*s,by-length-.69,z+spread,.13],[(x+.09)*s,by-length-.48,z+spread,.6],
      [(x+.28)*s,by-length,z+spread,.82],[(bx-.34-.23*i)*s,by-length*.72,z+.74*spread,.84],
      [(bx+.15)*s,by-length*.44,z+.5*spread,.97],[(bx+.21)*s,by-length*.15,z+.28*spread,1.02],
      [bx*s,by+1.01,z,1.05]],w,.69,fingerRig,.83,10);
  });
  line([[s*20.22,78.72,7.35,.12],[s*20.31,79.09,7.48,.72],
    [s*20.67,80.28,7.68,.91],[s*21.21,81.83,7.19,1],
    [s*22.13,84.07,6.02,1.39],[s*22.87,85.26,4.22,1.42]],1.14,.74,hand,.86,12);
}

// Shape only the scalp. Preserve all measured facial coordinates and expressions.
function sidePart(x,y,z,tone) {
  if(y<168) {
    // Keep the measured face, but fill out the underside behind the jaw angle.
    const corner=clamp((5-z)/4)*exp(-pow((y-161.2)/3.4,2));
    return [x*(1+.011*corner),y-.74*corner,z-.44*corner,
      tone*(1-.19*corner*clamp((164-y)/3)),-.44];
  }
  const smooth=t=>clamp(t)**2*(3-2*clamp(t));
  const front=smooth((z+3)/10);
  const line=175.72+.5*sin(.63*x)-.087*x*x*smooth((abs(x)-4.75)/3.6);
  const hair=smooth((y-line+.23+.085*sin(7*x))/1.04)*front*smooth((y-168.2)/2.6);
  const crown=smooth((y-176)/6);
  const cover=max(hair,crown);
  const part=x-(4.63+.095*(z-7));
  const groove=exp(-pow(part/.29,2));
  const lift=exp(-pow((x-.81)/5.8,2)-pow((y-178.81)/3.6,2))*hair;
  const sweep=y-.24*x-.026*x*x+.18*sin(.95*x+.72*y)+.09*z;
  const ridge=sin(4.18*sweep)+.59*cos(7.23*sweep+.69*x);
  const strands=.5*sin(15*sweep+.7*x)+.42*sin(23*sweep);
  const wave=(1-smooth((part+.4)/1.02))*lift;
  const relief=(.94+.058*ridge)*wave-.31*groove*hair;
  const dark=.151+.044*ridge+.029*strands+.082*wave+.095*groove;
  return [x-.59*wave,y+.28*crown+.65*relief,z+relief,
    mix(tone,dark,.77*cover),-.44];
}

function portrait(g) {
  const {grid,oval,line}=g;
  const {head,jaw,eyes}=joint;
  const bytes=Uint8Array.from(atob(portraitData),c=>c.charCodeAt(0));
  if(bytes.length!==(rows+1)*columns*7) throw Error('Invalid portrait grid');
  const view=new DataView(bytes.buffer);
  function weights([x,y,z]) {
    if(z<2) return head;
    const eye=clamp((2.15-abs(abs(x)-3.35))/.74)*clamp((1.33-abs(y-168.98))/.81);
    if(eye>0) return [head,eyes,eye];
    const lip=162.17-.12*pow(x/2.8,2);
    const open=clamp((lip+.13-y)/.28)*clamp((6.4-abs(x))/3.8)*clamp((z-2)/5);
    return [head,jaw,open];
  }
  grid(columns,rows,(_u,_v,j,i)=>{
    const k=(j*columns+i)*7;
    const read=offset=>view.getInt16(k+offset,true)/500;
    // A negative edge coefficient selects the measured portrait lighting.
    return sidePart(read(0)/4,169+read(2),read(4)/4,bytes[k+6]/220);
  },.6,weights,-.56);
  for(const s of [-1,1]) {
    // A rolled outer helix, recessed bowl and branching inner cartilage.
    const ear=(h,d,depth)=>[s*(8.37+.08*h-.29*d+depth),166.82+h,.12+d-.21*h];
    grid(32,18,(u,v)=>{
      const a=u*TAU*s,b=(v-.5)*3.13,r=cos(b);
      const h=2.78*r*sin(a),d=1.45*r*cos(a)*(1+.116*h);
      const outer=clamp(4*sin(b));
      const rim=exp(-pow((r-.862)/.114,2))*outer;
      const bowl=exp(-pow((h+.25)/1.2,2)-pow((d-.24)/.72,2))*outer;
      const lobe=exp(-pow((h+2.1)/.68,2));
      return [...ear(h,d,.56*sin(b)+.27*rim-.38*bowl+.14*lobe),
        .47+.174*rim-.29*bowl+.09*lobe,-.22];
    },.49,head,-.22);
    const ridge=(pts,r)=>line(pts.map(([h,d,w])=>[...ear(h,d,.49),w]),r,.58,head,-.13,10);
    ridge([[-1.66,.18,.12],[-1.19,-.37,.78],[-.43,-.65,1],[.32,-.63,1],[.9,-.36,.91],[1.56,.4,.14]],.174);
    ridge([[.59,-.55,.78],[1.16,-.69,.56],[1.76,-.53,.1]],.143);
    oval(...ear(-.41,.83,.48),.21,.45,.32,.56,head,-.17,18);
  }
}

export function figure() {
  const g=sculpt();
  trousers(g);
  pullover(g);
  arm(g,1);
  arm(g,-1);
  portrait(g);
  return g.finish();
}
