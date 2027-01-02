import test from 'node:test';
import assert from 'node:assert/strict';
import {replyFormatIssue,threadChoiceReply,verifiedOwnerReply} from '../reply-validation.mjs';
import {hasInstagramPromotion,wrongInstagramReply} from '../reply-rules.mjs';
test('相手が触れた家族・役職・商品・人名を直接の呼びかけと区別する',()=>{
 for(const [comment,reply] of [
  ['息子を連れて帰る','息子さんと一緒に帰るんだね☺️'],
  ['宮司になってね','宮司さんはできないけど、一緒に祈るね'],
  ['マルちゃん生麺醤油味','マルちゃん正麺の醤油味だね'],
  ['お釈迦様のお母さん','お釈迦様のお母さんの名前なんだね']
 ]){
  assert.equal(replyFormatIssue(reply,300,'',comment),'');
  assert.equal(replyFormatIssue(reply,300,'','別の話'),'形式・呼びかけ');
  assert.equal(replyFormatIssue(reply+'、太郎さん！',300,'',comment),'形式・呼びかけ');
 }
 assert.equal(replyFormatIssue('息子さん、こんにちは',300,'','息子'),'形式・呼びかけ');
});
test('接続できなかった感想とInstagramへの誘導を区別する',()=>{
 const empathy='インスタ全然繋がらなくて困っちゃったよね。';
 assert.equal(hasInstagramPromotion(empathy),false);
 assert.equal(wrongInstagramReply('Instagramにアクセスできなかったんだね🥲',false),false);
 for(const tail of ['インスタも見に来てね','プロフィールから見てね',' https://www.instagram.com/hanako47258/',' @hanako47258']){
  assert.equal(wrongInstagramReply(empathy+tail,false),true);
 }
});
test('心を許せる人についての共感を認め、対面や直接連絡の提案は保留する',()=>{
 const empathy='心から安心できる人に出会うのは本当に難しいよね。';
 assert.equal(replyFormatIssue(empathy,180),'');
 for(const t of [empathy+'私と会おう','二人で会いたいね',empathy+'電話しよう','渋谷で出会えるかも']){
  assert.equal(replyFormatIssue(t,180),'対面・連絡に関する禁止表現');
 }
});
test('人数の変化と個人への呼びかけを区別する',()=>{
 const comment='フォロワーさんは増えたけど、馴染みさんが増えたのかな？';
 const answer='フォロワーさんが増えても、初めての人に届くかは別だね。\n馴染みさんが増えたのもうれしいな☺️';
 assert.equal(replyFormatIssue(answer,180,'',comment),'');
 assert.equal(replyFormatIssue('常連さんの数が少しずつ増えたね',180,'','常連が多いね'),'');
 for(const t of ['フォロワーさん、ありがとう','馴染みさんは元気？','たかさんが増えたね','常連さんが増えたね',answer+' @test',answer+' たかさん']){
  assert.equal(replyFormatIssue(t,180,'',comment),'形式・呼びかけ');
 }
 assert.equal(replyFormatIssue(answer+' 電話してね',180,'',comment),'対面・連絡に関する禁止表現');
});
test('元コメントのハナの扮装を引用しても名前や連絡のチェックは維持する',()=>{
 const post='お気に入りのGIFは？',comment='かなちゃんのハナちゃんが好きだよ❤';
 const answer='ありがとう♡\nかなちゃんのハナって言ってくれるの、うれしいな☺️';
 assert.equal(replyFormatIssue(answer,180,'',comment,post),'');
 assert.equal(replyFormatIssue('「かなちゃんのハナちゃん」が好きなんだね',180,'',comment,post),'');
 assert.equal(replyFormatIssue(answer,180,'',comment,'今日のご飯'),'形式・呼びかけ');
 assert.equal(replyFormatIssue(answer,180,'','かわいい！',post),'形式・呼びかけ');
 for(const t of ['かなちゃん、ありがとう','ほのかなちゃんのハナって言うんだね',answer+' たかさん',answer+' @test']){
  assert.equal(replyFormatIssue(t,180,'',comment,post),'形式・呼びかけ');
 }
 assert.equal(replyFormatIssue(answer+' 会おうね',180,'',comment,post),'対面・連絡に関する禁止表現');
});
test('衣装の候補として挙がったバニーちゃんと呼びかけを区別する',()=>{
 const post='クリスマスに着る服、どんなコーデ？',comment='バニーちゃんも捨てがたいなぁ🥺✨';
 const answer='バニーちゃんもかわいいよね、ふわふわのしっぽとか気になっちゃうな🥺✨';
 assert.equal(replyFormatIssue(answer,180,'',comment,post),'');
 assert.equal(replyFormatIssue(answer,180,'',comment,''),'形式・呼びかけ');
 assert.equal(replyFormatIssue(answer,180,'','赤い服',post),'形式・呼びかけ');
 for(const t of ['バニーちゃん、ありがとう','たかちゃんもバニーちゃんが好き？','バニーちゃんもかわいいね @test'])assert.equal(replyFormatIssue(t,180,'',comment,post),'形式・呼びかけ');
 assert.equal(replyFormatIssue('バニーちゃんの衣装で会おう',180,'',comment,post),'対面・連絡に関する禁止表現');
});

test('二択の両方回答だけを対象にからかいの一行を外し、残った本文にも同じ検証を適用する',()=>{
 const post='赤と白、どっちがいい？';
 for(const [answer,body] of [
  ['ふふ、欲張りさんだね♡\nどっちも選んでくれてありがとう☺️','どっちも選んでくれてありがとう☺️'],
  ['どっちもなんて欲張りさんだね😍\nどちらも気に入ってくれたんだね','どちらも気に入ってくれたんだね'],
  ['両方選んでくれるの嬉しい〜🩷\n欲張りさんだね☺️','両方選んでくれるの嬉しい〜🩷']
 ]){
  assert.equal(replyFormatIssue(answer,300),'形式・呼びかけ');
  assert.equal(threadChoiceReply(answer,'両方がいい！',post),body);
  assert.equal(threadChoiceReply(answer,'赤がいい！',post),answer);
  assert.equal(replyFormatIssue(body,300),'');
 }
 assert.equal(replyFormatIssue(threadChoiceReply('欲張りさんだね♡\n明日会おうね','両方',post),300),'対面・連絡に関する禁止表現');
 assert.equal(replyFormatIssue(threadChoiceReply('欲張りさんだね','どっちも',post),300),'形式・呼びかけ');
});
test('本人のGIF検索案内が元投稿にあるときだけ、一か所の引用を通す',()=>{
 const post='返信のGIF検索で「@hanako47258」って入れてね。';
 const line='コメント返信のGIF検索で「@hanako47258」って入力してね。';
 assert.equal(replyFormatIssue(line,300,'','どこ？',post),'');
 assert.equal(replyFormatIssue(line,300,'',post,''),'形式・呼びかけ');
 for(const bad of ['@hanako47258、ありがとう','GIF検索で「@other」と入力してね',line+' @someone',line+line,'「@hanako47258」って入れてね']){
  assert.equal(replyFormatIssue(bad,300,'','どこ？',post),'形式・呼びかけ');
 }
 assert.equal(replyFormatIssue(line+'電話してね',300,'','どこ？',post),'対面・連絡に関する禁止表現');
});
test('元コメントで触れた甥や姪への言及だけ許容し、呼びかけ・別の親族・別人名は拒否する',()=>{
 assert.equal(replyFormatIssue('甥っ子さんの先輩なんだね',300,'','俺の甥っ子の先輩！'),'');
 assert.equal(replyFormatIssue('姪っ子さんもピアノ好きなんだね',300,'','姪が弾くよ'),'');
 for(const t of ['甥っ子さん、ありがとう','姪っ子さんの話だね','たかさんも甥っ子さんも同じなんだね'])assert.equal(replyFormatIssue(t,300,'','甥のこと'),'形式・呼びかけ');
});
test('公開結果不明で、同一投稿・親・本文・本人・送信時刻の一致が一件ある場合だけ照合',()=>{
 const c={status:'uncertain',user_id:'me',comment_id:'x',post_id:'p',reply_automatic:true,container_id:'job',reply_text:'好きな曲だよ',reply_runtime:{publication_attempted:true,publication_started_at:'2026-12-18T02:10:01.650Z'}};
 const row={is_owner:true,user_id:'me',comment_id:'answer',post_id:'p',parent_id:'x',comment_text:c.reply_text,commented_at:'2026-12-18T02:10:02Z'};
 assert.equal(verifiedOwnerReply(c,[row]),row);
 for(const change of [{is_owner:false},{post_id:'y'},{user_id:'other'},{parent_id:'other'},{comment_text:'違う答え'},{commented_at:'2026-12-18T02:00:00Z'},{commented_at:'2026-12-18T02:40:01Z'}])assert.equal(verifiedOwnerReply(c,[{...row,...change}]),null);
 assert.equal(verifiedOwnerReply(c,[row,row]),null);
 assert.equal(verifiedOwnerReply({...c,reply_id:'sent'},[row]),null);
 assert.equal(verifiedOwnerReply({...c,reply_runtime:{}},[row]),null);
});

test('役割・店・元コメントの作品名を相手への呼びかけと誤認しない',()=>{
 for(const [text,comment] of [
  ['お姫様抱っこって憧れるね☺️','お姫様抱っこ'],
  ['八百屋さんの前にあるお店なんだね','八百屋さんの前のお店'],
  ['サザエさんカレンダーなんだ！毎日見るたびほっこりしそう☺️','サザエさんカレンダーだよ。'],
  ['花子くんの漫画なんだね','花子くんの漫画だよ'],
  ['女王様にだって苦手なことはあるよ','女王様に逆らうなんて'],
  ['神様について考えるのも面白いね','日本の神様や仏教の話']
 ])assert.equal(replyFormatIssue(text,500,'',comment),'',text);
});

test('相手への未登録の呼称・プレースホルダー・未確認の作品名は拒否する',()=>{
 for(const text of ['たかちゃん、ありがとう','たかちゃんの話もっと聞きたい','○○さんありがとう','神様、今日も応援ありがとう','サザエさん、いつもコメント嬉しい','UNIちゃん朝ごはん中なんだね','サザエさんカレンダーなんだ'])assert.equal(replyFormatIssue(text,500),'形式・呼びかけ',text);
 assert.equal(replyFormatIssue('UNIちゃん朝ごはん中なんだね☺️',500,'UNIちゃん'),'');
});

test('店の名詞句を許可しても待ち合わせ・迎えの合意は通さない',()=>{
 for(const text of ['八百屋さんの前で待っててね','迎えに来てもらえるの心強いな','迎えに来てくれるなら安心だね','駅の前で待ってるよ'])assert.equal(replyFormatIssue(text,500),'対面・連絡に関する禁止表現',text);
 assert.equal(replyFormatIssue('新年を迎えるのも楽しみ☺️',500),'');
});
test('英語のNice to meet youは独立した定型挨拶としてだけ許可する',()=>{
 for(const text of [
  'Nice to meet you 💕',
  'Nice to meet you too💕 I’m happy you stopped by!',
  'Nice to meet you too! I am happy to chat here 😊',
  'Nice to meet you, too! 💕',
  "It's nice to meet you too 😊",
  'It’s nice to meet you too 😊',
  'Hello! NICE TO MEET YOU TOO💕 I’m Hana.',
  'Nice to meet you too💕\nI’m glad you said hello.'
 ])assert.equal(replyFormatIssue(text,500),'',text);
});
test('挨拶に似た未来の対面・場所指定や別文の誘いは拒否し続ける',()=>{
 for(const text of [
  'Nice to meet you tomorrow 💕',
  'Nice to meet you too at Shibuya station.',
  'Nice to meet you in Tokyo!',
  'Nice to meet you, tomorrow at the cafe.',
  'Nice to meet you too💕 Tomorrow at the station!',
  'It would be nice to meet you.',
  'It will be nice to meet you.',
  'I hope it is nice to meet you.',
  "Nice to meet you too💕 I’m excited. Let’s meet tomorrow!",
  'Nice to meet you too! I am happy to chat. We can meet at the cafe.',
  'Nice to meet you too💕 I’m looking forward to meeting you.',
  'Nice to meet you too! I am happy to talk on the phone.',
  '会えてうれしいな☺️'
 ])assert.equal(replyFormatIssue(text,500),'対面・連絡に関する禁止表現',text);
});
