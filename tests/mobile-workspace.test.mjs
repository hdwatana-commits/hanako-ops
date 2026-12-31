import assert from "node:assert/strict";
import { test } from "node:test";
import { createRequire } from "node:module";
import { resolve, sep, extname } from "node:path";
import { existsSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");

// Isolated browser profile with synthetic mobile dimensions. Only serve local files.
test("mobile OPS navigation, contents, reply forms and desktop layout", async () => {
  const browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_PATH || undefined});
  try {
    const errors = [];
    const page = await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:"block",viewport:{width:320,height:680}});
    page.setDefaultTimeout(4500);
    page.on("pageerror", e => errors.push(e.message));
    const root = "http://localhost";
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin !== root) return route.abort();
      const file = resolve(".", "."+decodeURIComponent(url.pathname));
      if(!file.startsWith(process.cwd()+sep) || !existsSync(file)) return route.fulfill({status:404,body:""});
      return route.fulfill({path:file,...([".js",".mjs"].includes(extname(file))?{contentType:"text/javascript"}:{})});
    });
    const checkWidth = async label => assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true,label
    );
    const more = page.locator("#mobileMore");
    const toc = page.locator("#mobileIndex");
    const sheet = page.locator("#opsSheet");
    const tab = name => page.locator('.nav-tab[data-view="'+name+'"]');
    const active = name => page.locator("#"+name+".view.active").waitFor();
    await page.goto(root+"/index.html");
    for (const width of [320,390,768]) {
      await page.setViewportSize({width,height:700});
      assert.equal(await page.locator(".sidebar").evaluate(e => e.offsetHeight <= 70 && e.scrollHeight<=e.clientHeight),true);
      assert.equal(await page.locator(".topbar-title").evaluate(e=>e.clientWidth>90),true);
      assert.equal(await page.locator("#installBtn[hidden]").isVisible(),false);
      assert.equal(await page.locator("#companyDashboardLink").isVisible(),true);
      await page.locator("#dataMenu summary").tap();
      const backup = await page.locator(".data-menu-popover").boundingBox();
      assert.ok(backup.x >= 0 && backup.x + backup.width <= width);
      await page.keyboard.press("Escape");
      assert.equal(await page.locator(".data-menu-popover").isVisible(),false);
      assert.equal(await page.locator(".nav-tabs > :visible").count(),6);
      for (const name of ["brief","products","generator","threads-replies"]) {
        await tab(name).tap();
        await active(name);
        await checkWidth(name);
      }
      await toc.tap();
      await sheet.getByRole("searchbox").fill("返信の設定");
      await sheet.getByRole("button",{name:"返信の設定",exact:true}).tap();
      const settings=page.locator("#replySettings");
      await settings.locator("details[open] #replyFields").waitFor();
      await checkWidth("expanded settings");
      const summaryY=(await settings.locator("summary").first().boundingBox()).y;
      assert.ok(summaryY >= (await page.locator(".topbar").boundingBox()).height-1 && summaryY<190,"settings below header: "+summaryY);
      await page.evaluate(()=>scrollBy({top:480,behavior:"instant"}));
      const save = await settings.locator('button[type="submit"]').boundingBox();
      assert.ok(save.y>=50 && save.y<200, "save should stay visible at "+save.y);
      await toc.tap();
      await sheet.getByText(/ページの先頭/).tap();
      assert.equal(await page.evaluate(()=>scrollY),0);
      for(const [name,label] of Object.entries({room:"ROOM投稿",coordinate:"コーデ",reels:"リール制作",calendar:"投稿予定",connections:"連携",analytics:"成果"})){
        await more.tap();
        await sheet.getByText(label,{exact:false}).tap();
        await active(name);
        await checkWidth(name);
      }
      await more.tap();
      await sheet.getByText("画面の目次").tap();
      assert.equal(await sheet.getByRole("heading").innerText(),"この画面の目次");
      await page.keyboard.press("Escape");
      assert.equal(await sheet.isVisible(),false);
    }
    await page.setViewportSize({width:1280,height:800});
    assert.equal(await more.isVisible(),false);
    assert.equal(await page.locator(".nav-tabs > :visible").count(),12);
    await tab("threads-replies").click();
    await active("threads-replies");
    await page.setViewportSize({width:320,height:700});
    for (const file of ["company-dashboard.html","room-dashboard.html"]) {
      await page.goto(root+"/"+file);
      await checkWidth(file);
    }
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();
  }
});
