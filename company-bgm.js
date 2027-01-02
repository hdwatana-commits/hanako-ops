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
 {id:'future',title:'オーロラ・フロート',description:'未来の空中庭園、浮遊する穏やかな光',bpm:70,w:.017,mode:8,ch:[[52,59,64,68,78],[54,61,66,69,76],[49,56,61,64,71],[57,64,69,73,80],[52,59,64,66,71],[47,54,59,63,69],[54,61,66,69,76],[52,59,64,68,71]],m:[[76,0,0,83,0,78,0,0],[81,0,78,0,76,0,0,0],[73,0,0,80,78,0,76,0],[81,0,88,0,85,0,0,0],[83,0,78,0,76,0,0,0],[75,0,81,0,78,0,0,0],[76,0,0,81,78,0,0,0],[80,0,78,0,76,0,0,0]]},
 // Additional original songs for the town jukebox. Each has eight distinct bars.
 {id:'pixeltech',title:'ピクセル・ラッシュ',description:'158 BPM｜高速ピコピコ・テクノ',bpm:158,w:.054,mode:9,ch:[[38,50,53,57,60],[38,50,53,57,64],[34,46,50,53,57],[36,48,52,55,62],[38,50,53,57,60],[41,53,57,60,67],[43,55,58,62,65],[45,57,61,64,67]],m:[[74,77,0,81,76,74,72,77],[74,81,79,77,76,0,72,69],[70,74,77,0,79,77,74,72],[76,79,0,74,72,76,79,0],[74,77,81,86,84,81,77,76],[77,81,84,0,88,84,81,79],[82,79,74,77,79,0,74,70],[73,76,79,81,76,73,69,0]]},
 {id:'discohouse',title:'ハートビート・テラス',description:'124 BPM｜四つ打ち・きらめきハウス',bpm:124,w:.046,mode:10,ch:[[45,57,61,64,71],[43,55,59,62,66],[42,54,57,61,64],[38,50,54,57,61],[47,59,62,66,69],[40,52,56,59,62],[43,55,59,62,66],[45,57,61,64,73]],m:[[0,76,0,73,71,0,76,81],[79,0,74,0,71,74,78,0],[73,0,76,78,0,76,73,69],[0,74,78,0,81,78,76,0],[74,78,81,0,83,81,78,76],[76,0,80,83,0,81,76,0],[79,0,78,74,71,0,74,76],[81,0,76,73,0,71,73,0]]},
 {id:'rainletter',title:'雨上がりの手紙',description:'64 BPM｜切なく優しいピアノ風バラード',bpm:64,w:.052,mode:11,ch:[[48,55,60,63,67],[44,51,56,60,63],[51,58,63,67,70],[46,53,58,62,65],[41,48,53,56,60],[44,51,56,60,65],[43,50,55,59,62],[48,55,60,63,67]],m:[[75,0,0,79,77,0,75,0],[72,0,0,75,77,0,79,0],[82,0,79,0,77,75,0,0],[77,0,74,0,70,0,0,0],[72,0,77,0,80,79,77,0],[75,0,72,0,68,0,72,0],[74,0,77,0,79,0,83,0],[84,0,0,79,75,0,72,0]]},
 {id:'ribbonroad',title:'リボンの向こうへ',description:'104 BPM｜口ずさめる明るい冒険メロディ',bpm:104,w:.052,mode:12,ch:[[55,62,67,71,74],[52,59,64,67,71],[48,55,60,64,67],[50,57,62,66,69],[47,54,59,62,66],[48,55,60,64,67],[50,57,62,66,69],[55,62,67,71,74]],m:[[79,0,83,86,84,83,79,0],[76,79,83,81,0,79,76,0],[76,0,84,86,84,79,76,0],[78,81,86,0,81,78,74,0],[78,0,83,86,0,83,81,78],[79,84,88,0,84,81,79,0],[81,0,86,88,86,81,78,74],[79,83,86,0,83,81,79,0]]},
 {id:'neonorbit',title:'ネオンの流星',description:'116 BPM｜疾走するレトロ・シンセウェーブ',bpm:116,w:.042,mode:13,ch:[[42,54,57,61,64],[38,50,54,57,64],[45,57,61,64,71],[40,52,56,59,66],[35,47,50,54,57],[38,50,54,57,61],[37,49,53,56,59],[42,54,57,61,64]],m:[[0,0,73,76,78,0,73,0],[69,0,74,76,0,78,76,0],[81,76,0,73,0,76,81,83],[80,0,78,76,0,71,73,0],[74,0,78,81,0,78,76,0],[78,0,81,85,84,81,78,0],[77,80,83,0,85,83,80,0],[78,0,76,73,69,0,66,0]]},
 {id:'dawnwindow',title:'朝焼けの窓辺',description:'68 BPM｜あたたかな鐘と広がる旋律',bpm:68,w:.043,mode:14,ch:[[50,57,62,66,69],[47,54,59,62,66],[43,50,55,59,62],[45,52,57,61,64],[47,54,59,62,69],[43,50,55,59,66],[45,52,57,61,67],[50,57,62,66,69]],m:[[0,78,0,81,0,76,74,0],[71,0,78,0,81,0,78,0],[79,0,0,76,74,0,71,0],[73,0,76,0,81,0,79,0],[78,0,0,83,81,0,78,0],[74,0,79,0,83,81,79,0],[76,0,0,81,79,0,76,0],[78,81,0,78,74,0,0,0]]},
 // Original company-status theme: a 16-bar, gently optimistic chip march.
 // A light square lead, rounded triangle bass and syncopated echo keep it
 // buoyant at a comfortable desk-work volume without borrowing any melody.
 {id:'status-upbeat',title:'いい仕事、いい明日',description:'110 BPM｜前向きな8bitオフィス・マーチ',bpm:110,w:.040,mode:15,
  ch:[[45,57,61,64,68],[44,56,59,64,68],[42,54,57,61,64],[49,56,59,64,68],[50,57,62,66,69],[49,57,61,64,69],[47,54,59,62,66],[40,52,56,59,62],[42,54,57,61,64],[50,57,62,66,69],[45,57,61,64,68],[44,56,59,64,68],[47,54,59,62,66],[49,56,61,64,68],[50,57,62,66,69],[45,57,61,64,66]],
  m:[[76,0,73,76,78,0,76,73],[71,73,76,0,74,73,71,0],[69,0,73,76,81,0,78,76],[73,76,78,0,76,71,73,0],[74,0,78,81,83,81,78,0],[76,73,76,0,78,76,73,69],[71,0,74,78,76,74,73,0],[71,73,74,0,76,78,76,0],[78,0,76,73,81,0,78,76],[74,78,81,0,78,76,74,0],[76,0,80,81,83,0,81,76],[80,76,73,0,71,73,76,0],[74,0,71,74,78,0,76,74],[73,76,80,0,78,76,73,0],[74,78,81,83,81,78,76,0],[73,0,76,78,76,73,69,0]]}


 // Original 24-bar last battle theme written for Hanako Company. A dark
 // opening, a contrasting minor-key bridge, and a rising heroic answer.
 // Pure chip synthesis; no sampled or pre-existing song material.
 ,{id:'boss-finale',title:'最後の決戦 — 星影の咆哮',description:'162 BPM｜勇壮なオリジナル8bitラスボス戦',bpm:162,w:.080,mode:16,
 ch:[[38,50,53,57,64],[39,51,55,58,62],[34,46,50,53,60],[33,45,49,55,58],[38,50,53,57,60],[43,55,58,62,65],[36,48,52,55,62],[33,45,49,55,58],
     [41,53,56,60,67],[37,49,53,56,63],[34,46,49,53,60],[36,48,52,58,61],[41,53,56,60,65],[39,51,55,58,62],[37,49,53,56,65],[36,48,52,58,61],
     [38,50,53,57,64],[34,46,50,53,60],[36,48,53,57,60],[33,45,49,55,58],[38,50,53,57,62],[43,55,58,62,67],[39,51,55,58,62],[33,45,49,55,58]],
 m:[[0,77,76,74,69,72,70,69],[75,82,0,79,75,77,75,74],[70,0,74,77,81,77,74,72],[73,70,69,67,0,73,76,79],
    [77,81,86,0,84,81,77,76],[79,0,82,84,79,77,74,72],[76,79,84,82,79,76,74,0],[73,0,76,79,82,79,76,73],
    [77,0,0,72,80,0,77,75],[73,0,77,80,84,80,77,0],[77,82,0,85,84,82,77,73],[76,79,82,0,85,82,79,76],
    [80,0,84,89,87,84,80,77],[79,82,87,86,0,82,79,75],[77,80,85,0,84,80,77,73],[76,0,79,85,82,79,76,0],
    [74,81,0,86,84,81,77,74],[77,0,82,86,89,86,82,77],[84,0,81,77,79,81,84,86],[85,82,79,76,73,76,79,81],
    [86,0,89,88,86,81,77,74],[79,82,86,89,91,89,86,82],[87,0,86,82,79,77,75,0],[76,73,70,69,73,76,79,0]]}

];
let c, master, fileMaster, fileSource=null, timer, chosen=M[0], vol=.4, playing=false, pending=false, epoch=0, step=0, next=0;const voices=new Set;let personalTracks=[],loadPersonal=null;
const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(+x)?+x:.4));
const hz=n=>440*2**((n-69)/12);
function init(){if(c)return;const AC=g.AudioContext||g.webkitAudioContext;if(!AC)throw Error('Web Audio unavailable');c=new AC;master=c.createGain();master.gain.value=vol*.7;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=5800;f.Q.value=.35;master.connect(f);f.connect(c.destination);fileMaster=c.createGain();fileMaster.gain.value=vol*.7;fileMaster.connect(c.destination);}
function tone(n,t,d,type,amp){if(!n)return;let o=c.createOscillator(),v=c.createGain();o.type=type;o.frequency.value=hz(n);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(amp,t+.015);v.gain.exponentialRampToValueAtTime(Math.max(.0001,amp*.58),t+Math.max(.025,d*.48));v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);v.connect(master);const item={o,v,t};voices.add(item);o.onended=()=>{voices.delete(item);try{o.disconnect();v.disconnect()}catch(e){}};o.start(t);o.stop(t+d+.004);}
function clear(){if(fileSource){try{fileSource.stop();fileSource.disconnect()}catch(e){}fileSource=null;}if(timer){g.clearInterval(timer);timer=null}if(c){let t=c.currentTime;for(const {o,v,t:a} of voices){try{v.gain.cancelScheduledValues(t);if(a>t){v.gain.setValueAtTime(.0001,t);o.stop(t)}else{v.gain.setValueAtTime(Math.max(.0001,v.gain.value),t);v.gain.linearRampToValueAtTime(.0001,t+.015);o.stop(t+.019)}}catch(e){}}}}

function pulse(t,amp=.12,len=.115){const o=c.createOscillator(),v=c.createGain();o.type='sine';o.frequency.setValueAtTime(142,t);o.frequency.exponentialRampToValueAtTime(43,t+len*.72);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(amp,t+.006);v.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(v);v.connect(master);const item={o,v,t};voices.add(item);o.onended=()=>{voices.delete(item);try{o.disconnect();v.disconnect()}catch(e){}};o.start(t);o.stop(t+len+.004);}
function originalBeat(t,b,p,h,k,dt,mel,x){
 const long=(p<6&&!x.m[b][p+1]&&!x.m[b][p+2])?2.65:(p<7&&!x.m[b][p+1])?1.7:.85;
 // Four distinct percussion/bass textures, soft voices, and no external assets.
 if(k===9){
  if(p%2===0)pulse(t,.14,.10);else tone(99,t,.045,'triangle',.014);
  tone([h[0],h[0],h[1],h[0],h[0],h[3]-12,h[1],h[0]][p],t,dt*.7,'triangle',.076);
  const a=h[[1,2,3,4,3,2,4,3][p]];
  tone(a+12,t+dt*.48,dt*.46,'square',.022);
  tone(mel,t,dt*.61,'square',x.w);
  if(mel&&b>=4)tone(mel-12,t+dt*.13,dt*.56,'triangle',.018);
  if(p===3||p===7)tone(103,t,.035,'sine',.018);
 }
 if(k===10){
  if(p%2===0)pulse(t,.13,.12);
  else {tone(96,t,.055,'triangle',.026);tone(107,t+.013,.033,'sine',.013);}
  if(p===2||p===6){tone(46,t,.075,'triangle',.025);tone(91,t,.055,'square',.009);}
  if(p===1||p===3||p===5||p===7)tone(p===7?h[3]-12:p===3?h[0]+12:h[0],t,dt*.88,'triangle',.104);
  if(p===1||p===5||p===7){for(let q=1;q<5;q++)tone(h[q]+(q===1?12:0),t,dt*.71,'triangle',.023);}
  tone(mel,t,dt*(p<7&&!x.m[b][p+1]?1.5:.72),'triangle',.084);
  if(mel)tone(mel+12,t+dt*.25,dt*.62,'sine',.012);
 }
 if(k===11){
  if(p===0){tone(h[0],t,dt*7.1,'sine',.09);tone(h[3]-12,t+.035,dt*6.9,'triangle',.028);}
  if(p===0||p===1||p===3||p===5||p===6)tone(h[[1,2,1,3,1,4,2,1][p]],t,dt*1.6,'triangle',.046);
  tone(mel,t,dt*long,'triangle',.077);
  tone(mel,t+.009,dt*long*.79,'sine',.037);
  if(mel&&p<5&&(b===2||b===4||b===6))tone(mel-12,t+dt*.32,dt*.86,'sine',.016);
 }
 if(k===12){
  if(p===0||p===4)tone(p===0?h[0]:h[3]-12,t,dt*3.1,'triangle',.093);
  if(p%2===0)tone(h[[1,2,2,3,3,4,4,1][p]],t,dt*1.35,'triangle',.034);
  else tone(h[[1,4,2,3,2,4,3,1][p]],t,dt*.6,'square',.021);
  if(p===2||p===6)pulse(t,.035,.08);
  tone(mel,t,dt*long*.85,'triangle',.073);tone(mel,t,dt*.63,'square',.025);
  if(mel&&b>=4&&p%2===0)tone(mel-12,t+.03,dt*.77,'triangle',.018);
 }
 if(k===13){
  if(p%2===0)pulse(t,.10,.12);
  if(p===2||p===6)tone(87,t,.08,'triangle',.028);
  tone([h[0],h[0]+12,h[0],h[3]-12,h[0],h[0]+12,h[0],h[1]][p],t,dt*.83,'triangle',.09);
  tone(h[[1,3,4,2,1,3,4,2][p]]+12,t+dt*.5,dt*.44,'sine',.035);
  if(p===0){tone(h[2],t,dt*7.5,'triangle',.026);tone(h[3],t,dt*7.5,'sine',.035);}
  tone(mel,t,dt*long*.85,'sawtooth',.037);tone(mel,t,dt*long,'triangle',.039);
 }
 if(k===14){
  if(p===0){tone(h[0],t,dt*7.5,'sine',.091);tone(h[2],t+.04,dt*7.2,'triangle',.031);tone(h[3],t+.08,dt*7,'sine',.028);}
  if(p===1||p===3||p===5||p===7)tone(h[[1,2,1,3,1,4,2,3][p]],t,dt*1.58,'sine',.046);
  tone(mel,t,dt*long,'sine',.072);tone(mel,t,dt*long*.8,'triangle',.029);
  if(mel&&p<6)tone(mel+12,t+dt*.35,dt*1.04,'sine',.016);
 }
 if(k===15){
  // Quiet stepwise accompaniment, a sparse pulse on the backbeat, and
  // a contrasting upper-register answer in the second half of the loop.
  if(p===0||p===4)tone(p===0?h[0]:h[2]-12,t,dt*2.85,'triangle',.073);
  if(p===3||p===6)tone(p===3?h[1]-12:h[0]+12,t,dt*.66,'triangle',.048);
  if(p%2===1)tone(h[[2,3,1,4,2,3,1,4][p]],t+dt*.12,dt*.67,'square',.017);
  if(p===0||p===4)tone(h[3],t+.025,dt*2.2,'triangle',.022);
  if(p===2||p===6)pulse(t,.025,.08);
  tone(mel,t,dt*long*.86,'square',x.w);tone(mel,t+.008,dt*long*.82,'triangle',.025);
  if(mel&&b>=8&&p%4===0)tone(mel-12,t+dt*.18,dt*.7,'triangle',.018);
 }
 if(k===16){
  // NES-like two-pulse foreground and triangle bass. Syncopated eighths
  // and little sixteenth-note echoes create urgency without samples.
  const act=b<8?0:b<16?1:2, bass=[h[0],h[0]+12,h[0],h[3]-12,h[0],h[0]+12,h[0],h[1]-12][p];
  tone(bass,t,dt*(p===7?.78:.67),'triangle',act===1?.107:.139);
  if(p===0||p===4)pulse(t,act===2?.129:.108,.095);
  if(p===2||p===6){tone(43,t,.069,'triangle',.052);tone(92,t,.036,'square',.017);}
  if(p%2===1)tone(106,t,.024,'triangle',.012);
  if(act===1){
   if(p===0||p===4)tone(h[2],t,dt*2.65,'square',.042);
   else tone(h[[1,3,4,2,1,4,3,2][p]],t+dt*.42,dt*.46,'square',.035);
  }else{
   tone(h[[1,3,2,4,1,4,2,3][p]],t+dt*.11,dt*.29,'square',.043);
   tone(h[[3,2,4,1,3,1,4,2][p]]+12,t+dt*.57,dt*.29,'square',.028);
  }
  if(mel){const dur=long*(act===1?.91:.76);tone(mel,t,dt*dur,'square',x.w);
    if(act===2&&p%2===0)tone(mel-12,t,dt*.69,'triangle',.053);
    if(p===3||p===7)tone(mel-12,t+dt*.53,dt*.31,'square',.023);
  }
 }
}

function beat(t,i){const x=chosen,b=Math.floor(i/8),p=i%8,h=x.ch[b],k=x.mode,dt=30/x.bpm,mel=x.m[b][p];
 if(k>=9){originalBeat(t,b,p,h,k,dt,mel,x);return;}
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
function schedule(){if(!playing)return;const dt=30/chosen.bpm,now=c.currentTime;if(now-next>.2){const lost=Math.floor((now-next)/dt)+1;step=(step+lost)%(chosen.m.length*8);next+=lost*dt;}while(next<now+.14){beat(Math.max(now+.004,next),step);step=(step+1)%(chosen.m.length*8);next+=dt}}
function begin(){clear();step=0;next=c.currentTime+.035;playing=true;schedule();timer=g.setInterval(schedule,30);}
function allTracks(){return [...M,...personalTracks]}
function choose(id){const x=allTracks().find(a=>a.id===id);if(x)chosen=x;return !!x}
async function start(id){
 if(id!=null&&!choose(id))return false;const mine=++epoch,track=chosen;pending=true;playing=false;clear();
 try{
  init();if(c.state!=='running')await c.resume();
  if(mine!==epoch)return false;if(c.state!=='running'){pending=false;return false}
  if(track.personal){
   if(typeof loadPersonal!=='function')throw Error('No authenticated audio loader');
   const bytes=await loadPersonal(track);if(mine!==epoch)return false;
   const decoded=await c.decodeAudioData(bytes);if(mine!==epoch)return false;
   if(c.state!=='running')await c.resume();if(mine!==epoch)return false;if(c.state!=='running'){pending=false;return false;}
   const src=c.createBufferSource();src.buffer=decoded;src.loop=true;src.connect(fileMaster);src.start();fileSource=src;playing=true;pending=false;return true;
  }
  pending=false;begin();return true
 }catch(e){if(mine===epoch){pending=false;playing=false;clear()}return false}
}
async function stop(){++epoch;pending=false;playing=false;clear();return true}
async function select(id){if(!choose(id))return false;if(playing||pending)return start();return true}
function setVolume(x){vol=clamp(x);if(master){let t=c.currentTime;for(const gain of [master,fileMaster]){if(!gain)continue;gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(vol*.7,t,.03)}}if(mapVoice&&c){const t=c.currentTime;mapVoice.gain.gain.cancelScheduledValues(t);mapVoice.gain.gain.setTargetAtTime(vol*.5,t,.012)}if(tapVoice&&c){const t=c.currentTime;tapVoice.gain.gain.cancelScheduledValues(t);tapVoice.gain.gain.setTargetAtTime(vol*.5,t,.012)}return vol}
function setPersonalTracks(rows,loader){
 const selected=chosen.id;
 personalTracks=Array.isArray(rows)?rows.filter(x=>x&&typeof x.id==='string'&&/^personal:[a-z0-9_-]{1,48}$/.test(x.id)&&typeof x.title==='string').map(x=>({...x,personal:true,description:'本人の音源'})):[];
 loadPersonal=typeof loader==='function'?loader:null;
 // Losing a session or song must immediately revoke playback and cached bytes.
 const track=allTracks().find(x=>x.id===selected);if(track)chosen=track;else{stop();chosen=M[0];}
}
// C1 is the selected original procedural transition sound, identical synthesis
// parameters to the preview. Separate AudioBuffer voices avoid affecting BGM.
const mapTiming=Object.freeze({close:730,gap:160,open:790});
const mapBuffers=new Map();let mapVoice=null,mapEffectEpoch=0;
function makeMapBuffer(phase){
 const rate=44100,d=mapTiming[phase]/1000,n=Math.round(rate*d);
 const a=phase==="close"?730:195,b=phase==="close"?102:1570;
 const out=c.createBuffer(1,n,rate),samples=out.getChannelData(0);
 const coeff=Array.from({length:24},(_,h)=>h?2*Math.sin(Math.PI*h*.28)/(Math.PI*h):0);
 let angle=0,peak=0;
 for(let i=0;i<n;i++){
  const t=i/rate,p=t/d,u=Math.floor(t*29)/29/d,f=a*Math.pow(b/a,Math.pow(u,1.22))*(1+.018*Math.sin(2*Math.PI*17*t));
  angle+=f/rate;let y=0;
  for(let h=1;h<24&&h*f<15000;h++)y+=coeff[h]*Math.cos(2*Math.PI*h*(angle-.14));
  const attack=Math.min(1,t/.023),release=Math.min(1,Math.max(0,(d-t)/.085));
  y*=Math.sin(Math.PI/2*attack)**2*Math.sin(Math.PI/2*release)**2*(.75+.25*Math.sin(Math.PI*p));
  samples[i]=y;peak=Math.max(peak,Math.abs(y));
 }
 const scale=.38/(peak+1e-9);for(let i=0;i<n;i++)samples[i]*=scale;
 return out;
}
function cancelMapEffect(){
 ++mapEffectEpoch;const prior=mapVoice;mapVoice=null;
 if(prior){try{prior.source.stop();}catch{}try{prior.source.disconnect();prior.gain.disconnect();}catch{}}
}
async function prepareMapEffect(){
 try{init();if(c.state!=="running")await c.resume();if(c.state!=="running")return false;
  for(const phase of ["close","open"])if(!mapBuffers.has(phase))mapBuffers.set(phase,makeMapBuffer(phase));
  return true;
 }catch{return false;}
}
async function playMapEffect(phase){
 if(phase!=="close"&&phase!=="open")return false;
 cancelTapEffect();cancelMapEffect();const mine=mapEffectEpoch,started=performance.now();
 if(vol<=0||!await prepareMapEffect()||mine!==mapEffectEpoch||performance.now()-started>150||vol<=0)return false;
 try{
  const source=c.createBufferSource(),gain=c.createGain();source.buffer=mapBuffers.get(phase);
  // Preserve the application's comfortable effects/volume relationship.
  gain.gain.value=vol*.5;source.connect(gain);gain.connect(c.destination);
  const voice={source,gain};mapVoice=voice;
  source.onended=()=>{if(mapVoice===voice)mapVoice=null;try{source.disconnect();gain.disconnect();}catch{}};
  source.start();return true;
 }catch{if(mine===mapEffectEpoch)cancelMapEffect();return false;}
}
// T1: selected original 66ms softened pulse/triangle pip; one voice per UI action.
let tapBuffer=null,tapVoice=null,tapEpoch=0;
function makeTapBuffer(){
 const rate=44100,d=.066,n=Math.round(d*rate),out=c.createBuffer(1,n,rate),samples=out.getChannelData(0);
 let phase=0,peak=0;const duty=.50,balance=.82;
 const pulse=Array.from({length:20},(_,h)=>h?2*Math.sin(Math.PI*h*duty)/(Math.PI*h):0);
 const triangle=Array.from({length:20},(_,h)=>h%2?8/(Math.PI*Math.PI*h*h)*(-1)**((h-1)/2):0);
 for(let i=0;i<n;i++){
  const t=i/rate,f=980*Math.pow(930/980,t/d);phase+=f/rate;let y=0;
  for(let h=1;h<20&&h*f<14500;h++)y+=balance*pulse[h]*Math.cos(2*Math.PI*h*(phase-duty/2))+(1-balance)*triangle[h]*Math.sin(2*Math.PI*h*phase);
  y*=Math.sin(Math.PI/2*Math.min(1,t/.004))**2*Math.sin(Math.PI/2*Math.min(1,Math.max(0,(d-t)/.022)))**2;
  samples[i]=y;peak=Math.max(peak,Math.abs(y));
 }
 const scale=.27/(peak+1e-12);for(let i=0;i<n;i++)samples[i]*=scale;
 return out;
}
function cancelTapEffect(){
 ++tapEpoch;const v=tapVoice;tapVoice=null;
 if(v){try{v.source.stop();}catch{}try{v.source.disconnect();v.gain.disconnect();}catch{}}
}
async function prepareTapEffect(){
 try{init();if(c.state!=="running")await c.resume();if(c.state!=="running")return false;
  if(!tapBuffer)tapBuffer=makeTapBuffer();return true;
 }catch{return false;}
}
async function playTapEffect(){
 if(vol<=0||mapVoice)return false;
 cancelTapEffect();const mine=tapEpoch,start=performance.now();
 if(!await prepareTapEffect()||mine!==tapEpoch||performance.now()-start>120||vol<=0||mapVoice)return false;
 try{
  const source=c.createBufferSource(),gain=c.createGain();source.buffer=tapBuffer;gain.gain.value=vol*.5;source.connect(gain);gain.connect(c.destination);
  const v={source,gain};tapVoice=v;source.onended=()=>{if(tapVoice===v)tapVoice=null;try{source.disconnect();gain.disconnect();}catch{}};
  source.start();return true;
 }catch{if(mine===tapEpoch)cancelTapEffect();return false;}
}
g.HanakoBGM={prepareTapEffect,playTapEffect,cancelTapEffect,mapTiming,prepareMapEffect,playMapEffect,cancelMapEffect,get tracks(){return allTracks().map(({id,title,description})=>({id,title,description}))},setPersonalTracks,start,select,stop,setVolume,isPlaying:()=>playing,getSelected:()=>chosen.id,getVolume:()=>vol};g.addEventListener('pagehide',()=>{cancelTapEffect();cancelMapEffect();stop();});
})(window);

