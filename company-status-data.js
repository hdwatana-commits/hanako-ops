(() => {
  "use strict";
  const ROOM_IDS = Object.freeze({fashion:"hanakog", kitchen:"room_b8533a38ad", child:"room_c14547e243", beauty:"hanakog4"});
  const GENRES = Object.freeze({"ファッション":"fashion","キッチン":"kitchen","子育て":"child","るり":"child","美容":"beauty","カレーうどん":"curry","fashion":"fashion","kitchen":"kitchen","child":"child","beauty":"beauty","curry":"curry"});
  const SNS_TYPES = Object.freeze({fashion:["X","Instagram"], kitchen:["X","Threads","Instagram"], child:["X","Threads","Instagram"], beauty:["X","Threads","Instagram"], curry:["X"]});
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
  function platform(v) {
    if(typeof v!=="string")return null;
    const x=v.trim().toLowerCase();
    return x==="x"||x==="twitter"?"X":x==="threads"||x==="スレッズ"?"Threads":x==="instagram"||x==="インスタ"?"Instagram":null;
  }
  function roomData(roomRow,asOf) {
    const snapshot=roomRow?.snapshot, selectedMonth=asOf.slice(0,7), selectedIdx=monthIndex(selectedMonth), snapIdx=monthIndex(snapshot?.month);
    const room=Object.entries(ROOM_IDS).map(([genre,owner])=>{
      const a=list(snapshot?.accounts).find(v=>v.owner===owner);
      const metrics={}, start=monthIndex(a?.start), stockDay=dayOf(a?.metricsAt), salesDay=dayOf(a?.salesAt);
      for(const [key,curr,lifetime,field] of [["sales","monthly","lifetime",0],["reward","monthlyReward","totalReward",1]]){
        const months=new Map();
        if(a&&start!==null&&snapIdx!==null&&selectedIdx!==null){
          for(let i=start;i<=Math.min(snapIdx,selectedIdx);i++){
            // The current snapshot is the authoritative month-to-date value.
            // Past snapshots cannot establish a value on an earlier day of that month.
            const m=monthName(i);
            if(i===snapIdx){
              if(salesDay&&salesDay<=asOf)months.set(m,asValue(a[curr]));
            }else {
              if(i===selectedIdx && asOf.slice(8)!==String(new Date(Date.UTC(Number(m.slice(0,4)),Number(m.slice(5)),0)).getUTCDate()).padStart(2,"0"))continue;
              months.set(m,asValue(a.series?.[i-start]?.[field]));
            }
          }
        }
        // Historic month totals do not imply a lifetime-to-that-date value. Only use
        // the direct cumulative measurement if it was observed by the selected day.
        const all=salesDay&&salesDay<=asOf?asValue(a?.[lifetime]):null;
        const month=months.get(selectedMonth)??null;
        metrics[key]=metric(all,month,null,[],sorted(months),
          (salesDay?"実績取得 "+salesDay+"。":"実績未取得。")+"未確定分を含む。過去日の日次実績・前日比は未取得。");
      }
      for(const key of ["followers","products"]){
        const all=stockDay&&stockDay<=asOf?asValue(a?.[key]):null;
        const month=stockDay&&stockDay.slice(0,7)===selectedMonth?all:null;
        const history=all!==null?[point(stockDay,all)]:[];
        const monthHistory=all!==null?[point(stockDay.slice(0,7),all)]:[];
        metrics[key]=metric(all,month,null,history,monthHistory,(stockDay?"最終取得 "+stockDay+"。":"未取得。")+"ROOM整理は最新値のみ保存しており、過去月末・前日値は未取得。");
      }
      return {genre,metrics,start:a?.start??null};
    });
    const roomTotal={metrics:{}};
    for(const key of ["sales","reward","followers","products"]){
      const active=(entry,m)=> !entry.start || entry.start<=m;
      const selectedRows=room.filter(x=>active(x,selectedMonth));
      const aggregate=(arr,field)=>{const values=arr.map(x=>x.metrics[key][field]).filter(valid);return {value:values.length && values.length===arr.length?values.reduce((a,b)=>a+b,0):null,n:values.length,total:arr.length};};
      const all=aggregate(selectedRows,"all"), month=aggregate(selectedRows,"month");
      const aggPoints=(field)=>{
        const dates=[...new Set(room.flatMap(x=>x.metrics[key][field].map(p=>p.date)))].sort();
        return dates.map(date=>{
          const relevant=room.filter(x=>active(x,date.slice(0,7)));
          const values=relevant.map(x=>x.metrics[key][field].find(p=>p.date===date)?.value).filter(valid);
          return {...point(date,values.length && values.length===relevant.length?values.reduce((a,b)=>a+b,0):null),coverage:values.length,total:relevant.length};
        });
      };
      const isFlow=key==="sales"||key==="reward";
      roomTotal.metrics[key]=metric(all.value,month.value,null,aggPoints("history"),aggPoints("monthHistory"),
        "取得状況：全体 "+all.n+"/"+all.total+"、月 "+month.n+"/"+month.total+"。対象アカウントの値がそろわない場合は合計未取得。"+
        (isFlow?"未確定分を含む。月別の登録開始前は対象外。":"各アカウントの最終観測値。")+
        "前日の日次実績は未取得。");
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
    const byDay=new Map();
    for(const r of rows) if(dayValid(r?.report_date)&&r.report_date<=asOf&&r.payload?.date===r.report_date){
      const old=byDay.get(r.report_date);
      if(!old || (Date.parse(r.updated_at)||0)>=(Date.parse(old.updated_at)||0))byDay.set(r.report_date,r);
    }
    const reports=[...byDay.values()].sort((a,b)=>a.report_date.localeCompare(b.report_date));
    for(const [genre,platforms] of Object.entries(SNS_TYPES))for(const name of platforms){
      // Profile observations are stored under actual measurement day in JST,
      // not the report date. Multiple same-day observations: newest wins.
      const observations=new Map(), posts=new Map(), urlSet=new Set(), slotSet=new Set(), verifiedZeros=new Set();
      for(const r of reports){
        const payload=r.payload;
        for(const kpi of list(payload.kpis)){
          if(GENRES[kpi.brand]!==genre||platform(kpi.platform)!==name)continue;
          const day=dayOf(kpi.metricAsOf||kpi.observedAt);
          const count=followerCount(kpi);
          if(day&&day<=asOf&&valid(count)){
            const stamp=Date.parse(kpi.metricAsOf||kpi.observedAt), old=observations.get(day);
            if(!old||stamp>=old.stamp)observations.set(day,{value:count,stamp});
          }
          // Explicit zero, only where a date-confirmed new-publication count exists.
          // Do not treat a pending/scheduled slot as zero.
          const explicitZero=typeof kpi.note==="string"&&kpi.note.match(/(?:^|[。\s])(\d{1,2})\/(\d{1,2})新規公開0件(?:[。\s]|$)/);
          if(explicitZero && day && day.slice(5)===String(explicitZero[1]).padStart(2,"0")+"-"+String(explicitZero[2]).padStart(2,"0") && day<=asOf)verifiedZeros.add(day);
          else if(explicitZero&&day&&r.report_date.slice(5)===String(explicitZero[1]).padStart(2,"0")+"-"+String(explicitZero[2]).padStart(2,"0")&&r.report_date<=asOf)verifiedZeros.add(r.report_date);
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
      sns.push({genre,platform:name,metrics:{followers:follow,posts:post}});
    }
    return sns;
  }
  function build({roomRow=null,reports=[],report=null,dateValue,sourceNotes=[]}={}){
    const now=tokyo.format(new Date()), asOf=dayValid(dateValue)&&dateValue<=now?dateValue:now;
    const rows=list(reports);
    if(report?.date===asOf)rows.push({report_date:report.date,payload:report,updated_at:report.updatedAt||""});
    const room=roomData(roomRow,asOf);
    return {asOf,...room,sns:snsData(rows,asOf),sourceNotes:[
      roomRow?"ROOM整理の同期記録（"+(dayOf(roomRow.synced_at)||"時刻未確認")+"）を使用。":"ROOM整理の同期実績 未取得。",
      "ROOMの売上・報酬は未確定分を含む。日次の過去実績、商品・フォロワーの過去スナップショットが存在しないため、該当値は未取得。",
      "SNSは日報の実測フォロワー値（取得時刻JST）と公開確認記録を使用。投稿数は確認済み記録の判明分のみ。前日比は同指標の両日値があるときだけ表示。",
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
