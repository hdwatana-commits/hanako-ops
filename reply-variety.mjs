// Account-wide samples supply style signals only, never another person's facts.
const reactionPatterns=[
 {name:'嬉しい・うれしいで気持ちをまとめる',pattern:/嬉し|うれし/u},
 {name:'照れ・ドキドキで返す',pattern:/照れ|ドキドキ|どきどき/u},
 {name:'想像して反応する',pattern:/想像|妄想/u},
 {name:'心が温まる・ほどけるという抽象的な感想',pattern:/(?:心|気持ち|疲れ).{0,10}(?:あたた|温ま|ほどけ|ふわっ)/u},
 {name:'定型的な褒め返し',pattern:/かわいいね|可愛いね|えらいな|偉いな/u}
];
const openingPatterns=[/^(?:ふふ|えへへ|あひっ)/u,/^そう言って(?:もら|くれ)/u,/^そんな(?:ふうに|こと)?言われ/u];
const words=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/https?:\/\/\S+/gu,'').replace(/[^\p{Letter}\p{Number}]/gu,'');
const texts=values=>values.filter(x=>typeof x==='string'&&x.trim());
// Threads only. Compare distinctive clauses, not just the last particle or the
// entire response. A changed opening, nickname or emoji must not hide a refrain.
const threadReactionFamilies=[
 ['相手をずるいと評する締め',/(?:ずる|ズル|狡)っ?(?:い|イ)?(?:お?人|ひと|ヒト|やつ|ヤツ|子|お?方|男)(?:です|だ|なん|じゃ|なんだ)?[よねなぁあーもっ]*$|(?:ずるい|ズルい|ズルイ|狡い)(?:です|んだ|じゃん|って|でしょ)?[よねなぁあーもっ]*$/u],
 ['名前に「ったら」「ってば」を付けてからかう段落',/(?:ったら|ってば).{0,30}(?:ばっ?かり|いじわる|意地悪|そんな|言って)/u],
 ['頭が真っ白・何も考えられない反応',/(?:頭|あたま)(?:の[中なか]+)?(?:が|は|も)?(?:まっ?白|真っ?白|まっしろ|いっぱい)|何も考えられなく/u],
 ['胸がいっぱいになる反応',/(?:胸|むね)(?:の中)?(?:が|は|も)?いっぱい/u],
 ['どうしていいか分からない反応',/どう(?:して|したら)(?:いい|良い)(?:の)?か(?:わ|分)か?ん?な/u],
 ['「そんなことを言われたら」から照れる展開',/そんな.{0,28}(?:言われ|言ってくれ|言ってもら|いわれ).{0,28}(?:ちゃう|はずかし|恥ずかし|照れ|ドキドキ)/u]
];
function threadPhraseKey(value){
 return words(value).replace(/(?:笑|w+|[ぁあぃぅぇぉー]+)$/u,'');
}
function threadAnswerParts(value){
 return String(value||'').replace(/https?:\/\/\S+/gu,'').split(/\n+|(?<=[。！？!?])\s*/u)
  .map(t=>t.trim()).filter(t=>words(t));
}
export function threadReplyGuard(replies=[],comment=''){
 const recent=texts(replies).slice(-8);
 const samples=recent.map(threadAnswerParts);
 const matches=(parts,pattern)=>parts.some(part=>pattern.test(threadPhraseKey(part)));
 const active=threadReactionFamilies.filter(([,pattern],i)=>{
  // One use is enough for a distinctive catchphrase. More ordinary reactions
  // count only when they recur in a short window.
  const limit=i===0?8:4;
  return samples.slice(-limit).filter(parts=>matches(parts,pattern)).length>=(i===0?1:2);
 });
 const answering=/[?？]|教えて|どこ|どれ|何|いつ|どうして|なぜ/u.test(comment);
 const endingKey=(parts,compact=false)=>{
  const last=threadPhraseKey(parts.at(-1));
  if(!last||/^(?:どうも|今日も|いつも|こちらこそ|ほんとに|本当に)?(?:ありがとう|おはよう|おやすみ|おつかれ|お疲れ|thanks|thankyou)/u.test(last))return '';
  const japanese=/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(last);
  if(compact)return parts.length>1&&[...last].length>=(japanese?6:15)?last:'';
  const size=japanese?12:26;
  return [...last].length>=size?[...last].slice(-size).join(''):'';
 };
 const endings=samples.map(parts=>endingKey(parts)).filter(Boolean);
 const closers=samples.slice(-4).map(parts=>endingKey(parts,true)).filter(Boolean);
 const duplicates=values=>values.filter((key,i)=>values.indexOf(key)!==i);
 const repeatedEndings=new Set([...duplicates(endings),...duplicates(closers)]);
 const issue=value=>{
  const parts=threadAnswerParts(value);
  const family=active.find(([,pattern])=>matches(parts,pattern));
  if(family)return family[0];
  // Don't penalize direct answers with the same fact or a required link.
  if((!answering||parts.length>1)&&endings.includes(endingKey(parts)))return '同じ長い締めフレーズ';
  if(repeatedEndings.has(endingKey(parts,true)))return '同じ締めの一言';
  return '';
 };
 const clean=value=>{
  if(typeof value!=='string')return value;
  // Reduce the repeated examples shown to the model. Preserve the fan's words,
  // answers, questions, and product links. Never mutate the saved conversation.
  return value.split(/\n+|(?<=[。！？!?])\s*/u).filter(line=>{
   if(/[?？]|https?:\/\//iu.test(line))return true;
   const parts=threadAnswerParts(line);
   return !repeatedEndings.has(threadPhraseKey(line))&&!repeatedEndings.has(endingKey(parts))
    &&!active.some(([,pattern])=>matches(parts,pattern));
  }).join('\n').trim();
 };
 const salvage=value=>{
  if(answering||!issue(value)||/https?:\/\/|[?？]/iu.test(value))return '';
  const parts=String(value).trim().split(/\n+|(?<=[。！？!])\s*/u).filter(x=>words(x));
  const last=parts.pop();
  if(!parts.length||!last||!active.some(([,pattern])=>matches([last],pattern)))return '';
  const first=parts.join('\n').trim();
  if(issue(first)||[...words(first)].length<5||/(?:[、,：:…]|けど|から|なので|たら|とか|って)$/u.test(first))return '';
  return first;
 };
 return {
  avoid:[...active.map(([name])=>name),...(repeatedEndings.size?['過去に繰り返した長い締めフレーズ']:[])],
  issue,clean,salvage
 };
}
export function replyVarietyContext(comment,samePerson=[],accountRecent=[],platform='threads'){
 const personal=texts(samePerson).slice(-6),account=texts(accountRecent).slice(-12);
 const frequent=pattern=>personal.slice(-3).filter(x=>pattern.test(x)).length>=2||account.filter(x=>pattern.test(x)).length>=3;
 return {
  avoid_reactions:reactionPatterns.filter(x=>frequent(x.pattern)).map(x=>x.name),
  avoid_openings:openingPatterns.filter(frequent).map(x=>x.source),
  recent_lengths:personal.slice(-3).map(x=>[...x].length),
  prefer_no_question:platform==='instagram'||(personal.length>=2&&personal.slice(-2).every(x=>/[?？]/u.test(x))),
  answer_first:/[?？]|教えて|どこ|どれ|何|いつ|どうして|なぜ/u.test(String(comment||'')),
  compact_reaction:[...String(comment||'')].length<=30&&!/[?？]/u.test(String(comment||''))
 };
}
export function repeatedReplyPattern(text,context){
 const value=String(text||'');
 if([...words(value)].length<12)return false;
 return reactionPatterns.some(x=>context?.avoid_reactions?.includes(x.name)&&x.pattern.test(value))||
  openingPatterns.some(x=>context?.avoid_openings?.includes(x.source)&&x.test(value.trim()));
}
export const REPLY_VARIETY_PROMPT=`
【最優先：単調な返し方を変える】
reply_variety_contextは同じ相手とアカウント全体の最近の返信から集めた表現の傾向であり、他人との出来事や好みではない。avoid_reactionsとavoid_openingsにある反応・書き出しは今回は使わず、同義語に置き換えるだけの同じ型も避ける。該当しない普通のお礼や、質問に答えるための作品名・好み等の事実まで変更しない。
相手の言葉を長く言い直して『って言ってくれてありがとう→嬉しい・照れる→♡』に毎回当てはめない。具体的な質問への答え、相手の発見への感想、短い喜び、内容に合う小さな冗談、話題に合う確定済みの好みの共有から、今回必要なものを選ぶ。すべてを詰めず、一言だけで十分なら短く終える。可愛さや恋愛の反応で内容を置き換えない。
recent_lengthsと同じ長さを埋める必要はなく、短い一言・必要な説明・余韻のある締めを内容に合わせて使い分ける。compact_reactionなら無理に話を膨らませない。prefer_no_questionなら今回は原則質問を足さず、相手の新しい質問には先に答える。会話を続ける目的で回答済みの質問・同じ二択・毎回の好み確認を繰り返さない。Instagramは質問なしの1回の返答で完結させる。
話題が停滞しているときだけ実際の会話から自然な接点のある別の話題へ移り、新しい質問や相談の途中で急に脱線しない。絵文字や語尾だけを変えた同じ文を繰り返さない。毎回ハートで締める必要はない。誤字・未確認の体験・過剰な内輪感を作って自然さを演出しない。
reply_retry_feedbackがある場合は、破棄された候補にその問題があった。今回の質問への回答と確定した事実を保ったまま、反応・構成を選び直す。元の投稿を別の話題へ変える指示ではない。
【最優先：読みやすい改行】
返信が2文以上なら文の区切りで実際に改行する。共感から回答、回答から案内へ切り替わる箇所も自然な段落にする。短い1文はそのままでよい。空行は必要な箇所に1つまで。文・単語・URLの途中を文字数だけで折り返さず、改行を文字列の\\nとして出力しない。同じ言語で自然な文に整える。
`;
