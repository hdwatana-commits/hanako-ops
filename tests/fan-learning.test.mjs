import test from 'node:test';
import assert from 'node:assert/strict';
import {learnFanPreferences,fanPreferences,fanPreferenceSummaries} from '../fan-learning.mjs';
const row=(comment_text,commented_at='2026-12-10T00:00:00Z',extra={})=>({comment_id:comment_text,comment_text,commented_at,...extra});
test('明示された話題の好き・苦手を根拠付きで学び、新しい反応を優先する',()=>{
 let p=learnFanPreferences({},[row('音楽の話は楽しい'),row('ゲームの話は苦手')]);
 assert.equal(p.items.length,2);assert.ok(p.items.every(x=>x.source_id&&x.quote));
 p=learnFanPreferences(p,[row('ゲームの話は好き','2026-12-11T00:00:00Z'),row('ゲームの話は苦手','2026-12-01T00:00:00Z')]);
 assert.equal(p.items.find(x=>x.key==='topic:games').value,'like');
});
test('質問・仮定・他人の好み・owner発言・曖昧な反応を学習しない',()=>{
 for(const r of [row('音楽の話は好き？'),row('ゲームの話は苦手？'),row('音楽の話は嫌いじゃない'),row('友達は音楽の話が好き'),row('もしも音楽の話が好きだったら'),row('音楽の話は好き',undefined,{is_owner:true}),row('その話は苦手')])assert.equal(learnFanPreferences({},[r]).items.length,0);
});
test('自分の質問への謝罪を、質問を嫌がる希望にしない',()=>{assert.equal(learnFanPreferences({},[row('女性に対して失礼な質問ばかりしてごめんなさい。謝ります')]).items.length,0);assert.equal(learnFanPreferences({},[row('はなと音楽の話してると楽しい')]).items[0].key,'topic:music');});
test('英語の明示的な好み・返信の長さ・質問と案内の拒否も学べる',()=>{
 const learned=learnFanPreferences({},[row('I love music. I dislike games. Please keep replies short. Stop asking questions. Stop promoting note.')]);
 const prefs=fanPreferences({auto_profile:{conversation_preferences:learned}});assert.deepEqual(prefs.liked_topics,['音楽の話']);assert.deepEqual(prefs.avoided_topics,['ゲームの話']);assert.equal(prefs.preferred_length,'short');assert.equal(prefs.avoid_questions,true);assert.equal(prefs.avoid_note_promotion,true);
});
test('その話という反応は、直接の本人宛て返信で話題を一意に確認できた時だけ使う',()=>{
 assert.equal(learnFanPreferences({},[row('その話は苦手',undefined,{owner_reply_context:'ゲームの話をしよう'})]).items[0].key,'topic:games');
 assert.equal(learnFanPreferences({},[row('その話は苦手',undefined,{owner_reply_context:'音楽かゲームの話をしよう'})]).items.length,0);
});
test('長さ・口調・質問・宣伝の希望を保持し、後の変更で戻せる',()=>{
 const p=learnFanPreferences({},[row('返信は短めにして。敬語はやめて。質問ばかりは嫌。noteの宣伝はやめて')]);
 const c=fanPreferences({auto_profile:{conversation_preferences:p}});assert.equal(c.preferred_register,'friendly_casual');assert.equal(c.preferred_length,'short');assert.equal(c.avoid_questions,true);assert.equal(c.avoid_note_promotion,true);assert.equal(c.avoid_instagram_promotion,false);
 const updated=learnFanPreferences(p,[row('敬語で返信して。質問していいよ。noteの宣伝していいよ','2026-12-11T00:00:00Z')]);const next=fanPreferences({auto_profile:{conversation_preferences:updated}});assert.equal(next.preferred_register,'polite');assert.equal(next.avoid_questions,false);assert.equal(next.avoid_note_promotion,false);
});
test('個人情報を尋ねない希望は境界として学習し、住所・性的な弱点を推測しない',()=>{
 const p=learnFanPreferences({},[row('住所は聞かないで。私は駅前に住んでる')]);assert.deepEqual(p.items.map(x=>x.key),['personal']);assert.equal(fanPreferences({auto_profile:{conversation_preferences:p}}).avoid_personal_questions,true);
});
test('OPS表示には全根拠を残し、AI用は固定の好み・制約だけを返す',()=>{
 const p=learnFanPreferences({},[row('音楽の話は好き。ゲームの話は苦手。文章は短くして')]);const summaries=fanPreferenceSummaries(p);assert.ok(summaries.enjoys.evidence.length>=2);assert.equal(summaries.avoids.evidence.length,1);
 const ctx=fanPreferences({auto_profile:{conversation_preferences:p}});assert.equal(ctx.quote,undefined);assert.deepEqual(ctx.avoided_topics,['ゲームの話']);
});
