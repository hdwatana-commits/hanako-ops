import {learnFanPreferences,fanPreferences,fanPreferenceSummaries} from './fan-learning.mjs?v=2';
export const FAN_PROFILE_FIELDS={foods:'好きな食べ物',vegetables:'好きな野菜',recommended_shops:'おすすめのお店',hobbies:'趣味・好きな話題',music:'好きな音楽・楽器',pets:'本人が話したペット',birthday:'本人が話した誕生日（月日）',enjoys:'喜ぶ話題・接し方（明示された反応）',avoids:'避けたい話題・接し方（明示された反応）',place:'本人が話した地域',age:'本人が話した年齢',character:'本人が話した性格',style:'本人が希望する会話・距離感',conversation_notes:'履歴からの会話メモ'};
export function safeNickname(value){return typeof value==='string'&&/^[\p{L}\p{M}ー・]{2,20}$/u.test(value)&&!/(?:エロ|変態|奴隷|おじ|おば|童貞|処女|豚|ブス|バカ|馬鹿|会い|電話|sex|fuck|slave)/i.test(value);}
export function japaneseUsername(value){
 const stem=String(value||'').split(/[._]/)[0].replace(/\d+$/,'').toLowerCase();
 if(!/^[a-z]{2,12}$/.test(stem))return '';
 const common={john:'ジョン',mike:'マイク',tom:'トム',alex:'アレックス',jack:'ジャック',james:'ジェームズ',bob:'ボブ',chris:'クリス'};
 if(common[stem])return common[stem];
 const kana={shi:'し',chi:'ち',tsu:'つ',fu:'ふ',ji:'じ',sha:'しゃ',shu:'しゅ',sho:'しょ',cha:'ちゃ',chu:'ちゅ',cho:'ちょ',ja:'じゃ',ju:'じゅ',jo:'じょ'};
 const vowels='aiueo';
 for(const [consonant,row] of Object.entries({k:'かきくけこ',s:'さしくせそ',t:'たちつてと',n:'なにぬねの',h:'はひふへほ',m:'まみむめも',r:'らりるれろ',g:'がぎぐげご',z:'ざじずぜぞ',d:'だぢづでど',b:'ばびぶべぼ',p:'ぱぴぷぺぽ'}))for(let i=0;i<5;i++)kana[consonant+vowels[i]]=row[i];
 for(const [prefix,base] of Object.entries({ky:'き',gy:'ぎ',ny:'に',hy:'ひ',by:'び',py:'ぴ',my:'み',ry:'り'}))for(const [v,small] of Object.entries({a:'ゃ',u:'ゅ',o:'ょ'}))kana[prefix+v]=base+small;
 Object.assign(kana,{a:'あ',i:'い',u:'う',e:'え',o:'お',ya:'や',yu:'ゆ',yo:'よ',wa:'わ',wo:'を'});
 let remaining=stem,out='';const keys=Object.keys(kana).sort((a,b)=>b.length-a.length);
 while(remaining){
  if(remaining[0]==='n'&&(remaining.length===1||!/^[aiueoy]/.test(remaining[1]))){out+='ん';remaining=remaining.slice(1);continue;}
  if(remaining[0]===remaining[1]&&/^[kstpgbzdhfmr]$/.test(remaining[0])){out+='っ';remaining=remaining.slice(1);continue;}
  const key=keys.find(k=>remaining.startsWith(k));if(!key)return '';out+=kana[key];remaining=remaining.slice(key.length);
 }
 return out;
}
export function profileNickname(profile,username){
 if(profile?.nickname_enabled===false||profile?.auto_profile?.nickname_stop?.value)return '';
 const named=profile?.auto_profile?.nickname?.value||profile?.manual_nickname;
 if(safeNickname(named))return named;
 if(profile?.auto_profile?.nickname_language?.value!=='ja')return '';
 const reading=japaneseUsername(username);
 return reading&&safeNickname(reading+'っち')?reading+'っち':'';
}
function directNicknameAnswer(text){
 // Keep the first sentence's terminator: dropping '?' turns a question into a name.
 const first=text.trimStart().match(/^([^。！？!?\r\n]*)([。！？!?\r\n]|$)/u);
 const answer=first?.[1].trim()||'';
 if(!answer||/[?？]/u.test(first?.[2]||'')||/(?:なんでも|何でも|おまかせ|任せる|秘密|内緒|どっち|好きに|そのまま|普通|呼ば|やめ|いら|不要|嫌|なし|ありがとう|こんにちは|おはよう|こんばんは|はじめまして|初めまして|おやすみ|おめでとう|よろしく|仲良く|してください|そうです)|(?:が|は|を).{0,8}(?:好き|食べ|見て|聴|欲し)/u.test(answer))return null;
 const match=answer.match(/^[「『"]?([\p{L}\p{M}ー・]{2,20}?)[」』"]?(?:で(?:いい|良い)(?:よ|です)?|でお願い(?:します)?|です|だよ)?[\s\p{Extended_Pictographic}\uFE0F]*$/u);
 if(!match)return null;
 // A reply to a naming question can still be an impression, another question or a request.
 // Apply this only to implicit answers; an explicit "Xって呼んで" remains authoritative.
 const name=match[1];
 if(/(?:本当|ほんと|女の子|男の子|あなた|貴方|可愛い|かわいい|カワイイ|可愛すぎ|かわいすぎ|綺麗|きれい|キレイ|美しい|美人|素敵|ステキ|セクシー|嬉し|うれし|楽し|たのし|悲し|寂し|さみし|お疲れ|おつかれ|最高|上手|素晴らし|大好き|好きです|好きだ|いいね|良いね|いい感じ|良い感じ|似合|教えて|おしえて|知りたい|聞きたい|見たい|見せて|送って|答えて|聞かせて|話して|話したい|お話し|連絡|お願い|気にな|どういう|どうして|なんで|なぜ|どなた|何者)|^(?:とても|すごく|めっちゃ|なんか|ちょっと|やっぱり|もっと)|(?:これ|それ|あれ|どれ)(?:は|が|を)|(?:私|僕|俺|自分)(?:は|が|を|の)|(?:ですか|ますか|なの|なんだ|だね|だな|よね|でしょう|だっけ|かしら|しました|してます|しています|している|してる|してください|してね|してよ|ほしい|欲しい)$/u.test(name)||/^(?:はい|いいえ|うん|いい|良い|了解|なるほど|どうも|beautiful|gorgeous|cute|nice|good|cool|hello|thanks|thankyou|please|yes|no|okay|sure|lovely|wonderful)$/iu.test(name))return null;
 return match;
}
export function mergeFanProfile(previous={},rows=[],{nicknameOnly=false}={}){
 const result={...previous};
 // Recheck an old automatic extraction only when its original naming-answer context is available.
 // Clear it before replaying the rows so an older, valid requested name can be restored.
 const oldName=previous.nickname;
 const source=oldName?.source_id&&rows.find(r=>!r.is_owner&&r.comment_id===oldName.source_id&&r.nickname_reply_to_question===true);
 if(source){
  const rechecked=mergeFanProfile({},[source],{nicknameOnly:true});
  if(rechecked.nickname?.value!==oldName.value){
   delete result.nickname;
   if(result.nickname_stop?.source_id===source.comment_id&&result.nickname_stop.value===false)delete result.nickname_stop;
  }
 }
 for(const r of [...rows].sort((a,b)=>String(a.commented_at).localeCompare(String(b.commented_at)))){
  if(r.is_owner||!r.comment_id)continue;
  const text=String(r.comment_text||'').normalize('NFKC').replace(/\\n/g,'\n');
  const languageText=text.replace(/https?:\/\/\S+|@[a-zA-Z0-9._]+/g,'');
  if(!nicknameOnly&&/[\p{L}]/u.test(languageText)&&(!result.nickname_language?.at||result.nickname_language.at<=(r.commented_at||'')))result.nickname_language={value:/[\u3041-\u3096\u30A1-\u30FA]/u.test(languageText)?'ja':'other',at:r.commented_at||''};
  const nickAt=r.commented_at||'';
  const recentNickname=!result.nickname?.at||result.nickname.at<=nickAt;
  const recentStop=!result.nickname_stop?.at||result.nickname_stop.at<=nickAt;
  const wantsChange=/(?:あだ名|呼び名|呼び方|名前).{0,16}(?:やめて|呼ばない|違う|変えて|変更|別の)|呼ばないで|(?:あだ名|呼び名|名前).{0,4}(?:呼ばなくて|使わなくて)(?:も)?(?:良い|いい)|(?:あだ名|呼び名|名前)(?:は|を)?(?:不要|いらない)/.test(text);
  // A direct answer may be followed by a separate greeting; it is not part of the name.
  const nicknameAnswer=r.nickname_reply_to_question===true&&!wantsChange?directNicknameAnswer(text):null;
  const nickname=nicknameAnswer||text.match(/(?:^|[。！？!?、,\n])\s*(?:(?:じゃあ|これからは|今度から|今後は|よかったら|できれば)[、,]?\s*)?(?:(?:私|僕|俺|自分)(?:のこと)?(?:を|は)\s*)?[「『"]?([\p{L}\p{M}ー・]{2,20})[」』"]?\s*[、,]?\s*(?:って|と)\s*呼んで(?:ください(?:ね)?|ほしい(?:な|です)?|くれると(?:嬉しい|うれしい)な?|くれたら(?:嬉しい|うれしい)な?|もらえますか|もらえる|くれる|ね|よ)?(?=$|[。！？!?、,\s~〜\p{Extended_Pictographic}])/u)
    ||text.match(/(?:^|[。！？!?、,\n])\s*(?:(?:私|僕|俺|自分)の)?(?:あだ名|呼び名|呼び方|名前)(?:は|を)\s*[「『]?([\p{L}\p{M}ー・]{2,20})[」』]?(?:がいい|にして(?:ほしい|ください|ね)?|に変えて(?:ほしい|ください|ね)?|に変更して)(?=$|[。！？!?、,\s~〜\p{Extended_Pictographic}])/u)
    ||text.match(/(?:^|[.!?\n])\s*(?:(?:from now on|actually),?\s+)?(?:please\s+)?call me\s+["“]?([\p{L}\p{M}]{2,20})["”]?(?:,?\s+please)?(?=$|[.!?\n\p{Extended_Pictographic}])/iu);
  if(wantsChange&&recentStop)result.nickname_stop={value:true,at:nickAt,source_id:r.comment_id};
  if(nickname&&!/^(?:違う.*|別の.*|ほかの.*|他の.*|なし|無し|普通)$/.test(nickname[1])&&!/^(?:友達|友人|弟|妹|兄|姉|彼氏|彼女|あの人|子供|子ども|うちの).*(?:を|は)/u.test(nickname[1])&&safeNickname(nickname[1])&&recentNickname&&recentStop){result.nickname={value:nickname[1],at:nickAt,source_id:r.comment_id,quote:text.slice(0,160)};result.nickname_stop={value:false,at:nickAt,source_id:r.comment_id};}
  if(nicknameOnly)continue;
  // Only direct first-person declarations; questions and conjecture are not facts.
  const factsText=text.replace(/[^。！？!?\n]*[?？]/g,'');
  if(/(?:じゃない|ではない|だったら|かもしれ|例えば|友達|妻|夫|彼女|彼氏)/.test(factsText))continue;
  const birthJa=factsText.match(/(?:^|[。！!\n])\s*(?:(?:私|僕|俺|自分)の)?誕生日(?:は|が)\s*(\d{1,2})月\s*(\d{1,2})日(?=$|[。！!\n\s]|です|だよ|なんだ)/u);
  const birthEn=factsText.match(/(?:^|[.!\n])\s*my birthday is\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2})(?:st|nd|rd|th)?(?=$|[,.!\n\s])/iu);
  if((birthJa||birthEn)&&!/(?:誕生日|birthday).{0,40}(?:じゃなく|ではなく|ではありません|じゃありません|isn't|is not)/iu.test(factsText)){
   const month=birthJa?Number(birthJa[1]):['january','february','march','april','may','june','july','august','september','october','november','december'].indexOf(birthEn[1].toLowerCase())+1;
   const day=Number((birthJa||birthEn)[2]),date=new Date(Date.UTC(2000,month-1,day)),at=r.commented_at||'';
   if(month>=1&&month<=12&&day>=1&&date.getUTCMonth()===month-1&&date.getUTCDate()===day&&(!result.birthday?.at||result.birthday.at<=at))result.birthday={value:month+'月'+day+'日',month,day,source_id:r.comment_id,quote:(birthJa||birthEn)[0].trim(),at,kind:'本人が任意に話した月日（年齢は推測しない）'};
  }
  const checks={
   hobbies:/(?:^|[。！!\n])\s*(?:(?:私の|僕の|俺の)?(?:趣味|好きなアニメ|好きな映画|好きなゲーム)(?:は|が)|my (?:hobby|favou?rite (?:anime|movie|game)) is)\s*([^。！!\n.]{1,80})/i,
   music:/(?:^|[。！!\n])\s*(?:(?:私の|僕の|俺の)?好きな(?:音楽|曲|歌手|楽器)(?:は|が)|my favou?rite (?:music|song|singer|instrument) is)\s*([^。！!\n.]{1,80})/i,
   pets:/(?:私は|僕は|俺は|うちは|うちでは)\s*([^。！!\n]{0,50}?(?:犬|猫|インコ|うさぎ|ハムスター|ネコ|いぬ|ねこ))を飼って(?:います|る)/,
   recommended_shops:/(?:^|[。！!\n])\s*(?:(?:私の|僕の|俺の)?(?:おすすめ|お勧め|オススメ)(?:のお店|の店|のレストラン)(?:は|なら)|my recommended (?:restaurant|shop) is)\s*([^。！!\n.]{2,80})/i,
   foods:/(?:^|[。！!\n])\s*(?:(?:私は|僕は|俺は|自分は|私の|僕の|俺の)?好きな食べ物(?:は|が)|my favou?rite food is)\s*([^。！!\n.]{1,60})/i,
   vegetables:/(?:^|[。！!\n])\s*(?:(?:私は|僕は|俺は|自分は|私の|僕の|俺の)?好きな野菜(?:は|が)|my favou?rite vegetable is)\s*([^。！!\n.]{1,60})/i,
   place:/(?:私は|僕は|俺は|自分は)\s*([^。！!\n]{1,25}?)(?:に住んで(?:います|る)|在住です)/,
   age:/(?:私は|僕は|俺は|自分は)\s*(\d{1,3})歳(?:です|だよ|になります)/,
   character:/(?:私は|僕は|俺は|自分は)\s*(人見知り|のんびり|せっかち|おしゃべり|マイペース|照れ屋|おっとり)(?:です|だよ|な性格)/,
   style:/(?:私は|僕は|俺は|自分は)\s*([^。！!\n]{1,60}?(?:話が好き|会話が好き|話は苦手|敬語がいい|タメ口がいい))/
  };
  for(const [key,re] of Object.entries(checks)){
   const m=factsText.match(re);if(!m)continue;
   if(['hobbies','music'].includes(key)&&/^(?:ある|あって|あります|あった|いっぱい|いくつ|いろいろ|色々|たくさん|ない|なく|何|なん|どれ|どん)/.test(m[1].trim()))continue;
   if(key==='age'&&(Number(m[1])<1||Number(m[1])>120))continue;
   if(key==='place'&&/\d|丁目|番地|号室|マンション|アパート/.test(m[1]))continue;
   const at=r.commented_at||'';if(result[key]?.at&&result[key].at>at)continue;
   result[key]={value:m[1].trim()+(key==='age'?'歳':''),source_id:r.comment_id,quote:text.slice(0,160),at,kind:'本人の発言（要確認）'};
  }
  if(!/(?:好きじゃ|好きでは|嫌い|苦手|好きな人|が好きらしい|が好きだそう)/.test(factsText))for(const [key,words] of Object.entries({vegetables:'トマト|キャベツ|にんじん|ニンジン|人参|きゅうり|キュウリ|なす|ナス|茄子|白菜|大根|ブロッコリー|ほうれん草|ピーマン|かぼちゃ|南瓜|玉ねぎ',foods:'ラーメン|ハンバーグ|餃子|チャーハン|寿司|カレー|パスタ|焼肉|うどん|そば|蕎麦'})){
   const re=new RegExp('('+words+')(?:[\\p{P}\\p{S}\\s]|は|が|も|大){0,12}好き','u');const m=factsText.match(re);if(!m)continue;
   const at=r.commented_at||'';if(result[key]?.at&&result[key].at>at)continue;
   result[key]={value:m[1],source_id:r.comment_id,quote:text.slice(0,160),at,kind:'本人の発言（要確認）'};
  }
 }
 if(!nicknameOnly){const retained=['foods','vegetables','recommended_shops','hobbies','music','style'].map(k=>previous[k]).filter(x=>x?.value&&x.source_id&&x.quote).map(x=>({comment_id:x.source_id,comment_text:x.quote,commented_at:x.at,is_owner:false}));const learned=learnFanPreferences(previous.conversation_preferences||{},[...retained,...rows]);if(learned.items.length||previous.conversation_preferences)result.conversation_preferences=learned;const summaries=fanPreferenceSummaries(learned);for(const key of ['enjoys','avoids']){if(summaries[key])result[key]=summaries[key];else delete result[key];}}
 return result;
}
export function fanReplyContext(profile){
 if(!profile)return null;
 // Age and residence stay in the owner dashboard, not in AI personalization.
 return {nickname:profileNickname(profile,profile.username),preferences:Object.fromEntries(['foods','vegetables','recommended_shops','hobbies','music','pets','style'].filter(k=>profile.auto_profile?.[k]?.value).map(k=>[k,{value:profile.auto_profile[k].value,kind:'本人の発言（要確認）'}])),conversation_preferences:fanPreferences(profile),owner_notes:profile.use_notes?profile.manual_notes||'':'',note_purchases:(profile.note_purchases||[]).filter(p=>['self_reported','confirmed'].includes(p.status)).slice(0,20).map(p=>({article_url:p.article_url,article_title:p.article_title,status:p.status}))};
}
