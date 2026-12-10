import test from 'node:test';
import assert from 'node:assert/strict';
import {fanEngagementContext} from '../fan-engagement.mjs';
const first={comment:'今日の服似合うね',commentId:'first',stats:{comments:1,active_days:1},history:[],now:'2026-12-10T12:00:00Z'};
test('初回の文章コメントだけ呼び名を聞き、既知・拒否・履歴オフ・絵文字・Instagramでは聞かない',()=>{
 assert.equal(fanEngagementContext(first).ask_nickname,true);
 for(const patch of [{nickname:'タカ'},{profile:{manual_nickname:'タカ'}},{profile:{auto_profile:{nickname_stop:{value:true}}}},{profile:{nickname_enabled:false}},{historyEnabled:false},{comment:'💕'},{platform:'instagram'},{stats:{comments:2,active_days:1}},{stats:{}},{comment:'noteの記事のURLを教えて'}])assert.equal(fanEngagementContext({...first,...patch}).ask_nickname,false);
});
test('前に呼び名を聞いた場合や、別投稿へ来た常連に再質問しない',()=>{
 assert.equal(fanEngagementContext({...first,history:[{replies:['なんて呼んだら嬉しい？']}]}).ask_nickname,false);
 assert.equal(fanEngagementContext({...first,stats:{comments:40,active_days:8},history:[{replies:['ありがとう']}]}).ask_nickname,false);
});
test('常連への感謝は頻度を分散し、直近で使ったら繰り返さない',()=>{
 const values=Array.from({length:60},(_,i)=>fanEngagementContext({...first,commentId:'regular-'+i,stats:{comments:50,active_days:6},history:[{replies:['その曲いいよね']}]}));
 const n=values.filter(x=>x.regular_gratitude).length;assert.ok(n>0&&n<20);
 for(let i=0;i<20;i++)assert.equal(fanEngagementContext({...first,commentId:'r'+i,stats:{comments:50,active_days:6},history:[{replies:['いつも話しに来てくれてありがとう']}]}).regular_gratitude,false);
});
test('夜の再訪案内は日本時間で分け、昼・連続・初回の名前質問時には付けない',()=>{
 const x={...first,comment:'おやすみ',stats:{comments:10,active_days:4}};
 assert.equal(fanEngagementContext({...x,now:'2026-12-10T14:00:00Z'}).night_return,true);
 assert.equal(fanEngagementContext({...x,now:'2026-12-10T16:00:00Z'}).after_midnight,true);
 assert.equal(fanEngagementContext({...x,now:'2026-12-10T03:00:00Z'}).night_return,false);
 assert.equal(fanEngagementContext({...x,history:[{replies:['また明日お話しようね']}]}).night_return,false);
 assert.equal(fanEngagementContext(first).night_return,false);
});
test('購入・ギフトへのお礼は今回の報告だけ参照し、過去の支出額で扱いを変えない',()=>{
 const p={note_purchases:[{evidence_comment_id:'first',status:'self_reported',article_title:'旅行の写真集'}]};
 assert.deepEqual(fanEngagementContext({...first,profile:p}).support_report,{kind:'note_purchase',status:'self_reported',article_title:'旅行の写真集'});
 assert.equal(fanEngagementContext({...first,profile:p,commentId:'later'}).support_report,null);
 assert.deepEqual(fanEngagementContext({...first,profile:{note_purchases:[{evidence_comment_id:'old',status:'confirmed',amount:100000}]}}),fanEngagementContext(first));
 assert.equal(fanEngagementContext({...first,comment:'ギフト送ったよ'}).support_report.kind,'gift');
 assert.equal(fanEngagementContext({...first,comment:'ギフト送ったら喜ぶ？'}).support_report,null);
});
test('金銭的な無理や辞退には購入を求めず、誕生日は自己申告の月日だけで判定する',()=>{
 assert.equal(fanEngagementContext({...first,comment:'今月は厳しくて買えない'}).support_without_purchase,true);
 assert.equal(fanEngagementContext({...first,profile:{auto_profile:{birthday:{month:12,day:10}}}}).birthday_today,true);
 assert.equal(fanEngagementContext({...first,profile:{auto_profile:{birthday:{month:12,day:10}}},history:[{at:'2026-12-10T00:00:00Z',replies:['お誕生日おめでとう☺️']}]}).birthday_today,false);
 assert.equal(fanEngagementContext({...first,historyEnabled:false,profile:{auto_profile:{birthday:{month:12,day:10}}}}).birthday_today,false);
});
test('軽い不安は制作の話題でだけ控えめに選び、感想済みや金銭的な困り事では付けない',()=>{
 const ctx={...first,stats:{comments:15,active_days:4},comment:'次の記事の制作は進んでる？'};
 assert.ok(Array.from({length:50},(_,i)=>fanEngagementContext({...ctx,commentId:'soft-'+i})).some(x=>x.gentle_uncertainty));
 for(let i=0;i<50;i++)for(const comment of ['可愛い新作だったよ','今月はお金がなくて新作は買えない','ラーメン美味しそう'])assert.equal(fanEngagementContext({...ctx,comment,commentId:'soft-'+i}).gentle_uncertainty,false);
});
