import {STRIDE, clamp, joint, abs, min, max} from './figure.js';

const fileLimit=12*1024*1024;
const pointLimit=120000;
const triangleLimit=160000;
const tones={hair:.218,beard:.25,skin:.82,shirt:.38,pants:.34,shoes:.22,metal:.96,eyes:.19};
const validGroup=/^(head|jaw|eyes|body|base|arm_[lr]|forearm_[lr]|hand_[lr])$/;

// Neutral, Y-up rest pose. Named groups can override the positional assignment.
function skin(x,y,part) {
  if (part==='base') return [0,0,0];
  if (part==='body') return [0,1,clamp((y-98)/11)];
  if (part==='head') return [1,2,clamp((y-153)/7)];
  if (part==='jaw') return [3,3,0];
  if (part==='eyes') return [4,4,0];
  const isArm=part.endsWith('_l') || part.endsWith('_r') ||
    (y>65&&y<151&&abs(x)>18.7+clamp((y-119)/23)*1.82);
  if (isArm) {
    const arm=part.endsWith('_l')||(!part&&x>0)?joint.left:joint.right;
    if(part.startsWith('hand_')) return [arm+2,arm+2,0];
    if(y<96) return [arm+2,arm+1,clamp((y-85)/5)];
    if(y<121) return [arm+1,arm,clamp((y-111)/10)];
    return [arm,1,clamp((y-143)/10)];
  }
  if (y>=153) return [1,2,clamp((y-153)/7)];
  return [0,1,clamp((y-98)/11)];
}

function indexOf(text,count) {
  if(!/^-?\d+$/.test(text)) throw new Error('Invalid OBJ index');
  const n=Number(text);
  const i=n<0 ? count+n : n-1;
  if(i<0||i>=count) throw new Error('Missing OBJ vertex');
  return i;
}

export function parsePortrait(text) {
  if (!text || text.length>fileLimit) throw new Error('Invalid OBJ size');
  const points=[],normals=[],source=[],tris=[];
  const refs=new Map();
  const bounds=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
  let group='',material='';
  for (const raw of text.split(/\r?\n/)) {
    const row=raw.split('#',1)[0].trim();
    if(!row) continue;
    const [op,...args]=row.split(/\s+/);
    if(op==='v'||op==='vn') {
      const values=args.slice(0,3).map(Number);
      if(values.length!==3 || values.some(v=>!Number.isFinite(v)||abs(v)>1e8)) throw new Error('Invalid OBJ coordinates');
      const list=op==='v'?points:normals;
      if(list.length>=pointLimit) throw new Error('OBJ point limit exceeded');
      list.push(values);
      if(op==='v') for(let j=0;j<3;j++) {
        bounds[j]=min(bounds[j],values[j]);
        bounds[j+3]=max(bounds[j+3],values[j]);
      }
    } else if (op==='o'||op==='g') {
      const id=(args[0]||'').toLowerCase();
      group=validGroup.test(id)?id:'';
    } else if (op==='usemtl') {
      const id=(args[0]||'').toLowerCase();
      material=Object.hasOwn(tones,id)?id:'';
    } else if (op==='f') {
      if(args.length<3||args.length>64) throw new Error('OBJ requires triangles or convex polygons');
      const face=args.map(token=>{
        const [v,,n]=token.split('/');
        const vi=indexOf(v,points.length);
        const ni=n?indexOf(n,normals.length):-1;
        const key=[vi,ni,group,material].join('/');
        if(!refs.has(key)) {
          if(source.length>pointLimit*2) throw new Error('OBJ split vertex limit exceeded');
          refs.set(key,source.length);
          source.push([vi,ni,group,material]);
        }
        return refs.get(key);
      });
      for(let i=2;i<face.length;i++) {
        if(tris.length>=triangleLimit*3) throw new Error('OBJ triangle limit exceeded');
        tris.push(face[0],face[i-1],face[i]);
      }
    }
  }
  const height=bounds[4]-bounds[1];
  if (!tris.length||height<=1e-8||(bounds[3]-bounds[0])>height*.55||(bounds[5]-bounds[2])>height*.54)
    throw new Error('Expected an upright full-length portrait with arms lowered');
  const scale=183/height;
  const midX=(bounds[0]+bounds[3])/2;
  let waistLow=Infinity,waistHigh=-Infinity;
  for(const [x,y,z] of points) {
    const h=(y-bounds[1])*scale;
    if (h>101&&h<147&&abs(x-midX)*scale<17) {
      waistLow=min(waistLow,z);
      waistHigh=max(waistHigh,z);
    }
  }
  const midZ=Number.isFinite(waistLow)?(waistLow+waistHigh)/2:(bounds[2]+bounds[5])/2;
  const vertices=new Float32Array(source.length*STRIDE);
  source.forEach(([vi,ni,part,mat],i)=>{
    const raw=points[vi];
    const x=(raw[0]-midX)*scale,y=(raw[1]-bounds[1])*scale+.3,z=(raw[2]-midZ)*scale;
    const bone=skin(x,y,part);
    const tone=tones[mat]??(y>154 || (abs(x)>18.5&&y>65&&y<=107) ? .74 : .39);
    vertices.set([x,y,z,...(normals[ni]||[0,0,0]),tone,.95,...bone],i*STRIDE);
  });
  for(let i=0;i<tris.length;i+=3) {
    const a=tris[i]*STRIDE,b=tris[i+1]*STRIDE,c=tris[i+2]*STRIDE;
    const u=vertices[b]-vertices[a],v=vertices[b+1]-vertices[a+1],w=vertices[b+2]-vertices[a+2];
    const l=vertices[c]-vertices[a],m=vertices[c+1]-vertices[a+1],n=vertices[c+2]-vertices[a+2];
    for(let j=0;j<3;j++) {
      const idx=tris[i+j];
      if(source[idx][1]!==-1) continue;
      vertices[idx*STRIDE+3]+=v*n-w*m;
      vertices[idx*STRIDE+4]+=w*l-u*n;
      vertices[idx*STRIDE+5]+=u*m-v*l;
    }
  }
  for(let i=3;i<vertices.length;i+=STRIDE) {
    const r=Math.hypot(vertices[i],vertices[i+1],vertices[i+2]);
    if(r<1e-8) {vertices[i]=0;vertices[i+1]=0;vertices[i+2]=1;continue;}
    for(let j=i;j<i+3;j++) vertices[j]/=r;
  }
  return {vertices,indices:new Uint32Array(tris)};
}

export async function loadPortrait(path,signal) {
  const url=new URL(path,document.baseURI);
  if(!/^https?:$/.test(url.protocol)||url.origin!==location.origin||!url.pathname.toLowerCase().endsWith('.obj'))
    throw new Error('Expected an OBJ on the same server as the site');
  const response=await fetch(url,{signal,credentials:'omit',mode:'same-origin',redirect:'error'});
  if(!response.ok || Number(response.headers.get('Content-Length'))>fileLimit)
    throw new Error('Cannot load the requested OBJ');
  const reader=response.body.getReader(), decoder=new TextDecoder();
  let count=0,text='';
  while(true) {
    const {done,value}=await reader.read();
    if(done) break;
    count+=value.byteLength;
    if(count>fileLimit) {
      await reader.cancel();
      throw new Error('The OBJ exceeds 12 MiB');
    }
    text+=decoder.decode(value,{stream:true});
  }
  return parsePortrait(text+decoder.decode());
}
