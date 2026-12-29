const count=value=>Number(value||0).toLocaleString('ja-JP');
const date=value=>new Date(value).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo',dateStyle:'short',timeStyle:'short'});

export function usageLines(row){
  const avg=row.measured_replies?count(Math.round(row.total_tokens/row.measured_replies)):'—';
  return [
    count(row.total_tokens)+' トークン ・ 計測対象のコメント1件あたり '+avg,
    '入力 '+count(row.input_tokens)+'（うちキャッシュ '+count(row.cached_tokens)+'） ／ 出力 '+count(row.output_tokens),
    '対象コメント '+count(row.replies)+' 件 ・ AI呼び出し '+count(row.calls)+' 回（使用量不明 '+count(row.calls-row.measured)+' 回）',
    'うち再生成 '+count(row.retry_calls)+' 回 ・ '+count(row.retry_tokens)+' トークン',
    '省いた入力文字数　履歴 '+count(row.history_chars_saved)+' 字 ／ プロフィール '+count(row.profile_chars_saved)+' 字'
  ];
}

export function renderReplyUsage(container,data){
  const node=(tag,text,cls='')=>{
    const el=document.createElement(tag);
    el.textContent=text;
    el.className=cls;
    return el;
  };
  container.replaceChildren();
  if(!data.start_at){
    container.append(node('p','まだ記録がありません。次のAI返信生成から集計します。'));
    return;
  }
  container.append(node('p','計測開始 '+date(data.start_at)+' ／ 集計時点 '+date(data.as_of)+'（日本時間）','reply-help'));
  for(const [period,label] of [['today','今日'],['month','今月']]){
    const rows=data.rows.filter(r=>r.period===period);
    const total=rows.find(r=>r.provider==='all');
    container.append(node('h4',label));
    if(!total){
      container.append(node('p','この期間の記録はありません。'));
      continue;
    }
    const [headline,...lines]=usageLines(total);
    container.append(node('strong',headline));
    for(const line of lines)container.append(node('p',line,'reply-help'));
    for(const row of rows.filter(r=>r.provider!=='all')){
      const breakdown=document.createElement('details');
      const platform=row.platform==='instagram'?'Instagram':'Threads';
      const provider=row.provider==='gemini'?'Gemini':'OpenAI';
      breakdown.append(node('summary',platform+' ／ '+provider+'　'+count(row.total_tokens)+' トークン'));
      for(const line of usageLines(row))breakdown.append(node('p',line,'reply-help'));
      container.append(breakdown);
    }
  }
}
