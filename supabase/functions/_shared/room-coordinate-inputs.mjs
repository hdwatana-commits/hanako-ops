const roomOrigin = "https://room.rakuten.co.jp";
export const HANAKO_ROOM_ITEMS_URL = roomOrigin + "/hanakog/items";

function readRoomPageState(html) {
  const script = String(html).match(/<script\b[^>]*>\s*window\.__INITIAL_STATE__\s*=\s*([\s\S]*?)<\/script\s*>/i);
  if (!script) return null;
  const json = script[1].trimStart();
  if (json[0] !== "{") return null;
  let depth = 0, quoted = false, escaped = false;
  for (let i = 0; i < json.length; i += 1) {
    const char = json[i];
    if (quoted) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === "{") depth += 1;
    else if (char === "}" && --depth === 0) {
      try { return JSON.parse(json.slice(0, i + 1)); } catch { return null; }
    }
  }
  return null;
}

function jstPublishTime(value) {
  return /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value || "")
    ? Date.parse(value.replace(" ", "T") + "+09:00")
    : Number.NaN;
}

export function selectLatestRoomProduct(html, { now = Date.now() } = {}) {
  const profile = readRoomPageState(html)?.userData;
  if (profile?.username !== "hanakog" || !profile.id || !Array.isArray(profile.recent_collects)) {
    return { status: "hold", reason: "room_source_unverified" };
  }
  const posts = profile.recent_collects.flatMap((post) => {
    const postedAt = jstPublishTime(post?.created_at);
    return post?.user?.id === profile.id && /^\d{16}$/.test(post?.id || "") &&
      Number.isFinite(postedAt) && postedAt <= now ? [{ post, postedAt }] : [];
  }).sort((a, b) => b.postedAt - a.postedAt || b.post.id.localeCompare(a.post.id));
  if (!posts.length) return { status: "hold", reason: "no_verified_publication_time" };
  const { post, postedAt } = posts[0];
  const item = post.item;
  let itemUrl;
  try { itemUrl = new URL(item?.url); } catch { /* Hold rather than substitute an older post. */ }
  if (!String(item?.name || post.name || "").trim() || !itemUrl ||
    itemUrl.protocol !== "https:" || !["item.rakuten.co.jp", "brandavenue.rakuten.co.jp"].includes(itemUrl.hostname) ||
    itemUrl.username || itemUrl.password || String(item?.availability) !== "1" || [item?.flg_soldout, item?.flg_deleted].some((v) => String(v) === "1")) {
    return { status: "hold", reason: "latest_product_unavailable", postId: post.id };
  }
  return {
    status: "ready", postId: post.id, publishedAt: new Date(postedAt).toISOString(),
    roomUrl: roomOrigin + "/hanakog/" + post.id,
    productUrl: itemUrl.origin + itemUrl.pathname,
    name: String(item.name || post.name).trim(),
    imageUrl: rakutenImageUrl(item?.picture?.url),
    category: classifyFashion(item.name || post.name),
    label: shortProductLabel(post, item),
  };
}

export function selectRegisteredPhoto(state, ownerId) {
  const photos = Array.isArray(state?.coordinatePhotos) ? state.coordinatePhotos : [];
  const photo = photos.find((candidate) => state?.defaultCoordinatePhotoId && candidate?.id === state.defaultCoordinatePhotoId);
  const path = photo?.path;
  const segments = typeof path === "string" ? path.split("/") : [];
  if (!ownerId || segments.length < 2 || segments[0] !== ownerId ||
    segments.slice(1).some((part) => !/^[A-Za-z0-9._-]+$/.test(part) || [".", "..", "drafts"].includes(part))) {
    return { status: "hold", reason: "registered_photo_unavailable" };
  }
  return { status: "ready", photoId: photo.id, path };
}

const apparel = new Set(["ワンピース", "アウター", "トップス", "ボトムス"]);
const matchingCategory = {
  ワンピース: ["アウター", "バッグ", "シューズ"],
  アウター: ["ワンピース", "ボトムス", "トップス"],
  トップス: ["ボトムス", "アウター"],
  ボトムス: ["トップス", "アウター"],
  バッグ: ["ワンピース", "トップス", "アウター", "ボトムス"],
  シューズ: ["ワンピース", "ボトムス", "アウター", "トップス"],
  アクセ: ["ワンピース", "トップス", "アウター", "ボトムス"],
};

function classifyFashion(value) {
  const text = String(value || "").slice(0, 100);
  if (/^(アウター|トップス|ボトムス|バッグ|シューズ|アクセ|ワンピース|その他)$/.test(text)) return text;
  const cues = [
    ["バッグ", /バッグ|ショルダーバッグ|トート|ハンドバッグ/],
    ["シューズ", /ブーツ|スニーカー|パンプス|シューズ|ローファー|サンダル/],
    ["アクセ", /ピアス|イヤリング|指輪|ネックレス|リング|ブレスレット/],
    ["ワンピース", /ワンピース|ジャンパースカート/],
    ["アウター", /アウター|ブルゾン|ジャケット|ダウンコート|コート|ジャンパー/],
    ["ボトムス", /スカート|パンツ|デニム|ジーンズ/],
    ["トップス", /トップス|カーディガン|ニット|セーター|シャツ|ブラウス|ベスト|スウェット|パーカー/],
  ];
  return cues.map(([label, expression]) => [label, text.search(expression)])
    .filter(([, index]) => index >= 0).sort((a, b) => a[1] - b[1])[0]?.[0] || "その他";
}

function shortProductLabel(post, item) {
  const first = String(post.content || "").split("\n")[0];
  const quotedName = first.match(/[？?]([^？?]{3,28}?)(?:なら|で)/)?.[1]?.trim();
  if (quotedName && !/[<>\n]/.test(quotedName)) return quotedName;
  const cleaned = String(item.name || post.name || "").replace(/【[^】]*】|≪[^≫]*≫|［[^］]*］|\[[^\]]*\]/g, " ")
    .replace(/送料無料|特別セール/g, "").replace(/^\s*[!！]+/, "").trim();
  return [...cleaned.split(/\s*(?:レディース|送料無料)\s*/)[0].trim()].slice(0, 38).join("") || classifyFashion(item.name || post.name);
}

export function rakutenImageUrl(input) {
  try {
    const url = new URL(input);
    if (url.protocol !== "https:" || !["tshop.r10s.jp", "image.rakuten.co.jp", "shop.r10s.jp", "thumbnail.image.rakuten.co.jp", "brandavenue.rakuten.co.jp"].includes(url.hostname) || url.username || url.password) return "";
    return url.href;
  } catch { return ""; }
}

function marketUrl(input) {
  try {
    const url = new URL(input);
    if (url.protocol !== "https:" || !["item.rakuten.co.jp", "brandavenue.rakuten.co.jp"].includes(url.hostname) ||
      url.username || url.password || url.pathname.split("/").filter(Boolean).length < 2) return "";
    return url.origin + url.pathname.replace(/\/+$/, "") + "/";
  } catch { return ""; }
}

export function selectCoordinates(main, state) {
  const categories = matchingCategory[main?.category] || [];
  if (!categories.length || !main.productUrl) return [];
  const saved = Array.isArray(state?.products) ? state.products : [];
  const mainUrl = marketUrl(main.productUrl);
  const candidates = saved.flatMap((product) => {
    const input = product?.details?.resolvedUrl || product?.resolvedUrl || product?.url;
    const url = marketUrl(input);
    const category = matchingCategory[product?.category] ? product.category : classifyFashion(product?.name);
    const imageUrl = rakutenImageUrl(product?.image);
    const blocked = product?.availability === 0 || String(product?.availability) === "0" ||
      product?.details?.soldOut === true || product?.details?.deleted === true || product?.image === "";
    if (!url || url === mainUrl || blocked || !categories.includes(category) || !product?.name || !imageUrl) return [];
    if (!apparel.has(main.category) && !apparel.has(category)) return [];
    return [{ label: shortProductLabel({}, product), name: String(product.name).slice(0, 200), productUrl: url, imageUrl, category }];
  });
  for (const category of categories) {
    const match = candidates.find((candidate) => candidate.category === category);
    if (match) return [match];
  }
  return [];
}

export function buildRoomCaption(main, pieces) {
  const label = [...String(main.label || main.name || "主役").replace(/[#＃\s]+/g, " ")].slice(0, 38).join("").trim();
  const pairing = pieces[0]?.category || "";
  const lesson = {
    ワンピース: "ワンピースを主役にするときは、合わせるアイテムの色を一色拾うと、全身がまとまりやすいよ。",
    アウター: "アウターにボリュームがある日は、中の服をすっきりまとめると、シルエットがきれいに見えやすいよ。",
    トップス: "トップスとボトムスの両方をふんわりさせるより、片方だけにボリュームを寄せると、全身がすっきり。",
    ボトムス: "ボトムの形を見せたい日は、トップスの裾とウエストの位置を見比べると、重心が整いやすいよ。",
  }[main.category] || "小物を主役にしたい日は、服の色数をおさえて、小物の色か素材をひとつだけ目立たせるとまとまりやすいよ。";
  return [
    "おはファッション〜っ！🍓👗🤍",
    "今日の主役は「" + label + "」。" + (pairing ? pairing + "と合わせるなら、" : "") +
      "まず鏡で全身のバランスを見てみてね。",
    lesson + " 買う前にはサイズ表と商品写真で、丈と色味をチェックしてみてね🪞",
    "#楽天ROOM #ファッションハナコ #着回しコーデ #スタイルアップコーデ",
  ].join("\n\n");
}

export function roomMorningWindow(now, start = "05:50") {
  const shifted = new Date(now + 9 * 60 * 60 * 1000).toISOString();
  const hour = shifted.slice(11, 16);
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(start) && hour >= start && hour < "12:00" ? shifted.slice(0, 10) : "";
}
