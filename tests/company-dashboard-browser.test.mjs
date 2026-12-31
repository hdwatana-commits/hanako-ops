import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { spawn } from "node:child_process";
import { test } from "node:test";

const PORT=18743, ROOT="http://127.0.0.1:"+PORT;
const server=spawn("python",["-m","http.server",String(PORT),"--bind","127.0.0.1"],{stdio:"ignore"});
const mockDate="2026-12-31";
const makeReport=(date=mockDate)=>({report_date:date,updated_at:new Date().toISOString(),payload:{
  date,summaryToday:["テスト用当日サマリー"],summaryTomorrow:["テスト用翌日サマリー"],roles:[{name:"テスト担当",team:"検証用",role:"担当",status:"running",note:"稼働記録"}],
  posts:[{date,time:"09:00",brand:"テストA",platform:"X",status:"published",topic:"投稿確認済",url:"https://x.com/example/status/1"},{date,time:"12:00",brand:"テストB",platform:"Instagram",status:"prepared",topic:"<script>不正な文字列</script>",url:"javascript:alert(1)"},{date:"2027-01-01",time:"20:00",brand:"テストB",platform:"Threads",status:"scheduled",topic:"翌日枠"}],
  tasks:[{title:"日報サンプル",owner:"テスト担当",scheduledAt:"2026-12-31T00:00:00Z",status:"completed",note:"検証用"}],
  kpis:[{brand:"テストB",platform:"Instagram",views:0,likes:null,comments:4,saves:"非提供",linkClicks:"未確認",metricAsOf:"2026-12-31T00:00:00Z"}]
}});
async function serverReady(){for(let i=0;i<20;i++){try{if((await fetch(ROOT)).ok)return;}catch{}await new Promise(r=>setTimeout(r,100));}throw Error("HTTP server not ready");}
test("OPS homepage entry, mobile rendering, date/filter and auth", async ()=>{
  let browser;
  try{
    await serverReady();
    browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:["--no-sandbox"]});
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
    const page=await context.newPage(), pageErrors=[];
    const requests=[];
    page.on("pageerror",e=>pageErrors.push(String(e)));
    // Never send local test credentials or any report data to a real external service.
    await context.route("**/*",async route=>{
      const request=route.request(),u=new URL(request.url());
      if(u.origin===ROOT)return route.continue();
      if(u.pathname.endsWith("/hanako_company_daily_reports")){
        requests.push(request);
        assert.equal(request.method(),"GET");
        assert.equal(u.searchParams.get("user_id"),"eq.00000000-0000-0000-0000-000000000001");
        const date=u.searchParams.get("report_date")?.replace("eq.","");
        return route.fulfill({status:200,contentType:"application/json",headers:{"access-control-allow-origin":"*"},body:JSON.stringify(date===mockDate?[makeReport()]:[])});
      }
      return route.abort();
    });
    await page.goto(ROOT+"/index.html",{waitUntil:"domcontentloaded"});
    await page.getByRole("link",{name:/ハナコカンパニーの日報/}).click();
    await page.getByText("ご本人の日報を見るにはOPSで同期ログインしてください。").waitFor();
    assert.equal(await page.locator("#report").isVisible(),false);
    assert.equal(requests.length,0);
    // Local synthetic session uses a dummy token and a non-expiring test expiration.
    await page.evaluate(()=>localStorage.setItem("hanako-cloud-session",JSON.stringify({access_token:"mock-only-test-token",user:{id:"00000000-0000-0000-0000-000000000001"},expires_at:4102444800})));
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("#day").fill(mockDate);
    await page.locator("#day").dispatchEvent("change");
    await page.getByText("テスト用当日サマリー").waitFor();
    assert.equal(await page.locator(".post").count(),3);
    assert.equal(await page.locator(".post a").count(),1);
    assert.equal(await page.locator(".post-title").nth(1).textContent(),"<script>不正な文字列</script>");
    assert.equal(await page.locator("#kpis dd").allTextContents().then(x=>x.join(",")),"0,未取得,4,非提供,未確認");
    assert.equal(await page.locator("#role-count").textContent(),"1 担当の記録");
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
    await page.locator("#brand").selectOption("テストB");
    assert.equal(await page.locator(".post").count(),2);
    await page.locator("#filter-status").selectOption("予約確認済");
    assert.equal(await page.locator(".post").count(),1);
    await page.locator("#next").click();
    await page.getByText(/この日の日報はまだ登録されていません/).waitFor();
    assert.equal(await page.locator("#report").isVisible(),false);
    assert.equal(await page.locator(".post").count(),0);
    await page.locator("#previous").click();
    await page.getByText("テスト用当日サマリー").waitFor();
    await page.locator("#refresh").click();
    await page.getByText("テスト用当日サマリー").waitFor();
    // Storage clear across tabs removes private rows from the rendered DOM.
    const other=await context.newPage();
    await other.goto(ROOT+"/company-dashboard.html",{waitUntil:"domcontentloaded"});
    await other.evaluate(()=>localStorage.removeItem("hanako-cloud-session"));
    await page.getByText("ご本人の日報を見るにはOPSで同期ログインしてください。").waitFor();
    assert.equal(await page.locator(".post").count(),0);
    assert.equal(await page.locator("#report").isVisible(),false);
    assert.deepEqual(pageErrors,[]);
    await context.close();
  } finally {if(browser)await browser.close();server.kill();}
});
