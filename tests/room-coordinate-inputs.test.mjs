import test from "node:test";
import assert from "node:assert/strict";
import { selectLatestRoomProduct, selectRegisteredPhoto } from "../supabase/functions/_shared/room-coordinate-inputs.mjs";
const post = (suffix, time, patch = {}) => ({
  id: "17004046028433" + suffix, created_at: "2026-12-05 " + time, user: { id: "own" },
  item: { name: "冬のニット", url: "https://item.rakuten.co.jp/example/knit/?tracking=1", availability: 1 }, ...patch,
});
const page = (posts, username = "hanakog") =>
  "<script> window.__INITIAL_STATE__ = " + JSON.stringify({ userData: { username, id: "own", recent_collects: posts } }) + "; window.sampleOtherAssignment = undefined; </script>";
const now = Date.parse("2026-12-05T16:00:00+09:00");
test("selects latest publication by JST timestamps, not array order", () => {
  const selected = selectLatestRoomProduct(page([post("76", "15:20:00"), post("77", "15:58:00"), post("78", "16:10:00")]), { now });
  assert.equal(selected.postId, "1700404602843377");
  assert.equal(selected.productUrl, "https://item.rakuten.co.jp/example/knit/");
});
test("rejects a wrong owner, broken response or future-only feed", () => {
  for (const html of ["<html></html>", page([], "other"),
    page([post("77", "16:10:00")]), page([post("77", "15:00:00", { user: { id: "other" } })])]) {
    assert.equal(selectLatestRoomProduct(html, { now }).status, "hold");
  }
});
test("holds instead of silently substituting an older product", () => {
  const result = selectLatestRoomProduct(page([post("76", "15:20:00"), post("77", "15:30:00", { item: null })]), { now });
  assert.equal(result.reason, "latest_product_unavailable");
});
test("uses only the default registered owner photo, never a one-off selection", () => {
  const state = { defaultCoordinatePhotoId: "a", selectedCoordinatePhotoId: "b",
    coordinatePhotos: [{ id: "a", path: "own/coordinate/a.jpg" }, { id: "b", path: "own/coordinate/b.jpg" }] };
  assert.equal(selectRegisteredPhoto(state, "own").photoId, "a");
  assert.equal(selectRegisteredPhoto({ ...state, defaultCoordinatePhotoId: "" }, "own").status, "hold");
  assert.equal(selectRegisteredPhoto(state, "other").status, "hold");
  assert.equal(selectRegisteredPhoto({ ...state, coordinatePhotos: [{ id: "a", path: "own/drafts/a.jpg" }] }, "own").status, "hold");
});

import { buildRoomCaption, roomMorningWindow, selectCoordinates } from "../supabase/functions/_shared/room-coordinate-inputs.mjs";
import { runRoomMorningDraft } from "../supabase/functions/_shared/room-coordinate-run.mjs";

const imageUrl = "https://tshop.r10s.jp/safe/cabinet/photo.jpg";
const ownPhoto = { id: "chosen", path: "own/coordinate/portrait.jpg" };
const bottom = { category: "スカート", name: "ミモレ丈 フレアスカート", image: imageUrl, url: "https://item.rakuten.co.jp/example/skirt/" };
const validFeed = page([post("77", "04:00:00", {
  item: { name: "配色タートル ニット レディース", url: "https://item.rakuten.co.jp/example/hero/", picture: { url: imageUrl }, availability: "1" },
})]);

test("selects a complementary item and keeps the required caption format", () => {
  const main = selectLatestRoomProduct(validFeed, { now });
  const selected = selectCoordinates(main, { products: [bottom, { ...bottom, url: "https://example.invalid/unknown" }] });
  assert.equal(selected[0].productUrl, bottom.url);
  const caption = buildRoomCaption(main, selected);
  assert.equal(caption.split("\n")[0], "おはファッション〜っ！🍓👗🤍");
  assert.equal((caption.match(/#/g) || []).length, 4);
  assert.ok([...caption].length <= 450);
});
test("uses JST day boundaries, and does not run in the afternoon", () => {
  const at = (iso) => roomMorningWindow(Date.parse(iso), "05:50");
  assert.equal(at("2026-12-04T20:49:59Z"), "");
  assert.equal(at("2026-12-04T20:50:00Z"), "2026-12-05");
  assert.equal(at("2026-12-05T03:00:00Z"), "");
});
function harness(extra = {}) {
  const claimed = new Map(), attempts = [];
  let selected = ownPhoto;
  const options = {
    ownerId: "own", now: Date.parse("2026-12-05T06:00:00+09:00"), start: "05:50", enabled: true,
    claim: async (id, day) => {
      const token = id + day;
      if (claimed.has(token)) return false;
      claimed.set(token, { status: "processing" });
      return true;
    },
    edit: async (id, day, values) => Object.assign(claimed.get(id + day), values),
    workspace: async () => ({ defaultCoordinatePhotoId: selected.id, selectedCoordinatePhotoId: "wrong", coordinatePhotos: [selected, { id: "wrong", path: "own/wrong.jpg" }], products: [bottom] }),
    loadRoomPage: async () => validFeed,
    loadPhoto: async (path) => path,
    generatePreview: async ({ photo }) => { attempts.push(photo); return new Uint8Array([1]); },
    storePreview: async () => {},
    ...extra,
  };
  return { options, claimed, attempts, select: (next) => { selected = next; } };
}
test("processes only once per JST day and uses the next day's newly designated default", async () => {
  const h = harness();
  const states = await Promise.all([runRoomMorningDraft(h.options), runRoomMorningDraft(h.options)]);
  assert.deepEqual(states.sort(), ["already_exists", "ready"]);
  assert.equal(h.claimed.get("own2026-12-05").image_path, "own/room-drafts/2026-12-05.jpg");
  h.select({ id: "new", path: "own/coordinate/new.jpg" });
  assert.equal(await runRoomMorningDraft({ ...h.options, now: h.options.now + 86400_000 }), "ready");
  assert.deepEqual(h.attempts, [ownPhoto.path, "own/coordinate/new.jpg"]);
});
test("shows the draft text and holds if the registered object is missing", async () => {
  const h = harness({ loadPhoto: async () => null });
  assert.equal(await runRoomMorningDraft(h.options), "held");
  const row = h.claimed.get("own2026-12-05");
  assert.equal(row.reason, "registered_photo_unavailable");
  assert.equal(row.products.length, 2);
  assert.ok(row.caption);
  assert.deepEqual(h.attempts, []);
});
test("disabling the job makes no dependent calls", async () => {
  assert.equal(await runRoomMorningDraft({ enabled: false }), "disabled");
});
