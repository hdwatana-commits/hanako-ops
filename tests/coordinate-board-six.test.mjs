import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const limitMatch = app.match(/^const COORDINATE_BOARD_LIMIT = (\d+);/m);
assert.ok(limitMatch, "the board and annotations share a declared limit");
const boardLimit = Number(limitMatch[1]);
assert.equal(boardLimit, 6, "an outer outfit has room for all six products");

const annotationFunctions = [
  "buildHandwrittenProductPoints",
  "refreshCoordinateHandwrittenPoints",
  "ensureCoordinateHandwrittenPoints",
  "getCoordinateHandwrittenPoint",
  "chooseCoordinateHandwrittenPoint",
  "teacherPointLabel",
];

function loadFunctions(names, globals = {}) {
  const source = names.map((name) => {
    const match = new RegExp(`^(?:async )?function ${name}\\([\\s\\S]*?^}`, "m").exec(app);
    assert.ok(match, name);
    return match[0];
  }).join("\n");
  const sandbox = {
    COORDINATE_BOARD_LIMIT: boardLimit,
    currentCoordinateHandwrittenPoints: new Map(),
    ...globals,
  };
  const functions = runInNewContext(`${source}\n({ ${names.join(", ")} })`, sandbox);
  return { ...functions, sandbox };
}

function outerOutfit() {
  const products = [
    ["outer", "アウター", "ネイビーのロングコート"],
    ["top", "トップス", "アイボリーのリブニットトップス"],
    ["bottom", "スカート", "グレーのチェック柄ミニスカート"],
    ["bag", "バッグ", "ブラックのショルダーバッグ"],
    ["shoes", "シューズ", "黒のショートブーツ"],
    ["accessory", "アクセサリー", "小粒パールのイヤリング"],
  ].map(([id, category, name]) => ({ id, category, name, details: {} }));
  return {
    products,
    mainProduct: products[0],
    style: "大人ガーリー",
    occasion: "友達とカフェ",
    season: "冬",
    priority: "スタイルバランス",
    colorMood: "黒・濃色で引き締め",
    imagePattern: "ハナコ先生の吹き出し解説",
  };
}

function assertSixAnnotations(api, coordinate) {
  assert.equal(api.sandbox.currentCoordinateHandwrittenPoints.size, 6);
  for (const product of coordinate.products) {
    const point = api.getCoordinateHandwrittenPoint(product, coordinate);
    assert.ok(point, `${product.category} has an annotation`);
    assert.ok(point.copy.length > 0, `${product.category} has handwritten copy`);
    assert.ok(point.target.length > 0, `${product.category} has an arrow target`);
    assert.equal(api.teacherPointLabel(product, coordinate), point.copy);
  }
}

test("a six-item outer outfit refreshes annotations and includes the sixth item in the prompt", () => {
  const api = loadFunctions(annotationFunctions);
  const coordinate = outerOutfit();
  api.refreshCoordinateHandwrittenPoints(coordinate);
  assertSixAnnotations(api, coordinate);

  const lines = api.buildHandwrittenProductPoints(coordinate);
  assert.equal(lines.length, 6);
  coordinate.products.forEach((product, index) => {
    const point = api.getCoordinateHandwrittenPoint(product, coordinate);
    assert.ok(lines[index].startsWith(`対象${index + 1}`));
    assert.ok(lines[index].includes(`商品名: ${product.name}`));
    assert.ok(lines[index].includes(`表示文: 「${point.copy}」`));
    assert.ok(lines[index].includes(`矢印の終点: ${point.target}`));
  });
});

test("the real six-card board flow creates and draws every handwritten annotation from a cold cache", async () => {
  const drawnProducts = [];
  const drawnText = [];
  const context = {
    clearRect() {}, fillRect() {}, drawImage() {}, save() {}, restore() {},
    setLineDash() {}, beginPath() {}, moveTo() {}, quadraticCurveTo() {},
    stroke() {}, lineTo() {}, fill() {},
    fillText(text) { drawnText.push(text); },
  };
  const canvas = {
    width: 1080, height: 1351,
    getContext: () => context,
    toDataURL: () => "data:image/png;base64,board",
  };
  const api = loadFunctions([
    ...annotationFunctions, "drawCoordinateBoard", "drawTeacherHandwrittenPoint",
  ], {
    coordBoard: canvas,
    coordinateBoardRenderId: 0,
    document: { createElement: () => ({ ...canvas }) },
    buildCoordinateAnalysis: () => ({ headline: "冬のアウターコーデ" }),
    wrapCanvasText() {}, getSelectedCoordinatePhoto: () => null,
    drawPlaceholder() {}, drawCoordinateStyleKitReference() {},
    isHanakoTeacherPattern: () => true,
    drawProductCard: async (_context, product) => { drawnProducts.push(product.id); },
    drawHanakoTeacherPanel: async () => {}, drawHanakoTeacherFallbackPanel() {},
    drawCoordinateSignatureLogoReference: async () => {},
    drawCoordinateLocationStampReference() {}, buildCoordinateFashionScore: () => ({}),
    drawFashionScorePanel() {},
  });
  const coordinate = outerOutfit();

  await assert.doesNotReject(() => api.drawCoordinateBoard(coordinate, "冬のお出かけコーデ"));

  assert.deepEqual(drawnProducts, coordinate.products.map(({ id }) => id));
  assertSixAnnotations(api, coordinate);
  const annotations = drawnText.filter((text) => /^(?:主役♡|POINT) /.test(text));
  assert.equal(annotations.length, 6);
  coordinate.products.forEach((product, index) => {
    const point = api.getCoordinateHandwrittenPoint(product, coordinate);
    assert.equal(annotations[index], `${index === 0 ? "主役♡" : "POINT"} ${point.copy}`);
  });
  assert.equal(api.sandbox.coordinateBoardDataUrl, "data:image/png;base64,board");
});
