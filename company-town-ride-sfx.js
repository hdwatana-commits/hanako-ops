/* Hanako Town ride-only sound cues: original 8-bit procedural synthesis.
   Does not alter BGM, task state, game route, or invoke sound on its own. */
(() => {
  "use strict";
  const g=window;
  const supported=new Set(["classic","resort","skyscraper","future","belt"]);
  let context=null,noiseBuffer=null,active=null,serial=0,volume=1;
  const ms=()=>g.performance?.now?.()??Date.now();
  const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(Number(x))?Number(x):0));
  const maxDuration=x=>Math.max(.06,Math.min(30,Number.isFinite(Number(x))?Number(x):.35));
  const enabled=s=>{try{return !!s&&!document.hidden&&s.enabled&&(!s.getEnabled||s.getEnabled())&&s.volume>0}catch{return false}};
  function sharedVolume(s){
    try{return clamp(s.getVolume?s.getVolume():s.volume)}catch{return 0}
  }
  function init(){
    if(context&&context.state!=="closed")return context;
    const C=g.AudioContext||g.webkitAudioContext;if(!C)return null;
    context=new C();noiseBuffer=null;return context;
  }
  function cancelSession(s){
    if(!s||s.cancelled)return;
    s.cancelled=true;
    const t=context?.currentTime||0;
    if(s.bus){try{s.bus.gain.cancelScheduledValues(t);s.bus.gain.setValueAtTime(0,t)}catch{}}
    for(const item of s.voices){try{item.source.stop(t)}catch{}try{item.source.disconnect();item.gain.disconnect();item.filter?.disconnect()}catch{}}
    s.voices.clear();try{s.bus?.disconnect()}catch{}
    if(active===s)active=null;
  }
  function cancel(owner){
    if(active&&active.owner===owner){cancelSession(active);serial++;return true}return false;
  }
  function cancelAll(){if(active)cancelSession(active);serial++}
  function sync(s){
    if(active!==s||s.cancelled)return false;
    if(!enabled(s)){cancelSession(s);return false;}
    const v=sharedVolume(s);
    if(v<=0){cancelSession(s);return false}
    s.volume=v;
    if(s.bus){const t=context.currentTime;try{s.bus.gain.cancelScheduledValues(t);s.bus.gain.setTargetAtTime(v*.5,t,.015)}catch{s.bus.gain.value=v*.5}}
    return true;
  }
  function setVolume(v){
    volume=clamp(v);
    if(!active)return volume;
    active.volume=volume;
    if(volume<=0){cancelAll();return volume}
    if(active.bus){const t=context.currentTime;try{active.bus.gain.cancelScheduledValues(t);active.bus.gain.setTargetAtTime(volume*.5,t,.015)}catch{active.bus.gain.value=volume*.5}}
    return volume;
  }
  function addVoice(s,source,amp,t,dt,filter=null){
    if(s.cancelled||!s.bus)return;
    const gain=context.createGain();
    // Short attacks/releases prevent clicks and keep square timbres comfortable.
    const a=Math.min(.016,dt*.20),release=Math.min(.065,dt*.42),peak=Math.max(.0001,Math.min(.25,amp));
    gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(peak,t+a);
    gain.gain.setValueAtTime(peak*.68,t+Math.max(a,dt-release));gain.gain.exponentialRampToValueAtTime(.0001,t+dt);
    source.connect(filter||gain);
    if(filter)filter.connect(gain);
    gain.connect(s.bus);
    const item={source,gain,filter};s.voices.add(item);
    source.onended=()=>{s.voices.delete(item);try{source.disconnect();gain.disconnect();filter?.disconnect()}catch{}
      if(s.finished&&!s.voices.size)cancelSession(s);
    };
    source.start(t);source.stop(t+dt+.006);
  }
  // Quantised pitches evoke early game audio without quoting any existing sound.
  function tone(s,t,dt,f1,f2=f1,type="triangle",amp=.14){
    if(dt<=0||!s.bus)return;
    const source=context.createOscillator();source.type=type;
    const n=Math.max(2,Math.round(Math.min(.8,dt)*24));
    for(let i=0;i<n;i++){
      const u=i/(n-1),f=Math.max(45,f1*Math.pow(f2/f1,u));
      source.frequency.setValueAtTime(f,t+dt*.80*u);
    }
    addVoice(s,source,amp,t,dt);
  }
  function bitNoise(){
    if(noiseBuffer)return noiseBuffer;
    const rate=12000,length=rate*3;
    noiseBuffer=context.createBuffer(1,length,rate);
    const data=noiseBuffer.getChannelData(0);
    // Deterministic LFSR, with quantised values: an original compact noise texture.
    let q=0x6d35;
    for(let i=0;i<length;i++){
      const bit=((q>>0)^(q>>1))&1;
      q=(q>>1)|(bit<<14);data[i]=(q&1)?.68:-.68;
    }
    return noiseBuffer;
  }
  function splash(s,t,dt,amp=.11,center=1250){
    if(!s.bus||typeof context.createBuffer!=="function")return;
    const source=context.createBufferSource();source.buffer=bitNoise();source.loop=dt>2.8;
    let filter=null;
    if(typeof context.createBiquadFilter==="function"){
      filter=context.createBiquadFilter();filter.type="bandpass";filter.frequency.setValueAtTime(center,t);filter.frequency.exponentialRampToValueAtTime(Math.max(210,center*.48),t+dt*.85);filter.Q.value=.8;
    }
    addVoice(s,source,amp,t,Math.min(dt,3),filter);
  }
  function boarding(s,t){
    switch(s.kind){
      case"classic":tone(s,t,.065,390,480,"square",.11);tone(s,t+.075,.105,610,660,"triangle",.15);break;
      case"resort":tone(s,t,.095,330,430,"triangle",.14);splash(s,t+.075,.17,.09,1450);tone(s,t+.14,.12,550,625,"triangle",.12);break;
      case"skyscraper":tone(s,t,.10,440,440,"triangle",.13);tone(s,t+.10,.17,660,660,"sine",.16);break;
      case"future":tone(s,t,.14,280,720,"square",.085);tone(s,t+.12,.17,490,970,"triangle",.12);break;
      case"belt":tone(s,t,.115,255,310,"triangle",.13);tone(s,t+.115,.11,440,455,"square",.08);break;
    }
  }
  function landing(s,t){
    switch(s.kind){
      case"classic":tone(s,t,.095,440,510,"triangle",.15);tone(s,t+.105,.17,740,690,"triangle",.13);break;
      case"resort":splash(s,t,.20,.12,1550);tone(s,t+.065,.14,500,640,"triangle",.13);tone(s,t+.20,.16,740,540,"sine",.12);break;
      case"skyscraper":tone(s,t,.18,620,620,"sine",.18);tone(s,t+.10,.22,930,930,"triangle",.09);break;
      case"future":tone(s,t,.13,840,480,"triangle",.15);tone(s,t+.14,.15,710,530,"square",.065);break;
      case"belt":tone(s,t,.10,345,300,"triangle",.14);tone(s,t+.10,.15,520,455,"triangle",.13);break;
    }
  }
  function phaseNow(s,details){
    if(!sync(s)||!s.ready||s.finished)return false;
    const phase=String(details.phase||""),d=maxDuration(details.duration),t=context.currentTime+.008;
    if(phase==="approach")return true; // boarding cue is already played; no footstep sound.
    if(phase==="climb"&&s.kind==="classic"){
      tone(s,t,Math.min(.09,d*.42),315,370,"triangle",.10);
      if(d>.22)tone(s,t+d*.45,Math.min(.09,d*.33),425,485,"square",.09);
      return true;
    }
    if(!["slide","play","move","belt"].includes(phase))return true;
    const now=ms(),interval={classic:240,resort:1520,skyscraper:850,future:440,belt:1100}[s.kind];
    if(now-s.lastCue<interval)return true;
    s.lastCue=now;s.cues++;
    if(s.kind==="classic"){
      tone(s,t,Math.min(.52,d),870,220,"square",.10);
      tone(s,t,Math.min(.34,d),505,155,"triangle",.12);
    }else if(s.kind==="resort"){
      splash(s,t,Math.min(.74,d),.11,950+(s.cues%3)*200);
      if(s.cues%2===1)tone(s,t+Math.min(.19,d*.23),Math.min(.14,d*.45),670,480,"triangle",.08);
    }else if(s.kind==="skyscraper"){
      const down=String(details.floor||"").includes("↓");
      const hum=Math.min(1.5,d*.7);
      tone(s,t,hum,down?215:145,down?145:215,"triangle",.065);
      tone(s,t+.11,Math.min(.40,d*.45),down?420:315,down?300:470,"sine",.075);
      // At the observation floor, one gentle arrival bell. Landing has its own cue.
      if(!down&&d>.7){tone(s,t+d-.04,.20,680,680,"sine",.11);}
    }else if(s.kind==="future"){
      tone(s,t,Math.min(.66,d),s.cues%2?340:490,s.cues%2?740:290,"triangle",.105);
      tone(s,t+.05,Math.min(.28,d*.5),740,510,"square",.065);
    }else{
      const count=Math.min(3,Math.max(1,Math.floor(d/1.35)+1));
      for(let i=0;i<count;i++){const at=t+i*1.3;if(at-t>=d)break;tone(s,at,.12,300+(i%2)*80,250,"triangle",.095);tone(s,at+.09,.06,490,410,"square",.06);}
    }
    return true;
  }
  function has(owner){return active?.owner===owner&&!active.cancelled}
  // Call directly inside the successful pointerup path so Safari can unlock audio.
  async function start(owner,options={}){
    // Disabled or unsupported attempts must not claim, resume, or create an audio context.
    cancelAll();
    const kind=options.kind||"classic",v=clamp(options.volume??volume);
    if(!owner||!supported.has(kind)||!options.enabled||v<=0||document.hidden)return false;
    const s={owner,kind,enabled:true,volume:v,getEnabled:options.getEnabled,getVolume:options.getVolume,
      voices:new Set(),bus:null,cancelled:false,ready:false,finished:false,queued:null,lastCue:-Infinity,cues:0,id:++serial};
    active=s;
    const requested=ms();
    try{
      const c=init();if(!c){cancelSession(s);return false}
      if(c.state!=="running")await c.resume();
      // A delayed permission prompt must not lead to a stale ride sound.
      if(active!==s||s.cancelled||s.id!==serial||c.state!=="running"||ms()-requested>250||!enabled(s)||sharedVolume(s)<=0){cancelSession(s);return false}
      s.bus=c.createGain();s.bus.gain.value=sharedVolume(s)*.5;s.bus.connect(c.destination);s.ready=true;
      boarding(s,c.currentTime+.008);
      const queued=s.queued;s.queued=null;if(queued&&ms()-queued.at<220)phaseNow(s,queued.details);
      return true;
    }catch{cancelSession(s);return false;}
  }
  function phase(owner,details={}){
    const s=active;if(!has(owner)||s.finished)return false;
    if(!sync(s))return false;
    if(!s.ready){s.queued={details:{...details},at:ms()};return true;}
    return phaseNow(s,details);
  }
  function finish(owner){
    const s=active;if(!has(owner)||s.finished)return false;
    if(!s.ready||!sync(s)){cancelSession(s);return false}
    // At ride end, stop unfinished movement voices before the one-shot landing.
    const t=context.currentTime;
    for(const item of s.voices){try{item.source.stop(t)}catch{}try{item.source.disconnect();item.gain.disconnect();item.filter?.disconnect()}catch{}}
    s.voices.clear();
    s.finished=true;landing(s,t+.008);
    if(!s.voices.size)cancelSession(s);
    return true;
  }
  document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelAll()});
  g.addEventListener("pagehide",cancelAll);
  g.HanakoTownRideSFX=Object.freeze({start,phase,finish,cancel,cancelAll,setVolume,has});
})();