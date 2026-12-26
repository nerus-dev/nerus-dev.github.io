var Ht=2*Math.PI,{sin:T,cos:C,abs:X,exp:Q,pow:et,min:$,max:j,sqrt:Wt}=Math,W=t=>j(0,$(1,t)),O=(t,n,e)=>t+(n-t)*e;var M={base:0,body:1,head:2,jaw:3,eyes:4,right:5,left:8,rightFingers:11,leftFingers:15,count:19};function lt(t){return()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296)}var Ut=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);function Ft(t,n){let e=new Float32Array(16);for(let o=0;o<16;o+=4)for(let r=0;r<4;r++)e[o+r]=t[r]*n[o]+t[r+4]*n[o+1]+t[r+8]*n[o+2]+t[r+12]*n[o+3];return e}function G(t,n,e,o,r,f,a,i=0,u=1){let l=T(r),c=C(r),p=T(a),v=C(a),g=T(f),w=C(f),h=new Float32Array([v*w-p*l*g,p*w+v*l*g,-c*g,0,-p*c*u,v*c*u,l*u,0,v*g+p*l*w,p*g-v*l*w,c*w,0,0,0,0,1]);return h[12]=n-n*h[0]-e*h[4]-o*h[8],h[13]=e+i-n*h[1]-e*h[5]-o*h[9],h[14]=o-n*h[2]-e*h[6]-o*h[10],Ft(t,h)}var pt=t=>W(t)*W(t)*(3-2*W(t)),dt=t=>Math.atan2(T(t),C(t)),J=(t,n,e,o=.51,r=.64)=>pt((t-n)/o)*pt((e-t)/r);function ht(t=!1){return{time:0,turn:-.38,focus:0,speak:0,speechTime:0,reduce:t,focused:!1,speaking:!1}}function mt(t,n){t.time+=n;let e=(r,f,a)=>O(r,+f,1-Q(-n*a));if(t.reduce){t.turn=t.focused?0:-.22,t.focus=+t.focused,t.speak=0;return}t.focus=e(t.focus,t.focused,4.1),t.speak=e(t.speak,t.speaking,5.4),t.speaking&&(t.speechTime+=n);let o=t.speaking?W(t.energy??.4):0;t.level=e(t.level??0,o,o>(t.level??0)?32:18),t.focused?t.turn=dt(t.turn)*Q(-n*4.49):t.turn=dt(t.turn+n*(.202-.079*C(t.turn)))}function vt(t){let{turn:n,focus:e,speak:o}=t,r=t.reduce?0:t.time,f=t.speechTime,a=f%12,i=T(r*1.62)*.52+.14*T(r*2.37),u=(.4+.6*X(T(f*3.61+.22)))*(.76+.24*C(2.4*f)),l=T(f*4.91+.06)*u,c=new Float32Array(M.count*16),p=G(Ut(),0,90.5,0,.032,n,0);c.set(p,0);let v=G(p,0,98,0,.009*i+.016*e+.016*l*o,-.045+.03*T(r*.74)+o*.039*T(1.81*f),-.013+.009*T(.55*r)+o*.008*T(2.9*f),0,1+.006*i);c.set(v,16*M.body);let g=G(v,0,156,0,.048+.025*T(r*.93)+o*(.046*l+.032*T(f*2.53)),.068+.046*T(r*.81)+o*.071*T(f*1.44),.013+.012*T(.79*r)+.025*o*T(1.62*f));c.set(g,16*M.head);let w=o*(t.energy==null?(.089+.76*X(T(14*f)+.29*T(21.7*f)))*u:(t.level??t.energy)*(.74+.25*X(T(14*f))));c.set(G(g,0,165,-1,.059*w,0,0),16*M.jaw);let h=r%13.8,s=d=>Q(-((h-d)**2)/(h<d?.0024:.0055)),m=1-.94*(s(2.91)+s(7.95)+s(11.34)+.52*s(11.64));c.set(G(g,0,168.98,9,0,0,0,0,m),16*M.eyes);for(let d of[-1,1]){let b=d>0?M.left:M.right,S=J(a,.06,3.22,.84,.95)+.89*J(a,5.47,9.06,.65,.79)+.4*J(a,9.94,11.94,.94,.88),U=J(a,2.61,7.58,.71,.84)+.91*J(a,8.32,11.82,.92,.92),A=(d<0?S:U)*o*(.78+.14*u),k=T(3.88*f+1.27*d),I=.133+.075*e+.081*(d>0?1:0),B=G(v,d*18.97,146,-.54,.039*d-.018-.016*T(r*1.16+d)-A*(.22+.072*k),-.06*d-A*d*(.28+.31*T(1.45*f+.18*d)),d*(.036+.019*(d<0?1:0)+.012*i+A*(.125+.078*T(2.57*f+d))));c.set(B,16*b);let x=G(B,d*23.39,116,-.72,-I-A*(1.26+.19*k+.086*l),d*(.057+A*(.981+.23*C(2.46*f+d))),d*(-.025-.018*e-.092*A));c.set(x,16*(b+1));let F=G(x,d*23.84,88.51,2.34,.052+.13*k*A,d*A*.15*C(4.14*f+d),d*(.026+.16*A*T(4.66*f+d)));c.set(F,16*(b+2));let _=d>0?M.leftFingers:M.rightFingers;for(let R of[0,1]){let D=O(.135+.048*R+.025*T(r*.9+d),.055+.054*C(4.21*f+d+R*.3),A),L=G(F,d*(23.57-.23*R),78.86,4.94-3.67*R,(R===0?1:-1)*.045*(1-A),0,-d*D),N=G(L,d*(23.4-.64*R),74.46,4.94-3.67*R,0,0,-d*D*.81);c.set(L,16*(_+2*R)),c.set(N,16*(_+2*R+1))}}return c}var ot=`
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
`,It=`#version 300 es
precision highp float;
layout(location=0) in vec3 aPosition;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec2 aSurface;
layout(location=3) in vec3 aSkin;
layout(location=4) in vec2 aUV;
out vec2 vUV;
uniform mat4 uBone[${M.count}];
uniform float uSpeech;
uniform float uExpression;
out vec3 vNormal;
out vec3 vWorld;
out vec3 vRest;
out float vOpening;
out vec2 vStyle;
${ot}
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
}`,Bt=`#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vWorld;
in vec3 vRest;
in float vOpening;
in vec2 vStyle;
in vec2 vUV;
uniform sampler2D uAtlas;
out vec4 color;
${ot}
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
}`,zt=`#version 300 es
precision highp float;
out float vEnergy;
${ot}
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
}`,_t=`#version 300 es
precision highp float;
in float vEnergy;
out vec4 color;
void main(){
  float d=length(gl_PointCoord-.5);
  float f=(1.-smoothstep(.05,.5,d))*vEnergy;
  color=vec4(vec3(.49,.889,1.)*f,f);
}`;function yt(t,n,e){let o=t.createProgram();for(let[w,h]of[[t.VERTEX_SHADER,n],[t.FRAGMENT_SHADER,e]]){let s=t.createShader(w);if(t.shaderSource(s,h),t.compileShader(s),!t.getShaderParameter(s,t.COMPILE_STATUS)){let m=t.getShaderInfoLog(s);throw t.deleteShader(s),t.deleteProgram(o),new Error(m)}t.attachShader(o,s),t.deleteShader(s)}if(t.linkProgram(o),!t.getProgramParameter(o,t.LINK_STATUS)){let w=t.getProgramInfoLog(o);throw t.deleteProgram(o),new Error(w)}let r=w=>t.getUniformLocation(o,w),f=r("uAspect"),a=r("uHeight"),i=r("uTime"),u=r("uMotion"),l=r("uBone[0]"),c=r("uCamera"),p=r("uSpeech"),v=r("uExpression"),g=r("uStudio");return{use(w,h,s=!1){if(t.useProgram(o),t.uniform1i(g,s),t.uniform1f(f,w.aspect??t.drawingBufferWidth/t.drawingBufferHeight),t.uniform2f(c,w.center??90.5,w.span??99.5),t.uniform1f(a,t.drawingBufferHeight),t.uniform1f(i,w.reduce?0:w.time),t.uniform1f(u,w.reduce?0:1),l){t.uniformMatrix4fv(l,!1,h),t.uniform1f(p,w.speak);let m=.46+.14*Math.cos(w.time*.87)+.37*w.speak*Math.cos(w.speechTime*1.23);t.uniform1f(v,w.reduce?.46:m)}},destroy(){t.deleteProgram(o)}}}function wt(t,n){let e=yt(t,It,Bt),o=yt(t,zt,_t),r=t.createBuffer(),f=t.createBuffer(),a=t.createBuffer(),i=t.createTexture();t.bindTexture(t.TEXTURE_2D,i),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array([255,255,255,255])),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.bindBuffer(t.ARRAY_BUFFER,r),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,f);function u(c){n=c,n.atlas?(t.bindBuffer(t.ARRAY_BUFFER,a),t.bufferData(t.ARRAY_BUFFER,n.uv,t.STATIC_DRAW),t.enableVertexAttribArray(4),t.vertexAttribPointer(4,2,t.FLOAT,!1,0,0),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,n.atlas),t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR)):t.disableVertexAttribArray(4),t.bindBuffer(t.ARRAY_BUFFER,r),t.bufferData(t.ARRAY_BUFFER,n.vertices,t.STATIC_DRAW),t.bufferData(t.ELEMENT_ARRAY_BUFFER,n.indices,t.STATIC_DRAW)}return u(n),[[3,0],[3,3],[2,6],[3,8]].forEach(([c,p],v)=>{t.enableVertexAttribArray(v),t.vertexAttribPointer(v,c,t.FLOAT,!1,44,p*4)}),t.enable(t.DEPTH_TEST),t.depthFunc(t.LEQUAL),t.clearColor(0,0,0,0),{upload:u,render(c,p){t.viewport(0,0,t.drawingBufferWidth,t.drawingBufferHeight),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),n.animate&&(n.animate(c.reduce?0:c.gaze??c.time),t.bufferSubData(t.ARRAY_BUFFER,n.eyeData.byteOffset,n.eyeData)),e.use(c,p,!!n.atlas),t.drawElements(t.TRIANGLES,n.indices.length,t.UNSIGNED_INT,0),o.use(c),t.depthMask(!1),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.drawArrays(t.POINTS,0,460),t.disable(t.BLEND),t.depthMask(!0)},destroy(){t.deleteTexture(i),t.deleteBuffer(a),t.deleteBuffer(r),t.deleteBuffer(f),e.destroy(),o.destroy()}}}var gt=[],Z=lt(5133);for(let t=0;t<280;t++)gt.push([Z(),Z(),Z(),Z()]);function Dt(){let t=[[0,2,14,46],[.3,4,64,144],[.57,24,155,242],[.86,109,220,255],[1.17,236,255,255]],n=new Uint8ClampedArray(384*3),e=1;for(let o=0;o<384;o++){let r=o/256;e<t.length-1&&r>t[e][0]&&e++;let f=t[e-1],a=t[e],i=W((r-f[0])/(a[0]-f[0]));for(let u=0;u<3;u++)n[o*3+u]=O(f[u+1],a[u+1],i)}return n}var rt=Dt();function Lt(t,n,e,o,r,{center:f=90.5,span:a=99.5}){for(let i=0,u=0;i<t.length;i+=11,u+=4){let l=t[i],c=t[i+1],p=t[i+2],v=t[i+3],g=t[i+4],w=t[i+5],h=t[i+8]*16,s=t[i+9]*16,m=t[i+10],d=O(e[h],e[s],m),b=O(e[h+1],e[s+1],m),S=O(e[h+2],e[s+2],m),U=O(e[h+4],e[s+4],m),A=O(e[h+5],e[s+5],m),k=O(e[h+6],e[s+6],m),I=O(e[h+8],e[s+8],m),B=O(e[h+9],e[s+9],m),x=O(e[h+10],e[s+10],m),F=l*d+c*U+p*I+O(e[h+12],e[s+12],m),_=l*b+c*A+p*B+O(e[h+13],e[s+13],m)-f,R=l*S+c*k+p*x+O(e[h+14],e[s+14],m),D=r/(2*a*(1-R/770));n[u]=o*.5+F*D,n[u+1]=r*.5-_*D,n[u+2]=R+256;let L=v*d+g*U+w*I,N=v*b+g*A+w*B,z=v*S+g*k+w*x;z<0&&(L=-L,N=-N,z=-z);let V=j(0,-.525*L+.64*N+.57*z),H=j(0,.98*L+.19*N-.16*z);n[u+3]=t[i+7]<0?t[i+6]*(.81+.29*V)+.36*et(1-W(z),2.5):t[i+6]*(.51+.69*V+.19*j(0,-N))+t[i+7]*(.94*et(1-W(z),2.5)+.46*H*H*H)}}function Ot(t,n,e,o,r,f){r.fill(0);for(let a=0;a<n.length;a+=3){let i=n[a]*4,u=n[a+1]*4,l=n[a+2]*4,c=t[i],p=t[i+1],v=t[u],g=t[u+1],w=t[l],h=t[l+1],s=j(0,Math.ceil($(c,v,w))),m=$(e-1,Math.floor(j(c,v,w)));if(s>m)continue;let d=j(0,Math.ceil($(p,g,h))),b=$(o-1,Math.floor(j(p,g,h)));if(d>b)continue;let S=v-c,U=g-p,A=w-c,k=h-p,I=S*k-U*A;if(X(I)<1e-5)continue;let B=k/I,x=-U/I,F=t[i+2],_=t[u+2]-F,R=t[l+2]-F,D=t[i+3],L=t[u+3]-D,N=t[l+3]-D;for(let z=d;z<=b;z++){let V=((s-c)*k-(z-p)*A)/I,H=((z-p)*S-(s-c)*U)/I;for(let y=s,E=z*e+s;y<=m;y++,E++,V+=B,H+=x){if(V<0||H<0||V+H>1)continue;let Y=F+V*_+H*R;Y>=r[E]&&(r[E]=Y,f[E]=D+V*L+H*N)}}}}function xt(t){if(!t.atlas||t.baked)return;let{atlas:n,vertices:e,uv:o}=t,r=document.createElement("canvas");r.width=n.width,r.height=n.height;let f=r.getContext("2d");f.drawImage(n,0,0);let a=f.getImageData(0,0,n.width,n.height).data;for(let i=0,u=0;i<e.length;i+=11,u+=2)if(e[i+7]<-.5){let l=Math.floor(o[u]*n.width)%n.width,p=(Math.floor(o[u+1]*n.height)%n.height*n.width+l)*4;e[i+6]*=(a[p]*.213+a[p+1]*.715+a[p+2]*.072)/205}else e[i+7]>0&&(e[i+6]=.145+.86*e[i+6]);t.baked=!0}function bt(t,n){xt(n);let e=t.getContext("2d",{alpha:!0}),o=new Float32Array(n.vertices.length/11*4),r,f,a;return{upload(i){xt(i),n=i,o=new Float32Array(n.vertices.length/11*4)},render(i,u){n.animate?.(i.reduce?0:i.gaze??i.time);let l=t.width,c=t.height,p=i.reduce?0:i.time;(!r||r.width!==l||r.height!==c)&&(r=e.createImageData(l,c),f=new Float32Array(l*c),a=new Float32Array(l*c)),Lt(n.vertices,o,u,l,c,i),Ot(o,n.indices,l,c,f,a);let v=r.data;for(let g=0;g<c;g++){let w=T((c-g)*6.283185/j(2.61,c/209)-p*1.85),h=(1-g/c)*.78-p*.145+.61,s=(i.reduce?0:.22*Math.exp(-X(h-Math.floor(h)-.41)*24))+.043*w;for(let m=0,d=g*l;m<l;m++,d++){let b=d*4;if(!f[d]){v[b+3]=0;continue}let S=((Math.imul(d+(p*8|0),1597334677)>>>24)/255-.5)*.109,U=a[d]+s+S,A=$(383,j(0,U*256|0))*3;v[b]=rt[A],v[b+1]=rt[A+1],v[b+2]=rt[A+2];let k=n.atlas&&i.center>110?W((.985-g/c)*9):1;v[b+3]=(187+34*U+11*w+125*S)*k}}e.putImageData(r,0,0),e.fillStyle="#72ddff";for(let[g,w,h,s]of gt){let m=(g+p*(.032+.12*s))%1,d=j(1,c*(.001+.002*h));e.globalAlpha=.48*h*(.69+.31*C(s*6+p*2.3))*(1-.64*m),e.fillRect(l*.5+c*.2*h*T(w*6.28+p*.14),(.953-m*.937)*c,d,d)}e.globalAlpha=1},destroy(){o=r=f=a=null}}}var K={url:"./assets/avatar/portrait-v16.json"};function Pt(t){let n=new DataView(t.buffer,t.byteOffset,t.length),e=s=>n.getUint32(s,!0);if(e(0)!==1179937895||e(4)!==2||e(8)!==t.length||e(16)!==1313821514)throw Error("Invalid portrait GLB");let o=20+e(12),r=o+8,f=JSON.parse(new TextDecoder().decode(t.subarray(20,o)));if(e(o+4)!==5130562||r+e(o)!==t.length)throw Error("Missing portrait buffer");function a(s,m,d){let b=f.bufferViews[s];if(!m||!d||b.byteStride||b.byteLength!==d*m.BYTES_PER_ELEMENT)throw Error("Unexpected portrait accessor");return new m(t.buffer,t.byteOffset+r+(b.byteOffset||0),d)}function i(s){let m=f.accessors[s],d={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[m.componentType],b=m.count*{SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[m.type];if(!m.sparse)return a(m.bufferView,d,b);let{indices:S,values:U,count:A}=m.sparse;if(S.componentType!==5123||m.type!=="VEC3"||m.bufferView!=null)throw Error("Unexpected sparse morph target");let k=new d(b),I=a(S.bufferView,Uint16Array,A),B=a(U.bufferView,d,3*A);for(let x=0;x<A;x++)k.set(B.subarray(3*x,3*x+3),I[x]*3);return k}let u=["Suren","Eyes","Hair | Brushed"].map(s=>{let m=f.nodes.find(S=>S.name===s),d=f.meshes[m.mesh].primitives[0],b=d.attributes;return{positions:i(b.POSITION),normals:i(b.NORMAL),colors:i(b.COLOR_0),indices:i(d.indices),uv:s==="Suren"?i(b.TEXCOORD_0):null,targets:d.targets?.map(S=>[i(S.POSITION),i(S.NORMAL)])}}),l=f.animations[0],c=l.channels[0],p=l.samplers[c.sampler];if(f.nodes[c.target.node].name!=="Eyes"||p.interpolation!=="LINEAR"||u[1].targets.length!==4||u[0].positions.length!==80755*3)throw Error("Expected portrait 16");let v=i(p.input),g=i(p.output),w=f.bufferViews[f.images[0].bufferView],h=t.subarray(r+w.byteOffset,r+w.byteOffset+w.byteLength);return{parts:u,times:v,weights:g,png:h}}function Nt({times:t,weights:n},e,o=new Float32Array(4)){let r=t.at(-1)-t[0],f=t[0]+e%r,a=1;for(;a<t.length-1&&t[a]<f;)a++;let i=(f-t[a-1])/(t[a]-t[a-1]);for(let u=0;u<4;u++)o[u]=n[4*a-4+u]*(1-i)+n[4*a+u]*i;return o}function q(t,n,e){let o=Math.min(1,Math.max(0,(e-t)/(n-t)));return o*o*(3-2*o)}function Ct(t,n,e,o,r,f){let a=M.base,i=M.body,u=q(84,110,r);if(e>=15199)a=M.head,i=M.jaw,u=(1-q(163.25,164.04,r))*q(2,9,f)*(1-q(3,7,Math.abs(o)));else if(e>=12179){let l=o>0?M.left:M.right;r>130?(a=M.body,i=l,u=1-q(134,154,r)):r>99?(a=l,i=l+1,u=1-q(106,122,r)):(a=l+1,i=l+2,u=1-q(85,97,r))}else e>=11387&&(a=M.body,i=M.head,u=q(155,163,r));t[n+8]=a,t[n+9]=i,t[n+10]=u}function jt(t,n){let{parts:e}=t,o=e.reduce((p,v)=>p+v.positions.length/3,0),r=new Float32Array(o*11),f=new Float32Array(o*2),a=new Uint32Array(e.reduce((p,v)=>p+v.indices.length,0)),i=e[1],u=e[0].positions.length/3,l=0,c=0;for(let p of e){let v=p===e[0],g=v?4:3,w=v?1/65535:1;for(let h=0;h<p.positions.length/3;h++){let s=(l+h)*11,m=h*g;for(let b=0;b<3;b++)r[s+b]=100*p.positions[3*h+b],r[s+3+b]=p.normals[3*h+b];let d=Math.sqrt((.213*p.colors[m]+.715*p.colors[m+1]+.072*p.colors[m+2])*w);r[s+6]=d,r[s+7]=v?h>=15199?-.6:.52:p===i?-.35:-.3,Ct(r,s,h+l,r[s],r[s+1],r[s+2])}v&&f.set(p.uv);for(let h of p.indices)a[c++]=l+h;l+=p.positions.length/3}return{vertices:r,indices:a,uv:f,atlas:n,...nt(t,i,r,u)}}function nt(t,n,e,o){let r=new Float32Array(4),f=e.subarray(o*11,(o+n.positions.length/3)*11);function a(i){Nt(t,i,r);for(let u=0;u<n.positions.length;u++){let l=n.positions[u],c=n.normals[u];for(let v=0;v<4;v++)l+=r[v]*n.targets[v][0][u],c+=r[v]*n.targets[v][1][u];let p=Math.floor(u/3)*11+u%3;f[p]=l*100,f[p+3]=c}}return{animate:a,eyeData:f,weights:r}}function it(t){if(Uint8Array.fromBase64)return Uint8Array.fromBase64(t);let n=atob(t),e=new Uint8Array(n.length);for(let o=0;o<e.length;o++)e[o]=n.charCodeAt(o);return e}async function at(t,n){let e=new Blob([t],{type:n});if(typeof createImageBitmap=="function")try{return await createImageBitmap(e)}catch{}let o=URL.createObjectURL(e),r=new Image;try{return r.src=o,await r.decode(),r}finally{URL.revokeObjectURL(o)}}async function st(t){let n=K.data;if(!n){let r=await fetch(K.url,{signal:t});if(!r.ok)throw Error("Portrait unavailable");n=await r.json()}let e=Pt(it(n.glb)),o=await at(e.png,"image/png");return jt(e,o)}function Vt(t){let{buffer:n,byteOffset:e,byteLength:o}=t;if(o<32)throw Error("Incomplete mobile portrait");let r=new DataView(n,e,o),[f,a,i,u,l,c,p,v]=new Uint32Array(n,e,8),g=a+i,w=g+u*l*2,h=32+p*20+i*120+g*16+c*2+u*l*20+v;if(f!==909202259||!a||!i||!v||w>1e5||c>15e4||c%3||p!==145||![3,5].includes(l)||o!==h)throw Error("Invalid mobile portrait");let s=32;function m(x){let F=new Float32Array(n,e+s,x);return s+=4*x,F}let d={times:m(p),weights:m(p*4)},b={positions:m(i*3),normals:m(i*3),targets:Array.from({length:4},()=>[m(i*3),m(i*3)])},S=new Float32Array(w*11),U=new Float32Array(w*2),A=new Uint32Array(c+u*(l-1)*6);function k(x,F,_){let R=x*11,D=F?1024:320;S[R]=r.getInt16(s,!0)/D,S[R+1]=r.getInt16(s+2,!0)/D+(F?170:90),S[R+2]=r.getInt16(s+4,!0)/D;for(let L=0;L<3;L++)S[R+3+L]=r.getInt8(s+6+L)/127;return S[R+6]=t[s+9]/255,S[R+7]=_,R}for(let x=0;x<g;x++,s+=16){let F=r.getUint16(s+12,!0),_=r.getUint16(s+14,!0),R=k(x,x>=a||_!==0,x>=a?-.35:_?-.6:.52);S[R+8]=t[s+10]&15,S[R+9]=t[s+10]>>4,S[R+10]=t[s+11]/255,U[2*x]=F/64e3,U[2*x+1]=_/64e3}let I=new Uint16Array(n,e+s,c);if(I.some(x=>x>=g))throw Error("Invalid portrait indices");A.set(I),s+=c*2;let B=c;for(let x=g;x<w;x++,s+=10){let F=k(x,!0,-.3);S[F+8]=S[F+9]=M.head,(x-g)%2===0&&(x-g)%(l*2)>0&&(A[B++]=x-2,A[B++]=x-1,A[B++]=x+1,A[B++]=x-2,A[B++]=x+1,A[B++]=x)}return{vertices:S,indices:A,uv:U,texture:t.subarray(s),...nt(d,b,S,a)}}async function ct(t,n){let e;if(K[t])e=it(K[t]);else{let a=i=>new URL("../assets/avatar/portrait-v16-"+i+".bin",import.meta.url);if(t==="desk"&&typeof DecompressionStream=="function")try{let i=await fetch(a("packed"),{signal:n});if(i.ok&&i.body){let u=i.body.pipeThrough(new DecompressionStream("gzip"));e=new Uint8Array(await new Response(u).arrayBuffer())}}catch(i){if(n?.aborted)throw i}if(!e){let i=await fetch(a(t),{signal:n,priority:t==="profile"?"low":"auto"});if(!i.ok)throw Error("Mobile portrait unavailable");e=new Uint8Array(await i.arrayBuffer())}}let{texture:o,...r}=Vt(e),f=await at(o,"image/webp");return{...r,atlas:f}}function Et(t,n=!1){let e=window.matchMedia("(prefers-reduced-motion: reduce)"),o=ht(e.matches),r=new AbortController,f={vertices:new Float32Array,indices:new Uint32Array},a,i,u=!1,l=!1,c=!1,p=!0,v=0,g=0,w=!0,h=new Set,s,m,d=!1,b=!1;function S(){let y=document.createElement("canvas");y.setAttribute("aria-hidden","true"),y.style.cssText="width:100%;height:100%;display:block;position:absolute;inset:0;pointer-events:none;filter:drop-shadow(0 0 2.4px rgba(83,198,255,.42))",a?a.replaceWith(y):t.append(y),a=y}function U(){l||(u=!1,i?.destroy(),S(),i=bt(a,f),t.dataset.renderer="canvas",k(),x())}function A(){S();try{let y=a.getContext("webgl2",{alpha:!0,antialias:!0,premultipliedAlpha:!0,powerPreference:"low-power",depth:!0,stencil:!1});if(y){i=wt(y,f),u=!0,t.dataset.renderer="webgl2",a.addEventListener("webglcontextlost",U,{once:!0,signal:r.signal});return}}catch(y){console.warn("WebGL projection unavailable. Using Canvas.",y)}U()}function k(){if(l)return;let y=Math.max(u?1.38:1.16,Math.min(n&&u?3:2,window.devicePixelRatio||1));if(n&&u){let ut=t.clientWidth/Math.max(1,t.clientHeight);if(o.aspect!==ut&&(o.aspect=ut,x()),!b){let Rt=Math.max(innerWidth,innerHeight),kt=Math.min(innerWidth,innerHeight),Mt=Math.max(180,Math.max(Rt*.34,kt-110)*.885);a.height=Math.min(980,Math.round(Mt*y)),a.width=Math.round(a.height*.62),b=!0}return}let E=t.getBoundingClientRect(),Y=E.height>0?E.width/E.height:.59,St=Math.max(120,E.height||t.clientHeight||245),Tt=u?o.focused?1120:600:o.focused?752:388,tt=Math.min(Tt,Math.round(St*y)),ft=Math.round(tt*Math.max(.12,Math.min(2,Y)));(a.height!==tt||a.width!==ft)&&(a.width=ft,a.height=tt,x())}function I(){return!l&&!document.hidden&&p&&f.indices.length>0}function B(){I()&&!v&&(w||!c&&!o.reduce)&&(v=window.requestAnimationFrame(F))}function x(){w=!0,B()}function F(y){if(v=0,!I()||c&&!w)return;let E=g?y-g:0,Y=u?o.focused?36:24:o.focused?20:15;(w||E>=1e3/Y-.9)&&(g=y,c&&o.focused&&(o.turn=0),mt(o,c?0:Math.max(0,Math.min(.12,E/1e3))),f.atlas&&(!c&&!o.reduce&&(o.gaze=(o.gaze||0)+E/1e3),o.span=99.5-41*o.focus,o.center=90.5+39.5*o.focus),i.render(o,vt(o)),w=!1),B()}function _(){g=0,I()?(k(),x()):(window.cancelAnimationFrame(v),v=0)}function R(){if(!(n&&u)){for(let y of h)window.clearTimeout(y);h.clear();for(let y of[350,900,1600]){let E=window.setTimeout(()=>{h.delete(E),k()},y);h.add(E)}}}let D={signal:r.signal};document.addEventListener("visibilitychange",_,D),window.addEventListener("resize",k,D),e.addEventListener("change",()=>{o.reduce=e.matches,_()},D);let L=typeof ResizeObserver=="function"?new ResizeObserver(k):null,N=typeof IntersectionObserver=="function"?new IntersectionObserver(y=>{let E=y[y.length-1]?.isIntersecting??!0;E!==p&&(p=E,_())}):null;A(),L?.observe(t),N?.observe(t),k(),x();function z(y,E){f!==y&&(i.upload(y),f=y,t.dataset.portrait=y.atlas?"16":t.dataset.avatarSrc?"custom":"fallback",t.dataset.detail=E,k(),x())}async function V(){if(!s||l)return;if(!o.focused)return z(s,"desk");let y=n?"profile":"original";if(m)return z(m,y);if(!d){d=!0;try{let E=await(n?ct("profile",r.signal):st(r.signal));if(l){E.atlas.close?.();return}m=E,o.focused&&z(m,y)}catch(E){l||console.warn("Keeping the desk portrait.",E)}finally{d=!1}}}async function H(){let y;if(t.dataset.avatarSrc)try{let{loadPortrait:E}=await import("../assets/avatar/obj.js");y=await E(t.dataset.avatarSrc,r.signal)}catch(E){l||console.warn("Custom portrait unavailable.",E)}if(!y&&!l)try{let E=await ct("desk",r.signal);if(l){E.atlas.close?.();return}s=E,z(s,"desk"),o.focused&&V();return}catch(E){l||console.warn("Desk projection unavailable.",E)}if(!y&&!l)try{y=await st(r.signal)}catch(E){if(l)return;console.warn("Using the fallback portrait.",E);let{figure:Y}=await import("../assets/avatar/figure.js");y=Y()}if(l){y?.atlas?.close?.();return}z(y,"original")}return H(),{setFocused(y){o.focused!==!!y&&(o.focused=!!y,V(),o.focused||(o.speaking=!1),R(),k(),x())},setEnergy(y){o.energy=Number.isFinite(y)?Math.min(1,Math.max(0,y)):null},setSpeaking(y){y&&!o.speaking&&(o.speechTime=0),o.speaking=!!y,x()},setPaused(y){c!==!!y&&(c=!!y,c?w||(window.cancelAnimationFrame(v),v=0,g=0):_())},destroy(){if(!l){l=!0,r.abort(),window.cancelAnimationFrame(v);for(let y of h)window.clearTimeout(y);N?.disconnect(),L?.disconnect(),i.destroy();for(let y of new Set([f,s,m]))y?.atlas?.close?.();s=m=null,a.remove(),f=null}}}}var At=document.getElementById("projection");if(At&&!navigator.connection?.saveData){K.url="/assets/avatar/portrait-v16.json";let t=Et(At,!0),n=matchMedia("(prefers-reduced-motion: reduce)"),e=()=>t.setPaused(document.hidden||n.matches);e(),document.addEventListener("visibilitychange",e),n.addEventListener("change",e)}
