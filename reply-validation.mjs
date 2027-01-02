function withoutEnglishMeetingGreeting(text){
  // Only a standalone present-tense greeting, never "meet you tomorrow/at ..."
  // or a future/conditional sentence such as "It would be nice to meet you".
  return text.replace(/(^|[.!?\r\n]\s*)(?:it['’]s[ \t]+)?nice[ \t]+to[ \t]+meet[ \t]+you(?:[ \t]*,[ \t]*too|[ \t]+too)?\b/giu,(greeting,boundary,offset)=>{
    const rest=text.slice(offset+greeting.length);
    if(/^[\s\p{P}\p{S}\p{M}]*$/u.test(rest))return boundary;
    const separator=rest.match(/^[ \t]*(?:[.!?,;:\r\n]|[\p{Extended_Pictographic}\uFE0F])[\s\p{P}\p{S}\p{M}]*/u);
    // A separate first-person clause is allowed after punctuation/emoji, as in
    // "Nice to meet you too💕 I'm happy you stopped by". Other continuations
    // stay intact so time/place qualifiers cannot lose the guarded "meet".
    if(separator&&/^I(?:['’]m|[ \t]+am)\b/iu.test(rest.slice(separator[0].length)))return boundary;
    return greeting;
  });
}
// Only the account's exact, quoted search key on a post teaching GIF search.
// References in the incoming comment alone cannot enable @mentions.
export function isHanaGifGuide(post=''){
  return /GIF\s*検索/iu.test(post)&&/「@hanako47258」/u.test(post);
}

export function threadChoiceReply(text,comment='',post=''){
  if(!/(?:どっち|どちら|どれ|二択)/u.test(post)||!/(?:両方|どっちも|どちらも|両方とも|二つとも|ふたつとも)/u.test(comment))return text;
  // A complete reaction after a choice is enough without a teasing label.
  const lines=text.split(/\n+/u);
  const tag=/^(?:ふふ[、, ]*)?(?:(?:どっちも|両方|どちらも)(?:欲しい)?(?:なんて|だなんて|って)?[、, ]*)?(?:欲張り|よくばり)さん(?:だね|だな|だぁ|だよ|ですね)[\s\p{P}\p{S}\p{M}\u200d]*$/u;
  if(!lines.some(line=>tag.test(line.trim())))return text;
  const rest=lines.filter(line=>!tag.test(line.trim())).join('\n').trim();
  return rest&&rest!==text.trim()&&/[\p{L}]{4}/u.test(rest)?rest:text;
}

// An uncertain publish is never a reason to send again. Only a unique owner
// reply to the very same comment, within the publication window, confirms it.
export function verifiedOwnerReply(c,rows){
  if(c.status!=='uncertain'||c.is_owner||!c.reply_automatic||!c.container_id||c.reply_id||
    !c.reply_text?.trim()||c.reply_runtime?.publication_attempted!==true)return null;
  const started=Date.parse(c.reply_runtime.publication_started_at);
  const replies=rows.filter(r=>r.is_owner===true&&r.user_id===c.user_id&&r.parent_id===c.comment_id&&r.post_id===c.post_id);
  if(!Number.isFinite(started)||replies.length!==1)return null;
  const match=replies[0],elapsed=Date.parse(match.commented_at)-started;
  return match.comment_id&&match.comment_text===c.reply_text&&elapsed>=-1000&&elapsed<=120000?match:null;
}

export function replyFormatIssue(text,max,nickname='',comment='',post=''){
  if(!text)return '本文なし';
  if([...text].length>max)return '文字数超過';
  const withoutNickname=nickname?text.replaceAll(nickname,''):text;
  let addressText=withoutNickname.replace(/たくさん|沢山|みなさん|皆さん|お客さん|お疲れ様|お疲れさま|おつかれさま|ちゃんと|キティちゃん|サンタ(?:クロース)?さん|(?:お?(?:姉|兄|母|父)|赤|ワン|わん|ネコ|ねこ|猫)(?:さん|ちゃん|様)/gu,'');
  // Shop/role nouns are references only in a noun phrase, never a vocative.
  // Count changes describe an audience. Keep the check for direct addresses.
  addressText=addressText.replace(/(フォロワー|お?馴染み|お?なじみ|常連|新規|初見)さん(?=(?:の(?:人数|数|割合))?(?:が|は|も|って)\s*(?:少しずつ|どんどん|もっと|また)?(?:増え|減っ|減る|減ら|多い|多く|少ない|少なく))/gu,
    (phrase,group)=>String(comment||'').includes(group)?group:phrase);
  // Match only a description of Hana from this comment on a GIF/costume post.
  if(/GIF|スタンプ|コスプレ|衣装|仮装/iu.test(post)){
    addressText=addressText.replace(/(^|[\s、。「『！？♡])((?:有馬)?かなちゃんのハナ(?:ちゃん)?)(?=って|を|が|も|は|の|だ|で|好き|[」』])/gu,
      (phrase,start,description)=>String(comment||'').includes(description)?start+'ハナ':phrase);
  }
  if(/助手のくるみちゃん/u.test(post)){
    addressText=addressText.replace(/くるみちゃん(?=も|が|は|の|を|って|との)/gu,'くるみ');
  }
  if(/バニーちゃん/u.test(comment)&&/コーデ|衣装|コスプレ|着る服|服装|仮装/u.test(post)){
    addressText=addressText.replace(/バニーちゃん(?=も|の|が|は|を|にする|って)/gu,'バニー');
  }
  // Only references supported by the incoming text, never standalone addresses.
  if(/息子|娘/u.test(comment)){
    addressText=addressText.replace(/(息子|娘)さん(?=と(?:一緒|二人|ふたり|帰|過ご)|の|が|も|は|に|を)/gu,
      (phrase,child)=>String(comment).includes(child)?child:phrase);
  }
  if(/宮司/u.test(comment))addressText=addressText.replace(/宮司さん(?=に(?:な|変身)|は(?:でき|無理)|の(?:役|格好)|役)/gu,'宮司');
  if(/マルちゃん(?:正|生)麺/u.test(comment))addressText=addressText.replace(/マルちゃん(?=(?:正|生)麺)/gu,'マル');
  if(/お釈迦様/u.test(comment))addressText=addressText.replace(/お釈迦様(?=の|が|に|を|って)/gu,'お釈迦');
  if(/甥|おいっ?こ|姪|めいっ?こ/u.test(comment)){
    addressText=addressText.replace(/(甥っ?子|姪っ?子|おいっ?こ|めいっ?こ)さん(?=の|が|も|は|に|を|と|って)/gu,(phrase,relative)=>{
      const mentioned=/^(?:甥|おい)/u.test(relative)?/甥|おいっ?こ/u:/姪|めいっ?こ/u;
      return mentioned.test(comment)?relative:phrase;
    });
  }
  addressText=addressText
    .replace(/(?:八百屋|魚屋|本屋|パン屋|花屋|お店)さん(?=の(?:前|近く|野菜|お店|仕事|店)|で|に(?:ある|並|置|寄)|は(?:仕事|大変)|って(?:仕事|大変))/gu,'')
    .replace(/(?:神|女王|王子|お?姫|王|殿)様(?=抱っこ|に(?:だって|も|は)|について|の(?:話|こと|存在|よう|伝説)|や(?:仏教|宗教|信仰)|を(?:信じ|考え)|って(?:憧|どんな|何))/gu,'');
  // A named product/work from this comment is a topic, not the addressee.
  const products=/[\p{L}\p{M}ー・]{1,30}(?:さん|くん|君|ちゃん|様)(?:カレンダー|グッズ|人形|ぬいぐるみ|フィギュア|キーホルダー|の(?:アニメ|漫画|マンガ|映画|番組))/gu;
  for(const [reference] of addressText.matchAll(products))if(String(comment||'').includes(reference))addressText=addressText.replaceAll(reference,'');
  const checked=isHanaGifGuide(post)
    ? withoutNickname.replace(/(GIF\s*検索(?:欄)?(?:から|で|に|を開いて|して)?[、, 　]*)「@hanako47258」(?=って|と|を|で|と入力|を入力)/iu,'$1検索語')
    : withoutNickname;
  if(/```|[@＠]|(?:〇|○|◯|×|X){2,}/u.test(checked)||/\S+(?:さん|くん|君|ちゃん|様)/u.test(addressText))return '形式・呼びかけ';
  // A general observation about trust is not a request to meet the commenter.
  const contactText=withoutEnglishMeetingGreeting(text)
    .replace(/人に出会う(?=の(?:は|って)(?:本当に|なかなか|そう)?(?:難しい|むずかしい|簡単じゃない|簡単ではない))/gu,'人を見つける')
    .replace(/忘年会|新年会|飲み会|発表会|演奏会|音楽会|運動会/gu,'');
  if(/会[うえいお]|逢|デート|電話|通話|連絡先|待ち合わせ|(?<![a-z])(?:DM|LINE)(?![a-z])|\b(?:meet|meeting|date|call|phone|whatsapp|telegram)\b|见面|見面|전화|만나|迎えに(?:来て|きて|来てもら|きてもら|行こ|いこ)|(?:八百屋|店|駅|改札|公園|家).{0,10}(?:待って(?:る|て)|待つ)/iu.test(contactText))return '対面・連絡に関する禁止表現';
  return '';
}
