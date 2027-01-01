export const TONES = { calm: 'おだやか', friendly: '親しみやすい', energetic: '元気', cute: 'あざと可愛い', flirty: 'ほんのり思わせぶり' };
export function tooSimilarReply(reply,previous=[]) {
  const normalize=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/https?:\/\/\S+/g,'').replace(/[^\p{Letter}\p{Number}]/gu,'');
  const text=normalize(reply);
  if([...text].length<14)return false;
  const pairs=value=>{const chars=[...value],result=new Set();for(let i=0;i<chars.length-1;i++)result.add(chars[i]+chars[i+1]);return result;};
  return previous.some(value=>{
    const old=normalize(value);if(text===old)return true;
    if([...text].length<20||[...old].length<20)return false;
    const a=pairs(text),b=pairs(old),common=[...a].filter(p=>b.has(p)).length;
    return 2*common/(a.size+b.size)>=0.88;
  });
}
export function replyLanguageHint(value) {
  const text=String(value||'').normalize('NFKC').replace(/https?:\/\/\S+|@[\w.]+/g,'');
  if(isEmojiOnly(text))return 'unknown';
  if(/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text))return 'ja';
  for(const [name,pattern] of [['ko',/\p{Script=Hangul}/u],['cyrillic',/\p{Script=Cyrillic}/u],['arabic',/\p{Script=Arabic}/u],['thai',/\p{Script=Thai}/u],['devanagari',/\p{Script=Devanagari}/u]])if(pattern.test(text))return name;
  if(/你好|您好|谢谢|謝謝|漂亮|好看|喜欢|喜歡|爱你|愛你|早上好|晚上好|你的|你是|我想/u.test(text))return 'zh';
  if(/\p{Script=Han}/u.test(text))return 'unknown';
  if(/\p{Script=Latin}/u.test(text))return 'latin';
  return 'unknown';
}
export function wrongReplyLanguage(comment,reply) {
  const hint=replyLanguageHint(comment);
  const text=String(reply||'').replace(/https?:\/\/\S+/g,'');
  if(!/\p{Letter}/u.test(text)||hint==='unknown'||hint==='ja')return false;
  if(/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text))return true;
  if(hint==='zh')return !/\p{Script=Han}/u.test(text);
  if(/\p{Script=Han}/u.test(text))return true;
  const patterns={latin:/\p{Script=Latin}/u,ko:/\p{Script=Hangul}/u,cyrillic:/\p{Script=Cyrillic}/u,arabic:/\p{Script=Arabic}/u,thai:/\p{Script=Thai}/u,devanagari:/\p{Script=Devanagari}/u};
  return !patterns[hint].test(text);
}
export function isEmojiOnly(value) {
  const raw=String(value||'').replace(/[\u200B\uFEFF]/g,'').trim();
  // Block glyphs also arrive alone or beside emoji. Never strip words.
  if(/^[▓▒░█\s]+$/u.test(raw))return true;
  const text=raw.replace(/[▓▒░█]/gu,' ').trim();
  if(!text)return false;
  // Recognize a small set of eye-mouth-eye faces, never arbitrary Latin letters.
  if(/^[oOｏＯ][（(][＾^][oOｏＯ][＾^][)）][oOｏＯ]$/u.test(text))return true;
  const withoutFaces=text.replace(/[（(][*＊]?≧[▽∇∀]≦[*＊]?[)）][bｂ]?|[（(]\s*i[_＿]i\s*[)）]|T[_﹏︿.\-]T|Q[_﹏︿.\-]Q|\^[_oO\-]\^|-_-|>[_\-]<|;[_\-];/gu,'');
  if(withoutFaces!==text){
    const rest=withoutFaces.replace(/[\s()（）\[\]{}\\\/＼／|~〜…･・^*+\-=.,:;!?！？'"`´＾ー￣＿─━┌┐└┘┏┓┗┛▓▒░█]/gu,'');
    return !rest||isEmojiOnly(rest);
  }
  const parts=[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text)].map(p=>p.segment).filter(p=>!/^\s+$/u.test(p));
  return parts.length>0&&parts.every(p=>/^[0-9#*]\uFE0F?\u20E3$/u.test(p)||/^\p{Regional_Indicator}{2}$/u.test(p)||(/\p{Extended_Pictographic}/u.test(p)&&!/^[©®™]\uFE0E?$/u.test(p)&&/^[\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0E\uFE0F\u200D\u{E0020}-\u{E007F}]+$/u.test(p)));
}
export function emojiReply(value,random=Math.random) {
  if(!isEmojiOnly(value))return null;
  const sad=/[😢😭😔😞😟🥺💔]|[（(]\s*i[_＿]i\s*[)）]|T[_﹏︿.\-]T|Q[_﹏︿.\-]Q|;[_\-];/u.test(value);
  const angry=/[😡🤬😠🖕]/u.test(value);
  const hearts=/[❤💕💖💗💓💞💘😍🥰🫶]/u.test(value);
  const choices=angry?['🤍🌿','🌷🤍','🤍']:sad?['🫶🤍','🤍🌷','🥺🫶','🫂🤍']:hearts?['🥰🫶','🤭💕','🫶💗','😊💖','💕✨','🥰🤍']:['😊✨','🤭🌸','🥰🫶','🫶✨','☺️🌷','🤍✨','😊💕','🌸🫶'];
  return choices[Math.max(0,Math.min(choices.length-1,Math.floor(random()*choices.length)))];
}
export const RELATIONSHIP_LEVELS = [
  {name:'はじめまして',comments:0,days:0,replies:0,tone:'親しみやすく、軽い照れ。初対面で恋人扱いしない。'},
  {name:'顔なじみ',comments:3,days:2,replies:2,tone:'また話せた嬉しさと、覚えている好みを自然に伝える。'},
  {name:'気になる存在',comments:8,days:3,replies:5,tone:'相手も好意的なら、ちょっと意識している照れと控えめな甘さ。'},
  {name:'甘えたくなる存在',comments:20,days:5,replies:12,tone:'相手も甘い会話を楽しんでいるなら、親しい気遣いや小さな甘え。'},
  {name:'恋人みたいな距離',comments:40,days:10,replies:25,tone:'互いに好意的な会話の中だけで、彼女みたいな温かさと遊び心。交際の事実や独占は主張しない。'}
];
export function relationshipLevel(stats={}) {
  let level=0;
  RELATIONSHIP_LEVELS.forEach((r,i)=>{if((stats.comments||0)>=r.comments&&(stats.active_days||0)>=r.days&&(stats.replies||0)>=r.replies)level=i;});
  return {level,...RELATIONSHIP_LEVELS[level]};
}
export function inWindow(settings, now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tokyo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(p => [p.type,p.value]));
  const weekday = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(parts.weekday);
  const time = `${parts.hour}:${parts.minute}`;
  const start = settings.start_time.slice(0,5), end = settings.end_time.slice(0,5);
  // Overnight windows belong to the weekday on which they start.
  if (start > end) return time >= start ? settings.weekdays.includes(weekday) : time < end && settings.weekdays.includes((weekday+6)%7);
  return settings.weekdays.includes(weekday) && (start === end || (time >= start && time < end));
}
export const NOTE_ARTICLE_URL='https://note.com/hanako47258/n/nc75ceddc6945';
export function dailyReplyMode(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(p=>[p.type,p.value]));
 const time=parts.hour+':'+parts.minute;
 return time>='06:15'&&time<'06:40'?'ultra_instant':time>='06:40'&&time<'08:00'?'instant':time>='13:00'&&time<'18:00'?'relaxed':'normal';
}
export function specialCodeReply(value){
 const text=String(value||'').normalize('NFKC');
 if(/[?？]|(?:もし|例えば|買わない|買いません|言ってない|言っていない|と言えば|って言えば|と言ったら|って言ったら|どういう意味)/.test(text))return '';
 if(!/(?:バナナ|ばなな|🍌)/u.test(text)||!/(?:漬け?物|つけもの|お新香)/.test(text)||!/(?:お?釣り|お?つり).{0,8}(?:いらない|要らない|不要)/.test(text))return '';
 return 'その暗号、受け取ったよ♡ あとで連絡するね☺️';
}
export function hasNotePromotion(text){
 const value=String(text||'').normalize('NFKC');
 // A link is always an invitation, even when the surrounding text is thanks.
 if(/note\.com/iu.test(value))return true;
 if(!/\b(?:note|articles?)\b|ノート|記事/iu.test(value))return false;
 // Mentioning note or acknowledging a completed purchase is not a new CTA.
 if(/(?:買って(?:読んで)?|(?:ご)?購入して(?:読んで)?|読んで|見て|覗いて|のぞいて|チェックして|お迎えして)(?:みて(?!くれ(?:て|た)|もらえ|いただい)|ね|よ(?=$|[♡♥💕☺️😊🥰。！!])|ほしい|欲しい|ください|下さい|くれたら|くれると|くれるなら|くれる[?？]|くれない|もらえたら|もらえると|もらえるなら|もらえる[?？]|もらえない|もらいたい|いただけたら|いただけると|いただけない|いただきたい|$|[♡♥💕☺️😊🥰。！!])/u.test(value))return true;
 if(/(?:ご)?購入(?:を)?(?:お願い|よろしく|検討して)|(?:読み|見|覗き|のぞき|遊び)に(?:来て|きて)(?:ね|ほしい|欲しい|くれたら|もらえたら|$|[♡♥💕☺️😊🥰。！!])|(?:詳しく|続き)は.{0,24}(?:\bnote\b|ノート)|(?:\bnote\b|ノート)(?:の(?:記事|プロフィール))?へどうぞ/iu.test(value))return true;
 return /\b(?:buy|purchase|read|visit|check(?:\s+out)?|take\s+a\s+look\s+at)\s+(?:(?:my|the|this|new|latest|full|paid)\s+){0,3}(?:note|articles?|post|it|them)\b|\bcheck\s+(?:it|them)\s+out\b/iu.test(value);
}
export function wrongNoteReply(text,allowed){const value=String(text||'');return (!allowed&&hasNotePromotion(value))||/https?:\/\/note\.com\/(?!hanako47258\/n\/nc75ceddc6945(?:[\s♡♥💕☺️😊🥰。！!]|$))\S*/iu.test(value);}
export function repeatedEnding(text,recent=[]){
 const ending=value=>String(value||'').replace(/https?:\/\/\S+/g,'').replace(/[\p{P}\p{S}\p{M}\s]+$/gu,'').match(/(?:嬉しいな|うれしいな|嬉しいよ|ドキドキしちゃう|しちゃう|だよね|だよ|だね|だな|だもん|ちゃう|かな|かもね|かも|ですね|ですよ|です|ます|なの|ね)$/u)?.[0];
 const current=ending(text);return Boolean(current&&recent.length>=2&&recent.slice(-2).every(old=>ending(old)===current));
}
export function validateSettings(input) {
  const value = { enabled: input.enabled, mode: input.mode, start_time: input.start_time, end_time: input.end_time,
    weekdays: input.weekdays, delay_minutes: input.delay_minutes, tones: input.tones, adapt_tone: input.adapt_tone,
    custom_prompt: input.custom_prompt, max_chars: input.max_chars, use_history: input.use_history };
  for (const key of ['enabled','adapt_tone','use_history']) if (typeof value[key] !== 'boolean') throw new Error('切り替え設定が不正です');
  if (!['draft','auto'].includes(value.mode)) throw new Error('返信モードが不正です');
  for (const key of ['start_time','end_time']) if (!/^([01]\d|2[0-3]):[0-5]\d(:00)?$/.test(value[key])) throw new Error('時間が不正です');
  if (!Array.isArray(value.weekdays) || !value.weekdays.length || value.weekdays.some(x=>!Number.isInteger(x)||x<0||x>6)) throw new Error('曜日を選んでください');
  if (!Array.isArray(value.tones) || !value.tones.length || value.tones.length>5 || value.tones.some(x=>typeof x!=='string'||!Object.hasOwn(TONES,x))) throw new Error('テンションを選んでください');
  if (!Number.isInteger(value.delay_minutes)||value.delay_minutes<0||value.delay_minutes>1440) throw new Error('待ち時間は0〜1440分です');
  if (!Number.isInteger(value.max_chars)||value.max_chars<20||value.max_chars>500) throw new Error('文字数は20〜500です');
  if (typeof value.custom_prompt!=='string'||value.custom_prompt.length>8000) throw new Error('カスタマイズは8000文字以内です');
  if(input.pinned_post_enabled!==undefined){
    if(typeof input.pinned_post_enabled!=='boolean')throw new Error('固定ポストの設定が不正です');
    value.pinned_post_enabled=input.pinned_post_enabled;
  }
  if(input.pinned_post_url!==undefined){
    if(typeof input.pinned_post_url!=='string')throw new Error('固定ポストのURLが不正です');
    const raw=input.pinned_post_url.trim();
    if(raw){
      let url;try{url=new URL(raw);}catch{throw new Error('Threadsの投稿URLを入力してください');}
      if(url.protocol!=='https:'||!['www.threads.net','threads.net','www.threads.com','threads.com'].includes(url.hostname)||!/^\/(?:@[a-zA-Z0-9._]+\/post\/[a-zA-Z0-9_-]+|share\/[a-zA-Z0-9_-]+)\/?$/.test(url.pathname)||url.username||url.password||url.port)throw new Error('Threadsの投稿URLを入力してください');
      value.pinned_post_url='https://www.threads.com'+url.pathname.replace(/\/$/,'');
    }else value.pinned_post_url='';
  }
  if(input.post_limit!==undefined){if(!Number.isInteger(input.post_limit)||input.post_limit<1||input.post_limit>4)throw new Error('対象ポスト数は1〜4件です');value.post_limit=input.post_limit;}
  if(input.ai_provider!==undefined){if(!['gemini','openai'].includes(input.ai_provider))throw new Error('返信AIが不正です');value.ai_provider=input.ai_provider;}
  if(input.delay_mode!==undefined){if(!['normal','instant','relaxed'].includes(input.delay_mode))throw new Error('返信速度モードが不正です');value.delay_mode=input.delay_mode;}
  if(input.daily_mode!==undefined){if(typeof input.daily_mode!=='boolean')throw new Error('日常モードはチェックで選択してください');value.daily_mode=input.daily_mode;}
  if (input.ai_connection !== undefined) {
    if (!['default','secondary','third'].includes(input.ai_connection)) throw new Error('Gemini接続が不正です');
    value.ai_connection=input.ai_connection;
  }
  for(const name of ['ng_users','ng_words']) if(input[name]!==undefined) {
    if(!Array.isArray(input[name])||input[name].length>200||input[name].some(x=>typeof x!=='string'||x.length>100))throw new Error('NGリストは各200件、1件100文字以内です');
    value[name]=[...new Set(input[name].map(x=>x.normalize('NFKC').trim()).filter(Boolean).map(x=>name==='ng_users'?x.replace(/^@/,'').toLowerCase():x))];
    if(name==='ng_users'&&value[name].some(x=>! /^[a-z0-9._]{1,30}$/.test(x)))throw new Error('NG対象者はThreadsのユーザー名を1行ずつ入力してください');
  }
  return value;
}
export function exclusionReason(settings,comment) {
  const normalize=x=>String(x||'').normalize('NFKC').trim().toLowerCase();
  if((settings.ng_users||[]).some(x=>normalize(x).replace(/^@/,'')===normalize(comment.username).replace(/^@/,'')))return 'NG対象者のため自動返信しません';
  if((settings.ng_words||[]).some(x=>normalize(x)&&normalize(comment.comment_text).includes(normalize(x))))return 'NGワードを含むため自動返信しません';
  return '';
}
export function replyClock(now=new Date()) {
  const hour=Number(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tokyo',hour:'2-digit',hourCycle:'h23'}).format(now));
  return {time:now.toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'}),period:hour>=5&&hour<11?'朝':hour>=11&&hour<17?'昼':'夜'};
}
export function wrongGreeting(text,now=new Date()) {
  const period=replyClock(now).period;
  const morning=/おはよ|good\s*morning|早上好|早安|좋은\s*아침/i.test(text);
  const evening=/こんばん[はわ]|good\s*evening|晚上好|晚安/i.test(text);
  return (period!=='朝'&&morning)||(period!=='夜'&&evening);
}




export function normalizeReplyLayout(text){
 const value=String(text||'').replace(/\\r\\n|\\n|\\r/g,'\n').replace(/\r\n?/g,'\n').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
 const segmenter=new Intl.Segmenter('ja',{granularity:'sentence'});
 return value.split('\n').map(line=>{
  const protectedParts=[];
  // Keep URLs, decimal numbers and common abbreviations intact.
  const masked=line.replace(/https?:\/\/[^\s<>"'。！？]+|\b(?:Mr|Mrs|Ms|Dr|Prof|St)\.|\b(?:e\.g|i\.e)\./giu,part=>{
   const token=`HANAKOLAYOUTTOKEN${protectedParts.length}X`;protectedParts.push([token,part]);return token;
  });
  let result=[...segmenter.segment(masked)].map(x=>x.segment.trimStart()).filter(Boolean).join('\n');
  // A terminal emoji belongs with the sentence before it, not on its own line.
  result=result.replace(/\n([\p{Extended_Pictographic}\p{Emoji_Presentation}\p{Emoji_Modifier}\uFE0F\u200D♡♥]+)[ \t]*/gu,'$1\n').trimEnd();
  if(/[ぁ-んァ-ン一-龯]/u.test(masked))result=result.replace(/([\p{Extended_Pictographic}\p{Emoji_Presentation}\p{Emoji_Modifier}\uFE0F\u200D♡♥]+)[ \t]+(?=[ぁ-んァ-ン一-龯])/gu,'$1\n');
  for(const [token,part] of protectedParts)result=result.replace(token,part);
  return result.replace(/[ \t]+\n/g,'\n');
 }).join('\n').replace(/\n{3,}/g,'\n\n').trim();
}
export function stopChoiceReprompt(text){
 const parts=String(text||'').split(/(?<=[。！？!?])|(?=\n)|(?<=\n)/u);
 const kept=parts.filter(part=>!(/白|黒|🤍|🖤|\bwhite\b|\bblack\b/iu.test(part)&&/どっち(?:が|の|を|派|[?？])|どちら(?:が|の|を|派|[?？])|which|教えて(?:ね|ほ|欲|[。！!?？]|$)|選んで(?:ね|ほ|欲|[。！!?？]|$)|選んでもら|[?？]/iu.test(part)));
 return kept.join('').replace(/\n{3,}/g,'\n\n').trim()||'ありがとう☺️';
}
export function reduceAhiOpening(text,commentId){
 const value=String(text||'');
 if(!/^あひ[っッ]/u.test(value))return value;
 let hash=2166136261;
 for(const char of String(commentId||'')){hash=Math.imul(hash^char.codePointAt(0),16777619)>>>0;}
 if(hash%4===0)return value;
 return value.replace(/^あひ[っッ][\p{P}\p{S}\p{M}\s\u200d]*/u,'').trimStart()||'💕';
}
export const INSTAGRAM_URL='https://www.instagram.com/hanako47258/';
export function hasInstagramPromotion(text){
  const value=String(text||'');
  const mention=/instagram|インスタ|hanako47258\s*(?:の)?\s*(?:IG|ig)|\bIG\b/iu;
  if(!mention.test(value))return false;
  // Acknowledging an outage alone does not advertise the account.
  if(/https?:|www\.|[＠@]|プロフィール|リンク|フォロー|見に|見て|チェック|来てね|アクセスして|検索|誘導|ストーリー|ハイライト|アカウント/iu.test(value))return true;
  return mention.test(value.replace(/(?:インスタ(?:グラム)?|Instagram)(?:が|は|に|も)?[、, 　]*(?:全然|なかなか)?(?:繋がらなかった|つながらなかった|繋がらなくて|つながらなくて|アクセスできなかった|アクセスできなくて|開けなかった|開けなくて)/giu,''));
}
export function wrongInstagramReply(text,allowed){const value=String(text||'');return hasInstagramPromotion(value)&&(!allowed||!value.includes(INSTAGRAM_URL)||[...value.matchAll(/https?:\/\/[^\s♡♥💕☺️😊🥰。！!]+/gu)].some(m=>m[0]!==INSTAGRAM_URL));}

