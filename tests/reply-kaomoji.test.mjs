import test from 'node:test';
import assert from 'node:assert/strict';
import {isEmojiOnly,emojiReply,replyLanguageHint,wrongReplyLanguage} from '../reply-rules.mjs';

test('既知の顔文字だけなら絵文字のみの返信を選び、Latinと誤判定しない',()=>{
 for(const value of ['(*≧▽≦)b','（＊≧▽≦）ｂ👍','T_T','(T_T)','( T_T)＼(^-^ )▓','T_T ^_^','(T_T) 🫶','Q_Q','(^o^)','-_-']){
  assert.equal(isEmojiOnly(value),true,value);
  assert.equal(replyLanguageHint(value),'unknown',value);
  assert.equal(wrongReplyLanguage(value,'ありがとう☺️'),false,value);
  assert.ok(emojiReply(value,()=>0),value);
  assert.equal(isEmojiOnly(emojiReply(value,()=>0)),true,value);
 }
 assert.equal(emojiReply('T_T',()=>0),'🫶🤍');
});

test('顔文字に英語や日本語・数値があればAI返信を維持し、任意のASCIIを顔文字扱いしない',()=>{
 for(const value of ['Hello T_T','T_T Thanks','(T_T) sad','ありがとう T_T','T_T 大丈夫','T_T123','T_T#','TT_TT','ABC','T','T_T(TOM)',':)',':-)',':D','LOL','www']){
  assert.equal(isEmojiOnly(value),false,value);
  assert.equal(emojiReply(value),null,value);
 }
 assert.equal(replyLanguageHint('Hello T_T'),'latin');
 assert.equal(replyLanguageHint('Nice (*≧▽≦)b'),'latin');
 assert.equal(emojiReply('(*≧▽≦)b いいね'),null);
 assert.equal(wrongReplyLanguage('Hello T_T','ありがとう☺️'),true);
 assert.equal(replyLanguageHint('ありがとう T_T'),'ja');
});
