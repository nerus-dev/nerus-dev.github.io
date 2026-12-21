import { sin, cos, abs, exp, clamp, mix, joint } from './figure.js';

// Column-major matrices, with the parent transform applied to a rotation about
// an anatomical pivot. All joint pivots refer to the neutral mesh.
const identity = () => new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function multiply(a,b) {
  const c=new Float32Array(16);
  for(let i=0;i<16;i+=4) for(let j=0;j<4;j++)
    c[i+j]=a[j]*b[i]+a[j+4]*b[i+1]+a[j+8]*b[i+2]+a[j+12]*b[i+3];
  return c;
}
function transform(parent,x,y,z,rx,ry,rz,dy=0,sy=1) {
  const sx=sin(rx), cx=cos(rx), sz=sin(rz), cz=cos(rz), sn=sin(ry), cn=cos(ry);
  // Intrinsic Z-X-Y order lets the forearm supinate before elbow flexion.
  const m = new Float32Array([
    cz*cn-sz*sx*sn, sz*cn+cz*sx*sn, -cx*sn, 0,
    -sz*cx*sy, cz*cx*sy, sx*sy, 0,
    cz*sn+sz*sx*cn, sz*sn-cz*sx*cn, cx*cn, 0,
    0,0,0,1
  ]);
  m[12]=x-x*m[0]-y*m[4]-z*m[8];
  m[13]=y+dy-x*m[1]-y*m[5]-z*m[9];
  m[14]=z-x*m[2]-y*m[6]-z*m[10];
  return multiply(parent,m);
}
const progress = t => clamp(t)*clamp(t)*(3-2*clamp(t));
const arc = a => Math.atan2(sin(a),cos(a));
const pulse = (t,start,end,rise=.51,fall=.64) =>
  progress((t-start)/rise)*progress((end-t)/fall);

export function initialPose(reduce=false) {
  return {time:0, turn:-.38, focus:0, speak:0, speechTime:0, reduce, focused:false, speaking:false};
}
export function advance(pose,dt) {
  pose.time+=dt;
  const eased = (x,to,k) => mix(x,+to,1-exp(-dt*k));
  if (pose.reduce) {
    pose.turn=pose.focused ? 0 : -.22;
    pose.focus=+pose.focused;
    pose.speak=0;
    return;
  }
  pose.focus=eased(pose.focus,pose.focused,4.1);
  pose.speak=eased(pose.speak,pose.speaking,5.4);
  if (pose.speaking) pose.speechTime+=dt;
  const target=pose.speaking ? clamp(pose.energy??.4) : 0;
  pose.level=eased(pose.level??0,target,target>(pose.level??0)?32:18);
  if (pose.focused) {
    pose.turn=arc(pose.turn)*exp(-dt*4.49);
  } else {
    pose.turn=arc(pose.turn+dt*(.202-.079*cos(pose.turn)));
  }
}

export function matrices(pose) {
  const {turn,focus,speak} = pose;
  const t = pose.reduce ? 0 : pose.time;
  const a = pose.speechTime;
  const phase = a%12;
  const breath = sin(t*1.62)*.52 + .14*sin(t*2.37);
  const syllables = (.4+.6*abs(sin(a*3.61+.22)))*(.76+.24*cos(2.4*a));
  const emphasis = sin(a*4.91+.06)*syllables;
  const bones = new Float32Array(joint.count*16);
  const root=transform(identity(),0,90.5,0,.032,turn,0);
  bones.set(root,0);
  const body=transform(root,0,98,0,
    .009*breath+.016*focus+.016*emphasis*speak,
    -.045+.03*sin(t*.74)+speak*.039*sin(1.81*a),
    -.013+.009*sin(.55*t)+speak*.008*sin(2.9*a),
    0,1+.006*breath);
  bones.set(body,16*joint.body);
  const head=transform(body,0,156,0,
    .048+.025*sin(t*.93)+speak*(.046*emphasis+.032*sin(a*2.53)),
    .068+.046*sin(t*.81)+speak*.071*sin(a*1.44),
    .013+.012*sin(.79*t)+.025*speak*sin(1.62*a));
  bones.set(head,16*joint.head);
  const jawOpen = speak*(pose.energy==null ? (.089+.76*abs(sin(14*a)+.29*sin(21.7*a)))*syllables : (pose.level??pose.energy)*(.74+.25*abs(sin(14*a))));
  bones.set(transform(head,0,165,-1,.059*jawOpen,0,0),16*joint.jaw);
  const eyeTime=t%13.8;
  const blink=at=>exp(-((eyeTime-at)**2)/(eyeTime<at?.0024:.0055));
  const lid = 1-.94*(blink(2.91)+blink(7.95)+blink(11.34)+.52*blink(11.64));
  bones.set(transform(head,0,168.98,9,0,0,0,0,lid),16*joint.eyes);
  for (const s of [-1,1]) {
    const idx=s>0 ? joint.left : joint.right;
    // Phrases alternate between a relaxed stance, an open hand and a two-hand explanation.
    const right = pulse(phase,.06,3.22,.84,.95)+.89*pulse(phase,5.47,9.06,.65,.79)
      +.4*pulse(phase,9.94,11.94,.94,.88);
    const left = pulse(phase,2.61,7.58,.71,.84)+.91*pulse(phase,8.32,11.82,.92,.92);
    const gesture = (s<0?right:left)*speak*(.78+.14*syllables);
    const stroke = sin(3.88*a+1.27*s);
    const relaxed = .133+.075*focus+.081*(s>0?1:0);
    const arm = transform(body,s*18.97,146,-.54,
      .039*s-.018-.016*sin(t*1.16+s)-gesture*(.22+.072*stroke),
      -.06*s-gesture*s*(.28+.31*sin(1.45*a+.18*s)),
      s*(.036+.019*(s<0?1:0)+.012*breath+gesture*(.125+.078*sin(2.57*a+s))));
    bones.set(arm,16*idx);
    const fore=transform(arm,s*23.39,116,-.72,
      -relaxed-gesture*(1.26+.19*stroke+.086*emphasis),
      s*(.057+gesture*(.981+.23*cos(2.46*a+s))),
      s*(-.025-.018*focus-.092*gesture));
    bones.set(fore,16*(idx+1));
    const wrist = transform(fore,s*23.84,88.51,2.34,
      .052+.13*stroke*gesture, s*gesture*.15*cos(4.14*a+s),
      s*(.026+.16*gesture*sin(4.66*a+s)));
    bones.set(wrist,16*(idx+2));
    const finger=s>0?joint.leftFingers:joint.rightFingers;
    for(const pair of [0,1]) {
      const curl=mix(.135+.048*pair+.025*sin(t*.9+s),.055+.054*cos(4.21*a+s+pair*.3),gesture);
      const knuckle=transform(wrist,s*(23.57-.23*pair),78.86,4.94-3.67*pair,
        (pair===0?1:-1)*.045*(1-gesture),0,-s*curl);
      const fingertip=transform(knuckle,s*(23.4-.64*pair),74.46,4.94-3.67*pair,0,0,-s*curl*.81);
      bones.set(knuckle,16*(finger+2*pair));
      bones.set(fingertip,16*(finger+2*pair+1));
    }
  }
  return bones;
}
