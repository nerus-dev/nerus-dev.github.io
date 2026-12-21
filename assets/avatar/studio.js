import {STRIDE, joint} from './rig.js'

// Binary-preserving transport for both the existing JSON-only asset route and file://.
export const portraitSource={url:'./assets/avatar/portrait-v16.json'}

export function decodeStudio(bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.length)
  const word=offset=>view.getUint32(offset,true)
  if(word(0)!==0x46546c67||word(4)!==2||word(8)!==bytes.length||word(16)!==0x4e4f534a)
    throw Error('Invalid portrait GLB')
  const end=20+word(12),bin=end+8
  const doc=JSON.parse(new TextDecoder().decode(bytes.subarray(20,end)))
  if(word(end+4)!==0x004e4942||bin+word(end)!==bytes.length)throw Error('Missing portrait buffer')
  function block(viewIndex,Type,n){
    const v=doc.bufferViews[viewIndex]
    if(!Type||!n||v.byteStride||v.byteLength!==n*Type.BYTES_PER_ELEMENT)
      throw Error('Unexpected portrait accessor')
    return new Type(bytes.buffer,bytes.byteOffset+bin+(v.byteOffset||0),n)
  }
  function data(index){
    const a=doc.accessors[index]
    const Type=({5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType]
    const n=a.count*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4})[a.type]
    if(!a.sparse)return block(a.bufferView,Type,n)
    const {indices,values,count}=a.sparse
    if(indices.componentType!==5123||a.type!=='VEC3'||a.bufferView!=null)
      throw Error('Unexpected sparse morph target')
    const dense=new Type(n),ids=block(indices.bufferView,Uint16Array,count)
    const offsets=block(values.bufferView,Type,3*count)
    for(let k=0;k<count;k++)dense.set(offsets.subarray(3*k,3*k+3),ids[k]*3)
    return dense
  }
  const parts=['Suren','Eyes','Hair | Brushed'].map(name=>{
    const node=doc.nodes.find(n=>n.name===name)
    const p=doc.meshes[node.mesh].primitives[0],attr=p.attributes
    return {positions:data(attr.POSITION),normals:data(attr.NORMAL),colors:data(attr.COLOR_0),
      indices:data(p.indices),uv:name==='Suren'?data(attr.TEXCOORD_0):null,
      targets:p.targets?.map(t=>[data(t.POSITION),data(t.NORMAL)])}
  })
  const anim=doc.animations[0],channel=anim.channels[0],sampler=anim.samplers[channel.sampler]
  if(doc.nodes[channel.target.node].name!=='Eyes'||sampler.interpolation!=='LINEAR'||
    parts[1].targets.length!==4||parts[0].positions.length!==80755*3)throw Error('Expected portrait 16')
  const times=data(sampler.input),weights=data(sampler.output)
  const image=doc.bufferViews[doc.images[0].bufferView]
  const png=bytes.subarray(bin+image.byteOffset,bin+image.byteOffset+image.byteLength)
  return {parts,times,weights,png}
}

export function gazeAt({times,weights},time,out=new Float32Array(4)){
  const duration=times.at(-1)-times[0],t=times[0]+time%duration
  let k=1
  while(k<times.length-1&&times[k]<t)k++
  const u=(t-times[k-1])/(times[k]-times[k-1])
  for(let j=0;j<4;j++)out[j]=weights[4*k-4+j]*(1-u)+weights[4*k+j]*u
  return out
}

function smooth(a,b,y){
  const x=Math.min(1,Math.max(0,(y-a)/(b-a)))
  return x*x*(3-2*x)
}

// The approved export contains disconnected garment, hand and facial islands.
// Bind those exact islands instead of cutting across the sleeves by X coordinate.
function bind(v,i,n,x,y,z){
  let a=joint.base,b=joint.body,f=smooth(84,110,y)
  if(n>=15199){
    a=joint.head;b=joint.jaw
    f=(1-smooth(163.25,164.04,y))*smooth(2,9,z)*(1-smooth(3,7,Math.abs(x)))
  }else if(n>=12179){
    const arm=x>0?joint.left:joint.right
    if(y>130){a=joint.body;b=arm;f=1-smooth(134,154,y)}
    else if(y>99){a=arm;b=arm+1;f=1-smooth(106,122,y)}
    else {a=arm+1;b=arm+2;f=1-smooth(85,97,y)}
  }else if(n>=11387){
    a=joint.body;b=joint.head;f=smooth(155,163,y)
  }
  v[i+8]=a;v[i+9]=b;v[i+10]=f
}

export function studioMesh(scene,atlas){
  const {parts}=scene
  const count=parts.reduce((n,p)=>n+p.positions.length/3,0)
  const vertices=new Float32Array(count*STRIDE),uv=new Float32Array(count*2)
  const indices=new Uint32Array(parts.reduce((n,p)=>n+p.indices.length,0))
  const eyes=parts[1],firstEye=parts[0].positions.length/3
  let base=0,index=0
  for(const p of parts){
    const body=p===parts[0],width=body?4:3,scale=body?1/65535:1
    for(let n=0;n<p.positions.length/3;n++){
      const i=(base+n)*STRIDE,j=n*width
      for(let c=0;c<3;c++){
        vertices[i+c]=100*p.positions[3*n+c]
        vertices[i+3+c]=p.normals[3*n+c]
      }
      const brightness=Math.sqrt((.213*p.colors[j]+.715*p.colors[j+1]+.072*p.colors[j+2])*scale)
      vertices[i+6]=brightness
      vertices[i+7]=body?(n>=15199?-.6:.52):p===eyes?-.35:-.3
      bind(vertices,i,n+base,vertices[i],vertices[i+1],vertices[i+2])
    }
    if(body)uv.set(p.uv)
    for(const n of p.indices)indices[index++]=base+n
    base+=p.positions.length/3
  }
  return {vertices,indices,uv,atlas,...bindGaze(scene,eyes,vertices,firstEye)}
}

export function bindGaze(scene,eyes,vertices,firstEye){
  const weights=new Float32Array(4)
  const eyeData=vertices.subarray(firstEye*STRIDE,(firstEye+eyes.positions.length/3)*STRIDE)
  function animate(t){
    gazeAt(scene,t,weights)
    for(let n=0;n<eyes.positions.length;n++){
      let pos=eyes.positions[n],normal=eyes.normals[n]
      for(let m=0;m<4;m++){
        pos+=weights[m]*eyes.targets[m][0][n]
        normal+=weights[m]*eyes.targets[m][1][n]
      }
      const i=Math.floor(n/3)*STRIDE+n%3
      eyeData[i]=pos*100;eyeData[i+3]=normal
    }
  }
  return {animate,eyeData,weights}
}

export function fromBase64(text){
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text)
  const binary=atob(text),bytes=new Uint8Array(binary.length)
  for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i)
  return bytes
}

export async function textureImage(bytes,type){
  const blob=new Blob([bytes],{type})
  if(typeof createImageBitmap==='function'){
    try{return await createImageBitmap(blob)}catch{}
  }
  // Older mobile engines can decode WebP in an image but not an ImageBitmap.
  const src=URL.createObjectURL(blob),image=new Image()
  try{
    image.src=src
    await image.decode()
    return image
  }finally{URL.revokeObjectURL(src)}
}

export async function loadStudio(signal){
  let source=portraitSource.data
  if(!source){
    const response=await fetch(portraitSource.url,{signal})
    if(!response.ok)throw Error('Portrait unavailable')
    source=await response.json()
  }
  const scene=decodeStudio(fromBase64(source.glb))
  const atlas=await textureImage(scene.png,'image/png')
  return studioMesh(scene,atlas)
}
