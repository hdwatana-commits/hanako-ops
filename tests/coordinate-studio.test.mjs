import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");
const names = `normalizeComparableUrl currentSeason coordinateProductForSelection detectFashionCategory
  coordinateMarketPlan newCoordinateCandidates coordinateStyleScore coordinateMarketSets
  coordinateProductKey coordinateCompanionType coordinateLookFor coordinateLookKeyword coordinateRecentUse
  coordinateItemColor coordinateCompanionSlots coordinateSelectionContext chooseCoordinateCompanion
  usesCoordinateBudget coordinateBudgetScore loadCoordinateProductImage readCoordinateProductImage
  buildCoordinateRakutenQuery rememberCoordinateSelection autoSelectCoordinateItems generateCoordinateFromControls
  fillCoordinateSlotsFromRakuten addRakutenSearchProductToPipeline setCoordinateCompanion clearCoordinateCompanionSelects
  getSelectedCoordinate renderCoordinateOptions generateCoordinate recommendCoordinateSettings
  applyRecommendedCoordinateDefaults normalizeRakutenImportUrl normalizeCoordinateImportedProduct
  selectCoordinateProduct importProductForCoordinate isDefiniteTravelProduct isRakutenQuotaError isRakutenImportNetworkError`.split(/\s+/);
const functions = names.map(name => {
  const match = new RegExp("^(?:async )?function " + name + "\\([\\s\\S]*?^}", "m").exec(source);
  assert.ok(match, name);
  return match[0];
}).join("\n");

const item = (id, category, name) => ({ id, category, name, image: "https://tshop.r10s.jp/test/" + id + ".jpg" });
function studio() {
  const elements = new Map();
  const control = id => {
    if (!elements.has(id)) elements.set(id, {
      value: "", dataset: {}, options: [], textContent: "",
      set innerHTML(html) { this.options = []; this.value = ""; },
      appendChild(option) { this.options.push(option); },
    });
    return elements.get(id);
  };
  const products = [
    item("main", "アウター", "ボア ジャケット ループシャギー ブルゾン 秋冬"),
    item("knit", "バッグ", "オフショルダー ニット"), item("shirt", "トップス", "リブ ハイネック トップス"),
    item("inner", "インナー", "インナーパンツ付き 台形ミニスカート"),
    item("pleats", "スカート", "ミニ プリーツスカート"), item("flare", "スカート", "チェック フレアミニスカート"),
    item("pants", "パンツ", "テーパードパンツ"), item("long", "スカート", "マキシスカート"),
    item("bag1", "バッグ", "ミニバッグ"), item("bag2", "バッグ", "ショルダーバッグ"),
    item("bag3", "バッグ", "ハンドバッグ"), item("strap", "バッグ", "替え ショルダーストラップ バッグ用"),
    item("boots", "シューズ", "ロングブーツ"), item("loafer", "シューズ", "ローファー"),
    item("pump", "シューズ", "バレエシューズ"), item("summer", "シューズ", "サンダル"),
    item("ear", "アクセサリー", "ピアス"), item("dress", "ワンピース", "ニットワンピース"),
  ];
  const messages = [], boards = [];
  const n = () => {};
  const ctx = vm.createContext({
    state: { products }, control, messages, boards, URL, AbortController, console, coordinateSelectionController: null,
    document: { querySelector: control, createElement: () => ({}) },
    cloudSync: { configured: false, signedIn: true }, currentHanakoTeacher: {}, currentHanakoComment: "",
    coordinateOutput: {}, getSelectedCoordinatePhoto: n, getCoordinateSelectedLandmark: n, showToast: n,
    saveState: n, isHanakoTeacherPattern: n, refreshCoordinateHandwrittenPoints: n, setCoordinatePrompts: n,
    ensureSelectedCoordinatePhotoUrl: n, rememberUsedOverseasCity: n, applyRandomCoordinateLocation: n,
    applyRandomCoordinatePose: n, buildCoordinateAnalysis: () => ({roomReady:true}), buildCoordinateText: () => "コーデ",
    drawCoordinateBoard: co => boards.push(co), createId: () => String(products.length),
    showCoordinateImportStatus: message => messages.push(message), shortCoordinateProductName: name => name,
    renderProducts: n, renderProductOptions: n, renderAngleOptions: n, renderRoomProductOptions: n,
    enrichProductForOps: product => product, fetchRakutenProductSearch: async () => [],
  });
  vm.runInContext(functions, ctx);
  ctx.renderCoordinateOptions();
  control("#coordMainProduct").value = "main";
  control("#coordSeason").value = "冬";
  return ctx;
}

test("楽天市場の自動検索は手動のバッグと主役を維持し、ワンピにボトムを重ねない", () => {
  const c = studio();
  const ctx = {season:"冬", walking:false};
  const plan = main => c.coordinateMarketPlan(main, "auto", "", ctx, new Set(["#coordBag"]), false);
  assert.deepEqual(Array.from(plan({category:"ニット"}),s=>s.query),["ミニスカート","パンプス","ネックレス"]);
  assert.deepEqual(Array.from(plan({category:"ワンピース"}),s=>s.query),["パンプス","ネックレス"]);
  assert.equal(plan(null)[0].query,"ニット");
  assert.equal(c.coordinateMarketPlan(null,"main","ワンピース",ctx,new Set(),false)[0].query,"ワンピース");
});

test("楽天の未登録候補は予算、画像、性別、URLの重複、前回の表示を考慮する", () => {
  const c=studio(), main=c.state.products[1];
  const ctx=c.coordinateSelectionContext({mainProduct:main,season:"冬"},[]);
  const slot=c.coordinateMarketPlan(main,"#coordBottom","",ctx,new Set(),false)[0];
  const make=(id,extra={})=>({...item(id,"スカート","ミニスカート "+id),price:"4,980円",sourceUrl:"https://item.rakuten.co.jp/shop/"+id+"/",...extra});
  const items=[make("seen"),make("other"),make("saved"),make("large",{price:"6,001円"}),make("noPrice",{price:""}),
    make("men",{name:"MEN ミニスカート レディース"}),make("male",{name:"メンズ ミニスカート 男女兼用"}),
    make("dup",{image:make("other").image}),make("wrong",{name:"メンズ ミニスカート"}),
    make("long",{name:"マキシスカート"}),make("external",{sourceUrl:"https://example.org/item/"}),
    make("fake",{image:"https://rakuten.co.jp.invalid/image"})];
  const saved=[{url:make("saved").sourceUrl+"?tracking=1"}];
  const found=c.newCoordinateCandidates(items,slot,ctx,[main],saved,6000,new Set([c.coordinateProductKey(items[0])]));
  assert.deepEqual(Array.from(found,p=>p.id),["other","seen"]);
  assert.equal(c.coordinateProductForSelection(item("j","腕時計","ete アクセサリー・腕時計 ネックレス ゴールド")).category,"アクセサリー");
});

test("同じ主役の32通りは季節内で重複せず、従来の履歴からも継続できる", () => {
  const c = studio(), mainProduct = c.state.products[0];
  for (const season of ["春", "冬"]) {
    const history = [], looks = new Set();
    for (let n = 0; n < 32; n++) {
      const {index,skirt,bag,shoes}=c.coordinateLookFor({mainProduct},season,history);
      looks.add([skirt,bag,shoes].join("/"));
      history.unshift({mainKey:c.coordinateProductKey(mainProduct),look:index});
    }
    assert.equal(looks.size,32);
    assert.equal(c.coordinateLookFor({mainProduct},season,history).index,0);
  }
});

test("1回の検索結果から3案を作り、バッグは各案のスカートの色に合わせる", () => {
  const c=studio(), main=item("hero","ニット","白ニット");
  const ctx=c.coordinateSelectionContext({season:"春",mainProduct:main},[]);
  const slot=c.coordinateMarketPlan(main,"#coordBag","",ctx,new Set(),false)[0];
  const bag=(id,color)=>({...item(id,"バッグ",color+"ショルダーバッグ"),price:"4,900円",sourceUrl:"https://item.rakuten.co.jp/shop/"+id+"/"});
  const rows=[bag("blue","ブルー"),bag("red","レッド"),bag("green","グリーン")];
  const looks=["グリーン","レッド","ブルー"].map(color=>[main,item(color,"スカート",color+"ミニスカート")]);
  const bags=c.newCoordinateCandidates(rows,slot,ctx,[main],[],6000,new Set(),looks);
  assert.deepEqual(Array.from(bags,p=>p.id),["green","red","blue"]);
  const only={slot:{selector:"#coordAccessory"},items:[{...item("one","アクセサリー","ネックレス"),price:"1,100円"}]};
  const sets=c.coordinateMarketSets([{slot,items:bags},only]);
  assert.deepEqual(Array.from(sets,s=>s.total),[6000,6000,6000]);
  assert.equal(c.coordinateMarketSets([{slot,items:bags.slice(0,1)},only]).length,1);
  assert.equal(c.coordinateMarketSets([only]).length,0);
  assert.equal(c.coordinateMarketSets([{slot,items:bags}, {...only,items:[{id:"free"}]}])[0].total,0);
});

test("柄・骨格・装飾のバランスを見て候補を変え、色違いの一覧を単色扱いしない", () => {
  const c=studio(), main=item("main","トップス","花柄リボンブラウス");
  const ctx=c.coordinateSelectionContext({mainProduct:main,style:"骨格ウェーブ意識",season:"春"},[]);
  const slot=c.coordinateCompanionSlots("トップス")[0];
  const pick=(names,options={})=>c.chooseCoordinateCompanion(names.map((s,i)=>item(String(i),"スカート",s+"ミニスカート")),slot,{...ctx,...options},[main]).id;
  assert.equal(pick(["ドット柄","無地"]),"1");
  assert.equal(pick(["ローライズ","ハイウエスト"]),"1");
  assert.equal(pick(["タイト","チュール"],{variant:1}),"1");
  assert.equal(pick(["タイト","チュール"],{variant:2}),"0");
  assert.equal(c.coordinateItemColor({name:"白 黒 ピンク"}),"");
  assert.equal(c.coordinateItemColor({name:"白 黒 ピンク",details:{color:"黒"}}),"黒");
  assert.equal(c.coordinateItemColor({name:"ブラックフライデー 白ブラウス"}),"白");
  const score=(rating,reviewCount)=>c.coordinateStyleScore({name:"小物",details:{rating,reviewCount}},ctx,[],"",new Set());
  assert.equal(score(5,1),score(undefined,undefined));
  assert.ok(score(4.8,100)>score(4.1,100));
});

test("repeat create keeps the hero and rotates minis, bags and shoes, respecting manual selections", async () => {
  const c = studio();
  await c.autoSelectCoordinateItems(false, false);
  const preview = c.control("#coordBottom").value;
  assert.equal(preview, "inner");
  assert.notEqual(c.recommendCoordinateSettings(c.state.products[0]).occasion, "きれいめ通勤");
  const selectors = ["#coordBottom", "#coordBag", "#coordShoes"];
  const seen = [];
  for (let i = 0; i < 8; i++) {
    await c.generateCoordinateFromControls();
    const co = c.boards.at(-1);
    assert.equal(co.products.length, 6);
    assert.equal(co.products[0].id, "main");
    const row = selectors.map(s => c.control(s).value);
    if (!i) assert.deepEqual(row, [preview, "bag1", "boots"]);
    assert.ok(["inner", "pleats", "flare"].includes(row[0]));
    assert.ok(["bag1", "bag2", "bag3"].includes(row[1]));
    assert.notEqual(row[2], "summer");
    if (i) row.forEach((x, j) => assert.notEqual(x, seen.at(-1)[j]));
    seen.push(row);
  }
  selectors.forEach((_, j) => assert.equal(new Set(seen.map(row => row[j])).size, 3));
  c.control("#coordBag").dataset.manual = "true";
  c.control("#coordBag").value = "bag1";
  c.control("#coordBottom").dataset.manual = "true";
  c.control("#coordBottom").value = "pants";
  await c.generateCoordinateFromControls();
  assert.equal(c.control("#coordBag").value, "bag1");
  assert.equal(c.control("#coordBottom").value, "pants");
  c.control("#coordMainProduct").value = "dress";
  await c.autoSelectCoordinateItems(true, false);
  assert.equal(c.control("#coordBottom").value, "");
  assert.equal(c.control("#coordTop").value, "");
  assert.equal(c.boards.at(-1).mainProduct.id, "dress");
});

test("same ROOM URL, tracking parameters and its shop URL update one hero and survive a quota limit", async () => {
  const c = studio();
  const room = "https://room.rakuten.co.jp/example/1700000000000001";
  const shop = "https://item.rakuten.co.jp/example/jacket/";
  c.cloudSync.configured = true;
  const queries = [];
  c.fetchRakutenProductSearch = async q => { queries.push(q); return []; };
  c.fetchRakutenProduct = async url => ({
    sourceUrl: url, resolvedUrl: shop, image: "https://tshop.r10s.jp/example/jacket.jpg",
    name: "ボア ジャケット ブルゾン 冬", category: "アウター", price: "3,699円", details: { brand: "test" },
  });
  const run = url => c.importProductForCoordinate({value:url}, new AbortController().signal);
  const initialCount = c.state.products.length;
  await run(room);
  assert.equal(c.boards.length, 1, c.messages.at(-1));
  const id = c.boards[0].mainProduct.id;
  await run(room + "/?scid=test");
  await run(shop);
  assert.equal(new Set(queries.filter(q => q.includes("ミニスカート"))).size, 3);
  c.fetchRakutenProduct = async () => { throw Object.assign(new Error("busy"), {syncCode:"SYNC_HTTP_429"}); };
  await run(room);
  assert.equal(c.boards.length, 4, c.messages.at(-1));
  assert.equal(c.state.products.length, initialCount + 1);
  for (const co of c.boards) {
    assert.equal(co.products.length, 6);
    assert.equal(co.mainProduct.id, id);
    assert.equal(co.mainProduct.category, "アウター");
    assert.equal(co.mainProduct.url, room);
    assert.equal(co.mainProduct.resolvedUrl, shop);
    assert.equal(co.mainProduct.details.brand, "test");
  }
  assert.equal(c.state.products.find(p => p.id === "main").name, "ボア ジャケット ループシャギー ブルゾン 秋冬");
});

test("a Rakuten-wide block stops repeated calls, keeps registered choices, and recovers after cooldown", async () => {
  const c = studio();
  c.cloudSync.configured = true;
  let calls = 0;
  c.fetchRakutenProductSearch = async () => {
    calls++;
    throw Object.assign(new Error("unavailable"), { rakutenCode: "RAKUTEN_SEARCH_UNAVAILABLE" });
  };
  await c.autoSelectCoordinateItems(true, true);
  await c.autoSelectCoordinateItems(true, true);
  assert.equal(calls, 1);
  assert.equal(c.boards.length, 2);
  assert.ok(c.boards.every(board => board.products.length === 6 && board.mainProduct.id === "main"));
  assert.match(c.messages.at(-1), /登録済み/);
  c.fetchRakutenProductSearch.resumeAt = Date.now() - 1;
  await c.autoSelectCoordinateItems(true, true);
  assert.equal(calls, 2);
});

test("coordinate redraws share one image request and only pause the failed image", async () => {
  const c = studio();
  c.coordinateImageCache = new Map();
  c.coordinateImageRequests = new Map();
  c.coordinateImageRetryAt = new Map();
  c.cloudSync.configured = true;
  c.loadImage = async src => src === "data:test" ? {width: 100} : null;
  let calls = 0;
  c.fetchRakutenImageDataUrl = async () => {
    calls++;
    if (calls === 1) throw new Error("failed");
    return "data:test";
  };
  const url = "https://tshop.r10s.jp/test/cabinet/1.jpg";
  await Promise.all([c.loadCoordinateProductImage(url), c.loadCoordinateProductImage(url)]);
  assert.equal(await c.loadCoordinateProductImage(url), null);
  assert.equal(calls, 1);
  assert.equal((await c.loadCoordinateProductImage(url+"?other")).width, 100);
  c.coordinateImageRetryAt.set(url, Date.now()-1);
  assert.equal((await c.loadCoordinateProductImage(url)).width, 100);
  assert.equal(calls, 3);
});

test("a failed slot search does not block the following slots or turn a missing mini into pants", async () => {
  const c = studio();
  c.state.products = c.state.products.filter(p => !["inner", "pleats", "flare"].includes(p.id));
  c.cloudSync.configured = true;
  const queries = [];
  c.fetchRakutenProductSearch = async q => {
    queries.push(q);
    if (queries.length === 1) throw new Error("no results");
    return [];
  };
  await c.autoSelectCoordinateItems(true, false);
  assert.ok(queries.some(q => q.includes("ロングブーツ")));
  assert.ok(queries.includes("レディース ミニスカート"));
  assert.equal(c.control("#coordBottom").value, "");
  assert.equal(c.control("#coordShoes").value, "boots");
});
