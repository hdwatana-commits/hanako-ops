import test from 'node:test';
import assert from 'node:assert/strict';
import {tooSimilarReply,hasNotePromotion,wrongNoteReply,repeatedEnding,NOTE_ARTICLE_URL} from '../reply-rules.mjs';
test('指定記事だけを案内し上限後はリンクなしの購入誘導も止める',()=>{assert.equal(wrongNoteReply(NOTE_ARTICLE_URL,true),false);assert.equal(wrongNoteReply('https://note.com/hanako47258',true),true);assert.equal(wrongNoteReply('noteの記事、買って読んでね',false),true);assert.equal(hasNotePromotion('ゲームは何が好き？'),false);});
test('noteへの感謝と記事の内容回答は、リンクのない新規案内として数えない',()=>{
 for(const text of [
  'noteのことも、すぐ読んでくれてありがとう。再投稿にならないよう気をつけるね。',
  'noteの記事を買ってくれてありがとう♡',
  '記事を購入してくれてうれしいな。',
  'noteの記事、読んでくれてうれしいな。',
  'noteの記事を買ってよかったって聞けてうれしい。',
  'noteも読んでみてくれてありがとう♡',
  'noteの無料部分は最初のところだよ。',
  'noteの撮影はスタッフと一緒にしてるよ。',
  'Thank you for reading my note!',
  'Thanks for buying the article!',
  'Thanks for checking out my note.',
  'I’m glad you purchased my note.'
 ]){assert.equal(hasNotePromotion(text),false,text);assert.equal(wrongNoteReply(text,false),false,text);}
});
test('URL付きのお礼も、URLなしの日本語と英語の購入・閲覧CTAも日次上限で止める',()=>{
 for(const text of [
  NOTE_ARTICLE_URL,
  '読んでくれてありがとう♡ '+NOTE_ARTICLE_URL,
  'Thank you! https://note.com/hanako47258',
  'https://note.com/another/n/n123456789abc',
  'noteの記事、買って読んでくれたら嬉しいな♡',
  '記事を買ってもらえたら嬉しいな。',
  'noteの記事をご購入していただけたら嬉しいです。',
  'noteも読んでね♡',
  '新しいnoteも見てみて☺️',
  'よかったらnoteをのぞいてほしいな。',
  'noteの記事の購入をお願いします。',
  'noteの記事、買ってくれない？',
  '記事を読んでもらいたいな♡',
  'noteも見てくれる？',
  'noteも読みに来てね♡',
  '詳しくはnoteで♡',
  'note更新したよ。\n買って読んでくれたら嬉しいな♡',
  'Please buy my note.',
  'Please purchase the article.',
  'Read my note if you like!',
  'Take a look at my note.',
  'Check out my note!',
  'My note is ready — buy it if you like.',
  'I wrote a new article. Check it out!'
 ]){assert.equal(hasNotePromotion(text),true,text);assert.equal(wrongNoteReply(text,false),true,text);}
 assert.equal(wrongNoteReply('ありがとう♡ '+NOTE_ARTICLE_URL,true),false);
 assert.equal(wrongNoteReply('ありがとう♡ https://note.com/hanako47258',true),true);
 assert.equal(wrongNoteReply('読んでね https://note.com/another/n/n123456789abc',true),true);
});
test('同じ語尾が3回続く候補を止め、語尾を変えた候補は通す',()=>{assert.equal(repeatedEnding('お洋服も好きだよ♡',['野菜が好きだよ☺️','音楽も好きだよ']),true);assert.equal(repeatedEnding('次はどんな曲にしようかな',['野菜が好きだよ','音楽も好きだよ']),false);assert.equal(repeatedEnding('嬉しいな',['ありがとう']),false);});
test('長い定型文のコピーとほぼ同じ言い回しを検出する',()=>{const old='そう言ってもらえると朝からとっても嬉しくなっちゃうよ♡';assert.equal(tooSimilarReply(old.replace('♡','🤭'),[old]),true);assert.equal(tooSimilarReply('そう言ってもらえると朝からとっても嬉しくなっちゃうよね♡',[old]),true);assert.equal(tooSimilarReply('この色褒めてもらえるの嬉しいな。次のお洋服も楽しみ♡',[old]),false);});
test('短いお礼・挨拶や必須URLだけの繰り返しは再生成しない',()=>{assert.equal(tooSimilarReply('ありがと♡',['ありがと♡']),false);assert.equal(tooSimilarReply('Thanks!',['Thanks!']),false);assert.equal(tooSimilarReply('https://note.com/hanako47258',['https://note.com/hanako47258']),false);});
