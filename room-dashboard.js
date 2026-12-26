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
      const action = isFollow ? "解除" : j.phase === "deleting" ? "削除" : "確認";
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
    $("rooms").replaceChildren(...["", ...accounts.map(a=>a.owner)].map(owner => {
      const button = node("button",owner || "すべて");
      button.setAttribute("aria-pressed",String(selection===owner));
      button.onclick=()=>{selection=owner;render();};
      return button;
    }));
    const current = new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit"}).format(new Date());
    $("summary").textContent = month.replace("-","年")+"月　"+(selection || rows.length+"アカウント合計");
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
      heading.append(node("strong",a.owner));
      article.append(heading,node("p","実績取得 "+date(a.metricsAt)+"　売上・報酬 "+date(a.salesAt),"note"),
        jobCard(a,false,stale),jobCard(a,true,stale));
      return article;
    }));
  }
  function reset(message,login=false) {
    data=null; selection="";
    $("dashboard").hidden=true;
    for(const id of ["jobs","rooms","metrics","summary"]) $(id).replaceChildren();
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
