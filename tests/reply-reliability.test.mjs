import test from 'node:test';
import assert from 'node:assert/strict';
let handler;
const env={SUPABASE_URL:'https://db.test',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',HANAKO_OWNER_USER_ID:'owner',HANAKO_REPLY_CRON_SECRET:'cron',THREADS_USER_ID:'threads-owner',THREADS_ACCESS_TOKEN:'test-token',OPENAI_API_KEY:'sk-test',REPLY_AI_PROVIDER:'openai'};
globalThis.Deno={env:{get:k=>env[k]},serve:fn=>handler=fn};
await import('../supabase/functions/threads-replies/index.ts');
const response=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}});
const invoke=body=>handler(new Request('https://fn.test',{method:'POST',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:JSON.stringify(body)}));
const ago=ms=>new Date(Date.now()-ms).toISOString();
const row=(id,extra={})=>({comment_id:id,post_id:'post',username:'guest'+id,comment_text:'💕',commented_at:ago(600000),created_at:ago(600000),reply_due_at:ago(500000),status:'pending',generation_attempts:0,is_owner:false,...extra});
test('返信枠待ちの修正済み下書きは5分を超えても中断扱いせず一度だけ公開する',async()=>{
 const item=row('fixed',{status:'draft',reply_text:'🥰👍💕',reply_automatic:true,generation_attempts:3,reply_runtime:{threads_quota_wait:true,started_at:ago(900000)}});
 const f=fixture([item]);const r=await invoke({action:'run'});
 assert.equal(r.status,200);assert.equal(f.rows[0].status,'published');assert.equal(f.rows[0].reply_text,item.reply_text);
 assert.equal(f.published.length,1);assert.equal(f.rows[0].reply_runtime.threads_quota_wait,false);
});
function fixture(initial,{manual=[],waitFirst=false,rejectVideo=false,preflightFailure=false,failGeneration=false,stopDuringPrepare=false,quotaLimit=false,postLimit=false,ratePublish=false,loseResponse=false,containerReadFails=false,publishedContainer=false}={}){
 const limits={post:postLimit,reply:quotaLimit};
 const rows=initial.map(r=>structuredClone(r)),containers=[],published=[],reads=new Map();let aiCalls=0;
 let s={enabled:true,mode:'auto',start_time:'00:00',end_time:'00:00',weekdays:[0,1,2,3,4,5,6],tones:['cute'],adapt_tone:true,max_chars:180,use_history:false,custom_prompt:'',ai_provider:'openai',openai_ready:true,started_at:ago(86400000),post_limit:2,gif_reply:{enabled:true,rate:100,emoji_enabled:true,video_mode:true,items:['Alpha123','Beta234','Gamma345','Delta456'].map(gif_id=>({scene:'reaction',gif_id,label:gif_id,enabled:true}))}};
 function match(r,q){
  for(const k of ['comment_id','status','post_id','container_id','reply_id','is_owner','reply_automatic','error']){
   const v=q.get(k);if(!v)continue;
   if(v==='is.null'&&r[k]!=null)return false;if(v==='not.is.null'&&r[k]==null)return false;
   if(v.startsWith('eq.')&&String(r[k]??'')!==v.slice(3))return false;
   if(v.startsWith('neq.')&&String(r[k]??'')===v.slice(4))return false;
   if(v.startsWith('in.(')&&!v.slice(4,-1).split(',').includes(String(r[k])))return false;
   if(v.startsWith('not.in.(')&&v.slice(8,-1).split(',').includes(String(r[k])))return false;
  }
  if(q.get('reply_gif')==='not.is.null'&&!r.reply_gif)return false;
  if(q.get('next_attempt_at')?.startsWith('lte.')&&(!r.next_attempt_at||Date.parse(r.next_attempt_at)>Date.now()))return false;
  if(q.has('or')&&q.get('or').includes('status.eq.pending')&&!(r.status==='pending'||(r.status==='failed'&&r.generation_attempts<3&&Date.parse(r.next_attempt_at)<=Date.now())))return false;
  return true;
 }
 globalThis.fetch=async(url,opts={})=>{
  const u=new URL(String(url)),q=u.searchParams,p=u.pathname,b=typeof opts.body==='string'?JSON.parse(opts.body):{};
  if(p==='/auth/v1/user')return response({id:'owner'});
  if(p==='/v1.0/me/threads_publishing_limit')return response({data:[{reply_quota_usage:limits.reply?1000:400,reply_config:{quota_total:1000,quota_duration:86400},quota_usage:limits.post?251:10,config:{quota_total:250,quota_duration:86400}}]});
  if(p.endsWith('/hanako_reply_settings')){if(opts.method==='PATCH')s={...s,...b};return response([s]);}
  if(p.endsWith('/rpc/hanako_reply_lock'))return response(true);
  if(p.endsWith('/rpc/hanako_reply_claim')){
   const c=rows.find(r=>!r.container_id&&!r.reply_id&&(r.status==='pending'||r.status==='failed'&&r.generation_attempts<3&&Date.parse(r.next_attempt_at)<=Date.now()));
   if(!c)return response(null);c.status='generating';c.generation_attempts++;return response(c);
  }
  if(p.endsWith('/rpc/hanako_reply_gif_usage'))return response({usage:[],last_gif_id:null});
  if(p.includes('/rpc/hanako_note_')||p.includes('/rpc/hanako_instagram_'))return response(true);
  if(p.endsWith('/rpc/hanako_openai_key_read'))return response('sk-test');
  if(p.endsWith('/hanako_fan_profiles'))return response([]);
  if(p.endsWith('/hanako_reply_comments')){
   if(opts.method==='POST')return response([]);
   let found=rows.filter(r=>match(r,q));
   if(opts.method==='PATCH'){found.forEach(r=>Object.assign(r,b));return response(found);}
   if(q.get('select')?.includes('reply_text')&&!q.get('select').includes('status')&&!q.get('select').includes('reply_gif'))return response([]);
   if(q.get('order')?.startsWith('reply_published_at'))found.sort((a,b)=>Date.parse(b.reply_published_at||0)-Date.parse(a.reply_published_at||0));
   return response(found.slice(0,Number(q.get('limit'))||100));
  }
  if(p==='/v1.0/me')return response({id:'threads-owner',username:'hana'});
  if(p==='/v1.0/me/threads'&&opts.method!=='POST')return response({data:[{id:'post',text:'好きなことを話そう'}]});
  if(p.endsWith('/conversation'))return response({data:[]});
  if(p.endsWith('/replies')){
   const id=p.split('/').at(-2),n=(reads.get(id)||0)+1;reads.set(id,n);
   if(preflightFailure&&n===2)return response({error:{code:2,message:'Temporary read failure'}},500);
   return response({data:manual.includes(id)?[{id:'manual',is_reply_owned_by_me:true}]:[]});
  }
  if(p==='/v1.0/me/threads'&&opts.method==='POST'){
   const args=Object.fromEntries(opts.body);containers.push(args);
   if(rejectVideo&&args.media_type==='VIDEO')return response({error:{code:100,message:'Bad media'}},400);
   return response({id:'container-'+containers.length});
  }
  if(p.startsWith('/v1.0/container-')){if(containerReadFails)return response({error:{code:2,message:'State unavailable'}},500);if(publishedContainer)return response({status:'PUBLISHED'});if(stopDuringPrepare)s.enabled=false;const n=(reads.get(p)||0)+1;reads.set(p,n);return response({status:waitFirst&&p.endsWith('-1')&&n===1?'IN_PROGRESS':'FINISHED'});}
  if(p==='/v1.0/me/threads_publish'){const id=opts.body.get('creation_id');published.push(id);if(ratePublish&&containers[Number(id.split('-').at(-1))-1]?.media_type==='VIDEO')return response({error:{code:613,error_subcode:4279002,message:'Calls to this api have exceeded the rate limit.'}},400);if(loseResponse)throw Error('Network lost after publication');return response({id:'reply-'+id});}
  if(u.hostname==='api.openai.com'){aiCalls++;const input=JSON.parse(b.input);return response({status:'completed',output:[{type:'message',content:[{type:'output_text',text:failGeneration&&input.current_comment==='失敗するコメント'?'会いたいよ':'桃が好きだよ☺️'}]}]});}
  throw Error('Unexpected request '+p+'?'+q);
 };
 return {rows,containers,published,limits,get aiCalls(){return aiCalls},get settings(){return s}};
}
test('1回で複数人に返し、同じコメントは同じ実行内で再処理しない',async()=>{
 const f=fixture([row('a'),row('b'),row('c')]);const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(f.published.length,3);assert.equal(new Set(f.containers.map(c=>c.reply_to_id)).size,3);assert.equal(f.aiCalls,0);assert.ok(f.rows.every(r=>r.status==='published'&&r.reply_gif.delivery==='video'));
});
test('1人の生成が失敗しても次の人への返信を止めない',async()=>{
 const f=fixture([row('a',{comment_text:'失敗するコメント'}),row('b'),row('c')],{failGeneration:true});const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(f.rows[0].status,'failed');assert.ok(f.rows[0].next_attempt_at);assert.equal(f.published.length,2);assert.equal(f.aiCalls,3);
});
test('動画の準備待ちで他の人を止めず、次回は同じコンテナを一度だけ公開する',async()=>{
 const f=fixture([row('a'),row('b')],{waitFirst:true});let r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(f.rows[0].status,'publishing');assert.equal(f.rows[1].status,'published');assert.equal(f.containers.length,2);
 r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(f.containers.length,2);assert.equal(f.published.length,2);assert.equal(new Set(f.published).size,2);
});
test('手動返信した相手は飛ばして次の人へ進む',async()=>{
 const f=fixture([row('a'),row('b')],{manual:['a']});const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(f.rows[0].status,'skipped');assert.equal(f.published.length,1);assert.equal(f.containers[0].reply_to_id,'b');
});
test('場面の単語がない普通の文章にも、100%設定ならその他リアクションの動画を添える',async()=>{
 const f=fixture([row('a',{comment_text:'好きな果物は？'})]);const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(f.containers[0].media_type,'VIDEO');assert.equal(f.rows[0].reply_gif.scene,'reaction');assert.ok(f.rows[0].reply_runtime.media_expected);
});
test('GIF動画の作成が拒否されたら同じ本文を添付なしで一度だけ投稿する',async()=>{
 const f=fixture([row('a')],{rejectVideo:true});const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));
 assert.deepEqual(f.containers.map(c=>c.media_type),['VIDEO','TEXT']);assert.equal(f.containers[0].text,f.containers[1].text);
 assert.equal(f.rows[0].status,'published');assert.equal(f.rows[0].reply_gif,null);assert.deepEqual(f.published,['container-2']);assert.equal(f.aiCalls,0);
});
function gifErrorFixture({stage='publish',comment='💕',video=false}={}){
 const f=fixture([row('a',{comment_text:comment})]);f.settings.gif_reply.video_mode=video;
 const fetchBase=globalThis.fetch,control={};
 globalThis.fetch=async(url,opts={})=>{
  const path=new URL(url).pathname;
  const error=()=>response({error:{code:2,message:'Temporary error'}},500);
  if(path.endsWith('/me/threads')&&opts.method==='POST'&&opts.body.has('gif_attachment')&&stage==='create'){
   f.containers.push(Object.fromEntries(opts.body));return error();
  }
  if(path.endsWith('/container-1')&&control.state)return response({status:control.state});
  if(path.endsWith('/container-1')&&stage==='prepare')return error();
  if(path.endsWith('/me/threads_publish')&&stage==='publish'&&(opts.body.get('creation_id')==='container-1'||control.failText)){
   f.published.push(opts.body.get('creation_id'));return error();
  }
  if(path.endsWith('/a/replies')){
   if(control.ownerAfterCreate&&f.containers.length===2)return response({data:[{is_reply_owned_by_me:true}]});
   if(control.replies)return response(control.replies);
  }
  if(control.race&&path.endsWith('/hanako_reply_comments')&&opts.method==='PATCH'&&JSON.parse(opts.body).status==='publishing')return response([]);
  return fetchBase(url,opts);
 };
 return {f,control};
}
test('GIFの作成・準備中の500は本文を変えずに再確認し、添付なしで公開する',async()=>{
 for(const stage of ['create','prepare']){
  const {f}=gifErrorFixture({stage,comment:'好きな果物は？'});await invoke({action:'run'});
  assert.equal(f.rows[0].status,'published');assert.equal(f.aiCalls,1);
  assert.ok(f.containers[0].gif_attachment);assert.equal(f.containers[1].gif_attachment,undefined);
  assert.equal(f.containers[0].text,f.containers[1].text);assert.deepEqual(f.published,['container-2']);
 }
});
test('GIF公開500は2分待って未公開と返信なしを再照合し、添付なしの投稿は一度だけ',async()=>{
 for(const video of [true,false]){
  const {f}=gifErrorFixture({video});await invoke({action:'run'});const c=f.rows[0];
  assert.equal(c.status,'uncertain');assert.equal(c.reply_runtime.gif_fallback_pending,true);
  await invoke({action:'run'});assert.equal(f.containers.length,1);
  c.reply_runtime.gif_failed_at=ago(121000);await invoke({action:'run'});await invoke({action:'run'});
  assert.equal(c.status,'published',JSON.stringify(c));assert.equal(c.reply_gif,null);
  assert.equal(f.containers.length,2);assert.equal(f.containers[1].text,f.containers[0].text);
  assert.equal(f.containers[1].gif_attachment,undefined);assert.equal(f.containers[1].video_url,undefined);
  assert.equal(c.reply_runtime.retry_without_gif,true);assert.deepEqual(f.published,['container-1','container-2']);assert.equal(f.aiCalls,0);
 }
});
test('公開済み・確認不能・手動返信・競合時には添付なしの再送をしない',async()=>{
 for(const change of [{state:'PUBLISHED'},{state:'IN_PROGRESS'},{state:'UNKNOWN'},{replies:{data:[{is_reply_owned_by_me:true}]}},{replies:{data:[{}]}},{replies:{data:[],paging:{next:'more'}}},{race:true},{ownerAfterCreate:true}]){
  const {f,control}=gifErrorFixture();await invoke({action:'run'});const c=f.rows[0];
  Object.assign(control,change);c.reply_runtime.gif_failed_at=ago(121000);await invoke({action:'run'});
  assert.deepEqual(f.published,['container-1'],JSON.stringify(change));assert.equal(f.containers.length,change.ownerAfterCreate?2:1);
 }
});
test('添付なしの再送結果も不明なら再々送しない',async()=>{
 const {f,control}=gifErrorFixture();await invoke({action:'run'});const c=f.rows[0];
 control.failText=true;c.reply_runtime.gif_failed_at=ago(121000);await invoke({action:'run'});await invoke({action:'run'});
 assert.equal(c.status,'uncertain');assert.equal(c.reply_gif,null);assert.equal(c.reply_runtime.gif_fallback_pending,false);
 assert.deepEqual(f.published,['container-1','container-2']);
});
test('生成後・投稿前の失敗で自動返信が下書きのまま放置されない',async()=>{
 const f=fixture([row('a')],{preflightFailure:true});const r=await invoke({action:'run'});assert.equal(r.status,400);assert.equal(f.rows[0].status,'failed');assert.ok(f.rows[0].next_attempt_at);assert.equal(f.containers.length,0);assert.equal(f.published.length,0);
});
test('中断した自動処理だけを再開し、手動の下書きは自動公開しない',async()=>{
 const f=fixture([row('auto',{status:'draft',reply_automatic:true,reply_runtime:{started_at:ago(600000)},reply_text:'💕'}),row('manual',{status:'draft',reply_automatic:false,reply_text:'手書きの下書き'})]);const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(f.rows[0].status,'published');assert.equal(f.rows[1].status,'draft');assert.equal(f.published.length,1);
});

test('動画の準備中に全自動返信をオフへ変えたら公開せず待機へ戻す',async()=>{
 const f=fixture([row('a')],{stopDuringPrepare:true});const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(f.published.length,0);assert.equal(f.rows[0].status,'pending');assert.equal(f.rows[0].container_id,null);
});

test('Metaの返信枠が満杯ならAI・動画作成・公開をせず、枠の回復確認後に再開する',async()=>{
 const f=fixture([row('a')],{quotaLimit:true});let r=await invoke({action:'run'});assert.equal(r.status,200);assert.equal((await r.json()).status,'threads_rate_wait');assert.equal(f.aiCalls,0);assert.equal(f.containers.length,0);assert.equal(f.published.length,0);assert.equal(f.rows[0].status,'pending');assert.equal(f.settings.threads_publish_state.reply_usage,1000);
 r=await invoke({action:'run'});assert.equal((await r.json()).status,'threads_rate_wait');assert.equal(f.containers.length,0);
});
test('動画公開613を結果不明や文章のみへ変えず、動画コンテナと本文を保留する',async()=>{
 const f=fixture([row('a'),row('b')],{ratePublish:true});const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(f.rows[0].status,'draft');assert.equal(f.rows[0].container_id,'container-1');assert.ok(f.rows[0].reply_runtime.threads_quota_wait);assert.equal(f.rows[0].reply_gif.delivery,'video');assert.equal(f.rows[1].status,'published');assert.equal(f.published.length,2);assert.equal(f.containers.length,2);assert.equal(f.settings.threads_publish_state.status,'limited');
});
test('上限待ちの未公開動画を同じコンテナで復帰し、手動返信済みなら再送しない',async()=>{
 const item=row('a',{status:'draft',reply_text:'💕',container_id:'container-saved',reply_gif:{provider:'GIPHY',gif_id:'Alpha123',scene:'reaction',delivery:'video'},reply_runtime:{threads_quota_wait:true}});
 let f=fixture([item]);let r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(f.containers.length,0);assert.deepEqual(f.published,['container-saved']);assert.equal(f.rows[0].status,'published');assert.equal(f.rows[0].reply_runtime.threads_quota_wait,false);
 f=fixture([item],{manual:['a']});r=await invoke({action:'run'});assert.equal(r.status,200);assert.equal(f.rows[0].status,'skipped');assert.equal(f.published.length,0);
});
test('状態が読めないコンテナ・公開済みコンテナ・公開応答が消えた返信を新規投稿し直さない',async()=>{
 const item=row('a',{status:'draft',reply_text:'💕',container_id:'container-saved',reply_gif:{provider:'GIPHY',gif_id:'Alpha123',scene:'reaction',delivery:'video'},reply_runtime:{threads_quota_wait:true}});
 for(const opts of [{containerReadFails:true},{publishedContainer:true},{loseResponse:true}]){const f=fixture([item],opts);const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(f.containers.length,0);assert.equal(f.published.length,opts.loseResponse?1:0);assert.notEqual(f.rows[0].status,'pending');}
});

test('投稿枠が上限なら選択済みの動画も文章へ切り替え、返信を継続する',async()=>{
 const f=fixture([row('video'),row('text',{comment_text:'文章のコメント'})],{postLimit:true});f.settings.gif_reply.rate=0;
 const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(f.rows[0].status,'published');assert.equal(f.rows[0].reply_gif,null);assert.ok(f.rows[0].reply_runtime.quota_text_fallback);assert.equal(f.rows[1].status,'published');assert.equal(f.containers.length,2);assert.ok(f.containers.every(c=>c.media_type==='TEXT'));assert.equal(f.settings.threads_publish_state.scope,'video');assert.equal(f.settings.threads_publish_state.post_usage,251);
});
test('動画への613が発生しても、同じバッチの文章返信を不必要に止めない',async()=>{
 const f=fixture([row('video'),row('text',{comment_text:'文章のコメント'})],{ratePublish:true});f.settings.gif_reply.rate=0;
 const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(f.rows[0].status,'draft');assert.equal(f.rows[1].status,'published');assert.equal(f.containers.length,2);assert.equal(f.containers[1].media_type,'TEXT');assert.equal(f.settings.threads_publish_state.scope,'video');
});

test('投稿枠が回復したら同じ設定のまま動画付き返信へ自動で戻る',async()=>{
 const f=fixture([row('a')],{postLimit:true});let r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(f.containers[0].media_type,'TEXT');
 f.limits.post=false;f.settings.threads_publish_state.retry_at=ago(1000);f.rows.push(row('restored'));
 r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(f.containers[1].media_type,'VIDEO');assert.equal(f.rows[1].reply_gif.delivery,'video');
});
test('上限で止まった旧動画の未公開を確認してから、文章だけを一度返す',async()=>{
 const f=fixture([row('old',{status:'draft',reply_text:'💕',container_id:'container-saved',reply_gif:{provider:'GIPHY',gif_id:'Alpha123',scene:'reaction',delivery:'video'},reply_runtime:{threads_quota_wait:true}})],{postLimit:true});const r=await invoke({action:'run'});assert.equal(r.status,200,JSON.stringify(await r.json()));assert.equal(f.rows[0].status,'published');assert.equal(f.rows[0].reply_gif,null);assert.equal(f.containers.length,1);assert.equal(f.containers[0].media_type,'TEXT');assert.deepEqual(f.published,['container-1']);
});
