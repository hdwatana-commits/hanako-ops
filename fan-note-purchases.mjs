// A comment is evidence of a self report, never proof of a completed payment.
export function canonicalNoteArticle(value){
 if(typeof value!=='string'||!value.trim())return '';
 try{const u=new URL(value.trim());
  if(u.protocol!=='https:'||u.hostname!=='note.com'||u.port||u.username||u.password)return '';
  if(!/^\/hanako47258\/n\/n[0-9a-f]{8,32}\/?$/i.test(u.pathname))return '';
  return 'https://note.com'+u.pathname.replace(/\/$/,'').toLowerCase();
 }catch{return '';}
}

const clean=(value,max,label,optional=true)=>{
 if(value===undefined||value===null){if(optional)return '';throw Error(label+'を入力してください');}
 if(typeof value!=='string'||value.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(value))throw Error(label+'が不正です');
 return value.trim();
};
const dateValue=(value,label)=>{
 if(value===null||value===undefined||value==='')return null;
 if(typeof value!=='string'||value.length>40||!/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,6})?)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(value)||!Number.isFinite(Date.parse(value)))throw Error(label+'が不正です');
 const day=value.slice(0,10),roundTrip=new Date(day+'T00:00:00Z').toISOString().slice(0,10);
 if(day!==roundTrip)throw Error(label+'が不正です');return value;
};
export function validateNotePurchases(value){
 if(!Array.isArray(value)||value.length>50)throw Error('note購入履歴は50件まで登録できます');
 const result=value.map((entry,index)=>{
  if(!entry||typeof entry!=='object'||Array.isArray(entry))throw Error('note購入履歴が不正です');
  const rawUrl=clean(entry.article_url,500,'記事URL'),article_url=canonicalNoteArticle(rawUrl);
  if(rawUrl&&!article_url)throw Error('ハナのnote記事のhttps URLを入力してください');
  const status=entry.status??'unconfirmed',source=entry.source??'manual';
  if(!['self_reported','confirmed','unconfirmed','refunded'].includes(status))throw Error('購入状態が不正です');
  if(!['manual','comment','import'].includes(source))throw Error('購入履歴の情報元が不正です');
  const id=clean(entry.id??'manual:'+index,120,'購入履歴ID',false);
  if(!/^[A-Za-z0-9._:-]{1,120}$/.test(id))throw Error('購入履歴IDが不正です');
  return {id,article_url,article_title:clean(entry.article_title,100,'記事名')||(article_url?'note記事':'記事未特定'),status,
   purchased_at:dateValue(entry.purchased_at,'購入日'),reported_at:dateValue(entry.reported_at,'報告日時'),
   evidence_comment_id:clean(entry.evidence_comment_id,128,'証拠コメントID'),evidence_text:clean(entry.evidence_text,500,'購入報告'),source,notes:clean(entry.notes,500,'購入メモ')};
 });
 if(new Set(result.map(x=>x.id)).size!==result.length)throw Error('購入履歴IDが重複しています');
 return result;
}

const urlsIn=text=>[...new Set((String(text||'').match(/https:\/\/note\.com\/[^\s<>「」『』"'、。！？!?]+/giu)||[]).map(value=>canonicalNoteArticle(value.replace(/[.,;:)\]}\p{Extended_Pictographic}\uFE0F\u200D]+$/gu,''))).filter(Boolean))];
const hash=value=>{let n=2166136261;for(const c of value)n=Math.imul(n^c.codePointAt(0),16777619);return (n>>>0).toString(16);};
const time=row=>Date.parse(row?.commented_at||'');
const samePost=(a,b)=>Boolean(a?.post_id&&b?.post_id&&a.post_id===b.post_id);
const articleTitle=(row,url)=>{
 const title=typeof row?.article_title==='string'?row.article_title.trim():'';
 if(title&&title.length<=100)return title;
 const text=String(row?.comment_text||'');
 const explicit=text.match(/[「『]([^」』\n]{1,100})[」』](?:を|も|は|が|\s)*(?:買った|買いました|購入(?:した|しました|済))/u)
  ||text.match(/(?:記事|note)\s*[「『]([^」』\n]{1,100})[」』]/iu);
 return explicit?.[1]||(url?'note記事':'記事未特定');
};
const positivePurchase=clause=>{
 if(/[?？]/u.test(clause)||/買ったら|買ったとして|買った場合|買ったつもり|買った(?:かも|かな|っけ|はず)|購入した(?:かも|かな|っけ|かった|はず)|買ったこと.{0,4}(?:ない|無い)|買ったわけ.{0,4}(?:ない|無い)|買って(?:い)?(?:ない|ません)|購入(?:は|を)?(?:してない|していない|してません|していません|しない|しません)|購入したい|購入したら|購入予定|まだ.{0,8}(?:買|購入)|無料|プレゼント|ギフト|贈り|gift|\b(?:didn't|did not|haven't|have not|never)\b/iu.test(clause))return false;
 if(/(?:友達|友人|彼女|彼氏|妻|夫|母|父|someone|my friend).{0,5}(?:が|は|bought|purchased)/iu.test(clause))return false;
 return /買った|買いました|買わせてもらった|買って(?:読んだ|読みました|見た|みました)|購入(?:しました|した|済み|済|完了)|\b(?:i(?:'ve| have)?\s+(?:bought|purchased)|bought it|purchased it|bought your|purchased your)\b|(?:我已(?:经)?|我|已经)(?:购买|買|买)(?:了|过|過)/iu.test(clause);
};

function contextFor(row,fanRows,ownerRows){
 const ownIds=new Set(fanRows.filter(r=>!r.is_owner&&(!row.username||r.username===row.username)).map(r=>r.comment_id));
 const eligible=ownerRows.filter(o=>o.is_owner===true&&samePost(o,row)&&Number.isFinite(time(o))&&Number.isFinite(time(row))&&time(o)<=time(row)&&urlsIn(o.comment_text).length);
 // The reporting user explicitly replied to this owner message, even in a thread another fan started.
 const direct=eligible.find(o=>o.comment_id===row.parent_id);
 if(direct)return direct;
 return eligible.filter(o=>ownIds.has(o.parent_id)).sort((a,b)=>time(b)-time(a))[0]||null;
}
const priority=x=>(x.source==='manual'||x.source==='import'?10:0)+(['confirmed','refunded'].includes(x.status)?5:0);
function mergePurchases(existing,inferred){
 const result=[];
 // Owner edits take priority even if their array was passed after automatic reports.
 for(const item of [...existing].sort((a,b)=>priority(b)-priority(a))){
  const duplicate=result.find(x=>x.id===item.id||(item.article_url&&x.article_url===item.article_url)||(item.source==='comment'&&x.source==='comment'&&item.evidence_comment_id&&x.evidence_comment_id===item.evidence_comment_id));
  if(!duplicate)result.push(item);
  else if(duplicate.source==='comment'&&item.source==='comment'&&duplicate.status==='self_reported'&&item.status==='self_reported'&&!duplicate.article_url&&item.article_url){
   result[result.indexOf(duplicate)]={...item,notes:duplicate.notes||item.notes};
  }
 }
 for(const item of inferred){
  const known=item.article_url&&result.find(x=>x.article_url===item.article_url);
  if(known)continue;
  const sameEvidence=result.findIndex(x=>x.source==='comment'&&x.evidence_comment_id===item.evidence_comment_id);
  if(sameEvidence>=0){
   const old=result[sameEvidence];
   if(!old.article_url&&item.article_url&&old.status==='self_reported')result[sameEvidence]={...item,notes:old.notes||item.notes};
   continue;
  }
  if(!result.some(x=>x.id===item.id))result.push(item);
 }
 return result.slice(0,50);
}
export function inferNotePurchases(rows=[],ownerRows=[],existing=[]){
 if(!Array.isArray(existing)||existing.length>500)throw Error('note購入履歴が不正です');
 // Manual and automatic ledgers can contain the same IDs before they are merged.
 const prior=existing.map((entry,index)=>validateNotePurchases([{...entry,id:entry?.id??'manual:'+index}])[0]),inferred=[];
 const fanRows=rows.filter(row=>row&&!row.is_owner&&row.comment_id);
 for(const row of [...fanRows].sort((a,b)=>String(a.commented_at||'').localeCompare(String(b.commented_at||'')))){
  const text=String(row.comment_text||'').normalize('NFKC').replace(/\\n/g,'\n');
  const plain=text.replace(/https?:\/\/\S+/gu,'');
  const clauses=plain.split(/[。!！\n]/u).map(x=>x.trim()).filter(Boolean);
  const affirmative=clauses.filter(positivePurchase);if(!affirmative.length)continue;
  const context=contextFor(row,fanRows,ownerRows);
  const explicit=urlsIn(text);
  // An explicit link to another author's article never becomes a Hana purchase.
  if(/https?:\/\/note\.com\//iu.test(text)&&!explicit.length)continue;
  if(/(?:他の|別の|友達の|友人の|彼女の|彼氏の|someone else's|another author's).{0,12}(?:note|ノート|記事)/iu.test(text))continue;
  const referencesArticle=affirmative.some(clause=>/(?:\bnote\b|ノート|記事|写真集|フォトブック)(?:[」』をもはが、\s\dつ件]|昨日|今日|さっき|もう|早速|先ほど|やっと|無事に|既に|すでに){0,8}(?:買|購入)|\b(?:bought|purchased)\s+(?:(?:your|the|this|that|an?|new|latest)\s+){0,3}(?:note|article|photo book)\b|(?:买|購入|购买|買).{0,6}(?:note|文章|記事)/iu.test(clause));
  const barePurchase=affirmative.some(x=>/^(?:(?:ハナ(?:コ)?|はな(?:こ)?)(?:ちゃん|さん)?[、,\s]*)?(?:(?:今|昨日|今日|さっき|もう|無事に|ちゃんと|早速|先月|先週|去年|\d+\s*(?:日|週(?:間)?|(?:か|ヶ|ケ|箇)?月|年)(?:ぐらい|くらい|位)?前)[に、,\s]*){0,3}(?:(?:これ|それ|新しいやつ|今回の|最新の|新作)(?:を|も|は)?[、,\s]*)?(?:買った|買いました|購入(?:しました|した|済み|済|完了)|bought it|purchased it)[よぞねですますー〜\s\p{P}\p{S}]*$/iu.test(x));
  const oldArticle=/(?:前の|以前の|昔の|過去の|前回の|previous|older|old)\s*(?:note|ノート|記事|article|post)|\d+\s*(?:日|週(?:間)?|(?:か|ヶ|ケ|箇)?月|年)(?:ぐらい|くらい|位)?前|先月|先週|去年|\b(?:last (?:week|month|year)|\w+ (?:weeks?|months?|years?) ago)\b/iu.test(text);
  const priorContextUrls=urlsIn(context?.comment_text),priorPostUrls=urlsIn(row.post_text);
  const hasNoteContext=explicit.length||priorContextUrls.length||priorPostUrls.length||/\bnote\b|ノート|記事|写真集|フォトブック/iu.test(plain);
  const namedPurchase=hasNoteContext&&affirmative.some(x=>/[「『][^」』\n]{1,100}[」』](?:を|も|は|が|\s)*(?:買った|買いました|購入(?:した|しました|済))/u.test(x));
  const photoPurchase=hasNoteContext&&affirmative.some(x=>/\b(?:bought|purchased)\s+(?:(?:your|the|these|those|some|beautiful|lovely)\s+){0,3}(?:photos?|pictures?|images?)\b|(?:写真|フォト)(?:を|も|は|\s)*(?:買った|買いました|購入(?:した|しました|済))/iu.test(x));
  const contextUrls=oldArticle?[]:priorContextUrls;
  const postUrls=oldArticle?[]:priorPostUrls;
  if(!referencesArticle&&!namedPurchase&&!photoPurchase&&!(barePurchase&&(explicit.length||priorContextUrls.length||priorPostUrls.length)))continue;
  let matched=explicit.length?explicit:contextUrls.length?contextUrls:postUrls;
  // Naming a title or buying "photos on Note" does not identify the currently promoted article.
  if(!explicit.length&&namedPurchase&&articleTitle(row,'')!==articleTitle(context,''))matched=[];
  if(!explicit.length&&photoPurchase&&!referencesArticle&&!barePurchase)matched=[];
  if(matched.length>1&&!/両方|どちらも|全部|全て|すべて|2つ|2件|二つ|both|all of/iu.test(text))matched=[];
  if(!matched.length)matched=[''];
  for(const article_url of matched){
   const sourceRow=explicit.length||!article_url?row:contextUrls.length?context:row;
   inferred.push({id:'comment:'+hash(String(row.comment_id)+'|'+article_url),article_url,article_title:articleTitle(sourceRow,article_url),status:'self_reported',
    reported_at:Number.isFinite(time(row))?new Date(time(row)).toISOString():null,purchased_at:null,evidence_comment_id:String(row.comment_id),evidence_text:text.slice(0,500),source:'comment',notes:''});
  }
 }
 return mergePurchases(prior,inferred);
}
