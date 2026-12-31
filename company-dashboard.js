(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const el = (tag, text = "", cls = "") => {
    const node = document.createElement(tag);
    node.textContent = String(text ?? "");
    if (cls) node.className = cls;
    return node;
  };
  const list = value => Array.isArray(value) ? value.filter(x => x && typeof x === "object") : [];
  const text = value => typeof value === "string" && value.trim() ? value : "未確認";
  const blank = value => value == null ? "" : text(value);
  const number = value => Number.isFinite(value) && value >= 0 ? value.toLocaleString("ja-JP") : value === "非提供" ? "非提供" : value === "未確認" ? "未確認" : "未取得";
  const jst = value => value && Number.isFinite(Date.parse(value))
    ? new Date(value).toLocaleString("ja-JP", { timeZone:"Asia/Tokyo", month:"long", day:"numeric", hour:"2-digit", minute:"2-digit", hourCycle:"h23" })
    : "時刻未確認";
  const tokyoDay = () => new Intl.DateTimeFormat("sv-SE", {timeZone:"Asia/Tokyo", year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  function shiftDay(value, delta) {
    const date = new Date(value + "T12:00:00Z");
    date.setUTCDate(date.getUTCDate() + delta);
    return date.toISOString().slice(0,10);
  }
  const isDay = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(Date.parse(value+"T12:00:00Z")) && new Date(value+"T12:00:00Z").toISOString().slice(0,10) === value;
  const when = value => isDay(value) ? value.replace(/-/g,"/") : "日付未確認";
  const stateMap = {
    published:["公開確認済","published"], sent:["公開確認済","published"], done:["完了","done"], completed:["完了","done"], complete:["完了","done"],
    scheduled:["予約確認済","scheduled"], queued:["予約確認済","scheduled"], running:["実行中","running"], in_progress:["実行中","running"],
    prepared:["作成済・未予約","prepared"], ready:["作成済・未予約","prepared"], draft:["下書き","draft"], failed:["失敗","failed"], error:["失敗","failed"],
    blocked:["要対応","blocked"], needs_attention:["要対応","blocked"], pending:["予定・未実行","pending"], upcoming:["予定・未実行","pending"],
    not_run:["未実行","pending"], unverified:["未確認","unverified"], unknown:["未確認","unverified"],
    "公開確認済":["公開確認済","published"],"投稿済":["投稿済","published"],"公開済":["公開済","published"],
    "予約済":["予約済","scheduled"],"予約確認済":["予約確認済","scheduled"],"完了":["完了","done"],"実行中":["実行中","running"],
    "下書き":["下書き","draft"],"作成済":["作成済・未予約","prepared"],"作成済・未予約":["作成済・未予約","prepared"],"未予約":["未予約","draft"],
    "失敗":["失敗","failed"],"要対応":["要対応","blocked"],"未実行":["未実行","pending"],"待機":["待機","pending"],"未確認":["未確認","unverified"]
  };
  // 未知の状態は推測・公開済み扱いせず、元の状態と未確認ラベルを表示する。
  const state = value => Object.prototype.hasOwnProperty.call(stateMap,value)
    ? stateMap[value] : [typeof value === "string" && value.trim() ? "未確認（"+value+"）" : "未確認","unverified"];
  const badge = value => { const [label,cls]=state(value); return el("span",label,"badge "+cls); };
  function safeLink(value) {
    try {
      const u=new URL(value);
      if (u.protocol !== "https:" || u.username || u.password) return null;
      if (!["x.com","twitter.com","www.instagram.com","instagram.com","www.threads.net","threads.net","threads.com","www.threads.com","room.rakuten.co.jp","note.com"].includes(u.hostname)) return null;
      const a=el("a","投稿を開く");
      a.href=u.href; a.target="_blank"; a.rel="noopener noreferrer"; return a;
    } catch { return null; }
  }
  const empty = message => el("p",message,"empty");
  let report=null, serial=0, owner="", dateValue=tokyoDay();
  $("day").value=dateValue;

  function summaries(id, value) {
    const rows=Array.isArray(value)?value.filter(x=>typeof x==="string"&&x.trim()):[];
    $(id).replaceChildren(...(rows.length?rows.map(x=>el("li",x)):[el("li","未登録")]));
  }
  function renderTiles() {
    const all=list(report.posts).filter(x=>x.date===dateValue);
    const count=cls=>all.filter(x=>state(x.status)[1]===cls).length;
    const sets=[["登録投稿枠",all.length],["公開済",count("published")],["予約済",count("scheduled")],["未予約・未実行",count("prepared")+count("draft")+count("pending")+count("running")+count("done")],["未確認・要対応",count("unverified")+count("blocked")+count("failed")]];
    $("tiles").replaceChildren(...sets.map(([label,value])=>{
      const item=el("article","","tile"); item.append(el("small",label),el("strong",all.length?value:"未確認")); return item;
    }));
  }
  function options(id, values) {
    const select=$(id), prior=select.value;
    select.replaceChildren(new Option("すべて",""),...Array.from(new Set(values)).filter(Boolean).sort((a,b)=>a.localeCompare(b,"ja")).map(x=>new Option(x,x)));
    select.value=[...select.options].some(x=>x.value===prior)?prior:"";
  }
  function filters() {
    const all=list(report.posts);
    options("brand",all.map(x=>text(x.brand)));
    options("platform",all.map(x=>text(x.platform)));
    options("filter-status",all.map(x=>state(x.status)[0]));
  }
  function renderPosts() {
    if(!report)return;
    const rows=list(report.posts).filter(x=>(!$("brand").value||text(x.brand)===$("brand").value)&&(!$("platform").value||text(x.platform)===$("platform").value)&&(!$("filter-status").value||state(x.status)[0]===$("filter-status").value));
    const groups=new Map();
    rows.sort((a,b)=>(text(a.date)+text(a.time)).localeCompare(text(b.date)+text(b.time),"ja"));
    for(const item of rows){const day=when(item.date);if(!groups.has(day))groups.set(day,[]);groups.get(day).push(item);}
    const children=[];
    for(const [day,items] of groups){
      children.push(el("h3",day+(day===when(dateValue)?"　当日":day===when(shiftDay(dateValue,1))?"　翌日":""),"day-heading"));
      for(const post of items){
        const card=el("article","","post"), body=el("div"), meta=el("div","","meta");
        meta.append(el("span",text(post.brand)+" / "+text(post.platform)),badge(post.status));
        body.append(meta,el("div",text(post.topic),"post-title"));
        if(post.note)body.append(el("p",post.note,"minor"));
        if(post.verifiedAt||post.asOf)body.append(el("p","確認 "+jst(post.verifiedAt||post.asOf),"minor"));
        const a=safeLink(post.url);if(a)body.append(a);
        card.append(el("time",text(post.time),"time"),body);children.push(card);
      }
    }
    $("posts").replaceChildren(...(children.length?children:[empty("条件に一致する投稿予定の記録がありません。")]));
  }
  function renderTasks() {
    const rows=list(report.tasks);
    $("tasks").replaceChildren(...(rows.length?rows.map(task=>{
      const card=el("article","","task"), meta=el("div","","meta");
      meta.append(badge(task.status),el("span","担当 "+text(task.owner)),el("span",jst(task.scheduledAt)));
      card.append(meta,el("strong",text(task.title)));
      if(task.note)card.append(el("p",task.note));
      if(task.verifiedAt||task.asOf)card.append(el("p","確認 "+jst(task.verifiedAt||task.asOf)));
      return card;
    }):[empty("タスク実行記録が未登録です。")]));
  }
  function robotFor(role) {
    const colors=["rose","lavender","peach","mint","blue","gold"];
    const source=text(role.team)+text(role.name);
    const pick=Array.from(source).reduce((n,c)=>n+c.codePointAt(0),0)%colors.length;
    const icon=el("div","","robot-icon "+colors[pick]);
    icon.setAttribute("aria-hidden","true");
    const antenna=el("i","","antenna"), face=el("span","","face");
    face.append(el("b"),el("b"),el("i","","smile"));
    icon.append(antenna,face);
    return icon;
  }
  function renderRoles() {
    const rows=list(report.roles), groups=new Map();
    for(const role of rows){const team=text(role.team);if(!groups.has(team))groups.set(team,[]);groups.get(team).push(role);}
    $("role-count").textContent=rows.length?rows.length+" 担当の記録":"未登録";
    const children=[];
    for(const [team,roles] of groups){
      const grid=el("div","","role-grid");
      for(const role of roles){
        const card=el("article","","role");
        const identity=el("div","","role-identity"),label=el("div");
        label.append(el("strong",text(role.name)),el("p",text(role.role)));
        identity.append(robotFor(role),label);
        card.append(identity,badge(role.status));
        if(role.note)card.append(el("p",role.note,"role-bubble"));
        if(role.verifiedAt||role.asOf)card.append(el("p","確認 "+jst(role.verifiedAt||role.asOf)));
        grid.append(card);
      }
      children.push(el("h3",team,"team-heading"),grid);
    }
    $("roles").replaceChildren(...(children.length?children:[empty("担当記録が未登録です。")]));
  }
  function renderKpis() {
    const rows=list(report.kpis);
    const fields=[["views","閲覧（比較用は指標確認）"],["likes","いいね"],["comments","コメント"],["saves","保存"],["linkClicks","リンククリック"],["profileVisits","プロフィール訪問"],["roomClicks","ROOMクリック"],["sales","売上件数"]];
    const grid=el("div","","kpi-grid");
    for(const kpi of rows){
      const card=el("article","","kpi"), dl=el("dl");
      card.append(el("h3",text(kpi.brand)+" / "+text(kpi.platform)));
      for(const [key,label] of fields){
        if(["profileVisits","roomClicks","sales"].includes(key)&&!(key in kpi))continue;
        const field=el("div");field.append(el("dt",key==="views"&&kpi.viewMetric?text(kpi.viewMetric):label),el("dd",number(kpi[key])));dl.append(field);
      }
      card.append(dl,el("p", "計測時点 "+jst(kpi.metricAsOf)+"　"+(kpi.metricDate?when(kpi.metricDate):"対象日未確認"),"minor"));
      if(kpi.note)card.append(el("p",kpi.note,"minor"));
      grid.append(card);
    }
    $("kpis").replaceChildren(rows.length?grid:empty("成果データが未登録です。"));
  }
  function clear(message, login=false) {
    report=null;
    $("report").hidden=true;$("jump").hidden=true;
    for(const id of ["tiles","summary-today","summary-tomorrow","summary-today-date","summary-tomorrow-date","posts","tasks","roles","role-count","kpis"])$(id).replaceChildren();
    $("notice").textContent=message;$("login").hidden=!login;
  }
  function render(row) {
    report=row.payload;
    $("report").hidden=false;$("jump").hidden=false;$("login").hidden=true;
    const updated=Date.parse(row.updated_at || "");
    const stale=!Number.isFinite(updated)||Date.now()-updated>24*60*60*1000;
    $("notice").textContent="日報最終更新 "+jst(row.updated_at)+"（JST）"+(stale?"　前回の記録を表示中です。最新状態は未確認。":"")+"　最新の投稿状況とは異なる場合があります。";
    renderTiles();summaries("summary-today",report.summaryToday);summaries("summary-tomorrow",report.summaryTomorrow);
    $("summary-today-date").textContent=when(report.summaryTodayDate || dateValue);
    $("summary-tomorrow-date").textContent=when(report.summaryTomorrowDate || shiftDay(dateValue,1));
    filters();renderPosts();renderTasks();renderRoles();renderKpis();
  }
  async function refresh({clearFirst=false}={}) {
    const n=++serial, requestedDay=dateValue;
    if(clearFirst)clear("日報を確認中…");
    $("refresh").disabled=true;
    try{
      const cloud=new window.HanakoCloudSync(window.HANAKO_CLOUD_CONFIG||{});
      if(!cloud.configured) {owner="";return clear("クラウド同期設定が必要です。OPSの同期設定を確認してください。",true);}
      if(!cloud.signedIn) {owner="";return clear("ご本人の日報を見るにはOPSで同期ログインしてください。",true);}
      const user=cloud.user.id;owner=user;
      const response=await cloud.authorizedFetch("/rest/v1/hanako_company_daily_reports?select=report_date,payload,updated_at&user_id=eq."+encodeURIComponent(user)+"&report_date=eq."+encodeURIComponent(requestedDay)+"&limit=1",{cache:"no-store"});
      const rows=await response.json();
      if(n!==serial||requestedDay!==dateValue)return;
      if(cloud.readSession()?.user?.id!==user){owner="";return clear("同期アカウントを確認してください。",true);}
      const row=Array.isArray(rows)?rows[0]:null;
      if(!row)return clear("この日の日報はまだ登録されていません。未登録は未実行を意味しません。");
      if(row.report_date!==requestedDay||!row.payload||typeof row.payload!=="object"||Array.isArray(row.payload)||row.payload.date!==requestedDay)return clear("日報データの日付または形式が一致しません。更新担当へ確認してください。");
      render(row);
    }catch(error){
      if(n!==serial)return;
      const code=String(error?.syncCode||"");
      if(/^SYNC_AUTH/.test(code)){owner="";return clear("同期ログインが必要です。",true);}
      if(code==="SYNC_API_404")return clear("日報のデータ接続がまだ準備されていません。");
      clear("日報を読み込めませんでした。通信・同期設定を確認し、更新してください。");
    }finally{if(n===serial)$("refresh").disabled=false;}
  }
  const choose=value=>{
    if(!isDay(value)){$("day").value=dateValue;return;}
    if(value!==dateValue){dateValue=value;$("day").value=value;refresh({clearFirst:true});}
  };
  $("previous").onclick=()=>choose(shiftDay(dateValue,-1));$("next").onclick=()=>choose(shiftDay(dateValue,1));
  $("today").onclick=()=>choose(tokyoDay());$("day").onchange=()=>choose($("day").value);
  $("refresh").onclick=()=>refresh({clearFirst:true});
  for(const id of ["brand","platform","filter-status"])$(id).onchange=renderPosts;
  window.addEventListener("storage",event=>{
    if(event.key&&event.key!=="hanako-cloud-session")return;
    const cloud=new window.HanakoCloudSync(window.HANAKO_CLOUD_CONFIG||{});
    if(cloud.user?.id!==owner){serial++;clear("同期状況を確認中…");refresh({clearFirst:true});}
  });
  window.addEventListener("pagehide",()=>{serial++;clear("同期状況を確認中…");});
  window.addEventListener("pageshow",e=>{if(e.persisted)refresh({clearFirst:true});});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!$("refresh").disabled)refresh();});
  window.setInterval(()=>{if(!document.hidden&&!$("refresh").disabled)refresh();},60000);
  refresh({clearFirst:true});
})();
