const learningTopics=[['food','食べ物の話','食べ物|料理|ラーメン|カレー|野菜','food|cooking|ramen|vegetables'],['music','音楽の話','音楽|ピアノ|曲','music|piano'],['games','ゲームの話','ゲーム|スプラトゥーン|ゼルダ|ドラクエ','games|gaming'],['anime','アニメ・コスプレの話','アニメ|コスプレ','anime|cosplay'],['travel','旅行・街歩きの話','旅行|街歩き|散歩|ディズニー','travel|travelling|traveling|disney'],['fashion','服・コーデの話','ファッション|コーデ|洋服|服','fashion|outfits'],['pets','ペットの話','ペット|猫|犬','pets|cats|dogs'],['photos','写真の話','写真|撮影','photos|photography']];
const learningStyleLabels={register:{polite:'丁寧な口調',casual:'くだけた口調'},length:{short:'短い返信',detailed:'詳しい返信'},questions:{avoid:'質問を控える',allow:'自然な質問を歓迎'},repetition:{avoid:'回答済みの質問を繰り返さない'},personal:{avoid:'個人情報を尋ねない'},note:{avoid:'noteの案内を控える',allow:'noteの紹介を希望'},instagram:{avoid:'Instagramの案内を控える',allow:'Instagramの紹介を希望'},promotion:{avoid:'営業・購入案内を控える',allow:'自然な記事案内を希望'}};
const learningValid=(key,value)=>typeof key==='string'&&(key.startsWith('topic:')?learningTopics.some(t=>'topic:'+t[0]===key)&&['like','avoid'].includes(value):Boolean(learningStyleLabels[key]?.[value]));
const learningDate=x=>Date.parse(x||'')||0;

export function learnFanPreferences(previous={},rows=[]){
 const byKey=new Map((Array.isArray(previous.items)?previous.items:[]).filter(x=>x&&learningValid(x.key,x.value)).map(x=>[x.key,{...x}]));
 const put=(row,key,value)=>{if(!learningValid(key,value))return;const old=byKey.get(key);if(old&&learningDate(old.at)>learningDate(row.commented_at))return;const topic=learningTopics.find(t=>'topic:'+t[0]===key);byKey.set(key,{key,value,label:topic?topic[1]:learningStyleLabels[key][value],source_id:row.comment_id,quote:String(row.comment_text||'').slice(0,240),at:row.commented_at||'',kind:'本人の明示的な希望・反応'});};
 for(const row of [...rows].sort((a,b)=>learningDate(a.commented_at)-learningDate(b.commented_at))){
  if(row.is_owner||!row.comment_id)continue;
  const text=String(row.comment_text||'').normalize('NFKC').replace(/\\n/g,'\n');
  if(/(?:例えば|もしも|だったら|友達|友人|彼氏|彼女|家族が|かもしれ)/u.test(text))continue;
  const casual=/敬語.{0,12}(?:やめて|いらない|不要|使わない|しない)|タメ口(?:で|がいい)|くだけた.{0,8}(?:話して|口調)|(?:use|speak).{0,8}(?:casual|informal)/iu.test(text);
  if(casual)put(row,'register','casual');else if(/敬語(?:で(?:話して|返信して|お願い)|がいい|にして)|丁寧(?:語で|な口調で|に).{0,8}(?:話して|返信|お願い)/u.test(text))put(row,'register','polite');
  if(/(?:返信|返事|文章).{0,10}(?:短く|短め|簡潔|長すぎ)|短く(?:して|お願い|答えて)/u.test(text))put(row,'length','short');else if(/もっと詳しく|(?:返信|返事|説明).{0,10}(?:詳しく|詳しめ|具体的に)|詳しく(?:教えて|お願い)/u.test(text))put(row,'length','detailed');
  if(/(?:keep|make).{0,15}(?:replies|responses|answers).{0,8}short|shorter (?:replies|responses|answers)/iu.test(text))put(row,'length','short');
  if(/stop asking questions|don't ask (?:so many|more) questions/iu.test(text))put(row,'questions','avoid');
  if(/質問.{0,12}(?:やめて|しないで|苦手|嫌)|(?:もう|あまり).{0,8}聞かないで/u.test(text))put(row,'questions','avoid');else if(/質問.{0,8}(?:してほしい|していい|してね|歓迎)/u.test(text))put(row,'questions','allow');
  if(/同じ.{0,12}(?:こと|質問).{0,15}(?:何回|何度|聞かないで|繰り返さないで)/u.test(text))put(row,'repetition','avoid');
  if(/(?:住所|住んでる場所|個人情報|勤務先|連絡先).{0,10}(?:聞かないで|尋ねないで|内緒|教えたくない)/u.test(text))put(row,'personal','avoid');
  const noSales=/(?:宣伝|営業|売り込み|購入案内).{0,12}(?:やめて|しないで|いらない|不要|苦手|嫌)|(?:宣伝|営業)ばかり|(?:note|ノート|記事|インスタ|instagram).{0,10}(?:案内|紹介).{0,8}(?:やめて|しないで|不要|いらない)|stop (?:promoting|advertising|selling)|don't (?:promote|advertise)/iu.test(text);
  const salesOkay=/(?:宣伝|営業|記事案内).{0,12}(?:していい|してね|歓迎|お願い)/u.test(text);
  const note=/note|ノート|記事/iu.test(text),instagram=/instagram|インスタ/iu.test(text);
  if(noSales||salesOkay)put(row,note&&!instagram?'note':instagram&&!note?'instagram':'promotion',noSales?'avoid':'allow');
  for(const [key,,pattern,en] of learningTopics){
   if(/だったけど|でしたが|以前は|昔は|前は|らしい|だそう/u.test(text))continue;
   const gap='(?:の話(?:題)?(?:してると|していると|をしてると|をしていると)?|について話すの|聴くの|観るの|見るの)?(?:は|が|も)?\\s*(?:とても|すごく|めっちゃ|大)?';
   const avoid=new RegExp('(?:'+pattern+')'+gap+'(?:苦手|嫌い|やめて|しないで|聞かないで|好きじゃない|好きではない|楽しくない)','u');
   const like=new RegExp('(?:'+pattern+')'+gap+'(?:好き|楽しい|嬉しい|うれしい)','u');
   if(/嫌いじゃない|嫌いではない|苦手じゃない|苦手ではない/u.test(text))continue;
   if((!/[?？]/u.test(text)||/やめて|しないで|聞かないで/u.test(text))&&avoid.test(text))put(row,'topic:'+key,'avoid');
   else if(!/[?？]|好きじゃ|好きでは|楽しくない|(?:ハナ|はな|あなた|君)(?:は|が).{0,12}好き/u.test(text)&&like.test(text))put(row,'topic:'+key,'like');
   if(!/[?？]/u.test(text)){if(new RegExp('\\bi (?:really )?(?:like|love|enjoy) (?:talking about )?(?:'+en+')\\b','iu').test(text))put(row,'topic:'+key,'like');else if(new RegExp("\\bi (?:don't like|do not like|dislike|hate) (?:talking about )?(?:"+en+')\\b','iu').test(text))put(row,'topic:'+key,'avoid');}
  }
  if(/その話(?:題)?(?:は|が|も)?(?:好き|楽しい|嬉しい|苦手|嫌い)|その話(?:題)?(?:は)?やめて/u.test(text)&&typeof row.owner_reply_context==='string'){
   const matches=learningTopics.filter(t=>new RegExp(t[2]+'|\\b(?:'+t[3]+')\\b','iu').test(row.owner_reply_context));
   if(matches.length===1)put(row,'topic:'+matches[0][0],/苦手|嫌い|やめて/u.test(text)?'avoid':'like');
  }
 }
 return {version:1,items:[...byKey.values()].slice(0,40)};
}

export function fanPreferences(profile){
 const raw=profile?.auto_profile?.conversation_preferences?.items;
 const items=(Array.isArray(raw)?raw:[]).filter(x=>x&&learningValid(x.key,x.value)).map(x=>({...x,label:x.key.startsWith('topic:')?learningTopics.find(t=>'topic:'+t[0]===x.key)[1]:learningStyleLabels[x.key][x.value]}));
 const value=key=>items.find(x=>x.key===key)?.value;
 return {liked_topics:items.filter(x=>x.key.startsWith('topic:')&&x.value==='like').map(x=>x.label),avoided_topics:items.filter(x=>x.key.startsWith('topic:')&&x.value==='avoid').map(x=>x.label),preferred_register:value('register')==='polite'?'polite':value('register')==='casual'?'friendly_casual':null,preferred_length:value('length')||null,avoid_questions:value('questions')==='avoid',avoid_personal_questions:value('personal')==='avoid',avoid_repeated_questions:value('repetition')==='avoid',avoid_note_promotion:(value('note')||value('promotion'))==='avoid',avoid_instagram_promotion:(value('instagram')||value('promotion'))==='avoid'};
}

export function fanPreferenceSummaries(learned){
 const items=learned.items||[],summarize=negative=>{const selected=items.filter(x=>negative?(x.value==='avoid'):(x.value!=='avoid'));if(!selected.length)return null;const latest=[...selected].sort((a,b)=>learningDate(b.at)-learningDate(a.at))[0];return {value:selected.map(x=>x.label).join(' ／ '),source_id:latest.source_id,quote:latest.quote,at:latest.at,evidence:selected.map(x=>({label:x.label,quote:x.quote,source_id:x.source_id,at:x.at})),kind:'本人の明示的な反応を整理（後から更新可）'};};
 return {enjoys:summarize(false),avoids:summarize(true)};
}
