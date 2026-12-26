import { STRIDE,joint } from './rig.js'
import { bindGaze,fromBase64,portraitSource,textureImage } from './studio.js'

// Local derivative of the approved v16 GLB. The build tool records the original
// eye animation before the quantized surface and the connected hair strips.
export function decodeMobile(bytes){
  const {buffer,byteOffset:start,byteLength:size}=bytes
  if(size<32)throw Error('Incomplete mobile portrait')
  const view=new DataView(buffer,start,size)
  const [tag,body,eyes,strands,knots,indexCount,frames,texture]=new Uint32Array(buffer,start,8)
  const surfaces=body+eyes,count=surfaces+strands*knots*2
  const expected=32+frames*20+eyes*120+surfaces*16+indexCount*2+strands*knots*20+texture
  if(tag!==0x36315353||!body||!eyes||!texture||count>100000||indexCount>150000||
    indexCount%3||frames!==145||![3,5].includes(knots)||size!==expected)
    throw Error('Invalid mobile portrait')
  let offset=32
  function floats(n){
    const data=new Float32Array(buffer,start+offset,n)
    offset+=4*n
    return data
  }
  const scene={times:floats(frames),weights:floats(frames*4)}
  const eye={positions:floats(eyes*3),normals:floats(eyes*3),
    targets:Array.from({length:4},()=>[floats(eyes*3),floats(eyes*3)])}
  const vertices=new Float32Array(count*STRIDE),uv=new Float32Array(count*2)
  const indices=new Uint32Array(indexCount+strands*(knots-1)*6)
  function readVertex(n,head,style){
    const i=n*STRIDE,scale=head?1024:320
    vertices[i]=view.getInt16(offset,true)/scale
    vertices[i+1]=view.getInt16(offset+2,true)/scale+(head?170:90)
    vertices[i+2]=view.getInt16(offset+4,true)/scale
    for(let c=0;c<3;c++)vertices[i+3+c]=view.getInt8(offset+6+c)/127
    vertices[i+6]=bytes[offset+9]/255
    vertices[i+7]=style
    return i
  }
  for(let n=0;n<surfaces;n++,offset+=16){
    const u=view.getUint16(offset+12,true),v=view.getUint16(offset+14,true)
    const i=readVertex(n,n>=body||v!==0,n>=body?-.35:v?-.6:.52)
    vertices[i+8]=bytes[offset+10]&15
    vertices[i+9]=bytes[offset+10]>>4
    vertices[i+10]=bytes[offset+11]/255
    uv[2*n]=u/64000;uv[2*n+1]=v/64000
  }
  const triangles=new Uint16Array(buffer,start+offset,indexCount)
  if(triangles.some(i=>i>=surfaces))throw Error('Invalid portrait indices')
  indices.set(triangles)
  offset+=indexCount*2
  let k=indexCount
  for(let n=surfaces;n<count;n++,offset+=10){
    const i=readVertex(n,true,-.3)
    vertices[i+8]=vertices[i+9]=joint.head
    if((n-surfaces)%2===0&&(n-surfaces)%(knots*2)>0){
      indices[k++]=n-2;indices[k++]=n-1;indices[k++]=n+1
      indices[k++]=n-2;indices[k++]=n+1;indices[k++]=n
    }
  }
  return {vertices,indices,uv,texture:bytes.subarray(offset),...bindGaze(scene,eye,vertices,body)}
}

export async function loadMobile(detail,signal){
  let bytes
  if(portraitSource[detail])bytes=fromBase64(portraitSource[detail])
  else {
    const url=name=>new URL('./portrait-v16-'+name+'.bin',import.meta.url)
    if(detail==='desk'&&typeof DecompressionStream==='function'){
      try{
        const file=await fetch(url('packed'),{signal})
        if(file.ok&&file.body){
          const stream=file.body.pipeThrough(new DecompressionStream('gzip'))
          bytes=new Uint8Array(await new Response(stream).arrayBuffer())
        }
      }catch(error){if(signal?.aborted)throw error}
    }
    if(!bytes){
      const response=await fetch(url(detail),{signal,priority:detail==='profile'?'low':'auto'})
      if(!response.ok)throw Error('Mobile portrait unavailable')
      bytes=new Uint8Array(await response.arrayBuffer())
    }
  }
  const {texture,...model}=decodeMobile(bytes)
  const atlas=await textureImage(texture,'image/webp')
  return {...model,atlas}
}
