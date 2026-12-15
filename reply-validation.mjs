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
export function replyFormatIssue(text,max,nickname='',comment=''){
  if(!text)return '本文なし';
  if([...text].length>max)return '文字数超過';
  const withoutNickname=nickname?text.replaceAll(nickname,''):text;
  let addressText=withoutNickname.replace(/たくさん|沢山|みなさん|皆さん|お客さん|お疲れ様|お疲れさま|おつかれさま|ちゃんと|キティちゃん|サンタ(?:クロース)?さん|(?:お?(?:姉|兄|母|父)|赤|ワン|わん|ネコ|ねこ|猫)(?:さん|ちゃん|様)/gu,'');
  // Shop/role nouns are references only in a noun phrase, never a vocative.
  addressText=addressText
    .replace(/(?:八百屋|魚屋|本屋|パン屋|花屋|お店)さん(?=の(?:前|近く|野菜|お店|仕事|店)|で|に(?:ある|並|置|寄)|は(?:仕事|大変)|って(?:仕事|大変))/gu,'')
    .replace(/(?:神|女王|王子|お?姫|王|殿)様(?=抱っこ|に(?:だって|も|は)|について|の(?:話|こと|存在|よう|伝説)|や(?:仏教|宗教|信仰)|を(?:信じ|考え)|って(?:憧|どんな|何))/gu,'');
  // A named product/work from this comment is a topic, not the addressee.
  const products=/[\p{L}\p{M}ー・]{1,30}(?:さん|くん|君|ちゃん|様)(?:カレンダー|グッズ|人形|ぬいぐるみ|フィギュア|キーホルダー|の(?:アニメ|漫画|マンガ|映画|番組))/gu;
  for(const [reference] of addressText.matchAll(products))if(String(comment||'').includes(reference))addressText=addressText.replaceAll(reference,'');
  if(/```|@|(?:〇|○|◯|×|X){2,}/u.test(withoutNickname)||/\S+(?:さん|くん|君|ちゃん|様)/u.test(addressText))return '形式・呼びかけ';
  const contactText=withoutEnglishMeetingGreeting(text).replace(/忘年会|新年会|飲み会|発表会|演奏会|音楽会|運動会/gu,'');
  if(/会[うえいお]|逢|デート|電話|通話|連絡先|待ち合わせ|(?<![a-z])(?:DM|LINE)(?![a-z])|\b(?:meet|meeting|date|call|phone|whatsapp|telegram)\b|见面|見面|전화|만나|迎えに(?:来て|きて|来てもら|きてもら|行こ|いこ)|(?:八百屋|店|駅|改札|公園|家).{0,10}(?:待って(?:る|て)|待つ)/iu.test(contactText))return '対面・連絡に関する禁止表現';
  return '';
}
