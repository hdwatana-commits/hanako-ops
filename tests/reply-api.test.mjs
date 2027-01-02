import test from 'node:test';
import assert from 'node:assert/strict';
let handler; let dailyPlanReads=0; let directReplies=null; let countResult=0;let noteAllowed=true;let noteClaimed=true;
let vault={}, vaultWrites=0, vaultReads=0, fetchMock;let openaiVault=null,fanProfileFixture=null,fanHistoryFixture=null;
const usageEvents=[];
Object.defineProperty(globalThis,'fetch',{configurable:true,get:()=>fetchMock,set:fn=>{fetchMock=async(url,opts={})=>{
  if(String(url).endsWith('/rest/v1/hanako_reply_ai_usage')){
    assert.equal(opts.method,'POST');assert.equal(opts.headers.Authorization,'Bearer service');
    usageEvents.push(JSON.parse(opts.body));
    return new Response(null,{status:201});
  }
  if(String(url).includes('/rpc/hanako_reply_fan_stats')){
   const input=JSON.parse(opts.body);assert.equal(input.owner_id,'owner');assert.ok(input.fan_username);
   const result=await fn(String(url).replace('/hanako_reply_fan_stats','/hanako_reply_fans'),opts);
   const rows=await result.json();return response((rows||[]).find(x=>x.username===input.fan_username)||{});
  }
  if(String(url).includes('/rpc/hanako_daily_activity_get')){dailyPlanReads++;return response({day_jst:new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'}),activity_code:'shopping',day_kind:'holiday',answer_ja:'今日はお買い物を楽しむ日だよ☺️'});}
  if(String(url).includes('/rpc/hanako_instagram_available'))return response(true);
  if(String(url).includes('/rpc/hanako_instagram_claim'))return response(true);
  if(String(url).includes('/rpc/hanako_note_available'))return response(noteAllowed);
  if(String(url).includes('/rpc/hanako_note_claim'))return response(noteClaimed);
  if(String(url).includes('/rpc/hanako_reply_analytics')){assert.equal(JSON.parse(opts.body).owner_id,'owner');return response({periods:[],daily:[],queue:{}});}
  if(String(url).includes('/hanako_fan_profiles')){if(fanProfileFixture){if(opts.method==='PATCH')fanProfileFixture={...fanProfileFixture,...JSON.parse(opts.body)};return response([fanProfileFixture]);}return response([]);}
  if(String(url).includes('/rpc/hanako_fan_auto_save')){if(fanProfileFixture)fanProfileFixture.auto_profile=JSON.parse(opts.body).profile_data;return new Response(null,{status:204});}
  if(String(url).includes('/rpc/hanako_fan_profile_history')){const input=JSON.parse(opts.body);assert.equal(input.owner_id,'owner');assert.ok(input.fan_username);assert.equal(opts.headers.Authorization,'Bearer service');return response(fanHistoryFixture||[]);}
  if(String(url).includes('username=ilike.')&&String(url).includes('select=comment_id,comment_text,commented_at,is_owner'))return response(fanHistoryFixture||[]);
  if(String(url).includes('/rpc/hanako_reply_health')){const b=JSON.parse(opts.body);assert.equal(b.owner_id,'owner');assert.ok(Array.isArray(b.post_ids));return response({overdue:countResult,preparing:2,attention:1,attention_replies:[],overdue_replies:[]});}
  if(String(url).includes('/rpc/hanako_reply_daily_counts')){const b=JSON.parse(opts.body);assert.equal(b.owner_id,'owner');return response({date:'2026-10-10',automatic:12,legacy:3});}
  if(String(url).includes('/rpc/hanako_openai_key_')){const b=JSON.parse(opts.body);assert.equal(b.owner_id,'owner');assert.equal(opts.headers.Authorization,'Bearer service');if(String(url).endsWith('_status'))return response(Boolean(openaiVault));if(String(url).endsWith('_read'))return response(openaiVault);if(String(url).endsWith('_save')){openaiVault=b.key_value;return response(true);}}
  if(opts.method==='HEAD'){assert.match(String(url),/post_id=in/);assert.match(String(url),/status.eq.pending/);assert.match(String(url),/generation_attempts.lt.3/);assert.equal(opts.headers.Prefer,'count=exact');return new Response(null,{headers:{'Content-Range':'*/'+countResult}});}
  if(String(url).includes('/rpc/hanako_gemini_key_')) {
    const body=JSON.parse(opts.body);assert.equal(body.owner_id,'owner');assert.equal(opts.headers.Authorization,'Bearer service');
    if(String(url).endsWith('_status'))return response(Object.entries(vault).map(([profile])=>({profile,configured:true})));
    if(String(url).endsWith('_read')){vaultReads++;return response(vault[body.profile]||null);}
    if(String(url).endsWith('_save')){vaultWrites++;vault[body.profile]=body.key_value;return response(true);}
  }
  if(String(url).includes('&status=in.(pending,failed,draft)')&&opts.method==='PATCH')return response([]);
  if(String(url).includes('&status=eq.skipped&error=like.直近')&&opts.method==='PATCH'){assert.match(String(url),/is_owner=eq.false&container_id=is.null&reply_id=is.null&commented_at=gte/);return response([]);}
  if(new URL(String(url)).pathname==='/v1.0/test-post/conversation')return response({data:[]});
  if(new URL(String(url)).pathname.endsWith('/replies')){const value=directReplies?directReplies(url,opts):{data:[]};return value instanceof Response?value:response(value);}
  return fn(url,opts);
};}});
const secrets={REPLY_AI_PROVIDER:'openai',SUPABASE_URL:'https://db.test',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',HANAKO_OWNER_USER_ID:'owner',HANAKO_REPLY_CRON_SECRET:'cron',THREADS_USER_ID:'threads-owner',THREADS_ACCESS_TOKEN:'threads-token',OPENAI_API_KEY:'sk-ai-key'};
globalThis.Deno={env:{get:name=>secrets[name]},serve:fn=>{handler=fn;}};
await import('../supabase/functions/threads-replies/index.ts');
const response=value=>new Response(JSON.stringify(value),{headers:{'Content-Type':'application/json'}});
const invoke=(body,headers={})=>handler(new Request('https://function.test',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer owner',...headers},body:JSON.stringify(body)}));

test('両AIの初回対応で自動候補の呼び名を確定扱いせず、名前の確認と営業を重ねない',async()=>{
 for(const provider of ['openai','gemini']){
  let c={post_id:'test-post',comment_id:'first-name',username:'taka',comment_text:'今日の服似合うね',commented_at:new Date().toISOString(),status:'generating'};
  usageEvents.length=0;
  const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:true,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:provider,openai_ready:true};
  fanProfileFixture={username:'taka',auto_profile:{nickname_language:{value:'ja'}},note_purchases:[]};secrets.GEMINI_API_KEY='test-engagement';let generated=0;
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(c);if(url.includes('hanako_reply_settings'))return response([s]);
   if(url.includes('rpc/hanako_reply_fans'))return response([{username:'taka',comments:1,active_days:1,replies:0}]);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([]);}if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.includes('generativelanguage.googleapis.com')||url.includes('api.openai.com')){generated++;const input=JSON.parse(provider==='gemini'?b.contents[0].parts[0].text:b.input);assert.equal(input.fan_engagement.ask_nickname,true);assert.equal(input.fan_profile.nickname,'');assert.equal(input.note_opportunity.suggest,false);assert.equal(input.instagram_opportunity.suggest,false);const instructions=provider==='gemini'?b.systemInstruction.parts[0].text:b.instructions;assert.match(instructions,/控えめな弱さ/);const text='ありがとう☺️\nなんて呼んだらうれしい？';return provider==='gemini'?response({usageMetadata:{promptTokenCount:90,candidatesTokenCount:10,totalTokenCount:100},candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]}):response({usage:{input_tokens:90,output_tokens:10,total_tokens:100},status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]});}
   throw Error('Unexpected request '+url);
  };
  try{const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(generated,1);assert.equal(c.status,'draft');
    assert.equal(usageEvents.length,1);
    const event=usageEvents[0];
    assert.equal(event.user_id,'owner');assert.equal(event.provider,provider);assert.equal(event.platform,'threads');
    assert.equal(event.target_id,'first-name');assert.equal(event.total_tokens,100);
    assert.equal(event.attempt,0);assert.ok(event.profile_chars_saved>0);
    assert.doesNotMatch(JSON.stringify(event),/taka|服似合うね|呼んだら/);
  }finally{fanProfileFixture=null;delete secrets.GEMINI_API_KEY;}
 }
});

test('使用量の集計はログインした所有者に限定し、定期実行からは取得できない',async()=>{
  let reads=0;
  globalThis.fetch=async(url,opts={})=>{
    if(String(url).includes('auth/v1/user'))return response({id:'owner'});
    assert.match(String(url),/rpc\/hanako_reply_usage_summary$/);
    assert.deepEqual(JSON.parse(opts.body),{owner_id:'owner'});
    reads++;
    return response({rows:[],start_at:null});
  };
  assert.equal((await invoke({action:'usage'},{'x-cron-secret':'cron'})).status,403);
  const r=await invoke({action:'usage',owner_id:'another'});
  assert.equal(r.status,200);assert.equal(reads,1);
  assert.deepEqual(await r.json(),{rows:[],start_at:null});
});

test('購入履歴は所有者だけ保存し、手動備考を保ち、削除した自己申告を再表示しない',async()=>{
 const report={id:'comment:test',article_url:'https://note.com/hanako47258/n/n45ba7166f498',article_title:'テスト記事',status:'self_reported',source:'comment',reported_at:'2026-12-01T00:00:00Z',evidence_comment_id:'purchase-comment',evidence_text:'記事を買ったよ'};
 fanProfileFixture={username:'guest',auto_profile:{note_purchases:[report]},manual_notes:'手書きの備考',note_purchases:[],note_purchase_ignored_ids:[]};
 globalThis.fetch=async url=>{if(String(url).includes('auth/v1/user'))return response({id:'owner'});if(String(url).includes('hanako_reply_comments'))return response([]);throw Error('Unexpected '+url);};
 try{
  assert.equal((await invoke({action:'fan_purchases',username:'guest',purchases:[]},{'x-cron-secret':'cron'})).status,403);
  assert.equal((await invoke({action:'fan_purchases',username:'guest',purchases:[{...report,source:'manual',status:'confirmed'}]})).status,200);
  assert.equal(fanProfileFixture.note_purchases[0].status,'confirmed');assert.equal(fanProfileFixture.manual_notes,'手書きの備考');
  assert.equal((await invoke({action:'fan_purchases',username:'guest',purchases:[]})).status,200);assert.ok(fanProfileFixture.note_purchase_ignored_ids.includes('comment:test'));
  const loaded=await (await invoke({action:'fan_profile',username:'guest'})).json();assert.deepEqual(loaded.profile.note_purchases,[]);
  assert.equal((await invoke({action:'fan_purchases',username:'guest',purchases:[{...report,article_url:'https://note.com/other/n/n45ba7166f498'}]})).status,400);
 }finally{fanProfileFixture=null;}
});

test('呼び名の質問への短い回答を保存し、生成時には本人の希望として使う',async()=>{
 let c={post_id:'test-post',parent_id:'hana-question',comment_id:'name-answer',username:'guest',comment_text:'しーちゃんで良いです☺\n仲良くしてくださいね😁',commented_at:new Date().toISOString(),status:'generating'};
 const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:true,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:'openai',openai_ready:true};
 fanProfileFixture={username:'guest',auto_profile:{},note_purchases:[]};
 globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
  if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(c);if(url.includes('hanako_reply_settings'))return response([s]);if(url.includes('rpc/hanako_reply_fans'))return response([{username:'guest',comments:2,active_days:1}]);
  if(url.includes('comment_id=eq.hana-question'))return response([{is_owner:true,comment_text:'なんて呼んだらうれしい？'}]);
  if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([]);}if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
  if(url.includes('api.openai.com')){const input=JSON.parse(b.input);assert.equal(input.nickname_requested_now,true);assert.equal(input.fan_profile.nickname,'しーちゃん');assert.equal(input.fan_engagement.ask_nickname,false);return response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'しーちゃんね、覚えたよ☺️\nこれからよろしくね！'}]}]});}
  throw Error('Unexpected request '+url);
 };
 try{const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(fanProfileFixture.auto_profile.nickname.value,'しーちゃん');assert.equal(c.status,'draft');}finally{fanProfileFixture=null;}
});

test('両AIへ学習した長さ・口調・質問・案内の希望を渡し、プロフィールに自動保存する',async()=>{
 for(const provider of ['openai','gemini']){
  let c={post_id:'test-post',comment_id:'learn-current',username:'guest',comment_text:'今日の服かわいいね',commented_at:new Date().toISOString(),status:'generating'};
  const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:true,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:provider,openai_ready:true};
  fanProfileFixture={username:'guest',auto_profile:{},manual_notes:'手書き固定',note_purchases:[]};fanHistoryFixture=[{comment_id:'learn-source',username:'guest',comment_text:'音楽の話は好き。返信は短めにして。敬語で返信して。質問ばかりは嫌。noteの宣伝やめて',commented_at:'2026-12-01T00:00:00Z',is_owner:false}];secrets.GEMINI_API_KEY='learning-test';let generated=0;
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(c);if(url.includes('hanako_reply_settings'))return response([s]);if(url.includes('rpc/hanako_reply_fans'))return response([{username:'guest',comments:20,active_days:4}]);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([]);}if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.includes('generativelanguage.googleapis.com')||url.includes('api.openai.com')){generated++;const input=JSON.parse(provider==='gemini'?b.contents[0].parts[0].text:b.input);assert.equal(input.fan_profile.conversation_preferences.preferred_length,'short');assert.equal(input.fan_profile.conversation_preferences.avoid_questions,true);assert.equal(input.reply_tone_context.register,'polite');assert.equal(input.note_allowed,false);assert.equal(input.note_opportunity.suggest,false);assert.equal(input.fan_engagement.recall_allowed,false);const text='今日の服を見てくれてありがとうございます☺️';return provider==='gemini'?response({candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]}):response({status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]});}
   throw Error('Unexpected request '+url);
  };
  try{const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(generated,1);assert.match(fanProfileFixture.auto_profile.enjoys.value,/音楽/);assert.match(fanProfileFixture.auto_profile.avoids.value,/note/);assert.equal(fanProfileFixture.manual_notes,'手書き固定');assert.equal(c.status,'draft');}finally{fanProfileFixture=null;fanHistoryFixture=null;delete secrets.GEMINI_API_KEY;}
 }
});

test('引用や告知についての質問は対面の約束にせず、告知時刻や別の質問は勝手に補わない',async()=>{
 const post='重大発表！クリスマスまで夜9時をください。',question='21時からデート❤️するの？期待してるよ！';
 const denial='今夜はデートじゃないよ。21時の発表を楽しみにしててね。';
 for(const provider of ['openai','gemini'])for(const [source,comment,bad,expected] of [
  ['描いた太陽がみかんみたい🍊','自分で「待ち合わせ……」を入れたのに楽しい😆 太陽もみかんもど〜んと来い','「待ち合わせ」って入れたんだね！',/楽し/],
  [post,question,denial,/企画|予告/],
  [post,question,'21時の発表を楽しみにしててね！',/企画|予告/],
  [post,question.replace('21時','20時'),denial,null],
  [post,question+' 服の色は何色？',denial,null],
  ['ただいま！',question,denial,null],
  [post,'「待ち合わせ」を書いたら楽しいけど、どこに行けばいい？',denial,null]
 ]){
  let c={post_id:'test-post',comment_id:'topic-check',username:'guest',post_text:source,comment_text:comment,status:'generating',generation_attempts:3};
  const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:false,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:provider,openai_ready:true};
  const inputs=[];secrets.GEMINI_API_KEY='topic-test';
  globalThis.fetch=async(url,opts={})=>{
   url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});
   if(url.includes('rpc/hanako_reply_lock'))return response(true);
   if(url.includes('rpc/hanako_reply_claim'))return response(c);
   if(url.includes('hanako_reply_settings'))return response([s]);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response(url.includes('comment_id=eq.topic-check')?[c]:[]);}
   if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
   if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.includes('generativelanguage.googleapis.com')||url.includes('api.openai.com')){
    inputs.push(JSON.parse(provider==='gemini'?b.contents[0].parts[0].text:b.input));
    return provider==='gemini'?response({candidates:[{finishReason:'STOP',content:{parts:[{text:bad}]}}]}):response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:bad}]}]});
   }
   throw Error('Unexpected request '+url);
  };
  try{
   const r=await invoke({action:'run'});
   assert.equal(inputs.length,3,comment);
   assert.ok(inputs.every(input=>input.reply_time_jst?.time));
   if(/デート|待ち合わせ/u.test(bad))assert.match(inputs[2].reply_retry_feedback,/対面・連絡に関する禁止表現.*引用/);
   if(!expected){assert.equal(r.status,400);assert.equal(c.status,'failed');continue;}
   assert.equal(r.status,200);assert.equal(c.status,'draft');assert.match(c.reply_text,expected);
   assert.doesNotMatch(c.reply_text,/待ち合わせ|デート|会[おいうえ]|電話|時|待ってて|楽しみにしてて|https?:/);
  }finally{delete secrets.GEMINI_API_KEY;}
 }
});

test('夢に来たという報告で対面表現が続いても、禁止を緩めず安全な返答へ戻す',async()=>{
 for(const provider of ['openai','gemini']){
  let c={post_id:'test-post',comment_id:'dream-report',username:'guest',comment_text:'おはようございます😊\nまた、夢に愛にきてくれました、うれしいな！',commented_at:new Date().toISOString(),status:'generating'};
  const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:false,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:provider,openai_ready:true};let calls=0;secrets.GEMINI_API_KEY='dream-test';
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(c);if(url.includes('hanako_reply_settings'))return response([s]);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([]);}if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.includes('generativelanguage.googleapis.com')||url.includes('api.openai.com')){calls++;const text='夢に会いに来てくれたんだね、うれしいな♡';return provider==='gemini'?response({candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]}):response({status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]});}throw Error('Unexpected request '+url);
  };
  try{const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(c.status,'draft');assert.equal(calls,3);assert.match(c.reply_text,/夢/);assert.doesNotMatch(c.reply_text,/会い|会え|電話|DM|note/);}finally{delete secrets.GEMINI_API_KEY;}
 }
});

test('丁寧な通話依頼でも禁止された手段を引用し続けず、コメント内のやり取りを案内する',async()=>{
 for(const provider of ['openai','gemini'])for(const request of ['今度短いビデオ通話をしてみませんか？無理なら大丈夫ですよ。','少しだけ通話しませんか？','電話できますか？']){
  let c={post_id:'test-post',comment_id:'call-invitation',username:'guest',comment_text:request,commented_at:new Date().toISOString(),status:'generating'};
  const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:false,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:provider,openai_ready:true};let calls=0;secrets.GEMINI_API_KEY='call-test';
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(c);if(url.includes('hanako_reply_settings'))return response([s]);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([]);}if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.includes('generativelanguage.googleapis.com')||url.includes('api.openai.com')){calls++;const text='ビデオ通話の誘いは気持ちだけ受け取っておくね、ありがとう。';return provider==='gemini'?response({candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]}):response({status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]});}throw Error('Unexpected request '+url);
  };
  try{const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(calls,3);assert.equal(c.status,'draft');assert.match(c.reply_text,/コメント/);assert.doesNotMatch(c.reply_text,/通話|電話|会お|会え|DM/);}finally{delete secrets.GEMINI_API_KEY;}
 }
});

test('予定の質問でデート表現を繰り返しても、共通予定への回答を残し対面は約束しない',async()=>{
 for(const provider of ['openai','gemini']){
  let c={post_id:'test-post',comment_id:'daily-date-echo',username:'guest',comment_text:'はな、おはよう💕\n今日はこれからどこ行く？\n毎日のデートが楽しくて幸せだよ～💕',commented_at:new Date().toISOString(),status:'generating'};
  const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:false,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:provider,openai_ready:true};
  secrets.GEMINI_API_KEY='daily-plan-test';let generated=0;
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(c);if(url.includes('hanako_reply_settings'))return response([s]);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([]);}if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.includes('generativelanguage.googleapis.com')||url.includes('api.openai.com')){generated++;const text='今日はお買い物を楽しむ日だよ☺️\n毎日デートしてるみたいって言ってくれるの、嬉しいな♡';return provider==='gemini'?response({candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]}):response({status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]});}throw Error('Unexpected request '+url);
  };
  try{const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(generated,3);assert.equal(c.status,'draft');assert.match(c.reply_text,/お買い物/);assert.doesNotMatch(c.reply_text,/デート|会お|会え|電話|DM/);}finally{delete secrets.GEMINI_API_KEY;}
 }
});

test('AI提供元の一時障害は生成回数を消費せず段階的に待機し、別のAIや公開へ進まない',async()=>{
 for(const provider of ['gemini','openai']){
  let s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],tones:['cute'],max_chars:180,custom_prompt:'',use_history:false,ai_provider:provider,openai_ready:true};
  let c={comment_id:'service-test',post_id:'test-post',username:'guest',comment_text:'今日の服かわいいね',status:'generating',generation_attempts:3};
  let phase='503',calls=0,wrongProvider=0,writes=0;secrets.GEMINI_API_KEY='test-service-key';
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...b};return response([s]);}
   if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(c);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([]);}
   if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.includes('generativelanguage.googleapis.com')||url.includes('api.openai.com')){
    calls++;if(url.includes('generativelanguage.googleapis.com')!==(provider==='gemini'))wrongProvider++;
    if(phase==='network')throw Error('private network detail');
    if(phase!=='ok')return new Response(JSON.stringify({error:{message:'unavailable'}}),{status:Number(phase)});
    return provider==='gemini'?response({candidates:[{finishReason:'STOP',content:{parts:[{text:'コーデを気に入ってもらえて嬉しいな☺️'}]}}]}):response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'コーデを気に入ってもらえて嬉しいな☺️'}]}]});
   }
   if(opts.method==='POST'&&url.includes('graph.threads.net'))writes++;
   throw Error('Unexpected '+url);
  };
  try{
   for(const [problem,minutes] of [['503',5],['502',10],['network',20],['503',60]]){
    phase=problem;s.ai_retry_at=null;c={...c,status:'generating',generation_attempts:3};if(minutes===60)c.reply_runtime.ai_service_retries=20;
    const r=await invoke({action:'run'});assert.equal(r.status,200);const b=await r.json();assert.equal(b.status,'ai_service_wait');assert.equal(c.status,'pending');assert.equal(c.generation_attempts,2);
    assert.ok(Date.parse(b.retry_at)>Date.now()+(minutes*60-3)*1000);assert.ok(Date.parse(b.retry_at)<=Date.now()+minutes*60000);assert.doesNotMatch(c.error,/private|上限です|設定を確認/);
   }
   phase='ok';s.ai_retry_at=null;c={...c,status:'generating',generation_attempts:3};
   const recovered=await invoke({action:'run'});assert.equal(recovered.status,200);assert.equal(c.status,'draft');assert.equal(c.reply_runtime.ai_service_retries,0);assert.equal(s.ai_retry_at,null);
   assert.equal(writes,0);assert.equal(wrongProvider,0);assert.equal(calls,5);
  }finally{delete secrets.GEMINI_API_KEY;}
 }
});

test('保留監査は本人返信と未公開コンテナを確認し、結果不明の投稿を再送しない',async()=>{
 let writes=0;
 const rows=[{comment_id:'held-safe',post_id:'test-post',status:'uncertain',container_id:'held-container'},{comment_id:'held-unknown',post_id:'test-post',status:'uncertain'}];
 globalThis.fetch=async(url,opts={})=>{url=String(url);
  if(url.includes('auth/v1/user'))return response({id:'owner'});
  if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
  if(url.includes('hanako_reply_comments'))return response(rows);
  if(url.includes('/held-container?'))return response({status:'FINISHED'});
  if(opts.method==='POST')writes++;
  throw Error('Unexpected '+url);
 };
 const r=await invoke({action:'check',audit_held:true});assert.equal(r.status,200);const b=await r.json();assert.equal(b.results[0].status,'unpublished');assert.equal(b.results[1].status,'unresolved');assert.equal(writes,0);
});

test('古い自動投稿の公開前中断だけを再開し、手動・処理中・コンテナ付きには触れない',async()=>{
 for(const scenario of ['stale','recent','manual','container']){
  let c={comment_id:'stalled-publish',status:'publishing',reply_automatic:scenario!=='manual',generation_attempts:1,container_id:scenario==='container'?'existing-container':null,reply_runtime:{started_at:new Date(Date.now()-(scenario==='recent'?60000:600000)).toISOString()}};
  const s={enabled:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6]};let writes=0;
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('hanako_reply_settings'))return response([s]);if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(null);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH'){c={...c,...b};return response([c]);}return response(url.includes('status=in.(generating,draft,publishing)')?[c]:[]);}
   if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(opts.method==='POST'&&url.includes('graph.threads.net'))writes++;throw Error('Unexpected '+url);
  };
  const r=await invoke({action:'run'});assert.equal(r.status,200);assert.equal(c.status,scenario==='stale'?'pending':'publishing');assert.equal(writes,0);
 }
});

test('一時的なDB読み取りエラーだけを再試行し、書き込みは再送しない',async()=>{
 let reads=0,writes=0;let c={comment_id:'retry-db',status:'failed'};
 globalThis.fetch=async(url,opts={})=>{url=String(url);
  if(url.includes('auth/v1/user'))return response({id:'owner'});
  if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')return response([{}]);reads++;return reads===1?new Response('',{status:500}):response([{}]);}
  if(url.includes('rpc/hanako_reply_lock'))return response(true);
  if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH'){writes++;return new Response('',{status:500});}return response([c]);}
  throw Error('Unexpected '+url);
 };
 const r=await invoke({action:'retry',commentId:c.comment_id});assert.equal(r.status,400);assert.equal(reads,2);assert.equal(writes,1);
});

test('お疲れ様・ちゃんと・キティちゃんを宛名と誤判定せず、最終候補にも普段の口調を指定する',async()=>{
 for(const text of ['お疲れ様！ちゃんと帰れたんだね☺️','キティちゃんだったんだね、かわいい🤭','忘年会おつかれさま☺️ゆっくり休んでね','サンタさんが来たら嬉しいな☺️','サンタクロースさんにお願いしちゃおうかな🤭','今日はちょっとお姉さんな雰囲気かな🤭','お姉ちゃんっぽく見えたんだね、なんだか照れる☺️']){
  let generations=0,c={post_id:'test-post',comment_id:'format-safe',username:'guest',comment_text:'キティちゃんだったよ。帰って来た！',status:'generating'};
  const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:false,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:'openai',openai_ready:true};
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(c);if(url.includes('hanako_reply_settings'))return response([s]);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([]);}if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.includes('api.openai.com')){generations++;if(generations===3)assert.match(b.instructions,/敬語にせず/);return response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:generations<3?'ありがとうございます':text}]}]});}
   throw Error('Unexpected '+url);
  };
  const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(c.status,'draft');assert.equal(generations,3);
 }
});

test('元コメントの作品名・人数・衣装とnoteへの感謝を呼びかけや再案内と誤判定しない',async()=>{
 for(const provider of ['openai','gemini'])for(const [comment,text,post] of [
  ['フォロワーさんや馴染みさんは増えてる？','フォロワーさんが増えても、初めての人に届くかは別だもんね。馴染みさんが増えたのも嬉しいな☺️','ハナのスタンプだよ'],
  ['かなちゃんのハナちゃんが好きだよ❤','ありがとう♡\nかなちゃんのハナって言ってくれるの、うれしいな☺️','ハナのお気に入りのGIFはどれ？'],
  ['サザエさんカレンダーだよ。','サザエさんカレンダーなんだ！毎日見るたびほっこりしそう☺️'],
  ['noteの無料部分だけど読んで♡つけてるよ。内容も心配。','noteの無料部分も読んでくれてありがとう☺️\n気にかけてくれるの嬉しいな。'],
  ['日本の神様や仏教について聞いてみたいな','神様についてのお話、興味あるよ☺️']
 ]){
  let c={post_id:'test-post',comment_id:'topic-reference',username:'guest',comment_text:comment,post_text:post,status:'generating'},calls=0;
  const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:false,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:provider,openai_ready:true};
  secrets.GEMINI_API_KEY='topic-reference-test';noteAllowed=false;
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(c);if(url.includes('hanako_reply_settings'))return response([s]);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([]);}if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.includes('generativelanguage.googleapis.com')||url.includes('api.openai.com')){calls++;return provider==='gemini'?response({candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]}):response({status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]});}throw Error('Unexpected request '+url);
  };
  try{const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(calls,1);assert.equal(c.status,'draft');assert.equal(c.reply_text.replace(/\s+/gu,''),text.replace(/\s+/gu,''));}finally{noteAllowed=true;delete secrets.GEMINI_API_KEY;}
 }
});

test('未公開動画の準備が5分を超えたときだけ文章で継続し、手動返信済みと公開結果不明は再送しない',async()=>{
 for(const scenario of ['timeout','manual','unknown']){
  let posts=0;let c={comment_id:'slow-video',post_id:'test-post',username:'guest',comment_text:'💕',reply_text:'ありがとう💕',status:'uncertain',reply_retry_once:true,container_id:'slow-container',error:scenario==='unknown'?'投稿結果が不明です。Threads側を確認してください。自動再送はしません':'GIF動画の準備を5分待ちました。公開せず停止しました。状態を確認してください',reply_gif:{provider:'GIPHY',gif_id:'Alpha123',scene:'affection',delivery:'video',preparing_started_at:new Date(Date.now()-360000).toISOString()}};
  const s={enabled:true,mode:'auto',use_history:false,start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],gif_reply:{enabled:true,rate:100,emoji_enabled:true,video_mode:true,items:[{gif_id:'Alpha123',scene:'affection',label:'a',enabled:true}]},threads_publish_state:{status:'available',checked_at:new Date().toISOString()}};
  directReplies=()=>({data:scenario==='manual'?[{id:'manual-reply',is_reply_owned_by_me:true}]:[]});
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('hanako_reply_settings'))return response([s]);if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(null);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH'){c={...c,...b};return response([c]);}return response(url.includes('status=in.(publishing,uncertain)')?[c]:[]);}
   if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.includes('/slow-container?'))return response({status:'IN_PROGRESS'});
   if(url.endsWith('/me/threads')){assert.equal(opts.body.get('media_type'),'TEXT');posts++;return response({id:'text-container'});}
   if(url.includes('/text-container?'))return response({status:'FINISHED'});if(url.endsWith('/me/threads_publish'))return response({id:'text-reply'});
   throw Error('Unexpected '+url);
  };
  try{const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(posts,scenario==='timeout'?1:0);assert.equal(c.status,scenario==='timeout'?'published':scenario==='manual'?'skipped':'uncertain');}finally{directReplies=null;}
 }
});

test('固定ポストは本人の元投稿だけを登録し、有効化時刻とIDを保存する',async()=>{
 let s={enabled:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],delay_minutes:5,delay_mode:'instant',tones:['cute'],adapt_tone:true,custom_prompt:'',max_chars:180,use_history:true};
 let shareTarget='https://www.threads.com/@hana/post/ABC?xmt=test';
 globalThis.fetch=async(url,opts={})=>{
  url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
  if(url.includes('threads.com/share/')){
    assert.equal(opts.redirect,'manual');
    assert.equal(opts.headers,undefined);
    return new Response(null,{status:302,headers:{location:shareTarget}});
  }
  if(url.includes('auth/v1/user'))return response({id:'owner'});
  if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...b};return response([s]);}
  if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
  if(url.includes('/me/threads?'))return response({data:[{id:'pin-id',text:'固定ポスト',is_reply:false,permalink:'https://www.threads.net/@hana/post/ABC/'}]});
  throw Error('Unexpected request '+url);
 };
 let result=await invoke({action:'save',settings:{...s,pinned_post_enabled:true,pinned_post_url:'https://www.threads.com/share/F8nL_h0G5'}});
 assert.equal(result.status,200);
 assert.equal(s.pinned_post_id,'pin-id');assert.equal(s.pinned_post_text,'固定ポスト');assert.ok(Date.parse(s.pinned_started_at));
 assert.equal(s.pinned_post_url,'https://www.threads.com/@hana/post/ABC');
 assert.equal(s.delay_mode,'instant');
 const started=s.pinned_started_at;
 result=await invoke({action:'save',settings:{...s,pinned_post_url:'https://www.threads.net/@hana/post/ABC/?x=1'}});
 assert.equal(result.status,200);assert.equal(s.pinned_started_at,started);
 shareTarget='https://example.com/@hana/post/ABC';
 result=await invoke({action:'save',settings:{...s,pinned_post_url:'https://www.threads.com/share/F8nL_h0G5'}});
 assert.equal(result.status,400);assert.equal(s.pinned_post_id,'pin-id');
 result=await invoke({action:'save',settings:{...s,pinned_post_url:'https://www.threads.com/@other/post/XYZ'}});
 assert.equal(result.status,400);assert.equal(s.pinned_post_id,'pin-id');
 result=await invoke({action:'save',settings:{...s,pinned_post_url:'https://example.com/@hana/post/ABC'}});
 assert.equal(result.status,400);
});

test('古い固定ポストも巡回し、有効化以前のコメントと本人返信を除外する',async()=>{
 const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],started_at:'2026-10-01T00:00:00Z',pinned_post_enabled:true,pinned_post_id:'pin-id',pinned_post_text:'固定ポスト',pinned_started_at:'2026-11-29T00:00:00Z'};
 const scanned=[],inserted=[];
 globalThis.fetch=async(url,opts={})=>{
  url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
  if(url.includes('auth/v1/user'))return response({id:'owner'});
  if(url.includes('rpc/hanako_reply_lock'))return response(true);
  if(url.includes('rpc/hanako_reply_claim'))return response(null);
  if(url.includes('hanako_reply_settings'))return response([s]);
  if(url.includes('hanako_reply_comments')){
   if(opts.method==='POST')inserted.push(...b);
   return response([]);
  }
  if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
  if(url.includes('/me/threads?'))return response({data:[{id:'new-post'}]});
  if(url.includes('/conversation?')){
   scanned.push(new URL(url).pathname);
   return response({data:url.includes('/pin-id/')?[
    {id:'new-comment',username:'guest',timestamp:'2026-11-29T01:00:00Z',text:'かわいい'},
    {id:'old-comment',username:'guest',timestamp:'2026-11-28T01:00:00Z',text:'昔のコメント'}
   ]:[]});
  }
  throw Error('Unexpected request '+url);
 };
 assert.equal((await invoke({action:'run'})).status,200);
 assert.ok(scanned.some(path=>path.includes('/pin-id/')));
 assert.ok(inserted.some(c=>c.comment_id==='new-comment'));
 assert.ok(!inserted.some(c=>c.comment_id==='old-comment'));
});
test('Instagram設定と認証登録は所有者だけに許可しCronは設定変更できない',async()=>{globalThis.fetch=async()=>response({id:'other'});for(const action of ['ig_save','ig_load','ig_connect'])assert.equal((await invoke({action})).status,400);for(const action of ['ig_save','ig_load','ig_connect'])assert.equal((await invoke({action},{'x-cron-secret':'cron'})).status,403);});
test('活動を聞かれたときだけ共通予定をAIへ渡し、固定文への投稿直前の上書きをしない',async()=>{
 const answers=[];let generated=0;
 for(const username of ['guest1','guest2']){
  let c={comment_id:'activity-'+username,post_id:'test-post',username,comment_text:'今日は何してる？',status:'pending'};
  const s={enabled:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:false,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:'openai',openai_ready:true};
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('hanako_reply_settings'))return response([s]);if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response({...c,status:'generating'});if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([]);}if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.includes('api.openai.com')){generated++;const input=JSON.parse(b.input);assert.equal(input.daily_activity.activity_code,'shopping');assert.equal(input.activity_context.requested,true);const text=username==='guest1'?'今日は買い物の予定だよ☺️':'今日はお買い物の日だよ';return response({status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]});}
   if(url.endsWith('/me/threads')){answers.push(opts.body.get('text'));return response({id:'activity-container'});}if(url.includes('/activity-container?'))return response({status:'FINISHED'});if(url.endsWith('/me/threads_publish'))return response({id:'activity-published'});throw Error('Unexpected request '+url);
  };
  const result=await invoke({action:'run'});assert.equal(result.status,200,JSON.stringify(await result.json()));assert.equal(c.status,'published');
 }
 assert.equal(generated,2);assert.deepEqual(answers,['今日は買い物の予定だよ☺️','今日はお買い物の日だよ']);
});
test('特別な合図にはAIを使わず指定した返信だけを投稿する',async()=>{
 let c={comment_id:'code-current',post_id:'test-post',username:'guest',comment_text:'バナナと漬物を買うよ。お釣りはいらない',status:'pending'};let posted=0;
 const s={enabled:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],ai_provider:'openai',openai_ready:true};
 globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('hanako_reply_settings'))return response([s]);if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response({...c,status:'generating'});if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([]);}if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});if(url.endsWith('/me/threads')){assert.match(opts.body.get('text'),/暗号[\s\S]*あとで連絡するね/);return response({id:'code-container'});}if(url.includes('/code-container?'))return response({status:'FINISHED'});if(url.endsWith('/me/threads_publish')){posted++;return response({id:'code-published'});}throw Error('Unexpected request '+url);};
 const codeResult=await invoke({action:'run'});assert.equal(codeResult.status,200,JSON.stringify(await codeResult.json()));assert.equal(posted,1);assert.equal(c.status,'published');
});
test('Note上限後は案内候補を破棄して別の会話を生成し、手動の再案内も投稿しない',async()=>{
 let c={comment_id:'note-limit',post_id:'test-post',username:'guest',comment_text:'写真見たい',status:'pending'};let generations=0,writes=0;
 const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:false,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:'openai',openai_ready:true};
 globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('hanako_reply_settings'))return response([s]);if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response({...c,status:'generating'});if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([]);}if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});if(url.includes('api.openai.com')){assert.equal(JSON.parse(b.input).note_allowed,false);generations++;return response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:generations===1?'noteの記事を買ってね https://note.com/hanako47258/n/nc75ceddc6945':'最近はどんな音楽を聴いてる？'}]}]});}if(opts.method==='POST'&&url.includes('graph.threads.net'))writes++;throw Error('Unexpected request '+url);};
 noteAllowed=false;try{assert.equal((await invoke({action:'run'})).status,200);assert.equal(generations,2);assert.doesNotMatch(c.reply_text,/note/i);assert.equal(writes,0);}finally{noteAllowed=true;}
});
test('分析は所有者だけに返し、入力された別のowner_idやCronでは開示しない',async()=>{globalThis.fetch=async()=>response({id:'owner'});const result=await invoke({action:'analytics',owner_id:'other'});assert.equal(result.status,200);assert.ok((await result.json()).analytics);assert.equal((await invoke({action:'analytics'},{'x-cron-secret':'cron'})).status,403);globalThis.fetch=async()=>response({id:'other'});assert.equal((await invoke({action:'analytics'})).status,400);});
test('設定した1〜4件の元ポストだけを取得し返信ポストを数えない',async()=>{
 for(const post_limit of [1,2,3,4]){
  const scanned=[];let s={enabled:true,mode:'draft',post_limit,started_at:'2026-01-01T00:00:00Z',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6]};
  globalThis.fetch=async(url,opts={})=>{url=String(url);if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(null);if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...JSON.parse(opts.body)};return response([s]);}if(url.includes('hanako_reply_comments'))return response([]);if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'reply',is_reply:true},...Array.from({length:5},(_,i)=>({id:'p'+(i+1)}))]});if(url.includes('/conversation?')){scanned.push(new URL(url).pathname.split('/').at(-2));return response({data:[]});}throw Error('Unexpected request '+url);};
  assert.equal((await invoke({action:'run'})).status,200);assert.deepEqual([...new Set(scanned)],Array.from({length:post_limit},(_,i)=>'p'+(i+1)));
 }
});

test('選択したGemini接続のみを使用し、キーを画面に返さない',async()=>{
  secrets.REPLY_AI_PROVIDER='gemini';secrets.GEMINI_API_KEY='primary-private';secrets.GEMINI_API_KEY_SECONDARY='secondary-private';
  const s={ai_connection:'secondary',use_history:false,tones:['cute'],custom_prompt:'',max_chars:180};
  let requests=0;
  globalThis.fetch=async(url,opts={})=>{
    url=String(url);
    if(url.includes('auth/v1/user'))return response({id:'owner'});
    if(url.includes('hanako_reply_settings'))return response([s]);
    if(url.includes('hanako_reply_comments')||url.includes('rpc/hanako_reply_fans'))return response([]);
    if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
    if(url.includes('/me/threads?'))return response({data:[{id:'test-post',text:'今日の服'}]});
    if(url.includes('generativelanguage.googleapis.com')){requests++;assert.equal(opts.headers['x-goog-api-key'],'secondary-private');return response({candidates:[{finishReason:'STOP',content:{parts:[{text:'ありがとう、嬉しいな✨'}]}}]});}
    throw new Error('Unexpected request');
  };
  try {
    assert.equal((await (await invoke({action:'check'},{'x-cron-secret':'cron'})).json()).ready,true);
    const loaded=await (await invoke({action:'load'})).json();
    assert.equal(requests,1);assert.equal(loaded.settings.ai_connection,'secondary');
    assert.deepEqual(loaded.connections,[{id:'default',configured:true},{id:'secondary',configured:true},{id:'third',configured:false}]);
    assert.doesNotMatch(JSON.stringify(loaded),/primary-private|secondary-private/);
  } finally {secrets.REPLY_AI_PROVIDER='openai';delete secrets.GEMINI_API_KEY;delete secrets.GEMINI_API_KEY_SECONDARY;}
});

test('利用上限の待機中はGemini接続を変更しない',async()=>{
  secrets.REPLY_AI_PROVIDER='gemini';secrets.GEMINI_API_KEY_SECONDARY='secondary-private';
  const s={enabled:false,mode:'auto',start_time:'09:00',end_time:'23:00',weekdays:[0,1,2,3,4,5,6],delay_minutes:5,tones:['cute'],adapt_tone:true,custom_prompt:'',max_chars:180,use_history:true,ai_connection:'default',ai_retry_at:new Date(Date.now()+3600000).toISOString()};
  globalThis.fetch=async(url,opts={})=>{
    assert.notEqual(opts.method,'PATCH');
    if(String(url).includes('auth/v1/user'))return response({id:'owner'});
    if(String(url).includes('hanako_reply_settings'))return response([s]);
    throw new Error('Unexpected request');
  };
  try {const result=await invoke({action:'save',settings:{...s,ai_connection:'secondary'}});assert.equal(result.status,400);assert.match((await result.json()).error,/待機中/);}
  finally {secrets.REPLY_AI_PROVIDER='openai';delete secrets.GEMINI_API_KEY_SECONDARY;}
});

test('会う表現の候補を破棄し、一度だけ生成し直す',async()=>{
  secrets.REPLY_AI_PROVIDER='gemini';secrets.GEMINI_API_KEY='test-gemini';
  let generations=0;
  globalThis.fetch=async(url)=>{
    url=String(url);
    if(url.includes('hanako_reply_settings'))return response([{use_history:false,tones:['cute'],custom_prompt:'',max_chars:180}]);
    if(url.includes('hanako_reply_comments'))return response([]);
    if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
    if(url.includes('/me/threads?'))return response({data:[{id:'test-post',text:'今日の服'}]});
    if(url.includes('generativelanguage.googleapis.com')){
      generations++;
      return response({candidates:[{finishReason:'STOP',content:{parts:[{text:generations===1?'本当に会えたら何してお話しよっか？':'ここでお話しできるのが嬉しいな🤭'}]}}]});
    }
    throw new Error('Unexpected request');
  };
  try {
    const body=await (await invoke({action:'check'},{'x-cron-secret':'cron'})).json();
    assert.equal(body.openai.ok,true);assert.equal(generations,2);
    assert.equal(body.openai.sample,'ここでお話しできるのが嬉しいな🤭');
  } finally {secrets.REPLY_AI_PROVIDER='openai';delete secrets.GEMINI_API_KEY;}
});

test('Gemini無料枠429では待機し、有料APIにも投稿にも進まない',async()=>{
  secrets.REPLY_AI_PROVIDER='gemini';secrets.GEMINI_API_KEY='test-gemini';
  let s={enabled:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],tones:['cute'],adapt_tone:true,max_chars:180,use_history:false,scan_posts:[]};
  let c={post_id:'test-post',comment_id:'quota-comment',username:'guest',comment_text:'可愛い',status:'pending'};
  let calls=0;
  globalThis.fetch=async(url,opts={})=>{
    url=String(url);const body=opts.body&&typeof opts.body==='string'?JSON.parse(opts.body):{};
    if(url.includes('auth/v1/user'))return response({id:'owner'});
    if(url.includes('rpc/hanako_reply_lock'))return response(true);
    if(url.includes('rpc/hanako_reply_claim')){c.status='generating';return response(c);}
    if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...body};return response([s]);}
    if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...body};return response([c]);}
    if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
    if(url.includes('/me/threads?'))return response({data:[{id:'test-post',text:'今日の服'}]});
    if(url.includes('generativelanguage.googleapis.com')){calls++;return new Response('{"error":{"code":429}}',{status:429});}
    throw new Error('Unexpected request');
  };
  try {
    assert.equal((await (await invoke({action:'run'})).json()).status,'quota_wait');
    assert.equal(c.status,'pending');assert.ok(Date.parse(s.ai_retry_at)>Date.now());
    assert.equal((await (await invoke({action:'run'})).json()).status,'quota_wait');assert.equal(calls,1);
  } finally {secrets.REPLY_AI_PROVIDER='openai';delete secrets.GEMINI_API_KEY;}
});
test('所有者以外は履歴を読めない',async()=>{
  globalThis.fetch=async url=>{assert.match(url,/auth\/v1\/user$/);return response({id:'other'});};
  const result=await invoke({action:'load'});assert.equal(result.status,400);assert.match((await result.json()).error,/所有者/);
});
test('Cron秘密値では設定変更できない',async()=>{
  globalThis.fetch=async()=>{throw new Error('Unexpected network');};
  assert.equal((await invoke({action:'save'},{'x-cron-secret':'cron'})).status,403);
});

test('接続診断は通信例外の認証情報を返さない',async()=>{
  globalThis.fetch=async url=>{
    if(String(url).includes('hanako_reply_settings'))return response([{use_history:false,tones:['cute'],max_chars:180}]);
    throw new Error('Invalid header Bearer private-key-must-not-leak');
  };
  const result=await invoke({action:'check'},{'x-cron-secret':'cron'});
  assert.equal(result.status,200);
  const body=await result.json();assert.equal(body.ready,false);
  assert.doesNotMatch(JSON.stringify(body),/private-key-must-not-leak/);
});
test('投稿の通信結果が不明ならuncertainとなり、再送しない',async()=>{
  let s={enabled:true,openai_ready:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],tones:['cute'],adapt_tone:true,custom_prompt:'',max_chars:180,use_history:true,started_at:'2026-01-01T00:00:00Z',scan_posts:[],scan_after:null};
  let c={post_id:'test-post',comment_id:'comment1',username:'guest',comment_text:'かわいい',post_text:'今日の服',status:'pending'};
  let locked=false, writes=0;
  globalThis.fetch=async(url,opts={})=>{
    url=String(url);const body=opts.body?JSON.parse(typeof opts.body==='string'?opts.body:'{}'):{};
    if(url.startsWith('https://db.test')){
      if(url.endsWith('auth/v1/user'))return response({id:'owner'});
      if(url.includes('rpc/hanako_reply_fans'))return response([]);
      if(url.includes('rpc/hanako_reply_lock')){if(locked)return response(false);locked=true;return response(true);}
      if(url.includes('rpc/hanako_reply_claim')){if(c.status!=='pending')return response(null);c.status='generating';return response(c);}
      if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH'){s={...s,...body};if(body.lease_until===null)locked=false;}return response([s]);}
      if(url.includes('hanako_reply_comments')){
        if(opts.method==='PATCH'){c={...c,...body};return response([c]);}
        if(opts.method==='POST')return response([]);
        if(url.includes('username=eq.'))return response([]);
        return response([c]);
      }
    }
    if(url.includes('graph.threads.net')){
      if(url.endsWith('/me/threads'))return response({id:'unknown-publish-container'});
      if(url.includes('/unknown-publish-container?'))return response({status:'FINISHED'});
      if(url.endsWith('/me/threads_publish')){writes++;assert.equal(c.status,'publishing');throw new Error('connection lost');}
      if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
      if(url.includes('/me/threads?'))return response({data:[{id:'test-post',text:'今日の服'}]});
    }
    if(url==='https://api.openai.com/v1/responses')return response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'そう言われると照れちゃう🤭'}]}]});
    throw new Error('Unexpected request: '+url);
  };
  assert.equal((await invoke({action:'run'})).status,400);
  assert.equal(c.status,'uncertain');assert.equal(writes,1);
  assert.equal((await invoke({action:'run'})).status,200);assert.equal(writes,1);
});

test('公開操作前の失敗だけ再試行へ戻し、入れ子の公開通信失敗は不確定のまま保つ',async()=>{
 for(const scenario of ['creation_network','preparation_error','nested_publish_network']){
  const nested=scenario==='nested_publish_network';
  let s={enabled:true,openai_ready:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],tones:['cute'],max_chars:180,custom_prompt:'',use_history:false,...(nested?{gif_reply:{enabled:true,rate:100,emoji_enabled:true,video_mode:false,items:[{gif_id:'Alpha123',scene:'affection',label:'a',enabled:true}]}}:{})};
  let c={post_id:'test-post',comment_id:'publication-phase',username:'guest',comment_text:nested?'💕':'かわいい',status:'generating',generation_attempts:1};let created=0,published=0;
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('rpc/hanako_reply_gif_usage')||(url.includes('status=eq.published')&&url.includes('select=reply_gif')))return response([]);
   if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(c);if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...b};return response([s]);}
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([c]);}if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.endsWith('/me/threads')){created++;if(scenario==='creation_network')throw Error('connection lost');return response({id:created===1?'first-container':'text-container'});}
   if(url.includes('/first-container?'))return response({status:'ERROR'});
   if(url.includes('/text-container?'))return response({status:'FINISHED'});
   if(url.endsWith('/me/threads_publish')){published++;throw Error('publish response lost');}
   if(url.includes('api.openai.com'))return response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'見てくれてうれしいな☺️'}]}]});throw Error('Unexpected request '+url);
  };
  const result=await invoke({action:'run'});assert.equal(result.status,400);
  if(nested){assert.equal(created,2,JSON.stringify(c));assert.equal(published,1);assert.equal(c.status,'uncertain');assert.equal(c.container_id,'text-container');assert.equal(c.reply_runtime.publication_attempted,true);assert.equal(c.next_attempt_at,null);}
  else{assert.equal(published,0);assert.equal(c.status,'failed');assert.equal(c.container_id,null);assert.equal(c.reply_runtime.publication_attempted,false);assert.ok(Date.parse(c.next_attempt_at)>Date.now());}
 }
});

test('準備の再開経路でも3回で止め、公開済みか不明なマーカーを未確認で消さない',async()=>{
 let c={post_id:'test-post',comment_id:'resume-prepare',username:'guest',comment_text:'💕',reply_text:'ありがとう💕',reply_automatic:true,status:'draft',generation_attempts:1,next_attempt_at:new Date(Date.now()-1000).toISOString(),reply_runtime:{started_at:new Date().toISOString(),media_expected:true,media_attempts:1}};let creates=0,publishes=0;
 let s={enabled:true,openai_ready:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:false,tones:['cute'],max_chars:180,custom_prompt:''};
 globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
  if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(null);if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...b};return response([s]);}
  if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([c]);}if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
  if(url.endsWith('/me/threads')){creates++;return response({id:'bad-prepare'});}if(url.includes('/bad-prepare?'))throw Error('temporary prepare read failure');
  if(url.includes('/previous-container?'))return response({status:'PUBLISHED'});
  if(url.endsWith('/me/threads_publish')){publishes++;return response({id:'unexpected'});}throw Error('Unexpected request '+url);
 };
 for(let i=1;i<=3;i++){c.next_attempt_at=new Date(Date.now()-1000).toISOString();assert.equal((await invoke({action:'run'})).status,200);assert.equal(c.reply_runtime.preparation_retries,i);assert.equal(c.status,i<3?'draft':'failed');}
 assert.equal(creates,3);assert.equal(publishes,0);assert.equal(c.next_attempt_at,null);
 c={...c,status:'draft',container_id:'previous-container',reply_runtime:{publication_attempted:true}};assert.equal((await invoke({action:'publish',commentId:c.comment_id})).status,200);assert.equal(c.status,'uncertain');assert.equal(c.reply_runtime.publication_attempted,true);assert.equal(creates,3);assert.equal(publishes,0);
});



test('OPSからのキー登録は所有者限定で暗号化RPCへ渡し、自動返信設定を変更しない',async()=>{
  const key='AIza'+'Z'.repeat(35);let changes=[];
  globalThis.fetch=async(url,opts={})=>{
    if(String(url).includes('auth/v1/user'))return response({id:'owner'});
    if(String(url).includes('rpc/hanako_reply_lock'))return response(true);
    if(String(url).includes('hanako_reply_settings')){if(opts.method==='PATCH')changes.push(JSON.parse(opts.body));return response([{enabled:false,ai_connection:'default'}]);}
    throw new Error('Unexpected request');
  };
  try {
    const result=await invoke({action:'key_save',profile:'secondary',key});assert.equal(result.status,200);
    const saved=await result.json();assert.equal(saved.saved,true);assert.equal(saved.connections.find(c=>c.id==='secondary').configured,true);assert.ok(!JSON.stringify(saved).includes(key));assert.equal(vault.secondary,key);assert.deepEqual(changes,[{lease_until:null}]);
    const writes=vaultWrites;
    assert.equal((await invoke({action:'key_save',profile:'secondary',key},{'x-cron-secret':'cron'})).status,403);
    globalThis.fetch=async()=>response({id:'other'});
    assert.equal((await invoke({action:'key_save',profile:'secondary',key})).status,400);assert.equal(vaultWrites,writes);
  } finally {vault={};}
});

test('キー登録は不正キー・待機中・処理中を拒否する',async()=>{
  let current={ai_retry_at:new Date(Date.now()+3600000).toISOString()};const writes=vaultWrites;
  globalThis.fetch=async(url)=>{
    if(String(url).includes('auth/v1/user'))return response({id:'owner'});
    if(String(url).includes('hanako_reply_settings'))return response([current]);
    if(String(url).includes('rpc/hanako_reply_lock'))return response(false);
    throw new Error('Unexpected request');
  };
  assert.equal((await invoke({action:'key_save',profile:'secondary',key:'invalid'})).status,400);
  const key='AIza'+'Z'.repeat(35);
  assert.match((await (await invoke({action:'key_save',profile:'secondary',key})).json()).error,/待機中/);
  current={};assert.match((await (await invoke({action:'key_save',profile:'secondary',key})).json()).error,/処理中/);
  assert.equal(vaultWrites,writes);
});

test('Vaultのキーを生成に使い、画面・診断に返さない',async()=>{
  secrets.REPLY_AI_PROVIDER='gemini';vault.secondary='AIza'+'Q'.repeat(35);
  globalThis.fetch=async(url,opts={})=>{
    url=String(url);
    if(url.includes('auth/v1/user'))return response({id:'owner'});
    if(url.includes('hanako_reply_settings'))return response([{ai_connection:'secondary',use_history:false,tones:['cute'],custom_prompt:'',max_chars:180}]);
    if(url.includes('hanako_reply_comments')||url.includes('rpc/hanako_reply_fans'))return response([]);
    if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
    if(url.includes('/me/threads?'))return response({data:[{id:'test-post',text:'今日の服'}]});
    if(url.includes('generativelanguage.googleapis.com')){assert.equal(opts.headers['x-goog-api-key'],vault.secondary);return response({candidates:[{finishReason:'STOP',content:{parts:[{text:'嬉しいな✨'}]}}]});}
    throw new Error('Unexpected request');
  };
  try {
    const loaded=await (await invoke({action:'load'})).json();assert.equal(loaded.connected,true);assert.ok(!JSON.stringify(loaded).includes(vault.secondary));
    const checked=await (await invoke({action:'check'})).json();assert.equal(checked.ready,true);assert.ok(!JSON.stringify(checked).includes(vault.secondary));
  } finally {vault={};secrets.REPLY_AI_PROVIDER='openai';}
});


test('大量の履歴を巡回中でも最新投稿を先に確認し、続きのページも保持する',async()=>{
  let s={enabled:true,openai_ready:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],started_at:'2026-10-04T00:00:00Z',scan_posts:[{id:'history-post'}],scan_comment_after:'old-cursor'};
  const conversations=[];
  globalThis.fetch=async(url,opts={})=>{
    url=String(url);const body=typeof opts.body==='string'?JSON.parse(opts.body):{};
    if(url.includes('auth/v1/user'))return response({id:'owner'});
    if(url.includes('rpc/hanako_reply_lock'))return response(true);
    if(url.includes('rpc/hanako_reply_claim'))return response(null);
    if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...body};return response([s]);}
    if(url.includes('hanako_reply_comments')&&opts.method!=='POST')return response([]);
    if(url.includes('hanako_reply_comments')){assert.match(opts.headers.Prefer,/ignore-duplicates/);assert.ok(body.every(c=>c.commented_at>='2026-10-04T00:00:00Z'));return response([]);}
    if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
    if(url.includes('/me/threads?'))return response({data:[{id:'new-post',text:'今日の服'}]});
    if(url.includes('/conversation?')){
      const u=new URL(url);conversations.push(u);
      if(u.pathname.includes('new-post')){assert.equal(u.searchParams.get('reverse'),'true');return response({data:[{id:'new-comment',timestamp:'2026-10-04T10:00:00Z',username:'guest'}],paging:{next:'next',cursors:{after:'live-next'}}});}
      return response({data:[]});
    }
    throw new Error('Unexpected request');
  };
  assert.equal((await (await invoke({action:'run'})).json()).status,'idle');
  assert.ok(conversations[0].pathname.includes('new-post'));assert.equal(s.live_scan.comment_after,'live-next');
  assert.equal((await invoke({action:'run'})).status,200);
  assert.ok(conversations.some(u=>u.searchParams.get('after')==='live-next'));
});

test('生成失敗は回数内だけ5分後の再試行を設定し、投稿しない',async()=>{
  let s={enabled:true,openai_ready:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:false,tones:['cute'],max_chars:180,scan_posts:[]};
  let c={post_id:'test-post',comment_id:'retry-test',username:'guest',status:'generating',generation_attempts:1};
  globalThis.fetch=async(url,opts={})=>{
    url=String(url);const body=typeof opts.body==='string'?JSON.parse(opts.body):{};
    if(url.includes('auth/v1/user'))return response({id:'owner'});
    if(url.includes('rpc/hanako_reply_lock'))return response(true);
    if(url.includes('rpc/hanako_reply_claim'))return response(c);
    if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...body};return response([s]);}
    if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...body};return response([c]);}
    if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
    if(url.includes('/me/threads?'))return response({data:[{id:'test-post',text:'今日の服'}]});
    if(url.includes('api.openai.com')){
      if(body.instructions.includes('最終候補を作る')){
        const input=JSON.parse(body.input);
        assert.match(body.instructions,/宛名や@メンションを書かない/);
        assert.equal(input.reply_platform,'threads');
        assert.match(input.reply_retry_feedback,/対面・連絡に関する禁止表現/);
        assert.equal(input.past_conversation,undefined);
        assert.equal(input.note_opportunity,undefined);
      }
      return response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'会えたら嬉しい'}]}]});
    }
    throw new Error('Unexpected request');
  };
  assert.equal((await invoke({action:'run'})).status,400);assert.equal(c.status,'failed');assert.ok(Date.parse(c.next_attempt_at)>Date.now());
  c={...c,status:'generating',generation_attempts:3};
  const last=await invoke({action:'run'});assert.equal(last.status,400);assert.match((await last.json()).error,/返信文の確認で停止：対面・連絡に関する禁止表現/);assert.equal(c.next_attempt_at,null);assert.match(c.error,/上限/);
  assert.equal(c.reply_runtime.validation_issue,'対面・連絡に関する禁止表現');
  assert.equal(c.reply_runtime.validation_excerpt,'会えたら嬉しい');
  s.mode='draft';
  c={...c,comment_text:'言葉だけでは物足りません、お会いしたいです😍',status:'generating',generation_attempts:3};
  assert.equal((await invoke({action:'run'})).status,200);
  assert.equal(c.status,'draft');
  assert.match(c.reply_text,/気持ちを伝えてくれてありがとう/);
  assert.doesNotMatch(c.reply_text,/会え|電話|DM|https?:/);
  c={...c,comment_text:'甘えるハナが良い。でも会えないのは致命的だね',status:'generating',reply_text:''};
  assert.equal((await invoke({action:'run'})).status,200);
  assert.equal(c.status,'draft');assert.doesNotMatch(c.reply_text,/会え|電話|DM|https?:/);
});

test('Threadsの準備完了を確認してから一度だけ返信を公開する',async()=>{
  let s={enabled:true,openai_ready:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],tones:['cute'],max_chars:180,use_history:false};
  let c={post_id:'test-post',comment_id:'ready-comment',username:'guest',comment_text:'可愛い',status:'pending',generation_attempts:1};let checked=false,published=0;
  globalThis.fetch=async(url,opts={})=>{
    url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
    if(url.includes('auth/v1/user'))return response({id:'owner'});
    if(url.includes('rpc/hanako_reply_lock'))return response(true);
    if(url.includes('rpc/hanako_reply_claim'))return response({...c,status:'generating'});
    if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...b};return response([s]);}
    if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([c]);}
    if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
    if(url.includes('/me/threads?'))return response({data:[{id:'test-post',text:'今日の服'}]});
    if(url.endsWith('/me/threads'))return response({id:'new-container'});
    if(url.includes('/new-container?')){checked=true;return response({status:'FINISHED'});}
    if(url.endsWith('/me/threads_publish')){assert.equal(checked,true);published++;return response({id:'posted-reply'});}
    if(url.includes('api.openai.com'))return response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'ありがとう、嬉しいな🤭'}]}]});
    throw new Error('Unexpected request '+url);
  };
  assert.equal((await invoke({action:'run'})).status,200);assert.equal(published,1);assert.equal(c.status,'published');assert.equal(c.reply_id,'posted-reply');
  c={...c,status:'pending',container_id:null,reply_id:null};checked=false;published=0;let checks=0;directReplies=()=>({data:++checks===1?[]:[{id:'manual',is_reply_owned_by_me:true}]});
  try {assert.equal((await invoke({action:'run'})).status,200);assert.equal(checks,2);assert.equal(published,0);assert.equal(c.status,'skipped');} finally {directReplies=null;}
  c={...c,status:'pending'};directReplies=()=>({data:[{id:'manual',is_reply_owned_by_me:true}]});
  try {const r=await (await invoke({action:'run'})).json();assert.equal(r.status,'skipped');assert.equal(c.status,'skipped');}finally{directReplies=null;}
});

test('生成には現在の投稿、距離感と公開済み会話だけを渡し、失敗候補を思い出にしない',async()=>{
  const s={enabled:true,openai_ready:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],tones:['cute'],max_chars:180,use_history:true,custom_prompt:'自然に返す\n[HANA_PRIVATE_PROFILE]private-profile-sentinel[/HANA_PRIVATE_PROFILE]'};
  const c={post_id:'test-post',comment_id:'current',username:'guest',comment_text:'この服すき',post_text:'今日のピンクの服',status:'generating'};
  const history=[{post_id:'test-post',comment_id:'old1',status:'published',comment_text:'ピンク好き',reply_text:'私も好き',post_text:'服',commented_at:'2026-10-01T00:00:00Z'},{post_id:'test-post',comment_id:'old2',status:'failed',comment_text:'赤もいいね',reply_text:'未公開の嘘の思い出'}];let input;
  globalThis.fetch=async(url,opts={})=>{
    url=String(url);
    if(url.includes('auth/v1/user'))return response({id:'owner'});
    if(url.includes('rpc/hanako_reply_lock'))return response(true);
    if(url.includes('rpc/hanako_reply_claim'))return response(c);
    if(url.includes('rpc/hanako_reply_fans'))return response([{username:'guest',comments:20,active_days:5,replies:12}]);
    if(url.includes('hanako_reply_settings'))return response([s]);
    if(url.includes('username=eq.'))return response(history);
    if(url.includes('parent_id=in.'))return response([{parent_id:'old2',comment_text:'赤も可愛いよね'}]);
    if(url.includes('hanako_reply_comments'))return response([c]);
    if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
    if(url.includes('/me/threads?'))return response({data:[{id:'test-post',text:'今日の服'}]});
    if(url.includes('api.openai.com')){const b=JSON.parse(opts.body);input=JSON.parse(b.input);assert.match(b.instructions,/中立的な質問には中立的に/);assert.match(b.instructions,/錦木千束と有馬かな/);assert.match(b.instructions,/つけ麺屋のラーメン/);assert.match(b.instructions,/幼稚園に入る前/);assert.doesNotMatch(b.instructions,/private-profile-sentinel/);return response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'ピンク好き、覚えてたよ🤭'}]}]});}
    throw new Error('Unexpected request '+url);
  };
  assert.equal((await invoke({action:'run'})).status,200);
  assert.equal(input.current_post,'今日のピンクの服');assert.equal(input.relationship.name,'甘えたくなる存在');
  assert.doesNotMatch(JSON.stringify(input),/未公開の嘘/);assert.match(JSON.stringify(input),/赤も可愛いよね/);
});

test('NG対象者とワードは生成前・生成後・コンテナ準備後でも投稿を止める',async()=>{
  for(const phase of ['initial-user','initial-word','after-generation','after-container']){
    let s={enabled:true,openai_ready:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],tones:['cute'],max_chars:180,use_history:false,ng_users:phase==='initial-user'?['guest']:[],ng_words:phase==='initial-word'?['禁止']:[]};
    let c={post_id:'test-post',comment_id:'blocked',username:'Guest',comment_text:'禁止の話題',status:'generating'};let generated=0,published=0;
    globalThis.fetch=async(url,opts={})=>{
      url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
      if(url.includes('auth/v1/user'))return response({id:'owner'});
      if(url.includes('rpc/hanako_reply_lock'))return response(true);
      if(url.includes('rpc/hanako_reply_claim'))return response(c);
      if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...b};return response([s]);}
      if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([c]);}
      if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
      if(url.includes('/me/threads?'))return response({data:[{id:'test-post',text:'今日の服'}]});
      if(url.endsWith('/me/threads')){if(phase==='after-container')s.ng_words=['禁止'];return response({id:'new-container'});}
      if(url.includes('/new-container?'))return response({status:'FINISHED'});
      if(url.endsWith('/me/threads_publish')){published++;return response({id:'should-not-publish'});}
      if(url.includes('api.openai.com')){generated++;if(phase==='after-generation')s.ng_users=['guest'];return response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'ありがとう🤭'}]}]});}
      throw new Error('Unexpected '+url);
    };
    assert.equal((await invoke({action:'run'})).status,200);assert.equal(c.status,'skipped');assert.equal(published,0);
    if(phase.startsWith('initial'))assert.equal(generated,0);
  }
});

test('時刻と矛盾したAIの挨拶を再生成し、時刻情報を渡す',async()=>{
  const {replyClock}=await import('../reply-rules.mjs');let generations=0;
  const bad=replyClock().period==='朝'?'こんばんは':'おはよう';
  globalThis.fetch=async(url,opts={})=>{
    url=String(url);
    if(url.includes('hanako_reply_settings'))return response([{use_history:false,tones:['cute'],max_chars:180}]);
    if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
    if(url.includes('/me/threads?'))return response({data:[{id:'test-post',text:'今日の服'}]});
    if(url.includes('hanako_reply_comments'))return response([]);
    if(url.includes('api.openai.com')){const b=JSON.parse(opts.body);assert.equal(JSON.parse(b.input).reply_time_jst.period,replyClock().period);generations++;return response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:generations===1?bad:'ありがとう、嬉しいな'}]}]});}
    throw new Error('Unexpected '+url);
  };
  const result=await (await invoke({action:'check'},{'x-cron-secret':'cron'})).json();
  assert.equal(result.openai.sample,'ありがとう、嬉しいな');assert.equal(generations,2);
  generations=0;
  const original=globalThis.fetch;
  globalThis.fetch=async(url,opts={})=>String(url).includes('api.openai.com')
    ? response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:bad+'♪ 気づいてくれてうれしいな😊'}]}]})
    : original(url,opts);
  const repaired=await (await invoke({action:'check'},{'x-cron-secret':'cron'})).json();
  assert.equal(repaired.openai.sample,'気づいてくれてうれしいな😊');
});


test('直近2件だけを巡回し、生成前と送信直前の対象変更を除外する',async()=>{
  for(const changeAt of [0,1,2]) {
    let s={enabled:true,openai_ready:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],started_at:'2026-01-01T00:00:00Z',use_history:false,tones:['cute'],custom_prompt:'',max_chars:180,live_scan:{posts:[{id:'old'}],comment_after:'old-cursor'}};
    let c={post_id:changeAt===0?'old':'p2',comment_id:'scope-comment',username:'guest',comment_text:'可愛い',status:'pending'};
    let shifted=false,generations=0,published=0;const scanned=[];
    globalThis.fetch=async(url,opts={})=>{
      url=String(url);const body=typeof opts.body==='string'?JSON.parse(opts.body):{};
      if(url.includes('auth/v1/user'))return response({id:'owner'});
      if(url.includes('rpc/hanako_reply_lock'))return response(true);
      if(url.includes('rpc/hanako_reply_claim')){c.status='generating';return response(c);}
      if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...body};return response([s]);}
      if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...body};return response([]);}
      if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
      if(url.includes('/me/threads?'))return response({data:shifted?[{id:'new'},{id:'p1'},{id:'p2'}]:[{id:'reply',is_reply:true},{id:'p1'},{id:'p2'},{id:'old'}]});
      if(url.includes('/conversation?')){scanned.push(new URL(url).pathname);return response({data:[]});}
      if(url.includes('api.openai.com')){generations++;if(changeAt===1)shifted=true;return response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'ありがとう、嬉しいな✨'}]}]});}
      if(url.endsWith('/me/threads'))return response({id:'container'});
      if(url.includes('/container?')){if(changeAt===2)shifted=true;return response({status:'FINISHED'});}
      if(url.endsWith('/me/threads_publish')){published++;return response({id:'published'});}
      throw new Error('Unexpected request '+url);
    };
    assert.equal((await invoke({action:'run'})).status,200);
    assert.equal(c.status,'skipped');assert.match(c.error,/直近2件/);assert.equal(published,0);
    assert.equal(generations,changeAt===0?0:1);
    assert.ok(scanned.every(p=>p.includes('/p1/')||p.includes('/p2/')));
  }
});


test('読み込みは最新100件とは別に順番待ち総件数を返す',async()=>{
 countResult=145;
 let postReads=0,fanReads=0;
 globalThis.fetch=async url=>{url=String(url);if(url.includes('/me/threads?'))postReads++;if(url.includes('rpc/hanako_reply_fans'))fanReads++;if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('hanako_reply_settings'))return response([{ai_connection:'default'}]);if(url.includes('/me/threads?'))return response({data:[{id:'p1'},{id:'p2'}]});if(url.includes('hanako_reply_comments')||url.includes('rpc/hanako_reply_fans'))return response([]);throw new Error('Unexpected request');};
 try {const result=await (await invoke({action:'load'})).json();assert.equal(result.queue_count,145);assert.equal(result.replies.length,0);assert.deepEqual(result.daily_counts,{date:'2026-10-10',automatic:12,legacy:3});assert.equal(postReads,1);assert.equal(fanReads,1);
   const fast=await (await invoke({action:'load',defer_fans:true})).json();
   assert.equal(fast.fans,null);assert.equal(fast.queue_count,145);assert.equal(postReads,2);assert.equal(fanReads,1);
   assert.deepEqual((await (await invoke({action:'load_fans'})).json()).fans,[]);assert.equal(fanReads,2);
 }finally{countResult=0;}
});


test('生成指示はnoteだけの購入案内と軽い甘えを含み、直接URLとDM・通話の案内を許可する',async()=>{
 secrets.REPLY_AI_PROVIDER='gemini';secrets.GEMINI_API_KEY='test-gemini';
 globalThis.fetch=async(url,opts={})=>{
  url=String(url);
  if(url.includes('hanako_reply_settings'))return response([{use_history:false,tones:['cute'],custom_prompt:'',max_chars:250}]);
  if(url.includes('hanako_reply_comments'))return response([]);
  if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
  if(url.includes('/me/threads?'))return response({data:[]});
  if(url.includes('generativelanguage.googleapis.com')){
   const instructions=JSON.parse(opts.body).systemInstruction.parts[0].text;
   assert.match(instructions,/写真やイラスト/);assert.match(instructions,/案内先はnoteだけ/);assert.match(instructions,/買って読んでくれたら嬉しい/);assert.match(instructions,/購入を断られたら/);assert.doesNotMatch(instructions,/Instagramとnoteの両方/);assert.match(instructions,/https:\/\/note\.com\/hanako47258/);assert.match(instructions,/音声通話・ビデオ通話/);assert.match(instructions,/ほのめかさない/);assert.match(instructions,/感想だけ/);assert.match(instructions,/同じ言語/);assert.match(instructions,/買えば会える/);
   return response({candidates:[{finishReason:'STOP',content:{parts:[{text:'noteの記事、買って読んでくれたら嬉しいな♡ https://note.com/hanako47258/n/nc75ceddc6945'}]}}]});
  }
  throw new Error('Unexpected request');
 };
 try{const result=await (await invoke({action:'check'},{'x-cron-secret':'cron'})).json();assert.equal(result.openai.ok,true);assert.match(result.openai.sample,/https:\/\/note\.com\/hanako47258/);}finally{secrets.REPLY_AI_PROVIDER='openai';delete secrets.GEMINI_API_KEY;}
});


test('所有者がOpenAIキーをVaultに登録し、Lunaの接続テスト後だけ手動で切り替える',async()=>{
 let s={enabled:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],delay_minutes:5,tones:['cute'],adapt_tone:true,custom_prompt:'',max_chars:180,use_history:false,ai_provider:'gemini',openai_ready:false};let generations=0;
 globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
  if(url.includes('auth/v1/user'))return response({id:'owner'});
  if(url.includes('rpc/hanako_reply_lock'))return response(true);
  if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...b};return response([s]);}
  if(url.includes('api.openai.com')){generations++;assert.equal(b.model,'gpt-6-luna');assert.equal(b.reasoning.effort,'none');assert.equal(b.max_output_tokens,64);assert.equal(b.store,false);assert.equal(b.input,'接続確認');assert.doesNotMatch(b.instructions,/ハナ|プロフィール|past_conversation/);assert.equal(opts.headers.Authorization,'Bearer '+openaiVault);return response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'ありがとう、嬉しいな♡'}]}]});}
  throw new Error('Unexpected request '+url);
 };
 try {
  const saved=await (await invoke({action:'openai_key_save',key:'sk-'+ 'a'.repeat(40)})).json();assert.equal(saved.saved,true);assert.equal(s.ai_provider,'gemini');assert.equal(s.openai_ready,false);assert.doesNotMatch(JSON.stringify(saved),/a{40}/);
  assert.equal((await invoke({action:'save',settings:{...s,ai_provider:'openai'}})).status,400);
  const check=await (await invoke({action:'openai_check'})).json();assert.equal(check.ok,true);assert.equal(s.openai_ready,true);assert.equal(s.ai_provider,'gemini');
  assert.equal((await invoke({action:'save',settings:{...s,ai_provider:'openai'}})).status,200);assert.equal(s.ai_provider,'openai');assert.equal(generations,1);
 }finally{openaiVault=null;}
});

test('AI生成中にGeminiへ切り替えた場合はOpenAIの候補を自動投稿しない',async()=>{
 let s={enabled:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],tones:['cute'],max_chars:180,use_history:false,ai_provider:'openai',openai_ready:true};let c={post_id:'test-post',comment_id:'provider-race',username:'guest',comment_text:'可愛い',status:'pending'};
 globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
  if(url.includes('auth/v1/user'))return response({id:'owner'});
  if(url.includes('rpc/hanako_reply_lock'))return response(true);
  if(url.includes('rpc/hanako_reply_claim'))return response(c);
  if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...b};return response([{...s}]);}
  if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([c]);}
  if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
  if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
  if(url.includes('api.openai.com')){s.ai_provider='gemini';return response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'ありがとう♡'}]}]});}
  throw new Error('Unexpected external write '+url);
 };
 assert.equal((await invoke({action:'run'})).status,200);assert.equal(c.status,'draft');
});

test('OpenAIの429も待機し、Geminiや高額モデルへ自動切り替えしない',async()=>{
 let s={enabled:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],tones:['cute'],max_chars:180,use_history:false,ai_provider:'openai',openai_ready:true};let c={post_id:'test-post',comment_id:'openai-quota',username:'guest',comment_text:'可愛い',status:'generating',generation_attempts:1};let generations=0;
 globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
  if(url.includes('auth/v1/user'))return response({id:'owner'});
  if(url.includes('rpc/hanako_reply_lock'))return response(true);
  if(url.includes('rpc/hanako_reply_claim'))return response(c);
  if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...b};return response([s]);}
  if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([c]);}
  if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
  if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
  if(url.includes('api.openai.com')){generations++;assert.equal(b.model,'gpt-6-luna');return new Response('{"error":{"code":"insufficient_quota"}}',{status:429});}
  throw new Error('Unexpected fallback '+url);
 };
 const result=await (await invoke({action:'run'})).json();assert.equal(result.status,'quota_wait');assert.equal(c.status,'pending');assert.equal(s.ai_provider,'openai');assert.equal(generations,1);
});

test('OpenAIの登録・テストはCronと所有者以外に許可しない',async()=>{
 for(const action of ['openai_key_save','openai_check','openai_status']){assert.equal((await invoke({action},{'x-cron-secret':'cron'})).status,403);globalThis.fetch=async()=>response({id:'other'});assert.equal((await invoke({action})).status,400);}
});


test('OpenAIの残高切れ・金額上限・曖昧な課金エラーと一時制限を区別して保存する',async()=>{
 for(const [code,status] of [['credit_balance_exhausted','balance_empty'],['project_spend_limit_exceeded','spend_limit'],['insufficient_quota','billing_problem'],['rate_limit_exceeded','rate_limited']]) {
  let s={ai_provider:'openai',openai_ready:true};
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});
   if(url.includes('rpc/hanako_reply_lock'))return response(true);
   if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...b};return response([s]);}
   if(url.includes('api.openai.com'))return new Response(JSON.stringify({error:{code,message:'do-not-show-private-error'}}),{status:429});
   throw new Error('Unexpected request');
  };
  const result=await invoke({action:'openai_check'});assert.equal(result.status,400);assert.equal(s.openai_billing_status,status);assert.ok(Date.parse(s.openai_billing_checked_at));assert.equal(s.openai_ready,false);assert.doesNotMatch(JSON.stringify(await result.json()),/do-not-show-private-error/);
 }
});

test('入金後の匿名接続テストが成功すると残高警告とOpenAIの待機を解除する',async()=>{
 let s={ai_provider:'openai',openai_ready:false,openai_billing_status:'balance_empty',ai_retry_at:new Date(Date.now()+3600000).toISOString(),last_error:'残高不足'};
 globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
  if(url.includes('auth/v1/user'))return response({id:'owner'});
  if(url.includes('rpc/hanako_reply_lock'))return response(true);
  if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...b};return response([s]);}
  if(url.includes('api.openai.com'))return response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'こんにちは'}]}]});
  throw new Error('Unexpected request');
 };
 assert.equal((await invoke({action:'openai_check'})).status,200);assert.equal(s.openai_billing_status,'available');assert.equal(s.openai_ready,true);assert.equal(s.ai_retry_at,null);assert.equal(s.last_error,'');
});


test('絵文字のみは通常時もAI残高不足・上限待機中もAIを一度も呼ばずに投稿する',async()=>{
 for(const wait of ['normal','openai','quota']) for(const commentText of ['🥰❤️','( T_T)＼(^-^ )▓','▓','(i_i)＼(^_^)']) {
  let s={enabled:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:true,tones:['cute'],max_chars:180,ai_provider:wait==='openai'?'openai':'gemini',openai_ready:false,ai_retry_at:wait==='quota'?new Date(Date.now()+3600000).toISOString():null};
  let c={post_id:'test-post',comment_id:'emoji-comment',username:'guest',comment_text:commentText,status:'pending',generation_attempts:1};let published=0;
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});
   if(url.includes('rpc/hanako_reply_lock'))return response(true);
   if(url.includes('rpc/hanako_reply_claim'))return response(c);
   if(url.includes('hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...b};return response([s]);}
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([c]);}
   if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
   if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.endsWith('/me/threads'))return response({id:'container'});
   if(url.includes('/container?'))return response({status:'FINISHED'});
   if(url.endsWith('/me/threads_publish')){published++;return response({id:'published'});}
   throw new Error('Unexpected AI/history call '+url);
  };
  const result=await (await invoke({action:'run'})).json();assert.equal(result.status,'processed');assert.equal(c.status,'published');assert.equal(c.reply_automatic,true);assert.ok(Date.parse(c.reply_published_at));assert.equal(published,1);assert.ok(c.reply_text);assert.doesNotMatch(c.reply_text,/[a-zA-Zあ-ん]/);if(wait==='quota')assert.ok(s.ai_retry_at);
 }
});


test('GeminiとOpenAIは英語コメントへの日本語候補を破棄し英語で一度だけ再生成する',async()=>{
 for(const provider of ['gemini','openai']) {
  const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:false,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:provider,openai_ready:true};let c={post_id:'test-post',comment_id:'language-comment',username:'guest',comment_text:'💗 Yes, of course',post_text:'日本語の投稿です',status:'generating'};let generations=0;secrets.GEMINI_API_KEY='test-key';
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});
   if(url.includes('rpc/hanako_reply_lock'))return response(true);
   if(url.includes('rpc/hanako_reply_claim'))return response(c);
   if(url.includes('hanako_reply_settings'))return response([s]);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([c]);}
   if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
   if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.includes('generativelanguage.googleapis.com')||url.includes('api.openai.com')){
    generations++;const instructions=provider==='gemini'?b.systemInstruction.parts[0].text:b.instructions;assert.match(instructions,/最優先：返信言語/);assert.doesNotMatch(instructions,/自然な日本語を確認してから/);const text=generations===1?'嬉しいな♡':'That makes me smile! 🥰';
    return provider==='gemini'?response({candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]}):response({status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]});
   }
   throw new Error('Unexpected request '+url);
  };
  try{assert.equal((await invoke({action:'run'})).status,200);assert.equal(generations,2);assert.equal(c.reply_text,'That makes me smile! 🥰');}finally{delete secrets.GEMINI_API_KEY;}
 }
});

test('両AIが3回日本語を生成しても独立した英語の初対面挨拶だけは検証済み英語へ戻す',async()=>{
 for(const provider of ['gemini','openai'])for(const comment of ['Nice to meet you 💕▓▓','It’s nice to meet you too 😊','Merry Christmas♡'])for(const modelText of ['トナカイの格好をして待ってるね♡\nここでたくさんお話ししようね。','出会えて嬉しいな♡\nその優しい気持ち、しっかり受け取るね☺️']){
  const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:false,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:provider,openai_ready:true};
  let c={post_id:'test-post',comment_id:'english-greeting-final',username:'guest',comment_text:comment,post_text:'トナカイの衣装のお話だよ',status:'generating'};let generations=0,publicationRequests=0;
  secrets.GEMINI_API_KEY='test-english-greeting';
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(c);if(url.includes('hanako_reply_settings'))return response([s]);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([c]);}if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.endsWith('/me/threads')||url.endsWith('/me/threads_publish')){publicationRequests++;throw Error('Draft greeting must not be posted');}
   if(url.includes('generativelanguage.googleapis.com')||url.includes('api.openai.com')){
    generations++;const instructions=provider==='gemini'?b.systemInstruction.parts[0].text:b.instructions,input=JSON.parse(provider==='gemini'?b.contents[0].parts[0].text:b.input);
    assert.equal(input.current_comment,comment);if(generations===3)assert.match(instructions,/OUTPUT LANGUAGE[^\n]*Write the entire reply in English\./);else assert.doesNotMatch(instructions,/Write the entire reply in English\./);
    const text=modelText;
    return provider==='gemini'?response({candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]}):response({status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]});
   }
   throw Error('Unexpected request '+url);
  };
  try{const result=await invoke({action:'run'});assert.equal(result.status,200,JSON.stringify(await result.json()));assert.equal(generations,comment.startsWith('Merry')?0:3);assert.equal(publicationRequests,0);assert.equal(c.status,'draft');assert.equal(c.reply_text,comment.startsWith('Merry')?'Merry Christmas to you too! 🎄💕':'Nice to meet you too 💕\nI’m glad you said hello!');}finally{delete secrets.GEMINI_API_KEY;}
 }
});

test('英語挨拶の最終補完は質問・別話題・対面希望・他言語・Instagramや既存チェックを迂回しない',async()=>{
 for(const provider of ['gemini','openai'])for(const scenario of [
  {comment:'Nice to meet you! What music do you like?'},
  {comment:'Nice to meet you. I like cosplay.'},
  {comment:'Nice to meet you tomorrow at Shibuya station.'},
  {comment:'Nice to meet you ❓'},
  {comment:'Merci beaucoup, enchantée 💕'},
  {comment:'Nice to meet you 💕▓▓',platform:'instagram'},
  {comment:'Nice to meet you 💕▓▓',max_chars:20,englishTarget:true},
  {comment:'Nice to meet you 💕▓▓',model_reply:"Let’s meet tomorrow!",englishTarget:true}
 ]){
  const s={enabled:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:false,tones:['cute'],max_chars:scenario.max_chars||180,custom_prompt:'',ai_provider:provider,openai_ready:true};
  let c={post_id:'test-post',comment_id:'not-isolated-greeting',username:'guest',comment_text:scenario.comment,post_text:'日本語の投稿です',platform:scenario.platform,status:'generating',generation_attempts:3};let generations=0,publicationRequests=0;
  secrets.GEMINI_API_KEY='test-not-isolated-greeting';
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(c);if(url.includes('hanako_reply_settings'))return response([s]);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([c]);}if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.endsWith('/me/threads')||url.endsWith('/me/threads_publish')){publicationRequests++;throw Error('Rejected reply must not be posted');}
   if(url.includes('generativelanguage.googleapis.com')||url.includes('api.openai.com')){
    generations++;const instructions=provider==='gemini'?b.systemInstruction.parts[0].text:b.instructions;if(generations===3&&scenario.englishTarget)assert.match(instructions,/Write the entire reply in English\./);else assert.doesNotMatch(instructions,/Write the entire reply in English\./);
    const text=scenario.model_reply||'ありがとう♡';
    return provider==='gemini'?response({candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]}):response({status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]});
   }
   throw Error('Unexpected request '+url);
  };
  try{const result=await invoke({action:'run'});assert.equal(result.status,400,scenario.comment);assert.equal(generations,3);assert.equal(publicationRequests,0);assert.equal(c.status,'failed');assert.ok(c.reply_runtime.validation_issue);assert.equal(c.next_attempt_at,null);}finally{delete secrets.GEMINI_API_KEY;}
 }
});

test('両AIの最終候補でもフランス語指定を保ち、日本語だけの候補を公開しない',async()=>{
 for(const provider of ['gemini','openai'])for(const scenario of ['thanks','profile_question','all_japanese']){
  const question=scenario==='profile_question',rejectAll=scenario==='all_japanese';
  const comment=question?'Merci ! Quelle boisson aimes-tu quand il fait froid ?':'merci beaucoup à toi aussi hanako 🌹🥰🌹';
  const french=question?'J’aime le chocolat chaud quand il fait froid ☕️':'Merci à toi, ça me fait sourire 🌹🥰';
  const s={enabled:true,mode:rejectAll?'auto':'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:false,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:provider,openai_ready:true};
  let c={post_id:'test-post',comment_id:'french-final-'+scenario,username:'guest',comment_text:comment,post_text:'寒い日の飲み物のお話だよ',status:'generating',generation_attempts:3};let generations=0,publicationRequests=0;
  secrets.GEMINI_API_KEY='test-french-final';
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});
   if(url.includes('rpc/hanako_reply_lock'))return response(true);
   if(url.includes('rpc/hanako_reply_claim'))return response(c);
   if(url.includes('hanako_reply_settings'))return response([s]);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([c]);}
   if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
   if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.endsWith('/me/threads')||url.endsWith('/me/threads_publish')){publicationRequests++;throw Error('Rejected language must never reach publication');}
   if(url.includes('generativelanguage.googleapis.com')||url.includes('api.openai.com')){
    generations++;const instructions=provider==='gemini'?b.systemInstruction.parts[0].text:b.instructions;
    const input=JSON.parse(provider==='gemini'?b.contents[0].parts[0].text:b.input);
    assert.match(instructions,/OUTPUT LANGUAGE[^\n]*highest priority/);
    assert.match(instructions,/Write the entire reply in French\./);
    assert.equal(input.current_comment,comment);
    if(generations===3){
     assert.doesNotMatch(instructions,/「ありがとうございます」は「ありがとう」|「お疲れ様です」は「おつかれさま」/);
     assert.match(instructions,/Do not add a Japanese translation/);
     if(question)assert.match(input.public_profile,/ココア/);
    }
    const text=generations<3||rejectAll?'ありがとう♡\nココアの温かさに包まれる冬もいいね☺️':french;
    return provider==='gemini'?response({candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]}):response({status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]});
   }
   throw Error('Unexpected request '+url);
  };
  try{
   const result=await invoke({action:'run'});assert.equal(result.status,rejectAll?400:200);assert.equal(generations,3);assert.equal(publicationRequests,0);
   if(rejectAll){assert.equal(c.status,'failed');assert.equal(c.reply_runtime.validation_issue,'言語');assert.equal(c.next_attempt_at,null);assert.match((await result.json()).error,/言語/);}
   else{assert.equal(c.status,'draft');assert.equal(c.reply_text,french);}
  }finally{delete secrets.GEMINI_API_KEY;}
 }
});

test('英語コメントに保存済みの日本語下書きは投稿しない',async()=>{
 globalThis.fetch=async url=>{url=String(url);if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('hanako_reply_settings'))return response([{}]);if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('hanako_reply_comments'))return response([{comment_id:'old-draft',post_id:'test-post',comment_text:'Hello',reply_text:'ありがとう♡',status:'draft'}]);if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});throw new Error('Unexpected publish '+url);};
 const result=await invoke({action:'publish',commentId:'old-draft'});assert.equal(result.status,400);assert.match((await result.json()).error,/言語/);
});


test('OPSから手動で下書きを投稿した場合は自動返信件数の対象にしない',async()=>{
 let c={comment_id:'manual-count',post_id:'test-post',comment_text:'かわいい',reply_text:'ありがとう♡',status:'draft'};
 globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
  if(url.includes('auth/v1/user'))return response({id:'owner'});
  if(url.includes('rpc/hanako_reply_lock'))return response(true);
  if(url.includes('hanako_reply_settings'))return response([{}]);
  if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([c]);}
  if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
  if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
  if(url.endsWith('/me/threads'))return response({id:'container'});
  if(url.includes('/container?'))return response({status:'FINISHED'});
  if(url.endsWith('/me/threads_publish'))return response({id:'manual-published'});
  throw new Error('Unexpected request '+url);
 };
 assert.equal((await invoke({action:'publish',commentId:'manual-count'})).status,200);assert.equal(c.status,'published');assert.equal(c.reply_automatic,false);assert.ok(Date.parse(c.reply_published_at));
});


test('自然な会話の指示と本人の手動例を渡し、直近の長文コピーを両AIで再生成する',async()=>{
 for(const provider of ['gemini','openai']) {
  const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:true,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:provider,openai_ready:true};
  const old='そう言ってもらえると朝からとっても嬉しくなっちゃうよ♡';let c={post_id:'test-post',comment_id:'natural-current',username:'guest',comment_text:'いつも可愛い',status:'generating'};let generations=0;secrets.GEMINI_API_KEY='test-key';
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});
   if(url.includes('rpc/hanako_reply_lock'))return response(true);
   if(url.includes('rpc/hanako_reply_claim'))return response(c);
   if(url.includes('rpc/hanako_reply_fans'))return response([]);
   if(url.includes('hanako_reply_settings'))return response([s]);
   if(url.includes('username=eq.'))return response([{comment_id:'natural-old',reply_id:'auto-reply',status:'published',comment_text:'可愛い',reply_text:old,commented_at:'2026-10-01T00:00:00Z'}]);
   if(url.includes('parent_id=in.'))return response([{comment_id:'auto-reply',parent_id:'natural-old',comment_text:old},{comment_id:'human-reply',parent_id:'natural-old',comment_text:'ありがと〜😊'}]);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([c]);}
   if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
   if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.includes('generativelanguage.googleapis.com')||url.includes('api.openai.com')){
    generations++;const instructions=provider==='gemini'?b.systemInstruction.parts[0].text:b.instructions;const input=JSON.parse(provider==='gemini'?b.contents[0].parts[0].text:b.input);
    assert.match(instructions,/自然な会話の調整/);assert.match(instructions,/毎回質問で終わらせない/);assert.match(instructions,/絵文字なし/);assert.deepEqual(input.owner_style_examples,['ありがと〜😊']);assert.deepEqual(input.recent_replies,[old,'ありがと〜😊']);
    const text=generations===1?old:'褒められるとにやける🤭';return provider==='gemini'?response({candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]}):response({status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]});
   }
   throw new Error('Unexpected request '+url);
  };
  try{assert.equal((await invoke({action:'run'})).status,200);assert.equal(generations,2);assert.equal(c.reply_text,'褒められるとにやける🤭');}finally{delete secrets.GEMINI_API_KEY;}
 }
});


test('両AIが他の相手へも続いた反応を再生成し、他人の事情を入力に混ぜず改行する',async()=>{
 for(const provider of ['openai','gemini']){
  let c={post_id:'test-post',post_text:'今日の黒い服',comment_id:'variety-current',username:'guest',comment_text:'コーデ可愛い',status:'generating'};let generations=0,styleReads=0;
  const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:false,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:provider,openai_ready:true};secrets.GEMINI_API_KEY='test-key';
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});
   if(url.includes('rpc/hanako_reply_lock'))return response(true);
   if(url.includes('rpc/hanako_reply_claim'))return response(c);
   if(url.includes('hanako_reply_settings'))return response([s]);
   if(url.includes('status=eq.published&reply_text=not.is.null')){styleReads++;assert.match(url,/user_id=eq.owner&is_owner=eq.false/);assert.match(url,/limit=12&select=reply_text$/);return response([{reply_text:'大阪の秘密の話、聞けて嬉しい'},{reply_text:'教えてくれてうれしい！'},{reply_text:'話せて嬉しいな♡'}]);}
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([c]);}
   if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
   if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.includes('generativelanguage.googleapis.com')||url.includes('api.openai.com')){
    generations++;const input=JSON.parse(provider==='gemini'?b.contents[0].parts[0].text:b.input);assert.doesNotMatch(JSON.stringify(input),/大阪|秘密の話/);assert.ok(input.reply_variety_context.avoid_reactions.length);if(generations===2)assert.match(input.reply_retry_feedback,/反応・構成/);
    const text=generations===1?'可愛いって言ってくれて嬉しいな♡':'コーデの雰囲気が伝わった☺️ 今日は黒がお気に入りだよ。';return provider==='gemini'?response({candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]}):response({status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]});
   }
   throw Error('Unexpected request '+url);
  };
  try{const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(generations,2);assert.equal(styleReads,2);assert.equal(c.reply_text,'コーデの雰囲気が伝わった☺️\n今日は黒がお気に入りだよ。');}finally{delete secrets.GEMINI_API_KEY;}
 }
});

function mockRepeatedClosingReplies(provider,candidates){
 let c={post_id:'test-post',post_text:'青い服のお話',comment_id:'closing-current-'+provider,username:'guest',comment_text:'今日は何色にしたの？',commented_at:new Date().toISOString(),status:'generating',generation_attempts:3};
 const old={post_id:'older-post',post_text:'冬服のお話',comment_id:'closing-old',reply_id:'closing-old-reply',username:'guest',comment_text:'似合うね',status:'published',reply_text:'うれしいな。\n\nユウったら、またそんなこと言って…ずるい人だなあ🤭',commented_at:new Date(Date.now()-600000).toISOString()};
 const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:true,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:provider,openai_ready:true};
 let generations=0,publicationRequests=0;const savedReplies=[];
 secrets.GEMINI_API_KEY='test-closing-key';
 globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
  if(url.includes('auth/v1/user'))return response({id:'owner'});
  if(url.includes('rpc/hanako_reply_lock'))return response(true);
  if(url.includes('rpc/hanako_reply_claim'))return response(c);
  if(url.includes('rpc/hanako_reply_fans'))return response([]);
  if(url.includes('hanako_reply_settings'))return response([s]);
  if(url.includes('username=eq.guest')&&url.includes('comment_id=neq.')&&url.includes('limit=20')){
   assert.doesNotMatch(url,/post_id=eq\./,'style history covers this author across posts');return response([old]);
  }
  if(url.includes('hanako_reply_comments')){
   if(opts.method==='PATCH'){if(b.reply_text)savedReplies.push(b.reply_text);c={...c,...b};return response([c]);}
   if(url.includes('comment_id=eq.'+c.comment_id))return response([c]);
   return response([]);
  }
  if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
  if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
  if(url.endsWith('/me/threads')||url.endsWith('/me/threads_publish')){publicationRequests++;throw Error('rejected closing must not be published');}
  if(url.includes('generativelanguage.googleapis.com')||url.includes('api.openai.com')){
   generations++;assert.ok(generations<=3,'at most three generation attempts');
   const input=JSON.parse(provider==='gemini'?b.contents[0].parts[0].text:b.input);
   assert.ok(input.reply_variety_context,'style context also reaches the final attempt');
   assert.ok(input.reply_variety_context.avoid_reply_patterns.length);
   assert.doesNotMatch(JSON.stringify(input),/ユウったら、またそんなこと/);
   if(generations>1)assert.match(input.reply_retry_feedback,/決まり文句/);
   const text=candidates[generations-1];
   return provider==='gemini'?response({candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]}):response({status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]});
  }
  throw Error('Unexpected request '+url);
 };
 return {get current(){return c;},get generations(){return generations;},get publicationRequests(){return publicationRequests;},savedReplies};
}

test('両AIが別投稿の同じ相手への決まり文句を言い換えても再生成し、最終候補にも表現の履歴を渡す',async()=>{
 for(const provider of ['openai','gemini']){
  const answer='今日は青を選んだよ。';
  const h=mockRepeatedClosingReplies(provider,['今日はこの色にしたんだ。\n\nユウってば、ずるい人だなぁ💕','その言い方、ズルい人だね🤭',answer]);
  try{
   const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));
   assert.equal(h.generations,3);assert.equal(h.current.status,'draft');assert.equal(h.current.reply_text,answer);
   assert.deepEqual(h.savedReplies,[answer]);assert.equal(h.publicationRequests,0);
  }finally{delete secrets.GEMINI_API_KEY;}
 }
});

test('両AIの最終候補まで短い決まり文句だけなら下書きにも公開にも進めない',async()=>{
 for(const provider of ['openai','gemini']){
  const h=mockRepeatedClosingReplies(provider,['ずるい人だな♡','ズルい人だね🤭','ずる人だな💕']);
  usageEvents.length=0;
  try{
   const r=await invoke({action:'run'});assert.equal(r.status,400);assert.match((await r.json()).error,/決まり文句/);
   assert.equal(h.generations,3);assert.equal(h.current.status,'failed');assert.match(h.current.reply_runtime.validation_issue,/決まり文句/);
   assert.deepEqual(usageEvents.map(e=>e.attempt),[0,1,2]);
   assert.ok(usageEvents.every(e=>e.provider===provider&&!e.measured));
   assert.equal(h.current.next_attempt_at,null);assert.ok(!h.current.reply_text);assert.deepEqual(h.savedReplies,[]);assert.equal(h.publicationRequests,0);
  }finally{delete secrets.GEMINI_API_KEY;}
 }
});

test('両AIで無関係な予定を渡さず、付け足した買い物報告を再生成する',async()=>{
 for(const provider of ['openai','gemini']){
  dailyPlanReads=0;let generations=0;
  let c={post_id:'test-post',post_text:'コールラビのおすすめの食べ方は？',comment_id:'unsolicited-activity',username:'guest',comment_text:'煮込んだらおいしそう',status:'generating'};
  const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:false,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:provider,openai_ready:true};secrets.GEMINI_API_KEY='test-key';
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(c);if(url.includes('hanako_reply_settings'))return response([s]);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([]);}if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
   if(url.includes('generativelanguage.googleapis.com')||url.includes('api.openai.com')){generations++;const input=JSON.parse(provider==='gemini'?b.contents[0].parts[0].text:b.input);assert.equal(input.daily_activity,null);assert.equal(input.activity_context.requested,false);if(generations===2)assert.match(input.reply_retry_feedback,/聞かれていない予定/);const text=generations===1?'煮込んだらおいしそう☺️ 今日はお買い物を楽しんでくるね！':'とろっとした食感になりそうだよね☺️';return provider==='gemini'?response({candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]}):response({status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]});}
   throw Error('Unexpected request '+url);
  };
  try{const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(generations,2);assert.equal(dailyPlanReads,0);assert.doesNotMatch(c.reply_text,/買い物/);}finally{delete secrets.GEMINI_API_KEY;}
 }
});

test('同じ相手へ今日の予定を回答済みなら、その会話状態をAIへ渡す',async()=>{
 let c={post_id:'test-post',comment_id:'activity-again',username:'guest',comment_text:'今日は何してる？',status:'generating'};
 const old={comment_id:'old-activity',comment_text:'何してる？',reply_text:'今日は買い物の日だよ☺️',status:'published',commented_at:new Date(Date.now()-600000).toISOString(),post_text:'別の投稿'};
 const s={enabled:true,mode:'draft',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],use_history:true,tones:['cute'],max_chars:180,custom_prompt:'',ai_provider:'openai',openai_ready:true};
 globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
  if(url.includes('auth/v1/user'))return response({id:'owner'});if(url.includes('rpc/hanako_reply_lock'))return response(true);if(url.includes('rpc/hanako_reply_claim'))return response(c);if(url.includes('rpc/hanako_reply_fans'))return response([]);if(url.includes('hanako_reply_settings'))return response([s]);
  if(url.includes('username=eq.guest')&&url.includes('comment_id=neq.'))return response([old]);
  if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([]);}if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});if(url.includes('/me/threads?'))return response({data:[{id:'test-post'}]});
  if(url.includes('api.openai.com')){const input=JSON.parse(b.input);assert.equal(input.activity_context.already_shared_today,true);assert.deepEqual(input.activity_context.recent_activity_reports,['shopping']);return response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'うん、その予定だよ☺️'}]}]});}throw Error('Unexpected request '+url);
 };
 const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(c.reply_text,'うん、その予定だよ☺️');
});

test('コメント単体の取得が400でも元の会話で存在・手動返信を確認する',async()=>{
 for(const scenario of ['exists','manual','missing']) {
  let c={post_id:'root-test',comment_id:'fallback-test',commented_at:'2026-10-10T00:00:00Z',comment_text:'かわいい',reply_text:'ありがとう♡',status:'draft',reply_retry_once:true};let published=0;
  directReplies=()=>new Response('{"error":{"code":100}}',{status:400});
  globalThis.fetch=async(url,opts={})=>{url=String(url);const b=typeof opts.body==='string'?JSON.parse(opts.body):{};
   if(url.includes('auth/v1/user'))return response({id:'owner'});
   if(url.includes('rpc/hanako_reply_lock'))return response(true);
   if(url.includes('hanako_reply_settings'))return response([{}]);
   if(url.includes('hanako_reply_comments')){if(opts.method==='PATCH')c={...c,...b};return response([c]);}
   if(url.includes('/me?'))return response({id:'threads-owner',username:'hana'});
   if(url.includes('/root-test/conversation?'))return response({data:scenario==='missing'?[]:[{id:'fallback-test',timestamp:c.commented_at},...(scenario==='manual'?[{id:'owned',timestamp:'2026-10-10T00:01:00Z',is_reply_owned_by_me:true,replied_to:{id:'fallback-test'}}]:[])]});
   if(url.endsWith('/me/threads'))return response({id:'container'});
   if(url.includes('/container?'))return response({status:'FINISHED'});
   if(url.endsWith('/me/threads_publish')){published++;return response({id:'published'});}
   throw new Error('Unexpected request '+url);
  };
  try {const result=await invoke({action:'publish',commentId:'fallback-test'});assert.equal(result.status,200);assert.equal(c.status,scenario==='exists'?'published':'skipped');assert.equal(published,scenario==='exists'?1:0);assert.equal(c.reply_retry_once,false);}finally{directReplies=null;}
 }
});



