import test from 'node:test';
import assert from 'node:assert/strict';
import {replyFormatIssue} from '../reply-validation.mjs';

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
