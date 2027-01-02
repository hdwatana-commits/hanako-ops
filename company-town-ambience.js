/* Hanako Town atmosphere. Presentation only: never changes work state, paths, or character state. */
(() => {
  "use strict";
  const phases = ["morning","day","sunset","night"];
  const phaseNames = {morning:"朝",day:"昼",sunset:"夕暮れ",night:"夜"};
  const mapKinds = ["classic","resort","skyscraper","future"];
  const captions = {
    morning:["おはよう♡","ほかほか♪","今日もいい朝"],
    day:["ほっとひと息","お茶どうぞ♡","ちょっと休憩"],
    sunset:["夕日きれい♡","まったり♪","お茶の時間"],
    night:["お星さま♡","夜風きもちいい","ほっとひと息"]
  };
  const chatLines = [["おしゃべり♡","うんうん♪"],["いい香り♡","お茶どうぞ"],["のんびり♪","ふふっ♡"],["きらきら♡","いいね♪"]];
  let current=null, light=null, event=null, config=null, nextAt=0, cursor=0, lastNow=0, phase=null;
  let watchTimer=null, lastEventName="", pausedBefore=false;
  const mql=typeof window.matchMedia==="function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const busyClasses=["town-returning","town-sliding","town-frozen","town-dragging","town-roaming","town-docked"];
  const timeNumber=v=>v instanceof Date?v.getTime():typeof v==="number"?v:typeof v==="string"?Date.parse(v):Date.now();
  function phaseAt(now=Date.now()) {
    let t=timeNumber(now);if(!Number.isFinite(t))t=Date.now();
    // Asia/Tokyo is UTC+09:00 year round. A shifted UTC hour avoids locale/browser clock settings.
    const hour=new Date(t+9*60*60*1000).getUTCHours();
    return hour>=5&&hour<10?"morning":hour>=10&&hour<16?"day":hour>=16&&hour<19?"sunset":"night";
  }
  const isNode=x=>x&&x.nodeType===1;
  function mapNode(map){return isNode(map)?map:document.getElementById("town-map");}
  function roomNode(room,map){return isNode(room)?room:map?.closest?.(".town-room")||null;}
  function removeBubble(){
    if(watchTimer!==null){window.clearInterval(watchTimer);watchTimer=null;}
    if(event?.node?.parentNode)event.node.remove();
    event=null;
  }
  function clear(){
    removeBubble();
    if(current){
      current.removeEventListener("pointerdown",onPointer,true);
      delete current.dataset.townAmbiencePhase;
      delete current.dataset.townAmbienceKind;
    }
    if(light?.parentNode)light.remove();
    current=null;light=null;config=null;phase=null;nextAt=0;lastNow=0;pausedBefore=false;
  }
  const onPointer=()=>{removeBubble();if(config)nextAt=lastNow+20000;};
  function setMap(next,kind){
    if(current!==next){
      clear();current=next;current.addEventListener("pointerdown",onPointer,true);
    }
    if(!light||light.parentNode!==current){
      light=document.createElement("i");light.className="hanako-town-ambient-light";
      light.setAttribute("aria-hidden","true");
      current.insertBefore(light,current.firstChild);
      if(event?.node?.parentNode!==current)removeBubble();
    }
    if(current.dataset.townAmbienceKind!==kind){
      removeBubble();nextAt=0;current.dataset.townAmbienceKind=kind;
    }
  }
  function activeModal(){
    return ["live-detail","task-progress-dialog","status-detail-dialog","ceo-dialog"].some(id=>!!document.getElementById(id)?.open);
  }
  function canDecorate(entry){
    if(!entry?.role||entry.role.name==="トモ"||!entry.card?.isConnected||!entry.station?.isConnected)return false;
    const c=entry.card;
    if(!["pending","completed"].includes(c.dataset.status))return false;
    return !entry.docked&&!entry.held&&!entry.paused&&!entry.roaming&&!entry.moodEvent&&
      !busyClasses.some(k=>c.classList.contains(k))&&!c.dataset.emotion&&!c.dataset.ride&&!c.dataset.dockEffect&&!c.dataset.dockReaction&&!c.dataset.belt;
  }
  const entries=cards=>cards&&typeof cards.values==="function"?Array.from(cards.values()).filter(x=>x?.card):Array.isArray(cards)?cards.filter(x=>x?.card):[];
  const intersect=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  const center=r=>[(r.left+r.right)/2,(r.top+r.bottom)/2];
  const pad=(r,n)=>({left:r.left-n,right:r.right+n,top:r.top-n,bottom:r.bottom+n});
  const rect=(x,y,w,h)=>({left:x,right:x+w,top:y,bottom:y+h,width:w,height:h});
  function mapBounds(){
    const r=current?.getBoundingClientRect();if(!r||r.width<220||r.height<210)return null;
    const b=current.clientLeft||0;
    return {left:r.left+b,top:r.top+(current.clientTop||0),right:r.left+b+current.clientWidth,bottom:r.top+(current.clientTop||0)+current.clientHeight,width:current.clientWidth,height:current.clientHeight};
  }
  function visibleRect(node){
    const r=node?.getBoundingClientRect?.();
    if(!r||r.width<1||r.height<1)return null;
    const s=window.getComputedStyle?.(node);
    return s?.visibility==="hidden"||s?.display==="none"?null:r;
  }
  function obstacles(all){
    const nodes=all.flatMap(e=>[e.card,e.station.querySelector?.(".town-nameplate"),e.moodBubble&&!e.moodBubble.hidden?e.moodBubble:null]).filter(Boolean);
    nodes.push(...current.querySelectorAll(".town-landmark-sign,.town-play-sign,.town-slide-sign,.town-lift-cutaway,.town-moving-belt,.town-mood-bubble:not([hidden])"));
    const dock=current.parentElement?.querySelector?.(".town-dock-popup");if(dock)nodes.push(dock);
    return nodes.map(visibleRect).filter(Boolean).map(r=>pad(r,3));
  }
  function positionBubble(node,members,all){
    const frame=mapBounds();if(!frame)return false;
    const memberRects=members.map(e=>visibleRect(e.card));if(memberRects.some(r=>!r))return false;
    const rs=memberRects;
    const top=Math.min(...rs.map(r=>r.top)), bottom=Math.max(...rs.map(r=>r.bottom));
    const left=Math.min(...rs.map(r=>r.left)),right=Math.max(...rs.map(r=>r.right));
    const x=(left+right)/2,y=(top+bottom)/2;
    const measured=node.getBoundingClientRect(), w=measured.width||78, h=measured.height||18;
    const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
    const blocked=obstacles(all);
    const safeX=v=>clamp(v,frame.left+4,frame.right-w-4);
    const choices=[
      [safeX(x-w/2),top-h-5,"up"],
      [safeX(left-w/2),top-h-5,"up"],
      [safeX(right-w/2),top-h-5,"up"],
      [right+5,y-h/2,"right"],
      [left-w-5,y-h/2,"left"]
    ];
    for(const [xx,yy,where] of choices){
      const candidate=rect(xx,yy,w,h);
      if(xx<frame.left+3||yy<frame.top+3||candidate.right>frame.right-3||candidate.bottom>frame.bottom-3)continue;
      if(blocked.some(o=>intersect(candidate,o)))continue;
      node.style.left=Math.round(xx-frame.left)+"px";
      node.style.top=Math.round(yy-frame.top)+"px";
      node.dataset.anchor=where;
      node.style.visibility="visible";
      return true;
    }
    return false;
  }
  function busy(){
    const c=config;if(!c||!current?.isConnected||c.paused||!c.enabled||document.hidden||mql?.matches||activeModal())return true;
    if(c.room?.hidden||!mapBounds())return true;
    const all=entries(c.cards);
    return all.some(e=>e.held||e.docked||e.card.classList.contains("town-dragging"));
  }
  function monitor(){
    if(!event)return;
    const all=entries(config?.cards);
    // Any dress-up expression, active drag or dock takes immediate precedence.
    if(busy()||all.some(e=>e.moodEvent)||event.members.some(e=>!canDecorate(e))||Date.now()>event.expires||!positionBubble(event.node,event.members,all))removeBubble();
  }
  function createBubble(members,text,kind,all){
    const node=document.createElement("span");node.className="hanako-town-ambient-bubble";node.dataset.kind=kind;
    node.setAttribute("aria-hidden","true");node.title="ゲーム内だけの演出";
    const label=document.createElement("b"),value=document.createElement("span");
    label.className="hanako-town-ambient-fiction";label.textContent="演出";
    value.textContent=text;node.append(label,value);
    node.style.visibility="hidden";current.append(node);
    if(!positionBubble(node,members,all)){node.remove();return false;}
    event={node,members,expires:Date.now()+4000};
    watchTimer=window.setInterval(monitor,180);
    lastEventName=members.map(e=>e.role.name).join("|");
    return true;
  }
  function tryEvent(now){
    const all=entries(config.cards);
    if(busy()||all.some(e=>e.moodEvent))return false;
    const choices=all.filter(canDecorate);
    if(!choices.length)return false;
    const frame=mapBounds(), chat=cursor%3===1;
    const start=cursor%choices.length;
    for(let i=0;i<choices.length;i++){
      const a=choices[(start+i)%choices.length];
      if(a.role.name===lastEventName&&choices.length>1)continue;
      if(chat&&frame){
        const ca=center(a.card.getBoundingClientRect());
        const limit=Math.min(150,frame.width*.23);
        for(const b of choices){
          if(b===a||a.role.team!==b.role.team)continue;
          const cb=center(b.card.getBoundingClientRect());
          if(Math.hypot(ca[0]-cb[0],ca[1]-cb[1])>limit)continue;
          const line=chatLines[Math.floor(cursor/3)%chatLines.length];
          if(createBubble([a,b],line.join("  ·  "),"chat",all))return true;
        }
      }
      const lines=captions[phase]||captions.day;
      if(createBubble([a],lines[(cursor+i)%lines.length],"rest",all))return true;
    }
    return false;
  }
  function update({map,room,cards,now=Date.now(),enabled=true,paused=false}={}){
    const node=mapNode(map);
    if(!enabled||!node?.isConnected){clear();return phaseAt(now);}
    const kind=typeof map==="string"&&mapKinds.includes(map)?map:mapKinds.includes(node.dataset.map)?node.dataset.map:"classic";
    setMap(node,kind);
    const t=Number.isFinite(timeNumber(now))?timeNumber(now):Date.now();
    config={cards,room:roomNode(room,node),enabled:!!enabled,paused:!!paused};
    const nextPhase=phaseAt(t);
    if(phase!==nextPhase){
      phase=nextPhase;node.dataset.townAmbiencePhase=phase;
      light.dataset.phaseLabel=phaseNames[phase];
    }
    if(!nextAt||t<lastNow-1000){nextAt=t+9000;}
    lastNow=t;
    if(busy()){
      if(event)removeBubble();
      pausedBefore=true;return phase;
    }
    if(pausedBefore){nextAt=t+9000;pausedBefore=false;}
    if(event){monitor();return phase;}
    if(t>=nextAt){
      const shown=tryEvent(t);
      cursor++;
      nextAt=t+(shown?25000+(cursor%5)*2600:4200);
    }
    return phase;
  }
  document.addEventListener("visibilitychange",()=>{if(document.hidden){removeBubble();pausedBefore=true;}});
  const changedMotion=()=>{if(mql?.matches){removeBubble();pausedBefore=true;}};
  mql?.addEventListener?.("change",changedMotion);
  window.HanakoTownAmbience=Object.freeze({update,clear,phaseAt});
})();