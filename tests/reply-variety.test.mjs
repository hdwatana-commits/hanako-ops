import test from 'node:test';
import assert from 'node:assert/strict';
import {replyVarietyContext,repeatedReplyPattern,threadReplyGuard} from '../reply-variety.mjs';
test('別の相手にも続く感情の型を検出し、個人の事実をAIの表現指標へ混ぜない',()=>{
 const account=['渋谷に住んでるんだね、嬉しいな♡','好みを教えてくれてうれしい☺️','話せて嬉しい！'];
 const context=replyVarietyContext('かわいい',[],account);
 assert.equal(repeatedReplyPattern('かわいいって言ってくれて嬉しいな♡',context),true);
 assert.equal(repeatedReplyPattern('コーデの雰囲気、気に入ってもらえた☺️',context),false);
 assert.doesNotMatch(JSON.stringify(context),/渋谷/);
 assert.equal(context.compact_reaction,true);
});
test('同じ相手の反応と質問の連続を考慮し、普通のお礼や必要な事実は妨げない',()=>{
 const context=replyVarietyContext('何の曲が好き？',['そんなこと言われたら照れちゃう。何が好き？','そんなこと言われたらドキドキするよ。どっち？']);
 assert.equal(context.prefer_no_question,true);
 assert.equal(context.answer_first,true);
 assert.equal(repeatedReplyPattern('そんなこと言われたら私まで照れちゃうよ♡',context),true);
 assert.equal(repeatedReplyPattern('ありがとう。好きな曲は乙女の祈りだよ。',context),false);
 assert.equal(repeatedReplyPattern('ありがとう',context),false);
 assert.equal(replyVarietyContext('Hello',[],[],'instagram').prefer_no_question,true);
 const empty=replyVarietyContext('hello');assert.equal(repeatedReplyPattern('It is lovely to hear from you!',empty),false);
});

test('特徴的な締めは別の話題を挟んでも検出し、初出や引用・普通の語尾は妨げない',()=>{
 const old='赤にしたよ。\n\nユウったら、そんなこと言って…ずるい人だなあ🤭';
 const guard=threadReplyGuard([old,'猫の話も好き。']);
 for(const text of ['ずるい人だなぁ♡','ズルいひとだね！','そう来たか…ずる人だな🤭','ずるい人だなあ（笑）','その返しはズルいよ〜'])assert.ok(guard.issue(text),text);
 assert.equal(threadReplyGuard([]).issue(old),'');
 assert.equal(guard.issue('「ずるい人」って誰のこと？'),'');
 assert.equal(guard.issue('やっぱり春の色っていいなあ。'),'');
 assert.equal(guard.clean(old),'赤にしたよ。');
 assert.equal(guard.salvage('その色、春らしくて好き。\nずるい人だなぁ🤭'),'その色、春らしくて好き。');
 assert.equal(guard.salvage('ずるい人だなぁ🤭'),'');
 assert.equal(threadReplyGuard([old],'何色？').salvage(old),'');
});

test('文頭・絵文字を変えても同じ追伸や反応が続くのを防ぐ',()=>{
 const guard=threadReplyGuard(['色がかわいい！\n頭の中がまっ白になっちゃうよ💦','今のは頭が真っ白だよ。']);
 assert.ok(guard.issue('あれれ、頭がまっしろになったよ'));
 const close='なんだか私まで笑顔になっちゃうね';
 assert.ok(threadReplyGuard(['青にしたよ。\n'+close+'🤭']).issue('今日は雨だったよ。\n'+close+'♡'));
 const few=threadReplyGuard(['青が好き。\nほっぺが熱いよ♡','白もいいな！\nほっぺが熱いよ🤭']);
 assert.ok(few.issue('お気に入りなの。\nほっぺが熱いよ！'));
 assert.equal(few.issue('こちらこそありがとう♡'),'');
 assert.equal(threadReplyGuard(['好きな曲は乙女の祈りだよ。'],'曲は何が好き？').issue('好きな曲は乙女の祈りだよ。'),'');
 assert.equal(threadReplyGuard(['ありがとう！\nhttps://example.org']).issue('またね☺️\nhttps://example.org'),'');
 assert.equal(threadReplyGuard(['ずるい人だなあ',...Array(8).fill('おはよう')]).issue('ずるい人だなあ'),'');
});
