import {initialPose, advance, matrices} from '../assets/avatar/pose.js';
import {projector} from '../assets/avatar/projector.js';
import {software} from '../assets/avatar/software.js';
import {loadStudio} from '../assets/avatar/studio.js';
import {loadMobile} from '../assets/avatar/mobile.js';

/**
 * Mount a self-contained, transparent 3D projection. The host owns positioning,
 * interaction and narration. See docs/avatar.md for the local mesh interface.
 */
export function createHologram(container,mobile=false) {
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const pose=initialPose(motion.matches);
  const controller=new AbortController();
  let mesh={vertices:new Float32Array(),indices:new Uint32Array()}, canvas, engine, hardware=false;
  let disposed=false,paused=false,visible=true;
  let raf=0, then=0, dirty=true;
  const delayed=new Set();
  let desk,profile,loading=false;
  let fixedSurface=false;

  function surface() {
    const c=document.createElement('canvas');
    c.setAttribute('aria-hidden','true');
    c.style.cssText='width:100%;height:100%;display:block;position:absolute;inset:0;pointer-events:none;filter:drop-shadow(0 0 2.4px rgba(83,198,255,.42))';
    if(canvas) canvas.replaceWith(c); else container.append(c);
    canvas=c;
  }
  function useSoftware() {
    if (disposed) return;
    hardware=false;
    engine?.destroy();
    surface();
    engine=software(canvas,mesh);
    container.dataset.renderer='canvas';
    measure();
    redraw();
  }
  function connect() {
    surface();
    try {
      const gl=canvas.getContext('webgl2',{
        alpha:true,antialias:true,premultipliedAlpha:true,
        powerPreference:'low-power',depth:true,stencil:false
      });
      if(gl) {
        engine=projector(gl,mesh);
        hardware=true;
        container.dataset.renderer='webgl2';
        canvas.addEventListener('webglcontextlost',useSoftware,{once:true,signal:controller.signal});
        return;
      }
    } catch (error) {
      console.warn('WebGL projection unavailable. Using Canvas.',error);
    }
    useSoftware();
  }
  function measure() {
    if(disposed) return;
    const density=Math.max(hardware?1.38:1.16,Math.min(mobile&&hardware?3:2,window.devicePixelRatio||1));
    if(mobile&&hardware){
      // WebKit can lose the composited layer after resizing a live WebGL
      // canvas. Size it once for the closer view and let CSS scale the desk.
      const aspect=container.clientWidth/Math.max(1,container.clientHeight)
      if(pose.aspect!==aspect){pose.aspect=aspect;redraw()}
      if(!fixedSurface){
        const long=Math.max(innerWidth,innerHeight),short=Math.min(innerWidth,innerHeight)
        const target=Math.max(180,Math.max(long*.34,short-110)*.885)
        canvas.height=Math.min(980,Math.round(target*density))
        canvas.width=Math.round(canvas.height*.62)
        fixedSurface=true
      }
      return
    }
    const box=container.getBoundingClientRect();
    const aspect=box.height>0 ? box.width/box.height : .59;
    const target=Math.max(120,box.height||container.clientHeight||245);
    const cap=hardware?(pose.focused?1120:600):(pose.focused?752:388);
    const h=Math.min(cap,Math.round(target*density)),w=Math.round(h*Math.max(.12,Math.min(2,aspect)));
    if(canvas.height!==h||canvas.width!==w) {
      canvas.width=w;
      canvas.height=h;
      redraw();
    }
  }
  function active(){ return !disposed && !document.hidden && visible && mesh.indices.length>0; }
  function schedule(){
    if(active()&&!raf&&(dirty||(!paused&&!pose.reduce))) raf=window.requestAnimationFrame(frame);
  }
  function redraw(){ dirty=true; schedule(); }
  function frame(now) {
    raf=0;
    if (!active()||(paused&&!dirty)) return;
    const elapsed=then ? now-then : 0;
    const rate=hardware ? (pose.focused?36:24) : (pose.focused?20:15);
    if(dirty||elapsed>=1000/rate-.9) {
      then=now;
      if(paused && pose.focused) pose.turn=0;
      advance(pose,paused?0:Math.max(0,Math.min(.12,elapsed/1000)));
      if(mesh.atlas){
        if(!paused&&!pose.reduce)pose.gaze=(pose.gaze||0)+elapsed/1000;
        pose.span=99.5-41*pose.focus;
        pose.center=90.5+39.5*pose.focus;
      }
      engine.render(pose,matrices(pose));
      dirty=false;
    }
    schedule();
  }
  function resume(){
    then=0;
    if(active()) {
      measure();
      redraw();
    } else {
      window.cancelAnimationFrame(raf);
      raf=0;
    }
  }
  function resizeFollowingTransition() {
    if(mobile&&hardware)return;
    for(const timer of delayed) window.clearTimeout(timer);
    delayed.clear();
    for (const ms of [350,900,1600]) {
      const timer=window.setTimeout(()=>{ delayed.delete(timer); measure(); },ms);
      delayed.add(timer);
    }
  }
  const options={signal:controller.signal};
  document.addEventListener('visibilitychange',resume,options);
  window.addEventListener('resize',measure,options);
  motion.addEventListener('change',()=>{ pose.reduce=motion.matches; resume(); },options);
  const bounds=typeof ResizeObserver==='function' ? new ResizeObserver(measure) : null;
  const visibility=typeof IntersectionObserver==='function' ? new IntersectionObserver(entries=>{
    const value=entries[entries.length-1]?.isIntersecting??true;
    if(value!==visible) {visible=value; resume();}
  }) : null;
  connect();
  bounds?.observe(container);
  visibility?.observe(container);
  measure();
  redraw();
  function display(model,detail){
    if(mesh===model)return;
    engine.upload(model);
    mesh=model;
    container.dataset.portrait=model.atlas?'16':container.dataset.avatarSrc?'custom':'fallback';
    container.dataset.detail=detail;
    measure();
    redraw();
  }
  async function selectDetail(){
    if(!desk||disposed)return;
    if(!pose.focused)return display(desk,'desk');
    const detail=mobile?'profile':'original';
    if(profile)return display(profile,detail);
    if(loading)return;
    loading=true;
    try{
      const model=await (mobile?loadMobile('profile',controller.signal):loadStudio(controller.signal));
      if(disposed){model.atlas.close?.();return}
      profile=model;
      if(pose.focused)display(profile,detail);
    }catch(error){
      if(!disposed)console.warn('Keeping the desk portrait.',error);
    }finally{loading=false}
  }
  async function mount(){
    let model;
    if(container.dataset.avatarSrc){
      try{
        const {loadPortrait}=await import('../assets/avatar/obj.js');
        model=await loadPortrait(container.dataset.avatarSrc,controller.signal);
      }catch(error){if(!disposed)console.warn('Custom portrait unavailable.',error)}
    }
    // The desk projection is small on both layouts. Keep it animated during zoom.
    if(!model&&!disposed){
      try{
        const model=await loadMobile('desk',controller.signal);
        if(disposed){model.atlas.close?.();return}
        desk=model;
        display(desk,'desk');
        if(pose.focused)selectDetail();
        return;
      }catch(error){
        if(!disposed)console.warn('Desk projection unavailable.',error);
      }
    }
    if(!model&&!disposed){
      try{ model=await loadStudio(controller.signal); }
      catch(error){
        if(disposed)return;
        console.warn('Using the fallback portrait.',error);
        const {figure}=await import('../assets/avatar/figure.js');
        model=figure();
      }
    }
    if(disposed){model?.atlas?.close?.();return}
    display(model,'original');
  }
  mount();
  return {
    setFocused(value){
      if(pose.focused===!!value) return;
      pose.focused=!!value;
      selectDetail();
      if(!pose.focused) pose.speaking=false;
      resizeFollowingTransition();
      measure();
      redraw();
    },
    setEnergy(value){
      pose.energy=Number.isFinite(value)?Math.min(1,Math.max(0,value)):null;
    },
    setSpeaking(value){
      if(!!value&&!pose.speaking) pose.speechTime=0;
      pose.speaking=!!value;
      redraw();
    },
    setPaused(value){
      if(paused===!!value) return;
      paused=!!value;
      if(!paused) resume();
      else if(!dirty) {
        window.cancelAnimationFrame(raf);
        raf=0;
        then=0;
      }
    },
    destroy(){
      if(disposed) return;
      disposed=true;
      controller.abort();
      window.cancelAnimationFrame(raf);
      for(const timer of delayed) window.clearTimeout(timer);
      visibility?.disconnect();
      bounds?.disconnect();
      engine.destroy();
      for(const model of new Set([mesh,desk,profile]))model?.atlas?.close?.();
      desk=profile=null;
      canvas.remove();
      mesh=null;
    }
  };
}
