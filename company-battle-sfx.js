/* Original, short procedural battle sound effects; no music or sampled assets.
   Volume is normalized 0–1, and play() must be called by the enabled UI. */
(() => {
  "use strict";
  const root=window;
  const aliases=Object.freeze({
    "team-attack":"team",support:"heal",enemy:"boss-hit",boss:"boss-hit",hit:"boss-hit",
    win:"victory",lose:"defeat",reset:"retry",click:"generic"
  });
  let context=null, master=null, noiseBuffer=null, volume=.4, generation=0;
  const voices=new Set();
  const clamp=(v)=>typeof v==="number"&&Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;
  const hidden=()=>document.hidden===true;

  function disconnect(entry) {
    if(!entry||entry.done)return;
    entry.done=true;voices.delete(entry);
    for(const node of entry.nodes)try{node.disconnect();}catch{}
  }
  function cancelVoices() {
    for(const entry of [...voices]){
      try{entry.source.stop();}catch{}
      disconnect(entry);
    }
  }
  function stop(){
    // Invalidate a pending AudioContext.resume() as well as queued nodes.
    generation++;
    cancelVoices();
  }
  function setVolume(next){
    volume=clamp(next);
    if(volume===0)stop();
    if(context&&master&&context.state!=="closed"){
      try{
        const t=context.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setTargetAtTime(volume*.45,t,.012);
      }catch{}
    }
    return volume;
  }
  function ensureContext(){
    if(context&&master&&context.state!=="closed")return context;
    const Audio=root.AudioContext||root.webkitAudioContext;
    if(typeof Audio!=="function")return null;
    // This function is called only from an explicit, non-muted play().
    const next=new Audio();
    try{
      const gain=next.createGain();
      gain.gain.value=volume*.45;
      gain.connect(next.destination);
      context=next;master=gain;noiseBuffer=null;
      return context;
    }catch(e){
      try{void Promise.resolve(next.close?.()).catch(()=>{});}catch{}
      throw e;
    }
  }
  function envelope(gain,start,duration,peak,attack=.006){
    const end=start+duration;
    gain.setValueAtTime(.0001,start);
    gain.exponentialRampToValueAtTime(Math.max(.0001,peak),start+Math.min(duration*.45,attack));
    gain.exponentialRampToValueAtTime(.0001,end);
  }
  function register(source,nodes,start,end){
    const entry={source,nodes,done:false};
    voices.add(entry);
    source.onended=()=>disconnect(entry);
    try{source.start(start);source.stop(end);}catch(e){disconnect(entry);throw e;}
  }
  function sweep(start,duration,type,from,to,level,attack=.006){
    const osc=context.createOscillator(),gain=context.createGain();
    osc.type=type;osc.connect(gain);gain.connect(master);
    osc.frequency.setValueAtTime(Math.max(40,from),start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40,to),start+duration);
    envelope(gain.gain,start,duration,level,attack);
    register(osc,[osc,gain],start,start+duration+.006);
  }
  function noise(start,duration,level,hz=1500,type="lowpass",attack=.004){
    if(!noiseBuffer){
      noiseBuffer=context.createBuffer(1,Math.floor(context.sampleRate*.75),context.sampleRate);
      const data=noiseBuffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    }
    const src=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
    src.buffer=noiseBuffer;
    filter.type=type;filter.frequency.value=hz;filter.Q.value=.65;
    src.connect(filter);filter.connect(gain);gain.connect(master);
    envelope(gain.gain,start,duration,level,attack);
    register(src,[src,filter,gain],start,start+duration+.006);
  }

  // Each recipe is a single action-specific timbre/gesture, not a melody.
  // Sharp actions use brief square sweeps and filtered noise; soft actions
  // use smoother triangle sweeps with gentler attacks.
  const recipes=Object.freeze({
    attack(t){
      sweep(t,.125,"square",720,150,.18);
      noise(t+.018,.13,.19,1900,"lowpass");
    },
    skill(t){
      sweep(t,.20,"triangle",230,1240,.22,.018);
      sweep(t+.12,.15,"square",1030,430,.10);
      noise(t+.13,.14,.10,2900,"highpass",.015);
    },
    team(t){
      sweep(t,.26,"triangle",160,680,.22,.02);
      sweep(t+.045,.22,"square",410,920,.12,.012);
      sweep(t+.21,.22,"triangle",310,68,.23);
      noise(t+.21,.20,.22,1300,"lowpass");
    },
    guard(t){
      sweep(t,.14,"square",420,220,.13);
      sweep(t+.018,.21,"triangle",850,340,.12,.009);
      noise(t,.08,.12,2500,"highpass");
    },
    heal(t){
      sweep(t,.27,"sine",365,980,.22,.035);
      sweep(t+.085,.22,"triangle",780,1350,.085,.03);
    },
    "boss-hit"(t){
      sweep(t,.29,"triangle",330,52,.24);
      sweep(t+.01,.15,"square",205,65,.10);
      noise(t,.23,.19,1050,"lowpass");
    },
    victory(t){
      sweep(t,.36,"triangle",260,1140,.22,.04);
      sweep(t+.105,.33,"sine",690,1630,.15,.06);
      noise(t+.19,.22,.07,4200,"highpass",.045);
    },
    defeat(t){
      sweep(t,.37,"triangle",440,88,.21,.025);
      sweep(t+.04,.31,"sine",230,60,.10,.03);
    },
    retry(t){
      sweep(t,.12,"triangle",240,710,.17,.01);
      sweep(t+.095,.135,"square",710,400,.09,.01);
    },
    generic(t){
      sweep(t,.052,"square",720,540,.095);
    }
  });

  async function play(kind,nextVolume){
    let current=null;
    try{
      if(nextVolume!==undefined)setVolume(nextVolume);
      if(volume<=0||hidden())return false;
      const name=typeof kind==="string"?(aliases[kind]||kind):"generic";
      const recipe=Object.prototype.hasOwnProperty.call(recipes,name)?recipes[name]:recipes.generic;
      current=++generation;
      cancelVoices();
      const ctx=ensureContext();
      if(!ctx)return false;
      if(ctx.state!=="running"){
        // resume() is triggered synchronously in the caller's user gesture.
        if(typeof ctx.resume!=="function")return false;
        await ctx.resume();
      }
      if(current!==generation||volume<=0||hidden()||ctx.state!=="running")return false;
      const t=ctx.currentTime+.012;
      recipe(t);
      return true;
    }catch{
      if(current===generation)stop();
      return false;
    }
  }

  // UI also calls stop() when leaving the battle location or disabling SFX.
  // These independent lifecycle guards silence pending/scheduled sounds.
  document.addEventListener("visibilitychange",()=>{if(hidden())stop();});
  root.addEventListener("pagehide",stop);
  root.HanakoBattleSFX=Object.freeze({play,setVolume,stop});
})();
