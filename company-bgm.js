;(function(g){
'use strict';
const M = [
 {id:'town',title:'ハナコタウンの朝',description:'明るい街の冒険',bpm:112,w:.105,mode:0,ch:[[48,60,64,67,71],[47,59,64,67,74],[45,57,60,64,69],[43,55,59,62,69],[41,53,57,60,64],[50,57,62,65,69],[43,55,59,62,65],[48,60,64,67,69]],m:[[76,0,79,81,79,76,74,72],[71,74,76,0,79,76,74,0],[72,76,81,79,76,0,72,69],[74,0,79,77,74,71,69,0],[77,81,84,0,81,79,76,72],[74,77,81,79,77,74,72,0],[71,74,79,0,77,74,71,69],[76,74,72,0,67,69,72,0]]},
 {id:'work',title:'サクサクお仕事',description:'軽快な作業タイム',bpm:138,w:.08,mode:1,ch:[[47,59,62,66,69],[43,55,59,62,66],[45,57,61,64,69],[50,62,66,69,73],[47,59,62,66,69],[52,59,64,67,71],[45,57,61,64,67],[50,57,62,66,69]],m:[[0,74,78,0,81,78,0,76],[71,74,0,78,76,74,71,0],[73,0,76,78,81,0,83,81],[78,76,74,0,69,73,74,0],[74,78,81,0,83,81,78,76],[79,76,0,71,74,76,79,0],[76,73,76,79,0,76,73,0],[74,78,76,74,0,69,74,0]]},
 {id:'rest',title:'ひと休みのお茶会',description:'優しいカフェのひととき',bpm:82,w:.075,mode:2,ch:[[41,53,57,60,64],[45,57,60,64,67],[46,58,62,65,69],[48,55,60,64,67],[38,50,53,57,60],[43,55,58,62,65],[48,55,60,64,70],[41,53,57,60,62]],m:[[69,0,0,72,76,0,72,0],[67,69,0,72,0,76,74,0],[77,0,74,69,0,72,70,0],[72,0,67,70,69,0,0,0],[65,0,69,72,0,74,72,0],[70,74,0,77,76,0,74,0],[72,0,70,67,0,69,64,0],[65,0,69,72,69,0,65,0]]},
 {id:'night',title:'星の帰り道',description:'静かな夜の散歩',bpm:96,w:.075,mode:3,ch:[[45,57,60,64,71],[41,53,57,60,64],[48,60,64,67,74],[43,55,59,62,69],[50,57,62,65,69],[41,53,57,60,64],[52,59,62,64,68],[45,57,60,64,69]],m:[[76,0,83,81,79,0,76,72],[69,0,72,76,77,76,72,0],[74,76,79,0,86,84,79,76],[74,0,71,74,81,0,79,0],[77,0,81,86,84,81,77,0],[76,72,69,0,72,76,77,0],[80,0,83,79,76,74,71,0],[72,76,81,0,76,72,69,0]]},
 // Original gentle adventure themes, written for Hanako Company.
 {id:'grove',title:'木漏れ日の小径',description:'小さな村へ帰る、郷愁のある癒しの曲',bpm:76,w:.047,mode:4,ch:[[43,55,59,62,69],[40,55,59,64,71],[48,55,60,64,66],[45,57,60,64,67],[47,54,59,62,66],[48,55,60,64,69],[50,57,62,66,69],[43,55,59,62,67]],m:[[74,0,0,71,76,0,74,69],[71,0,67,0,66,67,71,0],[69,0,74,72,0,71,67,0],[64,0,67,72,71,0,69,0],[66,0,71,74,76,0,74,0],[79,0,0,76,74,71,72,0],[69,0,66,69,74,0,72,66],[67,71,0,69,67,0,0,0]]},
 {id:'castle',title:'遠いお城の灯り',description:'古い城の窓辺で聞く、穏やかな旅の音楽',bpm:88,w:.042,mode:5,ch:[[50,57,62,65,69],[46,53,58,62,69],[43,55,58,62,65],[45,57,61,64,67],[50,57,62,65,69],[48,55,60,64,67],[46,53,58,62,67],[50,57,62,65,69]],m:[[77,0,72,74,69,0,0,72],[74,0,77,0,76,74,70,0],[67,70,74,0,72,70,0,65],[69,0,64,67,73,0,0,0],[74,0,77,81,79,0,77,0],[76,0,72,79,77,76,74,0],[70,0,74,0,67,69,70,0],[69,65,0,67,62,0,0,0]]},
 // Three original location themes; no samples or external music.
 {id:'resort',title:'波音と白いテラス',description:'海辺のリゾート、南国のそよ風',bpm:92,w:.031,mode:6,ch:[[51,58,63,67,74],[48,55,60,63,70],[53,60,65,68,75],[46,53,58,62,67],[55,62,67,70,74],[49,56,61,65,72],[46,53,58,62,68],[51,58,63,67,72]],m:[[0,75,79,0,77,74,70,0],[72,0,75,72,0,67,70,0],[77,0,80,77,75,0,72,0],[74,77,0,79,77,74,0,70],[74,79,82,0,79,77,74,0],[72,0,77,75,72,0,68,0],[70,74,77,0,75,74,70,0],[67,0,70,75,72,0,70,0]]},
 {id:'skyscraper',title:'摩天楼の琥珀灯',description:'夜景と琥珀の照明、上品なジャズラウンジ',bpm:88,w:.024,mode:7,ch:[[49,56,61,65,72],[54,61,66,70,77],[51,58,63,66,73],[56,63,68,72,78],[53,60,65,68,75],[46,53,58,62,68],[56,63,68,72,77],[49,56,61,65,70]],m:[[0,77,80,0,75,73,0,72],[70,0,73,77,82,0,80,0],[78,0,73,75,0,70,73,0],[72,75,78,0,77,75,72,0],[75,77,0,80,78,0,75,72],[74,0,77,80,0,77,74,0],[72,0,75,77,80,0,78,0],[77,73,0,70,68,0,65,0]]},
 {id:'future',title:'オーロラ・フロート',description:'未来の空中庭園、浮遊する穏やかな光',bpm:70,w:.017,mode:8,ch:[[52,59,64,68,78],[54,61,66,69,76],[49,56,61,64,71],[57,64,69,73,80],[52,59,64,66,71],[47,54,59,63,69],[54,61,66,69,76],[52,59,64,68,71]],m:[[76,0,0,83,0,78,0,0],[81,0,78,0,76,0,0,0],[73,0,0,80,78,0,76,0],[81,0,88,0,85,0,0,0],[83,0,78,0,76,0,0,0],[75,0,81,0,78,0,0,0],[76,0,0,81,78,0,0,0],[80,0,78,0,76,0,0,0]]}
];
let c, master, timer, chosen=M[0], vol=.4, playing=false, pending=false, epoch=0, step=0, next=0;const voices=new Set;
const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(+x)?+x:.4));
const hz=n=>440*2**((n-69)/12);
function init(){if(c)return;const AC=g.AudioContext||g.webkitAudioContext;if(!AC)throw Error('Web Audio unavailable');c=new AC;master=c.createGain();master.gain.value=vol*.7;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=5800;f.Q.value=.35;master.connect(f);f.connect(c.destination);}
function tone(n,t,d,type,amp){if(!n)return;let o=c.createOscillator(),v=c.createGain();o.type=type;o.frequency.value=hz(n);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(amp,t+.015);v.gain.exponentialRampToValueAtTime(Math.max(.0001,amp*.58),t+Math.max(.025,d*.48));v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);v.connect(master);const item={o,v,t};voices.add(item);o.onended=()=>{voices.delete(item);try{o.disconnect();v.disconnect()}catch(e){}};o.start(t);o.stop(t+d+.004);}
function clear(){if(timer){g.clearInterval(timer);timer=null}if(c){let t=c.currentTime;for(const {o,v,t:a} of voices){try{v.gain.cancelScheduledValues(t);if(a>t){v.gain.setValueAtTime(.0001,t);o.stop(t)}else{v.gain.setValueAtTime(Math.max(.0001,v.gain.value),t);v.gain.linearRampToValueAtTime(.0001,t+.015);o.stop(t+.019)}}catch(e){}}}}
function beat(t,i){const x=chosen,b=Math.floor(i/8),p=i%8,h=x.ch[b],k=x.mode,dt=30/x.bpm,mel=x.m[b][p];
 const duration=(k>=4?((p<6&&!x.m[b][p+1]&&!x.m[b][p+2])?2.55:(p<7&&!x.m[b][p+1])?1.64:.83):k===2?(!x.m[b][p+1]&&p<7?1.7:.84):k===3?(!x.m[b][p+1]&&p<7?1.5:.82):k===1?.62:.83)*dt;
 tone(mel,t+(k===7&&p%2?dt*.16:0),duration,k===8?'sine':k===2||k===3||k===6||k===7?'triangle':'square',k===2?.16:k===3?.135:k===6?.089:k===7?.064:k===8?.074:x.w);
 if(k>=4&&k<=5)tone(mel,t,duration,'triangle',.047);
 if(k===6||k===7)tone(mel,t+(k===7&&p%2?dt*.16:0),duration,'square',x.w);
 if(k===0){tone([h[0],0,h[2]-12,0,h[0]+12,0,h[3]-12,0][p],t,dt*1.45,'triangle',.115);tone(h[[0,2,3,4,2,3,1,4][p]],t,dt*.53,'square',.032);}
 if(k===1){tone([h[0],0,h[0]+12,h[3]-12,0,h[0],h[2]-12,0][p],t,dt*.76,'triangle',.128);if(p%2===1)tone(h[2+(Math.floor(p/2)%3)]-12,t,dt*.5,'square',.047);if(p===0||p===4)tone(31,t,.07,'triangle',.066);}
 if(k===2){if(p===0||p===4)tone(p===0?h[0]:h[3]-12,t,dt*3.5,'triangle',.09);if(p===0||p===3||p===5||p===7)tone(h[[1,2,3,4][[0,3,5,7].indexOf(p)]],t,dt*1.5,'triangle',.065);}
 if(k===3){if(p===0||p===4)tone(p===0?h[0]:h[0]+12,t,dt*3.35,'triangle',.10);tone(h[[1,3,4,2,1,4,3,2][p]]+12,t,dt*.8,'square',.023);}
 // Slow arpeggios with long bass notes, two contrasting colors.
 if(k===4){if(p===0||p===4)tone(p===0?h[0]:h[1],t,dt*3.7,'triangle',.084);if(p!==7)tone(h[[1,2,3,4,3,2,4,1][p]],t,dt*.74,'square',.022);}
 if(k===5){if(p===0||p===4)tone(p===0?h[0]:h[3]-12,t,dt*3.65,'triangle',.092);if(p===1||p===3||p===5||p===6){tone(h[[1,3,1,2,1,4,2,1][p]],t,dt*1.1,'triangle',.063);tone(h[[1,2,1,4,1,2,3,1][p]],t,dt*.68,'square',.017);}}
 // Location arrangements: island syncopation, soft swing, floating electronic pads.
 if(k===6){if(p===0||p===3||p===6)tone(p===0?h[0]:p===3?h[3]-12:h[1],t,dt*1.77,'triangle',.079);if(p===1||p===4||p===7){tone(h[2],t,dt*.65,'triangle',.052);tone(h[4],t,dt*.57,'square',.018);}}
 if(k===7){const st=t+(p%2?dt*.16:0);if(p%2===0)tone([h[0],h[1],h[2]-12,h[1]][p/2],st,dt*1.7,'triangle',.082);if(p===1||p===3||p===6){tone(h[2],st,dt*1.2,'sine',.055);tone(h[3],st,dt*.95,'triangle',.044);tone(h[4],st,dt*.8,'triangle',.027);}}
 if(k===8){if(p===0){tone(h[0],t,dt*7.75,'sine',.09);tone(h[2],t,dt*7.65,'triangle',.035);tone(h[4]-12,t,dt*7.4,'sine',.037);}if(p===2||p===5||p===7)tone(h[[1,2,3,4,1,2,3,4][p]]+12,t,dt*.8,'sine',.029);if(mel)tone(mel+12,t+dt*.4,dt*.7,'triangle',.011);}
}
function schedule(){if(!playing)return;const dt=30/chosen.bpm,now=c.currentTime;if(now-next>.2){const lost=Math.floor((now-next)/dt)+1;step=(step+lost)%64;next+=lost*dt;}while(next<now+.14){beat(Math.max(now+.004,next),step);step=(step+1)%64;next+=dt}}
function begin(){clear();step=0;next=c.currentTime+.035;playing=true;schedule();timer=g.setInterval(schedule,30);}
function choose(id){const x=M.find(a=>a.id===id);if(x)chosen=x;return !!x}
async function start(id){if(id!=null&&!choose(id))return false;const mine=++epoch;pending=true;try{init();if(c.state!=='running')await c.resume();if(mine!==epoch)return false;if(c.state!=='running'){pending=false;return false}pending=false;begin();return true}catch(e){if(mine===epoch){pending=false;playing=false;clear()}return false}}
async function stop(){++epoch;pending=false;playing=false;clear();return true}
async function select(id){if(!choose(id))return false;if(playing)return start();return true}
function setVolume(x){vol=clamp(x);if(master){let t=c.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(vol*.7,t,.03)}return vol}
g.HanakoBGM={tracks:M.map(({id,title,description})=>({id,title,description})),start,select,stop,setVolume,isPlaying:()=>playing,getSelected:()=>chosen.id,getVolume:()=>vol};g.addEventListener('pagehide',()=>stop());
})(window);
