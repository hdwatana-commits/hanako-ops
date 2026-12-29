import test from 'node:test';
import assert from 'node:assert/strict';
import {HANA_PROFILE} from '../hana-profile.mjs';
import {selectReplyProfile} from '../reply-profile-selection.mjs';
import {compactReplyHistory} from '../reply-history-compact.mjs';
import {replyUsageEvent} from '../reply-usage.mjs';
import {usageLines,renderReplyUsage} from '../reply-usage-ui.mjs';

function fixture(){
  const post='白のコートと黒のコート、どっち？'.repeat(20);
  const same=Array.from({length:4},(_,i)=>({
    comment_id:'c'+i,comment_text:'白'+i,commented_at:'t'+i,post_text:post,
    reply_text:'ありがと'+i,status:'published',reply_id:'r'+i
  }));
  const history=same.map(row=>({...row,post_id:'p'})).reverse();
  const past=same.map(row=>({post,comment:row.comment_text,at:row.commented_at,replies:[row.reply_text]}));
  const data={reply_platform:'threads',current_post:post,same_post_history:same,past_conversation:past,
    answered_questions:[{question:'どっち？',answer:'白'}],thread_ancestors:[{comment_text:'白'}]};
  return {history,data};
}
test('重複した履歴は元の順番で参照し、回答済みの質問・親コメント・手動返信を残す',()=>{
  const {data,history}=fixture();
  data.past_conversation[1].replies.push('手動返信');
  data.same_post_history[2].reply_text=null;
  const before=structuredClone(data);
  const result=compactReplyHistory(data,history,'p');
  assert.deepEqual(data,before);
  assert.deepEqual(result.past_conversation[0],{same_turn:1});
  assert.deepEqual(result.past_conversation[3],{same_turn:4});
  assert.equal(result.past_conversation[1].post_ref,'current');
  assert.deepEqual(result.past_conversation[1].replies,['ありがと1','手動返信']);
  assert.deepEqual(result.past_conversation[2].replies,['ありがと2']);
  assert.equal(result.same_post_history[0].post_text,undefined);
  assert.equal(result.answered_questions,data.answered_questions);
  assert.equal(result.thread_ancestors,data.thread_ancestors);
});
test('別投稿は本文が同じでも統合しない。履歴無効・短い文脈・Instagramは変更しない',()=>{
  const {data,history}=fixture();
  history[3].post_id=history[2].post_id='other';
  history[1].commented_at='different';
  const result=compactReplyHistory(data,history,'p');
  assert.equal(result.past_conversation[0].post,data.current_post);
  assert.equal(result.past_conversation[1].post_ref,1);
  assert.deepEqual(result.past_conversation[2],data.past_conversation[2]);
  for(const item of [{...data,context_enabled:false},{...data,reply_platform:'instagram'},{...data,current_post:'別の本文',past_conversation:[]}]){
    assert.equal(compactReplyHistory(item,history,'p'),item);
  }
  const small={...data,current_post:'白',same_post_history:[{comment_id:'1',post_text:'白'}],past_conversation:[]};
  assert.equal(compactReplyHistory(small,[],'p'),small);
});
test('質問・元投稿・直近の会話に関係する事実と非公開ルールを保持する',()=>{
  const result=selectReplyProfile(HANA_PROFILE,'その服かわいい！','ピアノを弾いたよ',{past_conversation:[{comment:'ラーメンは？'}]});
  assert.ok(result.length<HANA_PROFILE.length);
  assert.match(result,/スナイデル/);
  assert.match(result,/演奏可能曲/);
  assert.match(result,/渋谷のつじ田/);
  assert.doesNotMatch(result,/ドラマのVIVANT/);
  for(const line of HANA_PROFILE.split('\n').filter(l=>/非公開|個人情報|連絡先|勤務先|年齢|最寄り/u.test(l)))assert.ok(result.includes(line));
  assert.match(selectReplyProfile(HANA_PROFILE,'好きなドラマって？',''),/乃木さん/);
  assert.match(selectReplyProfile(HANA_PROFILE,'好きな映画は？',''),/プラダを着た悪魔/);
});
test('複数の話題、曖昧な質問、外国語、未対応のプロフィールは全文に戻す',()=>{
  for(const comment of ['好きなお酒とアニメは？','ほかには？','それはどう？','Hello!','너무 예뻐요','电影呢？','好きなものは？']){
    assert.equal(selectReplyProfile(HANA_PROFILE,comment,''),HANA_PROFILE);
  }
  assert.equal(selectReplyProfile('独自の設定','かわいい',''),'独自の設定');
});
const meta={provider:'openai',model:'test',platform:'threads',attempt:1,target_id:'abc',profile_chars_saved:50,history_chars_saved:100};
test('OpenAIのキャッシュと推論を二重計上せず、Geminiの思考分も集計し、使用量なしを区別',()=>{
  const a=replyUsageEvent({...meta,comment_text:'private'},{usage:{input_tokens:80,output_tokens:20,total_tokens:100,input_tokens_details:{cached_tokens:60},output_tokens_details:{reasoning_tokens:10}}});
  assert.deepEqual(a,{...meta,measured:true,input_tokens:80,output_tokens:20,cached_tokens:60,total_tokens:100});
  const b=replyUsageEvent({...meta,provider:'gemini',platform:'instagram'},{usageMetadata:{promptTokenCount:100,cachedContentTokenCount:30,candidatesTokenCount:17,thoughtsTokenCount:5}});
  assert.equal(b.output_tokens,22);assert.equal(b.total_tokens,122);assert.equal(b.cached_tokens,30);
  assert.equal(replyUsageEvent(meta,{}).measured,false);
  assert.equal(replyUsageEvent(meta,null).total_tokens,0);
  assert.equal(replyUsageEvent(meta,{usage:{input_tokens:0,output_tokens:0}}).measured,true);
});
test('使用量は未計測分を平均の分母から外し、空の期間と提供元別の内訳を表示',()=>{
  const row={period:'month',calls:4,measured:3,replies:3,measured_replies:2,total_tokens:1500,retry_calls:1,retry_tokens:300};
  const lines=usageLines(row).join(' ');
  assert.match(lines,/1,500.*750/);assert.match(lines,/使用量不明 1 回/);assert.match(lines,/再生成 1 回.*300/);
  const labels=[];
  const createElement=()=>({append(...nodes){for(const node of nodes)labels.push(node.textContent);},replaceChildren(){labels.length=0;}});
  const old=globalThis.document;
  try{
    globalThis.document={createElement};
    renderReplyUsage(createElement(),{start_at:null,rows:[]});
    assert.match(labels.join(''),/まだ記録/);
    renderReplyUsage(createElement(),{start_at:'2026-10-01T01:00:00Z',as_of:'2026-10-02T02:00:00Z',rows:[{...row,provider:'all',platform:'all'},{...row,provider:'gemini',platform:'instagram'}]});
    assert.match(labels.join(''),/今日この期間の記録はありません。今月.*Instagram .*Gemini/);
  }finally{if(old===undefined)delete globalThis.document;else globalThis.document=old;}
});
