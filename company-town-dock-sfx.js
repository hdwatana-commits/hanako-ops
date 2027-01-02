/* Short original 8-bit character interaction sounds. No music or sampled assets.
   Caller must gate using the existing effect ON/OFF setting. Volume: 0–1. */
(() => {
  "use strict";
  const root=window;
  let ctx=null,master=null,noiseBuffer=null,volume=.4,epoch=0;
  const active=new Set();
  const clamp=v=>typeof v==="number"&&Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;
  const hidden=()=>document.hidden===true;
  const aliases=Object.freeze({support:"clap",cheer:"clap",anger:"steam",scold:"steam",happy:"heart",angry:"steam"});
  function release(entry){
    if(entry.done)return;
    entry.done=true;active.delete(entry);
    for(const node of entry.nodes)try{node.disconnect();}catch{}
  }
  function cancel(){
    for(const entry of [...active]){
      try{entry.source.stop();}catch{}
      release(entry);
    }
  }
  function stop(){epoch++;cancel();}
  function setVolume(value){
    volume=clamp(value);
    if(volume===0)stop();
    if(ctx&&master&&ctx.state!=="closed")try{
      const t=ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(volume*.40,t,.012);
    }catch{}
    return volume;
  }
  function ensure(){
    if(ctx&&master&&ctx.state!=="closed")return ctx;
    const Audio=root.AudioContext||root.webkitAudioContext;
    if(typeof Audio!=="function")return null;
    const next=new Audio();
    try{
      const gain=next.createGain();gain.gain.value=volume*.40;gain.connect(next.destination);
      ctx=next;master=gain;noiseBuffer=null;return ctx;
    }catch(e){
      try{void Promise.resolve(next.close?.()).catch(()=>{});}catch{}
      throw e;
    }
  }
  function envelope(param,t,duration,level,attack=.005){
    param.setValueAtTime(.0001,t);
    param.exponentialRampToValueAtTime(level,t+Math.min(duration*.45,attack));
    param.exponentialRampToValueAtTime(.0001,t+duration);
  }
  function start(source,nodes,t,duration){
    const entry={source,nodes,done:false};active.add(entry);
    source.onended=()=>release(entry);
    try{source.start(t);source.stop(t+duration+.006);}
    catch(e){release(entry);throw e;}
  }
  function sweep(t,duration,type,from,to,level,attack=.005,mid=null){
    const osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type=type;osc.frequency.setValueAtTime(from,t);
    if(mid!==null)osc.frequency.exponentialRampToValueAtTime(mid,t+duration*.44);
    osc.frequency.exponentialRampToValueAtTime(to,t+duration);
    osc.connect(gain);gain.connect(master);
    envelope(gain.gain,t,duration,level,attack);
    start(osc,[osc,gain],t,duration);
  }
  function noise(t,duration,level,hz,kind="lowpass",attack=.004){
    if(!noiseBuffer){
      noiseBuffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.6),ctx.sampleRate);
      const data=noiseBuffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    }
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    src.buffer=noiseBuffer;filter.type=kind;filter.frequency.value=hz;filter.Q.value=.55;
    src.connect(filter);filter.connect(gain);gain.connect(master);
    envelope(gain.gain,t,duration,level,attack);
    start(src,[src,filter,gain],t,duration);
  }
  // Positive: tiny rising, rather than a tune. Each variant is a distinct
  // high chirp gesture matching the actual sprite animation.
  // Negative: comic low pitched zaps/footsteps, deliberately not harsh.
  const effects=Object.freeze({
    clap(t){
      noise(t,.045,.12,1900,"highpass");
      noise(t+.08,.045,.10,2100,"highpass");
      sweep(t+.04,.15,"square",460,1080,.16,.008);
      sweep(t+.13,.12,"triangle",1080,1440,.13,.014);
    },
    heart(t){
      sweep(t,.14,"triangle",470,910,.22,.022);
      sweep(t+.09,.20,"sine",710,1360,.14,.03);
    },
    stars(t){
      sweep(t,.085,"square",690,1210,.14,.006);
      sweep(t+.075,.105,"triangle",870,1590,.16,.014);
      sweep(t+.14,.14,"sine",1260,1960,.11,.016);
      noise(t+.15,.12,.048,4500,"highpass",.018);
    },
    thunder(t){
      // むむっ: bright crack, falling electric zap, then a short rolling
      // noise tail. Upper harmonics remain clear on tiny phone speakers.
      noise(t,.070,.33,2300,"highpass",.002);
      sweep(t,.16,"square",900,155,.24,.003,310);
      noise(t+.035,.29,.27,2400,"lowpass",.006);
      sweep(t+.075,.25,"triangle",215,82,.16,.006);
      noise(t+.15,.22,.14,1150,"lowpass",.007);
    },
    steam(t){
      sweep(t,.13,"square",165,192,.14,.015,270);
      sweep(t+.11,.16,"square",190,120,.12,.015,245);
      noise(t+.065,.18,.065,2100,"highpass",.02);
    },
    stomp(t){
      // ぷんっ: a two-part comic "bu-buu" instead of a nearly sub-bass
      // footstep. The square wave's harmonics carry it on mobile speakers.
      sweep(t,.095,"square",240,232,.25,.004);
      sweep(t+.11,.165,"square",234,192,.27,.006);
      sweep(t+.12,.145,"triangle",468,384,.10,.008);
    }
  });
  async function play(kind,nextVolume){
    let current=null;
    try{
      if(nextVolume!==undefined)setVolume(nextVolume);
      if(volume<=0||hidden())return false;
      const name=typeof kind==="string"?(Object.prototype.hasOwnProperty.call(aliases,kind)?aliases[kind]:kind):"";
      // Unknown actions are silent, not generic taps.
      if(!Object.prototype.hasOwnProperty.call(effects,name))return false;
      current=++epoch;cancel();
      const c=ensure();
      if(!c)return false;
      if(c.state!=="running"){
        if(typeof c.resume!=="function")return false;
        await c.resume();
      }
      if(current!==epoch||hidden()||volume<=0||c.state!=="running")return false;
      effects[name](c.currentTime+.012);return true;
    }catch{
      if(current===epoch)stop();
      return false;
    }
  }
  document.addEventListener("visibilitychange",()=>{if(hidden())stop();});
  root.addEventListener("pagehide",stop);
  root.HanakoTownDockSFX=Object.freeze({play,setVolume,stop});
})();
