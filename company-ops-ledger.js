(() => {
"use strict";
const $=id=>document.getElementById(id);
const list=x=>Array.isArray(x)?x.filter(v=>v&&typeof v==="object"):[];
const txt=x=>typeof x==="string"?x.trim():"";
const e=(tag,t="",c="")=>{const n=document.createElement(tag);n.textContent=t;if(c)n.className=c;return n;};
const dateFmt=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"});
const timeFmt=new Intl.DateTimeFormat("ja-JP",{timeZone:"Asia/Tokyo",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const stamp=x=>typeof x==="string"&&/T.*(?:Z|[+-]\d{2}:\d{2})$/i.test(x)&&Number.isFinite(Date.parse(x))?Date.parse(x):null;
const dayOf=x=>stamp(x)===null?"":dateFmt.format(stamp(x));
const currentDay=()=>dateFmt.format(Date.now());
const kinds=new Set(["done","published","scheduled","running","failed","blocked","prepared","draft"]);
const problems=new Set(["failed","blocked"]);
const successes=new Set(["done","published"]);
const labels={trail:"仕事の足あと",attention:"要対応掲示板",highlights:"今日のハイライト"};
const icons={trail:"◫",attention:"!",highlights:"★"};
const desc={trail:"確認時刻順に、当日の記録をたどります。予約時刻は実行時刻として扱いません。",attention:"失敗・ブロックの明示記録のみを要対応とし、未確認・未実行とは分けています。",highlights:"完了・公開確認の記録から最大3件。予約や準備、未確認の数値は成果に含みません。"};
let data=null,key="",dialog=null,body=null,heading=null,summary=null,closeButton=null,active="",opener=null;
function build(p){
  const {report,dateValue,state}=p;
  const now=Date.now(),today=dateValue===currentDay(),records=[],seen=new Set();
  const status=value=>{const v=typeof state==="function"?state(value):[];return {label:txt(v?.[0])||"未確認",kind:txt(v?.[1])||"unverified"};};
  const add=(r)=>{
    const signature=JSON.stringify([r.type,r.title,r.owner,r.detail,r.kind,r.at,r.scope]);
    if(!seen.has(signature)){seen.add(signature);records.push(r);}
  };
  for(const t of list(report.tasks)){
    const scope=dayOf(t.scheduledAt),at=stamp(t.verifiedAt||t.asOf),s=status(t.status);
    if(scope!==dateValue&&dayOf(t.verifiedAt||t.asOf)!==dateValue)continue;
    if(!txt(t.title))continue;
    add({type:"タスク",title:txt(t.title),owner:txt(t.owner),detail:txt(t.note),at,scope,...s});
  }
  for(const t of list(report.posts)){
    const scope=txt(t.date),at=stamp(t.verifiedAt||t.asOf),s=status(t.status);
    if(scope!==dateValue&&dayOf(t.verifiedAt||t.asOf)!==dateValue)continue;
    if(!txt(t.topic))continue;
    add({type:"投稿",title:txt(t.topic),owner:[txt(t.brand),txt(t.platform)].filter(Boolean).join(" / "),detail:txt(t.note),at,scope,...s});
  }
  for(const role of list(p.rows)){
    if(role.rosterOnly||!txt(role.name))continue;
    const note=txt(role.note),s=status(role.status),at=stamp(role.verifiedAt||role.asOf);
    if(note)add({type:"日報",title:txt(role.name)+"の日報",owner:txt(role.team),detail:note,at,scope:dateValue,...s});
    const live=txt(role.liveTask),liveAt=stamp(role.liveUpdatedAt),ls=status(role.liveStatus);
    if(dayOf(role.liveUpdatedAt)===dateValue&&liveAt!==null&&liveAt<=now+60000&&txt(role.liveStatus)){
      // Reuse the status classifier; do not convert stale running into completion.
      // Current verified status and historical status are always named distinctly.
      const observed=typeof p.liveState==="function"?p.liveState(role,now):null;
      add({type:"作業ログ",title:txt(role.name),owner:txt(role.team),detail:live||"詳細記録なし",at:liveAt,scope:dateValue,...ls,label:txt(observed?.label)||ls.label});
    }
  }
  const usable=r=>r.at!==null&&r.at<=now+60000&&dateFmt.format(r.at)===dateValue;
  const byTime=(a,b)=>(b.at??-1)-(a.at??-1)||a.title.localeCompare(b.title,"ja");
  const trail=records.filter(r=>kinds.has(r.kind)&&usable(r)).sort(byTime);
  const scopeRecords=records.filter(r=>r.scope===dateValue);
  // If a newer verified same-day work log resolves a role's historical
  // blocked daily status, suppress its stale warning, not unrelated tasks.
  const attention=scopeRecords.filter(r=>{
    if(!problems.has(r.kind))return false;
    if(r.type!=="日報")return true;
    const name=r.title.slice(0,-3);
    return !scopeRecords.some(x=>x.type==="作業ログ"&&x.title===name&&successes.has(x.kind)&&usable(x)&&r.at!==null&&x.at>=r.at);
  }).sort(byTime);
  const unknown=scopeRecords.filter(r=>r.kind==="unverified").length;
  const allHighlights=scopeRecords.filter(r=>successes.has(r.kind)&&r.type!=="日報"&&r.type!=="作業ログ").sort(byTime);
  const highlightFallback=scopeRecords.filter(r=>successes.has(r.kind)&&(r.type==="日報"||r.type==="作業ログ")).sort(byTime);
  const highlightSeen=new Set(),highlights=[];
  for(const r of [...allHighlights,...highlightFallback]){
    const id=JSON.stringify([r.title,r.owner,r.detail]);
    if(highlightSeen.has(id))continue;
    highlightSeen.add(id);highlights.push(r);if(highlights.length===3)break;
  }
  const undated=records.filter(r=>kinds.has(r.kind)&&r.scope===dateValue&&!usable(r)).length;
  return {date:dateValue,today,updated:txt(p.reportUpdatedAt),trail,attention,highlights,unknown,undated,registered:scopeRecords.length,when:typeof p.when==="function"?p.when(dateValue):dateValue,updatedText:typeof p.jst==="function"?p.jst(p.reportUpdatedAt):""};
}
function row(r){
  const item=e("article","","ops-ledger-item"),meta=e("div","","ops-ledger-meta");
  const at=r.at!==null?dateFmt.format(r.at).replace(/-/g,"/")+" "+timeFmt.format(r.at):"確認時刻未登録";
  meta.append(e("span",r.type,"ops-ledger-type"),e("span",r.label,"ops-ledger-badge kind-"+r.kind),e("time",at));
  item.append(meta,e("strong",r.title));
  if(r.owner)item.append(e("small",r.owner));
  if(r.scope&&r.scope!==data.date)item.append(e("small","対象日 "+r.scope.replace(/-/g,"/")));
  if(r.detail)item.append(e("p",r.detail));
  return item;
}
function createDialog(){
  if(dialog)return;
  dialog=e("dialog","","ops-ledger-dialog");dialog.id="ops-ledger-dialog";dialog.hidden=true;dialog.setAttribute("aria-labelledby","ops-ledger-dialog-title");
  heading=e("h2");heading.id="ops-ledger-dialog-title";summary=e("p","","ops-ledger-dialog-summary");
  const header=e("header","","ops-ledger-dialog-header"),titles=e("div");
  titles.append(heading,summary);closeButton=e("button","×","ops-ledger-close");closeButton.type="button";closeButton.setAttribute("aria-label","閉じる");header.append(titles,closeButton);
  body=e("div","","ops-ledger-dialog-body");body.tabIndex=0;dialog.append(header,body);document.body.append(dialog);
  closeButton.addEventListener("click",close);
  dialog.addEventListener("click",ev=>{if(ev.target===dialog){const b=dialog.getBoundingClientRect();if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)close();}});
  dialog.addEventListener("cancel",ev=>{ev.preventDefault();close();});
  dialog.addEventListener("keydown",ev=>{if(ev.key==="Escape"){ev.preventDefault();close();}});
  dialog.addEventListener("close",()=>{if(active&&!dialog.open)finish();});
}
function drawDialog(preserve=false){
  if(!active||!data||!dialog)return;
  const old=preserve?body.scrollTop:0,items=data[active];
  heading.textContent=icons[active]+" "+(active==="highlights"&&!data.today?"選択日のハイライト":labels[active]);
  summary.textContent=data.when+" ／ 日報の確認記録";
  const children=[e("p",desc[active],"ops-ledger-note")];
  if(active==="trail"&&data.undated)children.push(e("p","当日対象の確認時刻がない・別日等の記録 "+data.undated+"件は時系列外。","ops-ledger-note"));
  if(active==="attention")children.push(e("p","未確認の記録 "+data.unknown+"件（要対応件数には含めません）。要対応は最後の報告状態です。","ops-ledger-note"));
  if(items.length)children.push(...items.map(row));
  else children.push(e("p",data.registered?(active==="attention"?"明示的な要対応記録はありません。全件正常を意味しません。":active==="highlights"?"完了・公開確認の成果記録はありません。": "当日の確認時刻が付いた実績記録はありません。"):"この日の記録はまだ登録されていません。","ops-ledger-empty"));
  if(data.updatedText)children.push(e("p","日報更新 "+data.updatedText,"ops-ledger-note"));
  body.replaceChildren(...children);body.scrollTop=old;
}
function open(which,button){
  if(!data)return;createDialog();if(active)close();
  active=which;opener=button;drawDialog();dialog.hidden=false;
  if(typeof dialog.showModal==="function")dialog.showModal();else dialog.setAttribute("open","");
  closeButton.focus({preventScroll:true});
}
function finish(){
  if(!dialog)return;dialog.hidden=true;active="";body.replaceChildren();body.scrollTop=0;
  const o=opener;opener=null;if(o?.isConnected&&!o.closest("[hidden]"))o.focus({preventScroll:true});
}
function close(){if(!dialog||!active)return;if(dialog.open&&typeof dialog.close==="function")dialog.close();else dialog.removeAttribute("open");if(active)finish();}
function update(p){
  const root=$("ops-ledger");
  if(!root)return;
  if(!p?.report){clear();return;}
  const next=build(p),nextKey=JSON.stringify(next);
  if(data?.date!==next.date)close();
  if(nextKey===key&&root.childElementCount)return;
  data=next;key=nextKey;
  const existing=root.querySelector(".ops-ledger-grid");
  let grid=existing;
  if(!grid){
    const cap=e("div","■ WORK LOG / 業務の記録","ops-ledger-caption");grid=e("div","","ops-ledger-grid");
    Object.keys(labels).forEach(id=>{
      const b=e("button","","ops-ledger-button");b.type="button";b.dataset.ledger=id;b.setAttribute("aria-haspopup","dialog");
      const label=e("span","","ops-ledger-label"),count=e("strong","","ops-ledger-count"),hint=e("small","","ops-ledger-hint");
      b.append(label,count,hint);b.addEventListener("click",()=>open(id,b));grid.append(b);
    });root.replaceChildren(cap,grid);
  }
  for(const b of grid.children){
    const id=b.dataset.ledger,items=data[id],count=items.length;
    const label=id==="highlights"&&!data.today?"選択日のハイライト":labels[id];
    b.children[0].textContent=icons[id]+" "+label;
    b.children[1].textContent=count+"件";
    b.children[2].textContent=id==="attention"?(data.unknown?"別途 未確認 "+data.unknown+"件":"記録を確認 ›"):"記録を確認 ›";
    b.classList.toggle("has-problem",id==="attention"&&count>0);
    b.setAttribute("aria-label",label+"、"+count+"件。"+b.children[2].textContent);
  }
  if(active)drawDialog(true);
}
function clear(){close();data=null;key="";$("ops-ledger")?.replaceChildren();}
window.HanakoOpsLedger={update,clear,close};
})();
