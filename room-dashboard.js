(() => {
  const $ = id => document.getElementById(id);
  const node = (tag, value = "", cls = "") => {
    const el = document.createElement(tag);
    el.textContent = value;
    el.className = cls;
    return el;
  };
  const valid = v => Number.isSafeInteger(v) && v >= 0;
  const fmt = (v, unit = "") => valid(v) ? v.toLocaleString("ja-JP") + unit : "—";
  const date = v => v && Number.isFinite(Date.parse(v)) ? new Date(v).toLocaleString("ja-JP", {
    timeZone: "Asia/Tokyo", month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"
  }) : "未取得";
  const metrics = [
    ["monthly","今月の売上","円"],["monthlyReward","今月の報酬額","円"],
    ["lifetime","総売上金額","円"],["totalReward","総報酬額","円"],
    ["products","商品数","件"],["collections","コレクション数","件"],["followers","フォロワー数","人"]
  ];
  const phases = {following:"フォロー調査",followers:"フォロワー照合",unfollow:"フォロー解除",
    collecting:"商品一覧の取得",checking:"商品調査",deleting:"商品削除",reconcile:"削除結果の確認"};
  const status = {running:"実行中",retry:"再試行待ち",stopping:"停止中",stopped:"停止済み",done:"完了",error:"要確認"};
  let selection = "", data = null, serial = 0;
  let field = 0, offset = 0;
  const roomName = a => typeof a.displayName === "string" && a.displayName.trim() || a.owner;
  function monthIndex(key) {
    if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(key)) return null;
    return Number(key.slice(0,4))*12 + Number(key.slice(5))-1;
  }
  const monthLabel = i => Math.floor(i/12)+"/"+String(i%12+1).padStart(2,"0");
  function renderTrend(rows, month) {
    const end = monthIndex(month);
    const rooms = rows.map(a => ({...a, first:monthIndex(a.start)}));
    const starts = rooms.filter(a=>a.first!==null && a.first<=end && a.series?.length).map(a=>a.first);
    $("trend").hidden = end===null || !starts.length;
    if ($("trend").hidden) {
      $("bars").replaceChildren();
      return;
    }
    const first = Math.min(...starts);
    if (end-offset<first) offset=0;
    const to = end-offset, from = Math.max(first,to-5);
    const bars = [];
    let partial = false;
    for (let i=from;i<=to;i++) {
      const active = rooms.filter(a=>a.first===null || a.first<=i);
      const amounts = active.map(a=>{
        // PCの旧版で更新された今月の値も、上の実績カードと合わせる。
        if (i===end) return field ? a.monthlyReward : a.monthly;
        return a.first===null ? null : a.series?.[i-a.first]?.[field];
      }).filter(valid);
      const incomplete = amounts.length<active.length;
      partial ||= incomplete;
      bars.push({i,incomplete,amount:amounts.length ? amounts.reduce((x,y)=>x+y,0) : null});
    }
    $("trend").classList.toggle("reward",field===1);
    $("scope").textContent = selection ? roomName(rows[0]) : "全ROOM合計";
    $("sales").setAttribute("aria-pressed",String(field===0));
    $("rewards").setAttribute("aria-pressed",String(field===1));
    $("older").disabled = from===first;
    $("newer").disabled = offset===0;
    $("range").textContent = monthLabel(from)+(from===to?"":" 〜 "+monthLabel(to));
    const amounts = bars.map(b=>b.amount).filter(valid);
    const max = Math.max(1,...amounts);
    $("bars").replaceChildren(...bars.map(({i,incomplete,amount})=>{
      const row = node("div","","bar"+(i===end?" latest":""));
      const track = node("div","","track"), fill = node("div");
      track.setAttribute("aria-hidden","true");
      fill.style.width = amount ? "max(2px, "+amount/max*100+"%)" : "0";
      track.append(fill);
      row.append(node("span",(i%12+1)+"月"),track,node("b",fmt(amount,"円")+(valid(amount)&&incomplete?"※":"")));
      return row;
    }));
    $("sum-label").textContent = "表示期間の"+(partial && amounts.length?"小計":"合計");
    $("sum").textContent = amounts.length ? fmt(amounts.reduce((x,y)=>x+y,0),"円") : "—";
    $("chart-note").hidden = !partial;
    $("chart-note").textContent = "未取得分は集計に含めません。※ は一部のROOMのみ取得、— は未取得です。";
  }
  function changeChart(key,step) {
    if (!data) return;
    field=key;
    offset=Math.max(0,offset+step);
    const {accounts,month}=data.snapshot;
    renderTrend(accounts.filter(a=>!selection||a.owner===selection),month);
  }
  $("older").onclick=()=>changeChart(field,6);
  $("newer").onclick=()=>changeChart(field,-6);
  $("sales").onclick=()=>changeChart(0,0);
  $("rewards").onclick=()=>changeChart(1,0);
  function duration(ms) {
    const minutes = Math.ceil(ms/60000);
    if (minutes < 60) return "約"+minutes+"分";
    if (minutes < 1440) return "約"+Math.floor(minutes/60)+"時間"+(minutes%60 ? minutes%60+"分" : "");
    const hours = Math.ceil(minutes/60);
    return "約"+Math.floor(hours/24)+"日"+(hours%24 ? hours%24+"時間" : "");
  }
  function remaining(account) {
    const j = account.followJob;
    // 再確認で相互フォローに変わった人も除いたPCの最新の対象数を優先。
    if (account.follow?.complete && valid(account.follow.targets)) return account.follow.targets;
    if (valid(j.targetCount) && valid(j.processed) && valid(j.skipped))
      return Math.max(0,j.targetCount-j.processed-j.skipped);
    return null;
  }
  function forecast(account, synced, stale) {
    const j = account.followJob, left = remaining(account);
    if (stale) return ["同期待ち","前回の同期時点の人数です。"];
    if (j.state !== "running") return [status[j.state] || "待機中",""];
    if (left === 0) return ["確認中","最後の処理結果を確認しています。"];
    // 以前の実行分を含む累計ではなく、この実行の開始から同期時点までのペースを使う。
    const elapsed = synced - Date.parse(j.at);
    const handled = valid(j.processed) && valid(j.skipped) ? j.processed+j.skipped : 0;
    if (!handled || !valid(left) || !(elapsed>0)) return ["計算中","処理が進むと目安を表示します。"];
    const ms = elapsed / handled * left;
    const end = new Date(synced+ms);
    if (!Number.isFinite(end.getTime())) return ["計算中",""];
    const when = end.toLocaleString("ja-JP",{timeZone:"Asia/Tokyo",month:"long",day:"numeric",hour:"numeric",
      ...(ms<86400000 ? {minute:"2-digit"} : {}),hourCycle:"h23"});
    return [duration(ms),"終了見込み　"+when+"ごろ（日本時間）"];
  }
  function renderUnfollow(rows, stale) {
    const jobs = rows.filter(a=>a.followJob?.phase==="unfollow");
    $("unfollow").hidden = !jobs.length;
    $("unfollow").replaceChildren(...jobs.map(a=>{
      const j = a.followJob;
      const card = node("article","","unfollow-card");
      const title = node("div","","row");
      const active = ["running","retry","stopping"].includes(j.state);
      title.append(node("h3","フォロー解除"),node("span",(stale && active ? "前回は" : "")+(status[j.state] || "不明"),
        "badge "+(stale || ["error","retry"].includes(j.state) ? "warn" : active ? "running" : "")));
      const [estimate,detail] = forecast(a,Date.parse(data.synced_at),stale);
      const numbers = node("div","","estimate");
      for (const [label,value] of [[stale ? "前回の残り人数" : "残り人数",fmt(remaining(a),"人")],["完了まで",estimate]]) {
        const item = node("div");
        item.append(node("span",label),node("strong",value));
        numbers.append(item);
      }
      card.append(title,node("p",roomName(a),"room-name"),numbers);
      if (detail) card.append(node("p",detail,"finish"));
      if (!stale && j.state==="running" && estimate.startsWith("約"))
        card.append(node("p","今回の平均ペースでPCを連続稼働した場合の目安です。","note"));
      return card;
    }));
  }
  function jobCard(account, isFollow, stale) {
    const j = isFollow ? account.followJob : account.productJob;
    const f = account.follow || {};
    const div = node("div","","job");
    const row = node("div","","row");
    const active = ["running","retry","stopping"].includes(j?.state);
    const label = j ? status[j.state] || "不明" : "待機中";
    const level = stale && active || ["error","retry"].includes(j?.state) ? "warn" : active ? "running" : "";
    row.append(node("h3",phases[j?.phase] || (isFollow ? "フォロー整理" : "商品整理")),
      node("span",stale && active ? "前回は"+label : label,"badge "+level));
    div.append(row);
    const qty = (n,u) => fmt(n,u);
    if (j && valid(j.targetCount) && j.targetCount > 0) {
      const progress = node("progress");
      progress.max = j.targetCount;
      progress.value = Math.min(j.targetCount, (j.processed || 0) + (j.skipped || 0));
      progress.setAttribute("aria-label","処理済み（保留を含む）");
      const unit = isFollow ? "人":"件";
      const action = j.phase === "unfollow" ? "解除" : j.phase === "deleting" ? "削除" : "確認";
      div.append(progress,node("p",action+" "+fmt(j.processed)+" / "+qty(j.targetCount,unit)+
        (valid(j.skipped)?"　保留 "+qty(j.skipped,unit):"")));
    } else if (j && valid(j.processed)) {
      div.append(node("p","確認済み "+fmt(j.processed,isFollow?"人":"件")));
    }
    div.append(node("p",isFollow
      ? "フォロー調査 "+qty(f.checked,"人")+"　照合 "+qty(f.followers,"人")+
        (f.complete ? "　解除候補 "+qty(f.targets,"人")+"　相互保護 "+qty(f.mutual,"人") : "　解除候補は未確定")
      : "削除候補 "+qty(account.candidates,"件")+"　削除済み累計 "+qty(account.deleted,"件")+
        (account.uncertain ? "　結果未確認 "+qty(account.uncertain,"件"):"")));
    return div;
  }
  function render() {
    const { accounts, month } = data.snapshot;
    const stale = !Date.parse(data.synced_at) || Date.now() - Date.parse(data.synced_at) > 180000;
    $("notice").className = stale ? "warn" : "";
    $("notice").textContent = "PC最終同期 "+date(data.synced_at)+"（日本時間）"+
      (stale?"　更新が途切れています。前回の記録を表示中です。":"");
    if (!accounts.some(a => a.owner === selection)) selection = "";
    const rows = selection ? accounts.filter(a => a.owner === selection) : accounts;
    $("dashboard").hidden = false;
    $("rooms").replaceChildren(...[null,...accounts].map(account => {
      const owner = account?.owner || "";
      const button = node("button",account ? roomName(account) : "全ROOM合計");
      if (account && accounts.some(a=>a.owner!==owner && roomName(a)===roomName(account))) button.append(node("small"," @"+owner));
      button.setAttribute("aria-pressed",String(selection===owner));
      button.onclick=()=>{selection=owner;render();};
      return button;
    }));
    const current = new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit"}).format(new Date());
    renderUnfollow(rows,stale);
    $("summary").textContent = month.replace("-","年")+"月　"+(selection ? roomName(rows[0]) : rows.length+"アカウント合計");
    renderTrend(rows,month);
    $("metrics").replaceChildren(...metrics.map(([key,label,unit])=>{
      const values = rows.map(a=>a[key]).filter(valid);
      const item = node("div","","metric");
      const name = month===current?label:label.replace("今月",Number(month.slice(5))+"月");
      item.append(node("span",name),node("strong",values.length?fmt(values.reduce((a,b)=>a+b,0),unit):"未取得"));
      if (values.length && values.length < rows.length) item.append(node("small",values.length+" / "+rows.length+" 件の小計"));
      return item;
    }));
    $("note").textContent="売上・報酬は未確定分を含み、総額は登録月からの累計です。報酬は成果報酬とランクボーナスの合計です。";
    $("jobs").replaceChildren(...rows.map(a=>{
      const article = node("article");
      const heading = node("div","","row");
      heading.append(node("strong",roomName(a)));
      if(roomName(a)!==a.owner)heading.append(node("small","@"+a.owner));
      article.append(heading,node("p","実績取得 "+date(a.metricsAt)+"　売上・報酬 "+date(a.salesAt),"note"),
        jobCard(a,false,stale),jobCard(a,true,stale));
      return article;
    }));
  }
  function reset(message,login=false) {
    data=null; selection=""; offset=0; field=0;
    $("dashboard").hidden=true;
    for(const id of ["jobs","rooms","metrics","summary","bars","scope","range","sum","sum-label","unfollow"]) $(id).replaceChildren();
    $("notice").textContent=message;
    $("login").hidden=!login;
  }
  async function refresh() {
    const n=++serial;
    $("refresh").disabled=true;
    try {
      const cloud=new window.HanakoCloudSync(window.HANAKO_CLOUD_CONFIG || {});
      if(!cloud.signedIn) return reset("ご本人の実績を見るには、PCと同じOPS同期アカウントでログインしてください。",true);
      const owner=cloud.user.id;
      const r=await cloud.authorizedFetch("/rest/v1/hanako_room_dashboard?select=snapshot,synced_at&user_id=eq."+encodeURIComponent(owner)+"&limit=1",{cache:"no-store"});
      const [next]=await r.json();
      if(n!==serial)return;
      if(cloud.readSession()?.user?.id!==owner)return reset("同期アカウントを確認してください。",true);
      $("login").hidden=true;
      if(!next?.snapshot?.accounts?.length)return reset("まだ同期されたROOMがありません。PCの整理アプリと同期アカウントを確認してください。");
      data=next;
      render();
    }catch{
      if(n===serial)reset("実績を読み込めませんでした。通信と同期ログインを確認してください。",true);
    }finally{if(n===serial)$("refresh").disabled=false;}
  }
  $("refresh").onclick=refresh;
  window.addEventListener("storage",e=>{
    if(!e.key||e.key==="hanako-cloud-session"){serial++;reset("同期状況を確認中…");refresh();}
  });
  window.addEventListener("pagehide",()=>{serial++;reset("同期状況を確認中…");});
  window.addEventListener("pageshow",e=>{if(e.persisted)refresh();});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});
  window.setInterval(()=>{if(!document.hidden&&!$("refresh").disabled)refresh();},30000);
  refresh();
})();
