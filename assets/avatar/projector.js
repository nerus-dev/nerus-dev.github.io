import {STRIDE, joint} from './rig.js';

const projection = `
uniform float uAspect;
uniform float uTime;
uniform float uHeight;
uniform float uMotion;
uniform vec2 uCamera;
uniform bool uStudio;
vec4 project(vec3 p){
  p.y -= uCamera.x;
  return vec4(p.x / (uCamera.y*uAspect),p.y / uCamera.y,-p.z/160.,1.-p.z/770.);
}
`;

const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPosition;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec2 aSurface;
layout(location=3) in vec3 aSkin;
layout(location=4) in vec2 aUV;
out vec2 vUV;
uniform mat4 uBone[${joint.count}];
uniform float uSpeech;
uniform float uExpression;
out vec3 vNormal;
out vec3 vWorld;
out vec3 vRest;
out float vOpening;
out vec2 vStyle;
${projection}
void main(){
  mat4 skin = uBone[int(aSkin.x)]*(1.-aSkin.z)+uBone[int(aSkin.y)]*aSkin.z;
  vRest = aPosition;
  vUV = aUV;
  vOpening=length((uBone[3]*vec4(0.,162.,10.,1.)-uBone[2]*vec4(0.,162.,10.,1.)).xyz);
  vec3 position=aPosition;
  if(aSurface.y<-.39 && position.z>5.) {
    // Deform in head space before applying the jaw and neck transforms.
    vec2 q=vec2(abs(position.x),position.y-(uStudio?1.6:0.));
    float visible=smoothstep(5.,8.,position.z);
    vec2 corner=(q-vec2(2.62,162.12))*vec2(.83,.92);
    vec2 cheek=(q-vec2(4.42,165.7))*vec2(.63,.55);
    vec2 brow=(q-vec2(3.12,170.95))*vec2(.58,1.21);
    float lift=visible*uExpression;
    float smile=lift*exp(-dot(corner,corner));
    float emphasis=uSpeech*(.31+.69*min(1.,vOpening*1.9));
    position.y+=smile*.235+lift*.13*exp(-dot(cheek,cheek));
    position.y+=.16*visible*emphasis*exp(-dot(brow,brow))*(1.+.15*sign(position.x));
    float lips=exp(-pow(abs(q.y-162.15)*1.38,2.))*(1.-smoothstep(1.,3.,q.x))*visible;
    float rounding=emphasis*(.5+.5*sin(9.2*uTime+.68*sin(4.1*uTime)));
    position.x+=sign(position.x)*(.116*smile-.18*rounding*lips);
    position.z+=.17*rounding*lips;
  }
  vWorld = (skin*vec4(position,1.)).xyz;
  vNormal = mat3(skin)*aNormal;
  vStyle = aSurface;
  gl_Position = project(vWorld);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vWorld;
in vec3 vRest;
in float vOpening;
in vec2 vStyle;
in vec2 vUV;
uniform sampler2D uAtlas;
out vec4 color;
${projection}
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
vec3 spectrum(float v){
  vec3 dark=vec3(.007,.055,.18);
  vec3 cobalt=vec3(.014,.25,.565);
  vec3 azure=vec3(.096,.609,.949);
  vec3 ice=vec3(.428,.862,1.);
  vec3 white=vec3(.924,1.,1.);
  vec3 c=mix(dark,cobalt,smoothstep(.02,.3,v));
  c=mix(c,azure,smoothstep(.24,.59,v));
  c=mix(c,ice,smoothstep(.48,.88,v));
  return mix(c,white,smoothstep(.79,1.17,v));
}
void main(){
  vec3 n=normalize(vNormal);
  vec3 view=normalize(vec3(0.,uCamera.x,770.)-vWorld);
  float ndv=dot(n,view);
  if(ndv<0.)n=-n;
  bool portrait=vStyle.y<0.;
  float rim=pow(max(0.,1.-abs(ndv)),2.5)*abs(vStyle.y);
  vec3 keyDir=normalize(vec3(-.69,.84,.74));
  float key=max(0.,dot(n,keyDir));
  float under=max(0.,dot(n,normalize(vec3(.23,-.82,.16))));
  float line=pow(max(0.,dot(n,normalize(vec3(.98,.19,-.16)))),3.);
  float shine=pow(max(0.,dot(n,normalize(keyDir+view))),23.);
  vec3 p=vRest;
  float value=vStyle.x*(.46+.72*key+.17*under+.14*shine)+.64*rim+.35*line*vStyle.y;
  if(uStudio){
    float albedo=vStyle.x;
    if(vStyle.y<-.5){
      albedo*=dot(texture(uAtlas,vUV).rgb,vec3(.213,.715,.072));
      value=(albedo*1.32-.046)*(.86+.29*key)+.23*rim+.033*line;
      float aperture=(1.-smoothstep(.021,.06+.07*vOpening,abs(p.y-163.76+.016*p.x*p.x)));
      float lips=aperture*(1.-smoothstep(1.2,2.6,abs(p.x)))*smoothstep(8.,10.,p.z);
      value=mix(value,.07,lips*min(1.,vOpening*2.2));
    }else if(portrait){
      value=albedo*(.84+.26*key)+.085*line+.22*rim+.058*shine;
    }else{
      value=(.145+.86*albedo)*(.67+.68*key+.12*under)+.48*rim+.14*line+.067*shine;
    }
  }else if(portrait) {
    value=vStyle.x*(.755+.34*key+.055*under)+.48*rim+.063*line;
    // Keep surface details in object space as the head turns.
    float front=smoothstep(4.5,7.8,p.z);
    vec2 eye=vec2(abs(p.x)-3.38,p.y-168.99);
    float aperture=1.-smoothstep(.32,.63,length(eye*vec2(.36,1.)));
    vec2 glint=vec2((eye.x+.17*sign(p.x)),eye.y-.17);
    float reflection=exp(-dot(glint,glint)*84.);
    float pupils=1.-smoothstep(.22,.36,length(eye));
    value+=front*aperture*(.65*reflection-.065*pupils+.056*smoothstep(.6,1.,abs(eye.x)));
    float lips=p.y-162.17+.12*pow(abs(p.x)/2.8,2.);
    float mouth=front*(1.-smoothstep(1.2,2.72,abs(p.x)));
    float gap=1.-smoothstep(.025,.078+.063*vOpening,abs(lips));
    float tooth=smoothstep(.29,.59,vOpening)*smoothstep(.012,.067,lips);
    value=mix(value,.048+.32*tooth,gap*mouth*min(.98,vOpening*2.3));
    float stubble=(1.-smoothstep(158.7,160.6,p.y-.128*p.x*p.x))*smoothstep(1.1,5.,p.z);
    if(vStyle.y<-.39) value+=stubble*(hash(floor(p.xy*11.+p.z*3.))-.72)*.067;
    float hair=smoothstep(175.2,176.7,p.y+.09*p.x*p.x)*(1.-smoothstep(.23,.51,vStyle.x));
    float flow=p.y-.25*p.x-.021*p.x*p.x+.12*p.z+.18*sin(.92*p.x+.64*p.z+.29*p.y);
    float fringe=sin(flow*19.)*.016+sin(flow*39.+sin(p.x))*.011+sin(flow*6.2)*.014;
    value+=hair*(.056*shine+fringe*(1.-smoothstep(.1,.28,fwidth(flow)))+.012);
    vec2 socket=(p.xy-vec2(-3.5,169.1))*vec2(.5,.86);
    value+=front*exp(-dot(socket,socket))*.053;
    if(abs(vStyle.y+.23)<.001) {
      float throat=abs(p.x)-2.5-.34*(p.y-153.);
      value+=smoothstep(1.,6.,p.z)*(.051*exp(-throat*throat)-.058*exp(-p.x*p.x*.35));
      value*=1.-.29*smoothstep(152.,157.6,p.y)*(1.-smoothstep(3.3,6.7,abs(p.x)));
    }
  } else {
    float cloth=smoothstep(90.,97.,p.y)*(1.-smoothstep(151.,157.,p.y));
    float occlusion=smoothstep(13.5,19.,abs(p.x))*(1.-smoothstep(19.,22.,abs(p.x)));
    value*=1.-cloth*occlusion*.31;
    value*=1.-.38*smoothstep(149.,154.,p.y)*(1.-smoothstep(155.,159.,p.y))*(1.-smoothstep(3.,9.,abs(p.x)));
  }
  float grain=hash(floor(gl_FragCoord.xy)+floor(uTime*8.)*.347);
  float y=gl_FragCoord.y/uHeight;
  float stripe=sin(gl_FragCoord.y*6.283185/max(2.61,uHeight/209.)-uTime*1.85);
  float sweep=fract(y*.78-uTime*.145+.61);
  float scan=exp(-abs(sweep-.41)*21.)*.18+exp(-abs(sweep-.41)*211.)*.34;
  float contour=pow(.5+.5*cos(vWorld.y*2.86-1.3*uTime),5.);
  float noise=(grain-.5)*.079;
  value+=(noise+.022*contour+.021*stripe + scan*uMotion)*(portrait?.21:.51);
  vec3 rgb=spectrum(value);
  float brightness=.978+.021*stripe+.03*grain;
  float alpha=clamp(.84+.09*value+.09*rim+.026*stripe+noise,.65,.99);
  if(portrait) {
    alpha=.96+.012*stripe;
    brightness=.985+.012*stripe+.008*grain;
  }
  if(uStudio){
    float crop=smoothstep(102.,126.,uCamera.x);
    alpha*=mix(1.,smoothstep(.016,.13,y),crop);
    alpha*=portrait?.97:.91;
    brightness+=scan*uMotion*.20+.019*stripe;
  }
  color=vec4(rgb*brightness*alpha,alpha);
}`;

const dustVertex = `#version 300 es
precision highp float;
out float vEnergy;
${projection}
float h(float n){return fract(sin(n+31.82)*7837.42);}
void main() {
  float i=float(gl_VertexID)+1.;
  float y=fract(h(i*2.1)+uTime*(.033+.13*h(i+4.)));
  float a=h(i+29.)*6.283185+uTime*.14;
  float radius=(.14+.86*h(i+9.))*(41.-y*7.);
  float ca=cos(a);
  vec3 p=vec3(radius*sin(a)+1.4*sin(y*16.+i),y*190.,radius*ca);
  gl_Position=project(p);
  float phase=h(i*37.)*6.283185+uTime*2.3;
  vEnergy=(.17+.83*h(i*12.))*(.61+.39*sin(phase))*(.98-.54*y)*smoothstep(0.,.06,y)*smoothstep(0.,.08,1.-y);
  gl_PointSize=max(1.46,uHeight*(.0022+.0032*h(i*14.)));
}`;
const dustFragment = `#version 300 es
precision highp float;
in float vEnergy;
out vec4 color;
void main(){
  float d=length(gl_PointCoord-.5);
  float f=(1.-smoothstep(.05,.5,d))*vEnergy;
  color=vec4(vec3(.49,.889,1.)*f,f);
}`;

function program(gl,vs,fs) {
  const p=gl.createProgram();
  for (const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
    const obj=gl.createShader(type);
    gl.shaderSource(obj,src);
    gl.compileShader(obj);
    if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS)) {
      const msg=gl.getShaderInfoLog(obj);
      gl.deleteShader(obj);
      gl.deleteProgram(p);
      throw new Error(msg);
    }
    gl.attachShader(p,obj);
    gl.deleteShader(obj);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)) {
    const msg=gl.getProgramInfoLog(p);
    gl.deleteProgram(p);
    throw new Error(msg);
  }
  const loc=name=>gl.getUniformLocation(p,name);
  const aspect=loc('uAspect'),height=loc('uHeight'),time=loc('uTime'),motion=loc('uMotion');
  const bones=loc('uBone[0]'), camera=loc('uCamera');
  const speech=loc('uSpeech'),expression=loc('uExpression');
  const studio=loc('uStudio');
  return {
    use(pose,matrices,isStudio=false){
      gl.useProgram(p);
      gl.uniform1i(studio,isStudio);
      gl.uniform1f(aspect,pose.aspect??gl.drawingBufferWidth/gl.drawingBufferHeight);
      gl.uniform2f(camera,pose.center??90.5,pose.span??99.5);
      gl.uniform1f(height,gl.drawingBufferHeight);
      gl.uniform1f(time,pose.reduce?0:pose.time);
      gl.uniform1f(motion,pose.reduce?0:1);
      if(bones) {
        gl.uniformMatrix4fv(bones,false,matrices);
        gl.uniform1f(speech,pose.speak);
        const smile=.46+.14*Math.cos(pose.time*.87)+.37*pose.speak*Math.cos(pose.speechTime*1.23);
        gl.uniform1f(expression,pose.reduce?.46:smile);
      }
    },
    destroy(){ gl.deleteProgram(p); }
  };
}

export function projector(gl,mesh) {
  const main=program(gl,vertex,fragment);
  const dust=program(gl,dustVertex,dustFragment);
  const vertexBuffer=gl.createBuffer(), indexBuffer=gl.createBuffer();
  const uvBuffer=gl.createBuffer(),atlas=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,atlas);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);
  function upload(model) {
    mesh=model;
    if(mesh.atlas){
      gl.bindBuffer(gl.ARRAY_BUFFER,uvBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,mesh.uv,gl.STATIC_DRAW);
      gl.enableVertexAttribArray(4);
      gl.vertexAttribPointer(4,2,gl.FLOAT,false,0,0);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mesh.atlas);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    }else gl.disableVertexAttribArray(4);
    gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);
  }
  upload(mesh);
  const attrs=[[3,0],[3,3],[2,6],[3,8]];
  attrs.forEach(([n,offset],loc)=>{
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,n,gl.FLOAT,false,STRIDE*4,offset*4);
  });
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.clearColor(0,0,0,0);
  return {
    upload,
    render(pose,matrices) {
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      if(mesh.animate){
        mesh.animate(pose.reduce?0:pose.gaze??pose.time);
        gl.bufferSubData(gl.ARRAY_BUFFER,mesh.eyeData.byteOffset,mesh.eyeData);
      }
      main.use(pose,matrices,!!mesh.atlas);
      gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_INT,0);
      dust.use(pose);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.POINTS,0,460);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    },
    destroy() {
      gl.deleteTexture(atlas);
      gl.deleteBuffer(uvBuffer);
      gl.deleteBuffer(vertexBuffer);
      gl.deleteBuffer(indexBuffer);
      main.destroy();
      dust.destroy();
    }
  };
}
