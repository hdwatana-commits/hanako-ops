import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const root=new URL("../",import.meta.url);
const read=file=>readFileSync(new URL(file,root),"utf8");
const markup=read("company-dashboard.html");
const index=read("index.html");
const script=read("company-dashboard.js");
class Element {
  constructor(tag, value="") {this.tagName=tag;this.children=[];this.textContent=value;this.hidden=false;this.value="";this.className="";}
  setAttribute(name,value){this[name]=value;}
  append(...children){this.children.push(...children);}
  replaceChildren(...children){this.children=[...children];this.textContent="";}
  get options(){return this.children;}
}
class Option extends Element {constructor(label,value){super("option",label);this.value=value;}}
function allText(node){return [node.textContent,...node.children.map(allText)].join(" ");}
function allNodes(node){return [node,...node.children.flatMap(allNodes)];}
const flush=()=>new Promise(r=>setImmediate(r));
function report(date) {return {report_date:date,updated_at:new Date().toISOString(),payload:{
  date,summaryToday:["当日 test"],summaryTomorrow:["翌日 test"],
  posts:[{date,time:"08:00",brand:"A",platform:"X",status:"published",topic:"<script>literal</script>",url:"javascript:alert(1)"},
    {date,time:"09:00",brand:"B",platform:"Instagram",status:"scheduled",topic:"投稿枠 B",url:"https://www.instagram.com/p/test/"},
    {date,time:"10:00",brand:"B",platform:"Instagram",status:"unknown",topic:"予約未確認"}],
  tasks:[{title:"タスク test",owner:"担当 test",status:"running",note:"記録のみ"}],
  roles:[{name:"担当 test",team:"部署 test",role:"分析",status:"completed",note:"完了"}],
  kpis:[{brand:"A",platform:"X",views:0,likes:null,comments:5,saves:"非提供",linkClicks:"未確認"}]
}};}
async function boot({signedIn=false, responder, reducedMotion=false}={}) {
  const nodes=new Map([...markup.matchAll(/id="([^"]+)"/g)].map(x=>[x[1],new Element("div")]));
  const events={}, requests=[], timers=[];
  const session={user:{id:"fixture-owner"}};
  let auth=signedIn;
  class Sync {
    get configured(){return true;}
    get signedIn(){return auth;}
    get user(){return auth?session.user:null;}
    readSession(){return auth?session:null;}
    async authorizedFetch(path,opts) {
      requests.push({path,opts});
      const u=new URL(path,"https://example.invalid"),date=u.searchParams.get("report_date").slice(3);
      assert.equal(u.searchParams.get("user_id"),"eq.fixture-owner");
      assert.equal(opts.cache,"no-store");
      return {json:async()=>responder?responder(date):[report(date)]};
    }
  }
  const classes=new Set();
  const body={classList:{toggle:(key,on)=>on?classes.add(key):classes.delete(key)}};
  const document={getElementById:id=>nodes.get(id),createElement:tag=>new Element(tag),addEventListener:()=>{},hidden:false,body};
  const window={HanakoCloudSync:Sync,HANAKO_CLOUD_CONFIG:{},addEventListener:(name,fn)=>{events[name]=fn;},setInterval:fn=>timers.push(fn),matchMedia:()=>({matches:reducedMotion,addEventListener:()=>{}})};
  runInNewContext(script,{window,document,Option,URL,Intl,Date,Number,Map,Object,Array,console});
  await flush();
  return {nodes,requests,events,timers,classes,setAuth:value=>{auth=value;}};
}
test("homepage and private page use the shared cloud implementation",()=>{
  assert.match(index,/id="brief"[\s\S]*?href="\.\/company-dashboard\.html"/);
  assert.match(markup,/src="cloud-sync\.js\?v=307"/);
  assert.match(markup,/href="\.\/index\.html\?room-sync=1"/);
  const sql=read("supabase-company-dashboard.sql");
  assert.match(sql,/enable row level security/);
  assert.match(sql,/revoke all on table public\.hanako_company_daily_reports from public, anon, authenticated/);
  assert.match(sql,/grant select on table public\.hanako_company_daily_reports to authenticated/);
  assert.match(sql,/using \(\(select auth\.uid\(\)\) = user_id\)/);
});
test("signed-out: no report request, login guidance",async()=>{
  const {nodes,requests}=await boot();
  assert.equal(requests.length,0);
  assert.equal(nodes.get("report").hidden,true);
  assert.equal(nodes.get("login").hidden,false);
  assert.match(allText(nodes.get("notice")),/同期ログイン/);
});
test("signed in: report, tasks, roles, metrics, safe text and links",async()=>{
  const {nodes,requests}=await boot({signedIn:true});
  assert.equal(requests.length,1);
  assert.equal(nodes.get("report").hidden,false);
  assert.match(allText(nodes.get("summary-today")),/当日 test/);
  assert.match(allText(nodes.get("tasks")),/タスク test/);
  assert.match(allText(nodes.get("roles")),/部署 test/);
  assert.match(allText(nodes.get("roles")),/担当 test/);
  assert.match(allText(nodes.get("kpis")),/0.*未取得.*5.*非提供.*未確認/);
  assert.match(allText(nodes.get("posts")),/<script>literal<\/script>/);
  assert.equal(allNodes(nodes.get("posts")).filter(node=>node.tagName==="a").length,1);
  assert.equal(allNodes(nodes.get("posts")).filter(node=>node.tagName==="script").length,0);
  const filter=nodes.get("brand");
  filter.value="B"; filter.onchange();
  assert.doesNotMatch(allText(nodes.get("posts")),/literal/);
  assert.match(allText(nodes.get("posts")),/投稿枠 B/);
  nodes.get("filter-status").value="予約確認済"; nodes.get("filter-status").onchange();
  assert.doesNotMatch(allText(nodes.get("posts")),/予約未確認/);
});
test("date navigation rejects absent day, clears old private rows, no fabricated state",async()=>{
  let first;
  const {nodes}=await boot({signedIn:true,responder:date=>{first??=date;return date===first?[report(date)]:[];}});
  nodes.get("next").onclick(); await flush();
  assert.equal(nodes.get("report").hidden,true);
  assert.match(allText(nodes.get("notice")),/まだ登録されていません/);
  assert.equal(nodes.get("posts").children.length,0);
  nodes.get("previous").onclick(); await flush();
  assert.equal(nodes.get("report").hidden,false);
  assert.match(allText(nodes.get("posts")),/投稿枠 B/);
});
test("session removed: private rows cleared",async()=>{
  const {nodes,events,setAuth}=await boot({signedIn:true});
  setAuth(false); events.storage({key:"hanako-cloud-session"});await flush();
  assert.equal(nodes.get("report").hidden,true);
  assert.equal(nodes.get("posts").children.length,0);
  assert.equal(nodes.get("login").hidden,false);
});
test("malformed or mismatched dates hide payload rather than rendering",async()=>{
  const {nodes}=await boot({signedIn:true,responder:date=>[{...report(date),payload:{...report(date).payload,date:"1900-01-01"}}]});
  assert.equal(nodes.get("report").hidden,true);
  assert.match(allText(nodes.get("notice")),/一致しません/);
});


test("daily report is available from the persistent bottom/desktop menu without hiding existing tabs",()=>{
  const nav=index.match(/<nav class="nav-tabs"[^>]*>([\s\S]*?)<\/nav>/)[1];
  assert.match(nav,/id="companyDashboardLink" href="\.\/company-dashboard\.html"[\s\S]*?<span>日報<\/span>/);
  assert.equal((nav.match(/class="nav-tab(?:[ "])/g)||[]).length,11);
  assert.match(read("threads-replies.js"),/nav\.className='nav-tab'/);
  assert.match(read("threads-replies.js"),/nav\.dataset\.view='threads-replies'/);
  const styles=read("styles.css");
  assert.match(styles,/nav-tabs:has\(#companyDashboardLink\)[\s\S]*?grid-template-columns: repeat\(12, minmax\(0, 1fr\)\)/);
  assert.match(styles,/@media \(max-width: 600px\) \{[\s\S]*?nav-tabs:has\(#companyDashboardLink\)[\s\S]*?grid-template-columns: repeat\(6, minmax\(0, 1fr\)\)/);
  assert.match(styles,/height: calc\(116px \+ env\(safe-area-inset-bottom\)\)/);
  assert.match(styles,/padding-bottom: calc\(136px \+ env\(safe-area-inset-bottom\)\)/);
  const version=JSON.parse(read("version.json")).version;
  assert.ok(index.includes("styles.css?v="+version));
  assert.equal((read("sw.js").match(new RegExp("styles\\.css\\?v="+version,"g"))||[]).length,2);
});

function makeLiveReport(date){
  const row=report(date),now=new Date().toISOString(),old=new Date(Date.now()-16*60*1000).toISOString(),future=new Date(Date.now()+12*60*1000).toISOString();
  const fixture=[
    {name:"統括テスト",team:"統括",role:"統括責任者",status:"running",liveStatus:"running",liveUpdatedAt:now,liveTask:"テストの作業"},
    {name:"作業記録が古い",team:"本部",role:"分析",status:"running",liveStatus:"running",liveUpdatedAt:old,liveTask:"古い業務"},
    {name:"待機テスト",team:"本部",role:"企画",status:"pending",liveStatus:"pending",liveUpdatedAt:now},
    {name:"完了テスト",team:"本部",role:"販促",status:"completed",liveStatus:"completed",liveUpdatedAt:now},
    {name:"要対応テスト",team:"本部",role:"運営",status:"blocked",liveStatus:"error",liveUpdatedAt:now},
  ];
  for(const [team,count] of [["ファッション",4],["キッチン",5],["子育て",5],["美容",5],["カレーうどん",3]])
    for(let i=0;i<count;i++)fixture.push({name:team+"合成"+i,team,role:i===0?"リーダー":"SNS",status:"running",note:"<b>過去の日報業務</b>"});
  fixture[5].liveStatus="running"; // Missing timestamp must never animate.
  fixture[6].liveStatus="running";fixture[6].liveUpdatedAt=future;
  row.payload.roles=fixture;
  return row;
}
test("control room: all 27 role buttons, grouped hierarchy, fresh work only and verified pending rest",async()=>{
  const {nodes}=await boot({signedIn:true,responder:date=>[makeLiveReport(date)]});
  nodes.get("show-live").onclick();
  assert.equal(nodes.get("live-room").hidden,false);
  assert.equal(nodes.get("overview").hidden,true);
  const all=allNodes(nodes.get("live-map")),cards=all.filter(node=>/^live-card /.test(node.className));
  assert.equal(cards.length,27);
  assert.equal(all.filter(node=>node.className.includes("command-wing")).length,1);
  assert.equal(all.filter(node=>node.className.includes("hq-wing")).length,1);
  assert.equal(cards.filter(node=>node.className.includes("live-card running motion-work")&&node.className.includes("live-animated")).length,1);
  assert.equal(cards.filter(node=>node.className.includes("live-card pending motion-ready")&&node.className.includes("live-animated")).length,1);
  assert.equal(cards.filter(node=>node.className.includes("live-card completed")).length,1);
  assert.equal(cards.filter(node=>node.className.includes("live-card blocked")).length,1);
  assert.equal(cards.filter(node=>node.className.includes("live-card unknown")).length,23);
  assert.equal(cards.filter(node=>node.className.includes("motion-check")).length,23);
  assert.equal(cards.filter(node=>node.className.includes("motion-cheer")).length,1);
  assert.equal(cards.filter(node=>node.className.includes("motion-ready")).length,1);
  assert.equal(cards.filter(node=>node.className.includes("motion-work")).length,1);
  assert.equal(cards.filter(node=>node.className.includes("motion-halt")).length,1);
  assert.ok(new Set(cards.map(node=>node.className.match(/phase-(\d)/)?.[0])).size>2);
  assert.ok(cards.filter(node=>node.className.includes("motion-check")).every(node=>!node.className.includes("live-animated")));
  assert.match(allText(nodes.get("live-map")),/要再確認/);
  assert.doesNotMatch(cards.find(x=>allText(x).includes("作業記録が古い")).className,/live-animated/);
  assert.doesNotMatch(cards.find(x=>allText(x).includes("ファッション合成0")).className,/live-animated/);
  assert.doesNotMatch(cards.find(x=>allText(x).includes("ファッション合成1")).className,/live-animated/);
  cards[0].onclick();
  assert.equal(nodes.get("live-detail").hidden,false);
  assert.match(allText(nodes.get("live-detail-body")),/確認済み作業記録： テストの作業/);
  cards[5].onclick();
  assert.match(allText(nodes.get("live-detail-body")),/現在作業：未取得/);
  assert.match(allText(nodes.get("live-detail-body")),/<b>過去の日報業務<\/b>/);
  nodes.get("close-live-detail").onclick();
  assert.equal(nodes.get("live-detail").hidden,true);
  nodes.get("jump-overview").onclick();
  assert.equal(nodes.get("overview").hidden,false);
  assert.equal(nodes.get("live-room").hidden,true);
});
test("historical and future selected dates cannot look like current running",async()=>{
  const {nodes}=await boot({signedIn:true,responder:date=>[makeLiveReport(date)]});
  nodes.get("next").onclick();await flush();nodes.get("show-live").onclick();
  const classes=allNodes(nodes.get("live-map")).map(x=>x.className).join(" ");
  assert.doesNotMatch(classes,/live-animated|motion-work|motion-cheer|motion-ready/);
  assert.match(classes,/motion-check/);
  assert.match(allText(nodes.get("live-legend")),/現在稼働として表示せず/);
});
test("live details and role nodes removed on account logout",async()=>{
  const {nodes,events,setAuth}=await boot({signedIn:true,responder:date=>[makeLiveReport(date)]});
  nodes.get("show-live").onclick();
  allNodes(nodes.get("live-map")).find(x=>/^live-card /.test(x.className)).onclick();
  setAuth(false);events.storage({key:"hanako-cloud-session"});await flush();
  assert.equal(nodes.get("live-map").children.length,0);
  assert.equal(nodes.get("live-detail-body").children.length,0);
  assert.equal(nodes.get("report").hidden,true);
});
test("role motion differs by observed state; blocked stays stopped and reduced-motion supported",()=>{
  const css=read("company-dashboard.css"),sw=read("sw.js");
  assert.match(css,/\.live-card\.motion-work \.arm-left\{animation:/);
  assert.match(css,/\.live-card\.motion-ready \.robot-icon\{animation:/);
  assert.match(css,/\.live-card\.motion-cheer \.arm-left\{animation:/);
  assert.match(css,/\.live-card\.motion-check \.robot-icon\{animation:/);
  assert.doesNotMatch(css,/\.live-card\.motion-halt[^{}]*\{[^{}]*animation:(?!none)/);
  assert.match(css,/prefers-reduced-motion:reduce/);
  assert.match(markup,/company-dashboard\.js\?v=4/);
  assert.match(markup,/company-dashboard\.css\?v=4/);
  assert.match(sw,/company-dashboard\.js\?v=4/);
  assert.match(sw,/company-dashboard\.css\?v=4/);
});


// A refresh changes status data without replacing any still-present character.
test("manual and timed refresh preserve all 27 card / avatar DOM identities even when status changes",async()=>{
  let tick=0;
  const {nodes,timers}=await boot({signedIn:true,responder:date=>{
    const row=makeLiveReport(date);
    if(tick++){row.payload.roles[0].liveStatus="completed";row.payload.roles[0].liveTask="更新後の完了記録";}
    return [row];
  }});
  const collect=()=>allNodes(nodes.get("live-map")).filter(x=>/^live-card /.test(x.className));
  nodes.get("show-live").onclick();
  const original=collect(), avatars=original.map(card=>card.children[0]);
  assert.equal(original.length,27);
  // The real periodic entrypoint uses the recorded setInterval callback.
  timers[0]();await flush();
  assert.equal(collect().length,27);
  for(let i=0;i<27;i++){assert.equal(collect()[i],original[i]);assert.equal(collect()[i].children[0],avatars[i]);}
  assert.match(original[0].className,/motion-cheer/);
  assert.match(allText(original[0]),/更新後の完了記録/);
  nodes.get("refresh").onclick();await flush();
  for(let i=0;i<27;i++){assert.equal(collect()[i],original[i]);assert.equal(collect()[i].children[0],avatars[i]);}
  original[0].onclick();
  assert.match(allText(nodes.get("live-detail-body")),/更新後の完了記録/);
});
test("continuous non-error breathing has no repeated neighboring transform phase",()=>{
  const css=read("company-dashboard.css");
  for(const motion of ["work","cheer","ready","check"])assert.match(css,new RegExp("\\.live-card\\.motion-"+motion+" \\.live-character"));
  assert.match(css,/animation:ongoing-breath[^{}]*infinite/);
  assert.match(css,/\.live-card\.motion-halt \.live-character[^{}]*\{animation:none!important/);
  // Parse the effective last keyframe definition; intermediate phases must
  // differ, with only the wraparound seam allowed to repeat.
  for(const name of ["ongoing-breath","cheer-hop","cheer-left","cheer-right","ready-turn","ready-arm","check-nod","check-arm"]){
    const start=css.lastIndexOf("@keyframes "+name+"{");
    assert.ok(start>=0,name);
    const tail=css.slice(start).split("@keyframes ")[1].split(/\n(?=\.live-card|@media|\/\*)/)[0];
    const phases=[...tail.matchAll(/(\d+)%\{transform:([^{}]+)\}/g)].map(x=>[Number(x[1]),x[2]]);
    assert.ok(phases.length>=5,name);
    assert.equal(phases[0][0],0,name);assert.equal(phases.at(-1)[0],100,name);
    for(let i=1;i<phases.length;i++)assert.notEqual(phases[i][1],phases[i-1][1],name+" adjacent phase "+i);
  }
});

test("OS reduced motion respected by default; temporary app-only opt-in and revoke",async()=>{
  const {nodes,classes}=await boot({signedIn:true,reducedMotion:true});
  nodes.get("show-live").onclick();
  assert.equal(nodes.get("motion-opt-in").hidden,false);
  assert.equal(classes.has("motion-override"),false);
  nodes.get("motion-opt-in").onclick();
  assert.equal(classes.has("motion-override"),true);
  nodes.get("motion-opt-in").onclick();
  assert.equal(classes.has("motion-override"),false);
  assert.match(read("company-dashboard.css"),/body:not\(\.motion-override\) \.live-room \.live-card \*\{animation:none!important/);
});
