import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyReplyMode,inWindow,validateSettings} from '../reply-rules.mjs';

test('日常モードは日本時間の境界で切り替わり、深夜は通常にする',()=>{
 for(const [time,expected] of [['00:00','normal'],['06:14','normal'],['06:15','ultra_instant'],['06:39','ultra_instant'],['06:40','instant'],['07:59','instant'],['08:00','normal'],['12:59','normal'],['13:00','relaxed'],['17:59','relaxed'],['18:00','normal'],['23:59','normal']]){
  assert.equal(dailyReplyMode(new Date('2026-12-07T'+time+':00+09:00')),expected,time);
 }
});
test('超即返信は日本時間6:15以上6:40未満だけで、6:40から従来の即返信に戻る',()=>{
 for(const [time,expected] of [['06:14:59.999','normal'],['06:15:00.000','ultra_instant'],['06:39:59.999','ultra_instant'],['06:40:00.000','instant'],['07:59:59.999','instant'],['08:00:00.000','normal']]){
  assert.equal(dailyReplyMode(new Date('2026-12-07T'+time+'+09:00')),expected,time);
 }
 assert.equal(dailyReplyMode(new Date('2026-12-06T21:15:00.000Z')),'ultra_instant');
 assert.equal(dailyReplyMode(new Date('2026-12-06T21:40:00.000Z')),'instant');
});
test('日常モードでも稼働時間外・対象曜日外は停止し、夜またぎの曜日を保つ',()=>{
 const s={daily_mode:true,start_time:'06:30',end_time:'01:00',weekdays:[1]};
 for(const [at,allowed] of [['2026-12-07T06:15',false],['2026-12-07T06:30',true],['2026-12-07T13:00',true],['2026-12-08T00:59',true],['2026-12-08T01:00',false],['2026-12-08T08:00',false]]){
  assert.equal(inWindow(s,new Date(at+':00+09:00')),allowed,at);
 }
});
test('日常モードの保存値は真偽値のみ許可し、内部の自動速度は入力で変更できない',()=>{
 const base={enabled:true,mode:'auto',start_time:'06:15',end_time:'01:00',weekdays:[0,1,2,3,4,5,6],delay_minutes:5,delay_mode:'relaxed',tones:['cute'],adapt_tone:true,custom_prompt:'',max_chars:180,use_history:true};
 assert.equal(validateSettings({...base,daily_mode:true}).daily_mode,true);
 assert.equal(validateSettings({...base,daily_mode:false}).delay_mode,'relaxed');
 assert.throws(()=>validateSettings({...base,delay_mode:'ultra_instant'}));
 for(const daily_mode of ['true',1,null])assert.throws(()=>validateSettings({...base,daily_mode}));
 assert.equal(validateSettings({...base,daily_effective_mode:'instant'}).daily_effective_mode,undefined);
 assert.equal(validateSettings({...base,daily_effective_mode:'ultra_instant'}).daily_effective_mode,undefined);
});
