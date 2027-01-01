const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

class RakutenImportError extends Error {
  status: number;
  code: string;
  upstreamStatus?: number;
  constructor(message: string, status: number, code: string, upstreamStatus?: number) {
    super(message);
    this.status = status;
    this.code = code;
    this.upstreamStatus = upstreamStatus;
  }
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") return json({ error: "POSTのみ利用できます" }, 405);

  let operation = "request";
  try {
    const body = await request.json();
    const originalUrl = String(body?.url || "").trim();
    const query = String(body?.query || "").trim();
    const imageUrl = String(body?.imageUrl || "").trim();
    operation = imageUrl ? "image" : query ? "search" : "product";
    if (imageUrl) return await proxyRakutenImage(imageUrl);
    if (query) return json({ results: await searchRakutenProducts(query, body.coordinateBudget === true) });
    if (!originalUrl) return json({ error: "URLまたは検索キーワードを入力してください" }, 400);

    let page;
    try {
      page = await fetchRakutenPage(originalUrl);
    } catch (error) {
      if (!(error instanceof RakutenImportError) || ![403, 500, 502, 503, 504].includes(error.upstreamStatus || 0)) throw error;
      const market = normalizeMarketProductUrl(originalUrl);
      if (!market) throw error;
      const item = await fetchRakutenItemByUrl(market);
      if (!item) throw error;
      return json({ ...item, sourceUrl: originalUrl, resolvedUrl: market });
    }
    let { html, finalUrl } = page;
    const initialFinalUrl = finalUrl;
    const initialProduct = extractProduct(html);
    const roomUrl = isRakutenRoomUrl(originalUrl) ? originalUrl : isRakutenRoomUrl(finalUrl) ? finalUrl : "";
    const roomEmbeddedProduct = roomUrl
      ? extractRoomEmbeddedProduct(html, roomUrl)
      : null;
    if (roomUrl && !roomEmbeddedProduct) {
      throw new RakutenImportError("指定したROOM投稿の商品情報を確認できませんでした。楽天市場の商品URLでもう一度お試しください", 422, "ROOM_ITEM_UNVERIFIED");
    }
    const embeddedProductUrl = roomEmbeddedProduct?.sourceUrl || findEmbeddedRakutenProductUrl(html);
    const roomItemComplete = Boolean(roomEmbeddedProduct && hasUsableProductName(roomEmbeddedProduct.name) && roomEmbeddedProduct.image && formatPrice(roomEmbeddedProduct.price));
    let embeddedPageLoaded = false;
    let embeddedPageError: unknown;
    if (embeddedProductUrl && !roomItemComplete && (roomUrl || !hasUsableProductName(initialProduct.name))) {
      try {
        const resolved = await fetchRakutenPage(embeddedProductUrl);
        html = resolved.html;
        finalUrl = resolved.finalUrl;
        embeddedPageLoaded = true;
      } catch (error) {
        embeddedPageError = error;
        // ROOM側のメタ情報で取得できる場合があるため、元ページの解析を続ける。
      }
    }
    const productSchema = findJsonLdProduct(html);
    const travelSchema = findJsonLdTravel(html);
    const pageUrl = getMeta(html, "og:url");
    const isTravel = !roomEmbeddedProduct && (isRakutenTravelUrl(finalUrl)
      || isRakutenTravelUrl(originalUrl)
      || isRakutenTravelUrl(pageUrl)
      || (!productSchema && Boolean(travelSchema)));
    let product = roomEmbeddedProduct
      ? mergeProductData(roomEmbeddedProduct, embeddedPageLoaded ? extractProduct(html) : {})
      : extractProduct(html, isTravel);
    if (roomEmbeddedProduct) product.image = normalizeRakutenImage(product.image);
    if (!isTravel && !hasUsableProductName(product.name) && embeddedProductUrl) {
      const apiProduct = await fetchRakutenItemByUrl(embeddedProductUrl).catch((error) => {
        if (error instanceof RakutenImportError && error.status === 429) throw error;
        return null;
      });
      if (apiProduct) {
        return json({
          ...apiProduct,
          sourceUrl: originalUrl,
          resolvedUrl: embeddedProductUrl,
        });
      }
    }
    if (!hasUsableProductName(product.name)) {
      if (embeddedPageError instanceof RakutenImportError && embeddedPageError.status === 429) throw embeddedPageError;
      return json({ error: isTravel
        ? "宿泊施設情報を読み取れませんでした。楽天トラベルの施設ページURLでもう一度お試しください"
        : "商品情報を読み取れませんでした。楽天の商品ページURLでもう一度お試しください" }, 422);
    }

    const category = isTravel ? "ホテル・旅行" : classifyCategory(product.name, product.category);
    return json({
      name: cleanTitle(product.name),
      price: formatPrice(product.price) || (isTravel ? "料金は日程で変動" : ""),
      category,
      image: product.image || "",
      hook: isTravel ? createTravelHook(product) : createHook(category, product.name),
      kind: isTravel ? "travel" : "product",
      details: isTravel ? {
        location: product.location || "",
        rating: product.rating || "",
        reviewCount: product.reviewCount || "",
        checkin: product.checkin || "",
        checkout: product.checkout || "",
        amenities: product.amenities || [],
      } : {
        brand: product.brand || "",
        color: product.color || "",
        material: product.material || "",
        description: cleanTitle(String(product.description || "")),
        rating: product.rating || "",
        reviewCount: product.reviewCount || "",
      },
      sourceUrl: originalUrl,
      resolvedUrl: roomEmbeddedProduct?.sourceUrl || finalUrl || initialFinalUrl,
    });
  } catch (error) {
    // Never log search terms, product URLs, credentials or raw upstream errors.
    const failure = error instanceof RakutenImportError ? error :
      new RakutenImportError(error instanceof Error && !(error instanceof TypeError) && !(error instanceof SyntaxError)
        ? error.message : "入力した楽天URLまたはリクエストの形式を確認してください", 400, "RAKUTEN_INVALID_INPUT");
    console.warn(JSON.stringify({ operation, code: failure.code, status: failure.status, upstreamStatus: failure.upstreamStatus }));
    return json({ error: failure.message, code: failure.code, ...(failure.upstreamStatus ? { upstreamStatus: failure.upstreamStatus } : {}) }, failure.status);
  }
});

async function fetchUpstream(url: URL | string, options: RequestInit, timeout = 12500) {
  try {
    return await fetch(url, { ...options, redirect: "manual", signal: AbortSignal.timeout(timeout) });
  } catch {
    throw new RakutenImportError("楽天との通信が完了しませんでした。少し待ってお試しください", 503, "RAKUTEN_CONNECTION");
  }
}

// The shop and cabinet path must be identical on both Rakuten image hosts.
function sameProductImage(url: URL) {
  const path = url.pathname;
  const thumb = url.hostname === "thumbnail.image.rakuten.co.jp" && path.startsWith("/@0_mall/");
  if (!thumb && url.hostname !== "tshop.r10s.jp") return null;
  const key = thumb ? path.slice("/@0_mall/".length) : path.slice(1);
  if (!/^[a-z0-9_-]+\/cabinet\/.+\.(?:jpe?g|png|webp|gif)$/i.test(key)) return null;
  if ([...url.searchParams.keys()].some((key) => key !== "_ex")) return null;
  return new URL(thumb ? "https://tshop.r10s.jp/" + key : "https://thumbnail.image.rakuten.co.jp/@0_mall/" + key);
}

async function proxyRakutenImage(input: string) {
  const original = new URL(input);
  assertAllowedImageUrl(original);
  try {
    return await readProductImage(original);
  } catch (error) {
    const alternate = sameProductImage(original);
    if (!alternate || !(error instanceof RakutenImportError) ||
        !["RAKUTEN_IMAGE_UNAVAILABLE", "RAKUTEN_CONNECTION"].includes(error.code)) throw error;
    return await readProductImage(alternate);
  }
}

async function readProductImage(current: URL) {
  for (let index = 0; index < 5; index += 1) {
    assertAllowedImageUrl(current);
    const response = await fetchUpstream(current, {
      headers: {
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1",
        Accept: "image/webp,image/jpeg,image/png,image/*;q=0.9,*/*;q=0.8",
      },
    }, 6000);
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location) throw new Error("商品画像の転送先を確認できませんでした");
      current = new URL(location, current);
      assertAllowedImageUrl(current);
      continue;
    }
    if (response.status === 429) throwRakutenPageError(429);
    const contentType = response.headers.get("content-type") || "";
    if (!response.ok || !contentType.toLowerCase().startsWith("image/")) {
      throw new RakutenImportError("楽天の商品画像を取得できませんでした", 502, "RAKUTEN_IMAGE_UNAVAILABLE", response.status);
    }
    if (Number(response.headers.get("content-length")) > 8 * 1024 * 1024) throw new Error("商品画像のサイズが大きすぎます");
    const bytes = await response.arrayBuffer();
    if (!bytes.byteLength) throw new RakutenImportError("商品画像が空です", 502, "RAKUTEN_IMAGE_UNAVAILABLE", response.status);
    if (bytes.byteLength > 8 * 1024 * 1024) throw new Error("商品画像のサイズが大きすぎます");
    return new Response(bytes, {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400",
      },
    });
  }
  throw new Error("商品画像の転送回数が多すぎます");
}

async function fetchRakutenPage(input: string) {
  let current = new URL(input);
  assertAllowedUrl(current);

  for (let index = 0; index < 8; index += 1) {
    let response = await fetchUpstream(current, {
      redirect: "manual",
      headers: {
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1",
        "Accept-Language": "ja-JP,ja;q=0.9",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    if (response.status === 403 && isRakutenRoomUrl(current.toString())) {
      response = await fetchUpstream(current, {
        redirect: "manual",
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36",
          "Accept-Language": "ja-JP,ja;q=0.9,en;q=0.5",
          Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
          Referer: "https://room.rakuten.co.jp/",
        },
      });
    }

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location) throw new Error("リンクの転送先を確認できませんでした");
      current = new URL(location, current);
      assertAllowedUrl(current);
      continue;
    }

    if (!response.ok) throwRakutenPageError(response.status);
    return { html: await response.text(), finalUrl: current.toString() };
  }

  throw new Error("リンクの転送回数が多すぎます");
}

function assertAllowedUrl(url: URL) {
  if (!["https:", "http:"].includes(url.protocol)) throw new Error("httpまたはhttpsのURLを入力してください");
  if (url.username || url.password || (url.port && !["80", "443"].includes(url.port))) throw new Error("認証情報や特殊なポートを含むURLは利用できません");
  const host = url.hostname.toLowerCase();
  const allowed = host === "rakuten.co.jp" || host.endsWith(".rakuten.co.jp") || host === "r10.to" || host.endsWith(".r10.to");
  if (!allowed) throw new Error("楽天ROOM、楽天市場、楽天トラベル、楽天アフィリエイトのURLだけ利用できます");
}

function assertAllowedImageUrl(url: URL) {
  if (url.protocol !== "https:") throw new Error("httpsの商品画像だけ利用できます");
  if (url.username || url.password || url.port) throw new Error("認証情報や特殊なポートを含む画像URLは利用できません");
  const host = url.hostname.toLowerCase();
  const allowed = ["rakuten.co.jp", "r10s.jp", "rakuten.ne.jp"].some((domain) => host === domain || host.endsWith(`.${domain}`));
  if (!allowed) throw new Error("楽天の商品画像だけ利用できます");
}

function throwRakutenPageError(status: number): never {
  if (status === 429) throw new RakutenImportError("楽天の取得上限に達しました。時間をおいて再度お試しください (429)", 429, "RAKUTEN_RATE_LIMIT", status);
  throw new RakutenImportError(`楽天ページを開けませんでした (${status})`, status === 404 ? 422 : 502, "RAKUTEN_PAGE_ERROR", status);
}

function isRakutenRoomUrl(value: string) {
  try {
    const host = new URL(value).hostname.toLowerCase();
    return host === "room.rakuten.co.jp" || host.endsWith(".room.rakuten.co.jp");
  } catch {
    return false;
  }
}

function findEmbeddedRakutenProductUrl(html: string) {
  const expanded = expandEmbeddedUrlText(html);
  const patterns = [
    /https?:\/\/(?:item|books|product|brandavenue)\.rakuten\.co\.jp\/[^\s"'<>\\]+/gi,
    /https?:\/\/hb\.afl\.rakuten\.co\.jp\/[^\s"'<>\\]+/gi,
    /https?:\/\/(?:a\.)?r10\.to\/[^\s"'<>\\]+/gi,
  ];

  for (const pattern of patterns) {
    for (const match of expanded.matchAll(pattern)) {
      const candidate = cleanEmbeddedUrl(match[0]);
      try {
        const url = new URL(candidate);
        assertAllowedUrl(url);
        if (!isRakutenRoomUrl(url.toString())) return url.toString();
      } catch {
        // 壊れた埋め込みURLは次の候補へ進む。
      }
    }
  }
  return "";
}

function expandEmbeddedUrlText(value: string) {
  const decoded = decodeHtml(String(value || ""))
    .replace(/\\u003a/gi, ":")
    .replace(/\\u002f/gi, "/")
    .replace(/\\u0026/gi, "&")
    .replace(/\\\//g, "/");
  const encodedUrls = decoded.match(/https?%3a%2f%2f[^\s"'<>]+/gi) || [];
  const expandedUrls = encodedUrls.map((url) => {
    try {
      return decodeURIComponent(url);
    } catch {
      return "";
    }
  }).filter(Boolean);
  return `${decoded}\n${expandedUrls.join("\n")}`;
}

function cleanEmbeddedUrl(value: string) {
  return decodeHtml(value)
    .replace(/[),.;]+$/g, "")
    .replace(/&amp;/g, "&");
}

function readRoomPageState(html: string): Record<string, any> | null {
  for (const script of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)) {
    const assignment = script[1].match(/\bwindow\.__INITIAL_STATE__\s*=\s*/);
    if (!assignment) continue;
    const source = script[1].slice(assignment.index! + assignment[0].length).trimStart();
    if (source[0] !== "{") continue;
    let depth = 0, quoted = false, escaped = false;
    for (let index = 0; index < source.length; index += 1) {
      const char = source[index];
      if (quoted) {
        if (escaped) escaped = false;
        else if (char === "\\") escaped = true;
        else if (char === '"') quoted = false;
      } else if (char === '"') quoted = true;
      else if (char === "{") depth += 1;
      else if (char === "}" && --depth === 0) {
        try { return JSON.parse(source.slice(0, index + 1)); } catch { break; }
      }
    }
  }
  return null;
}

function roomPostId(value: string) {
  try {
    const url = new URL(value);
    if (!isRakutenRoomUrl(value)) return "";
    const id = url.pathname.split("/").filter(Boolean).at(-1) || "";
    return /^\d{12,20}$/.test(id) ? id : "";
  } catch { return ""; }
}

function normalizeMarketProductUrl(value: unknown) {
  try {
    const url = new URL(String(value || ""));
    assertAllowedUrl(url);
    if (url.port || !["item.rakuten.co.jp", "brandavenue.rakuten.co.jp", "books.rakuten.co.jp", "product.rakuten.co.jp"].includes(url.hostname.toLowerCase()) || url.pathname.split("/").filter(Boolean).length < 2) return "";
    url.protocol = "https:";
    url.hash = "";
    return url.toString();
  } catch { return ""; }
}

function normalizeRakutenImage(value: unknown) {
  try {
    const url = new URL(normalizeImage(value));
    assertAllowedImageUrl(url);
    return url.toString();
  } catch { return ""; }
}

function extractRoomEmbeddedProduct(html: string, roomUrl: string) {
  const id = roomPostId(roomUrl);
  const collect = readRoomPageState(html)?.collectData;
  if (!id || !collect || String(collect.id) !== id || !collect.item || typeof collect.item !== "object" || Array.isArray(collect.item)) return null;
  const item = collect.item;
  const sourceUrl = normalizeMarketProductUrl(item.url || item.itemUrl);
  if (!sourceUrl) throw new RakutenImportError("指定したROOM投稿の楽天商品URLを確認できませんでした", 422, "ROOM_ITEM_URL_INVALID");
  const read = (...values: unknown[]) => values.find((value) => typeof value === "string" && value.trim()) as string || "";
  return {
    name: cleanTitle(read(item.name, item.itemName, item.productName, item.itemTitle)),
    sourceUrl,
    image: normalizeRakutenImage(item.picture?.url || item.mediumImageUrl || item.imageUrl || item.itemImageUrl || item.productImageUrl || item.image),
    price: item.price ?? item.itemPrice ?? "",
    description: read(item.content, item.itemCaption, item.caption, item.description),
    brand: read(item.brand?.name, item.brandName, item.shop?.name, item.shopName),
    category: read(item.genreName, item.categoryName, item.category),
    color: normalizeScalar(item.color),
    material: normalizeScalar(item.material),
    rating: normalizeScalar(item.review_average ?? item.reviewAverage),
    reviewCount: normalizeScalar(item.review_count ?? item.reviewCount),
  };
}

function mergeProductData(primary: Record<string, any>, fallback: Record<string, any>) {
  const merged = { ...primary };
  for (const key of ["name", "description", "category", "image", "price", "brand", "color", "material"]) {
    if (!merged[key] && fallback[key]) merged[key] = fallback[key];
  }
  return merged;
}

function hasUsableProductName(value: unknown) {
  const name = cleanTitle(String(value || ""));
  return Boolean(name)
    && !/^(楽天市場|楽天市場ショッピング|楽天|商品ページ|ROOM)$/i.test(name)
    && !/(?:さん)?のROOM(?:へようこそ)?$/i.test(name);
}

async function searchRakutenProducts(query: string, coordinateBudget = false): Promise<ReturnType<typeof extractSearchResults>> {
  const keyword = cleanTitle(query).slice(0, 80);
  if (!keyword) throw new Error("検索キーワードを入力してください");

  const fromApi = await searchRakutenApi(keyword, coordinateBudget);
  if (fromApi.length) return fromApi;

  const params = coordinateBudget ? "?min=4000&max=6000" : "";
  const url = `https://search.rakuten.co.jp/search/mall/${encodeURIComponent(keyword)}/${params}`;
  const response = await fetchUpstream(url, {
    headers: {
      "User-Agent": "HanakoOPS/1.0 (+https://hdwatana-commits.github.io/hanako-ops/)",
      "Accept-Language": "ja-JP,ja;q=0.9",
      Accept: "text/html,application/xhtml+xml",
    },
  }, 24000);
  if (response.status === 429) throwRakutenPageError(429);
  if (!response.ok) {
    throw new RakutenImportError("楽天の外部検索が利用できません。楽天市場で商品を開き、商品URLから登録できます。", 503, "RAKUTEN_SEARCH_UNAVAILABLE", response.status);
  }
  const html = await response.text();
  const results = extractSearchResults(html, keyword);
  return coordinateBudget && !results.length ? searchRakutenProducts(keyword) : results;
}

async function rakutenItems(params: Record<string, string>) {
  const applicationId = Deno.env.get("RAKUTEN_APP_ID") || Deno.env.get("RAKUTEN_APPLICATION_ID") || "";
  const accessKey = Deno.env.get("RAKUTEN_ACCESS_KEY") || "";
  if (!applicationId || !accessKey) {
    console.warn(JSON.stringify({ operation: "rakuten_api", code: "RAKUTEN_API_NOT_CONFIGURED" }));
    return [];
  }
  const apiUrl = new URL("https://openapi.rakuten.co.jp/ichibams/api/IchibaItem/Search/20260701");
  apiUrl.searchParams.set("applicationId", applicationId);
  for (const [key, value] of Object.entries(params)) apiUrl.searchParams.set(key, value);
  const response = await fetchUpstream(apiUrl, { headers: { accessKey, Accept: "application/json" } }, 6500)
    .catch(() => null);
  if (response?.status === 429) throwRakutenPageError(429);
  if (!response?.ok) {
    console.warn(JSON.stringify({ operation: "rakuten_api", code: "RAKUTEN_API_UNAVAILABLE", upstreamStatus: response?.status }));
    return [];
  }
  const body = await response.json().catch(() => null);
  return (Array.isArray(body?.Items) ? body.Items : []).map((entry: Record<string, any>) => entry?.Item || entry);
}

async function searchRakutenApi(keyword: string, coordinateBudget = false) {
  const params: Record<string, string> = { keyword, hits: "24", sort: "standard", imageFlag: "1", availability: "1" };
  if (coordinateBudget) Object.assign(params, { minPrice: "4000", maxPrice: "6000" });
  const items = await rakutenItems(params);
  return items.map(normalizeSearchItem).filter(Boolean).slice(0, 24);
}

async function fetchRakutenItemByUrl(value: string) {
  const url = new URL(value);
  if (url.hostname.toLowerCase() !== "item.rakuten.co.jp") return null;
  const [shopCode, itemCode] = url.pathname.split("/").filter(Boolean);
  if (!shopCode || !itemCode) return null;
  const [item] = await rakutenItems({ itemCode: `${shopCode}:${itemCode}`, hits: "1", imageFlag: "1" });
  if (!item || normalizeMarketProductUrl(item.itemUrl).split("?")[0].replace(/\/$/, "") !==
      "https://item.rakuten.co.jp/" + shopCode + "/" + itemCode) return null;
  return item ? normalizeSearchItem(item) : null;
}

function normalizeSearchItem(item: Record<string, any>) {
  const name = cleanTitle(String(item?.itemName || item?.name || ""));
  const sourceUrl = String(item?.affiliateUrl || item?.itemUrl || item?.url || "");
  if (!name || !sourceUrl) return null;
  const image = Array.isArray(item?.mediumImageUrls)
    ? String(item.mediumImageUrls[0]?.imageUrl || (typeof item.mediumImageUrls[0] === "string" ? item.mediumImageUrls[0] : "")).replace("?_ex=128x128", "")
    : normalizeImage(item?.image);
  const category = classifyCategory(name, String(item?.genreName || ""));
  const price = formatPrice(item?.itemPrice || item?.price);
  return {
    name,
    price,
    category,
    image,
    hook: createHook(category, name),
    kind: "product",
    shopName: String(item?.shopName || ""),
    details: {
      brand: String(item?.shopName || ""),
      description: cleanTitle(String(item?.caption || "")),
      rating: String(item?.reviewAverage || ""),
      reviewCount: String(item?.reviewCount || ""),
    },
    sourceUrl,
    resolvedUrl: String(item?.itemUrl || item?.url || sourceUrl),
  };
}

function extractSearchResults(html: string, keyword: string) {
  const results = new Map<string, Record<string, any>>();
  for (const node of findJsonLdSearchItems(html)) {
    const normalized = normalizeSearchItem({
      name: node.name,
      itemUrl: node.url,
      image: node.image,
      price: node.offers?.price || node.lowPrice,
      reviewAverage: node.aggregateRating?.ratingValue,
      reviewCount: node.aggregateRating?.reviewCount,
      shopName: node.brand?.name || "",
      caption: node.description || "",
    });
    if (normalized) results.set(normalized.sourceUrl.split("?")[0], normalized);
  }

  // Keep the price inside the matching product card, never a neighbouring listing.
  for (const card of html.split(/<div\b[^>]*\bclass=["'][^"']*\bsearchresultitem\b[^"']*["'][^>]*>/i).slice(1)) {
    const link = card.match(/<a\b[^>]*href=["'](https:\/\/item\.rakuten\.co\.jp\/[^"']+)["'][^>]*>\s*(<img\b[^>]*>)/i);
    if (!link) continue;
    const url = normalizeMarketProductUrl(decodeHtml(link[1])).split("?")[0];
    if (!url || results.has(url)) continue;
    const image = normalizeRakutenImage(getAttr(link[2], "src") || getAttr(link[2], "data-src"));
    const price = card.match(/\bdata-price=["'](\d+)["']/i)?.[1];
    const item = normalizeSearchItem({ name: getAttr(link[2], "alt"), itemUrl: url, price, image });
    if (item && image) results.set(url, item);
    if (results.size >= 24) break;
  }

  const itemLinks = [...html.matchAll(/<a[^>]+href=["']([^"']*item\.rakuten\.co\.jp[^"']+)["'][^>]*>([\s\S]{0,1800}?)<\/a>/gi)];
  for (const match of itemLinks) {
    const url = decodeHtml(match[1]).split("?")[0];
    if (results.has(url)) continue;
    const block = match[0];
    const name = cleanTitle(
      getAttr(block, "title")
      || block.match(/alt=["']([^"']{8,})["']/i)?.[1]
      || block.replace(/<[^>]+>/g, " "),
    );
    if (!name || name.length < 4 || !keyword.split(/\s+/).some((word) => name.includes(word))) continue;
    const image = getAttr(block, "src") || getAttr(block, "data-src");
    const category = classifyCategory(name);
    results.set(url, {
      name,
      price: "",
      category,
      image,
      hook: createHook(category, name),
      kind: "product",
      shopName: "",
      details: {},
      sourceUrl: url,
    });
    if (results.size >= 24) break;
  }

  return [...results.values()].slice(0, 24);
}

function findJsonLdSearchItems(html: string) {
  const items: Record<string, any>[] = [];
  const scripts = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const match of scripts) {
    try {
      const root = JSON.parse(decodeHtml(match[1].trim()));
      collectSearchItems(root, items);
    } catch {
      // 検索結果ページ内の壊れたJSON-LDは無視する。
    }
  }
  return items;
}

function collectSearchItems(value: unknown, items: Record<string, any>[]) {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    value.forEach((item) => collectSearchItems(item, items));
    return;
  }
  const node = value as Record<string, any>;
  const types = Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]];
  const normalizedTypes = types.map((type) => String(type || "").toLowerCase());
  if (normalizedTypes.includes("product") && node.name && node.url) items.push(node);
  if (Array.isArray(node.itemListElement)) node.itemListElement.forEach((item) => collectSearchItems(item.item || item, items));
  Object.values(node).forEach((child) => {
    if (items.length < 20 && child && typeof child === "object") collectSearchItems(child, items);
  });
}

function getAttr(html: string, attr: string) {
  return decodeHtml(html.match(new RegExp(`${attr}=["']([^"']+)["']`, "i"))?.[1] || "");
}

function isRakutenTravelUrl(value: string) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    return host === "travel.rakuten.co.jp" || host.endsWith(".travel.rakuten.co.jp");
  } catch {
    return false;
  }
}

function extractProduct(html: string, isTravel = false) {
  const jsonLdProduct = isTravel ? findJsonLdTravel(html) : findJsonLdProduct(html);
  const offers = jsonLdProduct?.offers || jsonLdProduct?.makesOffer;
  const offer = Array.isArray(offers) ? offers[0] : offers;
  const address = jsonLdProduct?.address;
  const location = typeof address === "string"
    ? address
    : [address?.addressRegion, address?.addressLocality].filter(Boolean).join(" ");
  const aggregateRating = jsonLdProduct?.aggregateRating || {};
  const brand = typeof jsonLdProduct?.brand === "string" ? jsonLdProduct.brand : jsonLdProduct?.brand?.name;
  return {
    name: jsonLdProduct?.name || getMeta(html, "og:title") || getMeta(html, "twitter:title") || getTitle(html),
    description: jsonLdProduct?.description || getMeta(html, "og:description"),
    category: jsonLdProduct?.category || "",
    image: normalizeImage(jsonLdProduct?.image) || getMeta(html, "og:image") || getMeta(html, "twitter:image"),
    price: offer?.price || offer?.lowPrice || getMeta(html, "product:price:amount"),
    location,
    rating: aggregateRating.ratingValue || getMeta(html, "rating") || findTextValue(html, ["ratingValue", "reviewAverage"]),
    reviewCount: aggregateRating.reviewCount || aggregateRating.ratingCount || findTextValue(html, ["reviewCount", "ratingCount"]),
    checkin: normalizeTime(jsonLdProduct?.checkinTime || findTextValue(html, ["checkinTime", "checkIn"])),
    checkout: normalizeTime(jsonLdProduct?.checkoutTime || findTextValue(html, ["checkoutTime", "checkOut"])),
    amenities: normalizeAmenities(jsonLdProduct?.amenityFeature),
    brand: brand || getMeta(html, "product:brand") || "",
    color: normalizeScalar(jsonLdProduct?.color),
    material: normalizeScalar(jsonLdProduct?.material),
  };
}

function normalizeScalar(value: unknown) {
  if (Array.isArray(value)) return value.map((item) => String(item || "")).filter(Boolean).join("・");
  if (value && typeof value === "object") return String((value as Record<string, unknown>).name || "");
  return String(value || "").trim();
}

function findTextValue(html: string, keys: string[]) {
  for (const key of keys) {
    const pattern = new RegExp(`["']${key}["']\\s*:\\s*["']([^"']+)["']`, "i");
    const found = html.match(pattern)?.[1];
    if (found) return decodeHtml(found);
  }
  return "";
}

function normalizeTime(value: unknown) {
  const text = String(value || "").trim();
  const match = text.match(/(?:T|\s)?(\d{1,2}:\d{2})/);
  return match?.[1] || text.slice(0, 20);
}

function normalizeAmenities(value: unknown): string[] {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  return list
    .map((item) => typeof item === "string" ? item : String((item as Record<string, unknown>)?.name || ""))
    .map((item) => cleanTitle(item))
    .filter(Boolean)
    .slice(0, 8);
}

function findJsonLdProduct(html: string) {
  return findJsonLdNode(html, ["product"]);
}

function findJsonLdTravel(html: string) {
  return findJsonLdNode(html, ["hotel", "lodgingbusiness", "resort", "bedandbreakfast", "accommodation"]);
}

function findJsonLdNode(html: string, acceptedTypes: string[]) {
  const scripts = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const match of scripts) {
    try {
      const root = JSON.parse(decodeHtml(match[1].trim()));
      const product = findSchemaNode(root, acceptedTypes);
      if (product) return product;
    } catch {
      // 壊れたJSON-LDは次の候補へ進む。
    }
  }
  return null;
}

function findSchemaNode(value: unknown, acceptedTypes: string[]): Record<string, any> | null {
  if (!value || typeof value !== "object") return null;
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findSchemaNode(item, acceptedTypes);
      if (found) return found;
    }
    return null;
  }

  const node = value as Record<string, any>;
  const types = Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]];
  if (types.some((type) => acceptedTypes.includes(String(type).toLowerCase()))) return node;
  for (const child of Object.values(node)) {
    const found = findSchemaNode(child, acceptedTypes);
    if (found) return found;
  }
  return null;
}

function getMeta(html: string, key: string) {
  const tags = html.match(/<meta\s+[^>]*>/gi) || [];
  for (const tag of tags) {
    const attrs = Object.fromEntries(
      [...tag.matchAll(/([:\w-]+)\s*=\s*["']([^"']*)["']/g)].map((match) => [match[1].toLowerCase(), decodeHtml(match[2])]),
    );
    if (attrs.property === key || attrs.name === key) return attrs.content || "";
  }
  return "";
}

function getTitle(html: string) {
  return decodeHtml(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "");
}

function normalizeImage(image: unknown): string {
  if (typeof image === "string") return image;
  if (Array.isArray(image)) return normalizeImage(image[0]);
  if (image && typeof image === "object") return String((image as Record<string, unknown>).url || "");
  return "";
}

function classifyCategory(title: string, category = "") {
  const classify = (value: string) => {
    // Styling words must not become product nouns (off-shoulder is not a bag,
    // shirring is not a ring). Attached shorts do not change a skirt's type.
    const text = String(value || "").normalize("NFKC").replace(/(?:オフ|ドロップ|ワン|オープン|カットアウト)\s*ショルダー|シャーリング|レイヤリング/gu, " ");
    if (/スカート/.test(text) && /インナーパンツ|パンツ(?:付|つき)|スカパン/.test(text)) return "スカート";
    if (/パンプス|サンダル|スニーカー|ブーツ|シューズ|ローファー/.test(text) && !/靴下|ソックス/.test(text)) return "シューズ";
    if (/スーツ|フォーマル|礼服|喪服/.test(text) && !/バッグ|鞄|ワンピ|ドレス|スカート/.test(text)) return "スーツ・フォーマル";
    const rules: [string, RegExp][] = [
      ["マタニティ", /マタニティ|授乳服/], ["ランジェリー", /ブラジャー|ショーツ|ランジェリー|補正下着|ナイトブラ/],
      ["水着・水際", /水着|ラッシュガード|ビキニ|スイムウェア/], ["ルームウェア", /ルームウェア|パジャマ|部屋着/],
      ["浴衣", /浴衣|ゆかた|甚平/], ["レインウェア", /レインコート|レインウェア|雨具/],
      ["スポーツウェア", /スポーツウェア|ヨガウェア|トレーニングウェア/], ["ブライダル", /ブライダル|ウェディング|花嫁/],
      ["セットアップ", /セットアップ/],
      ["オールインワン", /オールインワン|サロペット|ジャンプスーツ/], ["ワンピース", /ワンピ|ドレス|チュニック|ジャンパースカート/],
      ["カーディガン", /カーディガン|ボレロ/], ["アウター", /コート|ジャケット|ブルゾン|アウター|パーカー/],
      ["スカート", /スカート|スカパン/], ["デニム", /デニム|ジーンズ|ジーパン/], ["パンツ", /パンツ|ズボン|スラックス|キュロット/],
      ["バッグ", /バッグ|鞄|トート|ショルダーバッグ|リュック|ポーチ/], ["シューズ", /靴(?!下)/],
      ["財布", /財布|ウォレット|カードケース/], ["帽子", /帽子|キャップ|ハット|ベレー/], ["ヘアアクセサリー", /ヘアクリップ|バレッタ|シュシュ|カチューシャ|ヘアアクセ/],
      ["腕時計", /腕時計|ウォッチ/], ["ストール・マフラー", /ストール|マフラー|スカーフ/], ["ベルト", /ベルト/],
      ["サングラス", /サングラス|眼鏡|メガネ/], ["レッグウェア", /タイツ|靴下|ソックス|レギンス/], ["傘", /傘|日傘/],
      ["アクセサリー", /ピアス|イヤリング|ネックレス|指輪|リング|アクセサリ|ブレスレット|バングル/],
      ["ニット", /ニット|セーター/], ["インナー", /インナー|ペチコート|肌着/], ["トップス", /ブラウス|シャツ|カットソー|Tシャツ|トップス|ベスト|キャミソール/],
    ];
    return rules.find(([, pattern]) => pattern.test(text))?.[0] || "";
  };
  // Descriptions often advertise other garments. Only use the declared category
  // if the actual item title contains no clothing noun.
  return classify(title) || classify(category) || "トップス";
}

function createHook(category: string, name: string) {
  const hooks: Record<string, string> = {
    トップス: "甘めコーデにもきれいめコーデにも合わせやすそう",
    アウター: "羽織るだけで全体を整えやすく、季節の変わり目にも頼れそう",
    ワンピース: "一枚で大人ガーリーな雰囲気を作りやすそう",
    スカート: "トップスを変えて着回しやすく、通学にも使いやすそう",
    パンツ: "甘めトップスを大人っぽく整えながら、きれいめにも使いやすそう",
    バッグ: "普段のコーデに可愛さを足しつつ、きれいめにも合わせやすそう",
    シューズ: "足元から甘めきれいめに整えやすそう",
    アクセサリー: "さりげなく華やかさを足せて、毎日のコーデに使いやすそう",
  };
  const baseCategory = ({ ニット: "トップス", カーディガン: "アウター", デニム: "パンツ", オールインワン: "ワンピース" } as Record<string, string>)[category] || category;
  return `${hooks[baseCategory] || hooks["トップス"]}（${cleanTitle(name).slice(0, 24)}）`;
}

function createTravelHook(product: Record<string, any>) {
  const location = String(product.location || "").trim();
  const description = cleanTitle(String(product.description || ""));
  if (location) return `${location}で、女子旅や週末旅行の候補として比較したい宿`;
  if (description) return `${description.slice(0, 54)}${description.length > 54 ? "…" : ""}`;
  return "客室・食事・アクセスを比べて、女子旅の候補として検討したい宿";
}

function formatPrice(value: unknown) {
  const amount = Number(String(value || "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(amount) && amount > 0 ? `${Math.round(amount).toLocaleString("ja-JP")}円` : "";
}

function cleanTitle(value: string) {
  return decodeHtml(String(value || ""))
    .replace(/\s*[|｜]\s*楽天市場.*$/i, "")
    .replace(/\s*[|｜]\s*楽天トラベル.*$/i, "")
    .replace(/\s*[-–]\s*楽天.*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeHtml(value: string) {
  return String(value || "")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)));
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
  });
}
