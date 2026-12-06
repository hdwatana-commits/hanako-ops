(() => {
"use strict";
let roomMorningRequestId = 0;
let roomMorningPreview = "";
let roomMorningEnabled = false;
const roomMorningToggle = document.querySelector("#toggleRoomMorning");

function clearRoomMorningPreview() {
  if (roomMorningPreview) URL.revokeObjectURL(roomMorningPreview);
  roomMorningPreview = "";
}

async function refreshRoomMorningDraft() {
  const message = document.querySelector("#roomMorningMessage");
  const content = document.querySelector("#roomMorningContent");
  if (!message || !content) return;
  const requestId = ++roomMorningRequestId;
  const owner = cloudSync.user?.id || "";
  const current = () => requestId === roomMorningRequestId && cloudSync.user?.id === owner;
  clearRoomMorningPreview();
  if (roomMorningToggle) roomMorningToggle.hidden = true;
  content.replaceChildren();
  if (!owner || !cloudSync.signedIn) {
    message.textContent = "同期ログイン後に確認できます。";
    return;
  }
  message.textContent = "朝コーデを確認しています…";
  try {
    const today = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);
    const ownerFilter = encodeURIComponent(owner);
    const [response, settings] = await Promise.all([
      cloudSync.authorizedFetch(`/rest/v1/hanako_room_morning_drafts?select=local_date,status,reason,caption,products,image_path,created_at&user_id=eq.${ownerFilter}&local_date=eq.${today}&limit=1`),
      cloudSync.authorizedFetch(`/rest/v1/hanako_room_morning_settings?select=enabled&user_id=eq.${ownerFilter}&limit=1`),
    ]);
    const [[draft], [setting]] = await Promise.all([response.json(), settings.json()]);
    if (!current()) return;
    roomMorningEnabled = setting?.enabled === true;
    if (roomMorningToggle) {
      roomMorningToggle.textContent = roomMorningEnabled ? "毎朝の作成をオフ" : "毎朝の作成をオン";
      roomMorningToggle.hidden = false;
    }
    if (!draft) {
      message.textContent = roomMorningEnabled ? "今日の下書きはまだありません。" : "毎朝の下書き作成はオフです。";
      return;
    }
    const reasons = {
      room_source_unverified: "ハナのROOMの商品一覧を確認できませんでした。",
      no_verified_publication_time: "商品が投稿された時刻を確認できませんでした。",
      latest_product_unavailable: "最新商品が購入できないか、情報を確認できませんでした。",
      registered_photo_unavailable: "「コーデ」で既定にした本人写真を確認できませんでした。",
      coordinating_product_unavailable: "登録商品から、合わせる商品の候補を確認できませんでした。",
      main_product_image_unavailable: "最新商品の画像を確認できませんでした。",
      room_draft_failed: "朝コーデの作成を完了できませんでした。用意できた下書きは以下から使えます。",
    };
    const stillRunning = Date.now() - Date.parse(draft.created_at) < 5 * 60_000;
    message.textContent = draft.status === "ready" ? "今日の下書きができました。楽天ROOMでの投稿は手動です。"
      : draft.status === "processing" ? (stillRunning ? "着用イメージを準備しています。" : "今日の画像を確認できません。用意できた下書きは以下から使えます。")
      : reasons[draft.reason] || "確認が必要なため、今日の作成を保留しました。";
    if (Array.isArray(draft.products) && draft.products.length) {
      const list = document.createElement("ul");
      draft.products.forEach((product, i) => {
        const li = document.createElement("li");
        const title = (i ? "タグ候補：" : "主役：") + String(product?.name || "");
        const href = safeHttpUrl(product?.roomUrl || product?.productUrl || "");
        if (href) {
          const link = document.createElement("a");
          link.href = href;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = title;
          li.append(link);
        } else li.textContent = title;
        list.append(li);
      });
      content.append(list);
    }
    if (draft.caption) {
      const copy = document.createElement("button");
      copy.type = "button";
      copy.textContent = "紹介文をコピー";
      const caption = document.createElement("pre");
      caption.className = "calendar-copy";
      caption.style.whiteSpace = "pre-wrap";
      caption.textContent = draft.caption;
      copy.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(draft.caption);
          showToast("紹介文をコピーしました");
        } catch {
          showToast("本文を選択してコピーしてください");
        }
      });
      content.append(caption, copy);
    }
    if (draft.status === "ready" && draft.image_path === `${owner}/room-drafts/${today}.jpg`) {
      const blob = await cloudSync.downloadPrivateImage(draft.image_path);
      if (!current()) return;
      roomMorningPreview = URL.createObjectURL(blob);
      const figure = document.createElement("figure");
      const image = document.createElement("img");
      image.src = roomMorningPreview;
      image.alt = "AIで作成した着用イメージ";
      image.style.maxWidth = "100%";
      image.style.width = "22rem";
      const label = document.createElement("figcaption");
      label.textContent = "AI着用イメージ（実際の着用写真ではありません）。タグは実際の写真に写る商品に絞ってください。";
      const link = document.createElement("a");
      link.href = roomMorningPreview;
      link.download = `着用イメージ-${today}.jpg`;
      link.textContent = "画像を保存";
      figure.append(image, label, link);
      content.append(figure);
    }
  } catch {
    if (current()) message.textContent = "朝コーデを読み込めませんでした。設定または同期を確認してください。";
  }
}

document.querySelector("#refreshRoomMorning")?.addEventListener("click", refreshRoomMorningDraft);
roomMorningToggle?.addEventListener("click", async () => {
  const owner = cloudSync.user?.id;
  if (!owner || !cloudSync.signedIn) return;
  const enabled = !roomMorningEnabled;
  if (enabled && !window.confirm("ハナコOPSに登録した既定の本人写真をOpenAIの画像生成APIで使用します。毎朝最大1枚の画像生成料金がかかります。有効にしますか？")) return;
  roomMorningToggle.disabled = true;
  try {
    await cloudSync.authorizedFetch("/rest/v1/hanako_room_morning_settings?on_conflict=user_id", {
      method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ user_id: owner, enabled }),
    });
    if (cloudSync.user?.id === owner) await refreshRoomMorningDraft();
  } catch {
    showToast("朝コーデの設定を保存できませんでした");
  } finally {
    roomMorningToggle.disabled = false;
  }
});

const calendar = document.querySelector("#calendar");
const account = document.querySelector("#syncAccountState");
if (calendar) {
  new MutationObserver(() => {
    if (calendar.classList.contains("active")) refreshRoomMorningDraft();
  }).observe(calendar, { attributes: true, attributeFilter: ["class"] });
}
if (account) {
  new MutationObserver(() => {
    if (account.hidden || calendar?.classList.contains("active")) refreshRoomMorningDraft();
  }).observe(account, { attributes: true, attributeFilter: ["hidden"] });
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && calendar?.classList.contains("active")) refreshRoomMorningDraft();
});
if (calendar?.classList.contains("active")) refreshRoomMorningDraft();

})();
