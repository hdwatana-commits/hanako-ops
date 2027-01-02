(function(){
  'use strict';
  const J='http://www.w3.org/2000/svg';
  const genres=[['all','全体'],['fashion','ファッション'],['kitchen','キッチン'],['child','子育て'],['beauty','美容'],['curry','カレーうどん']];
  const platforms=['X','Threads','Instagram'];
  const metricLabels={sales:'売上実績',reward:'報酬額',followers:'フォロワー数',products:'商品数',posts:'投稿数（公開確認済み）',profilePosts:'プロフィール投稿総数'};
  const metricColors={sales:'#86516b',reward:'#a5682b',followers:'#396d75',products:'#637c4a',posts:'#66568e',profilePosts:'#955e82'};
  const stock=new Set(['followers','products','profilePosts']);
  const states=new WeakMap();
  let uid=0;
  const numberFormat=new Intl.NumberFormat('ja-JP',{maximumFractionDigits:0});
  const valid=v=>typeof v==='number'&&Number.isFinite(v);
  const monthString=d=>typeof d==='string'?d.slice(0,7):'';
  const safeArray=a=>Array.isArray(a)?a:[];
  const node=(tag,text,cls)=>{const n=document.createElement(tag); if(text!==undefined&&text!==null)n.textContent=String(text);if(cls)n.className=cls;return n;};
  const svg=(tag,attrs,text)=>{const s=document.createElementNS(J,tag);Object.entries(attrs||{}).forEach(([k,v])=>s.setAttribute(k,String(v)));if(text!==undefined)s.textContent=text;return s;};
  const metricUnit=k=>k==='sales'||k==='reward'?'円':k==='followers'?'人':'件';
  const fmt=(v,k,delta=false)=>valid(v)?`${delta&&v>0?'+':''}${numberFormat.format(v)}${metricUnit(k)}`:'未取得';
  function exactText(el,v,k,delta=false){
    if(!valid(v))return;
    el.classList.add('cs-exact-number');
    el.replaceChildren(document.createTextNode((delta&&v>0?'+':'')+numberFormat.format(v)),node('span',metricUnit(k),'cs-number-unit'));
  }
  function fitExactNumbers(scope){
    for(const value of scope.querySelectorAll('.cs-exact-number')){
      // Keep every digit (and its unit) on one line at the largest fitting size.
      value.style.removeProperty('font-size');
      const width=value.clientWidth;
      if(width<1)continue;
      const range=document.createRange();range.selectNodeContents(value);
      const textWidth=range.getBoundingClientRect().width;
      const base=parseFloat(getComputedStyle(value).fontSize);
      if(textWidth>width&&Number.isFinite(base)){
        value.style.fontSize=Math.max(5.5,Math.floor(base*(width-.5)/textWidth*100)/100)+'px';
      }
    }
  }
  const genreName=k=>genres.find(g=>g[0]===k)?.[1]||k;
  const allowed=(genre,p)=>genre!=='curry'||p==='X' ? genre!=='fashion'||p!=='Threads' : false;
  const metricFor=(r,k)=>r?.metrics?.[k]||{};
  const exactDate=(d,monthly)=>typeof d==='string'&&(monthly?/^\d{4}-\d{2}$/:/^\d{4}-\d{2}-\d{2}$/).test(d);
  function series(m,monthly,asOf){
    const cap=monthly?monthString(asOf):asOf;
    const list=safeArray(m?.[monthly?'monthHistory':'history']);
    const out=new Map();
    list.forEach(x=>{if(x&&exactDate(x.date,monthly)&&(!cap||x.date<=cap))out.set(x.date,{date:x.date,value:valid(x.value)?x.value:null});});
    return [...out.values()].sort((a,b)=>a.date.localeCompare(b.date));
  }
  function aggregate(rows,k,asOf){
    const metrics=rows.map(r=>metricFor(r,k)),total=rows.length;
    if(!total)return{};
    const result={};
    const coverage={};
    ['all','month','previousDay'].forEach(field=>{
      const numbers=metrics.map(m=>m[field]).filter(valid);
      coverage[field]={known:numbers.length,total};
      // A partial delta cannot be labeled as a whole-company delta.
      result[field]=numbers.length===total||field!=='previousDay'&&numbers.length ? numbers.reduce((a,b)=>a+b,0):null;
    });
    ['history','monthHistory'].forEach((field,i)=>{
      const histories=metrics.map(m=>new Map(series(m,!!i,asOf).map(p=>[p.date,p.value])));
      // Historical sums are comparable only when all contributing accounts have a reading on that exact date.
      const dates=[...new Set(histories.flatMap(h=>[...h.keys()]))].sort();
      result[field]=dates.map(date=>{const vs=histories.map(h=>h.get(date));return {date,value:vs.every(valid)?vs.reduce((a,b)=>a+b,0):null};});
    });
    result.coverage=coverage;
    if(Object.values(coverage).some(c=>c.known<c.total))result.note='未取得アカウントを除く確認済み分。履歴は全対象の同日データが揃った場合のみ合計します。';
    if(k==='posts')result.note=(result.note?result.note+' ':'')+'OPSで公開を確認できた投稿の記録数です。各SNSの開設以来の投稿総数ではありません。';
    return result;
  }
  function rowsFor(data,kind,p){
    if(kind==='room')return genres.slice(1,5).map(([genre])=>safeArray(data.room).find(x=>x.genre===genre)||{genre,metrics:{}});
    return genres.slice(1).filter(([genre])=>allowed(genre,p)).map(([genre])=>safeArray(data.sns).find(x=>x.genre===genre&&x.platform===p)||{genre,platform:p,metrics:{}});
  }
  function selectedMetric(data,kind,settings,k){
    const rows=rowsFor(data,kind,settings.platform);
    if(settings.genre==='all'){
      const base=aggregate(rows,k,data.asOf);
      if(kind==='room'&&data.roomTotal?.metrics?.[k]){
        const authoritative=data.roomTotal.metrics[k];
        // Preserve computed coverage for any fields without explicit coverage from source.
        return {...base,...authoritative,coverage:{...base.coverage,...authoritative.coverage}};
      }
      return base;
    }
    return metricFor(rows.find(r=>r.genre===settings.genre),k);
  }
  function coverageText(m,field){
    const c=m?.coverage?.[field];
    if(c&&Number.isInteger(c.known)&&Number.isInteger(c.total)&&c.known<c.total)return `確認済 ${c.known}/${c.total}件`;
    return '';
  }
  function fieldText(m,field,k){return fmt(m?.[field],k,field==='previousDay');}
  function compareValue(el,m,field,k){
    const val=node('strong',fieldText(m,field,k));exactText(val,m?.[field],k,field==='previousDay');
    if(field==='previousDay'&&valid(m?.[field]))val.classList.add(m[field]>0?'cs-positive':m[field]<0?'cs-negative':'cs-neutral');
    if(!valid(m?.[field]))val.classList.add('cs-missing');
    el.append(val);
    const coverage=coverageText(m,field);if(coverage)el.append(node('small',coverage,'cs-coverage'));
  }
  function tab(label,value,selected,callback,ariaLabel){
    const b=node('button',label,'cs-tab');b.type='button';b.setAttribute('aria-pressed',String(value===selected));if(ariaLabel)b.setAttribute('aria-label',ariaLabel);b.addEventListener('click',callback);return b;
  }
  function choices(label,items,selected,onSelect){
    const row=node('div',null,'cs-controls');row.setAttribute('role','group');row.setAttribute('aria-label',label);
    row.append(node('span',label,'cs-control-label'));
    const itemsRow=node('div',null,'cs-tabs');items.forEach(([value,text])=>itemsRow.append(tab(text,value,selected,()=>onSelect(value))));row.append(itemsRow);return row;
  }
  function card(metric,k,selected,change){
    const b=node('button',null,'cs-kpi');b.type='button';b.setAttribute('aria-pressed',String(k===selected));b.style.setProperty('--cs-metric',metricColors[k]);
    b.append(node('span',metricLabels[k],'cs-kpi-label'));
    const rows=node('div',null,'cs-kpi-values');
    [['all',stock.has(k)?'最新確認':'全期間'],['month',stock.has(k)?'当月確認':'当月実績'],['previousDay','前日比']].forEach(([field,label])=>{
      const r=node('div',null,'cs-kpi-value');r.append(node('span',label,'cs-kpi-period'));compareValue(r,metric,field,k);rows.append(r);
    });
    b.append(rows,node('span',k===selected?'● グラフ表示中':'グラフを見る ›','cs-kpi-cue'));
    // Notes are shown on the selected chart, not crammed into the KPI buttons.
    b.addEventListener('click',change);return b;
  }
  const chartTick=(v,span)=>span<10000&&Math.abs(v)<10000000?numberFormat.format(Math.round(v)):Math.abs(v)>=1000000?`${Math.round(v/10000)}万`:Math.abs(v)>=10000?`${Math.round(v/1000)/10}万`:numberFormat.format(Math.round(v));
  // Use an actual calendar interval, never bridge missing daily/monthly observations.
  function contiguous(a,b,monthly){
    if(monthly){const [y,m]=a.split('-').map(Number);const [yy,mm]=b.split('-').map(Number);return (yy-y)*12+mm-m===1;}
    return Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z')===86400000;
  }
  const shortDate=(d,monthly)=>monthly?d.slice(0,4)+'/'+String(Number(d.slice(5))):d.slice(5).replace('-','/');
  const dateSerial=(d,monthly)=>monthly?Number(d.slice(0,4))*12+Number(d.slice(5)):Date.parse(d+'T00:00:00Z')/86400000;
  function chart(m,k,settings,data,change){
    const box=node('div',null,'cs-chart-panel'),monthly=settings.period==='monthly';
    const head=node('div',null,'cs-chart-head');head.append(node('h4',metricLabels[k]+'の推移','cs-chart-title'));
    const toggles=node('div',null,'cs-chart-switch');toggles.setAttribute('role','group');toggles.setAttribute('aria-label','グラフ期間');
    toggles.append(tab('日別','daily',settings.period,()=>change('period','daily')),tab('月別','monthly',settings.period,()=>change('period','monthly')));head.append(toggles);box.append(head);
    const source=series(m,monthly,data.asOf);
    const months=new Set(series(m,true,data.asOf).map(p=>p.date));series(m,false,data.asOf).forEach(p=>months.add(monthString(p.date)));if(monthString(data.asOf))months.add(monthString(data.asOf));
    const monthOptions=[...months].sort().reverse();
    let points=source;
    if(!monthly){
      const active=settings.month==='all'?'all':settings.month||monthString(data.asOf);
      const picker=node('label',null,'cs-month-picker');picker.append(node('span','日別の対象月'));
      const select=node('select');select.setAttribute('aria-label','日別グラフの対象月');
      [['all','全期間'],...monthOptions.map(x=>[x,x.replace('-','年')+'月'])].forEach(([v,l])=>{const o=node('option',l);o.value=v;o.selected=v===active;select.append(o);});
      select.addEventListener('change',()=>change('month',select.value));picker.append(select);box.append(picker);
      points=active==='all'?source:source.filter(p=>monthString(p.date)===active);
    }
    const measured=points.filter(p=>valid(p.value));
    const historicalLabel=monthly?(stock.has(k)?'各月の最終確認値（累計ではありません）':'月間の実績'):(stock.has(k)?'日別の確認値':'日別の記録値');
    const caption=node('p',historicalLabel+' ／ 確認済データ '+measured.length+'件','cs-chart-caption');box.append(caption);
    if(!measured.length){const empty=node('div',null,'cs-empty');empty.append(node('div','資料待ち','cs-empty-title'),node('p','この期間はグラフにできる実績データがありません。未取得は0として扱いません。'));box.append(empty);}
    else{
      const W=440,H=190,left=57,right=18,top=12,bottom=31,w=W-left-right,h=H-top-bottom;
      const drawing=svg('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':metricLabels[k]+' '+historicalLabel+'、確認済み'+measured.length+'件',class:'cs-chart-svg'});
      const extents=measured.map(p=>p.value),low=Math.min(...extents),high=Math.max(...extents);
      const range=high-low,pad=Math.max(2,range*0.1,range?0:Math.abs(high)*0.01);
      const min=stock.has(k)?Math.max(0,low-pad):Math.min(0,low);
      const max=stock.has(k)?Math.max(min+1,high+pad):Math.max(0,high)+(Math.max(0,high)-min||1)*0.08;
      if(stock.has(k)&&min>0)caption.textContent+=' ／ 変化を見やすくするため縦軸を拡大';
      const mapY=v=>top+h-(v-min)/(max-min)*h;
      const start=dateSerial(points[0].date,monthly),end=dateSerial(points[points.length-1].date,monthly);
      const bars=monthly&&!stock.has(k),slot=w/Math.max(1,end-start+1);
      const mapX=d=>bars?left+(dateSerial(d,monthly)-start+0.5)*slot:end===start?left+w/2:left+(dateSerial(d,monthly)-start)/(end-start)*w;
      for(let i=0;i<5;i++){const y=top+i*h/4,v=max-i*(max-min)/4;drawing.append(svg('line',{x1:left,x2:W-right,y1:y,y2:y,class:'cs-gridline'}),svg('text',{x:left-5,y:y+3,'text-anchor':'end',class:'cs-axis-text'},chartTick(v,max-min)));}
      const dateTicks=points.length<=4?points:[points[0],points[Math.floor((points.length-1)/3)],points[Math.floor((points.length-1)*2/3)],points[points.length-1]];
      dateTicks.forEach((p,i)=>drawing.append(svg('text',{x:mapX(p.date),y:H-10,'text-anchor':dateTicks.length===1||bars?'middle':i===0?'start':i===dateTicks.length-1?'end':'middle',class:'cs-axis-text'},shortDate(p.date,monthly))));
      const col=metricColors[k];
      if(bars){
        const barW=Math.min(28,slot*0.73);measured.forEach(p=>{const y=mapY(p.value),z=mapY(0),mark=svg('rect',{x:mapX(p.date)-barW/2,y:Math.min(y,z),width:barW,height:Math.max(1,Math.abs(z-y)),rx:2,fill:col,class:'cs-chart-mark'});mark.append(svg('title',{},`${p.date}: ${fmt(p.value,k)}`));drawing.append(mark);});
      }else{
        points.forEach((p,i)=>{const prev=points[i-1];if(valid(p.value)&&prev&&valid(prev.value)&&contiguous(prev.date,p.date,monthly))drawing.append(svg('line',{x1:mapX(prev.date),y1:mapY(prev.value),x2:mapX(p.date),y2:mapY(p.value),stroke:col,'stroke-width':2.4,'stroke-linecap':'round'}));});
        measured.forEach(p=>{const mark=svg('circle',{cx:mapX(p.date),cy:mapY(p.value),r:measured.length>60?2:3.5,fill:col,stroke:'#fff6df','stroke-width':1.2,class:'cs-chart-mark'});mark.append(svg('title',{},`${p.date}: ${fmt(p.value,k)}`));drawing.append(mark);});
      }
      if(min<=0&&max>=0)drawing.append(svg('line',{x1:left,x2:W-right,y1:mapY(0),y2:mapY(0),class:'cs-zero-line'}));
      box.append(drawing);
      const tableWrap=node('details',null,'cs-chart-details');tableWrap.append(node('summary',monthly?'月ごとの数値を表示':'日付ごとの数値を表示'));
      const table=node('table',null,'cs-table');const header=node('thead');const tr=node('tr');['日付',metricLabels[k]].forEach(t=>{const th=node('th',t);th.scope='col';tr.append(th);});header.append(tr);table.append(header);const body=node('tbody');[...points].reverse().forEach(p=>{const r=node('tr');r.append(node('td',p.date),node('td',fmt(p.value,k)));body.append(r);});table.append(body);tableWrap.append(table);box.append(tableWrap);
    }
    if(m?.note)box.append(node('p',m.note,'cs-data-note'));
    return box;
  }
  function summaryTable(rows,metrics,k,asOf){
    const wrap=node('details',null,'cs-breakdown');wrap.append(node('summary','ジャンルごとの'+metricLabels[k]+' を比較'));
    const table=node('table',null,'cs-table'),head=node('thead'),tr=node('tr');['ジャンル',stock.has(k)?'最新確認':'全期間',stock.has(k)?'当月確認':'当月実績','前日比'].forEach(x=>{const t=node('th',x);t.scope='col';tr.append(t);});head.append(tr);table.append(head);
    const body=node('tbody');rows.forEach(r=>{const row=node('tr'),m=metricFor(r,k);const label=node('th',genreName(r.genre));label.scope='row';row.append(label);['all','month','previousDay'].forEach(field=>{const td=node('td');compareValue(td,m,field,k);row.append(td);});body.append(row);});table.append(body);wrap.append(table);return wrap;
  }
  function panel(data,kind,settings,redraw){
    const room=kind==='room',sec=node('section',null,'cs-section cs-'+kind);
    const heading=node('div',null,'cs-section-head');heading.append(node('p',room?'RAKUTEN ROOM':'SOCIAL MEDIA','cs-ribbon'),node('h3',room?'楽天ROOMの実績':'SNSの実績'));sec.append(heading);
    sec.append(choices('ジャンル',room?genres.slice(0,5):genres,settings.genre,v=>{settings.genre=v;if(!room&&v!=='all'&&!allowed(v,settings.platform))settings.platform='X';redraw();}));
    if(!room){const ps=platforms.filter(p=>settings.genre==='all'||allowed(settings.genre,p));sec.append(choices('SNS',ps.map(p=>[p,p]),settings.platform,v=>{settings.platform=v;redraw();}));}
    const metrics=room?['sales','reward','followers','products']:['followers','posts','profilePosts'];
    const scope=rowsFor(data,kind,settings.platform);
    sec.append(node('p',settings.genre==='all'?(room?'ROOM 4ジャンル':'対象 '+scope.length+'ジャンルの'+settings.platform+'実績。フォロワーはアカウントごとの合計（重複ユーザーを含みます）。'):genreName(settings.genre)+(room?'のROOM実績':'の'+settings.platform+'実績'),'cs-scope'));
    const grid=node('div',null,'cs-kpi-grid');
    metrics.forEach(k=>grid.append(card(selectedMetric(data,kind,settings,k),k,settings.metric,()=>{settings.metric=k;redraw();})));sec.append(grid);
    const m=selectedMetric(data,kind,settings,settings.metric);
    sec.append(chart(m,settings.metric,settings,data,(field,value)=>{settings[field]=value;redraw();}));
    sec.append(summaryTable(scope,metrics,settings.metric,data.asOf));
    return sec;
  }
  function overviewButton(label,m,k,click,compact=false){
    const b=node('button',null,'cs-quick'+(compact?' cs-quick-cell':''));
    b.type='button';b.style.setProperty('--cs-metric',metricColors[k]);
    b.setAttribute('aria-label',label+'、'+fmt(m.all,k)+'。詳細を開く');b.setAttribute('aria-haspopup','dialog');
    if(!compact)b.append(node('span',label,'cs-quick-label'));
    const value=node('strong',fmt(m.all,k),'cs-quick-number');exactText(value,m.all,k);if(!valid(m.all))value.classList.add('cs-missing');b.append(value);
    const coverage=coverageText(m,'all');
    if(coverage)b.append(node('small',coverage,'cs-quick-coverage'));
    else if(!compact)b.append(node('small',stock.has(k)?'最新確認':'全期間','cs-quick-period'));
    b.addEventListener('click',()=>click(b));return b;
  }
  function miniChart(m,k,title,monthly,asOf,click){
    const b=node('button',null,'cs-mini-chart');b.type='button';b.setAttribute('aria-haspopup','dialog');
    b.append(node('span',title,'cs-mini-title'));
    const points=series(m,monthly,asOf).slice(-8),measured=points.filter(p=>valid(p.value));
    const scope=measured.length?'確認 '+measured.length+'点':'未取得';
    b.setAttribute('aria-label',title+'、'+scope+'。グラフ詳細を開く');
    if(!measured.length){b.append(node('div','未取得','cs-mini-empty'));}
    else{
      const W=132,H=34,pad=3,maxValue=Math.max(...measured.map(p=>p.value));
      const low=stock.has(k)?Math.min(...measured.map(p=>p.value)):0,high=maxValue;
      const range=high-low||1,start=dateSerial(points[0].date,monthly),end=dateSerial(points.at(-1).date,monthly),dur=Math.max(1,end-start+1),slot=(W-2*pad)/dur;
      const graph=svg('svg',{viewBox:`0 0 ${W} ${H}`,class:'cs-mini-svg','aria-hidden':'true'});
      const mapY=v=>H-pad-(v-low)/(range||1)*(H-2*pad);
      const mapX=d=>!stock.has(k)?pad+(dateSerial(d,monthly)-start+0.5)*slot:end===start?W/2:pad+(dateSerial(d,monthly)-start)/(end-start)*(W-2*pad);
      graph.append(svg('line',{x1:pad,y1:H-pad,x2:W-pad,y2:H-pad,stroke:'#c8adab','stroke-width':1}));
      const color=metricColors[k];
      if(!stock.has(k)){
        const bw=Math.min(14,slot*0.7);measured.forEach(p=>{const y=mapY(p.value);graph.append(svg('rect',{x:mapX(p.date)-bw/2,y,width:bw,height:Math.max(1,H-pad-y),fill:color}));});
      }else{
        points.forEach((p,i)=>{const prev=points[i-1];if(prev&&valid(prev.value)&&valid(p.value)&&contiguous(prev.date,p.date,monthly))graph.append(svg('line',{x1:mapX(prev.date),x2:mapX(p.date),y1:mapY(prev.value),y2:mapY(p.value),stroke:color,'stroke-width':2}));});
        measured.forEach(p=>graph.append(svg('rect',{x:mapX(p.date)-1.8,y:mapY(p.value)-1.8,width:3.6,height:3.6,fill:color})));}
      b.append(graph);
    }
    b.append(node('small',scope,'cs-mini-scope'));b.addEventListener('click',()=>click(b));return b;
  }
  function summaryHeading(label,sub,click){
    const header=node('div',null,'cs-home-heading');header.append(node('h3',label),node('p',sub));
    const b=node('button','詳細 ›','cs-home-more');b.type='button';b.setAttribute('aria-label',label+'の詳細を開く');b.setAttribute('aria-haspopup','dialog');b.onclick=()=>click(b);header.append(b);return header;
  }
  function home(data,open){
    const layout=node('div',null,'cs-home');
    const room=node('section',null,'cs-home-panel cs-home-room');room.append(summaryHeading('楽天ROOM','4ジャンル',b=>open('room','sales',null,b)));
    const quick=node('div',null,'cs-quick-grid');
    for(const k of ['sales','reward','followers','products']){
      const m=selectedMetric(data,'room',{genre:'all'},k);quick.append(overviewButton(metricLabels[k],m,k,b=>open('room',k,null,b)));
    }
    room.append(quick);
    const sales=selectedMetric(data,'room',{genre:'all'},'sales');room.append(miniChart(sales,'sales','売上の月別推移',true,data.asOf,b=>open('room','sales',null,b)));
    layout.append(room);
    const social=node('section',null,'cs-home-panel cs-home-social');social.append(summaryHeading('SNS','各SNSの確認済み実績',b=>open('sns','followers','X',b)));
    const table=node('div',null,'cs-overview-table');
    table.append(node('span','対象SNS','cs-overview-h'),node('span','フォロワー','cs-overview-h'),node('span','公開済投稿','cs-overview-h'));
    platforms.forEach(platform=>{
      const rows=rowsFor(data,'sns',platform);const name=node('div',null,'cs-platform-label');name.append(node('strong',platform),node('small',rows.length+'ジャンル'));table.append(name);
      ['followers','posts'].forEach(k=>table.append(overviewButton(platform+' '+metricLabels[k],selectedMetric(data,'sns',{genre:'all',platform},k),k,b=>open('sns',k,platform,b),true)));
    });social.append(table);
    const trends=node('div',null,'cs-mini-trends');const aggregateTitle='フォロワー推移';
    for(const platform of platforms){
      let m=selectedMetric(data,'sns',{genre:'all',platform},'followers'),title=platform;
      let g='all';
      if(!series(m,true,data.asOf).some(p=>valid(p.value))){
        const candidates=rowsFor(data,'sns',platform).map(r=>({r,m:metricFor(r,'followers')})).filter(({m})=>series(m,true,data.asOf).some(p=>valid(p.value)));
        candidates.sort((a,b)=>series(b.m,true,data.asOf).filter(p=>valid(p.value)).length-series(a.m,true,data.asOf).filter(p=>valid(p.value)).length);
        if(candidates.length){m=candidates[0].m;g=candidates[0].r.genre;title=platform+'・'+genreName(g);}
      }
      trends.append(miniChart(m,'followers',title,true,data.asOf,b=>open('sns','followers',platform,b,g)));
    }
    social.append(node('p',aggregateTitle+'（月別）','cs-mini-caption'),trends);layout.append(social);return layout;
  }
  function render(root,data){
    if(!(root instanceof HTMLElement))return;
    const d=data||{};
    let state=states.get(root);
    if(!state){state={room:{genre:'all',metric:'sales',period:'monthly',month:''},sns:{genre:'all',platform:'X',metric:'followers',period:'monthly',month:''},id:++uid,openKind:null};states.set(root,state);}
    const existing=root.querySelector('.cs-detail-dialog');
    const existingOpen=existing?.open,existingKind=state.openKind;
    if(existingOpen){existing.close();document.documentElement.classList.remove("cs-detail-modal-open");}
    const wrapper=node('div',null,'cs-dashboard');
    const intro=node('div',null,'cs-intro cs-home-intro');intro.append(node('p','経営ダッシュボード','cs-kicker'),node('p',d.asOf?'集計基準日 '+d.asOf:'集計基準日 未取得','cs-asof'));
    intro.append(node('p','タップで全期間・月別・前日比を詳細表示','cs-explain'));wrapper.append(intro);
    const dialog=node('dialog',null,'cs-detail-dialog');dialog.setAttribute('aria-labelledby','cs-dialog-title-'+state.id);
    const chrome=node('div',null,'cs-dialog-chrome');const title=node('h2','実績の詳細');title.id='cs-dialog-title-'+state.id;
    const close=node('button','×','cs-dialog-close');close.type='button';close.setAttribute('aria-label','実績の詳細を閉じる');chrome.append(title,close);dialog.append(chrome);
    const body=node('div',null,'cs-dialog-body');dialog.append(body);
    let opener=null,resizeActive=false;
    body.addEventListener("toggle",()=>requestAnimationFrame(()=>fitExactNumbers(body)),true);
    const sizeDialog=()=>{
      const actual=window.visualViewport?.height||window.innerHeight||document.documentElement.clientHeight;
      const h=Math.max(120,Math.floor(Math.min(720,actual-32)));
      dialog.style.setProperty("--cs-dialog-height",h+"px");
      if(dialog.open)fitExactNumbers(dialog);
    };
    const releaseDialog=()=>{
      if(resizeActive){window.removeEventListener("resize",sizeDialog);window.visualViewport?.removeEventListener("resize",sizeDialog);resizeActive=false;}
      if(!document.querySelector(".cs-detail-dialog[open]"))document.documentElement.classList.remove("cs-detail-modal-open");
    };
    const showDialog=()=>{
      sizeDialog();if(!dialog.open)dialog.showModal();
      document.documentElement.classList.add("cs-detail-modal-open");
      if(!resizeActive){window.addEventListener("resize",sizeDialog,{passive:true});window.visualViewport?.addEventListener("resize",sizeDialog,{passive:true});resizeActive=true;}
      requestAnimationFrame(sizeDialog);
    };
    // Release observers/scroll lock even if authenticated data is cleared
    // while the modal is displayed (logout, refresh or date navigation).
    const detachObserver=new MutationObserver(()=>{if(!dialog.isConnected){releaseDialog();detachObserver.disconnect();}});
    detachObserver.observe(root,{childList:true,subtree:true});
    function redrawDetail(){
      const focused=document.activeElement,previous=focused&&body.contains(focused)?{text:focused.textContent,aria:focused.getAttribute('aria-label'),tag:focused.tagName}:null;
      const scroll=body.scrollTop;
      body.replaceChildren(panel(d,state.openKind,state[state.openKind],redrawDetail));
      body.scrollTop=scroll;requestAnimationFrame(()=>fitExactNumbers(body));
      if(previous){const candidates=[...body.querySelectorAll(previous.tag.toLowerCase())];const found=candidates.find(n=>previous.aria&&n.getAttribute('aria-label')===previous.aria)||candidates.find(n=>n.textContent===previous.text);if(found)found.focus({preventScroll:true});}
    }
    function open(kind,metric,platform,b,genre='all'){
      opener=b||null;state.openKind=kind;const settings=state[kind];settings.metric=metric;settings.genre=genre;settings.period='monthly';settings.month='';if(platform)settings.platform=platform;
      title.textContent=kind==='room'?'楽天ROOM 詳細':'SNS 詳細';redrawDetail();body.scrollTop=0;
      showDialog();close.focus({preventScroll:true});
    }
    close.onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
    dialog.addEventListener('close',()=>{releaseDialog();if(dialog.isConnected){state.openKind=null;opener?.focus({preventScroll:true});}});
    wrapper.append(home(d,open));
    const notes=safeArray(d.sourceNotes);if(notes.length){const det=node('details',null,'cs-sources');det.append(node('summary','集計方法'));const list=node('ul');notes.forEach(n=>list.append(node('li',String(n))));det.append(list);intro.append(det);}
    wrapper.append(dialog);const reopen=existingOpen?existingKind:null;root.replaceChildren(wrapper);
    requestAnimationFrame(()=>fitExactNumbers(wrapper));
    let lastWidth=wrapper.clientWidth;
    const overviewResize=()=>{if(wrapper.isConnected){lastWidth=wrapper.clientWidth;fitExactNumbers(wrapper);}};
    window.addEventListener('resize',overviewResize,{passive:true});
    const numberObserver=typeof ResizeObserver==='function'?new ResizeObserver(()=>{if(wrapper.isConnected&&wrapper.clientWidth!==lastWidth)overviewResize();}):null;
    numberObserver?.observe(wrapper);
    const overviewObserver=new MutationObserver(()=>{if(!wrapper.isConnected){window.removeEventListener('resize',overviewResize);numberObserver?.disconnect();overviewObserver.disconnect();}});
    overviewObserver.observe(root,{childList:true});
    if(reopen){state.openKind=reopen;title.textContent=reopen==='room'?'楽天ROOM 詳細':'SNS 詳細';redrawDetail();showDialog();}
  }
  window.HanakoCompanyStatus={render};
})();
