import test from 'node:test';import assert from 'node:assert/strict';import {mergeFanProfile,fanReplyContext,profileNickname,safeNickname} from '../fan-profile.mjs';
const row=(comment_text,commented_at='2026-10-10T00:00:00Z')=>({comment_id:'c1',comment_text,commented_at,is_owner:false});
test('根拠付きで保存済みの会話の希望も、直近200件から消えていても引き継ぐ',()=>{const auto=mergeFanProfile({style:{value:'同じ質問を繰り返されるのが苦手',quote:'同じこと何回も聞かれるの好きじゃないんだよなぁ',source_id:'older',at:'2026-09-01T00:00:00Z'}},[row('おはよう')]);assert.equal(fanReplyContext({auto_profile:auto}).conversation_preferences.avoid_repeated_questions,true);});
test('会話の好みをプロフィールへ自動追記し、希望の更新を返信用の制約へ反映する',()=>{
 let auto=mergeFanProfile({},[row('音楽の話は好き。ゲームの話は苦手。返信は短めにして。noteの宣伝やめて')]);
 let ctx=fanReplyContext({auto_profile:auto,manual_notes:'手書き備考',use_notes:true});assert.equal(ctx.owner_notes,'手書き備考');assert.equal(ctx.conversation_preferences.preferred_length,'short');assert.equal(ctx.conversation_preferences.avoid_note_promotion,true);assert.match(auto.enjoys.value,/音楽/);assert.match(auto.avoids.value,/ゲーム/);
 auto=mergeFanProfile(auto,[row('ゲームの話は好き。noteの宣伝していいよ','2026-10-11T00:00:00Z')]);ctx=fanReplyContext({auto_profile:auto});assert.equal(ctx.conversation_preferences.avoid_note_promotion,false);assert.ok(ctx.conversation_preferences.liked_topics.includes('ゲームの話'));
});
test('呼び名を尋ねた本人返信への回答だけ、短い名前や「でいいよ」を希望として保存する',()=>{
 for(const [text,name] of [['タカでいいよ😊','タカ'],['ケンでお願いします','ケン'],['Alex','Alex']])assert.equal(mergeFanProfile({},[{...row(text),nickname_reply_to_question:true}]).nickname.value,name);
 assert.equal(mergeFanProfile({},[row('タカでいいよ😊')]).nickname,undefined);
 for(const text of ['なんでもいいよ','呼ばないで','内緒だよ','ラーメンが好きです'])assert.equal(mergeFanProfile({},[{...row(text),nickname_reply_to_question:true}]).nickname,undefined);
});
test('呼び名への回答は最初の文や行を読み、良い表記と後続挨拶を扱う',()=>{
 const actual='しーちゃんで良いです☺\n仲良くしてくださいね😁';
 for(const text of [actual,'\n\n「しーちゃん」でいいです☺\nよろしくね！','しーちゃんで良いです。これからよろしくね！','しーちゃん\nよろしくね！']){
  for(const nicknameOnly of [false,true]){
   const answer={...row(text),nickname_reply_to_question:true};
   const auto_profile=mergeFanProfile({nickname:{value:'しーっち',at:'2026-10-09T00:00:00Z'},foods:{value:'寿司'}},[answer],{nicknameOnly});
   assert.equal(auto_profile.nickname.value,'しーちゃん');assert.equal(auto_profile.nickname.source_id,'c1');assert.equal(auto_profile.nickname.quote,text.normalize('NFKC').slice(0,160));
   assert.equal(fanReplyContext({username:'zhongyijutian',auto_profile}).nickname,'しーちゃん');assert.equal(auto_profile.foods.value,'寿司');
  }
 }
 assert.equal(mergeFanProfile({},[row(actual)]).nickname,undefined);
 for(const text of ['なんでも良いです☺\nよろしくね','内緒です\n仲良くしてね','ラーメンが好きです\nよろしく','仲良くしてくださいね\nしーちゃんで良いです'])assert.equal(mergeFanProfile({},[{...row(text),nickname_reply_to_question:true}]).nickname,undefined);
 const stopped=mergeFanProfile({},[{...row(actual+'\nやっぱり呼ばないで'),nickname_reply_to_question:true}]);
 assert.equal(stopped.nickname,undefined);assert.equal(stopped.nickname_stop.value,true);
 const explicit=mergeFanProfile({},[row('しーちゃんって呼んでね☺\n仲良くしてくださいね😁')]);assert.equal(explicit.nickname.value,'しーちゃん');
});
test('呼び名への返信でも質問・感想・依頼文を名前に変換しない',()=>{
 const actual='本当に女の子なの?😊 ちょっと気になっちゃって。よかったら、あなたのことをもっと知りたいな❤️';
 const rejected=[actual,'本当に女の子なの','タカ？\n教えてください','お元気ですか','とても可愛いです☺\n仲良くしてね','素敵です','嬉しいな','今日もかわいいね','いい感じですね','もっと知りたい','写真を見せて','写真を送って','教えてください','お話ししたいです','連絡してね','はじめまして','はい','いいです','これは日本語です','Beautiful!'];
 for(const text of rejected)for(const nicknameOnly of [false,true])assert.equal(mergeFanProfile({},[{...row(text),nickname_reply_to_question:true}],{nicknameOnly}).nickname,undefined,text);
 // A later question does not change a valid first naming answer into a question.
 for(const [text,name] of [['タカです。ハナは元気？','タカ'],['しーちゃんで良いです☺\n仲良くしてくださいね😁','しーちゃん'],['ケンでお願いします！','ケン'],['かな\nよろしくね！','かな'],['Alex!','Alex']])assert.equal(mergeFanProfile({},[{...row(text),nickname_reply_to_question:true}]).nickname.value,name,text);
 // Unusual but explicit requested names still have priority over the implicit-answer filter.
 assert.equal(mergeFanProfile({},[row('最高って呼んでね')]).nickname.value,'最高');
});
test('元コメントを再取得した誤った自動呼び名だけを修復し他の情報を保持する',()=>{
 const text='本当に女の子なの?😊 ちょっと気になっちゃって。よかったら、あなたのことをもっと知りたいな❤️';
 const wrong={value:'本当に女の子なの',at:'2026-12-13T10:00:00Z',source_id:'wrong',quote:text};
 const previous={nickname:wrong,nickname_stop:{value:false,at:wrong.at,source_id:'wrong'},foods:{value:'寿司'},conversation_notes:{value:'手動レビュー済みのメモ'}};
 const source={...row(text,wrong.at),comment_id:'wrong',nickname_reply_to_question:true};
 for(const nicknameOnly of [false,true]){
  const repaired=mergeFanProfile(previous,[source],{nicknameOnly});
  assert.equal(repaired.nickname,undefined);assert.equal(repaired.nickname_stop,undefined);
  assert.equal(repaired.foods,previous.foods);assert.equal(repaired.conversation_notes,previous.conversation_notes);
  assert.equal(previous.nickname,wrong);assert.equal(previous.nickname_stop.value,false);
  const restored=mergeFanProfile(previous,[source,{...row('ケンって呼んでね','2026-12-12T10:00:00Z'),comment_id:'valid'}],{nicknameOnly});
  assert.equal(restored.nickname.value,'ケン');assert.equal(restored.nickname.source_id,'valid');
 }
 // Missing original context is not evidence to remove a previously saved name.
 assert.equal(mergeFanProfile(previous,[]).nickname,wrong);
 assert.equal(mergeFanProfile(previous,[{...source,nickname_reply_to_question:false}]).nickname,wrong);
 const newer={...previous,nickname:{value:'たっくん',at:'2026-12-14T10:00:00Z',source_id:'newer'}};
 assert.equal(mergeFanProfile(newer,[source]).nickname.value,'たっくん');
 const stopped=mergeFanProfile(previous,[source,{...row('あだ名は呼ばないで','2026-12-14T10:00:00Z'),comment_id:'stop'}]);
 assert.equal(stopped.nickname,undefined);assert.equal(stopped.nickname_stop.value,true);
});
test('誕生日は本人が話した有効な月日だけ保存し、他人・質問・否定・年齢を混ぜない',()=>{
 assert.equal(mergeFanProfile({},[row('私の誕生日は2月29日です')]).birthday.value,'2月29日');
 assert.equal(mergeFanProfile({},[row('My birthday is December 10, 1990.')]).birthday.value,'12月10日');
 for(const text of ['誕生日は2月30日です','誕生日は13月1日です','ハナの誕生日は12月10日？','友達の誕生日は12月10日です','誕生日は12月10日ではありません','誕生日は12月10日ではなく11日です'])assert.equal(mergeFanProfile({},[row(text)]).birthday,undefined);
 const b=mergeFanProfile({},[row('My birthday is December 10, 1990.')]).birthday;assert.equal(b.year,undefined);assert.doesNotMatch(b.quote,/1990/);
});
test('趣味や音楽の有無を話す表現を好みの名前として記録しない',()=>{
 const previous={music:{value:'竹内まりや',at:'2026-01-01T00:00:00Z'}};
 const result=mergeFanProfile(previous,[row('好きな音楽があって、\n好きな人もいて楽しい','2026-12-09T00:00:00Z'),row('趣味は色々あるよ','2026-12-09T00:01:00Z')]);
 assert.equal(result.music.value,'竹内まりや');assert.equal(result.hobbies,undefined);
});

test('名前を呼ばなくて良いという希望と、根拠付きの趣味・音楽を保持する',()=>{
 const p=mergeFanProfile({nickname:{value:'たか',at:'2026-10-09T00:00:00Z'}},[row('名前呼ばなくて良いから 終わり')]);
 assert.equal(profileNickname({auto_profile:p},'taka'),'');
 const facts=mergeFanProfile({},[row('趣味は山歩き。好きな音楽はバロック。私は猫を飼ってる')]);
 assert.equal(facts.hobbies.value,'山歩き');assert.equal(facts.music.value,'バロック');assert.equal(facts.pets.value,'猫');
 assert.equal(fanReplyContext({auto_profile:facts}).preferences.music.value,'バロック');
 assert.equal(fanReplyContext({note_purchases:[{article_url:'',article_title:'記事未特定',status:'self_reported'}]}).note_purchases[0].status,'self_reported');
});

test('短い呼びかけ希望はその表記で記録し、履歴オフでも今回の希望だけ反映する',()=>{
 const original={foods:{value:'寿司'},nickname:{value:'たかっち',at:'2026-10-09T00:00:00Z'}};
 for(const [text,expected] of [['タカって呼んで！','タカ'],['今後は「タカ兄」って呼んでもらえる？','タカ兄'],['ありがとう、タカって呼んで😊','タカ'],['Please call me Alex!','Alex']]){
  const p=mergeFanProfile(original,[row(text+'\n好きな食べ物はラーメン')],{nicknameOnly:true});
  assert.equal(p.nickname.value,expected);
  assert.equal(p.nickname.source_id,'c1');
  assert.equal(p.foods.value,'寿司');
 }
 for(const text of ['「タカって呼んで」って言われた','タカって呼んでほしくない','友達をタカって呼んで']){
  assert.equal(mergeFanProfile({},[row(text)]).nickname,undefined);
 }
});
test('本人のおすすめ店だけを根拠付きで記録し返信へ渡す',()=>{const auto_profile=mergeFanProfile({},[row('おすすめのお店は渋谷のつじ田。何系が好き？')]);assert.equal(auto_profile.recommended_shops.value,'渋谷のつじ田');assert.equal(fanReplyContext({auto_profile}).preferences.recommended_shops.value,'渋谷のつじ田');assert.equal(mergeFanProfile({},[row('おすすめのお店はどこ？')]).recommended_shops,undefined);assert.equal(mergeFanProfile({},[row('友達のおすすめのお店はつじ田')]).recommended_shops,undefined);});
test('変更案を採用し、案なしの変更依頼では停止し、新しい希望で再開する',()=>{let auto_profile=mergeFanProfile({},[row('あだ名はたっくんがいい')]);assert.equal(profileNickname({auto_profile,manual_nickname:'たかっち'},'taka'),'たっくん');auto_profile=mergeFanProfile(auto_profile,[row('あだ名は違うのがいい','2026-10-11T00:00:00Z')]);assert.equal(profileNickname({auto_profile},'taka'),'');auto_profile=mergeFanProfile(auto_profile,[row('呼び名をたかちゃんにして','2026-10-12T00:00:00Z')]);assert.equal(profileNickname({auto_profile},'taka'),'たかちゃん');auto_profile=mergeFanProfile(auto_profile,[row('あだ名はたっくんがいい')]);assert.equal(profileNickname({auto_profile},'taka'),'たかちゃん');});
test('好みの発言と質問を分け、保存時の改行表現と絵文字を扱う',()=>{const p=mergeFanProfile({},[row('たか、って呼んでくれると嬉しいな〜🥰\\n好きな食べ物はハンバーグ🥰\\nはなこちゃんは？')]);assert.equal(p.nickname.value,'たか');assert.match(p.foods.value,/ハンバーグ/);assert.equal(mergeFanProfile({},[row('キャベツが好きよ❤️あなたもね')]).vegetables.value,'キャベツ');assert.equal(mergeFanProfile({},[row('キャベツが好き？')]).vegetables,undefined);});
test('日本語の発言がある場合だけ日本語の候補を作り外国語・絵文字・不明は作らない',()=>{for(const text of ['Hello','你好','😊💕','123'])assert.equal(profileNickname({auto_profile:mergeFanProfile({},[row(text)])},'taka123'),'');assert.equal(profileNickname({auto_profile:mergeFanProfile({},[row('こんにちは')])},'taka123'),'たかっち');assert.equal(profileNickname({auto_profile:mergeFanProfile({},[row('Hello','2026-10-11T00:00:00Z'),row('こんにちは')])},'taka123'),'');assert.equal(profileNickname({},'taka123'),'');});
test('呼び名の希望を優先し、手書き編集を残し、拒否・停止・不適切な名を除外する',()=>{const auto_profile=mergeFanProfile({},[row('たかちゃんって呼んでね')]);assert.equal(profileNickname({auto_profile},'taka123'),'たかちゃん');assert.equal(profileNickname({auto_profile,manual_nickname:'たっくん'},'taka123'),'たかちゃん');assert.equal(profileNickname({auto_profile:{nickname_language:{value:'ja'}}},'taka123'),'たかっち');assert.equal(profileNickname({nickname_enabled:false},'taka123'),'');assert.equal(profileNickname({auto_profile:mergeFanProfile(auto_profile,[row('あだ名はやめて')])},'taka123'),'');assert.equal(safeNickname('エロおじ'),false);assert.equal(profileNickname({},'123456'),'');});
test('明示的な好み・年齢・住まいを根拠付きで記録する',()=>{const p=mergeFanProfile({},[row('好きな野菜はトマト。好きな食べ物はラーメン。私は大阪に住んでいます。私は30歳です')]);assert.equal(p.vegetables.value,'トマト');assert.equal(p.foods.value,'ラーメン');assert.equal(p.place.value,'大阪');assert.equal(p.age.value,'30歳');assert.equal(p.foods.source_id,'c1');});
test('質問・他人・推測・住所・主人の返信を記録しない',()=>{for(const text of ['好きな野菜は何？','友達は30歳です','私は東京に住んでるかもしれない','私は渋谷1丁目に住んでいます'])assert.deepEqual(Object.fromEntries(Object.entries(mergeFanProfile({},[row(text)])).filter(([key])=>key!=='nickname_language')),{});assert.deepEqual(mergeFanProfile({},[{...row('好きな食べ物は寿司'),is_owner:true}]),{});});
test('新しい発言を優先し備考は明示的な許可がある場合だけ生成へ渡す',()=>{const auto_profile=mergeFanProfile({},[row('好きな食べ物は寿司','2026-10-11T00:00:00Z'),row('好きな食べ物はラーメン')]);assert.equal(auto_profile.foods.value,'寿司');auto_profile.age={value:'30歳'};auto_profile.place={value:'大阪'};const p={auto_profile,manual_notes:'備考',use_notes:false};assert.equal(fanReplyContext(p).owner_notes,'');assert.equal(fanReplyContext({...p,use_notes:true}).owner_notes,'備考');assert.equal(fanReplyContext(p).preferences.age,undefined);assert.equal(fanReplyContext(p).preferences.place,undefined);});




