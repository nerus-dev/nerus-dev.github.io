import {STRIDE, min, max, abs, pow, sin, cos, clamp, mix, randomSource} from './figure.js';

// Shared animated mesh, orthographic-to-perspective projection and a depth buffer
// for browsers without WebGL2. Only the lighting approximation is simplified.
const dust = [];
const rand = randomSource(5133);
for (let i=0;i<280;i++) dust.push([rand(),rand(),rand(),rand()]);

function palette() {
  const stops=[[0,2,14,46],[.3,4,64,144],[.57,24,155,242],[.86,109,220,255],[1.17,236,255,255]];
  const rgb=new Uint8ClampedArray(384*3);
  let j=1;
  for(let i=0;i<384;i++) {
    const v=i/256;
    if (j<stops.length-1 && v>stops[j][0]) j++;
    const a=stops[j-1],b=stops[j],t=clamp((v-a[0])/(b[0]-a[0]));
    for(let k=0;k<3;k++) rgb[i*3+k]=mix(a[k+1],b[k+1],t);
  }
  return rgb;
}
const tint=palette();
function project(data,screen,bones,w,h,{center=90.5,span=99.5}) {
  for(let i=0,j=0;i<data.length;i+=STRIDE,j+=4) {
    const x=data[i],y=data[i+1],z=data[i+2],nx=data[i+3],ny=data[i+4],nz=data[i+5];
    const a=data[i+8]*16,b=data[i+9]*16,t=data[i+10];
    const xx=mix(bones[a],bones[b],t),xy=mix(bones[a+1],bones[b+1],t),xz=mix(bones[a+2],bones[b+2],t);
    const yx=mix(bones[a+4],bones[b+4],t),yy=mix(bones[a+5],bones[b+5],t),yz=mix(bones[a+6],bones[b+6],t);
    const zx=mix(bones[a+8],bones[b+8],t),zy=mix(bones[a+9],bones[b+9],t),zz=mix(bones[a+10],bones[b+10],t);
    const u=x*xx+y*yx+z*zx+mix(bones[a+12],bones[b+12],t);
    const v=x*xy+y*yy+z*zy+mix(bones[a+13],bones[b+13],t)-center;
    const d=x*xz+y*yz+z*zz+mix(bones[a+14],bones[b+14],t);
    const k=h/(2*span*(1-d/770));
    screen[j]=w*.5+u*k;
    screen[j+1]=h*.5-v*k;
    screen[j+2]=d+256;
    let rx=nx*xx+ny*yx+nz*zx,ry=nx*xy+ny*yy+nz*zy,rz=nx*xz+ny*yz+nz*zz;
    if(rz<0){ rx=-rx; ry=-ry; rz=-rz; }
    const lit=max(0,-.525*rx+.64*ry+.57*rz);
    const edge=max(0,.98*rx+.19*ry-.16*rz);
    screen[j+3]=data[i+7]<0 ? data[i+6]*(.81+.29*lit)+.36*pow(1-clamp(rz),2.5) :
      data[i+6]*(.51+.69*lit+.19*max(0,-ry))+
      data[i+7]*(.94*pow(1-clamp(rz),2.5)+.46*edge*edge*edge);
  }
}
function raster(screen,indices,width,height,depth,light) {
  depth.fill(0);
  for(let i=0;i<indices.length;i+=3) {
    const a=indices[i]*4,b=indices[i+1]*4,c=indices[i+2]*4;
    const x=screen[a],y=screen[a+1],bx=screen[b],by=screen[b+1],cx=screen[c],cy=screen[c+1];
    const left=max(0,Math.ceil(min(x,bx,cx))),right=min(width-1,Math.floor(max(x,bx,cx)));
    if(left>right) continue;
    const top=max(0,Math.ceil(min(y,by,cy))),bottom=min(height-1,Math.floor(max(y,by,cy)));
    if(top>bottom) continue;
    const ux=bx-x,uy=by-y,vx=cx-x,vy=cy-y;
    const det=ux*vy-uy*vx;
    if(abs(det)<.00001) continue;
    const db=vy/det,dc=-uy/det;
    const za=screen[a+2],zb=screen[b+2]-za,zc=screen[c+2]-za;
    const la=screen[a+3],lb=screen[b+3]-la,lc=screen[c+3]-la;
    for(let row=top;row<=bottom;row++) {
      let wb=((left-x)*vy-(row-y)*vx)/det;
      let wc=((row-y)*ux-(left-x)*uy)/det;
      for(let col=left,id=row*width+left;col<=right;col++,id++,wb+=db,wc+=dc) {
        if(wb<0||wc<0||wb+wc>1)continue;
        const z=za+wb*zb+wc*zc;
        if(z>=depth[id]) {
          depth[id]=z;
          light[id]=la+wb*lb+wc*lc;
        }
      }
    }
  }
}
function bakeAtlas(model) {
  if(!model.atlas||model.baked)return;
  const {atlas,vertices,uv}=model;
  const canvas=document.createElement('canvas');
  canvas.width=atlas.width;canvas.height=atlas.height;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(atlas,0,0);
  const rgba=ctx.getImageData(0,0,atlas.width,atlas.height).data;
  for(let i=0,u=0;i<vertices.length;i+=STRIDE,u+=2){
    if(vertices[i+7]<-.5){
      const x=Math.floor(uv[u]*atlas.width)%atlas.width;
      const y=Math.floor(uv[u+1]*atlas.height)%atlas.height;
      const k=(y*atlas.width+x)*4;
      vertices[i+6]*=(rgba[k]*.213+rgba[k+1]*.715+rgba[k+2]*.072)/205;
    }else if(vertices[i+7]>0)vertices[i+6]=.145+.86*vertices[i+6];
  }
  model.baked=true;
}
export function software(canvas,mesh) {
  bakeAtlas(mesh);
  const ctx=canvas.getContext('2d',{alpha:true});
  let screen=new Float32Array(mesh.vertices.length/STRIDE*4);
  let picture,depth,light;
  return {
    upload(model) {
      bakeAtlas(model);
      mesh=model;
      screen=new Float32Array(mesh.vertices.length/STRIDE*4);
    },
    render(pose,bones) {
      mesh.animate?.(pose.reduce?0:pose.gaze??pose.time);
      const w=canvas.width,h=canvas.height,t=pose.reduce?0:pose.time;
      if(!picture||picture.width!==w||picture.height!==h) {
        picture=ctx.createImageData(w,h);
        depth=new Float32Array(w*h);
        light=new Float32Array(w*h);
      }
      project(mesh.vertices,screen,bones,w,h,pose);
      raster(screen,mesh.indices,w,h,depth,light);
      const rgba=picture.data;
      for(let y=0;y<h;y++) {
        const scan=sin((h-y)*6.283185/max(2.61,h/209)-t*1.85);
        const sweep=(1-y/h)*.78-t*.145+.61;
        const stripe=(pose.reduce?0:.22*Math.exp(-abs(sweep-Math.floor(sweep)-.41)*24))+.043*scan;
        for(let x=0,j=y*w;x<w;x++,j++) {
          const p=j*4;
          if(!depth[j]) { rgba[p+3]=0; continue; }
          const noise=((Math.imul(j+((t*8)|0),1597334677)>>>24)/255-.5)*.109;
          const f=light[j]+stripe+noise;
          const c=min(383,max(0,(f*256)|0))*3;
          rgba[p]=tint[c]; rgba[p+1]=tint[c+1]; rgba[p+2]=tint[c+2];
          const fade=mesh.atlas&&pose.center>110?clamp((.985-y/h)*9):1;
          rgba[p+3]=(187+34*f+11*scan+125*noise)*fade;
        }
      }
      ctx.putImageData(picture,0,0);
      ctx.fillStyle='#72ddff';
      for(const [p,a,r,k] of dust) {
        const y=(p+t*(.032+.12*k))%1;
        const size=max(1,h*(.001+.002*r));
        ctx.globalAlpha=.48*r*(.69+.31*cos(k*6+t*2.3))*(1-.64*y);
        ctx.fillRect(w*.5+h*.2*r*sin(a*6.28+t*.14),(.953-y*.937)*h,size,size);
      }
      ctx.globalAlpha=1;
    },
    destroy() { screen=picture=depth=light=null; }
  };
}
