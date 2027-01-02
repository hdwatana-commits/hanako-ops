(() => {
  "use strict";
  const ROOM_IDS = Object.freeze({fashion:"hanakog", kitchen:"room_b8533a38ad", child:"room_c14547e243", beauty:"hanakog4"});
  const GENRES = Object.freeze({"ファッション":"fashion","キッチン":"kitchen","子育て":"child","るり":"child","美容":"beauty","カレーうどん":"curry","fashion":"fashion","kitchen":"kitchen","child":"child","beauty":"beauty","curry":"curry"});
  const SNS_TYPES = Object.freeze({fashion:["X","Instagram"], kitchen:["X","Threads","Instagram"], child:["X","Threads","Instagram"], beauty:["X","Threads","Instagram"], curry:["X"]});
  const SNS_ACCOUNTS = Object.freeze({
    fashion:{X:"shibuya_green",Instagram:"hanakog22th"},
    kitchen:{X:"hana_kitchen",Threads:"hana_sukkiri_kitchen",Instagram:"hana_sukkiri_kitchen"},
    child:{X:"ruri_kosoda",Threads:"ruri_ikuji_room",Instagram:"ruri_ikuji_room"},
    beauty:{X:"hana_cosmeme",Threads:"hanakog4",Instagram:"hanakog4"},
    curry:{X:"hanakog22th"}
  });
  const SNS_SOURCES = new Set(["platform-profile","platform-api","official-insights"]);
  const VALID_PUBLIC = new Set(["published","sent","公開確認済","投稿済","公開済"]);
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  const list = x => Array.isArray(x) ? x.filter(v => v && typeof v === "object") : [];
  const dayValid = d => typeof d==="string" && /^\d{4}-\d{2}-\d{2}$/.test(d) &&
    Number.isFinite(Date.parse(d+"T12:00:00Z")) && new Date(d+"T12:00:00Z").toISOString().slice(0,10)===d;
  const tokyo = new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"});
  const dayOf = d => typeof d==="string" && /T| /.test(d) && Number.isFinite(Date.parse(d)) ? tokyo.format(new Date(d)) : null;
  const previous = d => {const x=new Date(d+"T12:00:00Z");x.setUTCDate(x.getUTCDate()-1);return x.toISOString().slice(0,10);};
  const monthIndex = m => typeof m==="string" && /^20\d{2}-(0[1-9]|1[0-2])$/.test(m) ? Number(m.slice(0,4))*12+Number(m.slice(5))-1 : null;
  const monthName = i => Math.floor(i/12)+"-"+String(i%12+1).padStart(2,"0");
  const metric = (all=null,month=null,previousDay=null,history=[],monthHistory=[],note="") => ({all,month,previousDay,history,monthHistory,note});
  const point = (date,value) => ({date,value:valid(value)?value:null});
  const sorted = m => [...m].sort(([a],[b])=>a.localeCompare(b)).map(([date,value])=>point(date,value));
  const asValue = v => valid(v) ? v : null;
  const latest = a => a.length ? a[a.length-1] : null;
  const exactStamp = value => typeof value==="string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
    dayValid(value.slice(0,10)) && Number.isFinite(Date.parse(value));
  const signed = n => Number.isSafeInteger(n);
  function putObservation(map,value,stamp,asOf,reportDate=null){
    const date=exactStamp(stamp)?dayOf(stamp):null;
    if(!date||date>asOf||(reportDate&&date!==reportDate)||Date.parse(stamp)>Date.now()||!valid(value))return;
    const epoch=Date.parse(stamp), old=map.get(date);
    if(!old||epoch>=old.stamp)map.set(date,{value,stamp:epoch});
  }
  const observationsToPoints = map => sorted(new Map([...map].map(([d,v])=>[d,v.value])));
  function stockMetric(map,asOf,note){
    const history=observationsToPoints(map), m=new Map();
    for(const point of history)m.set(point.date.slice(0,7),point.value);
    const last=latest(history), now=map.get(asOf)?.value, prev=map.get(previous(asOf))?.value;
    return metric(last?.value??null,m.get(asOf.slice(0,7))??null,valid(now)&&valid(prev)?now-prev:null,
      history,sorted(m),(last?"最終観測 "+last.date+"。":"実測未取得。")+note);
  }
  function normalizedReports(rows,asOf){
    const byDay=new Map();
    for(const r of rows)if(dayValid(r?.report_date)&&r.report_date<=asOf&&r.payload?.date===r.report_date){
      const old=byDay.get(r.report_date);
      if(!old || (Date.parse(r.updated_at)||0)>=(Date.parse(old.updated_at)||0))byDay.set(r.report_date,r);
    }
    return [...byDay.values()].sort((a,b)=>a.report_date.localeCompare(b.report_date));
  }
  const structured = (r,type) => r.payload?.statusObservations?.version===1 ? list(r.payload.statusObservations[type]) : [];

  function platform(v) {
    if(typeof v!=="string")return null;
    const x=v.trim().toLowerCase();
    return x==="x"||x==="twitter"?"X":x==="threads"||x==="スレッズ"?"Threads":x==="instagram"||x==="インスタ"?"Instagram":null;
  }
  function roomData(roomRow,asOf,reports) {
    const snapshot=roomRow?.snapshot, selectedMonth=asOf.slice(0,7), selectedIdx=monthIndex(selectedMonth), snapIdx=monthIndex(snapshot?.month);
    const room=Object.entries(ROOM_IDS).map(([genre,owner])=>{
      const a=list(snapshot?.accounts).find(v=>v.owner===owner);
      const historical=reports.flatMap(r=>structured(r,"room").filter(v=>v.source==="room-dashboard"&&v.owner===owner)
        .map(v=>({v,date:r.report_date})));
      const metrics={}, start=monthIndex(a?.start);
      for(const [key,curr,lifetime,field] of [["sales","monthly","lifetime",0],["reward","monthlyReward","totalReward",1]]){
        const months=new Map(), totals=new Map(), monthlyObservations=new Map();
        for(const {v,date} of historical){
          putObservation(totals,v[lifetime],v.salesAt,asOf,date);
          if(v.month===date.slice(0,7))putObservation(monthlyObservations,v[curr],v.salesAt,asOf,date);
        }
        // The PC Room dashboard remains an authoritative observation even if
        // the trusted daily producer hasn't started writing snapshots yet.
        putObservation(totals,a?.[lifetime],a?.salesAt,asOf);
        if(snapshot?.month===dayOf(a?.salesAt)?.slice(0,7))putObservation(monthlyObservations,a?.[curr],a?.salesAt,asOf);
        for(const point of observationsToPoints(monthlyObservations))months.set(point.date.slice(0,7),point.value);
        // For completed months, the monthly series provides the finalized
        // month-level observation (may be retrospectively corrected).
        if(a&&start!==null&&snapIdx!==null&&selectedIdx!==null){
          for(let i=start;i<Math.min(snapIdx,selectedIdx+1);i++){
            const m=monthName(i), selectedMonthComplete=asOf.slice(8)===String(new Date(Date.UTC(Number(m.slice(0,4)),Number(m.slice(5)),0)).getUTCDate()).padStart(2,"0");
            if(i===selectedIdx&&!selectedMonthComplete)continue;
            const observed=asValue(a.series?.[i-start]?.[field]);
            if(observed!==null||!months.has(m))months.set(m,observed);
          }
        }
        const daily=observationsToPoints(totals), last=latest(daily), today=totals.get(asOf)?.value, yesterday=totals.get(previous(asOf))?.value;
        const delta=valid(today)&&valid(yesterday)?today-yesterday:null;
        metrics[key]=metric(last?.value??null,months.get(selectedMonth)??null,delta,daily,sorted(months),
          (last?"最終実績取得 "+last.date+"。":"実績未取得。")+"未確定分を含む。月別は期間金額、日次推移と前日比は累計観測額・差額（修正分を含む）で、日次取引の確定額ではありません。");
      }
      for(const key of ["followers","products"]){
        const map=new Map();
        for(const {v,date} of historical)putObservation(map,v[key],v.metricsAt,asOf,date);
        putObservation(map,a?.[key],a?.metricsAt,asOf);
        metrics[key]=stockMetric(map,asOf,"月はその月の最終観測値。正確な前日比は両日の実測がある場合のみ。");
      }
      return {genre,metrics,start:a?.start??null};
    });
    const roomTotal={metrics:{}};
    for(const key of ["sales","reward","followers","products"]){
      const active=(entry,m)=> !entry.start || entry.start<=m;
      const selectedRows=room.filter(x=>active(x,selectedMonth));
      const aggregate=(arr,field)=>{
        const values=arr.map(x=>x.metrics[key][field]).filter(field==="previousDay"?signed:valid);
        return {value:values.length && values.length===arr.length?values.reduce((a,b)=>a+b,0):null,n:values.length,total:arr.length};
      };
      const all=aggregate(selectedRows,"all"), month=aggregate(selectedRows,"month"), delta=aggregate(selectedRows,"previousDay");
      const aggPoints=(field)=>{
        const dates=[...new Set(room.flatMap(x=>x.metrics[key][field].map(p=>p.date)))].sort();
        return dates.map(date=>{
          const relevant=room.filter(x=>active(x,date.slice(0,7)));
          const values=relevant.map(x=>x.metrics[key][field].find(p=>p.date===date)?.value).filter(valid);
          return {...point(date,values.length && values.length===relevant.length?values.reduce((a,b)=>a+b,0):null),coverage:values.length,total:relevant.length};
        });
      };
      const isFlow=key==="sales"||key==="reward";
      roomTotal.metrics[key]={
        ...metric(all.value,month.value,delta.value,aggPoints("history"),aggPoints("monthHistory"),
        "取得状況：全体 "+all.n+"/"+all.total+"、月 "+month.n+"/"+month.total+"、前日比 "+delta.n+"/"+delta.total+"。対象アカウントの値がそろわない場合は合計未取得。"+
        (isFlow?"未確定分を含む。登録開始前は対象外。前日比は累計観測額の差（修正分を含む）。":"各アカウントの最終観測値。")),
        coverage:{all:{known:all.n,total:all.total},month:{known:month.n,total:month.total},previousDay:{known:delta.n,total:delta.total}}
      };
    }
    return {room,roomTotal};
  }
  // Only recognize an explicit count from the recorded profile observation,
  // never follower growth, ratios, impressions, averages, or inferred counts.
  function followerCount(kpi) {
    for(const key of ["followers","followerCount","followersCount","totalFollowers"]){
      if(valid(kpi[key]))return kpi[key];
    }
    const note=typeof kpi.note==="string"?kpi.note:"";
    const matches=[...note.matchAll(/(?:現在|観測|確認時点の|計測時点の)?フォロワー(?:数)?\s*[：:]?\s*([0-9][0-9,]*)\s*(?:人|名)?(?=\s*(?:[、。､，・）)\s]|$))/g)];
    const values=[...new Set(matches.map(m=>Number(m[1].replace(/,/g,""))).filter(valid))];
    return values.length===1?values[0]:null;
  }
  function canonicalPostUrl(value){
    if(typeof value!=="string")return null;
    try{const u=new URL(value);if(u.protocol!=="https:"||u.username||u.password)return null;
      const host=u.hostname.toLowerCase().replace(/^www\./,"");
      if(host==="x.com"||host==="twitter.com"){
        const m=u.pathname.match(/\/status\/(\d+)/);return m?"x:"+m[1]:null;
      }
      if(host==="instagram.com"){
        const m=u.pathname.match(/\/(?:p|reel|tv)\/([a-zA-Z0-9_-]+)/);return m?"ig:"+m[1]:null;
      }
      if(host==="threads.com"||host==="threads.net"){
        const m=u.pathname.match(/\/post\/([a-zA-Z0-9_-]+)/);return m?"th:"+m[1]:null;
      }
    }catch{}
    return null;
  }
  function snsData(rows,asOf) {
    const month=asOf.slice(0,7), yesterday=previous(asOf);
    const sns=[];
    // Only matching own-date, nonfuture reports. Latest version wins by day.
    const reports=normalizedReports(rows,asOf);
    for(const [genre,platforms] of Object.entries(SNS_TYPES))for(const name of platforms){
      // Profile observations are stored under actual measurement day in JST,
      // not the report date. Multiple same-day observations: newest wins.
      const observations=new Map(), profilePosts=new Map(), posts=new Map(), urlSet=new Set(), slotSet=new Set(), verifiedZeros=new Set();
      for(const r of reports){
        const payload=r.payload;
        for(const kpi of list(payload.kpis)){
          if(GENRES[kpi.brand]!==genre||platform(kpi.platform)!==name)continue;
          const day=dayOf(kpi.metricAsOf||kpi.observedAt);
          const count=followerCount(kpi);
          if(day&&day<=asOf&&Date.parse(kpi.metricAsOf||kpi.observedAt)<=Date.now()&&valid(count)){
            const stamp=Date.parse(kpi.metricAsOf||kpi.observedAt), old=observations.get(day);
            if(!old||stamp>=old.stamp)observations.set(day,{value:count,stamp});
          }
          // Explicit zero, only where a date-confirmed new-publication count exists.
          // Do not treat a pending/scheduled slot as zero.
          const explicitZero=typeof kpi.note==="string"&&kpi.note.match(/(?:^|[。\s])(\d{1,2})\/(\d{1,2})新規公開0件(?:[。\s]|$)/);
          if(explicitZero && day && day.slice(5)===String(explicitZero[1]).padStart(2,"0")+"-"+String(explicitZero[2]).padStart(2,"0") && day<=asOf)verifiedZeros.add(day);
          else if(explicitZero&&day&&r.report_date.slice(5)===String(explicitZero[1]).padStart(2,"0")+"-"+String(explicitZero[2]).padStart(2,"0")&&r.report_date<=asOf)verifiedZeros.add(r.report_date);
        }
        for(const v of structured(r,"sns")){
          // Exact owner account and exact platform must agree; never map by
          // display name or share data across the two hanakog22th accounts.
          if(GENRES[v.brand]!==genre||platform(v.platform)!==name||
             typeof v.account!=="string"||v.account.trim().replace(/^@/,"").toLowerCase()!==SNS_ACCOUNTS[genre]?.[name]||
             !SNS_SOURCES.has(v.source))continue;
          putObservation(observations,v.followers,v.observedAt,asOf,r.report_date);
          putObservation(profilePosts,v.totalPosts,v.observedAt,asOf,r.report_date);
        }
        for(const p of list(payload.posts)){
          if(GENRES[p.brand]!==genre||platform(p.platform)!==name||!VALID_PUBLIC.has(p.status)||!dayValid(p.date)||p.date>asOf)continue;
          const url=canonicalPostUrl(p.url);
          const topic=typeof p.topic==="string"?p.topic.trim():"", time=typeof p.time==="string"?p.time.trim():"";
          // A report may repeat a confirmed slot in another day's payload.
          // Retain only a canonical link or a uniquely identifiable recorded slot.
          const slot=topic&&time?[p.date,time,topic].join("|"):null;
          if(!url&&!slot)continue;
          if((url&&urlSet.has(url))||(slot&&slotSet.has(slot)))continue;
          if(url)urlSet.add(url);
          if(slot)slotSet.add(slot);
          posts.set(p.date,(posts.get(p.date)||0)+1);
        }
      }
      for(const day of verifiedZeros)if(!posts.has(day))posts.set(day,0);
      const followerDays=sorted(new Map([...observations].map(([d,v])=>[d,v.value])));
      const followerMonths=new Map();
      for(const p of followerDays)followerMonths.set(p.date.slice(0,7),p.value);
      const last=latest(followerDays), todayFollower=observations.get(asOf)?.value, prevFollower=observations.get(yesterday)?.value;
      const followerDelta=valid(todayFollower)&&valid(prevFollower)?todayFollower-prevFollower:null;
      const postDays=sorted(posts), postMonths=new Map();
      for(const p of postDays)postMonths.set(p.date.slice(0,7),(postMonths.get(p.date.slice(0,7))||0)+p.value);
      const postDelta=posts.has(asOf)&&posts.has(yesterday)?posts.get(asOf)-posts.get(yesterday):null;
      const follow=metric(last?.value??null,followerMonths.get(month)??null,followerDelta,followerDays,sorted(followerMonths),
        (last?"最終観測 "+last.date+"。":"実測プロフィール数未取得。")+"月は最後の観測値。前日比は当日・前日双方に実測がある場合のみ。");
      const post=metric(postDays.length?postDays.reduce((a,p)=>a+p.value,0):null,postMonths.get(month)??null,postDelta,postDays,sorted(postMonths),
        (postDays.length?"記録期間 "+postDays[0].date+"〜"+latest(postDays).date+"。":"公開確認の記録未取得。")+"日報の公開確認済み投稿数（判明分のみ）。プラットフォームの全投稿総数ではありません。未確認・予約は数えません。前日比も記録件数の差。");
      const profilePostMetric=stockMetric(profilePosts,asOf,"登録プロフィールの総投稿数（公開画面/APIで実測）。日報の記録件数とは別指標。月は最終観測、前日比は両日の実測差です。");
      sns.push({genre,platform:name,metrics:{followers:follow,posts:post,profilePosts:profilePostMetric}});
    }
    return sns;
  }
  function build({roomRow=null,reports=[],report=null,dateValue,sourceNotes=[]}={}){
    const now=tokyo.format(new Date()), asOf=dayValid(dateValue)&&dateValue<=now?dateValue:now;
    const rows=list(reports);
    if(report?.date===asOf)rows.push({report_date:report.date,payload:report,updated_at:report.updatedAt||""});
    const room=roomData(roomRow,asOf,normalizedReports(rows,asOf));
    return {asOf,...room,sns:snsData(rows,asOf),sourceNotes:[
      roomRow?"ROOM整理の同期記録（"+(dayOf(roomRow.synced_at)||"時刻未確認")+"）を使用。":"ROOM整理の同期実績 未取得。",
      "ROOMの売上・報酬は未確定分を含む。過去日次の観測記録が無い値は未取得。前日比の売上・報酬は2日間の累計観測額の差で、修正分を含みます。",
      "SNSは日報の実測フォロワー値（取得時刻JST）と公開確認記録を使用。プロフィール総投稿数は本人アカウントの実測。公開確認記録件数とは別指標です。前日比は同指標の両日値があるときだけ表示。",
      ...sourceNotes
    ]};
  }
  async function load({config=window.HANAKO_CLOUD_CONFIG||{},cloud,report,dateValue}={}){
    const c=cloud||new window.HanakoCloudSync(config);
    const owner=c.signedIn?c.user?.id:null;
    if(!owner)return build({dateValue,sourceNotes:["同期ログインが必要です。"]});
    const assertOwner=()=>{if(c.readSession()?.user?.id!==owner)throw new Error("同期アカウントが変更されました。");};
    assertOwner();
    const now=tokyo.format(new Date()), asOf=dayValid(dateValue)&&dateValue<=now?dateValue:now;
    const encoded=encodeURIComponent(owner);
    const get=async url=>{assertOwner();const response=await c.authorizedFetch(url,{cache:"no-store"});const rows=await response.json();assertOwner();if(!Array.isArray(rows))throw new Error("実績の形式が不正です。");return rows;};
    const history=async()=>{
      const rows=[],pageSize=100;
      for(let offset=0;offset<10000;offset+=pageSize){
        const page=await get("/rest/v1/hanako_company_daily_reports?select=report_date,payload,updated_at&user_id=eq."+encoded+"&report_date=lte."+encodeURIComponent(asOf)+"&order=report_date.asc&limit="+pageSize+"&offset="+offset);
        rows.push(...page);if(page.length<pageSize)return {rows,limited:false};
      }
      return {rows,limited:true};
    };
    const [roomRes,snsRes]=await Promise.allSettled([
      get("/rest/v1/hanako_room_dashboard?select=snapshot,synced_at&user_id=eq."+encoded+"&limit=1"),
      history()
    ]);
    // No result from the former user should be rendered if they signed out or switched.
    assertOwner();
    const notes=[];
    if(roomRes.status==="rejected")notes.push("ROOM実績との通信に失敗。");
    if(snsRes.status==="rejected")notes.push("SNS日報履歴の通信に失敗。現在の日報のみ表示。");
    if(snsRes.status==="fulfilled"&&snsRes.value.limited)notes.push("SNS履歴は取得上限までの記録のみ。");
    return build({roomRow:roomRes.status==="fulfilled"?roomRes.value[0]:null,reports:snsRes.status==="fulfilled"?snsRes.value.rows:[],report,dateValue:asOf,sourceNotes:notes});
  }
  window.HanakoCompanyStatusData=Object.freeze({load,build});
})();
