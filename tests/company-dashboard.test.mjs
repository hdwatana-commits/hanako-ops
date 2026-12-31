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
async function boot({signedIn=false, responder}={}) {
  const nodes=new Map([...markup.matchAll(/id="([^"]+)"/g)].map(x=>[x[1],new Element("div")]));
  const events={}, requests=[];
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
  const document={getElementById:id=>nodes.get(id),createElement:tag=>new Element(tag),addEventListener:()=>{},hidden:false};
  const window={HanakoCloudSync:Sync,HANAKO_CLOUD_CONFIG:{},addEventListener:(name,fn)=>{events[name]=fn;},setInterval:()=>{}};
  runInNewContext(script,{window,document,Option,URL,Intl,Date,Number,Map,Object,Array,console});
  await flush();
  return {nodes,requests,events,setAuth:value=>{auth=value;}};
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
