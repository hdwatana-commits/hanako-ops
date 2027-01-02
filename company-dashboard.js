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
  // Display aliases never alter stored reports, platform brand names or staff identity.
  const staffAliases=Object.freeze({"マナ":"クルミ","ダイチ":"ゴンダ","シオン":"シラキ","レイ":"クロダ","ユイ":"ルリ"});
  const staffIds=Object.freeze(Object.fromEntries(Object.entries(staffAliases).map(([id,label])=>[label,id])));
  const staffId=name=>Object.prototype.hasOwnProperty.call(staffIds,name)?staffIds[name]:name;
  const staffLabel=name=>Object.prototype.hasOwnProperty.call(staffAliases,name)?staffAliases[name]:name;
  const roleId=role=>role.staffId||staffId(role.name);
  const ownerLabels=value=>typeof value==="string"?value.split(/([、・,，／/+&＆\s]+)/).map(part=>staffLabel(part)).join(""):value;
  // Historical prose is changed only for old names used as distinct human
  // names (particles, honorifics, labels or punctuation), not katakana words
  // such as レイアウト, プレイ, マナー, or the child-care brand ルリ/るり.
  const proseNames=/(^|[^\p{Script=Katakana}ーA-Za-z0-9])(?:マナ|ダイチ|シオン|レイ|ユイ)(?=$|[\s、。・，．,:：;；()（）「」『』【】/／+&＆]|さん|ちゃん|氏|担当|リーダー|が|は|を|の|へ|に|と|も|から|より|まで)/gu;
  const displayProse=value=>typeof value==="string"?value.replace(proseNames,(match,prefix)=>prefix+staffLabel(match.slice(prefix.length))):value;
  function displayReport(payload){
    const out={...payload};
    for(const key of ["summaryToday","summaryTomorrow"])if(Array.isArray(payload[key]))out[key]=payload[key].map(displayProse);
    if(Array.isArray(payload.roles))out.roles=payload.roles.map(row=>{
      if(!row||typeof row!=="object")return row;
      const next={...row,name:staffLabel(typeof row.name==="string"?row.name.trim():row.name)};
      for(const key of ["note","liveTask"])if(typeof next[key]==="string")next[key]=displayProse(next[key]);
      if(row.profileComment&&typeof row.profileComment==="object"&&!Array.isArray(row.profileComment))next.profileComment={...row.profileComment,text:displayProse(row.profileComment.text),sourceNote:displayProse(row.profileComment.sourceNote)};
      return next;
    });
    if(Array.isArray(payload.tasks))out.tasks=payload.tasks.map(row=>row&&typeof row==="object"?{...row,owner:ownerLabels(row.owner),title:displayProse(row.title),note:displayProse(row.note)}:row);
    // A post's brand and topic may refer to an actual person/brand; preserve
    // both verbatim. Only internal notes and explicitly named task owners vary.
    if(Array.isArray(payload.posts))out.posts=payload.posts.map(row=>row&&typeof row==="object"?{...row,note:displayProse(row.note)}:row);
    return out;
  }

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
  const initialView=typeof URLSearchParams==="function"?new URLSearchParams(window.location?.search||"").get("view"):null;
  let report=null, serial=0, owner="", dateValue=tokyoDay(), mode=initialView==="live"?"live":initialView==="town"?"town":"daily", selectedRole="", reportUpdatedAt="";
  // Keep character nodes attached between same-layout refreshes. Replacing the
  // map every minute restarts CSS animations and loses keyboard focus.
  let liveLayoutKey=null, liveCards=[], liveHeadings=new Map();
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
  // Original 16-bit-inspired, grid-aligned sprites. Each named staff member
  // has a dedicated silhouette, wardrobe and job-related prop. No external art.
  const pixelStaff={
    "トモ": {kind:"cloud",hair:"#c3dcf4",coat:"#6f91cd",light:"#c1dcfa",prop:"star",title:"雲の指揮者"},
    "シオン":{hair:"#394e71",coat:"#4b789e",light:"#80c4e4",style:"short",hat:"glasses",prop:"chart",title:"データ博士"},
    "イロハ":{hair:"#7a3d79",coat:"#9468bc",light:"#d7aae4",style:"side",hat:"beret",prop:"palette",title:"アートディレクター"},
    "アヤメ":{hair:"#57324f",coat:"#ac6289",light:"#f3b6cb",style:"long",hat:"flower",prop:"bag",title:"お買い物案内人"},
    "コハク":{kind:"fox",hair:"#be762e",coat:"#ad7350",light:"#ffd99a",prop:"mail",title:"お返事きつね"},
    "アオイ":{hair:"#704461",coat:"#ae507e",light:"#f6c2d9",style:"bob",hat:"ribbon",prop:"book",title:"スタイル編集長"},
    "セナ":{hair:"#af693f",coat:"#cf8d79",light:"#f9c4b4",style:"pony",hat:"cap",prop:"lens",title:"トレンド探偵"},
    "ユイ":{hair:"#5c405c",coat:"#8e4974",light:"#e3a6c8",style:"twin",hat:"bow",prop:"pen",title:"ことばのデザイナー"},
    "リン":{hair:"#8d5d4f",coat:"#c36c84",light:"#ffd1ce",style:"long",hat:"heart",prop:"camera",title:"コーデ写真家"},
    "ミドリ":{hair:"#3e634c",coat:"#4c8560",light:"#acd2a5",style:"bun",hat:"chef",prop:"spoon",title:"キッチン料理長"},
    "ナギ":{kind:"owl",hair:"#646a44",coat:"#89935e",light:"#dceab3",prop:"lens",title:"整理整頓の調査員"},
    "ツムギ":{hair:"#786141",coat:"#6b956c",light:"#d1e4ac",style:"braid",hat:"scarf",prop:"pen",title:"台所メモ職人"},
    "コト":{hair:"#3e6665",coat:"#508d7e",light:"#9ad7bf",style:"short",hat:"headset",prop:"speech",title:"暮らしの聞き役"},
    "マナ":{hair:"#83653d",coat:"#69975d",light:"#d4e692",style:"bob",hat:"leaf",prop:"camera",title:"キッチン写真家"},
    "コハル":{kind:"bear",hair:"#a86738",coat:"#ce8747",light:"#ffd6a4",prop:"book",title:"育児メモのくま先生"},
    "ヒナ":{kind:"bird",hair:"#d99438",coat:"#d68a47",light:"#ffe4a0",prop:"lens",title:"ひよこ研究員"},
    "ノノ":{hair:"#b4724c",coat:"#ce875b",light:"#ffd3aa",style:"twin",hat:"star",prop:"pen",title:"やさしいメモ作家"},
    "メイ":{kind:"rabbit",hair:"#d2a07a",coat:"#e3a06e",light:"#ffddb6",prop:"speech",title:"お話うさぎ"},
    "ニコ":{hair:"#af6c43",coat:"#c88753",light:"#ffe4af",style:"bun",hat:"sun",prop:"camera",title:"にこにこ絵本係"},
    "スミレ":{hair:"#544472",coat:"#946bb7",light:"#ddc3ff",style:"long",hat:"crown",prop:"bottle",title:"スキンケア編集長"},
    "レイ":{hair:"#384962",coat:"#736aaf",light:"#c3bbfa",style:"short",hat:"glasses",prop:"lens",title:"美容成分研究員"},
    "ミオ":{hair:"#825b9c",coat:"#b382ce",light:"#eed0ff",style:"bob",hat:"moon",prop:"pen",title:"美容メモ作家"},
    "サラ":{hair:"#574d8b",coat:"#8d87c8",light:"#cfccff",style:"pony",hat:"headset",prop:"speech",title:"美容の相談係"},
    "リオ":{hair:"#8a6889",coat:"#bc83b8",light:"#f0c7f2",style:"side",hat:"spark",prop:"camera",title:"透明感クリエイター"},
    "アカネ":{kind:"cat",hair:"#b95343",coat:"#cb6350",light:"#ffd2a3",prop:"bowl",title:"カレー隊長"},
    "ダイチ":{hair:"#74543f",coat:"#ad7640",light:"#f2c67c",style:"spike",hat:"cap",prop:"lens",title:"カレーうどん探検家"},
    "ソウ":{hair:"#4d4148",coat:"#c87944",light:"#ffc991",style:"short",hat:"band",prop:"bowl",title:"うどんニュース係"}
  };
  // The approved organization roster is independent of the day's work log.
  // A partial report must never make existing members disappear. Join only by
  // unique staff name; role/team spellings in earlier logs may vary.
  // Hana is an illustrated human president (separate from these 27 agents).
  const organizationRoster=[
    ["トモ","統括","統括責任者"],
    ["シオン","本部","マーケティング分析"],
    ["イロハ","本部","クリエイティブ統括"],
    ["アヤメ","本部","ROOM販促"],
    ["コハク","本部","コミュニティ"],
    ["アオイ","ファッション","品質リーダー"],
    ["セナ","ファッション","リサーチ"],
    ["ユイ","ファッション","X制作"],
    ["リン","ファッション","Instagram制作"],
    ["ミドリ","キッチン","品質リーダー"],
    ["ナギ","キッチン","リサーチ"],
    ["ツムギ","キッチン","X制作"],
    ["コト","キッチン","Threads制作"],
    ["マナ","キッチン","Instagram制作"],
    ["コハル","子育て","品質リーダー"],
    ["ヒナ","子育て","リサーチ"],
    ["ノノ","子育て","X制作"],
    ["メイ","子育て","Threads制作"],
    ["ニコ","子育て","Instagram制作"],
    ["スミレ","美容","品質リーダー"],
    ["レイ","美容","リサーチ"],
    ["ミオ","美容","X制作"],
    ["サラ","美容","Threads制作"],
    ["リオ","美容","Instagram制作"],
    ["アカネ","カレーうどん","品質リーダー"],
    ["ダイチ","カレーうどん","リサーチ"],
    ["ソウ","カレーうどん","X制作"]
  ].map(([id,team,role])=>({name:staffLabel(id),staffId:id,team,role}));
  function rosterRoles() {
    const recorded=new Map();
    for(const row of list(report?.roles)){
      if(typeof row.name!=="string")continue;
      // A child-care brand/person called ルリ is not the fashion X staff member.
      if(row.name.trim()==="ルリ"&&/子育て|育児|childcare|parenting/i.test(String(row.team||"")))continue;
      const name=staffId(row.name.trim()), previous=recorded.get(name);
      if(!previous){recorded.set(name,row);continue;}
      // Duplicate entries cannot create extra agents. Keep the newer live
      // observation and the newer available daily details.
      const oldTime=Date.parse(previous.liveUpdatedAt||"");
      const newTime=Date.parse(row.liveUpdatedAt||"");
      const oldDaily=Date.parse(previous.verifiedAt||previous.asOf||"");
      const newDaily=Date.parse(row.verifiedAt||row.asOf||"");
      const previousNewer=Number.isFinite(oldDaily)&&(!Number.isFinite(newDaily)||oldDaily>newDaily);
      const daily=previousNewer?{...row,...previous}:{...previous,...row};
      const newerLive=Number.isFinite(oldTime)&&(!Number.isFinite(newTime)||oldTime>newTime)?previous:row;
      if(Number.isFinite(oldTime)||Number.isFinite(newTime))for(const key of ["liveStatus","liveUpdatedAt","liveTask"])daily[key]=newerLive[key];
      recorded.set(name,daily);
    }
    return organizationRoster.map(identity=>{
      const actual=recorded.get(identity.staffId);
      return actual
        ? {...actual,...identity,rosterOnly:false}
        : {...identity,status:"unknown",rosterOnly:true};
    });
  }

  const pixelTeams={
    "統括":["command","#c6dff8","SKY HQ"],"本部":["hq","#d9c9ea","STRATEGY"],
    "ファッション":["fashion","#edbbd2","STYLE"],"キッチン":["kitchen","#b5d2ab","KITCHEN"],
    "子育て":["child","#efba85","LITTLE DAYS"],"美容":["beauty","#cbb8e6","BEAUTY"],
    "カレーうどん":["curry","#eeb578","CURRY UDON"]
  };
  const PX_NS="http://www.w3.org/2000/svg";
  const pxNode=(tag,attrs={})=>{
    const n=document.createElementNS(PX_NS,tag);
    for(const [key,value] of Object.entries(attrs))n.setAttribute(key,String(value));
    return n;
  };
  function pixelPortrait(role,tag="div") {
    const name=text(role.name), id=roleId(role), p=(Object.prototype.hasOwnProperty.call(pixelStaff,id)?pixelStaff[id]:null)||{hair:"#67576b",coat:"#8592aa",light:"#d0d9e8",style:"bob",hat:"star",prop:"book",title:"スタッフ"};
    const icon=el(tag,"","pixel-avatar"+(p.kind==="cloud"?" pixel-cloud":""));
    icon.setAttribute("aria-hidden","true");
    icon.dataset.person=name;icon.title=p.title;
    const svg=pxNode("svg",{viewBox:"0 0 30 32","shape-rendering":"crispEdges","focusable":"false"});
    const ink="#413341", skin="#f9d4aa", shade="#dd9f80", blush="#e99c98", white="#fff9e6", hair=p.hair, coat=p.coat, light=p.light;
    let layer=svg;
    const group=cls=>{const g=pxNode("g",{class:cls});svg.append(g);return g;};
    const r=(x,y,w,h,c)=>layer.append(pxNode("rect",{x,y,width:w,height:h,fill:c}));
    const path=(d,c)=>layer.append(pxNode("path",{d,fill:c}));
    const star=(x,y,c)=>{r(x+1,y,1,3,c);r(x,y+1,3,1,c);};
    // ground and shoes are part of each original sprite, not status symbols.
    r(6,29,18,2,"#9b819333");
    const walk=group("pixel-walk");
    layer=walk;
    if(p.kind==="cloud"){
      path("M9 7H12V4H19V6H22V9H25V12H28V21H25V24H5V22H2V15H4V11H7V9H9Z",ink);
      path("M10 8H13V5H18V7H21V10H24V13H27V20H24V23H6V21H3V16H5V12H8V10H10Z","#f9fdff");
      path("M3 18H7V20H24V18H27V20H24V23H6V21H3Z","#b8dbed");
      r(10,13,2,3,ink);r(19,13,2,3,ink);r(8,17,3,1,"#f4a9b9");r(21,17,3,1,"#f4a9b9");r(13,18,5,1,ink);r(14,19,3,1,ink);
      r(9,24,12,3,coat);r(12,25,6,2,light);
      r(13,26,4,3,ink);r(14,26,2,2,"#f5cb55");
      star(24,5,"#e9bd60");star(3,6,"#b9d9f3");
    } else {
      // Different hairstyles and animal heads have distinct stepped outlines.
      const kind=p.kind||"human";
      if(kind==="human"){
        if(["long","side","pony","braid","twin"].includes(p.style)){
          path("M7 5H23V8H25V20H22V24H7V22H5V10H7Z",ink);
          path("M8 6H22V9H24V19H21V23H8V21H6V11H8Z",hair);
        }
        if(p.style==="pony"){r(24,10,3,10,ink);r(25,11,2,8,hair);r(24,20,2,3,ink);}
        if(p.style==="twin"){r(4,10,4,12,ink);r(22,10,4,12,ink);r(5,11,2,10,hair);r(23,11,2,10,hair);r(5,15,2,2,light);r(23,15,2,2,light);}
        if(p.style==="bun"){r(11,1,8,5,ink);r(12,2,6,3,hair);}
        if(p.style==="side"){r(4,13,5,10,ink);r(5,14,3,8,hair);}
        if(p.style==="braid"){r(23,12,4,12,ink);r(24,13,2,9,hair);r(23,21,3,1,light);}
        path("M9 4H21V6H24V9H25V16H23V20H20V22H10V20H7V17H5V9H7V6H9Z",ink);
        path("M9 7H21V9H23V16H21V19H19V20H11V19H9V16H7V10H9Z",skin);
        path("M8 7H10V5H20V6H23V8H24V12H21V9H18V11H13V9H10V13H7V9H8Z",hair);
        if(p.style==="spike"){r(9,2,2,4,hair);r(13,1,3,5,hair);r(18,3,3,4,hair);}
        if(p.style==="bob"){r(6,12,3,7,hair);r(22,11,2,8,hair);}
        if(p.style==="short"){r(9,5,12,2,hair);r(9,7,2,4,hair);r(18,8,4,2,hair);}
        r(10,10,4,1,white+"55");
        r(9,17,3,1,blush);r(19,17,3,1,blush);r(13,18,4,1,shade);
      } else {
        if(kind==="rabbit"){
          r(7,0,6,13,ink);r(17,0,6,13,ink);r(8,1,4,11,hair);r(18,1,4,11,hair);r(9,2,2,8,"#f5c8ca");r(19,2,2,8,"#f5c8ca");
        }else if(["fox","cat","owl"].includes(kind)){
          path("M5 3H9V6H12V9H7V12H5ZM25 3H21V6H18V9H23V12H25Z",ink);
          path("M6 4H8V7H10V9H6ZM24 4H22V7H20V9H24Z",hair);
          r(7,7,2,3,"#f7be9e");r(21,7,2,3,"#f7be9e");
        } else if(kind==="bear"){
          r(4,5,7,7,ink);r(19,5,7,7,ink);r(5,6,5,5,hair);r(20,6,5,5,hair);r(6,7,3,3,light);r(21,7,3,3,light);
        } else if(kind==="bird"){r(12,2,3,5,hair);r(15,4,4,4,hair);}
        path("M9 5H21V7H24V10H25V17H23V20H20V22H10V20H7V17H5V10H6V7H9Z",ink);
        path("M9 6H21V8H23V11H24V16H22V19H19V21H11V19H8V16H6V11H7V8H9Z",hair);
        if(kind==="fox"){path("M6 12H10V15H13V17H17V15H20V12H24V17H22V19H19V21H11V19H8V17H6Z",white);}
        else if(kind==="owl"){r(7,10,7,8,light);r(16,10,7,8,light);r(9,9,3,1,light);r(18,9,3,1,light);}
        else if(kind==="bird"){r(8,15,14,5,light);}
        else{r(10,15,10,5,white);r(12,14,6,2,white);}
        r(14,16,2,1,ink);r(15,17,1,2,ink);r(13,19,4,1,ink);
        if(kind==="bird"||kind==="owl"){r(13,15,4,2,"#e58d36");r(14,17,2,1,"#a7652c");}
        r(8,16,2,1,blush);r(20,16,2,1,blush);
      }
      // clothing: stepped sleeves, collar, belt or apron, visible boots.
      path("M10 21H20V22H23V27H21V29H9V27H7V22H10Z",ink);
      path("M11 22H19V23H22V26H20V28H10V26H8V23H11Z",coat);
      r(12,22,6,2,light);r(13,24,4,3,light);
      if(p.hat==="chef"||name==="ツムギ"){r(11,23,8,5,white);r(12,23,1,4,coat);r(17,23,1,4,coat);}
      if(["アオイ","スミレ","アカネ","ミドリ"].includes(name)){r(11,26,8,1,"#f5cc73");r(14,25,2,2,white);}
      layer=group("town-step-foot town-step-foot-a");r(9,28,5,2,ink);r(10,28,3,1,coat);
      layer=group("town-step-foot town-step-foot-b");r(16,28,5,2,ink);r(17,28,3,1,coat);layer=walk;
      const extra=group("pixel-eyes");layer=extra;
      r(10,13,2,3,ink);r(19,13,2,3,ink);r(10,13,1,1,"#fff");r(19,13,1,1,"#fff");
      layer=walk;
      switch(p.hat){
        case "glasses":r(8,12,6,1,ink);r(17,12,6,1,ink);r(8,13,1,4,ink);r(13,13,1,4,ink);r(17,13,1,4,ink);r(22,13,1,4,ink);r(8,17,6,1,ink);r(17,17,6,1,ink);r(14,14,3,1,ink);break;
        case "beret":path("M6 7V5H10V3H23V5H25V9H6Z",ink);path("M7 7V6H11V4H22V6H24V8H7Z",coat);r(15,2,3,1,ink);break;
        case "flower":star(21,5,"#f5b2c8");star(23,3,"#f3c474");r(23,6,2,2,white);break;
        case "ribbon":case "bow":path("M4 4H8V6H12V3H16V9H12V7H8V10H4Z",ink);r(5,5,3,4,light);r(12,4,3,4,light);r(8,6,4,2,coat);break;
        case "cap":path("M7 7V4H10V2H22V5H24V8H28V10H17V8H7Z",ink);r(8,5,14,3,coat);r(11,3,10,3,light);r(17,8,10,1,coat);break;
        case "heart":path("M20 4H23V3H26V6H25V8H23V10H21V8H19V6H20Z",ink);r(21,5,2,3,"#f7a5b9");r(23,4,2,3,"#f7a5b9");break;
        case "chef":path("M7 8V4H5V1H9V0H13V2H16V0H20V2H24V5H22V9H7Z",ink);path("M8 7V4H6V2H10V1H12V3H17V1H19V3H23V5H21V8H8Z",white);r(9,7,12,1,light);break;
        case "scarf":r(8,8,14,2,light);r(22,9,2,5,coat);break;
        case "headset":r(7,8,16,2,ink);r(5,11,3,6,ink);r(22,11,3,6,ink);r(6,12,2,4,light);r(23,12,2,4,light);r(22,17,4,1,ink);r(20,18,3,1,ink);break;
        case "leaf":path("M21 2H26V6H24V8H20V5H21Z",ink);r(22,3,3,3,light);r(20,6,4,1,coat);break;
        case "star":star(22,4,"#eebc57");star(24,2,white);break;
        case "sun":star(21,3,"#f4bd61");r(22,4,3,3,light);star(25,7,"#ffd18a");break;
        case "crown":path("M8 2H10V4H14V1H17V4H21V2H23V8H8Z",ink);path("M9 3H10V5H15V2H16V5H22V7H9Z","#e8b655");r(15,5,2,2,light);break;
        case "moon":path("M21 2H25V4H23V7H26V9H22V8H20V4H21Z","#f1ca64");break;
        case "spark":star(22,3,"#f4cf68");star(25,8,light);break;
        case "band":r(7,9,16,2,light);r(13,8,4,4,coat);r(14,9,2,2,white);break;
      }
      // separate hands move at integer pixel steps.
      const left=group("pixel-hand pixel-hand-left");layer=left;r(5,22,3,5,ink);r(6,23,2,2,coat);r(6,25,2,1,skin);
      const right=group("pixel-hand pixel-hand-right");layer=right;r(22,22,3,5,ink);r(22,23,2,2,coat);r(22,25,2,1,skin);
    }
    // Distinct equipment, placed at the character's side.
    const item=group("pixel-tool");layer=item;
    const tool=p.prop, metal="#395467", paper="#fff8dc";
    switch(tool){
      case "chart":r(22,21,8,9,ink);r(23,22,6,6,paper);r(24,25,1,2,coat);r(26,24,1,3,"#4a9d8b");r(28,23,1,4,"#de8f55");break;
      case "palette":path("M22 21H28V22H30V27H28V29H23V27H21V23H22Z",ink);r(22,23,7,4,paper);r(23,23,2,1,"#e38fa5");r(26,24,2,1,"#7fbc8c");r(23,26,2,1,"#dfb44e");break;
      case "bag":r(22,21,6,2,ink);r(21,23,8,7,ink);r(22,24,6,5,light);r(24,25,2,2,coat);break;
      case "mail":r(21,22,9,6,ink);r(22,23,7,4,paper);path("M22 23H23V24H24V25H27V24H28V23H29V24H28V25H27V26H24V25H23V24H22Z",coat);break;
      case "book":r(21,21,9,8,ink);r(22,22,3,6,paper);r(26,22,3,6,light);r(25,22,1,6,coat);r(23,24,1,1,coat);r(27,24,1,1,coat);break;
      case "lens":path("M23 20H28V21H29V26H28V27H26V29H24V27H23V26H22V21H23Z",ink);r(23,21,5,5,"#aee3eb");r(24,22,2,1,"#fff");r(27,26,2,3,coat);break;
      case "pen":r(25,19,2,10,ink);r(25,19,1,7,light);r(25,29,1,1,ink);r(21,25,4,5,paper);r(22,26,2,1,coat);break;
      case "camera":r(21,22,9,7,ink);r(22,23,7,5,coat);r(24,21,3,2,ink);r(24,24,4,4,ink);r(25,25,2,2,"#acdce6");r(28,23,1,1,paper);break;
      case "spoon":r(26,18,3,5,ink);r(27,19,1,3,"#d7ae73");r(27,23,1,7,ink);break;
      case "speech":r(21,20,9,7,ink);r(22,21,7,5,paper);r(23,27,2,2,ink);r(23,23,1,1,coat);r(25,23,1,1,coat);r(27,23,1,1,coat);break;
      case "bottle":r(24,19,3,3,ink);r(22,22,7,8,ink);r(23,23,5,6,light);r(24,25,3,2,paper);r(25,20,1,2,coat);break;
      case "bowl":r(21,23,9,2,ink);r(22,25,7,3,ink);r(23,28,5,1,ink);r(22,24,7,1,"#f7cb77");r(23,25,5,2,"#e79c52");r(24,21,1,2,"#fff1c5");r(27,20,1,3,"#fff1c5");break;
      case "star":star(25,9,"#e8b956");star(22,6,"#fae5a4");break;
    }
    icon.append(svg);return icon;
  }

  // The president is an illustrated human owner, not a tracked agent.
  // Keep this presentation-only role out of report.roles, live counts and tasks.
  const ceoMessages=[
    "今日も読者さんの役に立つ投稿をひとつずつ。見た目の可愛さも、内容の正確さも大切にしてね♡",
    "明日の投稿は今夜のうちに予約確認！ みんな、ブランドの色とリンクも最後にチェックしてね。",
    "反応やコメントを見ながら、次の投稿をもっと素敵にしていこうね♡",
    "同じテーマの繰り返しは避けて、新しい発見を届けよう！ トモ、みんなの進捗をお願いね。",
    "急ぐときこそ丁寧に。読者さんが保存したくなる、ひと工夫を入れてね♡",
    "各チームで学んだことを共有して、明日は今日より少し良い仕事にしていこうね。"
  ];
  let ceoMessageIndex=0;
  function hanaSeated() {
    const icon=el("span","","ceo-pixel");
    icon.setAttribute("aria-hidden","true");
    const svg=pxNode("svg",{viewBox:"0 0 56 40","shape-rendering":"crispEdges","focusable":"false","aria-hidden":"true"});
    const ink="#49313d",hair="#65463f",shine="#957065",pink="#d8889a",rose="#a75d75",cream="#fff0d9",skin="#f5cda9",blush="#e6a0a0";
    let layer=svg;
    const group=(className,parent=svg)=>{const g=pxNode("g",{class:className});parent.append(g);return g;};
    const rect=(x,y,width,height,fill)=>layer.append(pxNode("rect",{x,y,width,height,fill}));
    const path=(d,fill)=>layer.append(pxNode("path",{d,fill}));
    // Tall velvet chair: headrest, arms and base.
    path("M15 4H41V7H44V28H42V35H14V28H12V7H15Z",ink);
    rect(15,7,26,24,rose);rect(18,8,20,20,pink);rect(18,8,20,1,"#f0b2bb");rect(14,24,5,6,rose);rect(37,24,5,6,rose);
    rect(15,31,26,3,ink);rect(25,34,6,2,ink);rect(20,36,16,1,ink);
    // Animate just the head, not the chair, desk or card. Every movement is
    // a whole pixel in the 56x40 viewbox; the seated silhouette stays intact.
    const head=group("ceo-head-bob");layer=head;
    // Long brown hair and stepped fringe; the ribbon follows her head.
    path("M22 7H34V9H37V12H39V23H37V27H35V29H21V27H18V14H19V10H22Z",ink);
    path("M23 8H33V10H36V13H38V22H36V26H34V28H22V26H19V14H20V11H23Z",hair);
    path("M22 13H34V14H36V21H34V24H31V25H25V24H22V22H20V15H22Z",skin);
    path("M21 13H23V10H33V11H36V14H37V16H34V14H31V16H28V14H24V16H21Z",hair);
    rect(24,10,8,1,shine);rect(22,11,2,1,shine);
    rect(20,17,1,7,shine);rect(36,17,1,7,shine);
    layer=group("ceo-eyes-open",head);
    rect(23,17,2,3,ink);rect(31,17,2,3,ink);rect(23,17,1,1,"#fff9ee");rect(31,17,1,1,"#fff9ee");
    layer=group("ceo-eyes-closed",head);layer.setAttribute("opacity","0");
    // A pair of little upward-smile eyelids rather than disappearing eyes.
    rect(23,18,2,1,ink);rect(22,19,1,1,ink);rect(25,19,1,1,ink);
    rect(31,18,2,1,ink);rect(30,19,1,1,ink);rect(33,19,1,1,ink);
    layer=head;
    rect(22,21,3,1,blush);rect(31,21,3,1,blush);rect(27,22,3,1,rose);rect(28,23,1,1,"#df9b8d");
    // Ribbon and petite pearl earrings, no crown (a company president).
    path("M34 9H36V11H39V9H42V14H39V12H36V14H34Z",ink);
    rect(35,10,2,3,pink);rect(40,10,1,3,pink);rect(37,11,3,1,"#f6c0cd");
    rect(21,22,1,1,"#fff6db");rect(35,22,1,1,"#fff6db");
    layer=svg;
    path("M24 25H32V26H35V28H37V33H19V28H21V26H24Z",ink);
    path("M24 26H32V27H34V29H36V32H20V29H22V27H24Z",cream);
    rect(25,26,6,2,"#e8ae9f");rect(26,28,4,1,pink);rect(27,29,2,2,rose);
    rect(21,29,4,3,"#e5b9a4");rect(31,29,4,3,"#e5b9a4");
    // Desk front crosses the chair and lower body, unmistakably seated.
    rect(5,31,46,7,ink);rect(6,32,44,5,"#cb9473");rect(7,33,42,1,"#edc09a");
    rect(10,38,3,2,ink);rect(43,38,3,2,ink);
    rect(3,29,50,3,ink);rect(4,28,48,2,"#f5d1a7");rect(5,28,46,1,"#ffe5c6");rect(6,31,44,1,"#b47763");
    // Resting hands, paperwork, tea and a little nameplate.
    rect(21,27,4,2,skin);
    layer=group("ceo-hand-rest");rect(31,27,4,2,skin);
    // Two poses share the same sleeve connection; hand waving never detaches.
    layer=group("ceo-hand-wave");layer.setAttribute("opacity","0");
    path("M32 27H34V25H36V23H38V20H40V19H42V20H43V24H41V26H39V28H35V29H32Z",ink);
    path("M33 27H35V25H37V23H39V24H40V25H38V27H35V28H33Z",cream);
    rect(39,20,3,4,skin);rect(38,22,1,2,skin);rect(40,24,1,1,skin);
    rect(39,23,1,1,blush);
    layer=svg;
    // A tiny pink heart appears beside her wave, not on top of the face.
    layer=group("ceo-wave-heart");layer.setAttribute("opacity","0");
    path("M46 12H48V13H49V12H51V13H52V15H51V16H50V17H48V16H47V15H45V13H46Z",rose);
    path("M46 13H48V14H49V13H51V15H50V16H48V15H46Z",pink);
    rect(46,13,1,1,"#ffe2e5");
    layer=svg;
    rect(9,25,6,3,ink);rect(10,25,4,2,"#fff5e3");rect(11,24,2,1,"#b66f5d");rect(15,25,2,2,ink);rect(15,25,1,1,cream);
    rect(39,26,9,3,ink);rect(40,26,7,2,"#fdf0db");rect(41,27,3,1,rose);
    rect(22,33,12,3,ink);rect(23,34,10,1,"#f8d79a");rect(26,34,4,1,rose);
    // Subtle tea steam keeps the scene cozy; all pixels stay inside the viewbox.
    layer=group("ceo-tea-steam");layer.setAttribute("opacity","0");
    rect(11,22,1,2,"#fff5e3");rect(12,19,1,2,"#fff5e3");
    icon.append(svg);return icon;
  }
  function showCeoComment() {
    $("ceo-comment").textContent=ceoMessages[ceoMessageIndex];
  }
  function showCeo(opener=null) {
    if($("profile-position")){showSharedCeo(opener);return;}
    const dialog=$("ceo-dialog");
    if(dialog.open)return;
    const day=Date.parse(dateValue+"T00:00:00Z");
    ceoMessageIndex=Number.isFinite(day)?Math.floor(day/86400000)%ceoMessages.length:0;
    ceoMessageIndex=(ceoMessageIndex+ceoMessages.length)%ceoMessages.length;
    $("ceo-portrait").replaceChildren(hanaSeated());showCeoComment();
    if(typeof dialog.showModal==="function")dialog.showModal();
    else{dialog.setAttribute("open","");}
  }
  function closeCeo() {
    const dialog=$("ceo-dialog");
    if(typeof dialog.close==="function"){if(dialog.open)dialog.close();}
    else dialog.removeAttribute("open");
  }
  function ceoCard(daily=false) {
    const card=el("button","","ceo-card");
    card.type="button";card.setAttribute("aria-label","ハナ社長のプロフィールと社長コメントを表示");
    card.setAttribute("aria-haspopup","dialog");card.setAttribute("aria-controls",$("profile-position")?"live-detail":"ceo-dialog");
    const copy=el("span","","ceo-card-copy");
    copy.append(el("span",daily?"PRESIDENT  /  社長室":"社長室","ceo-room-label"),el("strong","ハナ社長","ceo-name"),el("small",daily?"プロフィール・社長コメント ›":"プロフィール ›","ceo-action"));
    card.append(hanaSeated(),copy);card.onclick=()=>showCeo(card);return card;
  }
  function ceoRoom(daily=false) {
    const room=el("section","","ceo-room"+(daily?" ceo-overview":""));
    room.setAttribute("aria-label","ハナ社長（エージェント集計対象外）");
    room.append(ceoCard(daily));
    return room;
  }

  function renderRoles() {
    const rows=rosterRoles(), groups=new Map();
    for(const role of rows){const team=text(role.team);if(!groups.has(team))groups.set(team,[]);groups.get(team).push(role);}
    $("role-count").textContent=rows.length+"名のエージェント（社長1名は別枠）・当日記録 "+rows.filter(role=>!role.rosterOnly).length+" / "+rows.length+"名";
    const children=[];
    for(const [team,roles] of groups){
      const grid=el("div","","role-grid"+(team==="統括"?" ceo-role-grid":""));
      if(team==="統括")grid.append(ceoRoom(true));
      for(const role of roles){
        const card=el("article","","role");
        const identity=el("div","","role-identity"),label=el("div");
        label.append(el("strong",text(role.name)),el("p",text(role.role)));
        identity.append(pixelPortrait(role),label);
        card.append(identity,role.rosterOnly?el("span","当日記録なし","badge unverified"):badge(role.status));
        if(role.note)card.append(el("p",role.note,"role-bubble"));
        else if(role.rosterOnly)card.append(el("p","担当名簿には在籍しています。当日の活動記録はありません。","minor"));
        if(role.verifiedAt||role.asOf)card.append(el("p","確認 "+jst(role.verifiedAt||role.asOf)));
        grid.append(card);
      }
      children.push(el("h3",team,"team-heading"),grid);
    }
    if(!groups.has("統括"))children.unshift(ceoRoom(true));
    if(!rows.length)children.push(empty("担当記録が未登録です。"));
    $("roles").replaceChildren(...children);
  }
  // The daily role status is a historical work record, never a live activity signal.
  // Live observations expire after 15 minutes; missing/invalid/future timestamps
  // cannot be promoted to a verified running state.
  const LIVE_MAX_AGE=15*60*1000;

  function liveState(role, now=Date.now()) {
    const raw=typeof role.liveStatus==="string"?role.liveStatus.trim().toLowerCase():"";
    const hasStamp=role.liveUpdatedAt!=null&&role.liveUpdatedAt!=="";
    const stamp=typeof role.liveUpdatedAt==="string"&&/T.*(?:Z|[+-]\d{2}:\d{2})$/i.test(role.liveUpdatedAt)?Date.parse(role.liveUpdatedAt):NaN;
    const age=now-stamp, today=dateValue===tokyoDay();
    const valid=Number.isFinite(stamp)&&age>=-60000;
    const fresh=today&&valid&&age<=LIVE_MAX_AGE;
    const reportAge=now-Date.parse(reportUpdatedAt||"");
    const reportFresh=today&&Number.isFinite(reportAge)&&reportAge>=-60000&&reportAge<=24*60*60*1000;
    const evidence=valid?jst(role.liveUpdatedAt):"稼働確認時刻なし";
    // Idle is a presentation convention based on the record, not proof that
    // an agent is continuously online. Explicit unknowns or stale running
    // records are never promoted to waiting.
    const out=(key,label,animate=false,reason="",e=evidence)=>({key,label,animate,evidence:e,reason,
      motion:({running:"work",completed:"cheer",pending:"ready",unknown:"check",blocked:"halt"})[key]});
    if(!today)return out("unknown",dateValue<tokyoDay()?"過去記録":"予定日",false,"選択した日付の記録です。現在の稼働とは別です");
    if(!valid){
      if(!raw&&!hasStamp&&reportFresh){
        const daily=state(role.status)[1];
        const name=typeof role.name==="string"?role.name:"";
        const activeTask=list(report?.tasks).some(task=>{
          const owners=typeof task.owner==="string"?task.owner.split(/[、・,，／/+&＆\s]+/):[];
          return name&&owners.includes(name)&&["running","blocked","failed"].includes(state(task.status)[1]);
        });
        if(!activeTask&&!["running","blocked","failed"].includes(daily))return out("pending","待機中",false,"当日の日報に現在割当・稼働の記録がないため、画面上は待機扱いです。常時接続を示すものではありません。","稼働記録なし");
      }
      return out("unknown","確認待ち",false,hasStamp?"現在の確認時刻が無効です":!reportFresh?"日報の最新性を確認できません":"現在の状態を確認できる記録がありません");
    }
    if(raw==="running")return fresh?out("running","作業中",true):out("unknown","確認待ち",false,"最後の作業中記録が15分より古いため、現在は再確認が必要です");
    if(["pending","scheduled","upcoming","idle","waiting"].includes(raw))return out("pending",fresh?"待機中":"待機記録",fresh,fresh?"":"最後に確認された待機状態です");
    if(["completed","complete","done"].includes(raw))return out("completed",fresh?"完了":"完了記録");
    if(["blocked","error","failed","needs_attention"].includes(raw))return out("blocked",fresh?"要対応":"要対応記録");
    return out("unknown","確認待ち",false,"現在の稼働状態が未取得です");
  }
  const roleKey=role=>JSON.stringify([role.team,roleId(role),role.role]);
  const teamOrder=["統括","本部","ファッション","キッチン","子育て","美容","カレーうどん"];
  const roleOrder=role=>["リーダー","品質リーダー","統括責任者"].includes(role.role)?0:role.role==="リサーチ"?1:2;
  // Illustrative biographies are fictional settings, not work history.
  const roleProfiles={
    "トモ":["全体の航路設計","予定・公開・成果を照合して、止まりそうな仕事をつなぐ","空の散歩と星の地図","雲ひとつずつ、空模様を確認しよう。","次の仕事の準備をして待つよ。"],
    "シオン":["数字の見える化","KPIの意味とデータの取得時点を分け、改善点を探す","方眼ノートと数独","数字は、根拠とセットで見るのが私流です。","まだ数値を読める記録がありません。"],
    "イロハ":["色と余白の設計","素材と文章の世界観を揃え、表現の重複を整える","水彩絵の具と画材屋めぐり","ひと目で伝わる景色を大切に♪","新しいキャンバスを用意して待っています。"],
    "アヤメ":["商品情報の照合","ROOMへの導線と商品説明、掲載条件を確かめる","小さな雑貨屋さん","お買い物の迷いは、丁寧にほどきたいな。","次の商品の確認を待っています。"],
    "コハク":["やわらかい応対","新着コメントを確認し、相手ごとの返信案を整える","手紙と焼き菓子","お手紙ひとつにも、心を込めたいコン♡","新しいお手紙の記録を待っているよ。"],
    "アオイ":["甘めコーデの品質管理","投稿の重複、ブランドの色、見せ方をチェックする","リボンとクローゼット整理","可愛いと信頼、どっちも譲れないね。","次のコーデの検品を待っています。"],
    "セナ":["トレンドの発見","競合の投稿と確認できる反応を比較し、仮説を立てる","虫眼鏡とカフェ散歩","小さなヒントほど、見逃さないよ。","次の調査メモを待っているところ。"],
    "ユイ":["短文のリズム","X向けのフック・文面・導線を整える","万年筆と短歌","言葉ひとつで、空気は変わるんだよね。","次の書き出しを考えられる日報を待つね。"],
    "リン":["コーデ写真の構図","Instagramの着こなし素材と色・画像の確認を担当する","フィルムカメラと夕焼け","光と余白をきれいに見せたいな。","次の撮影素材の記録を待っています。"],
    "ミドリ":["賃貸キッチンの実用性","収納の寸法、安全な使用方法、品質を確認する","ハーブティーと木の道具","暮らしがちょっとラクになるといいね。","次のチェックリストを待っています。"],
    "ナギ":["比較調査と整理","収納や家事の競合・一次資料を整理する","古い図鑑と引き出しの仕分け","気になったら、どうして？から始めるよ。","次の調査の記録を待つホー。"],
    "ツムギ":["暮らしの短文","X向けに収納の工夫を短く読みやすく組み立てる","ノートと布小物","小さな工夫を、すっと読める言葉に。","次の台所メモの準備をして待つね。"],
    "コト":["対話を生む文面","Threadsで共感・問いかけ・役立つ小話を整える","ラジオとお茶会","みんなの声を聞くのも楽しみだな。","次の暮らしの話題を待っています。"],
    "マナ":["収納図解の見せ方","Instagram向けに画像・レイアウト・視認性を整える","かごと観葉植物","目線が迷わない図解にしたいね。","次の画像制作の記録を待つね。"],
    "コハル":["子育て情報の品質確認","対象年齢や注意事項、表現の事実性を見直す","絵本と蜂蜜色の文具","やさしく、正しく、ひとつずつだよ。","次の確認事項を待っているよ。"],
    "ヒナ":["知育の調査","遊びや生活用品の根拠を確認し、発見を整理する","積み木とふわふわ毛布","気づきを小さく集めるのが好きピヨ。","次の調査を待っているピヨ。"],
    "ノノ":["やさしい文章の組み立て","X向けに選び方と生活の工夫を伝わる言葉にする","色えんぴつとシール","あたたかくて、読みやすいメモにしたいな。","次のことばの仕事を待つね。"],
    "メイ":["身近な話題の構成","Threadsで読者が答えやすい質問や生活の工夫を作る","にんじんクッキーと絵日記","ちいさな一歩も、大切にしたいぴょん。","次の話題の記録を待ってるよ。"],
    "ニコ":["暖色のビジュアル構成","Instagramの読みやすい図解、対象と安全表現を整える","折り紙と絵本の挿絵","見た瞬間にほっとできる絵を目指すね。","次のイラストの記録を待っています。"],
    "スミレ":["美容表現の品質確認","効果の断定や重複を避け、出典・使用方法を照合する","すみれ色のガラス瓶","美しさも、確かさも大切に。","次の美容メモの検品を待ちます。"],
    "レイ":["成分情報の調査","メーカーの説明と根拠から選び方を考える","標本と透明なカードケース","正確な根拠がいちばんの近道です。","次の調査記録を待っています。"],
    "ミオ":["美容の短文編集","X向けに商品選びの迷いを減らす短文を整える","月のマスキングテープ","ひとことでも選び方が伝わるといいな。","次の美容メモを待ちます。"],
    "サラ":["美容の会話設計","Threadsで共感しやすい話題と選び方を作る","香りのないハンドクリームと便箋","肌の悩みも、無理なく話せるといいね。","次の美容の話題を待っています。"],
    "リオ":["透明感のある構図","Instagramの美容素材と読みやすさを整える","淡い花とマクロレンズ","余白に、やさしい空気を残したいな。","次の画像記録を待っているね。"],
    "アカネ":["カレー記事の品質管理","話題の重複、店・商品の出典、広告表示を確認する","スパイスと招き猫","おいしい情報ほど、裏取りが大事にゃ。","次のカレーうどん案を待つにゃ。"],
    "ダイチ":["カレーうどんの調査","新商品・店舗・公式情報を探して比較する","地図と食べ歩きノート","新しい手がかりは、根拠と一緒に持ち帰るぞ。","次の調査記録を待機中だよ。"],
    "ソウ":["うどんニュースの構成","Xのニュース・交流文・ROOM紹介案を編集する","うどん鉢とラジオ","読みやすく、楽しいニュースにしたいな。","次の原稿の記録を待っています。"]
  };
  let roleDetailSignature="",roleDetailOpener=null,profileName="";

  const profileOrder=()=>["ハナ社長",...organizationRoster.map(role=>role.name)];
  function updateProfilePager(name){
    const names=profileOrder(),index=names.indexOf(name),position=$("profile-position");
    if(!position||index<0)return;
    const total=names.length,format=n=>String(n).padStart(2,"0");
    position.textContent=format(index+1)+" / "+format(total);
    position.setAttribute("aria-label",name+"、"+(index+1)+"人目、全"+total+"人");
    $("profile-prev")?.setAttribute("aria-label","前の人："+names[(index+total-1)%total]);
    $("profile-next")?.setAttribute("aria-label","次の人："+names[(index+1)%total]);
    const eyebrow=$("role-dialog-eyebrow");
    if(eyebrow)eyebrow.textContent=name==="ハナ社長"?"HANAKO COMPANY / PRESIDENT":"HANAKO COMPANY / STAFF PROFILE";
  }
  function openSharedProfile(opener=null){
    const dialog=$("live-detail");
    if(opener)roleDetailOpener=opener;
    if(!dialog.open&&!dialog.hasAttribute("open")){
      dialog.hidden=false;
      if(typeof dialog.showModal==="function")dialog.showModal();
      else dialog.setAttribute("open","");
      $("close-live-detail").focus?.({preventScroll:true});
    }
  }
  function showSharedCeo(opener=null){
    const dialog=$("live-detail"),body=$("live-detail-body"),identity=$("role-dialog-identity");
    if(!identity)return;
    if(profileName!=="ハナ社長"){
      profileName="ハナ社長";selectedRole="";roleDetailSignature="";
      const day=Date.parse(dateValue+"T00:00:00Z");
      ceoMessageIndex=Number.isFinite(day)?Math.floor(day/86400000)%ceoMessages.length:0;
      ceoMessageIndex=(ceoMessageIndex+ceoMessages.length)%ceoMessages.length;
      const head=el("div","","role-modal-head shared-ceo-head"),who=el("div","","role-modal-who");
      const name=el("h2","ハナ社長");name.id="role-dialog-title";
      who.append(name,el("p","ハナコカンパニー 代表"),el("span","社長室","role-modal-title"));
      head.append(hanaSeated(),who);identity.replaceChildren(head);
      const profile=el("p","読者に役立つ、可愛くて信頼できる発信を目指すハナコカンパニーの社長。ブランドの世界観と運用方針を大切にし、各チームの実行・品質管理は統括のトモに任せています。","shared-ceo-bio");
      const speech=el("div","","ceo-speech shared-ceo-speech");
      const comment=el("p",ceoMessages[ceoMessageIndex],"shared-ceo-comment");comment.id="role-dialog-comment";
      comment.setAttribute("aria-live","polite");
      const next=el("button","別のひとこと ›","shared-ceo-next");next.type="button";
      next.onclick=()=>{ceoMessageIndex=(ceoMessageIndex+1)%ceoMessages.length;comment.textContent=ceoMessages[ceoMessageIndex];};
      speech.append(el("h3","社長コメント"),comment,next);
      const note=el("p","コメントは会社の方針を表現した演出です。本人の発言記録や実際の業務指示ではなく、タスクの実行・変更は行いません。","minor ceo-note");
      body.replaceChildren(profile,speech,note);
      body.scrollTop=0;dialog.style.setProperty("--profile-accent","#edbbd2");
    }
    updateProfilePager(profileName);openSharedProfile(opener);
  }
  function navigateProfile(delta){
    const names=profileOrder(),index=names.indexOf(profileName);
    if(index<0||!$("live-detail").open&&!$("live-detail").hasAttribute("open"))return;
    const next=names[(index+delta+names.length)%names.length];
    if(next==="ハナ社長"){showSharedCeo();return;}
    const role=rosterRoles().find(item=>item.name===next);
    if(role)showRoleDetail(role);
  }

  const nonEmpty=value=>typeof value==="string"&&value.trim()?value.trim():"";
  const dateInTokyo=value=>value&&Number.isFinite(Date.parse(value))
    ? new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(value)):"";
  const taskOwners=task=>typeof task.owner==="string"?task.owner.split(/[、・,，／/+&＆\s]+/).filter(Boolean):[];
  function roleTaskRecords(role) {
    return list(report?.tasks).filter(task=>dateInTokyo(task.scheduledAt)===dateValue&&taskOwners(task).includes(role.name))
      .sort((a,b)=>(Date.parse(b.verifiedAt||b.asOf||b.scheduledAt)||0)-(Date.parse(a.verifiedAt||a.asOf||a.scheduledAt)||0));
  }
  function roleEvidence(role) {
    // Keep evidence verbatim, with its actual source and status. A scheduled
    // task is not a result. Date selection must never generate fake comments.
    const note=nonEmpty(role.note), live=nonEmpty(role.liveTask);
    const recordedLive=nonEmpty(role.liveStatus)&&dateInTokyo(role.liveUpdatedAt)===dateValue;
    const tasks=roleTaskRecords(role);
    const meaningfulTask=tasks.find(task=>["done","running","blocked","failed","published"].includes(state(task.status)[1]));
    const evidence=[];
    if(note)evidence.push({source:"日報メモ",status:state(role.status)[0],detail:note,when:role.verifiedAt||role.asOf||""});
    if(live&&recordedLive&&live!==note)evidence.push({source:"作業ログ",status:state(role.liveStatus)[0],detail:live,when:role.liveUpdatedAt});
    const task=meaningfulTask||tasks[0];
    if(task){
      const title=nonEmpty(task.title), taskNote=nonEmpty(task.note);
      const detail=[title,taskNote].filter(Boolean).join(" ／ ");
      if(detail)evidence.push({source:taskOwners(task).length>1?"共同担当タスク":"担当タスク",status:state(task.status)[0],detail,when:task.verifiedAt||task.asOf||task.scheduledAt,scheduledOnly:!task.verifiedAt&&!task.asOf});
    }
    return evidence;
  }
  function showRoleDetail(role,opener=null) {
    const x=liveState(role),body=$("live-detail-body"),dialog=$("live-detail");
    const [skill,style,favorite,voice,idle]=roleProfiles[roleId(role)]||["記録確認","担当業務を確認する","文具","記録を大切にします。","次の業務を待ちます。"];
    const evidence=roleEvidence(role);
    const candidate=role.profileComment;
    // Authored daily lines are only used when their exact dated source record
    // still matches; changed source notes automatically trigger fresh fallback.
    const custom=candidate&&typeof candidate==="object"&&!Array.isArray(candidate)
      &&candidate.date===dateValue&&nonEmpty(candidate.text)
      &&nonEmpty(role.note)&&candidate.sourceNote===role.note
      ? {text:nonEmpty(candidate.text),asOf:candidate.asOf||""}:null;
    const signature=JSON.stringify([roleKey(role),dateValue,x.key,x.label,x.evidence,x.reason,role.rosterOnly,role.status,evidence,custom]);
    const changedPerson=profileName!==role.name;
    profileName=role.name;selectedRole=roleKey(role);
    updateProfilePager(profileName);
    if(opener)roleDetailOpener=opener;
    if(signature!==roleDetailSignature){
      const scrollBox=$("role-dialog-identity")?body:dialog;
      const previousScroll=changedPerson?0:scrollBox.scrollTop||0;
      roleDetailSignature=signature;
      const sprite=pixelPortrait(role);
      const head=el("div","","role-modal-head"), who=el("div","","role-modal-who");
      const name=el("h2",role.name);name.id="role-dialog-title";
      who.append(name,el("p",role.team+"・"+role.role),el("span",pixelStaff[roleId(role)]?.title||role.role,"role-modal-title"));
      head.append(sprite,who);
      const bio=el("section","","role-modal-bio");
      bio.append(el("h3","プロフィール"));
      const dl=el("dl");
      for(const [label,value] of [["特技",skill],["仕事の個性",style],["好きなこと",favorite]]){
        const field=el("div");field.append(el("dt",label),el("dd",value));dl.append(field);
      }
      bio.append(dl);
      const talk=el("section","","role-modal-talk");
      talk.append(el("h3","🗨 "+when(dateValue)+" のひとこと（記録に基づく）"));
      talk.append(el("p",voice,"role-modal-voice"));
      if(evidence.length){
        const primary=evidence[0];
        const note=el("p",custom?custom.text:primary.source+"では「"+primary.detail+"」と記録されています。","role-modal-comment");
        note.id="role-dialog-comment";talk.append(note);
        talk.append(el("p","記録の状態： "+primary.status+(custom?.asOf&&Number.isFinite(Date.parse(custom.asOf))?" ／ コメント記録 "+jst(custom.asOf):""),"role-modal-source"));
      }else{
        const noRecord=dateValue===tokyoDay()
          ? (x.key==="pending"?"今日はまだ報告できる当日の業務記録がありません。"+idle:"今日はまだ報告できる当日の業務記録がありません。現在の活動は未確認です。")
          : "この日付の報告できる業務記録はありません。";
        const note=el("p",noRecord,"role-modal-comment");note.id="role-dialog-comment";talk.append(note);
      }
      const facts=el("section","","role-modal-facts");
      facts.append(el("h3","業務・稼働記録"),el("p",x.label+"　"+x.evidence,"role-modal-state"));
      if(x.reason)facts.append(el("p",x.reason,"minor"));
      if(evidence.length){
        for(const item of evidence){
          const card=el("article","","role-modal-record");
          card.append(el("strong",item.source+" ／ "+item.status),el("p",item.detail));
          if(item.when)card.append(el("small",(item.scheduledOnly?"予定時刻：":"確認時刻：")+jst(item.when)));
          facts.append(card);
        }
      }else facts.append(el("p","この日付の本人担当として紐づく業務メモ・作業ログ・タスク詳細は未登録です。","minor"));
      const disclaimer=el("p","プロフィールと語り口は演出です。業務の内容と状態は選択日の実記録から表示し、予定と成果を区別しています。","role-modal-note");
      const identity=$("role-dialog-identity");
      if(identity){identity.replaceChildren(head);body.replaceChildren(bio,talk,facts,disclaimer);}
      else body.replaceChildren(head,bio,talk,facts,disclaimer);
      const accent=pixelTeams[role.team]?.[1]||"#d9c9ea";
      dialog.style.setProperty("--profile-accent",accent);
      scrollBox.scrollTop=previousScroll;
    }
    openSharedProfile(opener);
  }
  function finishRoleDetail() {
    const dialog=$("live-detail"),opener=roleDetailOpener;
    selectedRole="";roleDetailSignature="";roleDetailOpener=null;profileName="";
    dialog.hidden=true;$("role-dialog-identity")?.replaceChildren();
    $("live-detail-body").replaceChildren();$("live-detail-body").scrollTop=0;
    if(opener?.isConnected)opener.focus?.({preventScroll:true});
  }
  function closeRoleDetail() {
    const dialog=$("live-detail");
    if(typeof dialog.close==="function"){if(dialog.open)dialog.close();}
    else dialog.removeAttribute("open");
    finishRoleDetail();
  }
  function updateLiveCard(card,role,now=Date.now()) {
    const x=liveState(role,now);
    const hash=Array.from(roleKey(role)).reduce((acc,c)=>(Math.imul(acc,31)+c.codePointAt(0))>>>0,0);
    const motion=x.motion,phase=hash%7,personality=(hash>>>4)%3;
    const cls="live-card "+x.key+" motion-"+motion+" phase-"+phase+" personality-"+personality+(x.animate?" live-animated":"");
    if(card.className!==cls)card.className=cls;
    const label=text(role.name)+"、"+text(role.role)+"、"+x.label+"。詳細を表示";
    card.setAttribute("aria-label",label);card.setAttribute("aria-haspopup","dialog");card.setAttribute("aria-controls","live-detail");
    const signal=x.key==="completed"?"✓":x.key==="blocked"?"!":x.key==="pending"?"☕":x.key==="unknown"?"?":"•";
    const task=x.key==="running"&&typeof role.liveTask==="string"&&role.liveTask.trim()?role.liveTask
      : x.key!=="unknown"&&typeof role.liveTask==="string"&&role.liveTask.trim()?role.liveTask
      : x.key==="unknown"?"現在の作業は確認待ち":x.key==="pending"?"現在の割当記録なし":state(role.status)[0];
    const change=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
    change(card.children[0].children[2],signal);
    change(card.children[1],text(role.name));change(card.children[2],text(role.role));change(card.children[3],x.label);change(card.children[4],task);
    card.onclick=()=>showRoleDetail(role,card);
    return card;
  }
  function liveCard(role,now) {
    const card=el("button");card.type="button";
    const avatar=pixelPortrait(role,"span"),props=el("span","","live-props");
    props.append(el("i","","pixel-desk"),el("i","","pixel-monitor"),el("i","","pixel-spark pixel-spark-a"),el("i","","pixel-spark pixel-spark-b"));
    const char=el("span","","live-character");
    char.append(props,avatar,el("span","","live-signal"));
    card.append(char,el("strong","","live-name"),el("span","","live-role-title"),el("span","","live-state"),el("small","","live-task"));
    return updateLiveCard(card,role,now);
  }
  // The progress board counts registered tasks, not staff or posts. Only
  // explicit completion is counted; scheduled/prepared work never counts.
  const dotDigits={
    "0":["01110","11011","11011","11011","11011","11011","01110"],
    "1":["00100","01100","00100","00100","00100","00100","01110"],
    "2":["01110","10001","00001","00010","00100","01000","11111"],
    "3":["11110","00001","00001","01110","00001","00001","11110"],
    "4":["00010","00110","01010","10010","11111","00010","00010"],
    "5":["11111","10000","10000","11110","00001","00001","11110"],
    "6":["01110","10000","10000","11110","10001","10001","01110"],
    "7":["11111","00001","00010","00100","01000","01000","01000"],
    "8":["01110","10001","10001","01110","10001","10001","01110"],
    "9":["01110","10001","10001","01111","00001","00001","01110"],
    "/":["00001","00001","00010","00100","01000","10000","10000"],
    "%":["11001","11010","00100","00100","01000","10110","00110"],
    "-":["00000","00000","00000","11111","00000","00000","00000"]
  };
  function dotDisplay(value, label, cls) {
    const wrap=el("span","","task-dot-number "+cls);
    wrap.setAttribute("role","img");wrap.setAttribute("aria-label",label);
    const chars=String(value).split("");
    const svg=pxNode("svg",{viewBox:"0 0 "+(chars.length*6-1)+" 7","aria-hidden":"true","focusable":"false","shape-rendering":"crispEdges"});
    chars.forEach((c,i)=>{
      const rows=dotDigits[c]||dotDigits["-"];
      rows.forEach((row,y)=>Array.from(row).forEach((on,x)=>{
        svg.append(pxNode("rect",{x:i*6+x,y,width:".82",height:".82",fill:on==="1"?"currentColor":"#544a46",opacity:on==="1"?1:".38"}));
      }));
    });
    wrap.append(svg);
    return wrap;
  }
  function taskDayRows(rows,day){
    const dayFmt=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"});
    let other=0,undated=0;const tasks=[],seen=new Set();
    for(const task of list(rows)){
      const stamp=typeof task.scheduledAt==="string"&&/T.*(?:Z|[+-]\d{2}:\d{2})$/i.test(task.scheduledAt)?Date.parse(task.scheduledAt):NaN;
      if(!Number.isFinite(stamp)){undated++;continue;}
      if(dayFmt.format(stamp)!==day){other++;continue;}
      const unique=JSON.stringify([task.title||"",stamp]);
      if(task.title&&seen.has(unique))continue;
      if(task.title)seen.add(unique);
      tasks.push(task);
    }
    return {tasks,other,undated};
  }
  function taskProgress(rows, day) {
    const {tasks,other,undated}=taskDayRows(rows,day);
    let total=tasks.length,done=0,blocked=0,running=0;
    for(const task of tasks){
      const kind=state(task.status)[1];
      if(kind==="done")done++;
      if(kind==="blocked"||kind==="failed")blocked++;
      if(kind==="running")running++;
    }
    const remaining=total-done;
    const percent=total?Math.floor(done*100/total):null;
    return {total,done,remaining,blocked,running,other,undated,percent};
  }
  let taskDetailKey="",taskDetailOpener=null;
  function renderTaskDetails(){
    const dialog=$("task-progress-dialog"),body=$("task-dialog-body"),summary=$("task-dialog-summary");
    if(!dialog||!body||!summary||!report)return;
    const p=taskProgress(report.tasks,dateValue),{tasks}=taskDayRows(report.tasks,dateValue);
    const key=JSON.stringify([dateValue,p,tasks]);
    if(key===taskDetailKey)return;
    taskDetailKey=key;const y=body.scrollTop||0;
    summary.textContent=when(dateValue)+"　"+(p.total?p.done+" / "+p.total+"件完了　達成率 "+p.percent+"%":"登録タスクなし・達成率未確認");
    const groups=[
      ["done","完了",["done"]],
      ["running","実行中",["running"]],
      ["attention","要対応・失敗",["blocked","failed"]],
      ["recorded","予約・公開確認（完了判定外）",["scheduled","published"]],
      ["pending","予定・未実行／準備中",["pending","prepared","draft"]],
      ["unknown","未確認",["unverified"]]
    ];
    const blocks=[];
    const note=el("p","登録タスクの実行記録から集計。『完了』の記録のみ達成率に含めます。予定と公開確認、未確認の状態は区別しています。","task-dialog-note");
    blocks.push(note);
    if(p.total){
      for(const [style,title,kinds] of groups){
        const records=tasks.filter(task=>kinds.includes(state(task.status)[1])).sort((a,b)=>Date.parse(a.scheduledAt)-Date.parse(b.scheduledAt));
        const section=el("section","","task-dialog-group "+style);
        section.append(el("h3",title+"　"+records.length+"件"));
        for(const task of records){
          const row=el("article","","task-dialog-item");
          const meta=el("div","","task-dialog-meta");
          meta.append(badge(task.status),el("span","担当 "+(nonEmpty(task.owner)||"未確認")),el("span","予定 "+jst(task.scheduledAt)));
          row.append(meta,el("strong",nonEmpty(task.title)||"名称未登録"));
          row.append(el("p",nonEmpty(task.note)||"詳細記録なし","task-dialog-text"));
          if(task.verifiedAt||task.asOf)row.append(el("small","確認 "+jst(task.verifiedAt||task.asOf)));
          else row.append(el("small","確認時刻未登録"));
          section.append(row);
        }
        blocks.push(section);
      }
    }else blocks.push(empty("この日に紐づくタスクは未登録です。未実行という意味ではありません。"));
    if(p.undated||p.other)blocks.push(el("p","集計対象外：日付未確認 "+p.undated+"件／別日 "+p.other+"件","task-dialog-note"));
    body.replaceChildren(...blocks);body.scrollTop=y;
  }
  function showTaskDetails(){
    const dialog=$("task-progress-dialog"),body=$("task-dialog-body");
    if(!dialog||!body||!report||dialog.open)return;
    taskDetailOpener=$("live-task-board");taskDetailKey="";body.scrollTop=0;
    renderTaskDetails();dialog.hidden=false;
    if(typeof dialog.showModal==="function")dialog.showModal();else dialog.setAttribute("open","");
    $("close-task-progress")?.focus?.({preventScroll:true});
  }
  function finishTaskDetails(){
    const dialog=$("task-progress-dialog"),body=$("task-dialog-body"),opener=taskDetailOpener;
    if(!dialog)return;dialog.hidden=true;taskDetailKey="";taskDetailOpener=null;
    if(body){body.replaceChildren();body.scrollTop=0;}
    if(opener?.isConnected)opener.focus?.({preventScroll:true});
  }
  function closeTaskDetails(){
    const dialog=$("task-progress-dialog");if(!dialog)return;
    if(typeof dialog.close==="function"){if(dialog.open)dialog.close();}
    else dialog.removeAttribute("open");
    finishTaskDetails();
  }
  let progressBoardKey=null;
  function renderTaskBoard() {
    const board=$("live-task-board"),p=taskProgress(report.tasks,dateValue);
    if($("task-progress-dialog")?.open)renderTaskDetails();
    const key=JSON.stringify([dateValue,p]);
    if(progressBoardKey===key&&board.children.length)return;
    progressBoardKey=key;
    const title=el("div","","progress-board-top");
    title.append(el("span","■ DAILY MISSION","progress-board-kicker"),el("span",when(dateValue)+"　詳細 ›","progress-board-date"));
    const content=el("div","","progress-board-body");
    const tally=el("div","","progress-board-tally"),rate=el("div","","progress-board-rate");
    const fraction=p.total?p.done+"/"+p.total:"-/-";
    tally.append(el("span",(dateValue===tokyoDay()?"今日":"選択日")+"の登録タスク","progress-board-label"),dotDisplay(fraction,p.total?p.done+"件完了、全"+p.total+"件":"対象日のタスク未登録","dot-fraction"),el("small","完了 / 全タスク","progress-board-unit"));
    const percent=p.percent===null?"--%":p.percent+"%";
    rate.append(el("span","達成率","progress-board-label"),dotDisplay(percent,p.percent===null?"達成率未確認":"達成率"+p.percent+"パーセント","dot-percent"));
    const bar=el("div","","progress-board-bar");
    // Twenty discrete ticks: partial progress is floored, never exaggerated.
    bar.setAttribute("role","progressbar");bar.setAttribute("aria-label","登録済み日次タスクの達成率");
    if(p.total){bar.setAttribute("aria-valuemin","0");bar.setAttribute("aria-valuemax",String(p.total));bar.setAttribute("aria-valuenow",String(p.done));bar.setAttribute("aria-valuetext",p.done+"件完了、全"+p.total+"件");}
    else{bar.setAttribute("aria-valuetext","対象日のタスク未登録");}
    for(let i=0;i<20;i++)bar.append(el("i","",p.total&&i<Math.floor(20*p.done/p.total)?"lit":""));
    rate.append(bar);
    const details=el("div","","progress-board-details");
    const badgeFor=(label,value,style)=>{const item=el("span","","progress-stat "+style);item.append(el("b",p.total?String(value):"—"),el("small",label));return item;};
    details.append(badgeFor("残り",p.remaining,"left"),badgeFor("実行中",p.running,"run"),badgeFor("要対応",p.blocked,"blocked"));
    rate.append(details);
    content.append(tally,rate);
    const foot=el("p",p.total?"完了件数は日報の実行記録から集計。未完了には実行中・要対応も含みます。":"この日のタスクは未登録です。", "progress-board-foot");
    if(p.undated||p.other)foot.textContent+=" 日付未確認 "+p.undated+"件、別日 "+p.other+"件は集計外。";
    board.replaceChildren(title,content,foot);
  }

  // Both HUDs share the exact state snapshots used by their numerical counts.
  const statusHudData=new Map();
  let statusDetailHud="",statusDetailKey="",statusDetailSig="",statusDetailOpener=null;
  const statusHudLabels=()=>[["在籍","total"],["作業中","running"],["完了","completed"],["待機中","pending"],["要対応","blocked"],[dateValue===tokyoDay()?"確認待ち":"記録のみ","unknown"]];
  function renderStatusHud(id,rows,stat){
    const hud=$(id);if(!hud)return;
    const entries=rows.map((role,i)=>({role,observed:stat[i]}));
    statusHudData.set(id,{date:dateValue,entries});
    const labels=statusHudLabels();
    if(hud.children.length!==labels.length||Array.from(hud.children).some((node,i)=>node.dataset.statusKey!==labels[i][1]||node.tagName!=="BUTTON")){
      hud.replaceChildren(...labels.map(([label,key])=>{
        const b=el("button","","town-hud-cell "+key);b.type="button";b.dataset.statusKey=key;
        b.setAttribute("aria-haspopup","dialog");b.setAttribute("aria-controls","status-detail-dialog");
        b.append(el("b",""),el("small",label));
        b.onclick=()=>showStatusDetails(id,key,b);return b;
      }));
    }
    labels.forEach(([label,key],i)=>{
      const b=hud.children[i],n=key==="total"?entries.length:entries.filter(x=>x.observed.key===key).length;
      b.firstElementChild.textContent=String(n);b.lastElementChild.textContent=label;
      b.setAttribute("aria-label",label+" "+n+"名。詳細を開く");
    });
    if($("status-detail-dialog")?.open&&statusDetailHud===id)renderStatusDetails();
  }
  function renderStatusDetails(){
    const dialog=$("status-detail-dialog"),body=$("status-detail-body"),title=$("status-detail-title"),summary=$("status-detail-summary");
    const data=statusHudData.get(statusDetailHud);
    if(!dialog||!body||!title||!summary||!report||!data||data.date!==dateValue)return;
    const label=statusHudLabels().find(x=>x[1]===statusDetailKey)?.[0]||"稼働状況";
    const entries=data.entries.filter(x=>statusDetailKey==="total"||x.observed.key===statusDetailKey)
      .map(x=>({...x,evidence:roleEvidence(x.role)}));
    const sig=JSON.stringify([dateValue,statusDetailKey,entries.map(({role,observed,evidence})=>[roleKey(role),observed,evidence])]);
    if(sig===statusDetailSig)return;
    statusDetailSig=sig;const scroll=body.scrollTop||0;
    title.textContent=label+"　"+entries.length+"名";
    summary.textContent=when(dateValue)+" ／ 選択日の日報・稼働記録";
    const note=el("p",statusDetailKey==="total"?"在籍スタッフのみ（ハナ社長は別枠）。":statusDetailKey==="pending"?"待機中には、現在の割当・稼働記録がない担当も含みます。":statusDetailKey==="unknown"?"現在の状態を確認できない担当、または別日の記録です。":"表示は確認された業務記録に基づきます。","task-dialog-note");
    const blocks=[note],groups=new Map();
    for(const entry of entries){const team=text(entry.role.team)||"その他";if(!groups.has(team))groups.set(team,[]);groups.get(team).push(entry);}
    const ranked=[...groups.entries()].sort(([a],[b])=>{const ai=teamOrder.indexOf(a),bi=teamOrder.indexOf(b);return (ai<0?99:ai)-(bi<0?99:bi)||a.localeCompare(b,"ja");});
    if(!entries.length)blocks.push(empty("この状態に該当する担当者はいません。"));
    for(const [team,staff] of ranked){
      const section=el("section","","status-detail-team");section.append(el("h3",team+"　"+staff.length+"名"));
      for(const {role,observed,evidence} of staff){
        const card=el("article","","status-detail-item "+observed.key),head=el("button","","status-person");head.type="button";
        head.setAttribute("aria-label",role.name+"のプロフィールを開く");
        const who=el("span","","status-person-name");who.append(el("strong",text(role.name)),el("small",text(role.role)));
        head.append(pixelPortrait(role),who,el("span",observed.label,"status-person-state"),el("span","›","status-person-arrow"));
        head.onclick=()=>{const opener=statusDetailOpener;closeStatusDetails();showRoleDetail(role,opener);};
        card.append(head,el("p",observed.evidence,"status-person-time"));
        if(observed.reason)card.append(el("p",observed.reason,"status-person-reason"));
        const ordered=evidence.slice().sort((a,b)=>((b.source==="作業ログ")-(a.source==="作業ログ")));
        if(ordered.length){
          for(const item of ordered.slice(0,2)){
            const record=el("div","","status-person-record");
            record.append(el("small",item.source+" ／ "+item.status+(item.when?" ／ "+(item.scheduledOnly?"予定 ":"記録 ")+jst(item.when):"")),el("p",item.detail));
            card.append(record);
          }
        }else card.append(el("p","選択日の具体的な作業記録はありません。","status-person-reason"));
        section.append(card);
      }
      blocks.push(section);
    }
    body.replaceChildren(...blocks);body.scrollTop=scroll;
  }
  function showStatusDetails(hud,key,opener){
    const dialog=$("status-detail-dialog"),body=$("status-detail-body");
    if(!report||!dialog||!body||!statusHudData.has(hud))return;
    statusDetailHud=hud;statusDetailKey=key;statusDetailOpener=opener;statusDetailSig="";body.scrollTop=0;
    renderStatusDetails();dialog.hidden=false;
    if(!dialog.open){if(typeof dialog.showModal==="function")dialog.showModal();else dialog.setAttribute("open","");}
    $("close-status-detail")?.focus?.({preventScroll:true});
  }
  function finishStatusDetails(){
    const dialog=$("status-detail-dialog"),body=$("status-detail-body"),opener=statusDetailOpener;
    if(!dialog)return;
    statusDetailHud="";statusDetailKey="";statusDetailSig="";statusDetailOpener=null;dialog.hidden=true;
    if(body){body.replaceChildren();body.scrollTop=0;}
    if(opener?.isConnected)opener.focus?.({preventScroll:true});
  }
  function closeStatusDetails(){
    const dialog=$("status-detail-dialog");if(!dialog)return;
    if(typeof dialog.close==="function"){if(dialog.open)dialog.close();}else dialog.removeAttribute("open");
    finishStatusDetails();
  }
  function renderLive() {
    if(!report)return;
    const rows=rosterRoles(), groups=new Map(), now=Date.now();
    for(const role of rows){const team=text(role.team);if(!groups.has(team))groups.set(team,[]);groups.get(team).push(role);}
    const stat=rows.map(role=>liveState(role,now));
    renderStatusHud("live-hud",rows,stat);
    window.HanakoOpsLedger?.update({report,dateValue,rows,reportUpdatedAt,state,liveState,roleEvidence,when,jst});
    $("live-clock").textContent=when(dateValue)+" · 日報更新 "+jst(reportUpdatedAt);
    $("live-legend").textContent=dateValue!==tokyoDay()?"過去・将来の日報です。現在稼働として表示せず、記録を参照します。"
      : "在籍27名（ハナ社長は別枠）。待機中＝現在の割当・稼働記録なし、または待機を確認。古い作業中や不明状態は確認待ち。アニメは演出です。";
    const ranked=[...groups.entries()].sort(([a],[b])=>{
      const ar=teamOrder.indexOf(a),br=teamOrder.indexOf(b);
      return (ar<0?99:ar)-(br<0?99:br)||a.localeCompare(b,"ja");
    }).map(([team,staff])=>[team,staff.slice().sort((a,b)=>roleOrder(a)-roleOrder(b))]);
    const layoutKey=JSON.stringify(ranked.map(([team,staff])=>[team,staff.map(roleKey)]));
    const headingText=staff=>{
      const active=staff.filter(role=>liveState(role,now).key==="running").length;
      return active?active+"名 作業中 / "+staff.length+"名":staff.length+"名 在籍";
    };
    if(layoutKey===liveLayoutKey){
      // Never detach a character from the document just to refresh its data.
      // Assigning the same class name would also disturb some browser animations.
      let pos=0;
      for(const [team,staff] of ranked){
        const heading=liveHeadings.get(team),label=headingText(staff);
        if(heading.textContent!==label)heading.textContent=label;
        for(const role of staff)updateLiveCard(liveCards[pos++],role,now);
      }
    }else{
      const map=$("live-map"), commander=el("div","","live-upper"), hq=el("div","","live-upper hq"), branches=el("div","","live-branches");
      liveCards=[];liveHeadings=new Map();
      for(const [team,staff] of ranked){
        const wing=el("section","","live-wing");
        const room=(Object.prototype.hasOwnProperty.call(pixelTeams,team)?pixelTeams[team]:null)||["other","#d6c6d6","OFFICE"];wing.dataset.room=room[0];wing.style.setProperty("--room-color",room[1]);
        if(team==="統括")wing.className+=" command-wing";
        else if(team==="本部")wing.className+=" hq-wing";
        const heading=el("div","","wing-heading"), count=el("small",headingText(staff));
        const roomLabel=el("span",room[2],"wing-room-label");
        heading.append(el("h3",team),roomLabel,count);liveHeadings.set(team,count);
        const grid=el("div","","wing-grid");
        for(const role of staff){const card=liveCard(role,now);grid.append(card);liveCards.push(card);}
        wing.append(heading,grid);
        (team==="統括"?commander:team==="本部"?hq:branches).append(wing);
      }
      const contents=[];
      const lobby=el("div","","pixel-lobby");lobby.setAttribute("aria-hidden","true");
      lobby.append(el("span","","pixel-window"),el("span","HANAKO COMPANY","pixel-office-sign"),el("span","","pixel-window"));
      lobby.append(el("i","","pixel-plant plant-left"),el("i","","pixel-plant plant-right"));
      const topRow=el("div","","live-command-row");
      topRow.append(ceoRoom());
      if(commander.children.length)topRow.append(commander);else topRow.className+=" no-command";
      if(hq.children.length)topRow.append(hq);else topRow.className+=" no-hq";
      contents.push(lobby,topRow);
      if(!ranked.length)contents.push(empty("担当記録が未登録です。"));
      if(branches.children.length)contents.push(branches);
      map.replaceChildren(...(contents.length?contents:[empty("担当記録が未登録です。")]));
      liveLayoutKey=layoutKey;
    }
    renderTaskBoard();
    if(selectedRole){const found=rows.find(x=>roleKey(x)===selectedRole);if(found)showRoleDetail(found);else closeRoleDetail();}
  }
  // HANAKO TOWN: an original, decorative RPG-style workplace map. Position
  // changes are purely local presentation and never touch authenticated data.
  const townRoomSpecs=[
    {id:"fashion",team:"ファッション",name:"ファッション室",subtitle:"STYLE ATELIER",color:"#e8bacc",floor:"#f7e8e9"},
    {id:"command",team:"統括",name:"社長室・統括",subtitle:"PRESIDENT HQ",color:"#d6c0df",floor:"#ede6f6"},
    {id:"kitchen",team:"キッチン",name:"キッチン室",subtitle:"KITCHEN LAB",color:"#a8c7aa",floor:"#e8f0da"},
    {id:"child",team:"子育て",name:"子育て室",subtitle:"LITTLE DAYS",color:"#eeb78f",floor:"#fae5ce"},
    {id:"hq",team:"本部",name:"横断本部",subtitle:"STRATEGY & CREATIVE",color:"#a7c8df",floor:"#e1edf5"},
    {id:"beauty",team:"美容",name:"美容室",subtitle:"BEAUTY STUDIO",color:"#cbb4e1",floor:"#f1e7f6"},
    {id:"curry",team:"カレーうどん",name:"カレーうどん室",subtitle:"CURRY LAB",color:"#e7ad75",floor:"#f6e5c9"},
    {id:"lounge",team:"",name:"みんなの休憩広場",subtitle:"COFFEE & GARDEN",color:"#add1aa",floor:"#deebcc"}
  ];
  const townCards=new Map();
  let townBuilt=false;
  // Pixel furnishings are original art drawn from simple integer-grid shapes.
  function townFurniture(id){
    const svg=pxNode("svg",{viewBox:"0 0 84 24","shape-rendering":"crispEdges","aria-hidden":"true",focusable:"false"});
    const ink="#5f4a56", cream="#fff0d5", wood="#b9815e", gold="#e3bd6c", leaf="#779c72", blue="#9fc5d8", pink="#d991a8", dark="#775a70";
    const r=(x,y,w,h,fill)=>svg.append(pxNode("rect",{x,y,width:w,height:h,fill}));
    const p=(d,fill)=>svg.append(pxNode("path",{d,fill}));
    function windowAt(x){
      r(x,1,18,15,ink);r(x+2,3,14,11,"#b5dce8");r(x+3,4,4,3,"#f4fcf6");r(x+8,3,2,11,ink);r(x+2,8,14,2,ink);r(x,15,18,2,wood);
    }
    function plant(x,y){
      p("M"+(x+2)+" "+(y+9)+"h12v2h-1v6h-10v-6h-1z",ink);
      r(x+4,y+12,8,4,"#ce9872");r(x+3,y+10,10,2,cream);
      p("M"+(x+7)+" "+(y+9)+"h2v-4h5v-3h-3v-2h-3v3h-4v-2h-3v3h2v3h4z",leaf);
      r(x+7,y+6,2,5,"#507c56");
    }
    function shelf(x,y,w){
      r(x,y,w,17,ink);r(x+2,y+2,w-4,13,"#d5ad84");r(x+2,y+7,w-4,2,wood);r(x+1,y+15,w-2,2,wood);
    }
    function bottle(x,y,c){
      r(x+2,y,3,2,ink);r(x+1,y+2,5,2,c);r(x,y+4,7,8,ink);r(x+1,y+5,5,6,c);r(x+2,y+7,3,2,cream);
    }
    if(id==="fashion"){
      r(1,1,27,19,ink);r(3,3,23,2,wood);r(3,19,23,1,wood);
      for(let i=0;i<3;i++){const x=6+i*7;r(x+2,5,2,2,ink);p("M"+x+" 8h6v3h2v7h-8v-7h0z",[pink,"#c1aae1","#e1c18e"][i]);}
      p("M33 4h15v16h-15z",ink);r(35,6,11,12,"#e4f2ef");p("M36 6h3v3h-3z",cream);r(38,20,5,3,wood);
      r(57,3,2,17,ink);r(68,3,2,17,ink);r(56,3,15,2,wood);
      p("M60 6h6v3h2v4h-2v7h-6v-7h-3v-4h3z",pink);plant(72,3);
    }else if(id==="command"){
      windowAt(2);windowAt(25);r(48,2,17,12,ink);r(50,4,13,8,cream);r(52,6,9,1,pink);r(52,8,6,1,wood);r(53,14,7,2,wood);
      plant(69,4);r(3,20,38,2,wood);r(6,18,32,2,"#d8b295");
    }else if(id==="kitchen"){
      r(2,2,80,4,ink);r(3,3,78,2,wood);
      for(let i=0;i<5;i++){r(8+i*9,6,2,3,ink);r(7+i*9,9,4,6,i%2?cream:"#a2c1ad");}
      r(1,17,81,5,ink);r(3,15,76,3,"#f4d9b6");r(3,19,76,2,wood);
      r(5,12,17,9,blue);r(7,13,13,6,"#78a8bd");r(11,9,2,5,ink);
      r(49,12,24,9,ink);r(51,13,20,7,"#a9b4ad");r(53,14,6,4,ink);r(63,14,6,4,ink);r(74,10,3,5,pink);
    }else if(id==="child"){
      shelf(1,2,30);r(5,4,6,5,pink);r(12,4,6,5,gold);r(20,4,7,5,blue);
      r(5,11,6,4,"#c9a5df");r(13,11,5,4,leaf);r(21,11,6,4,cream);
      p("M38 8h4v-3h4v3h5v-3h4v3h4v10h-3v3h-15v-3h-3z",ink);r(40,9,17,9,"#d8a777");r(43,12,2,2,ink);r(52,12,2,2,ink);r(47,15,3,2,cream);
      r(66,12,6,8,gold);r(73,10,7,10,pink);r(70,4,7,6,blue);r(65,20,17,2,wood);
    }else if(id==="hq"){
      windowAt(1);r(23,3,28,15,ink);r(25,5,24,11,cream);r(28,12,3,3,pink);r(34,9,3,6,blue);r(40,7,3,8,leaf);r(46,10,1,5,gold);
      shelf(55,2,28);for(let i=0;i<4;i++){r(58+i*5,4,4,4,[pink,blue,gold,leaf][i]);r(58+i*5,11,4,4,[leaf,pink,blue,gold][i]);}
    }else if(id==="beauty"){
      p("M3 2h24v2h2v17h-28v-17h2z",ink);r(4,5,22,14,"#cce3e7");r(7,5,5,3,"#f7fff6");r(3,20,26,2,wood);
      bottle(33,6,"#e3b9d7");bottle(43,3,"#c8bbe3");bottle(53,8,cream);bottle(63,4,blue);r(31,20,41,2,wood);plant(72,3);
    }else if(id==="curry"){
      r(1,1,29,3,ink);for(let i=0;i<3;i++){r(2+i*9,4,8,11,"#c8704f");r(4+i*9,6,3,8,cream);}
      r(38,15,30,6,ink);r(40,16,26,3,wood);p("M41 7h24v3h3v3h-3v6h-24v-6h-3v-3h3z",ink);r(43,10,20,7,"#a85e48");r(43,8,20,2,"#dbba8e");r(49,5,8,3,ink);
      r(49,2,1,2,cream);r(54,0,1,3,cream);r(58,3,1,2,cream);
      p("M72 10h11v4h-2v4h-7v-4h-2z",ink);r(74,11,7,3,gold);r(75,14,5,3,"#e0884b");
    }else if(id==="lounge"){
      // Quiet lounge, sofa, coffee service, pond-like rug, and plants.
      plant(1,3);p("M20 3h24v2h4v12h-30v-12h2z",ink);r(21,5,22,8,"#c2b1d5");r(20,13,26,3,"#a28ab7");r(24,7,8,5,cream);r(35,7,6,5,pink);
      r(24,17,2,2,ink);r(40,17,2,2,ink);r(54,13,19,8,ink);r(56,12,15,7,wood);r(58,11,5,3,cream);r(63,12,2,1,cream);r(67,12,3,4,pink);plant(70,2);
    }
    return svg;
  }
  function townJob(role){
    if(!role)return "president";
    if(role.role==="リサーチ")return "research";
    if(role.role.includes("リーダー")||role.team==="統括")return "leader";
    if(role.role.includes("Instagram")||role.name==="イロハ")return "creative";
    if(role.team==="本部")return "support";
    return "writing";
  }
  // A shared outdoor map. Stations are fixed landmarks, but sprites can travel
  // across the open grounds. All movement is presentation-only.
  let townTouchCount=0,townWalkCursor=0;
  // Original asymmetrical room plans: coordinates, door cuts and walls
  // are shared with the drawn SVGs. Station locations stay independent of data.
  const townLayouts={"desktop":{"w":640,"h":384,"rooms":{"fashion":{"b":[178,6,220,132],"doors":[["b",272,300],["l",65,90]],"sign":[288,17],"homes":[[215,61],[249,79],[339,60],[353,104]]},"command":{"b":[6,6,160,103],"doors":[["r",65,90],["b",72,100]],"sign":[86,17],"homes":[[48,60],[117,77]]},"hq":{"b":[410,6,224,103],"doors":[["l",60,84],["b",507,535]],"sign":[522,17],"homes":[[450,55],[487,69],[564,54],[590,84]]},"child":{"b":[6,151,241,132],"doors":[["r",199,225],["b",145,172]],"sign":[126,162],"homes":[[49,192],[87,209],[193,191],[123,247],[163,234]]},"kitchen":{"b":[259,151,168,132],"doors":[["l",199,225],["b",345,369]],"sign":[344,162],"homes":[[285,190],[328,204],[394,190],[311,249],[352,237]]},"beauty":{"b":[439,109,195,174],"doors":[["t",507,535],["l",205,230],["b",524,550]],"sign":[536,120],"homes":[[474,165],[513,180],[593,167],[525,234],[572,247]]},"curry":{"b":[6,295,155,83],"doors":[["r",333,356]],"sign":[82,306],"homes":[[34,345],[71,358],[129,342]]},"lounge":{"b":[168,291,466,87],"doors":[],"sign":[407,301],"homes":[]}},"walkTo":[[172,77],[85,129],[253,143],[404,116],[253,220],[433,210],[349,289],[510,290],[321,337],[460,335],[212,288],[522,112],[564,351]],"obstacles":[[0,0,640,4],[0,380,640,4],[0,0,4,384],[636,0,4,384],[178,6,220,5],[178,133,94,5],[300,133,98,5],[178,6,5,59],[178,90,5,48],[393,6,5,132],[6,6,160,5],[6,104,66,5],[100,104,66,5],[6,6,5,103],[161,6,5,59],[161,90,5,19],[410,6,224,5],[410,104,97,5],[535,104,99,5],[410,6,5,54],[410,84,5,25],[629,6,5,103],[6,151,241,5],[6,278,139,5],[172,278,75,5],[6,151,5,132],[242,151,5,48],[242,225,5,58],[259,151,168,5],[259,278,86,5],[369,278,58,5],[259,151,5,48],[259,225,5,58],[422,151,5,132],[439,109,68,5],[535,109,99,5],[439,278,85,5],[550,278,84,5],[439,109,5,96],[439,230,5,53],[629,109,5,174],[6,295,155,5],[6,373,155,5],[6,295,5,83],[156,295,5,38],[156,356,5,22],[270,32,35,29],[279,83,17,16],[111,174,29,20],[272,260,30,12],[452,217,23,15],[67,309,30,12]]},"mobile":{"w":384,"h":496,"rooms":{"fashion":{"b":[158,6,220,119],"doors":[["l",65,89],["b",293,318]],"sign":[268,17],"homes":[[188,54],[223,74],[337,53],[340,100]]},"command":{"b":[6,6,141,96],"doors":[["r",65,89],["b",62,87]],"sign":[76,17],"homes":[[41,61],[108,75]]},"hq":{"b":[237,137,141,95],"doors":[["l",173,199],["b",293,318],["t",293,318]],"sign":[308,148],"homes":[[267,174],[301,189],[345,176],[337,215]]},"kitchen":{"b":[6,138,196,100],"doors":[["r",186,211]],"sign":[105,149],"homes":[[49,181],[89,197],[170,181],[118,222],[160,217]]},"child":{"b":[6,251,216,128],"doors":[["r",313,338]],"sign":[115,262],"homes":[[49,292],[85,308],[176,293],[105,347],[154,333]]},"beauty":{"b":[234,232,144,159],"doors":[["t",293,318],["l",315,338]],"sign":[306,243],"homes":[[266,275],[307,292],[346,275],[268,335],[332,362]]},"curry":{"b":[6,392,141,98],"doors":[["r",440,463]],"sign":[76,403],"homes":[[35,438],[75,453],[119,435]]},"lounge":{"b":[153,399,225,91],"doors":[],"sign":[268,410],"homes":[]}},"walkTo":[[152,76],[76,115],[230,131],[218,199],[224,243],[228,322],[150,385],[271,396],[238,448],[320,448],[306,233],[305,131]],"obstacles":[[0,0,384,4],[0,492,384,4],[0,0,4,496],[380,0,4,496],[158,6,220,5],[158,120,135,5],[318,120,60,5],[158,6,5,59],[158,89,5,36],[373,6,5,119],[6,6,141,5],[6,97,56,5],[87,97,60,5],[6,6,5,96],[142,6,5,59],[142,89,5,13],[237,137,56,5],[318,137,60,5],[237,227,56,5],[318,227,60,5],[237,137,5,36],[237,199,5,33],[373,137,5,95],[6,138,196,5],[6,233,196,5],[6,138,5,100],[197,138,5,48],[197,211,5,27],[6,251,216,5],[6,374,216,5],[6,251,5,128],[217,251,5,62],[217,338,5,41],[234,232,59,5],[318,232,60,5],[234,386,144,5],[234,232,5,83],[234,338,5,53],[373,232,5,159],[6,392,141,5],[6,485,141,5],[6,392,5,98],[142,392,5,48],[142,463,5,27],[259,31,32,25],[273,82,15,13],[117,270,22,14],[14,218,26,10],[241,307,20,11],[56,410,29,12]]}};
  const townMobile=()=>!!window.matchMedia?.("(max-width:720px)").matches;
  const townSlides={"desktop":{"x":346,"y":305,"scale":0.86,"hit":[343,301,50,49],"base":[352,333],"top":[358,310],"mid":[373,320],"end":[386,333],"label":[369,349]},"mobile":{"x":257,"y":423,"scale":0.8,"hit":[254,419,43,47],"base":[263,448],"top":[269,428],"mid":[282,437],"end":[294,448],"label":[276,460]}};
  // Four independently hand-drawn locations use the same report and agents.
  // Layout JSON is bundled locally, not fetched from arbitrary URLs.
  const townMapMeta=[
    {id:"classic",name:"本社オフィス",song:"town",short:"本社"},
    {id:"resort",name:"海辺のリゾートオフィス",song:"resort",short:"リゾート"},
    {id:"skyscraper",name:"超高層高級オフィス",song:"skyscraper",short:"高層"},
    {id:"future",name:"超未来オフィス",song:"future",short:"未来"}
  ];
  const townLayoutsExpected={fashion:4,command:2,hq:4,child:5,kitchen:5,beauty:5,curry:3,lounge:0};
  function townValidVariant(v){
    if(!v?.layout||!v?.gimmicks)return false;
    return ["desktop","mobile"].every(k=>{
      const l=v.layout[k],gs=v.gimmicks[k];
      if(!l||!l.rooms||!Number.isFinite(l.w)||!Number.isFinite(l.h)||l.w<=0||l.h<=0||!Array.isArray(l.obstacles)||!Array.isArray(l.walkTo)||!Array.isArray(gs)||!gs.length||gs.length>2)return false;
      const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<=l.w&&p[1]>=0&&p[1]<=l.h;
      if(!Object.entries(townLayoutsExpected).every(([id,n])=>Array.isArray(l.rooms[id]?.homes)&&l.rooms[id].homes.length===n&&point(l.rooms[id].sign)&&l.rooms[id].homes.every(point)))return false;
      return gs.every(g=>typeof g.name==="string"&&Array.isArray(g.hit)&&g.hit.length===4&&g.hit.every(Number.isFinite)&&g.hit[2]>0&&g.hit[3]>0&&point(g.label)&&Array.isArray(g.stages)&&g.stages.length>1&&g.stages.every(s=>point(s.p)));
    });
  }
  function classicPlay(g){return {name:"すべり台",id:"slide",label:g.label,hit:g.hit,stages:[{p:g.base,phase:"approach"},{p:g.top,phase:"climb",time:.55,pause:180},{p:g.mid,phase:"slide",time:.36},{p:g.end,phase:"slide",time:.38,pause:300}]};}
  const townVariants={classic:{layout:townLayouts,gimmicks:{desktop:[classicPlay(townSlides.desktop)],mobile:[classicPlay(townSlides.mobile)]}}};
  for(const m of townMapMeta.slice(1)){const v=window.HanakoTownLocations?.[m.id];if(townValidVariant(v))townVariants[m.id]=v;}
  let townLocationId="classic",gameLocationId="classic";
  const gameMode=()=>["live","town","status","battle"].includes(mode);
  const townSavedTracks={};
  try{
    const q=new URLSearchParams(window.location.search).get("location"),saved=window.localStorage?.getItem("hanako-town-location");
    if(saved&&townVariants[saved])townLocationId=saved;
    if(q&&townVariants[q])townLocationId=q;
    const last=window.localStorage?.getItem("hanako-game-location");
    gameLocationId=initialView==="live"||q==="live"||(!q&&last==="live")?"live":q==="status"||(!q&&last==="status")?"status":q==="battle"||(!q&&last==="battle")?"battle":townLocationId;
    if(mode!=="daily")mode=gameLocationId==="live"?"live":gameLocationId==="status"?"status":gameLocationId==="battle"?"battle":"town";
  }catch{if(mode==="live")gameLocationId="live";}
  const gameLocation=()=>mode==="battle"?"battle":mode==="status"?"status":mode==="live"?"live":mode==="town"?townLocationId:gameLocationId;
  const activeTown=()=>townVariants[townLocationId]||townVariants.classic;
  const activeTownMeta=()=>townMapMeta.find(m=>m.id===townLocationId)||townMapMeta[0];
  const townLayout=()=>activeTown().layout[townMobile()?"mobile":"desktop"];
  const townGimmicks=()=>activeTown().gimmicks[townMobile()?"mobile":"desktop"];
  const townPct=(p,l)=>[p[0]*100/l.w,p[1]*100/l.h];
  const townWorld=(p,l)=>[p[0]*l.w/100,p[1]*l.h/100];
  function townPlace(id){const a=activeTown().layout;return {desktop:townPct(a.desktop.rooms[id].sign,a.desktop),mobile:townPct(a.mobile.rooms[id].sign,a.mobile)};}
  function townHome(spec,index,count,mobile){
    const l=activeTown().layout[mobile?"mobile":"desktop"],r=l.rooms[spec.id];
    return townPct(r.homes[index]||r.sign,l);
  }

  // Use the very same wall rectangles as the artwork. A fine four-way grid
  // allows characters to walk through doorways, not cut across walls.
  const townNavCache=new Map();
  function townNav(l){
    if(townNavCache.has(l))return townNavCache.get(l);
    const step=3,cols=Math.ceil(l.w/step),rows=Math.ceil(l.h/step),n=cols*rows;
    const walkable=new Uint8Array(n),point=id=>[(id%cols)*step+1.5,Math.floor(id/cols)*step+1.5];
    for(let id=0;id<n;id++){const [x,y]=point(id);walkable[id]=+(x>=4&&y>=4&&x<l.w-4&&y<l.h-4&&!l.obstacles.some(([a,b,w,h])=>x>=a-.55&&x<a+w+.55&&y>=b-.55&&y<b+h+.55));}
    const near=p=>{
      const gx=Math.max(0,Math.min(cols-1,Math.floor(p[0]/step))),gy=Math.max(0,Math.min(rows-1,Math.floor(p[1]/step)));
      let best=-1,score=Infinity;
      for(let radius=0;radius<=8;radius++){for(let yy=Math.max(0,gy-radius);yy<=Math.min(rows-1,gy+radius);yy++)for(let xx=Math.max(0,gx-radius);xx<=Math.min(cols-1,gx+radius);xx++){const id=yy*cols+xx;if(!walkable[id])continue;const t=point(id),d=(t[0]-p[0])**2+(t[1]-p[1])**2;if(d<score){score=d;best=id;}}if(best>=0&&radius*step>Math.sqrt(score)+step)break;}
      return best;
    };
    const nav={cols,rows,n,walkable,point,near};townNavCache.set(l,nav);return nav;
  }
  function townRoute(l,start,end){
    const g=townNav(l),from=g.near(start),to=g.near(end);if(from<0||to<0)return [];
    if(from===to)return [end];
    const came=new Int32Array(g.n);came.fill(-2);came[from]=-1;
    const q=new Int32Array(g.n);q[0]=from;let h=0,t=1;
    while(h<t&&came[to]===-2){
      const v=q[h++],x=v%g.cols,y=Math.floor(v/g.cols);
      const nb=[x>0?v-1:-1,x+1<g.cols?v+1:-1,y>0?v-g.cols:-1,y+1<g.rows?v+g.cols:-1];
      for(const w of nb)if(w>=0&&g.walkable[w]&&came[w]===-2){came[w]=v;q[t++]=w;}
    }
    if(came[to]===-2)return [];
    const chain=[];for(let v=to;v!==-1;v=came[v])chain.push(v);chain.reverse();
    const points=[g.point(chain[0])];
    let dir=chain[1]-chain[0];
    for(let i=1;i<chain.length-1;i++){const next=chain[i+1]-chain[i];if(next!==dir){points.push(g.point(chain[i]));dir=next;}}
    points.push(g.point(to),end);
    return points.filter((p,i)=>!i||Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1])>.15);
  }
  // Moving walkways are part of the future map, with directional movement
  // and actual transport. Split each route at the belt edge so other
  // segments retain normal walking speed.
  const townBelts=()=>activeTown().movingWalkways?.[townMobile()?"mobile":"desktop"]||[];
  const townBeltVector=b=>({left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[b.direction]||[0,0]);
  const townInBelt=(p,b)=>{const [x,y,w,h]=b.rect;return p[0]>=x&&p[0]<=x+w&&p[1]>=y&&p[1]<=y+h;};
  function townBeltEnds(b){
    const [x,y,w,h]=b.rect,horizontal=w>h,a=horizontal?[x+3,y+h/2]:[x+w/2,y+3],z=horizontal?[x+w-3,y+h/2]:[x+w/2,y+h-3];
    return ["left","up"].includes(b.direction)?[z,a]:[a,z];
  }
  function townBeltSegments(points,start){
    if(!townBelts().length)return points;
    const out=[];let a=start;
    for(const z of points){
      const dx=z[0]-a[0],dy=z[1]-a[1],cuts=[1];
      // Include intersections with both axes of every lane.
      for(const b of townBelts()){
        const [x,y,w,h]=b.rect;
        if(Math.abs(dx)>.01)for(const edge of [x,x+w]){const t=(edge-a[0])/dx,yy=a[1]+dy*t;if(t>.001&&t<.999&&yy>=y&&yy<=y+h)cuts.push(t);}
        if(Math.abs(dy)>.01)for(const edge of [y,y+h]){const t=(edge-a[1])/dy,xx=a[0]+dx*t;if(t>.001&&t<.999&&xx>=x&&xx<=x+w)cuts.push(t);}
      }
      for(const t of [...new Set(cuts)].sort((a,b)=>a-b))out.push([a[0]+dx*t,a[1]+dy*t]);a=z;
    }return out;
  }
  function townStepTime(entry,a,z,dx,dy){
    let speed=1;const mid=[(a[0]+z[0])/2,(a[1]+z[1])/2],vx=z[0]-a[0],vy=z[1]-a[1],len=Math.hypot(vx,vy);
    const belt=townBelts().find(b=>{const [bx,by]=townBeltVector(b);return len>.1&&townInBelt(mid,b)&&(vx*bx+vy*by)/len>.90;});
    if(belt){speed=belt.speed||1.6;entry.card.dataset.belt="moving";}else delete entry.card.dataset.belt;
    return Math.max(.10,Math.hypot(dx,dy)/((townMobile()?38:58)*speed));
  }
  function townStartRideSfx(entry,kind){
    const getEnabled=()=>mode==="town"&&!!report&&townEffectsEnabled();
    const getVolume=()=>window.HanakoBGM?.getVolume?.()??0;
    void window.HanakoTownRideSFX?.start(entry,{kind,enabled:getEnabled(),volume:getVolume(),getEnabled,getVolume});
  }
  function townTryBelt(entry,event){
    if(event?.type!=="pointerup"||entry.held||mode!=="town"||document.hidden||(motionPreference?.matches&&!motionOverride)||!townBelts().length)return false;
    const tomo=entry.role?.name==="トモ";if(entry.card.dataset.status==="blocked"&&!tomo)return false;
    const bounds=$("town-map").getBoundingClientRect(),box=entry.card.getBoundingClientRect(),l=townLayout();
    if(!bounds.width||!bounds.height)return false;
    const world=(x,y)=>[(x-bounds.left)*l.w/bounds.width,(y-bounds.top)*l.h/bounds.height];
    const original=world((box.left+box.right)/2,(box.top+box.bottom)/2),pointer=world(event.clientX,event.clientY);
    const belt=townBelts().find(b=>townInBelt(original,b)||townInBelt(pointer,b));if(!belt)return false;
    const [start,end]=townBeltEnds(belt),[bx,by]=townBeltVector(belt),[x,y,w,h]=belt.rect;
    const p=bx?[Math.max(x+2,Math.min(x+w-2,original[0])),start[1]]:[start[0],Math.max(y+2,Math.min(y+h-2,original[1]))];
    const home=townWorld(entry.home[townMobile()?"mobile":"desktop"],l);
    const offsets=p=>[(p[0]-home[0])*bounds.width/l.w,(p[1]-home[1])*bounds.height/l.h];
    townFreeze(entry);entry.paused=false;entry.card.getBoundingClientRect();entry.card.classList.remove("town-frozen","town-dragging");entry.card.classList.add("town-sliding");
    townStartRideSfx(entry,"belt");
    const [px,py]=offsets(p);entry.card.style.setProperty("--walk-time",".22s");townOffset(entry,px,py);
    entry.routeTimer=window.setTimeout(()=>{
      if(!entry.card.classList.contains("town-sliding")||entry.held)return;
      if(mode!=="town"||document.hidden){townReset(entry);return;}
      entry.card.dataset.belt="moving";townDirection(entry,bx*10,by*10);
      const [ex,ey]=offsets(end),duration=Math.max(.25,Math.hypot(ex-px,ey-py)/((townMobile()?38:58)*(belt.speed||1.6)));
      window.HanakoTownRideSFX?.phase(entry,{phase:"belt",duration});
      entry.card.style.setProperty("--walk-time",duration+"s");townOffset(entry,ex,ey);
      entry.routeTimer=window.setTimeout(()=>{if(entry.card.classList.contains("town-sliding")&&!entry.held){delete entry.card.dataset.belt;window.HanakoTownRideSFX?.finish(entry);townReturn(entry);}},Math.ceil(duration*1000)+80);
    },260);return true;
  }
  function townLocation(node,desktop,mobile){
    node.style.setProperty("--town-desktop-x",desktop[0]+"%");node.style.setProperty("--town-desktop-y",desktop[1]+"%");
    node.style.setProperty("--town-mobile-x",mobile[0]+"%");node.style.setProperty("--town-mobile-y",mobile[1]+"%");
  }
  function townClearLift(entry){if(entry.liftScene){entry.liftScene.remove();entry.liftScene=null;}}
  function townShowLift(entry,g,l){
    if(!g.liftCutaway)return;
    const pts=g.stages.map(s=>s.p),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
    const x=xs[0],top=Math.max(5,Math.min(...ys)-21),bottom=Math.min(l.h-5,Math.max(...ys)+15);
    const scene=el("div","","town-lift-cutaway");scene.setAttribute("aria-hidden","true");
    scene.style.left=(x-24)*100/l.w+"%";scene.style.top=top*100/l.h+"%";
    scene.style.width=48*100/l.w+"%";scene.style.height=(bottom-top)*100/l.h+"%";
    const shaft=el("i","","town-lift-shaft"),label=el("span","展望リフト 1F","town-lift-floor");scene.append(shaft,label);
    $("town-map").append(scene);entry.liftScene=scene;entry.liftLabel=label;
  }
  function townClearRoute(entry){
    if(entry.routeTimer!=null){window.clearTimeout(entry.routeTimer);entry.routeTimer=null;}
    entry.roaming=false;
  }
  function townOffset(entry,x,y){
    entry.card.style.setProperty("--roam-x",x+"px");entry.card.style.setProperty("--roam-y",y+"px");
  }
  function townFreeze(entry){
    window.HanakoTownRideSFX?.cancel(entry);
    townClearMood(entry);townClearLift(entry);delete entry.card.dataset.ride;delete entry.card.dataset.belt;
    // Capture the current rendered offset, even during an in-progress walk.
    const a=entry.card.getBoundingClientRect(),b=entry.station.getBoundingClientRect();
    townClearRoute(entry);
    entry.card.classList.remove("town-roaming","town-returning","town-sliding","town-slide-descent");
    entry.card.classList.add("town-frozen");
    townOffset(entry,(a.left+a.right-b.left-b.right)/2,(a.top+a.bottom-b.top-b.bottom)/2);
    entry.card.style.setProperty("--drag-x","0px");entry.card.style.setProperty("--drag-y","0px");
    entry.station.classList.add("town-raised");
  }
  function townReset(entry){
    window.HanakoTownRideSFX?.cancel(entry);
    townClearMood(entry);townClearLift(entry);delete entry.card.dataset.ride;delete entry.card.dataset.belt;townClearRoute(entry);entry.paused=false;entry.held=false;
    entry.card.classList.remove("town-roaming","town-returning","town-frozen","town-dragging","town-sliding","town-slide-descent");
    entry.station.classList.remove("town-raised");
    townOffset(entry,0,0);entry.card.style.setProperty("--drag-x","0px");entry.card.style.setProperty("--drag-y","0px");entry.card.dataset.direction="front";
  }
  function townReturn(entry){
    townClearLift(entry);townClearRoute(entry);entry.paused=false;
    const a=entry.card.getBoundingClientRect(),b=entry.station.getBoundingClientRect(),bounds=$("town-map").getBoundingClientRect();
    const x=(a.left+a.right-b.left-b.right)/2,y=(a.top+a.bottom-b.top-b.bottom)/2;
    const tomo=entry.role?.name==="トモ",blocked=entry.card.dataset.status==="blocked"&&!tomo;
    if(blocked||mode!=="town"||document.hidden||(motionPreference?.matches&&!motionOverride)||Math.hypot(x,y)<1||!bounds.width||!bounds.height){
      townReset(entry);return;
    }
    entry.card.classList.remove("town-roaming","town-returning","town-dragging","town-sliding","town-slide-descent");
    entry.card.classList.add("town-frozen");entry.station.classList.add("town-raised");
    townOffset(entry,x,y);entry.card.style.setProperty("--drag-x","0px");entry.card.style.setProperty("--drag-y","0px");
    entry.card.getBoundingClientRect();entry.card.classList.remove("town-frozen");entry.card.classList.add("town-returning");
    const l=townLayout(),home=townWorld(entry.home[townMobile()?"mobile":"desktop"],l);
    const start=[home[0]+x*l.w/bounds.width,home[1]+y*l.h/bounds.height];
    const route=townRoute(l,start,home);
    // A user may deliberately drag into masonry: walk from the closest
    // doorway-connected tile rather than teleport back to the desk.
    const worldPoints=townBeltSegments(route.length?route:[home],start);
    const points=worldPoints.map(p=>[(p[0]-home[0])*bounds.width/l.w,(p[1]-home[1])*bounds.height/l.h]);
    let prior=[x,y],step=0;
    const advance=()=>{
      if(!entry.card.classList.contains("town-returning")||entry.held)return;
      if((entry.card.dataset.status==="blocked"&&!tomo)||mode!=="town"||document.hidden||(motionPreference?.matches&&!motionOverride)){townReset(entry);return;}
      if(step>=points.length){townReset(entry);return;}
      const next=points[step++],dx=next[0]-prior[0],dy=next[1]-prior[1];
      townDirection(entry,dx,dy);
      const duration=townStepTime(entry,step>1?worldPoints[step-2]:start,worldPoints[step-1],dx,dy);
      entry.card.style.setProperty("--walk-time",duration+"s");townOffset(entry,next[0],next[1]);prior=next;
      entry.routeTimer=window.setTimeout(advance,Math.ceil(duration*1000)+24);
    };
    advance();
  }
  function stopTownWalks(){
    window.HanakoTownRideSFX?.cancelAll();
    townCloseDock(null,true);
    for(const entry of townCards.values())townReset(entry);
    townTouchCount=0;
  }
  function townCanWalk(entry){
    return !!entry.role&&entry.role.name!=="トモ"&&!entry.docked&&!entry.moodEvent&&!entry.held&&!entry.paused&&!entry.roaming&&!entry.card.classList.contains("town-returning")&&!entry.card.classList.contains("town-sliding")&&entry.card.dataset.status!=="blocked";
  }
  function townWalk(entry){
    const map=$("town-map"),bounds=map.getBoundingClientRect(),mobile=townMobile();if(!bounds.width||!bounds.height)return;
    const l=townLayout(),home=townWorld(entry.home[mobile?"mobile":"desktop"],l);
    const candidates=l.walkTo.map(p=>({p,d:Math.hypot(p[0]-home[0],p[1]-home[1])})).filter(x=>x.d>=22).sort((a,b)=>a.d-b.d);
    let outward=[];
    // Short excursions toward accessible corridors, sometimes to the cafe.
    const seed=Array.from(roleId(entry.role)).reduce((n,c)=>n+c.codePointAt(0),0);
    const choices=candidates.slice(0,3);const pick=(seed%Math.max(1,choices.length));
    for(const choice of [...choices.slice(pick),...choices.slice(0,pick),...candidates.slice(3)]){
      outward=townRoute(l,home,choice.p);if(outward.length)break;
    }
    if(!outward.length)return;
    // Some nearby staff deliberately take the moving corridor to the far end.
    if(townBelts().length&&seed%3===0){
      const candidates=townBelts().map(b=>({b,ends:townBeltEnds(b)})).sort((a,b)=>Math.hypot(a.ends[0][0]-home[0],a.ends[0][1]-home[1])-Math.hypot(b.ends[0][0]-home[0],b.ends[0][1]-home[1]));
      const best=candidates[0];if(best&&Math.hypot(best.ends[0][0]-home[0],best.ends[0][1]-home[1])<150){
        const approach=townRoute(l,home,best.ends[0]);if(approach.length)outward=[...approach,best.ends[1]];
      }
    }
    const back=townRoute(l,outward[outward.length-1],home);if(!back.length)return;
    const first=townBeltSegments(outward,home),second=townBeltSegments(back,outward[outward.length-1]),points=[...first,...second],turn=first.length;
    let prior=home,step=0;
    entry.roaming=true;entry.station.classList.add("town-raised");entry.card.classList.add("town-roaming");
    const advance=()=>{
      if(!entry.roaming||entry.held||entry.card.dataset.status==="blocked"||mode!=="town"||document.hidden||motionPreference?.matches&&!motionOverride){if(!entry.held)townReset(entry);return;}
      if(step>=points.length){townReset(entry);return;}
      const p=points[step++],dx=(p[0]-prior[0])*bounds.width/l.w,dy=(p[1]-prior[1])*bounds.height/l.h;
      townDirection(entry,dx,dy);const duration=townStepTime(entry,prior,p,dx,dy);
      entry.card.style.setProperty("--walk-time",duration+"s");townOffset(entry,(p[0]-home[0])*bounds.width/l.w,(p[1]-home[1])*bounds.height/l.h);
      prior=p;entry.routeTimer=window.setTimeout(advance,Math.ceil(duration*1000)+(step===turn?950:24));
    };
    advance();
  }
  function townRoamTick(){
    if(townDock||mode!=="town"||!report||!townBuilt||document.hidden||townTouchCount>0||motionPreference?.matches&&!motionOverride||$("live-detail")?.open||$("task-progress-dialog")?.open||$("status-detail-dialog")?.open)return;
    const active=[...townCards.values()].filter(entry=>entry.roaming||entry.card.classList.contains("town-returning")||entry.card.classList.contains("town-sliding"));if(active.length>=2)return;
    // Visit employees in roster order. Up to two walkers use separated rows
    // so the town looks lively without crowding the shared pathways.
    const entries=[...townCards.values()].filter(entry=>entry.role);
    for(let j=0;j<entries.length;j++){
      const index=(townWalkCursor+j)%entries.length,entry=entries[index];
      const layout=townMobile()?"mobile":"desktop";
      if(townCanWalk(entry)&&active.every(walker=>Math.abs(walker.home[layout][1]-entry.home[layout][1])>=27)){townWalkCursor=(index+1)%entries.length;townWalk(entry);break;}
    }
  }
  // The playground is presentation-only. Exactly one ride starts on a
  // successful pointer release over the slide; ordinary taps never start it.
  // Small, purely fictional antics. A maximum of two characters have a
  // bubble at once. A quarrel is a brief, harmless disagreement followed
  // by a visible reconciliation, not an indication of real agent activity.
  let townMoodCursor=Math.floor(Date.now()/1000)%28,townMoodSeq=0;
  const townMoodText={worry:"うーん",surprise:"！？",think:"…",happy:"♡",frustrated:"むぅ",argue:"むっ",cry:"うう…",sad:"しょんぼり"};
  function townCanMood(entry){
    return !!entry&&!entry.docked&&!entry.moodEvent&&!entry.held&&!entry.paused&&!entry.roaming&&entry.card.dataset.status!=="blocked"&&
      !["town-returning","town-sliding","town-frozen","town-dragging"].some(k=>entry.card.classList.contains(k));
  }
  function townSetMood(entry,mood,caption=townMoodText[mood]){
    entry.card.dataset.emotion=mood;entry.card.dataset.direction="front";
    if(entry.moodBubble){entry.moodBubble.textContent=caption;entry.moodBubble.hidden=false;}
    entry.station.classList.add("town-mood-raised");
  }
  function townClearMood(entry){
    const ev=entry?.moodEvent;
    if(!ev)return;
    ev.active=false;if(ev.timer!=null){window.clearTimeout(ev.timer);ev.timer=null;}
    for(const e of ev.members){if(e.moodEvent!==ev)continue;e.moodEvent=null;delete e.card.dataset.emotion;
      e.card.style.setProperty("--mood-lean","1");
      e.station.classList.remove("town-mood-raised");
      if(e.moodBubble){e.moodBubble.hidden=true;e.moodBubble.textContent="";}
    }
  }
  function townStartMood(members,mood){
    if(!members.length||members.length>2||members.some(e=>!townCanMood(e)))return false;
    const ev={members,active:true,timer:null};
    for(const [i,e] of members.entries()){e.moodEvent=ev;e.card.style.setProperty("--mood-lean",i?"-1":"1");townSetMood(e,mood, mood==="argue"?(i?"ぷんっ":"むっ"):townMoodText[mood]);}
    const finish=()=>{if(ev.active)townClearMood(members[0]);};
    if(mood==="argue"&&members.length===2){
      ev.timer=window.setTimeout(()=>{if(!ev.active)return;
        if(members.some(e=>e.held||e.card.dataset.status==="blocked")||mode!=="town"||document.hidden){finish();return;}
        townSetMood(members[0],"happy","ごめん");townSetMood(members[1],"happy","♡");ev.timer=window.setTimeout(finish,1850);
      },1850);
    }else ev.timer=window.setTimeout(finish,mood==="happy"?2500:2800);
    return true;
  }
  function townMoodTick(){
    if(townDock||mode!=="town"||!report||!townBuilt||document.hidden||townTouchCount>0||(motionPreference?.matches&&!motionOverride)||$("live-detail")?.open||$("task-progress-dialog")?.open||$("status-detail-dialog")?.open)return;
    if([...townCards.values()].some(e=>!!e.moodEvent))return;
    const candidates=[...townCards.values()].filter(townCanMood);if(!candidates.length)return;
    const k=townMobile()?"mobile":"desktop";const seq=++townMoodSeq;
    if(seq%6===0){
      // Choose neighbors in the same team so the shared bubble exchange
      // actually looks like a small conversation across the desks.
      const pairs=[];
      for(let a=0;a<candidates.length;a++)for(let b=a+1;b<candidates.length;b++){
        const x=candidates[a],y=candidates[b];if(!x.role||!y.role||x.role.team!==y.role.team)continue;
        const p=x.home[k],q=y.home[k],distance=Math.hypot(p[0]-q[0],p[1]-q[1]);
        if(distance>=5&&distance<=23&&Math.abs(p[1]-q[1])<=6&&Math.abs(p[0]-q[0])>=6)pairs.push({members:p[0]<=q[0]?[x,y]:[y,x],distance});
      }
      if(pairs.length){pairs.sort((a,b)=>a.distance-b.distance);const pair=pairs[townMoodCursor++%pairs.length];if(townStartMood(pair.members,"argue"))return;}
    }
    const e=candidates[townMoodCursor++%candidates.length];
    const mood=["worry","surprise","think","happy","frustrated"][(seq-1)%5];
    townStartMood([e],mood);
  }

  function townTrySlide(entry,event){
    if(event?.type!=="pointerup"||entry.held||mode!=="town"||document.hidden||(motionPreference?.matches&&!motionOverride))return false;
    const tomo=entry.role?.name==="トモ";
    if(entry.card.dataset.status==="blocked"&&!tomo)return false;
    const map=$("town-map"),bounds=map.getBoundingClientRect(),cardBox=entry.card.getBoundingClientRect(),l=townLayout();
    if(!bounds.width||!bounds.height)return false;
    const inside=(g,cx,cy)=>{const [gx,gy,gw,gh]=g.hit,x=(cx-bounds.left)*l.w/bounds.width,y=(cy-bounds.top)*l.h/bounds.height;return x>=gx&&x<=gx+gw&&y>=gy&&y<=gy+gh;};
    const cx=(cardBox.left+cardBox.right)/2,cy=(cardBox.top+cardBox.bottom)/2;
    const g=townGimmicks().find(item=>inside(item,cx,cy)||inside(item,event.clientX,event.clientY));if(!g)return false;
    const station=entry.station.getBoundingClientRect(),x=cx-(station.left+station.right)/2,y=cy-(station.top+station.bottom)/2;
    townFreeze(entry);entry.paused=false;entry.card.getBoundingClientRect();entry.card.classList.remove("town-frozen","town-dragging");entry.card.classList.add("town-sliding");
    const home=townWorld(entry.home[townMobile()?"mobile":"desktop"],l);
    const offset=p=>[(p[0]-home[0])*bounds.width/l.w,(p[1]-home[1])*bounds.height/l.h];
    // Approach the ladder, climb once, slide down the chute and land once.
    // The final callback uses the same doorway-aware route back to the desk.
    const stages=g.stages;entry.card.dataset.ride=townLocationId;townShowLift(entry,g,l);townStartRideSfx(entry,townLocationId);
    let prior=[x,y],step=0;
    const advance=()=>{
      if(!entry.card.classList.contains("town-sliding")||entry.held)return;
      if((entry.card.dataset.status==="blocked"&&!tomo)||mode!=="town"||document.hidden||(motionPreference?.matches&&!motionOverride)){townReset(entry);return;}
      if(step>=stages.length){entry.card.classList.remove("town-slide-descent");delete entry.card.dataset.ride;window.HanakoTownRideSFX?.finish(entry);townReturn(entry);return;}
      const next=stages[step++],p=offset(next.p),dx=p[0]-prior[0],dy=p[1]-prior[1];if(next.floor&&entry.liftLabel)entry.liftLabel.textContent=next.floor;
      townDirection(entry,dx,dy);const playing=next.phase==="slide"||next.phase==="play";entry.card.classList.toggle("town-slide-descent",playing);
      if(playing&&townLocationId==="classic")entry.card.dataset.direction="right";
      const duration=next.time||Math.max(.14,Math.hypot(dx,dy)/(townMobile()?38:58));
      window.HanakoTownRideSFX?.phase(entry,{phase:next.phase,duration,floor:next.floor,pause:next.pause});
      entry.card.style.setProperty("--walk-time",duration+"s");townOffset(entry,p[0],p[1]);prior=p;
      entry.routeTimer=window.setTimeout(advance,Math.ceil(duration*1000)+(next.pause||35));
    };
    advance();return true;
  }
  // Play-only docking. A leader may temporarily visit one teammate; no
  // task, real role state, report, or account is ever changed.
  let townDock=null;
  const townDockSeq={hana:0,tomo:0};
  const townDockVariants={hana:[["clap","happy-bounce","📣 がんばって♡","やった！"],["heart","happy-heart","♡ いい感じ！","うれしい♡"],["stars","happy-stars","✨ さすが！","ありがとう！"]],tomo:[["thunder","cry","⚡ むむっ！","うるうる…"],["steam","sad","💢 こらっ！","しょぼん…"],["stomp","startled","ぷんぷん！","びっくり！"]]};
  const townCenter=box=>[(box.left+box.right)/2,(box.top+box.bottom)/2];
  function townFaceDockPair(s){
    const [lx,ly]=townCenter(s.leader.card.getBoundingClientRect()),[tx,ty]=townCenter(s.target.card.getBoundingClientRect());
    townDirection(s.leader,tx-lx,ty-ly);townDirection(s.target,lx-tx,ly-ty);
  }
  function townClearDockEffect(s){
    if(s.effectTimer!=null){window.clearTimeout(s.effectTimer);s.effectTimer=null;}
    for(const e of [s.leader,s.target]){
      delete e.card.dataset.dockEffect;delete e.card.dataset.dockReaction;
      if(e.moodBubble){e.moodBubble.hidden=true;e.moodBubble.textContent="";}
    }
    if(townDock===s)townFaceDockPair(s);
  }
  function townCloseDock(skip=null,reset=false){
    window.HanakoTownDockSFX?.stop();
    const s=townDock;if(!s)return;townDock=null;
    if(s.idleTimer!=null)window.clearTimeout(s.idleTimer);
    townClearDockEffect(s);s.panel.remove();
    for(const e of [s.leader,s.target]){
      e.docked=false;e.paused=false;
      e.card.classList.remove("town-docked");e.station.classList.remove("town-dock-raised");
      if(!reset&&e!==skip&&!e.held)townReturn(e);
    }
  }
  function townDockArm(s){
    if(s.idleTimer!=null)window.clearTimeout(s.idleTimer);
    s.idleTimer=window.setTimeout(()=>{if(townDock===s)townCloseDock();},12000);
  }
  function townDockAction(s){
    if(townDock!==s||mode!=="town"||document.hidden)return;
    townClearDockEffect(s);
    s.leader.card.getBoundingClientRect();s.target.card.getBoundingClientRect();
    const list=townDockVariants[s.kind],variant=list[townDockSeq[s.kind]++%list.length];
    const [effect,reaction,leaderText,targetText]=variant;
    if(gameBgmVisible&&report&&townEffectsEnabled()&&!townTransferActive())try{void Promise.resolve(window.HanakoTownDockSFX?.play(effect,window.HanakoBGM?.getVolume()??.4)).catch(()=>{});}catch{}
    // Front-facing expressions are clearly visible while playing.
    s.leader.card.dataset.direction="front";s.target.card.dataset.direction="front";
    s.leader.card.dataset.dockEffect=effect;s.target.card.dataset.dockReaction=reaction;
    if(s.leader.moodBubble){s.leader.moodBubble.textContent=({clap:"がんば♡",heart:"いいね♡",stars:"さすが！",thunder:"⚡むむ！",steam:"こらっ",stomp:"ぷんっ"})[effect]||leaderText;s.leader.moodBubble.hidden=false;}
    if(s.target.moodBubble){s.target.moodBubble.textContent=({["happy-bounce"]:"やった！",["happy-heart"]:"嬉しい♡",["happy-stars"]:"ありがと",cry:"うるうる",sad:"しょぼん",startled:"びくっ！"})[reaction]||targetText;s.target.moodBubble.hidden=false;}
    s.status.textContent=leaderText+"　"+s.target.card.dataset.name+"："+targetText;
    s.effectTimer=window.setTimeout(()=>{if(townDock===s)townClearDockEffect(s);},2000);
    townDockArm(s);
  }
  // Floating controls never participate in the document layout. Evaluate free
  // space against the rendered characters and their expression bubbles, then
  // use the nearest safe position. Screening all characters also avoids
  // covering unrelated workers if the map has enough open space.
  function townDockBox(x,y,w,h){return{left:x,top:y,right:x+w,bottom:y+h,width:w,height:h};}
  function townDockPad(r,x=5,y=5,above=y){return townDockBox(r.left-x,r.top-above,r.width+2*x,r.height+above+y);}
  function townDockOverlap(a,b){return Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));}
  function townPickDockPosition(bounds,view,w,h,actors,active,center,features=[]){
    const pad=5,ax=Math.max(view.left+pad,bounds.left+pad),ay=Math.max(view.top+pad,bounds.top+pad),bx=Math.min(view.right-pad,bounds.right-pad)-w,by=Math.min(view.bottom-pad,bounds.bottom-pad)-h;
    let bestFree=null,bestPartial=null;
    const score=(x,y,outside=false)=>{
      const r=townDockBox(x,y,w,h);
      if(active.some(a=>townDockOverlap(r,a)>0))return;
      const dist=Math.hypot(x+w/2-center[0],y+h/2-center[1]),base=dist+(outside?90:0);
      if(bestFree&&base>=bestFree.value)return;
      let overlap=0;for(const a of actors){overlap+=townDockOverlap(r,a);if(bestFree&&overlap>0)return;}
      const feature=features.reduce((sum,a)=>sum+townDockOverlap(r,a),0);
      const value=base+feature*.015,candidate={x,y,value,overlap,outside};
      if(overlap===0&&(!bestFree||value<bestFree.value))bestFree=candidate;
      if(!bestPartial||overlap<bestPartial.overlap||(overlap===bestPartial.overlap&&value<bestPartial.value))bestPartial=candidate;
    };
    function grid(x0,y0,x1,y1,outside=false){
      if(x1<x0||y1<y0)return;
      const xs=[],ys=[];for(let x=x0;x<=x1;x+=8)xs.push(x);for(let y=y0;y<=y1;y+=8)ys.push(y);xs.push(x1);ys.push(y1);
      // Exact rectangle edges supplement the regular grid in tight spaces.
      for(const a of [...actors,...active]){for(const x of [a.left-w-1,a.right+1])if(x>=x0&&x<=x1)xs.push(x);for(const y of [a.top-h-1,a.bottom+1])if(y>=y0&&y<=y1)ys.push(y);}
      const uniqueX=[...new Set(xs)],uniqueY=[...new Set(ys)];
      for(const x of uniqueX)for(const y of uniqueY)score(x,y,outside);
    }
    grid(ax,ay,bx,by);if(bestFree)return bestFree;
    // When desks fill the visible map, float in the surrounding margin. This
    // is a popover, not an added toolbar, so the map's geometry never changes.
    const vx=view.left+pad,vy=view.top+pad,vx1=view.right-pad-w,vy1=view.bottom-pad-h;
    grid(vx,vy,vx1,Math.min(vy1,bounds.top-h-pad),true);
    grid(vx,Math.max(vy,bounds.bottom+pad),vx1,vy1,true);
    grid(vx,Math.max(vy,bounds.top),Math.min(vx1,bounds.left-w-pad),Math.min(vy1,bounds.bottom-h),true);
    grid(Math.max(vx,bounds.right+pad),Math.max(vy,bounds.top),vx1,Math.min(vy1,bounds.bottom-h),true);
    if(bestFree)return bestFree;if(bestPartial)return bestPartial;
    // Last-resort placement outside the map cannot obscure the active sprites.
    const x=Math.max(vx,Math.min(vx1,center[0]-w/2)),top=bounds.top-h-pad,bottom=bounds.bottom+pad;
    return{x,y:top>=vy?top:bottom,outside:true,overlap:0};
  }
  function townPositionDock(s){
    const map=$("town-map"),frame=map?.parentElement;if(!frame||!s?.panel)return;
    const bounds=map.getBoundingClientRect(),f=frame.getBoundingClientRect();
    const measured=s.panel.getBoundingClientRect(),w=measured.width||132,h=measured.height||65;
    const vp=window.visualViewport,view=townDockBox(vp?.offsetLeft||0,vp?.offsetTop||0,vp?.width||window.innerWidth,vp?.height||window.innerHeight);
    const active=[s.leader,s.target].map(e=>townDockPad(e.card.getBoundingClientRect(),22,18,35));
    const actors=[];
    for(const e of townCards.values()){
      actors.push(townDockPad(e.card.getBoundingClientRect(),5,5,8));
      if(e!==s.leader&&e!==s.target&&(e.roaming||e.paused||e.card.classList.contains("town-returning")))actors.push(townDockPad(e.station.getBoundingClientRect(),4,4,6));
    }
    const features=[...map.querySelectorAll(".town-play-sign,.town-landmark-sign")].map(n=>townDockPad(n.getBoundingClientRect(),2,2));
    const l=townCenter(s.leader.card.getBoundingClientRect()),t=townCenter(s.target.card.getBoundingClientRect());
    const pos=townPickDockPosition(bounds,view,w,h,actors,active,[(l[0]+t[0])/2,(l[1]+t[1])/2],features);
    s.panel.style.left=Math.round(pos.x-f.left-(frame.clientLeft||0))+"px";
    s.panel.style.top=Math.round(pos.y-f.top-(frame.clientTop||0))+"px";
    s.panel.style.visibility="visible";
  }
  function townTryDock(entry,event){
    if(event?.type!=="pointerup"||entry.held||mode!=="town"||document.hidden)return false;
    const name=entry.card.dataset.name,kind=name==="ハナ社長"?"hana":name==="トモ"?"tomo":null;
    if(!kind)return false;
    const map=$("town-map"),bounds=map.getBoundingClientRect(),box=entry.card.getBoundingClientRect();
    if(!bounds.width||!bounds.height)return false;
    const [cx,cy]=townCenter(box);let target=null,best=Infinity,targetBox=null;
    for(const candidate of townCards.values()){
      if(candidate===entry||!candidate.role||candidate.role.name==="トモ"||candidate.held||candidate.card.classList.contains("town-sliding")||candidate.card.classList.contains("town-playing"))continue;
      const b=candidate.card.getBoundingClientRect(),[x,y]=townCenter(b),d=Math.hypot(cx-x,cy-y);
      const limit=Math.max(27,Math.min(58,Math.max(box.width,b.width)*.8+14));
      if(d<=limit&&d<best){best=d;target=candidate;targetBox=b;}
    }
    if(!target)return false;
    townCloseDock();townFreeze(entry);townFreeze(target);entry.paused=target.paused=false;
    for(const e of [entry,target]){
      e.docked=true;e.card.classList.remove("town-frozen","town-dragging");
      e.card.classList.add("town-docked");e.station.classList.add("town-dock-raised");
    }
    const [tx,ty]=townCenter(targetBox),sep=(box.width+targetBox.width)/2+3;
    if(best<sep*.65){
      const side=cx<tx?-1:1,lo=bounds.left+box.width/2+3,hi=bounds.right-box.width/2-3;
      let nx=tx+side*sep;if(nx<lo||nx>hi)nx=tx-side*sep;
      nx=Math.max(lo,Math.min(hi,nx));const [sx,sy]=townCenter(entry.station.getBoundingClientRect());townOffset(entry,nx-sx,cy-sy);
    }
    const [lx,ly]=townCenter(entry.card.getBoundingClientRect());townDirection(entry,tx-lx,ty-ly);townDirection(target,lx-tx,ly-ty);
    const panel=el("div","","town-dock-controls town-dock-panel");panel.dataset.dockKind=kind;panel.setAttribute("role","group");panel.setAttribute("aria-label","キャラクターとの交流（ゲーム演出）");
    const action=el("button",kind==="hana"?"📣 応援":"💢 おこ","town-dock-action");action.type="button";
    const close=el("button","戻る","town-dock-home town-dock-close");close.type="button";
    const status=el("span","","town-dock-status");status.setAttribute("role","status");
    const names=el("span",name+" → "+target.card.dataset.name,"town-dock-names");
    const info=el("div","","town-dock-info");info.append(names,status);panel.append(info,action,close);
    status.textContent=target.card.dataset.name+"と交流（演出）";
    // Absolute popup, measured only once. No header or map reflow.
    const host=map.parentElement;
    const s={leader:entry,target,kind,panel,status,idleTimer:null,effectTimer:null};townDock=s;townAmbienceTick();
    panel.classList.add("town-dock-popup");panel.style.visibility="hidden";host.append(panel);
    townPositionDock(s);
    action.onclick=()=>townDockAction(s);close.onclick=()=>{if(townDock===s)townCloseDock();};
    townDockArm(s);return true;
  }

  function bindTownCharacter(button,onActivate){
    let pointer=null,moved=false,suppressClick=false,startX=0,startY=0,lastX=0,lastY=0,bounds=null,home=null;
    const entry=townCards.get(button.dataset.name);
    function finish(event){
      if(pointer===null||pointer!==event.pointerId)return;
      if(townCards.get(button.dataset.name)!==entry){pointer=null;return;}
      const id=pointer,didMove=moved;pointer=null;moved=false;entry.held=false;
      townTouchCount=Math.max(0,townTouchCount-1);
      if(didMove)suppressClick=true;
      if(!didMove||(!townTrySlide(entry,event)&&!townTryDock(entry,event)&&!townTryBelt(entry,event)))townReturn(entry);
      if(townTouchCount===0){for(const other of townCards.values())if(other.paused&&!other.held)townReturn(other);}
      if(button.hasPointerCapture?.(id))try{button.releasePointerCapture(id);}catch{}
    }
    button.addEventListener("pointerdown",event=>{
      if(pointer!==null||event.isPrimary===false||(event.pointerType==="mouse"&&event.button!==0))return;
      // Freeze the selected sprite where it is, not back at its original desk.
      townCloseDock(entry);townFreeze(entry);entry.held=true;townTouchCount++;townAmbienceTick();
      for(const other of townCards.values())if(other!==entry&&(other.roaming||other.card.classList.contains("town-returning"))){townFreeze(other);other.paused=true;}
      suppressClick=false;pointer=event.pointerId;moved=false;startX=lastX=event.clientX;startY=lastY=event.clientY;
      bounds=$("town-map").getBoundingClientRect();home=button.getBoundingClientRect();
      try{button.setPointerCapture?.(pointer);}catch{}
    });
    button.addEventListener("pointermove",event=>{
      if(pointer!==event.pointerId||!bounds||!home)return;
      const dx=event.clientX-startX,dy=event.clientY-startY;
      if(!moved&&Math.hypot(dx,dy)<7)return;
      if(!moved){moved=true;button.classList.add("town-dragging");entry.station.classList.add("town-raised");}
      townDirection(entry,event.clientX-lastX,event.clientY-lastY);lastX=event.clientX;lastY=event.clientY;
      if(event.cancelable)event.preventDefault();
      const x=Math.max(bounds.left-home.left+3,Math.min(dx,bounds.right-home.right-3));
      const y=Math.max(bounds.top-home.top+3,Math.min(dy,bounds.bottom-home.bottom-3));
      button.style.setProperty("--drag-x",x+"px");button.style.setProperty("--drag-y",y+"px");
    });
    button.addEventListener("pointerup",finish);
    button.addEventListener("pointercancel",finish);
    button.addEventListener("lostpointercapture",finish);
    button.addEventListener("dragstart",event=>event.preventDefault());
    button.addEventListener("click",event=>{
      if(suppressClick&&event.detail!==0){event.preventDefault();event.stopPropagation();suppressClick=false;return;}
      suppressClick=false;onActivate(button);
    });
  }
  // Individually furnished 16-bit workstation: a proper perspective desk,
  // drawer, monitor, keyboard and the department-specific work materials.
  function townDesk(job){
    const desk=el("span","","town-desk town-desk-"+job);
    desk.setAttribute("aria-hidden","true");
    const svg=pxNode("svg",{viewBox:"0 0 40 28","shape-rendering":"crispEdges","aria-hidden":"true"});
    const r=(x,y,w,h,fill)=>svg.append(pxNode("rect",{x,y,width:w,height:h,fill}));
    const ink="#55443a",cream="#f4e5bd",wood="#b18151",dark="#805639",pale="#efd09c";
    r(3,10,36,16,"#58423944");r(0,7,37,18,ink);r(2,8,33,11,wood);r(2,8,33,2,pale);r(2,19,33,3,dark);r(3,22,4,4,ink);r(29,22,5,4,ink);
    r(27,12,7,8,"#d0a271");r(28,13,5,2,pale);r(29,16,2,1,dark);
    const screen=job==="creative"?"#b4abc7":job==="research"?"#8cad9c":job==="leader"?"#aabfd2":"#8ca8b3";
    r(3,0,19,12,ink);r(5,2,15,8,screen);r(6,3,9,1,"#dceddf");r(6,5,12,1,"#e4e6cf");r(6,7,7,1,"#cbdad6");r(10,12,5,2,ink);r(7,14,11,1,ink);
    r(4,16,15,4,ink);r(5,16,13,2,cream);r(7,17,9,1,"#bfb8a2");
    if(job==="research"){r(23,11,7,8,cream);r(24,12,5,1,"#829387");r(24,14,4,1,"#a89c86");r(24,16,5,1,"#b0a48d");}
    else if(job==="creative"){r(24,10,10,7,ink);r(25,11,8,5,"#e9c1c8");r(26,12,2,2,"#b98cb7");r(30,12,2,2,"#829e9a");}
    else {r(24,10,6,6,ink);r(25,11,4,4,"#e7dfc5");r(30,11,2,3,ink);r(26,12,2,2,"#a87159");}
    desk.append(svg);return desk;
  }

  // Original side/back sprite artwork. Left/right share a proper side view,
  // never a mirrored front view. The command room and profiles stay frontal.
  // Expressions are original pixel faces on the FRONT sprite, not emoji
  // or a status override. They never appear in the real report or profile.
  const townMoodKeys=["worry","surprise","think","happy","frustrated","argue","cry","sad"];
  function townEmotionFaces(icon,role){
    const svg=icon.children[0],name=role?.name||"ハナ社長",p=role?pixelStaff[roleId(role)]:null;
    if(!svg)return icon;
    const ceo=!role,cloud=p?.kind==="cloud",animal=role&&p?.kind&&p.kind!=="human"&&!cloud;
    const bird=p?.kind==="bird"||p?.kind==="owl";
    const ink=ceo?"#49313d":"#413341",skin=ceo?"#f5cda9":cloud?"#f9fdff":animal?(p?.kind==="fox"?"#fff9e6":(p?.kind==="rabbit"||p?.kind==="bear"||p?.kind==="cat"?"#fff9e6":p?.light||"#f9d4aa")):"#f9d4aa";
    const e1=ceo?23:10,e2=ceo?31:19,ey=ceo?17:13,mx=ceo?28:15,my=ceo?22:19;
    for(const mood of townMoodKeys){
      const g=pxNode("g",{class:"town-emotion-face town-face-"+mood,"aria-hidden":"true"});svg.append(g);
      const r=(x,y,w,h,fill=ink)=>g.append(pxNode("rect",{x,y,width:w,height:h,fill}));
      // White cloud has ungrouped eyes; cover only their exact original pixels.
      if(cloud){r(e1,ey,2,3,skin);r(e2,ey,2,3,skin);r(mx-2,my-1,5,2,skin);}
      else if(!bird){r(mx-2,my-1,5,2,skin);}
      const brow=(x,raised,mirror)=>{r(x+(mirror?1:-1),ey-2+(raised?1:0),2,1);r(x+(mirror?0:1),ey-1-(raised?1:0),1,1);};
      const dotEye=(x,big=false)=>{r(x-(big?1:0),ey-(big?1:0),big?3:2,big?4:3);r(x,ey,1,1,"#fff9ee");};
      const squint=(x)=>{r(x,ey,2,1);r(x-1,ey+1,1,1);r(x+2,ey+1,1,1);};
      const frown=()=>{if(!bird){r(mx-1,my-1,3,1);r(mx-2,my,1,1);r(mx+2,my,1,1);}};
      const smile=()=>{if(!bird){r(mx-2,my-1,1,1);r(mx+2,my-1,1,1);r(mx-1,my,3,1);}};
      if(mood==="worry"){
        brow(e1,true,false);brow(e2,true,true);r(e1,ey+1,2,2);r(e2,ey+1,2,2);frown();
        r(e2+3,ey+1,1,2,"#7db3cb");r(e2+3,ey+3,2,1,"#b3dded");
      }else if(mood==="surprise"){
        r(e1-1,ey-3,3,1);r(e2-1,ey-3,3,1);dotEye(e1,true);dotEye(e2,true);
        if(!bird){r(mx-1,my-1,3,3);r(mx,my,1,1,"#f6a3a0");}
      }else if(mood==="think"){
        brow(e1,true,false);r(e1,ey+1,2,1);dotEye(e2);if(!bird)r(mx+1,my,2,1);
      }else if(mood==="happy"){
        squint(e1);squint(e2);smile();r(e1-1,ey+4,2,1,"#e9a4aa");r(e2+1,ey+4,2,1,"#e9a4aa");
      }else if(mood==="cry"){
        brow(e1,true,false);brow(e2,true,true);squint(e1);squint(e2);frown();
        r(e1-1,ey+2,2,4,"#82c2df");r(e1,ey+3,1,2,"#c8f1fa");r(e2+1,ey+2,2,4,"#82c2df");r(e2+1,ey+3,1,2,"#c8f1fa");
      }else if(mood==="sad"){
        brow(e1,true,false);brow(e2,true,true);r(e1,ey+1,2,1);r(e2,ey+1,2,1);frown();
      }else{
        brow(e1,false,false);brow(e2,false,true);r(e1,ey+1,2,2);r(e2,ey+1,2,2);frown();
        if(mood==="frustrated"&&!bird){r(mx-2,my-1,5,2);r(mx-1,my-1,3,1,"#fff9e6");}
        if(mood==="argue"&&!bird){r(mx-1,my-1,3,2);r(mx,my,1,1,"#dc8c88");}
      }
    }
    return icon;
  }

  // The president's furniture is stationary; only her four-direction
  // standing sprite travels, including during a dock/cheer interaction.
  function hanaTownEmptySeat(){
    const icon=el("span","","town-president-seat");icon.setAttribute("aria-hidden","true");
    const svg=pxNode("svg",{viewBox:"0 0 56 40","shape-rendering":"crispEdges","aria-hidden":"true"}),ink="#49313d";
    const r=(x,y,w,h,c)=>svg.append(pxNode("rect",{x,y,width:w,height:h,fill:c}));
    svg.append(pxNode("path",{d:"M15 4H41V7H44V28H42V35H14V28H12V7H15Z",fill:ink}));
    r(15,7,26,24,"#a75d75");r(18,8,20,20,"#d8889a");r(18,8,20,1,"#f0b2bb");r(14,24,5,6,"#a75d75");r(37,24,5,6,"#a75d75");
    r(15,31,26,3,ink);r(25,34,6,2,ink);r(20,36,16,1,ink);
    r(5,31,46,7,ink);r(6,32,44,5,"#cb9473");r(7,33,42,1,"#edc09a");r(10,38,3,2,ink);r(43,38,3,2,ink);
    r(3,29,50,3,ink);r(4,28,48,2,"#f5d1a7");r(5,28,46,1,"#ffe5c6");r(6,31,44,1,"#b47763");
    r(9,25,6,3,ink);r(10,25,4,2,"#fff5e3");r(15,25,2,2,ink);r(39,26,9,3,ink);r(40,26,7,2,"#fdf0db");
    r(22,33,12,3,ink);r(23,34,10,1,"#f8d79a");r(26,34,4,1,"#a75d75");icon.append(svg);return icon;
  }
  function hanaTownStanding(direction){
    const icon=el("span","","pixel-avatar town-president-standing");
    icon.setAttribute("aria-hidden","true");const svg=pxNode("svg",{viewBox:"0 0 56 40","shape-rendering":"crispEdges","aria-hidden":"true"});
    const front=direction==="front",rear=direction==="back",left=direction==="left";
    const root=pxNode("g",left?{transform:"translate(56 0) scale(-1 1)"}:{});svg.append(root);
    const ink="#49313d",hair="#65463f",skin="#f5cda9",cream="#fff0d9",pink="#d8889a",rose="#a75d75";
    let layer=root;const r=(x,y,w,h,c)=>layer.append(pxNode("rect",{x,y,width:w,height:h,fill:c}));
    const path=(d,c)=>layer.append(pxNode("path",{d,fill:c}));
    // Shoes and alternating steps, a pleated skirt and cream blouse.
    for(const [x,cls] of [[22,"town-step-foot-a"],[30,"town-step-foot-b"]]){
      layer=pxNode("g",{class:"town-step-foot "+cls});root.append(layer);r(x,34,4,3,skin);r(x-1,37,6,2,ink);r(x,37,3,1,rose);
    }
    layer=root;path("M23 27H33V30H35V33H37V35H19V33H21V30H23Z",ink);path("M24 28H32V30H34V33H35V34H21V33H22V30H24Z",pink);
    r(25,30,1,4,rose);r(30,30,1,4,rose);r(23,34,10,1,"#f2b6bd");
    path("M24 24H32V25H35V28H37V30H33V28H23V30H19V27H21V25H24Z",ink);
    path("M24 25H32V26H34V29H22V26H24Z",cream);r(27,26,2,2,rose);r(20,28,2,2,skin);r(34,28,2,2,skin);
    if(front){
      const head=hanaSeated().querySelector(".ceo-head-bob");root.append(head.cloneNode(true));
      const wave=pxNode("g",{class:"ceo-hand-wave",opacity:"0"});root.append(wave);layer=wave;
      path("M33 27H35V25H37V22H39V19H42V23H40V27H37V29H33Z",ink);r(39,20,2,3,skin);r(35,25,3,3,cream);layer=root;
    }else if(rear){
      path("M20 7H36V10H39V23H36V27H20V24H17V11H20Z",ink);
      path("M21 8H35V11H37V23H34V26H22V24H19V12H21Z",hair);r(22,10,2,12,"#957065");r(30,11,2,12,"#957065");r(25,22,6,2,rose);
      r(33,9,4,4,pink);r(37,10,2,2,rose);
    }else{
      path("M20 7H34V10H37V14H40V20H37V24H34V27H20V23H17V11H20Z",ink);
      path("M21 8H33V11H36V14H38V20H35V23H32V25H21V22H19V12H21Z",hair);
      path("M31 12H35V15H38V19H35V23H29V20H27V15H31Z",skin);r(34,16,2,3,ink);r(35,20,2,1,"#e6a0a0");r(22,12,2,11,"#957065");r(20,23,4,3,hair);
      r(33,9,3,4,pink);r(36,10,2,2,rose);r(31,23,1,1,cream);
    }
    icon.append(svg);return front?townEmotionFaces(icon,null):icon;
  }

  function townFacingPortrait(role,direction){
    if(!role){
      if(direction!=="front")return hanaTownStanding(direction);
      const front=el("span","","town-president-front");
      const seated=townEmotionFaces(hanaSeated(),null);seated.classList.add("town-president-seated");
      front.append(seated,hanaTownStanding("front"));return front;
    }
    if(direction==="front")return townEmotionFaces(pixelPortrait(role,"span"),role);
    const icon=el("span","","pixel-avatar town-direction-art"+(role?.name==="トモ"?" pixel-cloud":""));
    icon.setAttribute("aria-hidden","true");icon.dataset.person=role?.name||"ハナ社長";
    const rear=direction==="back",left=direction==="left",p=role?pixelStaff[roleId(role)]:null;
    const svg=pxNode("svg",{viewBox:role?"0 0 30 32":"0 0 56 40","shape-rendering":"crispEdges","focusable":"false","aria-hidden":"true"});
    const root=pxNode("g",left?{transform:role?"translate(30 0) scale(-1 1)":"translate(56 0) scale(-1 1)"}:{});
    svg.append(root);let layer=root;
    const ink="#413341",skin="#f9d4aa",shade="#dd9f80",white="#fff9e6",hair=p?.hair||"#65463f",coat=p?.coat||"#d8889a",light=p?.light||"#fff0d9";
    const r=(x,y,w,h,c)=>layer.append(pxNode("rect",{x,y,width:w,height:h,fill:c}));
    const path=(d,c)=>layer.append(pxNode("path",{d,fill:c}));
    const star=(x,y,c)=>{r(x+1,y,1,3,c);r(x,y+1,3,1,c);};
    const group=cls=>{const g=pxNode("g",{class:cls});root.append(g);return g;};
    r(6,29,18,2,"#9b819333");
    if(p.kind==="cloud"){
      if(rear){
        path("M9 7H12V4H19V6H22V9H25V12H28V21H25V24H5V22H2V15H4V11H7V9H9Z",ink);
        path("M10 8H13V5H18V7H21V10H24V13H27V20H24V23H6V21H3V16H5V12H8V10H10Z","#f9fdff");
        path("M3 18H7V20H24V18H27V20H24V23H6V21H3Z","#b8dbed");r(10,10,9,2,"#e3f0fa");r(13,13,4,2,"#d7ebf7");
        r(8,24,14,3,coat);r(12,25,6,2,light);r(13,27,4,2,ink);star(5,6,"#b9d9f3");star(24,5,"#e9bd60");
      }else{
        path("M8 8H11V5H17V7H21V10H24V14H28V21H25V24H7V22H3V16H5V11H8Z",ink);
        path("M9 9H12V6H16V8H20V11H23V15H27V20H24V23H8V21H4V17H6V12H9Z","#f9fdff");
        r(8,20,16,3,"#b8dbed");r(20,13,2,3,ink);r(22,17,3,1,"#f4a9b9");r(24,19,2,1,ink);
        r(10,24,11,3,coat);r(14,25,5,2,light);r(15,27,3,2,"#f5cb55");star(5,5,"#b9d9f3");star(25,8,"#e9bd60");
      }
      icon.append(svg);return icon;
    }
    const kind=p.kind||"human",human=kind==="human",style=p.style||"short";
    // Coats, collars, apron ties and alternating boots; rear view never has a face.
    if(rear){
      path("M10 21H20V22H23V27H21V29H9V27H7V22H10Z",ink);
      path("M11 22H19V23H22V26H20V28H10V26H8V23H11Z",coat);
      r(12,22,6,2,light);r(14,24,2,4,light);
      if(p.hat==="chef"||p.hat==="scarf"){r(10,25,10,1,white);r(14,24,2,3,white);r(10,26,4,1,white);r(16,26,4,1,white);}
    }else{
      path("M11 21H19V22H21V25H23V28H20V29H10V27H8V23H11Z",ink);
      path("M12 22H18V23H20V26H21V27H19V28H11V26H9V24H12Z",coat);r(17,23,3,4,light);r(11,24,3,4,coat);r(20,25,2,1,skin);
      if(p.hat==="chef"||p.hat==="scarf")r(18,23,2,5,white);
    }
    // Foot pairs are separate groups, stepped in opposite phases by CSS.
    layer=group("town-step-foot town-step-foot-a");r(rear?9:10,28,5,2,ink);r(rear?10:11,28,3,1,coat);
    layer=group("town-step-foot town-step-foot-b");r(rear?16:16,28,5,2,ink);r(17,28,3,1,coat);
    layer=root;
    if(human){
      if(rear){
        path("M9 4H21V6H24V9H25V17H23V21H20V22H10V20H7V17H5V9H7V6H9Z",ink);
        path("M9 6H21V8H23V10H24V17H22V20H19V21H11V19H8V16H6V10H8V7Z",hair);
        r(10,8,2,8,light+"55");r(13,7,2,11,light+"33");r(19,8,2,10,ink+"44");
        if(["long","side","pony","braid","twin"].includes(style)){r(7,16,5,8,ink);r(8,17,3,7,hair);r(20,16,5,8,ink);r(21,17,3,7,hair);r(10,20,12,3,hair);}
        if(style==="pony"){r(21,12,6,12,ink);r(22,13,4,10,hair);r(21,12,5,2,light);}
        if(style==="twin"){r(4,12,4,13,ink);r(5,13,2,11,hair);r(22,12,4,13,ink);r(23,13,2,11,hair);r(5,15,2,2,light);r(23,15,2,2,light);}
        if(style==="braid"){r(20,12,5,14,ink);for(let i=0;i<4;i++)r(21+(i%2),13+i*3,3,2,hair);r(21,25,3,2,light);}
        if(style==="side"){r(4,13,5,12,ink);r(5,14,3,10,hair);}
      }else{
        // Right-facing side silhouette: back of skull, forehead, nose, chin.
        path("M10 4H20V6H23V9H25V13H27V17H24V20H20V22H12V20H8V17H6V9H8V6H10Z",ink);
        path("M10 7H20V9H22V13H25V16H23V19H20V20H12V18H9V16H7V10H9Z",skin);
        path("M10 5H20V7H23V10H20V11H18V14H15V18H10V17H7V9H9Z",hair);
        r(9,8,2,7,light+"55");r(14,8,1,7,light+"33");r(21,13,2,3,ink);r(21,13,1,1,white);r(22,17,2,1,"#e99c98");r(24,16,2,1,shade);
        r(15,15,2,3,shade);
        if(["long","side","pony","braid","twin"].includes(style)){r(6,15,6,9,ink);r(7,16,4,7,hair);}
        if(style==="pony"){r(3,11,6,13,ink);r(4,12,4,11,hair);r(7,12,3,2,light);}
        if(style==="twin"){r(4,11,5,14,ink);r(5,12,3,12,hair);r(5,16,3,2,light);r(12,17,3,7,hair);}
        if(style==="braid"){r(4,14,5,12,ink);for(let i=0;i<4;i++)r(5+i%2,14+i*3,3,2,hair);r(5,25,3,2,light);}
        if(style==="bob")r(7,11,4,8,hair);
        if(style==="side"){r(10,14,4,10,ink);r(11,15,2,8,hair);}
      }
      if(style==="bun"){r(9,1,8,6,ink);r(10,2,6,4,hair);}
      if(style==="spike"){r(9,2,2,4,hair);r(13,1,3,5,hair);r(18,3,3,4,hair);}
    }else{
      // Animal silhouette: different ears, beak/muzzle and back tail.
      if(kind==="rabbit"){r(7,0,5,12,ink);r(8,1,3,10,hair);r(rear?18:13,0,5,12,ink);r(rear?19:14,1,3,10,hair);if(!rear)r(15,2,1,7,"#f5c8ca");}
      if(["fox","cat","owl"].includes(kind)){path("M6 3H10V6H13V10H6Z",ink);r(7,4,2,5,hair);path(rear?"M24 3H20V6H17V10H24Z":"M16 3H20V6H23V10H16Z",ink);r(rear?21:18,5,2,4,hair);}
      if(kind==="bear"){r(5,5,7,7,ink);r(6,6,5,5,hair);r(rear?19:15,5,7,7,ink);r(rear?20:16,6,5,5,hair);}
      if(kind==="bird"){r(12,2,3,5,hair);r(15,4,4,4,hair);}
      const silhouette=rear?"M9 5H21V7H24V10H25V17H23V20H20V22H10V20H7V17H5V10H7V7H9Z":"M9 5H20V7H23V10H25V13H28V17H24V20H20V22H11V20H7V17H5V10H7V7H9Z";
      path(silhouette,ink);path(rear?"M9 6H21V8H23V11H24V16H22V19H19V21H11V19H8V16H6V11H8V8H9Z":"M9 6H20V8H22V11H24V14H27V16H23V19H19V21H11V19H8V16H6V11H8V8H9Z",hair);
      if(rear){r(11,9,2,8,light+"77");r(16,10,2,7,light+"44");
        if(kind==="fox"||kind==="cat"){path("M22 22H25V18H28V24H26V27H22Z",ink);r(23,22,3,4,hair);if(kind==="fox")r(26,19,1,4,white);}
        if(kind==="rabbit"||kind==="bear"){r(13,25,5,4,ink);r(14,26,3,2,light);}
        if(kind==="bird"||kind==="owl"){r(11,24,8,4,ink);r(12,25,6,2,light);}
      }else{
        if(kind==="fox"){path("M17 14H22V15H27V16H23V19H19V20H15Z",white);}
        else if(kind==="owl"){r(17,10,6,8,light);r(24,15,4,2,"#e58d36");}
        else if(kind==="bird"){r(17,15,7,4,light);r(24,14,4,3,"#e58d36");}
        else{r(20,15,7,4,white);}
        r(21,12,2,3,ink);r(21,12,1,1,white);r(23,16,2,1,"#e99c98");r(26,15,1,2,ink);
        if(kind==="fox"||kind==="cat"){r(3,21,4,5,ink);r(4,22,3,3,hair);if(kind==="fox")r(3,21,2,2,white);}
      }
    }
    // Direction-aware accessories retain the existing character palette and motif.
    switch(p.hat){
      case "glasses":if(!rear){r(17,12,7,1,ink);r(18,13,1,4,ink);r(23,13,1,4,ink);r(18,17,6,1,ink);r(11,13,7,1,ink);}else{r(6,12,3,1,ink);r(22,12,3,1,ink);}break;
      case "beret":path("M6 7V5H10V3H23V5H25V9H6Z",ink);r(8,5,16,3,coat);r(15,2,3,1,ink);break;
      case "flower":star(rear?8:10,5,"#f5b2c8");star(rear?10:12,3,"#f3c474");break;
      case "ribbon":case "bow":{const x=rear?15:8;r(x-4,3,4,5,ink);r(x+1,3,4,5,ink);r(x-3,4,3,3,light);r(x+1,4,3,3,light);r(x,5,1,2,coat);break;}
      case "cap":path(rear?"M7 7V4H10V2H22V5H24V8H7Z":"M7 7V4H10V2H22V5H24V8H28V10H18V8H7Z",ink);r(8,5,14,3,coat);r(11,3,10,3,light);if(!rear)r(18,8,9,1,coat);break;
      case "heart":path("M9 4H12V3H15V6H14V8H12V10H10V8H8V6H9Z",ink);r(10,5,2,3,"#f7a5b9");r(12,4,2,3,"#f7a5b9");break;
      case "chef":path("M7 8V4H5V1H9V0H13V2H16V0H20V2H24V5H22V9H7Z",ink);path("M8 7V4H6V2H10V1H12V3H17V1H19V3H23V5H21V8H8Z",white);r(9,7,12,1,light);break;
      case "scarf":r(7,8,15,2,light);r(rear?19:8,9,3,6,coat);break;
      case "headset":r(7,8,16,2,ink);r(7,11,4,6,ink);r(8,12,2,4,light);if(rear){r(21,11,4,6,ink);r(22,12,2,4,light);}else{r(10,17,9,1,ink);r(18,18,4,1,ink);}break;
      case "leaf":path("M8 2H13V6H11V8H7V5H8Z",ink);r(9,3,3,3,light);break;
      case "star":star(9,4,"#eebc57");star(11,2,white);break;
      case "sun":star(9,3,"#f4bd61");r(10,4,3,3,light);star(13,7,"#ffd18a");break;
      case "crown":path("M8 2H10V4H14V1H17V4H21V2H23V8H8Z",ink);path("M9 3H10V5H15V2H16V5H22V7H9Z","#e8b655");r(15,5,2,2,light);break;
      case "moon":path("M9 2H13V4H11V7H14V9H10V8H8V4H9Z","#f1ca64");break;
      case "spark":star(9,3,"#f4cf68");star(12,8,light);break;
      case "band":r(7,9,16,2,light);if(rear)r(13,9,4,2,coat);else r(20,8,3,3,coat);break;
    }
    // The tool appears held at the near side or from behind, with its own shape.
    layer=group("pixel-tool");const x=rear?4:22,paper="#fff8dc";
    switch(p.prop){
      case "chart":r(x,21,8,9,ink);r(x+1,22,6,6,paper);r(x+2,25,1,2,coat);r(x+4,24,1,3,"#4a9d8b");r(x+6,23,1,4,"#de8f55");break;
      case "palette":r(x,22,8,6,ink);r(x+1,23,6,4,paper);r(x+2,23,2,1,"#e38fa5");r(x+4,25,2,1,"#7fbc8c");break;
      case "bag":r(x+2,20,5,3,ink);r(x,23,8,7,ink);r(x+1,24,6,5,light);r(x+3,25,2,2,coat);break;
      case "mail":r(x,22,8,6,ink);r(x+1,23,6,4,paper);r(x+2,24,4,1,coat);r(x+3,25,2,1,coat);break;
      case "book":r(x,21,8,8,ink);r(x+1,22,3,6,paper);r(x+4,22,3,6,light);r(x+4,22,1,6,coat);break;
      case "lens":r(x+1,20,6,7,ink);r(x+2,21,4,5,"#aee3eb");r(x+3,22,2,1,white);r(x+6,26,2,3,coat);break;
      case "pen":r(x+5,19,2,10,ink);r(x+5,19,1,7,light);r(x,25,4,5,paper);r(x+1,26,2,1,coat);break;
      case "camera":r(x,22,8,7,ink);r(x+1,23,6,5,coat);r(x+3,21,3,2,ink);r(x+3,24,4,4,ink);r(x+4,25,2,2,"#acdce6");break;
      case "spoon":r(x+5,18,3,5,ink);r(x+6,19,1,3,"#d7ae73");r(x+6,23,1,7,ink);break;
      case "speech":r(x,20,8,7,ink);r(x+1,21,6,5,paper);r(x+2,27,2,2,ink);for(let i=0;i<3;i++)r(x+2+i*2,23,1,1,coat);break;
      case "bottle":r(x+2,19,3,3,ink);r(x,22,7,8,ink);r(x+1,23,5,6,light);r(x+2,25,3,2,paper);break;
      case "bowl":r(x,23,8,2,ink);r(x+1,25,6,3,ink);r(x+2,28,4,1,ink);r(x+1,24,6,1,"#f7cb77");r(x+2,25,4,2,"#e79c52");r(x+2,21,1,2,white);r(x+5,20,1,3,white);break;
    }
    icon.append(svg);return icon;
  }
  function townDirection(entry,dx,dy){
    if(Math.abs(dx)+Math.abs(dy)<1)return;
    entry.card.dataset.direction=Math.abs(dx)>Math.abs(dy)?(dx<0?"left":"right"):(dy<0?"back":"front");
  }
  function townStation(role,index){
    const name=role?.name||"ハナ社長",job=townJob(role);
    const station=el("div","","town-station");
    station.dataset.job=job;
    const desk=townDesk(job);
    if(role)station.append(desk);else station.append(hanaTownEmptySeat());
    const card=el("button","","town-person");card.type="button";card.draggable=false;
    card.dataset.name=name;card.dataset.job=job;
    card.style.setProperty("--town-phase",(-1.17*(index%8))+"s");
    card.style.setProperty("--town-cycle",(7.5+index%5*.75)+"s");
    card.style.setProperty("--town-dir",index%2?"-1":"1");
    const walk=el("span","","town-traveler"),sprite=el("span","","town-sprite");
    card.dataset.direction="front";
    for(const direction of ["front","back","left","right"]){
      const facing=el("span","","town-facing town-facing-"+direction);
      facing.dataset.direction=direction;facing.append(townFacingPortrait(role,direction));sprite.append(facing);
    }
    const moodBubble=el("span","","town-mood-bubble");moodBubble.hidden=true;moodBubble.setAttribute("aria-hidden","true");
    walk.append(sprite,el("i","","town-glint"),moodBubble);
    const tag=el("span","","town-nameplate"),signal=el("i","","town-status-dot");
    tag.append(signal,el("span",name,"town-name"));
    card.append(walk,tag);
    card.setAttribute("aria-haspopup","dialog");card.setAttribute("aria-controls",role||$("profile-position")?"live-detail":"ceo-dialog");
    station.append(card);
    const entry={station,card,signal,role,moodBubble,moodEvent:null};
    townCards.set(name,entry);
    return entry;
  }
  function townNature(kind,desktop,mobile){
    const item=el("i","","town-nature town-nature-"+kind);item.setAttribute("aria-hidden","true");townLocation(item,desktop,mobile);return item;
  }
  function townBuild(rows){
    const map=$("town-map");map.classList.add("open-town-map","atelier-town-map");map.dataset.map=townLocationId;
    $("town-room").dataset.map=townLocationId;
    map.setAttribute("aria-label",activeTownMeta().name+"。全27担当とハナ社長の職場。");
    const children=[];
    for(const spec of townRoomSpecs){
      const place=townPlace(spec.id);
      const landmark=el("div","","town-landmark");landmark.dataset.landmark=spec.id;
      landmark.style.setProperty("--landmark-color",spec.color);townLocation(landmark,place.desktop,place.mobile);
      landmark.setAttribute("aria-label",spec.name);
      const art=el("span","","town-landmark-art");art.append(townFurniture(spec.id));
      const sign=el("span",spec.name.replace(/室・統括/,"・統括").replace(/室$/,"").replace("みんなの",""),"town-landmark-sign");
      landmark.append(sign,art);children.push(landmark);
      if(spec.id==="lounge")continue;
      const members=rows.filter(role=>role.team===spec.team);
      const people=spec.id==="command"?[null,...members]:members;
      for(let i=0;i<people.length;i++){
        const role=people[i],entry=townStation(role,role?rows.indexOf(role)+1:0);
        entry.home={desktop:townHome(spec,i,people.length,false),mobile:townHome(spec,i,people.length,true)};
        townLocation(entry.station,entry.home.desktop,entry.home.mobile);
        if(!role){entry.card.dataset.status="president";entry.card.setAttribute("aria-label","ハナ社長。プロフィールを開く。ドラッグすると移動し、離すと社長席へ戻ります。");}
        children.push(entry.station);
      }
    }
    const variant=activeTown();
    // The translucent scrolling treads sit on top of the painted corridors.
    if(variant.movingWalkways){
      const addBelt=(b,device)=>{
        const l=variant.layout[device],item=el("i","","town-moving-belt town-belt-"+device);
        item.dataset.direction=b.direction;item.setAttribute("aria-hidden","true");
        const [x,y,w,h]=b.rect;item.style.left=x*100/l.w+"%";item.style.top=y*100/l.h+"%";item.style.width=w*100/l.w+"%";item.style.height=h*100/l.h+"%";
        children.push(item);
      };
      for(const device of ["desktop","mobile"])for(const belt of variant.movingWalkways[device]||[])addBelt(belt,device);
    }
    for(const [idx,g] of variant.gimmicks.desktop.entries()){
      const mg=variant.gimmicks.mobile[idx];if(!mg)continue;
      const sign=el("div",g.name==="展望エレベーター"?"展望リフト":g.name,"town-slide-sign town-play-sign");sign.setAttribute("role","img");sign.setAttribute("aria-label",g.name+"。キャラをドラッグして離すと1回遊びます。");
      townLocation(sign,townPct(g.label,variant.layout.desktop),townPct(mg.label,variant.layout.mobile));children.push(sign);
    }
    map.replaceChildren(...children);
    for(const [name,entry] of townCards)bindTownCharacter(entry.card,card=>{
      if(name==="ハナ社長")showCeo(card);
      else if(entry.role)showRoleDetail(entry.role,card);
    });
    townBuilt=true;
  }
  function updateTownCharacter(entry,role,now){
    const observed=liveState(role,now);
    entry.role=role;
    if(observed.key==="blocked")townClearMood(entry);
    if(observed.key==="blocked"&&role.name!=="トモ"&&(entry.roaming||entry.card.classList.contains("town-returning")||entry.card.classList.contains("town-sliding")))townReset(entry);
    if(entry.card.dataset.status!==observed.key)entry.card.dataset.status=observed.key;
    if(entry.station.dataset.status!==observed.key)entry.station.dataset.status=observed.key;
    const label=role.name+"、"+role.role+"、"+observed.label+"。タップでプロフィール。ドラッグは演出で、離すと持ち場へ戻ります。";
    entry.card.setAttribute("aria-label",label);entry.card.title=role.name+"｜"+observed.label;
    const sign=({running:"●",completed:"✓",pending:"·",blocked:"!",unknown:"?"})[observed.key]||"?";
    if(entry.signal.textContent!==sign)entry.signal.textContent=sign;
  }
  function townAmbienceTick(){
    const ambience=window.HanakoTownAmbience;if(!ambience)return;
    if(mode!=="town"||!report||!townBuilt||document.hidden){ambience.clear();return;}
    const paused=!!townDock||townTouchCount>0||townTransferActive()||!!document.querySelector("dialog[open]")||!!(motionPreference?.matches&&!motionOverride);
    const phase=ambience.update({map:$("town-map"),room:$("town-room"),cards:townCards,now:Date.now(),enabled:true,paused});
    const tag=$("town-room")?.querySelector(".town-view-tag"),label=({morning:"☀ 朝",day:"☀ 昼",sunset:"🌇 夕暮れ",night:"☾ 夜"})[phase];
    if(tag&&label){tag.textContent=label;tag.title="日本時間の景色（ゲームの演出）";}
  }
  function renderTown(){
    if(!report||!$("town-map"))return;
    const rows=rosterRoles(),now=Date.now();
    if(!townBuilt)townBuild(rows);
    syncLocationPickerValues();
    const help=$("town-help");if(help)help.textContent="キャラをタップでプロフィール。"+townGimmicks().map(g=>g.name).join("・")+"で遊べます。"+(townBelts().length?"動く歩道に乗せると運ばれます。":"")+"ハナ社長・トモを社員の近くに置くと交流ボタンが出ます。";
    const stat=rows.map(role=>liveState(role,now));
    for(const role of rows){const entry=townCards.get(role.name);if(entry)updateTownCharacter(entry,role,now);}
    $("town-clock").textContent=when(dateValue)+" · 更新 "+jst(reportUpdatedAt);
    renderStatusHud("town-hud",rows,stat);
    $("town-caption").textContent=dateValue===tokyoDay()
      ?"散歩・表情・応援・おこはゲームの演出です。点の色と仕事の記録は実際の日報に基づきます。"
      :"この日付の業務記録を表示しています。現在の実稼働とは別で、動きは演出です。";
    townAmbienceTick();
  }

  // The battle location is a strictly local game. No button changes report
  // records, platform accounts or observed employee statuses.
  function renderBattle(){
    if(!report||mode!=="battle")return;
    const root=$("battle-content"),api=window.HanakoCompanyBattle;
    if(!root)return;
    if(!api?.render){root.replaceChildren(empty("ラストバトルを読み込めません。更新してください。"));return;}
    const roles=rosterRoles();
    const presidentPortrait=hanaTownStanding("front");
    presidentPortrait.querySelector("svg")?.setAttribute("viewBox","12 0 33 40");
    const participants=[{name:"ハナ社長",team:"社長",role:"代表",portrait:presidentPortrait},...roles.map(role=>({
      name:role.name,id:roleId(role),team:role.team,role:role.role,portrait:pixelPortrait(role,"span")
    }))];
    api.render(root,{participants,playSfx:kind=>{
      if(mode!=="battle"||!report||!gameBgmVisible||!townEffectsEnabled()||townTransferActive()||document.hidden)return;
      try{void Promise.resolve(window.HanakoBattleSFX?.play(kind,window.HanakoBGM?.getVolume()??.4)).catch(()=>{});}catch{}
    }});
  }
  const stopBattle=()=>{window.HanakoCompanyBattle?.stop();window.HanakoBattleSFX?.stop();};

  // One shared music control for all game locations. Never autoplay.
  let gameBgmBusy=false,gameBgmVisible=false,personalMusicUser="",personalMusicSignature="";
  let townEffectsOn=null; // By default follows BGM (silent on startup); explicit toggle is independent.
  const townEffectsEnabled=()=>townEffectsOn??!!window.HanakoBGM?.isPlaying();
  function updateBgmUi(message=""){
    const api=window.HanakoBGM,toggle=$("bgm-toggle"),track=$("bgm-track"),volume=$("bgm-volume"),status=$("bgm-status");
    if(!toggle||!track||!volume||!status)return;
    const ready=!!api,playing=ready&&api.isPlaying();
    toggle.textContent=playing?"♫ BGM ON":"♫ BGM OFF";
    toggle.setAttribute("aria-pressed",String(playing));
    toggle.setAttribute("aria-label",playing?"BGMを停止":"BGMを再生");
    toggle.disabled=!ready||gameBgmBusy;track.disabled=!ready||gameBgmBusy;volume.disabled=!ready;
    if(ready){
      track.value=api.getSelected();volume.value=String(Math.round(api.getVolume()*100));
      $("bgm-volume-value").textContent=volume.value+"%";
    }
    const fx=$("town-effects-toggle");if(fx){fx.hidden=!gameMode();fx.disabled=!ready||gameBgmBusy;fx.setAttribute("aria-pressed",String(townEffectsEnabled()));fx.textContent=townEffectsEnabled()?"効果音 ON":"効果音 OFF";}
    if(!townEffectsEnabled()){window.HanakoTownRideSFX?.cancelAll();window.HanakoBattleSFX?.stop();window.HanakoTownDockSFX?.stop();}
    status.textContent=message||(ready?"":"BGMは現在利用できません");
    syncLocationPickerValues();
  }
  function syncGameBgm(visible){
    gameBgmVisible=visible&&!!report;
    if(!gameBgmVisible)window.HanakoBGM?.cancelTapEffect?.();
    if(!gameBgmVisible||mode!=="town"){window.HanakoTownRideSFX?.cancelAll();window.HanakoTownDockSFX?.stop();}
    if(!gameBgmVisible||mode!=="battle")stopBattle();
    const row=$("game-bgm");if(row)row.hidden=!gameBgmVisible;
    const api=window.HanakoBGM;
    if(!gameBgmVisible&&api){
      // Stop when leaving the game views or losing access to the report.
      Promise.resolve(api.stop()).then(()=>updateBgmUi()).catch(()=>updateBgmUi("停止状態を確認できません"));
    }
  }
  function updateMusicChoices(){
    const api=window.HanakoBGM,track=$("bgm-track");if(!api||!track)return;
    track.replaceChildren(...api.tracks.map(item=>new Option(item.title,item.id)));updateBgmUi();
  }
  function clearPersonalMusic(){
    personalMusicUser="";personalMusicSignature="";
    const api=window.HanakoBGM;if(api?.setPersonalTracks){api.setPersonalTracks([],null);updateMusicChoices();}
  }
  async function loadPrivateMusic(cloud,user,requestSerial){
    const api=window.HanakoBGM;if(!api?.setPersonalTracks)return;
    try{
      const url="/rest/v1/hanako_company_music_chunks?select=track_id,title,mime_type,parts,sha256&user_id=eq."+encodeURIComponent(user)+"&part=eq.0&ready=eq.true&order=title.asc";
      const response=await cloud.authorizedFetch(url,{cache:"no-store"}),rows=await response.json();
      if(requestSerial!==serial||owner!==user||cloud.readSession()?.user?.id!==user)return;
      if(!Array.isArray(rows))return;
      const tracks=rows.filter(x=>x&&typeof x.track_id==="string"&&/^[a-z0-9_-]{1,48}$/.test(x.track_id)&&typeof x.title==="string"&&Number.isInteger(x.parts)&&x.parts>0&&x.parts<=100&&/^[0-9a-f]{64}$/.test(x.sha256)).map(x=>({id:"personal:"+x.track_id,title:x.title,trackId:x.track_id,parts:x.parts,sha256:x.sha256,mime:x.mime_type}));
      const sig=JSON.stringify(tracks);if(personalMusicUser===user&&personalMusicSignature===sig)return;
      personalMusicUser=user;personalMusicSignature=sig;
      api.setPersonalTracks(tracks,async(track)=>{
        // Re-check the current signed-in owner before and after every fetch.
        const current=new window.HanakoCloudSync(window.HANAKO_CLOUD_CONFIG||{});
        if(!current.signedIn||current.user.id!==user||owner!==user)throw Error("Music access expired");
        const dataUrl="/rest/v1/hanako_company_music_chunks?select=part,parts,sha256,audio_b64&user_id=eq."+encodeURIComponent(user)+"&track_id=eq."+encodeURIComponent(track.trackId)+"&ready=eq.true&order=part.asc";
        const res=await current.authorizedFetch(dataUrl,{cache:"no-store"}),parts=await res.json();
        if(current.readSession()?.user?.id!==user||owner!==user||!Array.isArray(parts)||parts.length!==track.parts)throw Error("Incomplete private audio");
        let size=0;const chunks=parts.map((p,i)=>{if(p.part!==i||p.parts!==track.parts||p.sha256!==track.sha256||typeof p.audio_b64!=="string"||p.audio_b64.length>300000)throw Error("Invalid audio part");const raw=atob(p.audio_b64);size+=raw.length;if(size>25*1024*1024)throw Error("Audio too large");return Uint8Array.from(raw,c=>c.charCodeAt(0));});
        const bytes=new Uint8Array(size);let off=0;for(const chunk of chunks){bytes.set(chunk,off);off+=chunk.length;}
        if(window.crypto?.subtle){const digest=new Uint8Array(await window.crypto.subtle.digest("SHA-256",bytes));const hex=Array.from(digest,x=>x.toString(16).padStart(2,"0")).join("");if(hex!==track.sha256)throw Error("Audio checksum mismatch");}
        if(current.readSession()?.user?.id!==user||owner!==user)throw Error("Music access expired");
        return bytes.buffer;
      });updateMusicChoices();
    }catch(e){if(requestSerial===serial&&owner===user&&personalMusicUser!==user)clearPersonalMusic();}
  }
  // Listen after handlers so a dragged town character's suppressed click
  // cannot create a sound. Trusted click events include keyboard/AT activation.
  const gameTapScopes=new Set(["live-room","town-room","company-status-room","battle-room","game-bgm","live-detail","ceo-dialog","task-progress-dialog","status-detail-dialog","ops-ledger-dialog"]);
  const gameTapEvents=new WeakMap();
  let gameTapPointer=null,gameTapLast=null,gameTapRepeat=null;
  function playGameTap(){
    if(!gameBgmVisible||!report||!townEffectsEnabled()||!gameMode()||townTransferActive())return;
    try{void Promise.resolve(window.HanakoBGM?.playTapEffect?.()).catch(()=>{});}catch{}
  }
  function gameTapTarget(event){
    const path=event.composedPath?.()||[];
    if(!path.some(n=>gameTapScopes.has(n?.id)))return null;
    const button=path.find(n=>n?.matches?.("button,[role=button],a[href]"));
    if(button&&!button.disabled&&button.getAttribute?.("aria-disabled")!=="true"){if(button.closest?.(".hb-action,.town-dock-action"))return null;return button;}
    // A backdrop only counts when the existing dialog handler dismisses it.
    const target=event.target;
    if(target?.tagName==="DIALOG"&&gameTapScopes.has(target.id)&&target.open){
      const b=target.getBoundingClientRect();
      if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)return target;
    }
    return null;
  }
  function bindGameTap(){
    document.addEventListener("pointerdown",event=>{
      if(event.isPrimary===false||event.button!==0)return;
      gameTapPointer={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};gameTapLast=null;
    },true);
    document.addEventListener("pointermove",event=>{
      const p=gameTapPointer;
      if(p&&p.id===event.pointerId&&Math.hypot(event.clientX-p.x,event.clientY-p.y)>=7)p.moved=true;
    },true);
    const finish=(event,cancelled)=>{
      const p=gameTapPointer;
      if(!p||p.id!==event.pointerId)return;
      gameTapLast={id:p.id,bad:cancelled||p.moved||Math.hypot(event.clientX-p.x,event.clientY-p.y)>=7,time:Date.now()};gameTapPointer=null;
    };
    document.addEventListener("pointerup",event=>finish(event,false),true);
    document.addEventListener("pointercancel",event=>finish(event,true),true);
    document.addEventListener("keydown",event=>{
      if(event.key==="Enter"||event.key===" "){gameTapRepeat=event.repeat?event.target:null;}
    },true);
    document.addEventListener("keyup",event=>{if(event.key==="Enter"||event.key===" ")gameTapRepeat=null;},true);
    document.addEventListener("click",event=>{
      if(!event.isTrusted||!report||!gameBgmVisible||!gameMode())return;
      const target=gameTapTarget(event);if(!target)return;
      if(event.detail!==0&&gameTapLast&&Date.now()-gameTapLast.time<1000&&gameTapLast.bad)return;
      if(event.detail===0&&gameTapRepeat===target)return;
      gameTapEvents.set(event,target);
    },true);
    document.addEventListener("click",event=>{
      const target=gameTapEvents.get(event);
      if(!target||event.defaultPrevented)return;
      gameTapEvents.delete(event);playGameTap();
    });
    // Dropdown commit, not the click to open it; map choice has C1 instead.
    document.addEventListener("change",event=>{
      if(event.isTrusted&&event.target===$("bgm-track"))playGameTap();
    });
  }
  function bindGameBgm(){
    const row=$("game-bgm"),api=window.HanakoBGM;
    if(!row)return;
    const toggle=$("bgm-toggle"),track=$("bgm-track"),volume=$("bgm-volume");
    if(!api||!toggle||!track||!volume){updateBgmUi();return;}
    updateMusicChoices();
    const fx=$("town-effects-toggle");if(fx)fx.onclick=()=>{if(gameBgmBusy||!gameBgmVisible||!gameMode())return;townEffectsOn=!townEffectsEnabled();updateBgmUi();if(townEffectsEnabled()){api.prepareTapEffect?.();api.prepareMapEffect?.();}else{api.cancelTapEffect?.();api.cancelMapEffect?.();window.HanakoTownRideSFX?.cancelAll();window.HanakoBattleSFX?.stop();window.HanakoTownDockSFX?.stop();}};
    toggle.onclick=async()=>{
      if(gameBgmBusy||!gameBgmVisible)return;
      gameBgmBusy=true;updateBgmUi();
      let message="";
      try{
        const wasPlaying=api.isPlaying();
        const ok=await (wasPlaying?api.stop():api.start(track.value));
        if(ok===false)message=wasPlaying?"停止状態を確認できません":"再生できませんでした";
        else if(!wasPlaying&&townEffectsEnabled()){void api.prepareTapEffect?.();void api.prepareMapEffect?.();}
        else if(!townEffectsEnabled()){api.cancelTapEffect?.();api.cancelMapEffect?.();window.HanakoTownRideSFX?.cancelAll();window.HanakoTownDockSFX?.stop();}
        if(!gameBgmVisible&&api.isPlaying())await api.stop();
      }catch{message="BGMを操作できませんでした";}
      finally{gameBgmBusy=false;updateBgmUi(message);}
    };
    track.onchange=async()=>{
      if(gameBgmBusy)return;
      const chosen=track.value;gameBgmBusy=true;updateBgmUi();
      let message="";
      try{if(await api.select(chosen)===false)message="曲を切り替えられませんでした";if(!gameBgmVisible&&api.isPlaying())await api.stop();}
      catch{message="曲を切り替えられませんでした";}
      finally{gameBgmBusy=false;updateBgmUi(message);}
    };
    volume.oninput=()=>{api.setVolume(Number(volume.value)/100);window.HanakoTownRideSFX?.setVolume(api.getVolume());window.HanakoBattleSFX?.setVolume(api.getVolume());window.HanakoTownDockSFX?.setVolume(api.getVolume());$("bgm-volume-value").textContent=String(Math.round(api.getVolume()*100))+"%";};
  }
  // Manual map selection changes scenery only, never report or account data.
  // If music is ON, it follows the new location; if OFF, it stays OFF.
  async function townMapSong(preferred){
    const api=window.HanakoBGM;if(!api)return;
    if(!api.tracks.some(t=>t.id===preferred))return;
    try{if(api.getSelected()!==preferred&&await api.select(preferred)===false){updateBgmUi("曲の切り替えに失敗しました");return;}updateBgmUi();}
    catch{updateBgmUi("曲の切り替えに失敗しました");}
  }
  let townTransferEpoch=0;
  const townTransferActive=()=>!!($("town-transfer-curtain")?.dataset.phase||$("town-cross-curtain")?.dataset.phase);
  function syncLocationPickerValues(){
    for(const key of ["town-location-select","live-location-select","status-location-select","battle-location-select"]){const picker=$(key);if(picker){picker.value=gameLocation();picker.disabled=gameBgmBusy;}}
  }
  function persistGameLocation(id){
    gameLocationId=id;
    try{
      window.localStorage?.setItem("hanako-game-location",id);
      if(townVariants[id])window.localStorage?.setItem("hanako-town-location",id);
      const url=new URL(window.location.href);url.searchParams.set("view","town");url.searchParams.set("location",id);window.history?.replaceState(null,"",url.toString());
    }catch{}
  }
  function cancelTownTransfer(){
    stopBattle();window.HanakoTownRideSFX?.cancelAll();window.HanakoTownDockSFX?.stop();
    ++townTransferEpoch;
    for(const key of ["town-transfer-curtain","town-cross-curtain"]){const curtain=$(key);if(curtain)delete curtain.dataset.phase;}
    if(mode!=="live"||!report)window.HanakoBGM?.cancelTapEffect?.();window.HanakoBGM?.cancelMapEffect?.();
  }
  async function townSwitchMap(id){
    if((id!=="live"&&id!=="status"&&id!=="battle"&&!townVariants[id])||id===gameLocation())return;
    if(!gameMode()||!report)return;
    const crossing=id==="live"||mode==="live"||id==="status"||mode==="status"||id==="battle"||mode==="battle";
    const api=window.HanakoBGM,curtain=$(crossing?"town-cross-curtain":"town-transfer-curtain");
    cancelTownTransfer();const mine=townTransferEpoch,selectedDate=dateValue;
    const timing=api?.mapTiming||{close:730,gap:160,open:790};
    const delay=ms=>new Promise(resolve=>window.setTimeout(resolve,ms));
    const reduced=!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const visible=()=>mine===townTransferEpoch&&gameMode()&&!!report&&selectedDate===dateValue;
    const fx=async phase=>{
      if(!townEffectsEnabled()||!visible()||!api?.playMapEffect)return;
      try{
        // Align the visible shutter with the audio start, but never wait for
        // a suspended audio context to unblock the map.
        const ok=await Promise.race([Promise.resolve(api.playMapEffect(phase)),delay(150).then(()=>false)]);
        if(!ok&&visible())api.cancelMapEffect?.();
      }catch{if(visible())api.cancelMapEffect?.();}
    };
    if(api)townSavedTracks[gameLocation()]=api.getSelected();
    closeRoleDetail();closeCeo();closeStatusDetails();closeTaskDetails();window.HanakoOpsLedger?.close();stopTownWalks();
    // Warm the next location artwork while the upper/lower shutters close.
    const file=id==="classic"?"office":id,device=townMobile()?"mobile":"desktop",version=id==="classic"?5:3;
    const preload=id==="live"||id==="status"||id==="battle"?Promise.resolve():new Promise(resolve=>{try{const img=new Image();img.onload=img.onerror=()=>resolve();img.src="town-map-"+file+"-"+device+".svg?v="+version;if(img.complete)resolve();}catch{resolve();}});
    try{
      if(curtain&&!reduced){
        await fx("close");if(!visible())return;
        curtain.dataset.phase="closing";townAmbienceTick();
        await delay(timing.close);if(!visible())return;
        curtain.dataset.phase="closed";
        await Promise.all([Promise.race([preload,delay(420)]),delay(timing.gap)]);
      }
      if(!visible())return;
      if(id==="battle"){mode="battle";persistGameLocation(id);applyMode();renderBattle();}
      else if(id==="status"){mode="status";persistGameLocation(id);applyMode();renderCompanyStatus();}
      else if(id==="live"){mode="live";persistGameLocation(id);applyMode();renderLive();}
      else{
        if(townLocationId!==id||!townBuilt){townCards.clear();townBuilt=false;townLocationId=id;}
        mode="town";persistGameLocation(id);applyMode();renderTown();
      }
      syncLocationPickerValues();
      const song=townSavedTracks[id]||(id==="battle"?"boss-finale":id==="status"?"status-upbeat":id==="live"?"work":activeTownMeta().song);
      if(curtain&&!reduced){
        await fx("open");if(!visible())return;
        curtain.dataset.phase="opening";
        const music=townMapSong(song);
        await delay(timing.open);
        if(!visible())return;
        delete curtain.dataset.phase;townAmbienceTick();
        await music;
      }else{
        // Reduced motion: immediate map change, optional opening audio only.
        await fx("open");if(!visible())return;
        await townMapSong(song);
      }
      if(!gameBgmVisible&&api?.isPlaying())await api.stop();
    }finally{if(curtain&&mine===townTransferEpoch)delete curtain.dataset.phase;}
  }
  function bindTownMapPicker(){
    for(const key of ["town-location-select","live-location-select","status-location-select","battle-location-select"]){
      const picker=$(key);if(!picker)continue;
      picker.replaceChildren(new Option("ステータス","status"),new Option("パーティー","live"),...townMapMeta.map(m=>{const option=new Option(m.name,m.id);option.disabled=!townVariants[m.id];return option;}),new Option("ラストバトル","battle"));
      picker.onchange=async()=>{
        if(gameBgmBusy){syncLocationPickerValues();return;}
        const next=picker.value;gameBgmBusy=true;syncLocationPickerValues();updateBgmUi();
        try{await townSwitchMap(next);}finally{gameBgmBusy=false;syncLocationPickerValues();updateBgmUi();
          const current=$(mode==="battle"?"battle-location-select":mode==="status"?"status-location-select":mode==="live"?"live-location-select":"town-location-select");
          if(current&&!current.hidden&&mode!=="daily")current.focus?.({preventScroll:true});
        }
      };
    }
    syncLocationPickerValues();
    if(mode==="battle")townMapSong("boss-finale");else if(mode==="status")townMapSong("status-upbeat");else if(mode==="live")townMapSong("work");else if(townLocationId!=="classic")townMapSong(activeTownMeta().song);
  }
  function applyMode() {
    const live=mode==="live",town=mode==="town",status=mode==="status",battle=mode==="battle",daily=!live&&!town&&!status&&!battle;
    for(const id of ["overview","schedule","execution","performance"])$(id).hidden=!daily;
    $("live-room").hidden=!live;
    $("company-status-room").hidden=!status;
    $("battle-room").hidden=!battle;
    if($("town-room"))$("town-room").hidden=!town;
    $("show-town")?.setAttribute("aria-pressed",String(live||town||status||battle));
    $("show-daily").setAttribute("aria-pressed",String(daily));
    $("jump-town")?.setAttribute("aria-pressed",String(live||town||status||battle));
    if(document.body){document.body.classList.toggle("live-mode",live||town||status||battle);document.body.classList.toggle("town-mode",town);document.body.classList.toggle("status-mode",status);document.body.classList.toggle("battle-mode",battle);}
    if(daily)closeRoleDetail();
    if(statusDetailHud&&statusDetailHud!==(town?"town-hud":live?"live-hud":""))closeStatusDetails();
    if(!status){closeTaskDetails();window.HanakoOpsLedger?.close();}
    if(daily)cancelTownTransfer();
    if(!town)window.HanakoTownAmbience?.clear();
    if(!town&&townBuilt)stopTownWalks();
    if(!battle)stopBattle();
    syncGameBgm(live||town||status||battle);
    syncLocationPickerValues();updateBgmUi();
  }
  function chooseMode(value) {
    if(value==="town"&&gameMode())return;
    if(value!==mode)window.HanakoBGM?.cancelTapEffect?.();
    if(value==="town"){mode=gameLocationId==="battle"?"battle":gameLocationId==="status"?"status":gameLocationId==="live"?"live":"town";persistGameLocation(gameLocationId);}
    else{mode=value;try{const url=new URL(window.location.href);url.searchParams.delete("view");url.searchParams.delete("location");window.history?.replaceState(null,"",url.toString());}catch{}}
    applyMode();
    if(report&&mode==="live")renderLive();
    if(report&&mode==="town")renderTown();
    if(report&&mode==="status")renderCompanyStatus();
    if(report&&mode==="battle")renderBattle();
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
  let statusCloud=null,statusRequest=0,statusLoadedKey="",statusLoadedAt=0,statusLoadingKey="";
  function resetCompanyStatus(){
    ++statusRequest;statusCloud=null;statusLoadedKey="";statusLoadedAt=0;statusLoadingKey="";
    $("company-status-data")?.replaceChildren(empty("実績を確認中…"));
    $("company-status-president")?.replaceChildren();
  }
  function renderCompanyStatus(force=false){
    if(!report||!statusCloud||mode!=="status")return;
    $("company-status-clock").textContent=when(dateValue)+" · 日報更新 "+jst(reportUpdatedAt);
    const president=$("company-status-president");if(!president.children.length)president.append(ceoCard(true));
    const key=owner+":"+dateValue;
    if(statusLoadingKey===key||(!force&&statusLoadedKey===key&&Date.now()-statusLoadedAt<300000))return;
    const root=$("company-status-data"),cloud=statusCloud,user=owner,day=dateValue,n=++statusRequest;
    statusLoadingKey=key;
    if(statusLoadedKey!==key)root.replaceChildren(empty("ROOM・SNSの実績を取得中…"));
    if(!window.HanakoCompanyStatusData?.load||!window.HanakoCompanyStatus?.render){
      root.replaceChildren(empty("会社ステータスの部品を読み込めません。更新してください。"));statusLoadingKey="";return;
    }
    Promise.resolve(window.HanakoCompanyStatusData.load({cloud,config:window.HANAKO_CLOUD_CONFIG||{},report,dateValue:day}))
      .then(data=>{
        if(n!==statusRequest||owner!==user||day!==dateValue||cloud.readSession()?.user?.id!==user)return;
        window.HanakoCompanyStatus.render(root,data);statusLoadedKey=key;statusLoadedAt=Date.now();
      }).catch(()=>{
        if(n===statusRequest&&owner===user&&day===dateValue){
          root.replaceChildren(empty("実績を読み込めませんでした。通信・同期状態を確認して更新してください。"));
          statusLoadedKey="";statusLoadedAt=0;
        }
      }).finally(()=>{if(n===statusRequest)statusLoadingKey="";});
  }
  function clear(message, login=false) {
    resetCompanyStatus();cancelTownTransfer();window.HanakoCompanyBattle?.clear();window.HanakoOpsLedger?.clear();window.HanakoTownAmbience?.clear();
    report=null;reportUpdatedAt="";clearPersonalMusic();closeRoleDetail();closeCeo();closeTaskDetails();closeStatusDetails();statusHudData.clear();syncGameBgm(false);stopTownWalks();liveLayoutKey=null;liveCards=[];liveHeadings=new Map();progressBoardKey=null;townBuilt=false;townCards.clear();
    $("report").hidden=true;$("jump").hidden=true;
    for(const id of ["tiles","summary-today","summary-tomorrow","summary-today-date","summary-tomorrow-date","posts","tasks","roles","role-count","kpis","live-hud","live-map","live-clock","live-legend","live-task-board","town-map","town-hud","town-clock","town-caption"])$(id)?.replaceChildren();
    $("notice").textContent=message;$("login").hidden=!login;
  }
  function render(row,forceStatus=false) {
    report=displayReport(row.payload);reportUpdatedAt=row.updated_at;
    $("report").hidden=false;$("jump").hidden=false;$("login").hidden=true;
    const updated=Date.parse(row.updated_at || "");
    const stale=!Number.isFinite(updated)||Date.now()-updated>24*60*60*1000;
    $("notice").textContent="日報最終更新 "+jst(row.updated_at)+"（JST）"+(stale?"　前回の記録を表示中です。最新状態は未確認。":"")+"　最新の投稿状況とは異なる場合があります。";
    renderTiles();summaries("summary-today",report.summaryToday);summaries("summary-tomorrow",report.summaryTomorrow);
    $("summary-today-date").textContent=when(report.summaryTodayDate || dateValue);
    $("summary-tomorrow-date").textContent=when(report.summaryTomorrowDate || shiftDay(dateValue,1));
    filters();renderPosts();renderTasks();renderRoles();renderKpis();renderLive();if(mode==="town"||townBuilt)renderTown();applyMode();if(mode==="status")renderCompanyStatus(forceStatus);if(mode==="battle")renderBattle();
  }
  async function refresh({clearFirst=false,forceStatus=false}={}) {
    const n=++serial, requestedDay=dateValue;
    if(clearFirst)clear("日報を確認中…");
    $("refresh").disabled=true;
    try{
      const cloud=new window.HanakoCloudSync(window.HANAKO_CLOUD_CONFIG||{});
      if(!cloud.configured) {owner="";return clear("クラウド同期設定が必要です。OPSの同期設定を確認してください。",true);}
      if(!cloud.signedIn) {owner="";return clear("ご本人の日報を見るにはOPSで同期ログインしてください。",true);}
      const user=cloud.user.id;if(owner&&owner!==user)clear("同期アカウントを確認中…");owner=user;
      const response=await cloud.authorizedFetch("/rest/v1/hanako_company_daily_reports?select=report_date,payload,updated_at&user_id=eq."+encodeURIComponent(user)+"&report_date=eq."+encodeURIComponent(requestedDay)+"&limit=1",{cache:"no-store"});
      const rows=await response.json();
      if(n!==serial||requestedDay!==dateValue)return;
      if(cloud.readSession()?.user?.id!==user){owner="";return clear("同期アカウントを確認してください。",true);}
      const row=Array.isArray(rows)?rows[0]:null;
      if(!row){
        if(mode!=="status"&&mode!=="battle")return clear("この日の日報はまだ登録されていません。未登録は未実行を意味しません。");
        statusCloud=cloud;
        render({payload:{date:requestedDay,roles:[],tasks:[],posts:[],kpis:[],summaryToday:[],summaryTomorrow:[]},updated_at:""},forceStatus);
        $("notice").textContent=mode==="battle"?"この日の日報はまだ未登録です。ラストバトルはゲームの演出です。":"この日の日報はまだ未登録です。ROOM・SNSは確認できた実績を表示します。";
        return;
      }
      if(row.report_date!==requestedDay||!row.payload||typeof row.payload!=="object"||Array.isArray(row.payload)||row.payload.date!==requestedDay)return clear("日報データの日付または形式が一致しません。更新担当へ確認してください。");
      statusCloud=cloud;render(row,forceStatus);void loadPrivateMusic(cloud,user,n);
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
  $("show-daily").onclick=()=>chooseMode("daily");
  if($("show-town"))$("show-town").onclick=()=>chooseMode("town");
  if($("jump-town"))$("jump-town").onclick=()=>{chooseMode("town");if(typeof window.scrollTo==="function")window.scrollTo({top:0,behavior:"auto"});};
  for(const id of ["jump-overview","jump-schedule","jump-execution","jump-performance"])$(id).onclick=()=>chooseMode("daily");
  const taskBoard=$("live-task-board"),taskModal=$("task-progress-dialog");
  if(taskBoard&&taskModal){
    taskBoard.onclick=showTaskDetails;
    taskBoard.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();if(!event.repeat){showTaskDetails();playGameTap();}}});
    $("close-task-progress").onclick=closeTaskDetails;
    taskModal.addEventListener("close",()=>{if(!taskModal.open)finishTaskDetails();});
    taskModal.addEventListener("click",event=>{if(event.target===taskModal)closeTaskDetails();});
    taskModal.addEventListener("keydown",event=>{if(event.key==="Escape"&&typeof taskModal.showModal!=="function"){event.preventDefault();closeTaskDetails();}});
  }
  const statusModal=$("status-detail-dialog");
  if(statusModal){
    $("close-status-detail").onclick=closeStatusDetails;
    statusModal.addEventListener("close",()=>{if(!statusModal.open)finishStatusDetails();});
    statusModal.addEventListener("click",event=>{if(event.target===statusModal)closeStatusDetails();});
    statusModal.addEventListener("keydown",event=>{if(event.key==="Escape"&&typeof statusModal.showModal!=="function"){event.preventDefault();closeStatusDetails();}});
  }
  $("close-live-detail").onclick=closeRoleDetail;
  if($("profile-prev"))$("profile-prev").onclick=()=>navigateProfile(-1);
  if($("profile-next"))$("profile-next").onclick=()=>navigateProfile(1);
  $("live-detail").addEventListener("close",()=>{if(!$("live-detail").open)finishRoleDetail();});
  $("live-detail").addEventListener("click",event=>{if(event.target===$("live-detail"))closeRoleDetail();});
  $("live-detail").addEventListener("keydown",event=>{if(event.key==="Escape"&&typeof $("live-detail").showModal!=="function"){event.preventDefault();closeRoleDetail();}});
  $("close-ceo").onclick=closeCeo;
  $("ceo-next").onclick=()=>{ceoMessageIndex=(ceoMessageIndex+1)%ceoMessages.length;showCeoComment();};
  $("ceo-dialog").addEventListener("click",event=>{if(event.target===$("ceo-dialog"))closeCeo();});
  // The OS preference is the default. Only an explicit, temporary choice on
  // this page can show animations when reduced motion is requested.
  const motionPreference=typeof window.matchMedia==="function"?window.matchMedia("(prefers-reduced-motion: reduce)"):null;
  let motionOverride=false;
  function syncMotionPreference(){
    if(!motionPreference?.matches)motionOverride=false;
    if(document.body)document.body.classList.toggle("motion-override",motionOverride);
    if(motionPreference?.matches&&!motionOverride)stopTownWalks();
    for(const id of ["motion-opt-in","town-motion-opt-in"]){const btn=$(id);if(!btn)continue;btn.hidden=!motionPreference?.matches;btn.setAttribute("aria-pressed",String(motionOverride));btn.textContent=motionOverride?"端末の動き軽減設定に戻す":"この画面のアニメを表示";}
  }
  for(const id of ["motion-opt-in","town-motion-opt-in"])if($(id))$(id).onclick=()=>{if(motionPreference?.matches){motionOverride=!motionOverride;syncMotionPreference();}};
  if(typeof motionPreference?.addEventListener==="function")motionPreference.addEventListener("change",syncMotionPreference);
  else if(typeof motionPreference?.addListener==="function")motionPreference.addListener(syncMotionPreference);
  syncMotionPreference();
  bindGameBgm();bindGameTap();
  bindTownMapPicker();
  $("previous").onclick=()=>choose(shiftDay(dateValue,-1));$("next").onclick=()=>choose(shiftDay(dateValue,1));
  $("today").onclick=()=>choose(tokyoDay());$("day").onchange=()=>choose($("day").value);
  $("refresh").onclick=()=>refresh({forceStatus:true});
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
  window.setInterval(townRoamTick,3000);
  window.setInterval(townMoodTick,5200);
  window.setInterval(townAmbienceTick,1000);
  document.addEventListener("visibilitychange",()=>{if(document.hidden){stopBattle();townCloseDock(null,true);stopTownWalks();for(const e of townCards.values())townClearMood(e);}else if(mode==="battle"&&report)renderBattle();});
  window.addEventListener("resize",()=>{if(townBuilt)stopTownWalks();});
  refresh({clearFirst:true});
})();


