(function(){
  'use strict';
  const J='http://www.w3.org/2000/svg';
  const genres=[['all','全体'],['fashion','ファッション'],['kitchen','キッチン'],['child','子育て'],['beauty','美容'],['curry','カレーうどん']];
  const platforms=['X','Threads','Instagram'];
  const metricLabels={sales:'売上実績',reward:'報酬額',followers:'フォロワー数',products:'商品数',posts:'投稿数（公開確認済み）'};
  const metricColors={sales:'#86516b',reward:'#a5682b',followers:'#396d75',products:'#637c4a',posts:'#66568e'};
  const stock=new Set(['followers','products']);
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
    const val=node('strong',fieldText(m,field,k));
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
    const metrics=room?['sales','reward','followers','products']:['followers','posts'];
    const scope=rowsFor(data,kind,settings.platform);
    sec.append(node('p',settings.genre==='all'?(room?'ROOM 4ジャンル':'対象 '+scope.length+'ジャンルの'+settings.platform+'実績。フォロワーはアカウントごとの合計（重複ユーザーを含みます）。'):genreName(settings.genre)+(room?'のROOM実績':'の'+settings.platform+'実績'),'cs-scope'));
    const grid=node('div',null,'cs-kpi-grid');
    metrics.forEach(k=>grid.append(card(selectedMetric(data,kind,settings,k),k,settings.metric,()=>{settings.metric=k;redraw();})));sec.append(grid);
    const m=selectedMetric(data,kind,settings,settings.metric);
    sec.append(chart(m,settings.metric,settings,data,(field,value)=>{settings[field]=value;redraw();}));
    sec.append(summaryTable(scope,metrics,settings.metric,data.asOf));
    return sec;
  }
  function render(root,data){
    if(!(root instanceof HTMLElement))return;
    const d=data||{};
    let state=states.get(root);
    if(!state){state={room:{genre:'all',metric:'sales',period:'monthly',month:''},sns:{genre:'all',platform:'X',metric:'followers',period:'monthly',month:''},id:++uid};states.set(root,state);}
    const redraw=()=>{
      const focused=document.activeElement;
      const previous=focused&&root.contains(focused)?{text:focused.textContent,aria:focused.getAttribute('aria-label'),tag:focused.tagName}:null;
      const wrapper=node('div',null,'cs-dashboard');
      const intro=node('div',null,'cs-intro');intro.append(node('p','DATA OVERVIEW / HANAKO COMPANY','cs-kicker'),node('p',d.asOf?'集計基準日 '+d.asOf:'集計基準日 未取得','cs-asof'));
      intro.append(node('p','指標をタップしてグラフを切り替え。金額・公開確認済み投稿数は期間実績、フォロワー・商品数は確認時点の件数。前日比は対応する指標の前日との差です。','cs-explain'));wrapper.append(intro);
      wrapper.append(panel(d,'room',state.room,redraw),panel(d,'sns',state.sns,redraw));
      const notes=safeArray(d.sourceNotes);if(notes.length){const det=node('details',null,'cs-sources');det.append(node('summary','集計方法・データの取得状況'));const list=node('ul');notes.forEach(n=>list.append(node('li',String(n))));det.append(list);wrapper.append(det);}
      root.replaceChildren(wrapper);
      if(previous){const candidates=[...root.querySelectorAll(previous.tag.toLowerCase())];const found=candidates.find(n=>previous.aria&&n.getAttribute('aria-label')===previous.aria)||candidates.find(n=>n.textContent===previous.text);if(found)found.focus({preventScroll:true});}
    };
    redraw();
  }
  window.HanakoCompanyStatus={render};
})();
