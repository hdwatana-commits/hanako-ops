import test from 'node:test';
import assert from 'node:assert/strict';
import {canonicalNoteArticle,inferNotePurchases,validateNotePurchases} from '../fan-note-purchases.mjs';
const a='https://note.com/hanako47258/n/n45ba7166f498';
const b='https://note.com/hanako47258/n/n5ec014ec2673';
const row=(comment_text,extra={})=>({comment_id:'report',post_id:'post',username:'guest',comment_text,commented_at:'2026-12-10T01:00:00Z',is_owner:false,...extra});
const previous=row('記事はどこ？',{comment_id:'question',commented_at:'2026-12-10T00:00:00Z'});
const owner=(url=a,extra={})=>({comment_id:'answer',parent_id:'question',post_id:'post',comment_text:'この記事だよ '+url,commented_at:'2026-12-10T00:10:00Z',is_owner:true,...extra});

test('Hanaのhttps記事URLだけを正規化し、他人・認証情報・別ホスト・スクリプトを拒否する',()=>{
 assert.equal(canonicalNoteArticle(a+'?magazine_key=x#top'),a);
 for(const url of ['http://note.com/hanako47258/n/n45ba7166f498','https://note.com/another/n/n45ba7166f498',a.replace('note.com','note.com.evil.test'),a.replace('note.com','note.com@evil.test'),'javascript:alert(1)',a.replace('note.com','user:pass@note.com')])assert.equal(canonicalNoteArticle(url),'');
});
test('明示的な購入報告を自己申告として記録し、決済確認・購入日は推測しない',()=>{
 for(const text of ['noteの記事を買ったよ！ '+a,'この記事を購入しました '+a,'I bought your article! '+a,'我买了你的文章 '+a,'noteの記事を買ったよ '+a+'💕','I bought your article '+a+'.']){
  const purchases=inferNotePurchases([row(text)]);
  assert.equal(purchases.length,1,text);assert.equal(purchases[0].article_url,a);assert.equal(purchases[0].status,'self_reported');assert.equal(purchases[0].source,'comment');assert.equal(purchases[0].purchased_at,null);assert.equal(purchases[0].evidence_comment_id,'report');
 }
});
test('未購入・購入予定・質問・無料閲覧・第三者・プレゼントを購入済みにしない',()=>{
 for(const text of ['noteの記事を買いたい','noteの記事はまだ買ってない','noteの記事を購入しましたか？','無料の記事を買った','友達がnoteの記事を買ったよ','noteの記事をプレゼントに買った','noteの記事を購入したい','noteの記事を購入したかった','noteの記事は購入したら読むよ','noteの記事は買ったかも','記事を読んだよ','I have not purchased your article','My friend bought your article','I will buy your article','noteの記事を読んで服を買ったよ','I bought a dress after reading your article'])assert.deepEqual(inferNotePurchases([row(text+' '+a)]),[],text);
 assert.deepEqual(inferNotePurchases([row('この記事を買ったよ https://note.com/other/n/n45ba7166f498')]),[]);
 assert.deepEqual(inferNotePurchases([row('友達のnote記事を買ったよ')]),[]);
});
test('同じ相手・同じポストの先行案内に対応付け、他人や後の案内を使わない',()=>{
 const report=row('買ったよ！',{parent_id:'answer'});
 assert.equal(inferNotePurchases([previous,report],[owner()])[0].article_url,a);
 const otherQuestion=row('他人の質問',{comment_id:'other-question',username:'other'});
 const badOwners=[owner(b,{comment_id:'other-answer',parent_id:'other-question'}),owner(b,{post_id:'different'}),owner(b,{commented_at:'2026-12-10T02:00:00Z'})];
 assert.deepEqual(inferNotePurchases([previous,otherQuestion,report],badOwners),[]);
 assert.equal(inferNotePurchases([report],[owner(a,{parent_id:'another-fan-question'})])[0].article_url,a);
 assert.deepEqual(inferNotePurchases([row('買ったよ！',{parent_id:'different-answer'})],[owner(a,{parent_id:'another-fan-question'})]),[]);
});
test('直接の親の案内を優先し、記事不明なら過去の報告に現在の記事URLを付けない',()=>{
 const report=row('記事を買ったよ',{parent_id:'answer'});
 const own=[owner(a),owner(b,{comment_id:'other-answer',commented_at:'2026-12-10T00:50:00Z'})];
 assert.equal(inferNotePurchases([previous,report],own)[0].article_url,a);
 const unresolved=inferNotePurchases([row('noteの記事を買ったよ')]);
 assert.equal(unresolved[0].article_url,'');assert.equal(unresolved[0].article_title,'記事未特定');
 assert.equal(inferNotePurchases([row('前の記事を買ったよ',{post_text:a})])[0].article_url,'');
 assert.equal(inferNotePurchases([row('買ったよ！',{post_text:a})])[0].article_url,a);
 const reported=inferNotePurchases([previous,row('ハナちゃん、購入済み！\n頻繁に見ているよ～🤭',{parent_id:'answer'})],[owner(a)]);
 assert.equal(reported.length,1);assert.equal(reported[0].article_url,a);assert.equal(reported[0].status,'self_reported');
 assert.deepEqual(inferNotePurchases([row('ハナちゃん、購入済み！\n頻繁に見ているよ～🤭')]),[]);
});
test('同じ記事・同じ証拠を重複させず、後から特定したURLで未特定の自動項目だけを補完する',()=>{
 const report=row('noteの記事を購入しました');
 const unresolved=inferNotePurchases([report]);
 assert.equal(inferNotePurchases([report],[],unresolved).length,1);
 const resolved=inferNotePurchases([previous,{...report,parent_id:'answer'}],[owner()],unresolved);
 assert.equal(resolved.length,1);assert.equal(resolved[0].article_url,a);
 assert.equal(inferNotePurchases([],[],[...unresolved,...resolved])[0].article_url,a);
 const repeated=inferNotePurchases([row('noteの記事を購入しました '+a),row('noteの記事を買った '+a,{comment_id:'again'})]);
 assert.equal(repeated.length,1);
});
test('手動・インポートの状態・備考・記事名を自動報告より優先する',()=>{
 const manual=validateNotePurchases([{id:'manual:one',article_url:a,article_title:'冬の写真',status:'confirmed',source:'manual',purchased_at:'2026-12-09',notes:'購入者一覧で照合'}]);
 const auto=inferNotePurchases([row('noteの記事買った '+a)]);
 const merged=inferNotePurchases([],[],[...auto,...manual]);
 assert.equal(merged.length,1);assert.equal(merged[0].status,'confirmed');assert.equal(merged[0].notes,'購入者一覧で照合');assert.equal(merged[0].article_title,'冬の写真');
 assert.equal(inferNotePurchases([row('note買った '+a)],[],manual)[0].source,'manual');
 const sameId={...auto[0],source:'manual',status:'refunded',notes:'返金確認'};
 assert.equal(inferNotePurchases([],[],[...auto,sameId])[0].status,'refunded');
});
test('手動入力の型・上限・日付・URL・状態を検証する',()=>{
 const record=validateNotePurchases([{article_url:a+'?x=1',article_title:'記事',status:'unconfirmed',reported_at:'2026-12-10T01:00:00Z'}])[0];
 assert.equal(record.id,'manual:0');assert.equal(record.article_url,a);assert.equal(record.source,'manual');
 for(const v of [null,{},Array.from({length:51},()=>({})),[{article_url:'https://evil.test'}],[{status:'maybe'}],[{purchased_at:'2026-02-31'}],[{notes:'x'.repeat(501)}],[{id:'x'},{id:'x'}]])assert.throws(()=>validateNotePurchases(v));
});
test('手動履歴と自動履歴を各50件結合でき、削除した自動IDと同じ手動確認を保持する',()=>{
 const manual=validateNotePurchases(Array.from({length:50},(_,i)=>({id:'entry:'+i,article_url:'https://note.com/hanako47258/n/n'+i.toString(16).padStart(12,'0'),status:'confirmed',source:'manual',notes:'照合済み'})));
 const automatic=manual.map(x=>({...x,status:'self_reported',source:'comment',notes:''}));
 const merged=inferNotePurchases([],[],[...automatic,...manual]);
 assert.equal(merged.length,50);assert.ok(merged.every(x=>x.source==='manual'&&x.status==='confirmed'&&x.notes==='照合済み'));
 const ignored=new Set(automatic.map(x=>x.id));
 assert.equal(merged.filter(x=>x.source!=='comment'||!ignored.has(x.id)).length,50);
});
test('Noteの写真購入や購入した記事タイトルの報告を、未特定の自己申告として拾う',()=>{
 const english="My curiosity led me to look at your photos on Note. I'm not subscribed, as I'm from Europe, but I bought the photos; they're very beautiful";
 const photo=inferNotePurchases([row(english)]);
 assert.equal(photo.length,1);assert.equal(photo[0].status,'self_reported');assert.equal(photo[0].article_url,'');assert.equal(photo[0].article_title,'記事未特定');
 const title=inferNotePurchases([row('最新の記事もよんだよ\n最新の「コードS」買った\n面白かった')]);
 assert.equal(title.length,1);assert.equal(title[0].article_url,'');assert.equal(title[0].article_title,'コードS');
 const ambiguous=inferNotePurchases([previous,row('最新の記事もよんだよ\n最新の「コードS」買った\n面白かった')],[owner(a)]);
 assert.equal(ambiguous[0].article_url,'');assert.equal(ambiguous[0].article_title,'コードS');
 for(const text of ['I bought a photo','記事を読んで写真の服を買った','友達がNoteの写真を買ったよ'])assert.deepEqual(inferNotePurchases([row(text)]),[]);
});
test('2か月前などの購入報告に今の案内URLを対応付けず、購入日も推測しない',()=>{
 const reports=[previous,row('これ、最初に作ったやつやろ？\n２ヶ月位前に買った',{parent_id:'answer'})];
 const result=inferNotePurchases(reports,[owner(a)]);
 assert.equal(result.length,1);assert.equal(result[0].article_url,'');assert.equal(result[0].purchased_at,null);
 assert.equal(inferNotePurchases([previous,row('先月買ったよ',{parent_id:'answer'})],[owner(a)])[0].article_url,'');
 assert.equal(inferNotePurchases([row('２ヶ月位前に買った '+b)])[0].article_url,b);
 const noUrlParent=owner('',{comment_id:'current-owner',comment_text:'どの記事だったかな？',commented_at:'2026-12-10T00:50:00Z'});
 const old=inferNotePurchases([previous,row('これ、最初に作ったやつやろ？\n２ヶ月位前に買った',{parent_id:'current-owner'})],[owner(a),noUrlParent]);
 assert.equal(old.length,1);assert.equal(old[0].article_url,'');
});
