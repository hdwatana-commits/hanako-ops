const APP_VERSION = (() => {
  try {
    return new URL(document.currentScript?.src || location.href).searchParams.get("v") || "開発版";
  } catch {
    return "開発版";
  }
})();

const COORDINATE_PHOTO_LIMIT = 6;
const COORDINATE_PRODUCT_COPY_LIMIT = 40;
const ROOM_SIGNATURE_LOGO_PATH = "icons/fashion-hanako-kawaisa-lab-logo.svg";

const defaultProfile = `毎日おしゃれ研究家のハナコです
大人ガーリー＆甘めきれいめコーデを研究中

👗 きれいめ可愛い着回し
🛍 楽天ROOMで高見えアイテム発掘
🌍 海外旅行好き｜95か国を旅して世界の可愛いを発掘
🎀 気分が上がる可愛いもの記録

※ROOMリンクはアフィリエイトを含みます
愛用品・推し服はこちら👇`;

const starterProducts = [
  {
    id: createId(),
    name: "高見えフリルブラウス",
    url: "",
    category: "トップス",
    price: "3,000円台",
    hook: "甘めだけどジャケット合わせで通勤にも使える",
  },
  {
    id: createId(),
    name: "細見えマーメイドスカート",
    url: "",
    category: "スカート",
    price: "4,000円台",
    hook: "腰まわりがすっきり見えて大人ガーリーに寄せやすい",
  },
  {
    id: createId(),
    name: "淡色ミニショルダー",
    url: "",
    category: "バッグ",
    price: "2,000円台",
    hook: "白ワンピにもデニムにも合わせやすい万能小物",
  },
];

let hasMeaningfulLocalData = Boolean(localStorage.getItem("hanako-room-ops"));
const state = loadState();
state.updatedAt ||= new Date().toISOString();
state.roomQueue ||= [];
state.appearance ||= { avatarTheme: "original" };
restoreCoordinatePhotoSelection(state);
ensureOpsState(state);

const avatarThemes = {
  custom: {
    avatar: "icons/hanako-avatar.jpg",
    icon: "icons/icon-192.png",
    manifest: "manifest.webmanifest",
    label: "自作アイコン",
  },
  original: {
    avatar: "icons/hanako-avatar.jpg",
    icon: "icons/icon-192.png",
    manifest: "manifest.webmanifest",
    label: "リボンピンク",
  },
  cafe: {
    avatar: "icons/hanako-avatar-cafe.png",
    icon: "icons/icon-cafe-192.png",
    manifest: "manifest-cafe.webmanifest",
    label: "カフェローズ",
  },
  chic: {
    avatar: "icons/hanako-avatar-chic.png",
    icon: "icons/icon-chic-192.png",
    manifest: "manifest-chic.webmanifest",
    label: "モノトーン",
  },
  lavender: {
    avatar: "icons/hanako-avatar-lavender.png",
    icon: "icons/icon-lavender-192.png",
    manifest: "manifest-lavender.webmanifest",
    label: "ラベンダー",
  },
  mint: {
    avatar: "icons/hanako-avatar-mint.png",
    icon: "icons/icon-mint-192.png",
    manifest: "manifest-mint.webmanifest",
    label: "ミントおでかけ",
  },
  navy: {
    avatar: "icons/hanako-avatar-navy.png",
    icon: "icons/icon-navy-192.png",
    manifest: "manifest-navy.webmanifest",
    label: "ネイビー上品",
  },
  strawberry: {
    avatar: "icons/hanako-avatar-strawberry.png",
    icon: "icons/icon-strawberry-192.png",
    manifest: "manifest-strawberry.webmanifest",
    label: "いちごピーチ",
  },
  lemon: {
    avatar: "icons/hanako-avatar-lemon.png",
    icon: "icons/icon-lemon-192.png",
    manifest: "manifest-lemon.webmanifest",
    label: "レモンクリーム",
  },
  aqua: {
    avatar: "icons/hanako-avatar-aqua.png",
    icon: "icons/icon-aqua-192.png",
    manifest: "manifest-aqua.webmanifest",
    label: "アクアリボン",
  },
  classic: {
    avatar: "icons/hanako-avatar-classic.png",
    icon: "icons/icon-classic-192.png",
    manifest: "manifest-classic.webmanifest",
    label: "クラシックローズ",
  },
  office: {
    avatar: "icons/hanako-avatar-office.png",
    icon: "icons/icon-office-192.png",
    manifest: "manifest-office.webmanifest",
    label: "きれいめOL",
  },
  oshikatsu: {
    avatar: "icons/hanako-avatar-oshikatsu.png",
    icon: "icons/icon-oshikatsu-192.png",
    manifest: "manifest-oshikatsu.webmanifest",
    label: "推し活ガール",
  },
  campus: { avatar: "icons/hanako-avatar-campus.png", icon: "icons/icon-campus-192.png", manifest: "manifest-campus.webmanifest", label: "キャンパスプレッピー" },
  rainy: { avatar: "icons/hanako-avatar-rainy.png", icon: "icons/icon-rainy-192.png", manifest: "manifest-rainy.webmanifest", label: "雨の日ブルー" },
  sakura: { avatar: "icons/hanako-avatar-sakura.png", icon: "icons/icon-sakura-192.png", manifest: "manifest-sakura.webmanifest", label: "桜ピクニック" },
  marine: { avatar: "icons/hanako-avatar-marine.png", icon: "icons/icon-marine-192.png", manifest: "manifest-marine.webmanifest", label: "マリンリボン" },
  autumn: { avatar: "icons/hanako-avatar-autumn.png", icon: "icons/icon-autumn-192.png", manifest: "manifest-autumn.webmanifest", label: "秋色ブック" },
  winter: { avatar: "icons/hanako-avatar-winter.png", icon: "icons/icon-winter-192.png", manifest: "manifest-winter.webmanifest", label: "冬ふわピンク" },
  beauty: { avatar: "icons/hanako-avatar-beauty.png", icon: "icons/icon-beauty-192.png", manifest: "manifest-beauty.webmanifest", label: "ビューティーローズ" },
  travelgirl: { avatar: "icons/hanako-avatar-travelgirl.png", icon: "icons/icon-travelgirl-192.png", manifest: "manifest-travelgirl.webmanifest", label: "旅するハナコ" },
  sporty: { avatar: "icons/hanako-avatar-sporty.png", icon: "icons/icon-sporty-192.png", manifest: "manifest-sporty.webmanifest", label: "スポーティー" },
  evening: { avatar: "icons/hanako-avatar-evening.png", icon: "icons/icon-evening-192.png", manifest: "manifest-evening.webmanifest", label: "ナイトエレガント" },
  chocolate: { avatar: "icons/hanako-avatar-chocolate.png", icon: "icons/icon-chocolate-192.png", manifest: "manifest-chocolate.webmanifest", label: "チョコブラウン" },
  florist: { avatar: "icons/hanako-avatar-florist.png", icon: "icons/icon-florist-192.png", manifest: "manifest-florist.webmanifest", label: "フラワーショップ" },
  music: { avatar: "icons/hanako-avatar-music.png", icon: "icons/icon-music-192.png", manifest: "manifest-music.webmanifest", label: "ミュージック" },
  denim: { avatar: "icons/hanako-avatar-denim.png", icon: "icons/icon-denim-192.png", manifest: "manifest-denim.webmanifest", label: "デニム休日" },
  museum: { avatar: "icons/hanako-avatar-museum.png", icon: "icons/icon-museum-192.png", manifest: "manifest-museum.webmanifest", label: "ミュージアム" },
  bakery: { avatar: "icons/hanako-avatar-bakery.png", icon: "icons/icon-bakery-192.png", manifest: "manifest-bakery.webmanifest", label: "ベーカリー" },
  resort: { avatar: "icons/hanako-avatar-resort.png", icon: "icons/icon-resort-192.png", manifest: "manifest-resort.webmanifest", label: "リゾート" },
  studynight: { avatar: "icons/hanako-avatar-studynight.png", icon: "icons/icon-studynight-192.png", manifest: "manifest-studynight.webmanifest", label: "お勉強ナイト" },
  wamodern: { avatar: "icons/hanako-avatar-wamodern.png", icon: "icons/icon-wamodern-192.png", manifest: "manifest-wamodern.webmanifest", label: "和モダン" },
  holiday: { avatar: "icons/hanako-avatar-holiday.png", icon: "icons/icon-holiday-192.png", manifest: "manifest-holiday.webmanifest", label: "ホリデー" },
  parisienne: { avatar: "icons/hanako-avatar-parisienne.png", icon: "icons/icon-parisienne-192.png", manifest: "manifest-parisienne.webmanifest", label: "パリジェンヌ" },
  picnic: { avatar: "icons/hanako-avatar-picnic.png", icon: "icons/icon-picnic-192.png", manifest: "manifest-picnic.webmanifest", label: "ピクニック" },
  balletcore: { avatar: "icons/hanako-avatar-balletcore.png", icon: "icons/icon-balletcore-192.png", manifest: "manifest-balletcore.webmanifest", label: "バレエコア" },
  cinema: { avatar: "icons/hanako-avatar-cinema.png", icon: "icons/icon-cinema-192.png", manifest: "manifest-cinema.webmanifest", label: "映画館" },
  ceramics: { avatar: "icons/hanako-avatar-ceramics.png", icon: "icons/icon-ceramics-192.png", manifest: "manifest-ceramics.webmanifest", label: "陶芸アトリエ" },
  gardening: { avatar: "icons/hanako-avatar-gardening.png", icon: "icons/icon-gardening-192.png", manifest: "manifest-gardening.webmanifest", label: "お花ガーデン" },
  library: { avatar: "icons/hanako-avatar-library.png", icon: "icons/icon-library-192.png", manifest: "manifest-library.webmanifest", label: "図書館" },
  seaside: { avatar: "icons/hanako-avatar-seaside.png", icon: "icons/icon-seaside-192.png", manifest: "manifest-seaside.webmanifest", label: "海辺のお嬢さん" },
  nightout: { avatar: "icons/hanako-avatar-nightout.png", icon: "icons/icon-nightout-192.png", manifest: "manifest-nightout.webmanifest", label: "夜のおでかけ" },
  ribbonlady: { avatar: "icons/hanako-avatar-ribbonlady.png", icon: "icons/icon-ribbonlady-192.png", manifest: "manifest-ribbonlady.webmanifest", label: "リボンレディ" },
  royalgala: { avatar: "icons/hanako-avatar-royalgala.png", icon: "icons/icon-royalgala-192.png", manifest: "manifest-royalgala.webmanifest", label: "ロイヤルガラ" },
  yozakura: { avatar: "icons/hanako-avatar-yozakura.png", icon: "icons/icon-yozakura-192.png", manifest: "manifest-yozakura.webmanifest", label: "夜桜スペシャル" },
  moonlight: { avatar: "icons/hanako-avatar-moonlight.png", icon: "icons/icon-moonlight-192.png", manifest: "manifest-moonlight.webmanifest", label: "月夜のプリンセス" },
  anniversaryrose: { avatar: "icons/hanako-avatar-anniversaryrose.png", icon: "icons/icon-anniversaryrose-192.png", manifest: "manifest-anniversaryrose.webmanifest", label: "記念日ローズ" },
  jewelprincess: { avatar: "icons/hanako-avatar-jewelprincess.png", icon: "icons/icon-jewelprincess-192.png", manifest: "manifest-jewelprincess.webmanifest", label: "宝石箱プリンセス" },
  perfume: {
    avatar: "icons/hanako-avatar-perfume.png",
    icon: "icons/icon-perfume-192.png",
    manifest: "manifest-perfume.webmanifest",
    label: "リボン香水",
  },
  closet: {
    avatar: "icons/hanako-avatar-closet.png",
    icon: "icons/icon-closet-192.png",
    manifest: "manifest-closet.webmanifest",
    label: "クローゼット",
  },
  shopping: {
    avatar: "icons/hanako-avatar-shopping.png",
    icon: "icons/icon-shopping-192.png",
    manifest: "manifest-shopping.webmanifest",
    label: "お買い物バッグ",
  },
  mirror: {
    avatar: "icons/hanako-avatar-mirror.png",
    icon: "icons/icon-mirror-192.png",
    manifest: "manifest-mirror.webmanifest",
    label: "花と手鏡",
  },
  notebook: {
    avatar: "icons/hanako-avatar-notebook.png",
    icon: "icons/icon-notebook-192.png",
    manifest: "manifest-notebook.webmanifest",
    label: "コーデノート",
  },
  heels: { avatar: "icons/hanako-avatar-heels.png", icon: "icons/icon-heels-192.png", manifest: "manifest-heels.webmanifest", label: "リボンパンプス" },
  jewelry: { avatar: "icons/hanako-avatar-jewelry.png", icon: "icons/icon-jewelry-192.png", manifest: "manifest-jewelry.webmanifest", label: "ジュエリーボックス" },
  teatime: { avatar: "icons/hanako-avatar-teatime.png", icon: "icons/icon-teatime-192.png", manifest: "manifest-teatime.webmanifest", label: "アフタヌーンティー" },
  bouquet: { avatar: "icons/hanako-avatar-bouquet.png", icon: "icons/icon-bouquet-192.png", manifest: "manifest-bouquet.webmanifest", label: "ピンクブーケ" },
  smartphone: { avatar: "icons/hanako-avatar-smartphone.png", icon: "icons/icon-smartphone-192.png", manifest: "manifest-smartphone.webmanifest", label: "投稿プランナー" },
  parasol: { avatar: "icons/hanako-avatar-parasol.png", icon: "icons/icon-parasol-192.png", manifest: "manifest-parasol.webmanifest", label: "レース日傘" },
  sewing: { avatar: "icons/hanako-avatar-sewing.png", icon: "icons/icon-sewing-192.png", manifest: "manifest-sewing.webmanifest", label: "ソーイングバスケット" },
  camera: { avatar: "icons/hanako-avatar-camera.png", icon: "icons/icon-camera-192.png", manifest: "manifest-camera.webmanifest", label: "リボンカメラ" },
  sunhat: { avatar: "icons/hanako-avatar-sunhat.png", icon: "icons/icon-sunhat-192.png", manifest: "manifest-sunhat.webmanifest", label: "夏のおでかけ" },
  dessert: { avatar: "icons/hanako-avatar-dessert.png", icon: "icons/icon-dessert-192.png", manifest: "manifest-dessert.webmanifest", label: "いちごケーキ" },
  vanitytray: { avatar: "icons/hanako-avatar-vanitytray.png", icon: "icons/icon-vanitytray-192.png", manifest: "manifest-vanitytray.webmanifest", label: "コスメトレー" },
  maryjanes: { avatar: "icons/hanako-avatar-maryjanes.png", icon: "icons/icon-maryjanes-192.png", manifest: "manifest-maryjanes.webmanifest", label: "メリージェーン" },
  ribboncardigan: { avatar: "icons/hanako-avatar-ribboncardigan.png", icon: "icons/icon-ribboncardigan-192.png", manifest: "manifest-ribboncardigan.webmanifest", label: "リボンカーデ" },
  cafeplate: { avatar: "icons/hanako-avatar-cafeplate.png", icon: "icons/icon-cafeplate-192.png", manifest: "manifest-cafeplate.webmanifest", label: "カフェプレート" },
  charmbracelet: { avatar: "icons/hanako-avatar-charmbracelet.png", icon: "icons/icon-charmbracelet-192.png", manifest: "manifest-charmbracelet.webmanifest", label: "チャームブレス" },
  colorpalette: { avatar: "icons/hanako-avatar-colorpalette.png", icon: "icons/icon-colorpalette-192.png", manifest: "manifest-colorpalette.webmanifest", label: "色合わせ先生" },
  wardrobeaudit: { avatar: "icons/hanako-avatar-wardrobeaudit.png", icon: "icons/icon-wardrobeaudit-192.png", manifest: "manifest-wardrobeaudit.webmanifest", label: "クローゼット診断" },
  fitcheck: { avatar: "icons/hanako-avatar-fitcheck.png", icon: "icons/icon-fitcheck-192.png", manifest: "manifest-fitcheck.webmanifest", label: "着やせチェック" },
  shoeclinic: { avatar: "icons/hanako-avatar-shoeclinic.png", icon: "icons/icon-shoeclinic-192.png", manifest: "manifest-shoeclinic.webmanifest", label: "靴選び先生" },
  accessorylab: { avatar: "icons/hanako-avatar-accessorylab.png", icon: "icons/icon-accessorylab-192.png", manifest: "manifest-accessorylab.webmanifest", label: "小物研究室" },
  salehunter: { avatar: "icons/hanako-avatar-salehunter.png", icon: "icons/icon-salehunter-192.png", manifest: "manifest-salehunter.webmanifest", label: "セール発掘隊" },
  layering: { avatar: "icons/hanako-avatar-layering.png", icon: "icons/icon-layering-192.png", manifest: "manifest-layering.webmanifest", label: "重ね着先生" },
  formalguest: { avatar: "icons/hanako-avatar-formalguest.png", icon: "icons/icon-formalguest-192.png", manifest: "manifest-formalguest.webmanifest", label: "お呼ばれハナコ" },
  streetstyle: { avatar: "icons/hanako-avatar-streetstyle.png", icon: "icons/icon-streetstyle-192.png", manifest: "manifest-streetstyle.webmanifest", label: "街角スナップ" },
  creatorstudio: { avatar: "icons/hanako-avatar-creatorstudio.png", icon: "icons/icon-creatorstudio-192.png", manifest: "manifest-creatorstudio.webmanifest", label: "撮影スタジオ" },
  ribbonmannequin: { avatar: "icons/hanako-avatar-ribbonmannequin.png", icon: "icons/icon-ribbonmannequin-192.png", manifest: "manifest-ribbonmannequin.webmanifest", label: "リボンマネキン" },
  styletablet: { avatar: "icons/hanako-avatar-styletablet.png", icon: "icons/icon-styletablet-192.png", manifest: "manifest-styletablet.webmanifest", label: "コーデタブレット" },
  magazinestack: { avatar: "icons/hanako-avatar-magazinestack.png", icon: "icons/icon-magazinestack-192.png", manifest: "manifest-magazinestack.webmanifest", label: "ルックブック" },
  jewelhanger: { avatar: "icons/hanako-avatar-jewelhanger.png", icon: "icons/icon-jewelhanger-192.png", manifest: "manifest-jewelhanger.webmanifest", label: "ジュエルハンガー" },
  coordboard: { avatar: "icons/hanako-avatar-coordboard.png", icon: "icons/icon-coordboard-192.png", manifest: "manifest-coordboard.webmanifest", label: "コーデボード" },
  wavebalance: { avatar: "icons/hanako-avatar-wavebalance.png", icon: "icons/icon-wavebalance-192.png", manifest: "manifest-wavebalance.webmanifest", label: "骨格ウェーブ先生" },
  petitebalance: { avatar: "icons/hanako-avatar-petitebalance.png", icon: "icons/icon-petitebalance-192.png", manifest: "manifest-petitebalance.webmanifest", label: "小柄バランス" },
  fabricexpert: { avatar: "icons/hanako-avatar-fabricexpert.png", icon: "icons/icon-fabricexpert-192.png", manifest: "manifest-fabricexpert.webmanifest", label: "素材見極め先生" },
  bagstylist: { avatar: "icons/hanako-avatar-bagstylist.png", icon: "icons/icon-bagstylist-192.png", manifest: "manifest-bagstylist.webmanifest", label: "バッグ合わせ先生" },
  travelpacking: { avatar: "icons/hanako-avatar-travelpacking.png", icon: "icons/icon-travelpacking-192.png", manifest: "manifest-travelpacking.webmanifest", label: "旅行パッキング" },
  photoangle: { avatar: "icons/hanako-avatar-photoangle.png", icon: "icons/icon-photoangle-192.png", manifest: "manifest-photoangle.webmanifest", label: "写真映え先生" },
  temperature: { avatar: "icons/hanako-avatar-temperature.png", icon: "icons/icon-temperature-192.png", manifest: "manifest-temperature.webmanifest", label: "気温別コーデ" },
  datestyle: { avatar: "icons/hanako-avatar-datestyle.png", icon: "icons/icon-datestyle-192.png", manifest: "manifest-datestyle.webmanifest", label: "デート服先生" },
  fabriccare: { avatar: "icons/hanako-avatar-fabriccare.png", icon: "icons/icon-fabriccare-192.png", manifest: "manifest-fabriccare.webmanifest", label: "服のお手入れ" },
  trendcheck: { avatar: "icons/hanako-avatar-trendcheck.png", icon: "icons/icon-trendcheck-192.png", manifest: "manifest-trendcheck.webmanifest", label: "トレンド診断" },
  ribbonresort: { avatar: "icons/hanako-avatar-ribbonresort.png", icon: "icons/hanako-avatar-ribbonresort.png", manifest: "manifest-ribbonresort.webmanifest", label: "リボンリゾート水着" },
  marineswim: { avatar: "icons/hanako-avatar-marineswim.png", icon: "icons/hanako-avatar-marineswim.png", manifest: "manifest-marineswim.webmanifest", label: "マリン水着" },
};
let activePlatform = "Threads";
let lastGenerated = "";
let lastGenerationContext = null;
let generationVariant = 0;
const SOCIAL_LOTTERY_HISTORY_LIMIT = 30;
let roomGenerationVariant = 0;
let suppressCloudSave = false;
let cloudSaveTimer = null;
let lastCloudSyncAt = null;
let lastCloudSyncError = "";
const cloudSync = new window.HanakoCloudSync(window.HANAKO_CLOUD_CONFIG || {});

const anglePresets = {
  Instagram: ["季節の観察ノート", "1分ミニ講座", "着回し保存版", "編集部の今週推し", "思い込み外し図解", "トレンド解説", "12秒リール", "本音レビュー", "女子大生の場面ストーリー", "季節の3選カルーセル"],
  Threads: ["朝の観察メモ", "今日の可愛い発掘", "ファッション小話", "小さな場面ストーリー", "思い込み外し", "編集部推しメモ", "トレンドの小話", "骨格ウェーブ目線", "本音レビュー", "ROOM更新メモ"],
  X: ["30秒ミニ講座", "トレンド要点解説", "買う前の観察メモ", "思い込み外し", "編集部の1点推し", "セール速報", "着回し案", "買う前チェック", "2商品比較", "ランキング"],
};

const travelAnglePresets = {
  Instagram: ["宿の観察ノート", "予約前ミニ講座", "週末旅行の場面ストーリー", "編集部推しの一宿", "ホテル選びの思い込み外し", "旅トレンド解説", "女子旅ホテル保存版", "宿泊本音レビュー"],
  Threads: ["旅支度の観察メモ", "ホテル選びの小話", "到着日の場面ストーリー", "編集部推しメモ", "宿選びの思い込み外し", "旅トレンドの小話", "予約前の確認", "宿泊本音レビュー"],
  X: ["宿選びミニ講座", "旅トレンド要点解説", "予約前の観察メモ", "宿選びの思い込み外し", "編集部の一宿推し", "セール・クーポン確認", "予約前チェック", "宿泊プラン比較"],
};

const views = {
  reels: "Instagram → リール自動制作",
  brief: "ホーム",
  products: "商品を探す・登録",
  generator: "SNS投稿を作る",
  room: "ROOM投稿",
  coordinate: "コーデ作成",
  calendar: "投稿予定",
  connections: "SNS連携",
  analytics: "成果を記録",
};

const profileText = document.querySelector("#profileText");
const productGrid = document.querySelector("#productGrid");
const selectedProduct = document.querySelector("#selectedProduct");
const postOutput = document.querySelector("#postOutput");
const snsGeminiPrompt = document.querySelector("#snsGeminiPrompt");
const snsGeminiCopyPrompt = document.querySelector("#snsGeminiCopyPrompt");
const checklist = document.querySelector("#checklist");
const calendarList = document.querySelector("#calendarList");
const metricList = document.querySelector("#metricList");
const metricSummary = document.querySelector("#metricSummary");
const roomProductSelect = document.querySelector("#roomProductSelect");
const roomPostOutput = document.querySelector("#roomPostOutput");
const roomQueue = document.querySelector("#roomQueue");
const coordinateOutput = document.querySelector("#coordinateOutput");
const coordGeminiPrompt = document.querySelector("#coordGeminiPrompt");
const coordGeminiCaptionPrompt = document.querySelector("#coordGeminiCaptionPrompt");
const coordBoard = document.querySelector("#coordBoard");
const toast = document.querySelector("#toast");
let deferredInstallPrompt = null;
let coordinatePhotoDataUrl = "";
const coordinatePhotoPreviewCache = new Map();
const coordinatePhotoPreviewErrors = new Map();
const COORDINATE_PHOTO_CACHE = "hanako-private-photo-previews-v1";
const PRIVATE_MEDIA_DB = "hanako-private-media-v1";
const PRIVATE_MEDIA_STORE = "assets";
let coordinatePhotoPreviewHydrating = false;
let coordinateBoardDataUrl = "";
let coordinateBoardHasPerson = false;
let coordinateBoardRenderId = 0;
let coordinateSelectionController;
const COORDINATE_BOARD_LIMIT = 6;
let roomReferenceBoardDataUrl = "";
let roomReferenceBoardHasPerson = false;
let socialReferenceBoardDataUrl = "";
const coordinateImageCache = new Map();
const coordinateImageRequests = new Map();
const coordinateImageRetryAt = new Map();
const coordinateProductHydration = new Map();
let currentHanakoComment = "";
let currentHanakoCommentConcern = "";
let recentHanakoComments = [];
let lastBalancedOverseasCity = "";
let currentCoordinateHandwrittenPoints = new Map();
let socialGeminiGeneratedImageDataUrl = "";
let socialGeminiGeneratedImageExtension = "png";
let socialGeminiGeneratedImages = [];
let socialGeminiAwaitingReturn = false;
let socialGeminiPromptNeedsRefresh = false;
let selectedAiProvider = localStorage.getItem("hanako-ai-provider") === "chatgpt" ? "chatgpt" : "gemini";
let socialHanakoCoverflowScrollTimer = null;
let socialHanakoCoverflowIgnoreUntil = 0;
let hanakoTeacherMode = "random";
let hanakoTeacherCoverflowScrollTimer = null;
let hanakoTeacherCoverflowIgnoreUntil = 0;
const hanakoTeacherGuides = [
  { id: "original", name: "リボンピンクのハナコ", avatar: "icons/hanako-avatar.jpg", tone: "王道かわいいを、分かりやすく解説" },
  { id: "cafe", name: "カフェローズのハナコ", avatar: "icons/hanako-avatar-cafe.png", tone: "やわらかな色合わせを、やさしく解説" },
  { id: "chic", name: "モノトーンのハナコ", avatar: "icons/hanako-avatar-chic.png", tone: "甘さを大人っぽく整えるコツを解説" },
  { id: "lavender", name: "ラベンダーのハナコ", avatar: "icons/hanako-avatar-lavender.png", tone: "淡色コーデのまとまり方を解説" },
  { id: "mint", name: "ミントおでかけのハナコ", avatar: "icons/hanako-avatar-mint.png", tone: "清潔感と抜け感の作り方を解説" },
  { id: "navy", name: "ネイビー上品のハナコ", avatar: "icons/hanako-avatar-navy.png", tone: "高見えするバランスを端的に解説" },
  { id: "strawberry", name: "いちごピーチのハナコ", avatar: "icons/hanako-avatar-strawberry.png", tone: "明るくかわいく、着たくなる理由を解説" },
  { id: "lemon", name: "レモンクリームのハナコ", avatar: "icons/hanako-avatar-lemon.png", tone: "明るい色合わせを、やさしく解説" },
  { id: "aqua", name: "アクアリボンのハナコ", avatar: "icons/hanako-avatar-aqua.png", tone: "さわやかな抜け感を、すっきり解説" },
  { id: "classic", name: "クラシックローズのハナコ", avatar: "icons/hanako-avatar-classic.png", tone: "大人っぽい華やかさを、上品に解説" },
  { id: "office", name: "きれいめOLのハナコ", avatar: "icons/hanako-avatar-office.png", tone: "通勤にも使える上品な着回しを解説" },
  { id: "oshikatsu", name: "推し活ガールのハナコ", avatar: "icons/hanako-avatar-oshikatsu.png", tone: "推し色を大人かわいく取り入れるコツを解説" },
  { id: "campus", name: "キャンパスプレッピーのハナコ", avatar: "icons/hanako-avatar-campus.png", tone: "通学コーデを知的にかわいく解説" },
  { id: "rainy", name: "雨の日ブルーのハナコ", avatar: "icons/hanako-avatar-rainy.png", tone: "雨の日も崩れにくい着こなしを解説" },
  { id: "sakura", name: "桜ピクニックのハナコ", avatar: "icons/hanako-avatar-sakura.png", tone: "春色を甘くなりすぎず整えるコツを解説" },
  { id: "marine", name: "マリンリボンのハナコ", avatar: "icons/hanako-avatar-marine.png", tone: "夏の爽やかな配色と抜け感を解説" },
  { id: "autumn", name: "秋色ブックのハナコ", avatar: "icons/hanako-avatar-autumn.png", tone: "深みカラーを重く見せない方法を解説" },
  { id: "winter", name: "冬ふわピンクのハナコ", avatar: "icons/hanako-avatar-winter.png", tone: "防寒とかわいさを両立する重ね方を解説" },
  { id: "beauty", name: "ビューティーローズのハナコ", avatar: "icons/hanako-avatar-beauty.png", tone: "服とメイクの色を自然につなげて解説" },
  { id: "travelgirl", name: "旅するハナコ", avatar: "icons/hanako-avatar-travelgirl.png", tone: "女子旅で動きやすいきれいめコーデを解説" },
  { id: "sporty", name: "スポーティーなハナコ", avatar: "icons/hanako-avatar-sporty.png", tone: "カジュアルを子どもっぽく見せないコツを解説" },
  { id: "evening", name: "ナイトエレガントのハナコ", avatar: "icons/hanako-avatar-evening.png", tone: "夜のおめかしを上品にまとめるコツを解説" },
  { id: "chocolate", name: "チョコブラウンのハナコ", avatar: "icons/hanako-avatar-chocolate.png", tone: "ブラウンを甘く上品に見せる配色を解説" },
  { id: "florist", name: "フラワーショップのハナコ", avatar: "icons/hanako-avatar-florist.png", tone: "花色を取り入れた優しいコーデを解説" },
  { id: "music", name: "ミュージックのハナコ", avatar: "icons/hanako-avatar-music.png", tone: "リラックス感のある淡色カジュアルを解説" },
  { id: "denim", name: "デニム休日のハナコ", avatar: "icons/hanako-avatar-denim.png", tone: "デニムを甘めきれいめに寄せる方法を解説" },
  { id: "museum", name: "ミュージアムのハナコ", avatar: "icons/hanako-avatar-museum.png", tone: "静かなモノトーンの高見えバランスを解説" },
  { id: "bakery", name: "ベーカリーのハナコ", avatar: "icons/hanako-avatar-bakery.png", tone: "温かみのあるベージュコーデを解説" },
  { id: "resort", name: "リゾートのハナコ", avatar: "icons/hanako-avatar-resort.png", tone: "旅先で映える爽やかな着こなしを解説" },
  { id: "studynight", name: "お勉強ナイトのハナコ", avatar: "icons/hanako-avatar-studynight.png", tone: "夜まで快適な通学コーデを解説" },
  { id: "wamodern", name: "和モダンのハナコ", avatar: "icons/hanako-avatar-wamodern.png", tone: "和の色を今っぽく整えるコツを解説" },
  { id: "holiday", name: "ホリデーのハナコ", avatar: "icons/hanako-avatar-holiday.png", tone: "イベント服を華やかにまとめるコツを解説" },
  { id: "parisienne", name: "パリジェンヌのハナコ", avatar: "icons/hanako-avatar-parisienne.png", tone: "フレンチシックを軽やかに見せるコツを解説" },
  { id: "picnic", name: "ピクニックのハナコ", avatar: "icons/hanako-avatar-picnic.png", tone: "ギンガムを子どもっぽく見せないコツを解説" },
  { id: "balletcore", name: "バレエコアのハナコ", avatar: "icons/hanako-avatar-balletcore.png", tone: "淡いピンクをすっきり着るコツを解説" },
  { id: "cinema", name: "映画館のハナコ", avatar: "icons/hanako-avatar-cinema.png", tone: "深い赤を主役にした夜コーデを解説" },
  { id: "ceramics", name: "陶芸アトリエのハナコ", avatar: "icons/hanako-avatar-ceramics.png", tone: "天然素材を可愛く整えるコツを解説" },
  { id: "gardening", name: "お花ガーデンのハナコ", avatar: "icons/hanako-avatar-gardening.png", tone: "花柄とグリーンを爽やかにまとめるコツを解説" },
  { id: "library", name: "図書館のハナコ", avatar: "icons/hanako-avatar-library.png", tone: "知的なブラウンコーデを重く見せないコツを解説" },
  { id: "seaside", name: "海辺のお嬢さんハナコ", avatar: "icons/hanako-avatar-seaside.png", tone: "水色を上品に見せる夏コーデを解説" },
  { id: "nightout", name: "夜のおでかけハナコ", avatar: "icons/hanako-avatar-nightout.png", tone: "黒を甘く華やかに着るコツを解説" },
  { id: "ribbonlady", name: "リボンレディのハナコ", avatar: "icons/hanako-avatar-ribbonlady.png", tone: "リボンを盛っても上品に見せるコツを解説" },
  { id: "royalgala", name: "ロイヤルガラのハナコ", avatar: "icons/hanako-avatar-royalgala.png", tone: "特別な日の濃色ドレスを上品に見せるコツを解説" },
  { id: "yozakura", name: "夜桜スペシャルのハナコ", avatar: "icons/hanako-avatar-yozakura.png", tone: "夜の桜色を華やかにまとめるコツを解説" },
  { id: "moonlight", name: "月夜のプリンセスハナコ", avatar: "icons/hanako-avatar-moonlight.png", tone: "光る淡色を大人っぽく見せるコツを解説" },
  { id: "anniversaryrose", name: "記念日ローズのハナコ", avatar: "icons/hanako-avatar-anniversaryrose.png", tone: "記念日コーデの盛りすぎない華やかさを解説" },
  { id: "jewelprincess", name: "宝石箱プリンセスハナコ", avatar: "icons/hanako-avatar-jewelprincess.png", tone: "宝石色を主役にする配色のコツを解説" },
  { id: "royalribbon", name: "ロイヤルリボン女王のハナコ", avatar: "icons/hanako-avatar-royalribbon.png", tone: "特別な日の華やかさを、品よくまとめるコツを解説" },
  { id: "grandgala", name: "グランドガラのハナコ", avatar: "icons/hanako-avatar-grandgala.png", tone: "黒とピンクのごほうびコーデを、堂々と着こなす方法を解説" },
  { id: "sakurajewel", name: "桜ジュエル姫のハナコ", avatar: "icons/hanako-avatar-sakurajewel.png", tone: "桜色ときらめきを、大人っぽく見せる配色を解説" },
  { id: "legendteacher", name: "伝説のファッション先生ハナコ", avatar: "icons/hanako-avatar-legendteacher.png", tone: "主役、引き立て役、締め色をズバッと見極めて解説" },
  { id: "celestial", name: "星月夜のスペシャルハナコ", avatar: "icons/hanako-avatar-celestial.png", tone: "深い夜色と淡い光を、華やかに整えるコツを解説" },
  { id: "ribbonresort", name: "リボンリゾートのハナコ先生", avatar: "icons/hanako-avatar-ribbonresort.png", tone: "水着の甘さと羽織りを、上品にまとめるコツを解説" },
  { id: "marineswim", name: "マリン水着のハナコ先生", avatar: "icons/hanako-avatar-marineswim.png", tone: "紺と白で爽やかなリゾートコーデを作る方法を解説" },
  { id: "colorpalette", name: "色合わせ先生のハナコ", avatar: "icons/hanako-avatar-colorpalette.png", tone: "似合う色と顔映りを、迷わず選べるように解説" },
  { id: "wardrobeaudit", name: "クローゼット診断のハナコ", avatar: "icons/hanako-avatar-wardrobeaudit.png", tone: "手持ち服を生かす着回しと買い足し順を解説" },
  { id: "fitcheck", name: "着やせチェックのハナコ", avatar: "icons/hanako-avatar-fitcheck.png", tone: "丈とシルエットで、すっきり見せるコツを解説" },
  { id: "shoeclinic", name: "靴選び先生のハナコ", avatar: "icons/hanako-avatar-shoeclinic.png", tone: "足もとで全身のバランスを整えるコツを解説" },
  { id: "accessorylab", name: "小物研究室のハナコ", avatar: "icons/hanako-avatar-accessorylab.png", tone: "小物を盛りすぎず、華やかに見せるコツを解説" },
  { id: "salehunter", name: "セール発掘隊のハナコ", avatar: "icons/hanako-avatar-salehunter.png", tone: "安さだけで選ばず、長く使える一着を見抜いて解説" },
  { id: "layering", name: "重ね着先生のハナコ", avatar: "icons/hanako-avatar-layering.png", tone: "着ぶくれしない重ね方と色のつなぎ方を解説" },
  { id: "formalguest", name: "お呼ばれハナコ", avatar: "icons/hanako-avatar-formalguest.png", tone: "きちんと感と華やかさを両立する方法を解説" },
  { id: "streetstyle", name: "街角スナップのハナコ", avatar: "icons/hanako-avatar-streetstyle.png", tone: "写真映えする主役と抜け感の作り方を解説" },
  { id: "creatorstudio", name: "撮影スタジオのハナコ", avatar: "icons/hanako-avatar-creatorstudio.png", tone: "商品の魅力が伝わる並べ方と見せ場を解説" },
  { id: "wavebalance", name: "骨格ウェーブ先生のハナコ", avatar: "icons/hanako-avatar-wavebalance.png", tone: "重心を上げて、やわらかな体型をきれいに見せるコツを解説" },
  { id: "petitebalance", name: "小柄バランスのハナコ", avatar: "icons/hanako-avatar-petitebalance.png", tone: "丈と小物の大きさで、すらりと見せる方法を解説" },
  { id: "fabricexpert", name: "素材見極め先生のハナコ", avatar: "icons/hanako-avatar-fabricexpert.png", tone: "生地の質感から、高見えする組み合わせを解説" },
  { id: "bagstylist", name: "バッグ合わせ先生のハナコ", avatar: "icons/hanako-avatar-bagstylist.png", tone: "服の甘さとバッグの形を自然につなぐコツを解説" },
  { id: "travelpacking", name: "旅行パッキングのハナコ", avatar: "icons/hanako-avatar-travelpacking.png", tone: "少ない服で着回せる、旅コーデの組み方を解説" },
  { id: "photoangle", name: "写真映え先生のハナコ", avatar: "icons/hanako-avatar-photoangle.png", tone: "服がきれいに見える角度とポーズをやさしく解説" },
  { id: "temperature", name: "気温別コーデのハナコ", avatar: "icons/hanako-avatar-temperature.png", tone: "寒暖差に対応しながら、かわいさを保つ重ね方を解説" },
  { id: "datestyle", name: "デート服先生のハナコ", avatar: "icons/hanako-avatar-datestyle.png", tone: "頑張りすぎず、好印象に見える甘さを解説" },
  { id: "fabriccare", name: "服のお手入れ先生のハナコ", avatar: "icons/hanako-avatar-fabriccare.png", tone: "お気に入りを長くきれいに着るお手入れ方法を解説" },
  { id: "trendcheck", name: "トレンド診断のハナコ", avatar: "icons/hanako-avatar-trendcheck.png", tone: "流行を盛りすぎず、自分らしく取り入れる方法を解説" },
];
let currentHanakoTeacher = hanakoTeacherGuides[0];
let socialHanakoTeacherMode = "random";
let currentSocialHanakoTeacher = hanakoTeacherGuides[0];
let currentSocialHanakoComment = "";
let recentSocialHanakoComments = [];
let currentRoomHanakoTeacher = hanakoTeacherGuides[0];
let currentRoomHanakoComment = "";
let recentRoomHanakoComments = [];

const coordinateSelectEnhancements = {
  coordStyle: [
    "韓国きれいめガーリー",
    "パリっぽ淡色シック",
    "上品フェミニン",
    "抜け感カジュアル",
    "クラシカルガーリー",
    "ホテルラウンジ風",
    "リゾートきれいめ",
    "バレエコア甘め",
    "モード甘辛ミックス",
    "清楚プレッピー",
    "大人ロマンティック",
    "ミニマル高見え",
  ],
  coordOccasion: [
    "美術館デート",
    "ホテルランチ",
    "推し活・イベント",
    "雨の日のおでかけ",
    "海辺・リゾート",
    "空港・移動日",
    "女子会ディナー",
    "記念日レストラン",
    "図書館・作業カフェ",
    "街歩き・海外旅行",
    "学校帰りのおでかけ",
    "公園ピクニック",
  ],
  coordConcern: [
    "二の腕をさりげなくカバーしたい",
    "下半身を重く見せたくない",
    "低身長でもバランスよく見せたい",
    "顔まわりを明るく見せたい",
    "高見えするのに頑張りすぎたくない",
    "荷物が多い日も可愛くしたい",
    "歩きやすさと可愛さを両立したい",
    "雨の日でも可愛くいたい",
    "透け感や露出を上品に調整したい",
    "写真でスタイルよく見せたい",
    "甘さを残して大人っぽく見せたい",
    "海外旅行で浮かない可愛さにしたい",
  ],
  coordHairStyle: [
    "高めツインテール",
    "韓国風くびれ巻き",
    "外ハネボブ",
    "ゆる三つ編み",
    "リボン付きハーフツイン",
  ],
};

// Original styling options shared by SNS image prompts and the MUSE reel handoff.
const museReelSnsPresets = {
  outfit: [
    ["reelRibbonPleat", "リボンニット＋シフォンプリーツ", "アイボリーの小さなリボン付き長袖ニット、くすみピンクの膝下シフォンプリーツ、バレエシューズ。回転や一歩の動きで裾が柔らかく広がり、服の色とプリーツ幅を全カットで固定する"],
    ["reelCafeDenim", "フィットカーディガン＋ストレートデニム", "淡いブルーのコンパクトなカーディガンと濃紺ストレートデニム、小ぶりなレザーバッグ。身体へ無理なく沿うフィット、座っても自然な生地のしわ、袖口の編み目を保つ"],
    ["reelSatinTerrace", "ミルクティーニット＋サテンミディ", "ミルクティー色の薄手長袖ニットとシャンパンベージュのサテンミディスカート、低いヒール。光沢を抑えた落ち感と歩く時の布の揺れで上品なコントラストを作る"],
    ["reelGalleryTweed", "白ツイード＋黒フレアミディ", "白い短丈ツイードジャケット、黒い膝下フレアスカート、黒のバレエシューズ、小ぶりなゴールドアクセサリー。ツイードの織りと端正なシルエットを見せる大人のギャラリーコーデ"],
    ["reelCityKnitDress", "チャコールのニットワンピ＋ショートコート", "不透明なチャコールの膝下ニットワンピース、淡いグレーのショートコート、歩きやすいブーツ。夜光で顔と服を暗くつぶさず、コートの前端と裾の動きを自然にそろえる"],
    ["reelSoftBallet", "ボレロ＋チュールミディのバレエコア", "淡いラベンダーのニットボレロ、不透明な白いトップス、重ねたチュールの膝下スカート、細リボンのフラットシューズ。成人女性向けの落ち着いたバレエコアで、舞台衣装や幼い印象へ変えない"],
    ["reelWeekendTrench", "ショートトレンチ＋白シャツ＋ワイドパンツ", "ベージュのショートトレンチ、端正な白シャツ、ネイビーのハイウエストワイドパンツ、ローファー。歩きやすい都会的なバランスで、コートとパンツの異なる揺れを丁寧に表す"],
    ["reelCreamPleatedMini", "白ニット＋黒プリーツミニ", "クリーム色の長袖ニット、黒いプリーツミニスカート。正面の膝上または全身で編み目とプリーツの立体感を見せる成人女性向けの大人可愛いコーデ。適切な丈とインナーパンツで動いても衣服が自然に整った状態を保ち、胸元を開けない"],
    ["reelNavySweatShorts", "ネイビースウェット＋黒ショートパンツ", "ネイビーの柔らかなスウェットトップスと黒いハイウエストショートパンツ。襟ぐりは広がりすぎず自然に留まり、座っても無理なく身体を覆う丈とフィットを保つ。リラックスした成人女性のカジュアルファッションとして布の厚みとしわを描く"],
    ["reelCherryMonotone", "チェリーレッドカーディガン＋黒Aライン", "チェリーレッドの長袖カーディガン、黒い膝丈Aラインスカート、黒いタイツとメリージェーン。差し色を赤ひとつに絞り、ボタン、編み目、スカートの丈を全カットで一致させる"],
  ],
  location: [
    ["reelCurtainStudio", "レースカーテンと花の窓光スタジオ", "大きな窓、薄いレースカーテン、アイボリーの塗り壁、小さな花瓶一つの自然光スタジオ。人物の周囲に動ける余白を残し、顔や髪をカーテンで隠さない。撮影機材は写さない"],
    ["reelGlassCafe", "大きな窓と曲木椅子のカフェ", "架空のカフェの大きな拡散窓、丸い木のテーブル、曲木椅子。ガラスと木の色を整え、窓光を斜めから当てる。店名やメニューを判読できる文字は出さない"],
    ["reelStoneTerrace", "石造りのアーチとテラス", "明るい石造りのアーチと平らなテラス。柔らかな午後光、少数の植栽、奥へ続く通路で立体感を作る。実在施設のロゴや看板は入れない"],
    ["reelWhiteGallery", "白い回廊とアートのギャラリー", "白い壁と広い回廊、控えめな抽象作品を持つ架空のギャラリー。壁の垂直線を整え、肌と衣装へ柔らかな間接光を当てる。人物の立ち位置と通路の奥行きを全カットで統一する"],
    ["reelWarmCityLane", "暖色イルミネーションの石畳歩道", "暖色の小さなイルミネーションと暗すぎない石畳の広い歩道。遠景は上品な玉ぼけにし、実在店舗名や住所は見せない。人物は車道へ出ず、足元に十分な照明を残す"],
    ["reelWoodDoorRoom", "木製扉のある室内", "落ち着いた木製扉、淡い無地の壁、平らな床がある架空の室内。正面の人物へ柔らかな窓光を当て、扉の垂直線と木目を自然に保つ。家族写真、郵便物、住所や文字情報を写さない"],
    ["reelCanopyBench", "屋根付き広場のベンチ", "明るい屋根付き広場の、安定した木のベンチ。背景に緑と柱の奥行きを控えめに入れ、顔が暗くならない拡散光を使う。店名やロゴを描かず、通行の妨げにならない広い場所で座る"],
    ["reelPastelArch", "ピーチ色のアーチと段差のない撮影空間", "ピーチとクリーム色のアーチ壁、淡いマットな床、自然な影の撮影空間。小物を増やさず、人物の髪、服の揺れ、表情が映える広い余白を作る。撮影機材を写さない"],
  ],
  composition: [
    ["reelFullBodyLoop", "リール用・全身とループ余白", "縦9:16の全身構図。頭上と足先へ十分な余白を残し、人物は中央から少し外す。手を伸ばす方向へ空間を設け、最後に同じ立ち位置へ戻れる床と背景を見せる"],
    ["reelExpressionSpace", "リール用・表情と肩の動き", "縦9:16で胸から上のポートレート。両目、口元、両肩、髪先を自然に入れ、顔が画面端へ寄らない。視線と小さな首の傾きが読める近さにし、頭頂を切らない"],
    ["reelWalkDepth", "リール用・斜め歩きと背景の奥行き", "縦9:16の膝下まで入る斜め前3/4構図。人物の進行方向に余白を取り、背景の通路を奥へ逃がす。脚や顔の広角歪みを避け、歩き出しを自然に予感させる"],
    ["reelSeatedGesture", "リール用・座り姿と顔まわりの仕草", "縦9:16、正面寄りの膝上まで入る座り姿。目線に近い高さから撮り、両手を顔の横へ上げても指と頭が切れない余白を残す。表情、肩、手の仕草が読める距離で、脚と座面の接地を自然にし、下着が見える角度を避ける"],
    ["reelFabricReveal", "リール用・全身と素材の見せ場", "縦9:16の全身を基準に、衣装の袖と裾、バッグが見える距離にする。顔と足元を同時に保ち、小さな体の向きの変化だけで素材の反射とシルエットを見せる。切り抜きや分割画像にしない"],
  ],
};

function enhanceCoordinateSelectOptions() {
  Object.entries(coordinateSelectEnhancements).forEach(([id, values]) => {
    const select = document.querySelector(`#${id}`);
    if (!select) return;
    const existing = new Set([...select.options].map((option) => option.value || option.textContent));
    values.forEach((value) => {
      if (existing.has(value)) return;
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
      existing.add(value);
    });
  });
  const locationSelect = document.querySelector("#snsLocationPreset");
  const outfitSelect = document.querySelector("#snsOutfitPreset");
  const sceneSelect = document.querySelector("#snsScenePreset");
  const appendOptionGroup = (select, markerValue, label, options) => {
    if (!select || [...select.options].some((option) => option.value === markerValue)) return;
    const group = document.createElement("optgroup");
    group.label = label;
    group.innerHTML = options.map(([value, text]) => `<option value="${value}">${text}</option>`).join("");
    select.appendChild(group);
  };
  for (const [kind, select] of [["outfit", outfitSelect], ["location", locationSelect], ["composition", document.querySelector("#snsCompositionPreset")]]) {
    const entries = museReelSnsPresets[kind];
    appendOptionGroup(select, entries[0][0], "リール映え・MUSE制作向け", entries.map(([id, label]) => [id, label]));
  }
  appendOptionGroup(outfitSelect, "miniRibbonCardigan", "好感度ミニ丈・大人可愛い", [
    ["miniRibbonCardigan", "リボンカーディガン＋台形ミニ"], ["miniTurtleneckBoots", "タートルニット＋チェックミニ＋ロングブーツ"],
    ["miniTweedSet", "淡色ツイードジャケット＋ミニ"], ["miniShirtKnit", "白シャツ＋短丈ニット＋プリーツミニ"],
    ["miniMonotone", "黒トップス＋白フレアミニ"], ["miniDenimJacket", "デニムジャケット＋花柄ミニ"],
    ["miniPoloSocks", "ポロニット＋Aラインミニ＋ハイソックス"], ["miniOffShoulder", "上品オフショル＋ハイウエストミニ"],
    ["miniSweaterDress", "ゆるニットワンピ＋ロングブーツ"], ["miniBlazer", "紺ブレザー＋ボウタイ＋チェックミニ"],
  ]);
  appendOptionGroup(outfitSelect, "animeMagicHeroine", "アニメ風・完全オリジナル衣装", [
    ["animeMagicHeroine", "星空の魔法少女風ドレス"], ["animeFantasySwordswoman", "異世界の女性剣士風コーデ"],
    ["animeCyberIdol", "近未来サイバーアイドル風衣装"], ["animeShrineGuardian", "和風の巫女戦士風衣装"],
    ["animeAcademyMage", "魔法学園の優等生風コーデ"],
  ]);
  appendOptionGroup(outfitSelect, "cosplaySailorMoon", "人気作品コスプレ", [
    ["cosplaySailorMoon", "セーラームーン風コスプレ"], ["cosplayFrieren", "フリーレン風コスプレ"],
    ["cosplayMitsuri", "甘露寺蜜璃風コスプレ"], ["cosplayShinobu", "胡蝶しのぶ風コスプレ"],
    ["cosplayKiki", "キキ風コスプレ"], ["cosplayFujiko", "峰不二子風コスプレ"],
    ["cosplayChisato", "錦木千束風コスプレ"], ["cosplayTakina", "井ノ上たきな風コスプレ"],
    ["cosplayKana", "有馬かな風コスプレ"], ["cosplayRuby", "星野ルビー風コスプレ"],
  ]);
  appendOptionGroup(outfitSelect, "cosplayCafeMaid", "物語・職業コスプレ", [
    ["cosplayCafeMaid", "大人可愛いカフェメイド"], ["cosplayNurse", "清潔感のある架空のナース風衣装"],
    ["cosplaySecretary", "知的な秘書風コーデ"], ["cosplayTeacher", "上品な女性教師風コーデ"],
    ["cosplayPolice", "架空の女性警察官風コスプレ"], ["cosplayChef", "パティシエール風コスプレ"],
    ["cosplayBunny", "上品なクラシックバニー風衣装"], ["cosplayHotel", "高級ホテルスタッフ風コーデ"],
    ["cosplayGamer", "大人可愛いゲーマー風コーデ"], ["cosplayOfficeLady", "きれいめOL風セットアップ"],
  ]);
  if (sceneSelect && ![...sceneSelect.options].some((option) => option.value === "lastTrain")) {
    const romanceScenes = document.createElement("optgroup");
    romanceScenes.label = "帰り道・恋の余韻";
    romanceScenes.innerHTML = '<option value="lastTrain">終電をもう一本見送る夜</option><option value="sharedUmbrella">雨の帰り道・相合い傘</option><option value="coldSleeve">寒い夜にそっと袖をつかむ</option><option value="ticketGateLookback">改札を通る前に振り返る</option><option value="beforeHoldingHands">手をつなぐ直前の沈黙</option>';
    sceneSelect.querySelector('option[value="nightAfterDate"]')?.after(romanceScenes);
  }
  if (outfitSelect && ![...outfitSelect.options].some((option) => option.value === "lastTrainCoat")) {
    const romanceOutfits = document.createElement("optgroup");
    romanceOutfits.label = "帰り道・好印象デート";
    romanceOutfits.innerHTML = '<option value="lastTrainCoat">ネイビーコート＋淡色ニットワンピ</option><option value="umbrellaTrench">淡色トレンチ＋きれいめ雨の日コーデ</option><option value="warmSleeveKnit">萌え袖ニット＋上品なフレアスカート</option><option value="gateDateJacket">ショートジャケット＋大人可愛いワンピ</option><option value="handholdCardigan">ふんわりカーディガン＋揺れるスカート</option>';
    outfitSelect.querySelector('optgroup[label="好印象・デート"]')?.after(romanceOutfits);
  }
  if (outfitSelect && ![...outfitSelect.options].some((option) => option.value === "homeHoodie")) {
    const hoodie = document.createElement("option");
    hoodie.value = "homeHoodie";
    hoodie.textContent = "グレーのゆるめパーカー＋濃色の室内パンツ";
    outfitSelect.querySelector('option[value="homeKnit"]')?.after(hoodie);
  }
  const compositionSelect = document.querySelector("#snsCompositionPreset");
  if (compositionSelect && ![...compositionSelect.options].some((option) => option.value === "bust")) {
    const bust = document.createElement("option");
    bust.value = "bust";
    bust.textContent = "バストアップ（胸から上の表情中心）";
    compositionSelect.querySelector('option[value="face"]')?.after(bust);
  }
  if (compositionSelect && ![...compositionSelect.options].some((option) => option.value === "thigh")) {
    const thigh = document.createElement("option");
    thigh.value = "thigh";
    thigh.textContent = "膝上までのファッションポートレート";
    compositionSelect.querySelector('option[value="waist"]')?.after(thigh);
  }
  if (compositionSelect && ![...compositionSelect.options].some((option) => option.value === "platformStory")) {
    [
      ["platformStory", "駅の時計→横顔→見上げる表情の3枚構成"],
      ["umbrellaClose", "傘を含む二人称視点の近距離構成"],
      ["sleeveDetail", "袖をつかむ手元→表情へ移る構成"],
      ["gateLookback", "改札を背景にした振り返り構成"],
      ["handReach", "差し出す手を手前にした目線構成"],
    ].forEach(([value, label]) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      compositionSelect.appendChild(option);
    });
  }
  appendOptionGroup(compositionSelect, "influencerThreeQuarter", "インフルエンサー視点（新着20）", [
    ["influencerThreeQuarter", "斜め45度・顔とコーデが映える3/4視点"],
    ["influencerHighDiagonal", "斜め上からの柔らかな見下ろし"],
    ["influencerLowDiagonal", "斜め下からの控えめローアングル"],
    ["influencerShoulderBack", "肩越しに振り返る後方3/4視点"],
    ["influencerForegroundBlur", "前景ぼかし越しの自然なスナップ"],
    ["influencerDoorFrame", "ドア枠で人物を囲むフレーム構図"],
    ["influencerMirrorSide", "鏡と本人を斜めに入れるサイド構図"],
    ["influencerWindowReflection", "窓の反射を薄く重ねた横顔構図"],
    ["influencerWalkTracking", "歩く人物を斜め前から追う視点"],
    ["influencerCafeTable", "テーブル越しの会話距離視点"],
    ["influencerSeatedAisle", "通路側から座る人物を斜め撮り"],
    ["influencerLeadingLines", "廊下や街路の線で人物へ導く構図"],
    ["influencerNegativeSpace", "余白を大きく残した雑誌風全身"],
    ["influencerTeleCompression", "望遠圧縮で背景を上品にぼかす"],
    ["influencerFloorHigh", "床座りを斜め上から収める構図"],
    ["influencerProfileRim", "逆光の縁取りを生かす真横視点"],
    ["influencerCenteredSymmetry", "建築の中央線を使う左右対称構図"],
    ["influencerHandDetailLead", "手元ディテールから顔へ導く構図"],
    ["influencerEnvironmentalWide", "場所の空気も伝える斜め引き構図"],
    ["influencerCandidTilt", "水平をわずかに外した自然な瞬間撮り"],
  ]);
  appendOptionGroup(compositionSelect, "creativeThroughShelf", "斬新だけど人物映えする構図（新着10）", [
    ["creativeThroughShelf", "棚のすき間越しに覗くレイヤー構図"],
    ["creativeReflectionPuddle", "水たまりの反射と本人を同時に写す"],
    ["creativeCeilingCorner", "天井と壁の斜線を生かす対角構図"],
    ["creativeHalfHiddenDoor", "ドアの端から半分だけ覗く構図"],
    ["creativeShadowDouble", "本人と長い影を並べる二重主役構図"],
    ["creativeEscalatorLayers", "エスカレーターの平行線で奥行きを作る"],
    ["creativeForegroundHands", "手元の前景から表情へ導く構図"],
    ["creativeGlassRefraction", "ガラスの屈折を薄く重ねる構図"],
    ["creativeTopDownSpiral", "曲線を使った安全な真上視点"],
    ["creativeSplitDepth", "前景・人物・背景の三層構図"],
  ]);
  appendOptionGroup(compositionSelect, "silhouetteThreeQuarter", "体のラインが映える構図（新着10）", [
    ["silhouetteThreeQuarter", "斜め前3/4の全身ライン"],
    ["silhouetteSideLight", "真横のサイド光シルエット"],
    ["silhouetteLowDiagonal", "斜め下からの自然な全身"],
    ["silhouetteOverShoulder", "肩越しの振り返り全身"],
    ["silhouetteLongLens", "望遠で服の線を端正に見せる"],
    ["silhouetteWalkingSpace", "歩く方向へ余白を残す全身"],
    ["silhouetteMirrorWide", "鏡と実像で前後のシルエット"],
    ["silhouetteStairLanding", "階段踊り場の対角ライン"],
    ["silhouetteWindowFrame", "窓枠で縦のラインを強調"],
    ["silhouetteSeatedProfile", "座り姿の横顔と全身"],
  ]);
  appendOptionGroup(compositionSelect, "videoOpenTurn", "動画の冒頭に映える構図（新着6）", [
    ["videoOpenTurn", "背中から振り向き、目が合う一瞬"],
    ["videoOpenStep", "画面奥から一歩近づく導入"],
    ["videoOpenForeground", "前景が抜けて表情が現れる"],
    ["videoOpenDetail", "小物の寄りから顔へ視線をつなぐ"],
    ["videoOpenReflection", "窓の反射から本人へ切り替わる"],
    ["videoOpenDoor", "ドア枠から現れる日常の一幕"],
  ]);
  if (locationSelect && ![...locationSelect.options].some((option) => option.value === "studioDaylight")) {
    const studioGroup = document.createElement("optgroup");
    studioGroup.label = "撮影用スタジオ";
    studioGroup.innerHTML = '<option value="studioDaylight">白壁と自然光の撮影スタジオ</option><option value="studioPastel">淡色パステルの撮影スタジオ</option><option value="studioNoir">黒背景のシネマ風撮影スタジオ</option>';
    locationSelect.querySelector('option[value="world"]')?.after(studioGroup);
  }
  if (locationSelect && ![...locationSelect.options].some((option) => option.value === "stationPlatformNight")) {
    const romanceLocations = document.createElement("optgroup");
    romanceLocations.label = "帰り道・夜デート";
    romanceLocations.innerHTML = '<option value="stationPlatformNight">終電前の明るく安全な駅ホーム</option><option value="stationCanopyRain">駅前の屋根がある雨の歩道</option><option value="winterStreetLights">暖色の街灯がある冬の歩道</option><option value="ticketGateNight">人通りのある明るい駅改札前</option><option value="riversideNightWalk">照明のある夜の川沿い遊歩道</option>';
    locationSelect.querySelector('option[value="station"]')?.after(romanceLocations);
  }
  appendOptionGroup(locationSelect, "subwayPlatform", "日常の街・移動風景", [
    ["subwayPlatform", "明るく安全な地下鉄ホーム"], ["stationStairs", "駅構内の広い階段と踊り場"],
    ["convenienceNight", "夜のコンビニ前の明るい歩道"], ["vendingCorner", "自動販売機の光がある街角"],
    ["busStopEvening", "夕方の屋根付きバス停"], ["pedestrianBridge", "街明かりを見下ろす歩道橋"],
    ["shoppingArcade", "閉店前の明るい商店街"], ["laundromat", "清潔なコインランドリー"],
    ["bookstoreAisle", "大型書店の静かな通路"], ["supermarketAisle", "色鮮やかなスーパーマーケット売場"],
  ]);
  const hairSelect = document.querySelector("#snsHairPreset");
  appendOptionGroup(hairSelect, "seeThroughBangBob", "好印象・ときめきヘア", [
    ["seeThroughBangBob", "シースルーバングの内巻きボブ"], ["sidePonyRibbon", "細リボン付きサイドポニー"],
    ["highPonyLoose", "後れ毛のある高めポニーテール"], ["lowTwinAdult", "大人っぽい低めツインテール"],
    ["halfTwinRibbon", "小さなリボンのハーフツイン"], ["princessHalfUp", "ゆる巻きプリンセスハーフアップ"],
    ["oneSideBraid", "片側だけの細い編み込み"], ["fluffyBob", "ふんわり丸みショートボブ"],
    ["wetLookLong", "つやのあるウェット風ロング"], ["straightBangLong", "ぱっつん前髪のつやロング"],
    ["curtainBangWave", "カーテンバングのくびれ巻き"], ["lowBunLoose", "後れ毛を残した低めお団子"],
    ["braidPony", "編み込みポニーテール"], ["ribbonLowPony", "黒リボンのローポニー"],
    ["earTuckBob", "片耳かけの外ハネボブ"], ["softWolf", "柔らかな韓国風ウルフレイヤー"],
    ["headbandWave", "細カチューシャ＋ゆる巻き"], ["sidePartCurl", "大人っぽいサイド分け巻き髪"],
    ["tuckedLong", "両耳かけの清楚ロング"], ["messyPony", "無造作すぎないゆるポニー"],
  ]);
  appendOptionGroup(hairSelect, "cuteTwinBunsLoose", "可愛い系ヘア（新着10）", [
    ["cuteTwinBunsLoose", "後れ毛ふんわり低めツインお団子"],
    ["cuteRibbonBraids", "細リボンを編み込んだツイン三つ編み"],
    ["cuteBubblePony", "小さなリボン付きバブルポニー"],
    ["cuteMiniBraids", "顔まわりのミニ三つ編み＋ゆる巻き"],
    ["cuteSideBun", "片側へ寄せたふんわりサイドお団子"],
    ["cuteLayeredBob", "丸みのあるレイヤーボブ＋薄め前髪"],
    ["cuteHeartHalfUp", "ハート風ねじりのハーフアップ"],
    ["cuteScarfPony", "細スカーフを結んだ低めポニー"],
    ["cuteBraidedCrown", "細い編み込みカチューシャヘア"],
    ["cuteFlippedLob", "毛先が弾む外ハネロブ"],
  ]);
  appendOptionGroup(hairSelect, "longRibbonHalfUp", "可愛いロングヘア（新着10）", [
    ["longRibbonHalfUp", "細リボンのゆる巻きハーフアップ"],
    ["longSwanWave", "艶のある大きなS字ウェーブ"],
    ["longSideTwist", "片側ねじり留めのさらさらロング"],
    ["longAiryBang", "薄め前髪のふんわりレイヤーロング"],
    ["longPearlBraid", "小粒パールを添えた片側編み込み"],
    ["longSoftHime", "顔まわりを整えたソフト姫カット"],
    ["longLowTwin", "ゆる巻きの大人ローツイン"],
    ["longScarfHalfUp", "細スカーフの編み込みハーフアップ"],
    ["longFeatherEnds", "毛先だけ軽く外へ流す羽根ロング"],
    ["longSideSweep", "片肩へ流す艶ストレート"],
  ]);
  appendOptionGroup(hairSelect, "twinLongVelvet", "大人可愛いロングツイン（新着6）", [
    ["twinLongVelvet", "細いベルベットリボンのローツイン"],
    ["twinLongWave", "毛先だけゆる巻きのミドルツイン"],
    ["twinLongBraid", "耳下から編むロングツイン三つ編み"],
    ["twinLongHalf", "長さを残した控えめハーフツイン"],
    ["twinLongBubble", "小粒の結び目を並べたロングツイン"],
    ["twinLongSide", "片側を前へ流したアシメローツイン"],
  ]);
  appendOptionGroup(hairSelect, "hanLinxinLongBraid", "VIVANT2・ハン リンシン風", [
    ["hanLinxinLongBraid", "黒髪を一本に編んだ非常に長い三つ編み"],
  ]);
  const lightingSelect = document.querySelector("#snsLightingPreset");
  appendOptionGroup(lightingSelect, "subwayFluorescent", "日常をドラマにする光", [
    ["subwayFluorescent", "地下鉄ホームの柔らかな白色光"], ["rainReflection", "雨上がりの路面反射光"],
    ["vendingGlow", "自動販売機の青白い光"], ["lastTrainAmber", "終電前の暖色駅照明"],
    ["convenienceSoft", "コンビニの明るい拡散光"], ["sunsetBacklight", "夕暮れの柔らかな逆光"],
    ["streetLampWarm", "暖色街灯の斜め光"], ["trainWindowBlue", "車窓から入る青い夜光"],
    ["morningPlatform", "朝のホームへ差す低い日差し"], ["cityBokeh", "街明かりが丸くぼける夜景光"],
  ]);
  const poseSelect = document.querySelector("#snsPosePreset");
  appendOptionGroup(poseSelect, "subwayPoleGlance", "好印象・ドキッとする仕草", [
    ["subwayPoleGlance", "地下鉄で手すりに触れて振り向く"], ["hairTieMoment", "髪を結び直しながら目を合わせる"],
    ["coatPocketLean", "コートのポケットへ手を入れて近づく"], ["scarfAdjustGaze", "マフラーを整えて見上げる"],
    ["bagBehindBack", "バッグを後ろ手に持って前傾する"], ["seatNextTap", "隣の空席を軽く示して微笑む"],
    ["shareEarphone", "片方のイヤホンを差し出す"], ["drinkOffer", "温かい飲み物を両手で差し出す"],
    ["doorHoldLookback", "ドアを押さえながら振り返る"], ["tiptoeWhisper", "つま先立ちで内緒話をする仕草"],
  ]);
  if (poseSelect && ![...poseSelect.options].some((option) => option.value === "highKick")) {
    const actionGroup = document.createElement("optgroup");
    actionGroup.label = "アクション";
    actionGroup.innerHTML = '<option value="highKick">ハイキックのポーズ</option><option value="spiderHero">スパイダーマン風ヒーロー着地ポーズ</option>';
    poseSelect.insertBefore(actionGroup, poseSelect.querySelector("optgroup"));
    const floorGroup = document.createElement("optgroup");
    floorGroup.label = "寝転がる・床ポーズ";
    floorGroup.innerHTML = '<option value="supineRelax">仰向けで寝転がりカメラを見る</option><option value="supineSleeping">仰向けで自然に眠っている</option><option value="playfulCrawl">四つん這いで可愛くハイハイする</option>';
    actionGroup.after(floorGroup);
    const cuteGroup = document.createElement("optgroup");
    cuteGroup.label = "可愛いポーズ";
    cuteGroup.innerHTML = '<option value="heartHands">両手でハートを作る</option><option value="cheekHands">両手を頬に添える</option><option value="doublePeace">顔の横でダブルピース</option><option value="nyanNyan">ニャンニャン｜両手で猫の前足ポーズ</option><option value="wanWan">ワンワン｜両手で犬の前足ポーズ</option><option value="sleeveCover">萌え袖で口元を隠す</option><option value="toeIn">つま先を内向きにして首をかしげる</option><option value="hugCushion">クッションを抱えて微笑む</option>';
    floorGroup.after(cuteGroup);
    const affectionateGroup = document.createElement("optgroup");
    affectionateGroup.label = "甘えるポーズ";
    affectionateGroup.innerHTML = '<option value="cuddleCushionGaze">クッションを抱えて甘えるように見上げる</option><option value="sleeveCling">相手の袖を軽くつまんで寄り添う</option><option value="handsTogetherGaze">両手を胸元で合わせて甘えるように見上げる</option><option value="shoulderLean">隣の相手の肩へ頭を預けて寄り添う</option><option value="blanketCheek">ブランケットへ頬を寄せて見つめる</option><option value="reachForHand">手をつなぎたそうに片手を差し出す</option>';
    cuteGroup.after(affectionateGroup);
    const dailyGroup = document.createElement("optgroup");
    dailyGroup.label = "日常・お着換え";
    dailyGroup.innerHTML = '<option value="gettingDressed">鏡の前で上着へ袖を通すお着換え中</option>';
    affectionateGroup.after(dailyGroup);
    const studioPoseGroup = document.createElement("optgroup");
    studioPoseGroup.label = "撮影で映える好印象ポーズ";
    studioPoseGroup.innerHTML = '<option value="fingerHeartNearFace">顔の横で小さな指ハート</option><option value="ribbonAdjust">リボンや襟元を整えながら目を合わせる</option><option value="jacketOnShoulder">上着を肩へ軽くかけて振り向く</option><option value="chairSideTurn">椅子に横向きで座って振り返る</option><option value="bouquetHug">小さな花束を両手で抱える</option><option value="curtainPeek">カーテンの端から顔をのぞかせる</option><option value="mirrorHalfTurn">鏡の前で半身に振り向く</option><option value="stepTowardCamera">カメラへ一歩近づいて微笑む</option><option value="handsBackLean">両手を後ろで組んで少し前傾</option><option value="seatedSideLegs">座って両脚を横へ自然にそろえる</option><option value="nightCornerGaze">夜の街角で立ち止まり見上げる</option><option value="oneStepCloser">帰り際に半歩近づいて見つめる</option><option value="bagStrapShy">バッグの持ち手を両手で持ちはにかむ</option><option value="wallSoftLean">壁際で肩を預けて振り返る</option>';
    dailyGroup.after(studioPoseGroup);
    const romancePoseGroup = document.createElement("optgroup");
    romancePoseGroup.label = "帰り道・恋の余韻";
    romancePoseGroup.innerHTML = '<option value="watchLastTrain">駅の時計を見てから相手を見上げる</option><option value="shareUmbrellaLean">相合い傘で肩を少し寄せる</option><option value="gentleSleeveHold">相手の袖口をそっとつまむ</option><option value="gateTurnBack">改札前で数歩進んで振り返る</option><option value="handAlmostTouch">手をつなぐ直前に指先を近づける</option>';
    studioPoseGroup.after(romancePoseGroup);
    const savedPose = getSocialCreativeProfile().posePreset;
    if ([...poseSelect.options].some((option) => option.value === savedPose)) poseSelect.value = savedPose;
  }
  const expressionSelect = document.querySelector("#snsHanakoExpression");
  appendOptionGroup(expressionSelect, "caughtLooking", "視線でドキッとする表情", [
    ["caughtLooking", "見つめていたのがばれた照れ顔"], ["onlyYouSmile", "相手だけに見せる小さな微笑み"],
    ["surpriseEyeContact", "不意に目が合った驚き笑顔"], ["whisperSecret", "内緒話をする直前の表情"],
    ["missedYou", "会えて安心したほっとする笑顔"], ["jealousPout", "少しだけ嫉妬した控えめな膨れ顔"],
    ["praiseShy", "褒められて目をそらす照れ笑い"], ["sleepyTrust", "安心して眠そうに見つめる表情"],
    ["comeCloserEyes", "もう少し近くへ来てほしい眼差し"], ["goodbyePause", "さよならを言う前のためらう微笑み"],
  ]);
  appendHanakoCatalogOptions("#snsOutfitPreset", hanakoExtraOutfits);
  appendHanakoCatalogOptions("#snsPosePreset", hanakoExtraPoses);
  appendHanakoCatalogOptions("#snsLocationPreset", hanakoExtraLocations);
  appendHanakoCatalogOptions("#snsHanakoExpression", hanakoExtraExpressions);
  appendHanakoCatalogOptions("#snsHairPreset", [{ label: "インフルエンサー女子・ロングヘア（新着20）", items: hanakoInfluencerDailyCatalog.hair }]);
  appendHanakoCatalogOptions("#snsCompositionPreset", [{ label: "インフルエンサー女子の構図（新着20）", items: hanakoInfluencerDailyCatalog.composition }]);
  Object.assign(hanakoExpressionOptions, Object.fromEntries(hanakoExtraExpressions.flatMap((group) => group.items.map((item) => [item.id, { label: item.label, prompt: item.prompt }]))));
  installHanakoPickers();
  renderHanakoGasSettings();
}

function appendHanakoCatalogOptions(selector, groups) {
  const select = document.querySelector(selector);
  if (!select) return;
  const known = new Set([...select.options].map((option) => option.value));
  for (const group of groups) {
    const optgroup = document.createElement("optgroup");
    optgroup.label = group.label;
    for (const item of group.items) {
      if (known.has(item.id)) continue;
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = item.label;
      if (item.id.startsWith("dailyGirl")) option.dataset.imagePrompt = item.prompt;
      optgroup.appendChild(option);
      known.add(item.id);
    }
    if (optgroup.children.length) select.appendChild(optgroup);
  }
}

function installHanakoPickers() {
  const ids = ["snsScenePreset", "snsOutfitPreset", "snsHairPreset", "snsPosePreset", "snsCompositionPreset", "snsLightingPreset", "snsLocationPreset", "snsHanakoExpression", "snsThreadsImageCount", "snsCarouselPreset", "snsHanakoPhotobookTheme", "snsHanakoPhotobookCount", "snsHanakoThreadsCount", "snsHanakoThreadsAbAxis", "snsHanakoThreadsAbB", ...Object.keys(hanakoGasFieldMap)];
  for (const id of ids) {
    const select = document.getElementById(id);
    if (select?.tagName !== "SELECT" || document.querySelector('[data-hanako-picker="' + id + '"]')) continue;
    const source = document.getElementById(hanakoGasFieldMap[id]) || select;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "hanako-picker-open";
    button.dataset.hanakoPicker = id;
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-controls", "hanakoChoiceDialog");
    button.setAttribute("aria-expanded", "false");
    const update = () => {
      const available = [...source.options].filter((option) => !option.disabled && !option.hidden && !option.parentElement?.disabled && !option.parentElement?.hidden).length;
      button.disabled = select.disabled || source.disabled || select.matches(":disabled") || source.matches(":disabled");
      button.textContent = button.disabled ? "この投稿形式では固定されています" : "🔎 名前・カテゴリから探す（" + available + "件）";
    };
    update();
    select.before(button);
    select.addEventListener("change", update);
    source.addEventListener("change", update);
    if (typeof MutationObserver !== "undefined") {
      const observer = new MutationObserver(update);
      observer.observe(source, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "hidden"] });
      if (source !== select) observer.observe(select, { attributes: true, attributeFilter: ["disabled", "hidden"] });
    }
    button.addEventListener("click", () => openHanakoPicker(select));
  }
}

function openHanakoPicker(select) {
  const source = document.getElementById(hanakoGasFieldMap[select.id]) || select;
  const controlDisabled = () => select.disabled || source.disabled || select.matches(":disabled") || source.matches(":disabled");
  if (controlDisabled()) return;
  const unavailable = (option) => !option || option.disabled || option.hidden || option.parentElement?.disabled || option.parentElement?.hidden;
  const titles = { snsScenePreset: "投稿シーン", snsOutfitPreset: "服装", snsHairPreset: "髪型", snsPosePreset: "ポーズ", snsCompositionPreset: "構図・視点", snsLightingPreset: "光・時間帯", snsLocationPreset: "場所", snsHanakoExpression: "表情", snsThreadsImageCount: "画像枚数", snsCarouselPreset: "複数枚の見せ方", snsHanakoPhotobookTheme: "写真集テーマ", snsHanakoPhotobookCount: "写真集枚数", snsHanakoThreadsCount: "投稿する画像枚数", snsHanakoThreadsAbAxis: "比べる項目", snsHanakoThreadsAbB: "B案" };
  const title = titles[source.id] || document.querySelector('label[for="' + select.id + '"]')?.textContent?.trim().slice(0, 60) || "選択肢";
  let dialog = document.getElementById("hanakoChoiceDialog");
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.id = "hanakoChoiceDialog";
    dialog.className = "hanako-choice-dialog";
    dialog.setAttribute("aria-labelledby", "hanakoChoiceTitle");
    dialog.setAttribute("aria-describedby", "hanakoChoiceMeta");
    dialog.innerHTML = '<div class="hanako-choice-head"><strong id="hanakoChoiceTitle"></strong><button type="button" id="hanakoChoiceClose" aria-label="選択画面を閉じる">×</button></div><p id="hanakoChoiceCurrent" class="hanako-choice-current"></p><input id="hanakoChoiceSearch" type="search" placeholder="名前やカテゴリで検索" aria-label="選択肢を検索"><div id="hanakoChoiceTools" class="hanako-choice-tools" role="group" aria-label="選択肢の絞り込み"></div><div id="hanakoChoiceCategories" class="hanako-choice-categories" role="group" aria-label="カテゴリ"></div><p id="hanakoChoiceMeta" class="hanako-choice-meta" role="status" aria-live="polite"></p><div id="hanakoChoiceResults" class="hanako-choice-results"></div>';
    document.body.appendChild(dialog);
    dialog.querySelector("#hanakoChoiceClose").addEventListener("click", () => dialog.close());
    dialog.addEventListener("cancel", (event) => { event.preventDefault(); dialog.close(); });
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener("close", () => {
      const opener = dialog.hanakoPickerOpener;
      if (opener?.dataset?.hanakoPicker) opener.setAttribute("aria-expanded", "false");
      if (opener?.isConnected) opener.focus({ preventScroll: true });
      dialog.hanakoPickerOpener = null;
    });
  }
  if (dialog.open) dialog.close();
  const opener = document.activeElement;
  dialog.hanakoPickerOpener = opener?.closest?.("dialog") ? select : opener;
  if (dialog.hanakoPickerOpener?.dataset?.hanakoPicker) dialog.hanakoPickerOpener.setAttribute("aria-expanded", "true");
  dialog.querySelector("#hanakoChoiceTitle").textContent = title + "を選ぶ";
  const current = dialog.querySelector("#hanakoChoiceCurrent");
  const search = dialog.querySelector("#hanakoChoiceSearch");
  const tools = dialog.querySelector("#hanakoChoiceTools");
  const categories = dialog.querySelector("#hanakoChoiceCategories");
  const meta = dialog.querySelector("#hanakoChoiceMeta");
  const results = dialog.querySelector("#hanakoChoiceResults");
  const historyKey = "hanako-option-picker-v1";
  let saved = openHanakoPicker.uiHistory || {};
  try { const raw = localStorage.getItem(historyKey); if (raw && raw.length <= 80000) saved = JSON.parse(raw); } catch {}
  const history = { favorites: {}, recent: {} };
  for (const kind of ["favorites", "recent"]) for (const id of Object.keys(titles)) {
    const list = saved?.[kind]?.[id];
    history[kind][id] = Array.isArray(list) ? [...new Set(list.filter((value) => typeof value === "string" && value.length <= 120))].slice(0, kind === "favorites" ? 30 : 12) : [];
  }
  const key = source.id;
  history.favorites[key] ||= [];
  history.recent[key] ||= [];
  const remember = () => { openHanakoPicker.uiHistory = history; try { localStorage.setItem(historyKey, JSON.stringify(history)); } catch {} };
  const fold = (value) => String(value).normalize("NFKC").toLocaleLowerCase("ja-JP").replace(/[ァ-ヶ]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60));
  let activeCategory = "すべて", scope = "all";
  search.value = "";
  search.placeholder = title + "の名前・カテゴリで検索";
  const render = () => {
    // Read live canonical options: mode changes and cloud restores may replace them while the dialog is open.
    const groups = [];
    for (const child of source.children) {
      if (child.hidden) continue;
      const options = (child.tagName === "OPTGROUP" ? [...child.children] : [child]).filter((option) => option.tagName === "OPTION" && !option.hidden);
      const label = child.tagName === "OPTGROUP" ? child.label : "基本・自動";
      const existing = groups.find((group) => group.label === label);
      if (existing) existing.options.push(...options); else if (options.length) groups.push({ label, options });
    }
    const options = groups.flatMap((group) => group.options), values = new Set(options.map((option) => option.value));
    history.favorites[key] = history.favorites[key].filter((value) => values.has(value));
    history.recent[key] = history.recent[key].filter((value) => values.has(value));
    const favorites = history.favorites[key], recent = history.recent[key];
    const selected = [...source.options].find((option) => option.value === select.value);
    current.textContent = "選択中：" + (selected?.textContent?.trim() || "未選択");
    const words = fold(search.value).trim().split(/\s+/).filter(Boolean);
    const matches = (group, option) => words.every((word) => fold(group.label + " " + option.textContent).includes(word)) && (scope === "all" || (scope === "favorites" ? favorites : recent).includes(option.value));
    const matchingGroups = groups.filter((group) => group.options.some((option) => matches(group, option)));
    if (activeCategory !== "すべて" && !matchingGroups.some((group) => group.label === activeCategory)) activeCategory = "すべて";
    tools.replaceChildren();
    for (const [value, label] of [["all", "すべて"], ["favorites", "お気に入り " + favorites.length], ["recent", "最近使った " + recent.length]]) {
      const button = document.createElement("button"); button.type = "button"; button.textContent = label; button.dataset.scope = value;
      button.classList.toggle("active", scope === value); button.setAttribute("aria-pressed", String(scope === value));
      button.addEventListener("click", () => { scope = value; activeCategory = "すべて"; render(); [...tools.children].find((item) => item.dataset.scope === value)?.focus(); });
      tools.appendChild(button);
    }
    categories.replaceChildren();
    for (const label of ["すべて", ...matchingGroups.map((group) => group.label)]) {
      const button = document.createElement("button"); button.type = "button"; button.textContent = label; button.dataset.category = label;
      button.classList.toggle("active", label === activeCategory); button.setAttribute("aria-pressed", String(label === activeCategory));
      button.addEventListener("click", () => { activeCategory = label; render(); [...categories.children].find((item) => item.dataset.category === label)?.focus(); });
      categories.appendChild(button);
    }
    results.replaceChildren();
    let count = 0, restricted = 0;
    for (const group of matchingGroups) {
      if (activeCategory !== "すべて" && activeCategory !== group.label) continue;
      let filtered = group.options.filter((option) => matches(group, option));
      if (scope === "recent") filtered = filtered.sort((a, b) => recent.indexOf(a.value) - recent.indexOf(b.value));
      const heading = document.createElement("h4"); heading.textContent = group.label; results.appendChild(heading);
      for (const option of filtered) {
        count++;
        const disabled = controlDisabled() || unavailable(option); if (disabled) restricted++;
        const row = document.createElement("div"); row.className = "hanako-choice-result-row";
        const button = document.createElement("button"); button.type = "button"; button.className = "hanako-choice-option";
        button.dataset.choiceValue = option.value; button.disabled = disabled;
        const selected = option.value === select.value;
        button.classList.toggle("selected", selected); button.setAttribute("aria-pressed", String(selected));
        const name = document.createElement("span"); name.textContent = option.textContent.trim(); button.appendChild(name);
        if (selected || disabled) { const status = document.createElement("small"); status.textContent = disabled ? "この設定では選択できません" : "✓ 選択中"; button.appendChild(status); }
        button.addEventListener("click", () => {
          const latest = [...source.options].find((item) => item.value === option.value);
          const target = [...select.options].find((item) => item.value === option.value);
          if (controlDisabled() || unavailable(latest) || unavailable(target)) { render(); meta.textContent = "設定が更新されました。選択できる項目を選び直してください。"; return; }
          select.value = option.value;
          select.dispatchEvent(new Event("change", { bubbles: true }));
          // Existing mode handlers may normalize a requested choice; remember only the applied value.
          if (select.value === option.value) { history.recent[key] = [option.value, ...history.recent[key].filter((value) => value !== option.value)].slice(0, 12); remember(); }
          dialog.close();
        });
        const favorite = document.createElement("button"); favorite.type = "button"; favorite.className = "hanako-choice-favorite"; favorite.dataset.choiceFavorite = option.value;
        const liked = favorites.includes(option.value); favorite.textContent = liked ? "★" : "☆"; favorite.setAttribute("aria-pressed", String(liked));
        favorite.setAttribute("aria-label", option.textContent.trim() + (liked ? "をお気に入りから外す" : "をお気に入りに登録"));
        favorite.addEventListener("click", () => {
          const list = history.favorites[key], exists = list.includes(option.value);
          if (!exists && list.length >= 30) { meta.textContent = "お気に入りは項目ごとに30件までです。不要な★を外してから登録してください。"; return; }
          history.favorites[key] = exists ? list.filter((value) => value !== option.value) : [...list, option.value]; remember(); render();
          [...results.querySelectorAll("[data-choice-favorite]")].find((item) => item.dataset.choiceFavorite === option.value)?.focus();
        });
        row.append(button, favorite); results.appendChild(row);
      }
    }
    meta.textContent = count + "件を表示" + (restricted ? " ／ " + restricted + "件は現在の設定で選択不可" : "") + "。★と履歴はこの端末だけに保存します。";
    if (!count) { const empty = document.createElement("p"); empty.className = "hanako-choice-empty"; empty.textContent = scope === "favorites" ? "お気に入りがありません。すべてから☆を押して登録できます。" : scope === "recent" ? "最近使った項目がありません。すべてから選んでください。" : "該当する選択肢がありません。キーワードを短くするか、すべてのカテゴリで探してください。"; results.appendChild(empty); }
  };
  search.oninput = render;
  render();
  dialog.showModal();
  search.focus();
}

queueMicrotask(initialize);

function initialize() {
  const syncAppVersion = document.querySelector("#syncAppVersion");
  if (syncAppVersion) syncAppVersion.textContent = APP_VERSION === "開発版" ? APP_VERSION : `v${APP_VERSION}`;
  document.querySelector("#forceAppUpdate")?.addEventListener("click", (event) => {
    forceAppUpdate(event.currentTarget?.dataset?.latestVersion || "");
  });
  profileText.value = state.profile || defaultProfile;
  document.querySelector('input[name="date"]').valueAsDate = new Date();
  hydrateCustomBrandAssets();
  restorePersistedCustomBrandAssets();
  applyAppearance();
  bindAppearancePicker();
  bindAiProviderSelectors();
  bindHomeAvatarCoverflow();
  requestPersistentPhotoStorage();
  registerPwa();
  checkPublishedAppVersion();
  bindNavigation();
  bindForms();
  bindActions();
  bindPhase2Actions();
  bindPhase3Actions();
  bindPhase4Actions();
  bindCloudSync();
  bindHanakoDaily();
  enhanceCoordinateSelectOptions();
  renderProducts();
  renderDailySelection();
  renderOpsPipeline();
  renderOwnRoomPostedPanel();
  renderProductOptions();
  restoreGeneratorPreferences();
  initializeHanakoDefaultMode();
  renderRoomProductOptions();
  renderCoordinateOptions();
  renderCoordinatePhotoLibrary();
  refreshCoordinatePhotoLibraryUrls();
  renderRoomQueue();
  renderCalendar();
  renderMetrics();
  renderPhase2Panels();
  renderAiAgentDashboard();
  ensurePhase4DailyRun();
  renderAiLearningDashboard();
  renderLearningHint();
  renderChecks("");
  renderHome();
}

function getSelectedAiName() {
  return selectedAiProvider === "chatgpt" ? "ChatGPT" : "Gemini";
}

function adaptPromptToSelectedAi(value) {
  return String(value || "").replace(/Gemini|ChatGPT/g, getSelectedAiName());
}

function renderAiDestinationButtons() {
  const chatGptSelected = selectedAiProvider === "chatgpt";
  [
    "sendSocialGeminiImage",
    "sendSocialGeminiCopy",
    "openSocialGeminiImage",
    "openSocialGeminiCopy",
    "shareCoordinateToGemini",
    "openGemini",
    "openRoomSelectedAi",
    "openRoomImageGemini",
    "openRoomCollectionAi",
  ].forEach((id) => {
    const button = document.querySelector(`#${id}`);
    if (!button) return;
    button.classList.toggle("chatgpt-transfer-button", chatGptSelected);
    if (chatGptSelected) button.dataset.aiDestination = "ChatGPT";
    else delete button.dataset.aiDestination;
  });
}

function bindAiProviderSelectors() {
  const selectors = document.querySelectorAll(".ai-provider-select");
  selectors.forEach((select) => {
    select.value = selectedAiProvider;
    select.addEventListener("change", () => {
      selectedAiProvider = select.value === "chatgpt" ? "chatgpt" : "gemini";
      localStorage.setItem("hanako-ai-provider", selectedAiProvider);
      selectors.forEach((item) => { item.value = selectedAiProvider; });
      [coordGeminiPrompt, coordGeminiCaptionPrompt, snsGeminiPrompt, snsGeminiCopyPrompt, document.querySelector("#roomImagePrompt")]
        .filter(Boolean)
        .forEach((output) => { output.value = adaptPromptToSelectedAi(output.value); });
      renderAiDestinationButtons();
      showToast(`${getSelectedAiName()}を使う設定にしました`);
    });
  });
  renderAiDestinationButtons();
}

function bindAppearancePicker() {
  document.querySelectorAll("[data-avatar-theme]").forEach((button) => {
    button.addEventListener("click", () => {
      selectAppearanceTheme(button.dataset.avatarTheme);
    });
  });
  document.querySelector("#customAvatarInput")?.addEventListener("change", uploadCustomAvatar);
  document.querySelector("#customCoverInput")?.addEventListener("change", uploadCustomCover);
  document.querySelector("#resetCustomBrand")?.addEventListener("click", resetCustomBrandAssets);
}

function selectAppearanceTheme(themeName, scrollCoverflow = true) {
  if (!avatarThemes[themeName]) return;
  if (themeName === "custom" && !state.appearance?.customAvatar) return;
  state.appearance = { ...state.appearance, avatarTheme: themeName };
  applyAppearance();
  saveState();
  syncHomeAvatarCoverflow(scrollCoverflow);
  showToast(`${avatarThemes[themeName].label}に着替えました`);
}

function applyAppearance() {
  hydrateCustomBrandAssets();
  const themeName = avatarThemes[state.appearance?.avatarTheme] ? state.appearance.avatarTheme : "original";
  const theme = avatarThemes[themeName];
  state.appearance ||= {};
  state.appearance.avatarTheme = themeName;

  document.querySelectorAll("[data-app-avatar]").forEach((image) => {
    image.src = theme.avatar;
  });
  document.querySelectorAll("[data-avatar-theme]").forEach((button) => {
    const selected = button.dataset.avatarTheme === themeName;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-checked", String(selected));
  });
  syncHomeAvatarCoverflow(false);
  if (socialHanakoTeacherMode === "appearance") {
    resolveSocialHanakoTeacher(false);
    updateSocialHanakoTeacherPreview();
  }
  syncSocialHanakoTeacherCoverflow(false);

  const manifestLink = document.querySelector("#appManifestLink");
  const favicon = document.querySelector("#appFavicon");
  const appleTouchIcon = document.querySelector("#appleTouchIcon");
  if (manifestLink) manifestLink.href = theme.manifest;
  if (favicon) favicon.href = theme.icon;
  if (appleTouchIcon) appleTouchIcon.href = theme.icon;

  if (hanakoTeacherMode === "appearance") {
    currentHanakoTeacher = hanakoTeacherGuides.find((guide) => guide.id === themeName)
      || (themeName === "custom" ? {
        id: "custom",
        name: "自作アイコンのハナコ先生",
        avatar: theme.avatar,
        tone: "自分で選んだアイコンでコーデを解説",
      } : hanakoTeacherGuides[0]);
    updateHanakoTeacherPreview();
    if (coordinateOutput?.value.trim() && isHanakoTeacherPattern()) {
      const coordinate = getSelectedCoordinate();
      drawCoordinateBoard(coordinate, coordinateOutput.value);
    }
  }
}

function hydrateCustomBrandAssets() {
  state.appearance ||= { avatarTheme: "original" };
  const customAvatar = state.appearance.customAvatar || "";
  const customCover = state.appearance.customCover || "";
  const customChoice = document.querySelector("#customAvatarChoice");
  const customPreview = document.querySelector("#customAvatarPreview");
  const homeCover = document.querySelector("#homeCoverImage");
  const status = document.querySelector("#customBrandStatus");

  avatarThemes.custom.avatar = customAvatar || "icons/hanako-avatar.jpg";
  avatarThemes.custom.icon = customAvatar || "icons/icon-192.png";
  if (customChoice) customChoice.hidden = !customAvatar;
  if (customPreview) customPreview.src = avatarThemes.custom.avatar;
  if (homeCover) homeCover.src = customCover || "covers/rakuten-room-cover-hanako-v5.jpg";
  if (status) {
    const saved = [customAvatar && "アイコン", customCover && "カバー"].filter(Boolean);
    status.textContent = saved.length ? `${saved.join("と")}を自作画像に設定中です。` : "画像を選ぶと、この端末と同期データへ保存されます。";
  }
}

async function uploadCustomAvatar(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    validateCustomImage(file);
    const dataUrl = await resizeCustomImage(file, 512, 512);
    state.appearance = { ...state.appearance, customAvatar: dataUrl, avatarTheme: "custom" };
    await persistCustomBrandAsset("avatar", dataUrl);
    hydrateCustomBrandAssets();
    applyAppearance();
    saveState();
    renderHomeAvatarCoverflow();
    syncHanakoTeacherCoverflow(false);
    showToast("自作アイコンを設定しました");
  } catch (error) {
    showToast(error.message || "アイコン画像を読み込めませんでした");
  } finally {
    event.target.value = "";
  }
}

async function uploadCustomCover(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    validateCustomImage(file);
    state.appearance = { ...state.appearance, customCover: await resizeCustomImage(file, 1600, 562) };
    await persistCustomBrandAsset("cover", state.appearance.customCover);
    hydrateCustomBrandAssets();
    saveState();
    showToast("自作カバーを設定しました");
  } catch (error) {
    showToast(error.message || "カバー画像を読み込めませんでした");
  } finally {
    event.target.value = "";
  }
}

function validateCustomImage(file) {
  if (!file.type.startsWith("image/")) throw new Error("画像ファイルを選んでください");
  if (file.size > 15 * 1024 * 1024) throw new Error("画像は15MB以下にしてください");
}

async function resizeCustomImage(file, targetWidth, targetHeight) {
  const source = await readFileAsDataUrl(file);
  const image = await loadImage(source);
  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  drawCoverImage(ctx, image, 0, 0, targetWidth, targetHeight, 0);
  return canvas.toDataURL("image/jpeg", targetWidth === targetHeight ? 0.9 : 0.86);
}

async function resetCustomBrandAssets() {
  state.appearance ||= {};
  delete state.appearance.customAvatar;
  delete state.appearance.customCover;
  if (state.appearance.avatarTheme === "custom") state.appearance.avatarTheme = "original";
  await removePersistedCustomBrandAssets();
  hydrateCustomBrandAssets();
  applyAppearance();
  saveState();
  renderHomeAvatarCoverflow();
  syncHanakoTeacherCoverflow(false);
  showToast("自作画像を外しました");
}

async function persistCustomBrandAsset(kind, dataUrl) {
  if (!dataUrl) return;
  const file = dataUrlToFile(dataUrl, `custom-${kind}.jpg`);
  await writePrivateMediaAsset(`brand:${kind}`, file);
  if (!("caches" in window)) return;
  try {
    const cache = await caches.open(COORDINATE_PHOTO_CACHE);
    await cache.put(new URL(`./__brand_asset__/${kind}`, location.href).href, new Response(file, { headers: { "Content-Type": file.type || "image/jpeg" } }));
  } catch {
    // localStorage側の画像はそのまま利用する。
  }
}

async function restorePersistedCustomBrandAssets() {
  try {
    const cache = "caches" in window ? await caches.open(COORDINATE_PHOTO_CACHE) : null;
    const [avatarIndexed, coverIndexed, avatarResponse, coverResponse] = await Promise.all([
      readPrivateMediaAsset("brand:avatar"),
      readPrivateMediaAsset("brand:cover"),
      cache?.match(new URL("./__brand_asset__/avatar", location.href).href),
      cache?.match(new URL("./__brand_asset__/cover", location.href).href),
    ]);
    const avatarBlob = avatarIndexed || (avatarResponse ? await avatarResponse.blob() : null);
    const coverBlob = coverIndexed || (coverResponse ? await coverResponse.blob() : null);
    if (!avatarIndexed && avatarBlob) await writePrivateMediaAsset("brand:avatar", avatarBlob);
    if (!coverIndexed && coverBlob) await writePrivateMediaAsset("brand:cover", coverBlob);
    state.appearance ||= { avatarTheme: "original" };
    let restored = false;
    if (state.appearance.customAvatar && !avatarBlob) await persistCustomBrandAsset("avatar", state.appearance.customAvatar);
    if (state.appearance.customCover && !coverBlob) await persistCustomBrandAsset("cover", state.appearance.customCover);
    if (!state.appearance.customAvatar && avatarBlob) {
      state.appearance.customAvatar = await readOriginalFileAsDataUrl(avatarBlob);
      state.appearance.avatarTheme = "custom";
      restored = true;
    }
    if (!state.appearance.customCover && coverBlob) {
      state.appearance.customCover = await readOriginalFileAsDataUrl(coverBlob);
      restored = true;
    }
    if (!restored) return;
    persistAppStateSafely();
    hydrateCustomBrandAssets();
    applyAppearance();
    renderHomeAvatarCoverflow();
    syncHanakoTeacherCoverflow(false);
  } catch {
    // 復元できない場合も標準画像でアプリを継続する。
  }
}

async function removePersistedCustomBrandAssets() {
  await Promise.all([deletePrivateMediaAsset("brand:avatar"), deletePrivateMediaAsset("brand:cover")]);
  if (!("caches" in window)) return;
  try {
    const cache = await caches.open(COORDINATE_PHOTO_CACHE);
    await Promise.all([
      cache.delete(new URL("./__brand_asset__/avatar", location.href).href),
      cache.delete(new URL("./__brand_asset__/cover", location.href).href),
    ]);
  } catch {
    // 既に削除済みなら何もしない。
  }
}

function bindHomeAvatarCoverflow() {
  const coverflow = document.querySelector("#homeAvatarCoverflow");
  if (!coverflow || coverflow.dataset.bound === "true") return;
  coverflow.dataset.bound = "true";
  coverflow.addEventListener("click", (event) => {
    const card = event.target.closest("[data-home-avatar-theme]");
    if (card) selectAppearanceTheme(card.dataset.homeAvatarTheme, false);
  });
  coverflow.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    stepHomeAvatarCoverflow(event.key === "ArrowRight" ? 1 : -1);
  });
  coverflow.addEventListener("scroll", () => window.requestAnimationFrame(paintHomeAvatarCoverflow), { passive: true });
  document.querySelector("#homeAvatarCoverflowPrev")?.addEventListener("click", () => stepHomeAvatarCoverflow(-1));
  document.querySelector("#homeAvatarCoverflowNext")?.addEventListener("click", () => stepHomeAvatarCoverflow(1));
  window.addEventListener("resize", paintHomeAvatarCoverflow, { passive: true });
  renderHomeAvatarCoverflow();
}

function renderHomeAvatarCoverflow() {
  const coverflow = document.querySelector("#homeAvatarCoverflow");
  if (!coverflow) return;
  const items = [...document.querySelectorAll("#avatarPicker [data-avatar-theme]")]
    .map((button) => button.dataset.avatarTheme)
    .filter((themeName) => themeName !== "custom" || Boolean(state.appearance?.customAvatar))
    .filter((themeName, index, values) => avatarThemes[themeName] && values.indexOf(themeName) === index)
    .map((themeName) => ({ id: themeName, ...avatarThemes[themeName] }));
  coverflow.innerHTML = items.map((item) => `
    <button class="teacher-coverflow-card home-avatar-coverflow-card" type="button" role="option" aria-selected="false" data-home-avatar-theme="${item.id}" title="${escapeHtml(item.label)}">
      <span class="teacher-coverflow-image-wrap"><img src="${item.avatar}" alt=""></span>
      <strong>${escapeHtml(item.label)}</strong>
    </button>`).join("");
  syncHomeAvatarCoverflow(true);
}

function syncHomeAvatarCoverflow(scrollSelected = false) {
  const coverflow = document.querySelector("#homeAvatarCoverflow");
  if (!coverflow) return;
  const selectedId = state.appearance?.avatarTheme || "original";
  coverflow.querySelectorAll("[data-home-avatar-theme]").forEach((card) => {
    const selected = card.dataset.homeAvatarTheme === selectedId;
    card.classList.toggle("selected", selected);
    card.setAttribute("aria-selected", String(selected));
  });
  paintHomeAvatarCoverflow();
  if (scrollSelected) {
    const selectedCard = coverflow.querySelector(`[data-home-avatar-theme="${selectedId}"]`);
    selectedCard?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }
}

function stepHomeAvatarCoverflow(direction) {
  const coverflow = document.querySelector("#homeAvatarCoverflow");
  if (!coverflow) return;
  const cards = [...coverflow.querySelectorAll("[data-home-avatar-theme]")];
  if (!cards.length) return;
  const selectedId = state.appearance?.avatarTheme || "original";
  const currentIndex = Math.max(0, cards.findIndex((card) => card.dataset.homeAvatarTheme === selectedId));
  const nextIndex = (currentIndex + direction + cards.length) % cards.length;
  selectAppearanceTheme(cards[nextIndex].dataset.homeAvatarTheme, true);
}

function paintHomeAvatarCoverflow() {
  const coverflow = document.querySelector("#homeAvatarCoverflow");
  if (!coverflow) return;
  const center = coverflow.getBoundingClientRect().left + coverflow.clientWidth / 2;
  coverflow.querySelectorAll("[data-home-avatar-theme]").forEach((card) => {
    const bounds = card.getBoundingClientRect();
    const offset = (bounds.left + bounds.width / 2 - center) / Math.max(bounds.width, 1);
    const distance = Math.min(3, Math.abs(offset));
    card.style.setProperty("--cover-rotate", `${offset * -22}deg`);
    card.style.setProperty("--cover-scale", String(Math.max(0.74, 1 - distance * 0.15)));
    card.style.setProperty("--cover-opacity", String(Math.max(0.5, 1 - distance * 0.2)));
    card.style.setProperty("--cover-z", String(Math.round(20 - distance * 5)));
  });
}

function loadState() {
  const saved = localStorage.getItem("hanako-room-ops");
  if (!saved) {
    return {
      profile: defaultProfile,
      products: starterProducts,
      drafts: [],
      calendar: [],
      metrics: [],
      roomQueue: [],
      ownRoomUrl: "",
      ownRoomPostedItems: [],
    };
  }

  try {
    return normalizeState(JSON.parse(saved));
  } catch {
    return {
      profile: defaultProfile,
      products: starterProducts,
      drafts: [],
      calendar: [],
      metrics: [],
      roomQueue: [],
      ownRoomUrl: "",
      ownRoomPostedItems: [],
    };
  }
}

function normalizeState(value) {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  return {
    ...source,
    profile: typeof source.profile === "string" ? migrateProfileText(source.profile) : defaultProfile,
    products: Array.isArray(source.products) ? source.products.filter((item) => item && typeof item === "object") : [],
    drafts: Array.isArray(source.drafts) ? source.drafts : [],
    calendar: Array.isArray(source.calendar) ? source.calendar : [],
    metrics: Array.isArray(source.metrics) ? source.metrics : [],
    socialPatternPosts: Array.isArray(source.socialPatternPosts) ? source.socialPatternPosts : [],
    socialPatternAnalysis: source.socialPatternAnalysis && typeof source.socialPatternAnalysis === "object" ? source.socialPatternAnalysis : {},
    socialCreativeProfile: source.socialCreativeProfile && typeof source.socialCreativeProfile === "object" ? source.socialCreativeProfile : {},
    roomQueue: Array.isArray(source.roomQueue) ? source.roomQueue : [],
    ownRoomUrl: typeof source.ownRoomUrl === "string" ? source.ownRoomUrl : "",
    ownRoomPostedItems: Array.isArray(source.ownRoomPostedItems) ? source.ownRoomPostedItems : [],
    roomCollectionDrafts: Array.isArray(source.roomCollectionDrafts) ? source.roomCollectionDrafts : [],
    coordinatePhotos: Array.isArray(source.coordinatePhotos) ? source.coordinatePhotos : [],
    appearance: source.appearance && typeof source.appearance === "object" ? source.appearance : { avatarTheme: "original" },
    collections: Array.isArray(source.collections) ? source.collections : [],
    dailySelections: Array.isArray(source.dailySelections) ? source.dailySelections : [],
    postPlans: Array.isArray(source.postPlans) ? source.postPlans : [],
    posts: Array.isArray(source.posts) ? source.posts : [],
    userDecisions: Array.isArray(source.userDecisions) ? source.userDecisions : [],
    duplicateMatches: Array.isArray(source.duplicateMatches) ? source.duplicateMatches : [],
    collectionRuleVersions: Array.isArray(source.collectionRuleVersions) ? source.collectionRuleVersions : [],
    collectionMemberships: Array.isArray(source.collectionMemberships) ? source.collectionMemberships : [],
    collectionBalanceSnapshots: Array.isArray(source.collectionBalanceSnapshots) ? source.collectionBalanceSnapshots : [],
    postSimilarities: Array.isArray(source.postSimilarities) ? source.postSimilarities : [],
    decisionInboxItems: Array.isArray(source.decisionInboxItems) ? source.decisionInboxItems : [],
    csvImports: Array.isArray(source.csvImports) ? source.csvImports : [],
    csvColumnMappings: Array.isArray(source.csvColumnMappings) ? source.csvColumnMappings : [],
    csvImportRows: Array.isArray(source.csvImportRows) ? source.csvImportRows : [],
    salesResults: Array.isArray(source.salesResults) ? source.salesResults : [],
    salesAttributions: Array.isArray(source.salesAttributions) ? source.salesAttributions : [],
    performanceAggregates: Array.isArray(source.performanceAggregates) ? source.performanceAggregates : [],
    scoreAdjustments: Array.isArray(source.scoreAdjustments) ? source.scoreAdjustments : [],
    weeklyInsights: Array.isArray(source.weeklyInsights) ? source.weeklyInsights : [],
    ruleConflicts: Array.isArray(source.ruleConflicts) ? source.ruleConflicts : [],
    automationDecisions: Array.isArray(source.automationDecisions) ? source.automationDecisions : [],
    aiProductEvaluations: Array.isArray(source.aiProductEvaluations) ? source.aiProductEvaluations : [],
    aiPostPlans: Array.isArray(source.aiPostPlans) ? source.aiPostPlans : [],
    aiImageJobs: Array.isArray(source.aiImageJobs) ? source.aiImageJobs : [],
    aiCopyBundles: Array.isArray(source.aiCopyBundles) ? source.aiCopyBundles : [],
    aiCollectionSuggestions: Array.isArray(source.aiCollectionSuggestions) ? source.aiCollectionSuggestions : [],
    aiRepostSuggestions: Array.isArray(source.aiRepostSuggestions) ? source.aiRepostSuggestions : [],
    aiSalesInsights: Array.isArray(source.aiSalesInsights) ? source.aiSalesInsights : [],
    aiImprovementReports: Array.isArray(source.aiImprovementReports) ? source.aiImprovementReports : [],
    aiSchedulePlans: Array.isArray(source.aiSchedulePlans) ? source.aiSchedulePlans : [],
    aiAssistantMessages: Array.isArray(source.aiAssistantMessages) ? source.aiAssistantMessages : [],
    aiAgentRuns: Array.isArray(source.aiAgentRuns) ? source.aiAgentRuns : [],
    aiLearningProfile: source.aiLearningProfile && typeof source.aiLearningProfile === "object" ? source.aiLearningProfile : {},
    aiLearningEvents: Array.isArray(source.aiLearningEvents) ? source.aiLearningEvents : [],
    aiDailyRetrospectives: Array.isArray(source.aiDailyRetrospectives) ? source.aiDailyRetrospectives : [],
    aiImprovementPlans: Array.isArray(source.aiImprovementPlans) ? source.aiImprovementPlans : [],
    aiWeightProposals: Array.isArray(source.aiWeightProposals) ? source.aiWeightProposals : [],
    aiWinPatterns: Array.isArray(source.aiWinPatterns) ? source.aiWinPatterns : [],
    aiLosePatterns: Array.isArray(source.aiLosePatterns) ? source.aiLosePatterns : [],
    aiExperimentPlans: Array.isArray(source.aiExperimentPlans) ? source.aiExperimentPlans : [],
    aiBrandKnowledge: Array.isArray(source.aiBrandKnowledge) ? source.aiBrandKnowledge : [],
    aiBackgroundKnowledge: Array.isArray(source.aiBackgroundKnowledge) ? source.aiBackgroundKnowledge : [],
    aiCopyKnowledge: Array.isArray(source.aiCopyKnowledge) ? source.aiCopyKnowledge : [],
    aiImageKnowledge: Array.isArray(source.aiImageKnowledge) ? source.aiImageKnowledge : [],
    aiSimulations: Array.isArray(source.aiSimulations) ? source.aiSimulations : [],
    aiWeeklyMeetings: Array.isArray(source.aiWeeklyMeetings) ? source.aiWeeklyMeetings : [],
    aiMonthlyMeetings: Array.isArray(source.aiMonthlyMeetings) ? source.aiMonthlyMeetings : [],
    aiKnowledgeBase: Array.isArray(source.aiKnowledgeBase) ? source.aiKnowledgeBase : [],
    aiPhase4Runs: Array.isArray(source.aiPhase4Runs) ? source.aiPhase4Runs : [],
    jobRuns: Array.isArray(source.jobRuns) ? source.jobRuns : [],
    errorLogs: Array.isArray(source.errorLogs) ? source.errorLogs : [],
  };
}

function ensureOpsState(target = state) {
  target.collections ||= window.HanakoOpsEngine?.defaultCollections?.() || [];
  target.dailySelections ||= [];
  target.postPlans ||= [];
  target.posts ||= [];
  target.roomCollectionDrafts ||= [];
  target.ownRoomUrl ||= "";
  target.ownRoomPostedItems ||= [];
  target.userDecisions ||= [];
  target.duplicateMatches ||= [];
  target.collectionRuleVersions ||= [];
  target.collectionMemberships ||= [];
  target.collectionBalanceSnapshots ||= [];
  target.postSimilarities ||= [];
  target.decisionInboxItems ||= [];
  target.csvImports ||= [];
  target.csvColumnMappings ||= [];
  target.csvImportRows ||= [];
  target.salesResults ||= [];
  target.salesAttributions ||= [];
  target.performanceAggregates ||= [];
  target.scoreAdjustments ||= [];
  target.weeklyInsights ||= [];
  target.ruleConflicts ||= [];
  target.automationDecisions ||= [];
  target.aiProductEvaluations ||= [];
  target.aiPostPlans ||= [];
  target.aiImageJobs ||= [];
  target.aiCopyBundles ||= [];
  target.aiCollectionSuggestions ||= [];
  target.aiRepostSuggestions ||= [];
  target.aiSalesInsights ||= [];
  target.aiImprovementReports ||= [];
  target.aiSchedulePlans ||= [];
  target.aiAssistantMessages ||= [];
  target.aiAgentRuns ||= [];
  target.aiLearningProfile ||= {};
  target.aiLearningEvents ||= [];
  target.aiDailyRetrospectives ||= [];
  target.aiImprovementPlans ||= [];
  target.aiWeightProposals ||= [];
  target.aiWinPatterns ||= [];
  target.aiLosePatterns ||= [];
  target.aiExperimentPlans ||= [];
  target.aiBrandKnowledge ||= [];
  target.aiBackgroundKnowledge ||= [];
  target.aiCopyKnowledge ||= [];
  target.aiImageKnowledge ||= [];
  target.aiSimulations ||= [];
  target.aiWeeklyMeetings ||= [];
  target.aiMonthlyMeetings ||= [];
  target.aiKnowledgeBase ||= [];
  target.aiPhase4Runs ||= [];
  target.jobRuns ||= [];
  target.errorLogs ||= [];
  if (window.HanakoPhase2Engine) {
    target.collections = window.HanakoPhase2Engine.defaultCollectionRules(target.collections);
  }
  target.products = (target.products || []).map((product) => enrichProductForOps(product));
  return target;
}

function enrichProductForOps(product) {
  if (!product || !window.HanakoOpsEngine?.enrichProduct) return product;
  const enriched = window.HanakoOpsEngine.enrichProduct(product);
  return {
    ...product,
    ops: {
      ...(product.ops || {}),
      source: enriched.source,
      shopCode: enriched.shopCode,
      itemCode: enriched.itemCode,
      normalizedUrl: enriched.normalizedUrl,
      canonicalProductId: enriched.canonicalProductId,
      productFamilyId: enriched.productFamilyId,
      normalizedProductName: enriched.normalizedProductName,
      modelNumber: enriched.modelNumber,
      janCode: enriched.janCode,
      color: enriched.color,
      size: enriched.size,
      canonicalConfidence: enriched.canonicalConfidence,
    },
    details: {
      ...(product.details || {}),
      brand: enriched.brand || product.details?.brand || "",
      color: enriched.color || product.details?.color || "",
      size: enriched.size || product.details?.size || "",
    },
  };
}

function migrateProfileText(profile) {
  return String(profile || "")
    .replace(/^🍛[^\n]*渋谷[^\n]*グルメ[^\n]*$/gm, "🌍 海外旅行好き｜95か国を旅して世界の可愛いを発掘");
}

function saveState() {
  state.profile = profileText.value;
  state.updatedAt = new Date().toISOString();
  hasMeaningfulLocalData = true;
  persistAppStateSafely();
  renderHome();
  if (!suppressCloudSave) scheduleCloudSave();
}

function persistAppStateSafely() {
  try {
    localStorage.setItem("hanako-room-ops", JSON.stringify(state));
    return true;
  } catch (error) {
    if (!isStorageQuotaError(error)) throw error;
    console.warn("[Hanako storage quota] compacting local state before retry", error);
  }

  try {
    const compactState = buildCompactLocalState(state);
    localStorage.setItem("hanako-room-ops", JSON.stringify(compactState));
    Object.assign(state, compactState);
    showStorageQuotaNotice();
    return true;
  } catch (retryError) {
    console.error("[Hanako storage quota] failed to save compacted state", {
      name: retryError?.name,
      message: retryError?.message,
    });
    showStorageQuotaNotice("iPhone内の保存容量がいっぱいです。写真プレビューを整理してから、作成は続けます。");
    return false;
  }
}

function isStorageQuotaError(error) {
  return error?.name === "QuotaExceededError"
    || error?.name === "NS_ERROR_DOM_QUOTA_REACHED"
    || /quota|storage|exceeded/i.test(String(error?.message || ""));
}

function buildCompactLocalState(source) {
  const clone = JSON.parse(JSON.stringify(source || {}));
  clone.coordinatePhotos = Array.isArray(clone.coordinatePhotos)
    ? clone.coordinatePhotos.map((photo) => ({
      id: photo.id,
      name: photo.name,
      path: photo.path,
      signedUrl: photo.signedUrl,
      expiresAt: photo.expiresAt,
      createdAt: photo.createdAt,
    }))
    : [];
  if (Array.isArray(clone.products)) {
    clone.products = clone.products.map((product) => ({
      ...product,
      image: isLargeInlineImage(product.image) ? "" : product.image,
    }));
  }
  if (clone.appearance) {
    if (isLargeInlineImage(clone.appearance.customCover, 220000)) clone.appearance.customCover = "";
    if (isLargeInlineImage(clone.appearance.customAvatar, 220000)) {
      clone.appearance.customAvatar = "";
      if (clone.appearance.avatarTheme === "custom") clone.appearance.avatarTheme = "original";
    }
  }
  stripLargeInlineImages(clone);
  return clone;
}

function stripLargeInlineImages(value) {
  if (!value || typeof value !== "object") return;
  Object.keys(value).forEach((key) => {
    const item = value[key];
    if (typeof item === "string") {
      if (isLargeInlineImage(item, 120000)) value[key] = "";
    } else if (item && typeof item === "object") {
      stripLargeInlineImages(item);
    }
  });
}

function isLargeInlineImage(value, limit = 160000) {
  return typeof value === "string" && value.startsWith("data:image/") && value.length > limit;
}

function showStorageQuotaNotice(message = "iPhone内の保存容量がいっぱいだったため、重い一時画像だけ整理しました。投稿文とコーデ作成は続けられます。") {
  showToast(message);
  const activeViewName = getActiveViewName();
  const roomStatus = document.querySelector("#roomImportStatus");
  if (roomStatus && activeViewName === "room") {
    roomStatus.textContent = message;
    roomStatus.classList.remove("error");
  }
  const coordinateStatus = document.querySelector("#coordImportStatus");
  if (coordinateStatus && activeViewName === "coordinate") {
    coordinateStatus.textContent = message;
    coordinateStatus.classList.remove("error");
  }
}

function getActiveViewName() {
  return document.querySelector(".view.active")?.id || "brief";
}

function bindNavigation() {
  const cleaner = document.querySelector("#roomCleanerLink");
  const help = document.querySelector("#roomCleanerHelp");
  if (cleaner && help && /^Win/i.test(navigator.userAgentData?.platform || navigator.platform)) {
    cleaner.hidden = false;
    let hideTimer;
    cleaner.addEventListener("click", () => {
      help.hidden = false;
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => { help.hidden = true; }, 20000);
    });
    help.querySelector("button").addEventListener("click", () => { help.hidden = true; });
  } else if (cleaner) {
    cleaner.href = "./room-dashboard.html";
    cleaner.title = "ROOM整理の実績と進捗を見る";
    cleaner.setAttribute("aria-label", "ROOM整理");
    cleaner.lastElementChild.textContent = "整理";
    cleaner.hidden = false;
  }
  document.querySelectorAll(".nav-tab[data-view]").forEach((tab) => {
    tab.addEventListener("click", () => activateView(tab.dataset.view));
  });
  document.querySelectorAll("[data-open-view]").forEach((button) => {
    button.addEventListener("click", () => activateView(button.dataset.openView));
  });
  document.querySelector("#homeNextActionButton")?.addEventListener("click", (event) => {
    activateView(event.currentTarget.dataset.target || "products");
  });
  document.querySelector("#homeBuildPlan")?.addEventListener("click", addHomeSmartPlan);
  bindHomeActionHub();
}

function bindHomeActionHub() {
  document.querySelector("#homeRunAiAgent")?.addEventListener("click", () => {
    const runButton = document.querySelector("#runAiAgent");
    if (runButton) runButton.click();
  });
  document.querySelector("#homeOpenRoom")?.addEventListener("click", () => activateView("room"));
  document.querySelector("#homeOpenCoordinateMaker")?.addEventListener("click", () => {
    activateView("coordinate");
    window.setTimeout(() => {
      document.querySelector("#coordinate")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  });
  document.querySelector("#homeRunLearningCycle")?.addEventListener("click", () => {
    const runButton = document.querySelector("#runAiLearningCycle");
    if (runButton) runButton.click();
  });
}

function activateView(viewName) {
  const nextView = document.querySelector(`#${viewName}`);
  const nextTab = document.querySelector(`.nav-tab[data-view="${viewName}"]`);
  if (!nextView || !nextTab) return;
  document.querySelectorAll(".nav-tab").forEach((item) => {
    item.classList.remove("active");
    item.removeAttribute("aria-current");
  });
  document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
  nextTab.classList.add("active");
  nextTab.setAttribute("aria-current", "page");
  nextView.classList.add("active");
  document.querySelector("#viewTitle").textContent = views[viewName];
  const instant = window.matchMedia("(max-width: 820px), (prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: instant ? "instant" : "smooth" });
  if (viewName === "generator" && cloudSync.signedIn) refreshHanakoDaily();
}

function renderHome() {
  const date = new Intl.DateTimeFormat("ja-JP", { month: "long", day: "numeric", weekday: "short" }).format(new Date());
  const productCount = state.products?.length || 0;
  const queueCount = (state.roomQueue || []).filter((item) => !item.done).length;
  const calendarCount = (state.calendar || []).filter((item) => !item.done).length;
  const dateNode = document.querySelector("#homeDate");
  const productNode = document.querySelector("#homeProductCount");
  const queueNode = document.querySelector("#homeRoomQueueCount");
  const calendarNode = document.querySelector("#homeCalendarCount");
  if (dateNode) dateNode.textContent = date;
  if (productNode) productNode.textContent = productCount;
  if (queueNode) queueNode.textContent = queueCount;
  if (calendarNode) calendarNode.textContent = calendarCount;
  renderHomeCommandCenter();
}

function getLatestDailySelection() {
  state.dailySelections ||= [];
  return state.dailySelections[0] || null;
}

function runDailySelection({ sourceFailed = false } = {}) {
  ensureOpsState();
  const selection = window.HanakoOpsEngine.buildDailySelection({
    products: state.products,
    posts: buildOpsPostHistory(),
    metrics: state.metrics,
    collections: state.collections,
    today: new Date(),
    sourceFailed,
  });
  state.dailySelections = [
    selection,
    ...(state.dailySelections || []).filter((item) => item.selectionDate !== selection.selectionDate),
  ].slice(0, 14);
  saveUserDecision("DailySelection", selection.id, "run", null, {
    sourceCount: selection.sourceCount,
    candidateCount: selection.candidateCount,
    visibleCount: selection.visibleCount,
  }, sourceFailed ? "API失敗時フォールバック" : "手動実行");
  runPhase2AutomationJobs("daily-selection");
  saveState();
  renderDailySelection();
  renderOpsPipeline();
  renderPhase2Panels();
  showToast(`Sランク${selection.visibleCount}件に絞りました`);
}

function buildOpsPostHistory() {
  const explicitPosts = (state.posts || []).map((post) => ({ ...post }));
  const roomPosts = (state.roomQueue || [])
    .filter((item) => item.done)
    .map((item) => {
      const product = state.products.find((entry) => entry.id === item.productId);
      return {
        id: item.id,
        productId: item.productId,
        canonicalProductId: product?.ops?.canonicalProductId || item.productId,
        brand: product?.details?.brand || "",
        category: product?.category || "",
        color: product?.details?.color || product?.ops?.color || "",
        copyText: item.copy || "",
        collectionIds: item.collectionIds || [],
        postedAt: item.postedAt || item.createdAt || item.updatedAt || new Date().toISOString(),
        sales: item.sales || 0,
      };
    });
  const calendarPosts = (state.calendar || [])
    .filter((item) => item.done && item.productId)
    .map((item) => {
      const product = state.products.find((entry) => entry.id === item.productId);
      return {
        id: item.id,
        productId: item.productId,
        canonicalProductId: product?.ops?.canonicalProductId || item.productId,
        brand: product?.details?.brand || "",
        category: product?.category || "",
        color: product?.details?.color || product?.ops?.color || "",
        copyText: item.copy || "",
        postedAt: item.date ? `${item.date}T00:00:00.000Z` : new Date().toISOString(),
        sales: 0,
      };
    });
  return [...explicitPosts, ...roomPosts, ...calendarPosts];
}

function buildOwnRoomPostedMatcher() {
  const productIds = new Set();
  const canonicalIds = new Set();
  const urls = new Set();
  const names = new Set();
  const addProduct = (product) => {
    if (!product) return;
    if (product.id) productIds.add(String(product.id));
    if (product.ops?.canonicalProductId) canonicalIds.add(String(product.ops.canonicalProductId));
    const normalizedUrl = normalizeComparableUrl(product.ops?.normalizedUrl || product.url || product.sourceUrl || "");
    if (normalizedUrl) urls.add(normalizedUrl);
    const name = normalizeComparableProductName(product.name);
    if (name) names.add(name);
  };
  (state.roomQueue || []).filter((item) => item.done).forEach((item) => {
    if (item.productId) productIds.add(String(item.productId));
    const product = state.products.find((entry) => entry.id === item.productId);
    addProduct(product);
    const itemUrl = normalizeComparableUrl(item.productUrl || "");
    if (itemUrl) urls.add(itemUrl);
    const itemName = normalizeComparableProductName(item.productName);
    if (itemName) names.add(itemName);
  });
  (state.postPlans || []).filter((plan) => plan.status === "投稿済み" || plan.status === "Posted").forEach((plan) => {
    if (plan.productId) productIds.add(String(plan.productId));
    addProduct(state.products.find((entry) => entry.id === plan.productId));
  });
  (state.products || []).filter((product) => product.opsDecision === "posted").forEach(addProduct);
  (state.ownRoomPostedItems || []).forEach((item) => {
    if (item.canonicalProductId) canonicalIds.add(String(item.canonicalProductId));
    const itemUrl = normalizeComparableUrl(item.normalizedUrl || item.url || "");
    if (itemUrl) urls.add(itemUrl);
    const itemName = normalizeComparableProductName(item.name);
    if (itemName) names.add(itemName);
  });
  return {
    hasProduct(product) {
      if (!product) return false;
      if (productIds.has(String(product.id))) return true;
      if (product.ops?.canonicalProductId && canonicalIds.has(String(product.ops.canonicalProductId))) return true;
      const url = normalizeComparableUrl(product.ops?.normalizedUrl || product.url || product.sourceUrl || "");
      if (url && urls.has(url)) return true;
      const name = normalizeComparableProductName(product.name);
      return Boolean(name && names.has(name));
    },
    hasDailyItem(item) {
      if (!item) return false;
      if (item.decision === "posted") return true;
      if (productIds.has(String(item.id))) return true;
      if (item.canonicalProductId && canonicalIds.has(String(item.canonicalProductId))) return true;
      const name = normalizeComparableProductName(item.name);
      return Boolean(name && names.has(name));
    },
    hasSearchProduct(product) {
      if (!product) return false;
      const url = normalizeComparableUrl(product.sourceUrl || product.url || "");
      if (url && urls.has(url)) return true;
      const name = normalizeComparableProductName(product.name);
      return Boolean(name && names.has(name));
    },
  };
}

function normalizeComparableUrl(value) {
  return String(value || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/[?#].*$/, "")
    .replace(/\/$/, "")
    .toLowerCase();
}

function normalizeComparableProductName(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/【[^】]*】|\[[^\]]*\]|（[^）]*）|\([^)]*\)/g, " ")
    .replace(/sale|new|送料無料|ポイント|クーポン|再入荷|新色|追加|限定|予約|税込|楽天|room/gi, " ")
    .replace(/[0-9０-９,.，、円%％offＯＦＦ\s/_｜|・:：-]+/g, " ")
    .trim();
}

function buildRakutenRoomPostUrl(product, fallbackUrl = "") {
  const shopCode = String(product?.ops?.shopCode || product?.details?.shopCode || "").trim();
  const itemCode = String(product?.ops?.itemCode || product?.details?.itemCode || product?.details?.itemId || "").trim();
  const canonical = String(product?.ops?.canonicalProductId || product?.canonicalProductId || "");
  const canonicalMatch = canonical.match(/^rakuten:([^:]+):(.+)$/);
  const parsedFromUrl = parseRakutenItemCodeFromUrl(fallbackUrl || product?.url || product?.sourceUrl || "");
  const roomShopCode = shopCode || canonicalMatch?.[1] || parsedFromUrl.shopCode;
  const roomItemCode = itemCode || canonicalMatch?.[2] || parsedFromUrl.itemCode;
  if (roomShopCode && roomItemCode) {
    return `https://room.rakuten.co.jp/mix?itemcode=${encodeURIComponent(`${roomShopCode}:${roomItemCode}`)}`;
  }
  return safeHttpUrl(fallbackUrl || product?.url || product?.sourceUrl || "");
}

function parseRakutenItemCodeFromUrl(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    if (!host.includes("rakuten.co.jp")) return {};
    const parts = url.pathname.split("/").filter(Boolean).map((part) => decodeURIComponent(part));
    if (host === "item.rakuten.co.jp" && parts.length >= 2) return { shopCode: parts[0], itemCode: parts[1] };
    const itemCode = url.searchParams.get("itemCode") || url.searchParams.get("item_code") || url.searchParams.get("itemcode");
    const shopCode = url.searchParams.get("shopCode") || url.searchParams.get("shop_code") || url.searchParams.get("shopcode");
    if (shopCode && itemCode) return { shopCode, itemCode };
  } catch {
    return {};
  }
  return {};
}

function openRakutenRoomPostScreen(product, fallbackUrl = "") {
  const url = buildRakutenRoomPostUrl(product, fallbackUrl);
  if (!url) return showToast("商品URLが未登録です");
  window.open(url, "_blank", "noopener");
  if (!url.includes("room.rakuten.co.jp/mix")) showToast("投稿画面を直接作れないため、商品ページを開きました。楽天市場ページのROOMボタンから投稿してください");
}

function buildRoomHelperAutoPostUrl(product, fallbackUrl = "") {
  const productUrl = safeHttpUrl(product?.url || product?.sourceUrl || fallbackUrl || "");
  const parsed = parseRakutenItemCodeFromUrl(productUrl);
  const canonical = String(product?.ops?.canonicalProductId || product?.canonicalProductId || "");
  const canonicalMatch = canonical.match(/^rakuten:([^:]+):(.+)$/);
  const shopCode = parsed.shopCode || product?.ops?.shopCode || product?.details?.shopCode || canonicalMatch?.[1] || "";
  const itemCode = parsed.itemCode || product?.ops?.itemCode || product?.details?.itemCode || product?.details?.itemId || canonicalMatch?.[2] || "";
  const itemUrl = shopCode && itemCode ? `https://item.rakuten.co.jp/${encodeURIComponent(shopCode)}/${encodeURIComponent(itemCode)}/` : "";
  let baseUrl = productUrl;
  try {
    const host = productUrl ? new URL(productUrl).hostname.toLowerCase() : "";
    const shouldUseMarketItemUrl = itemUrl && (!productUrl || /(^|\.)item\.rakuten\.co\.jp$|room\.rakuten\.co\.jp$|hb\.afl\.rakuten\.co\.jp$|pt\.afl\.rakuten\.co\.jp$|linksynergy|search\.rakuten\.co\.jp$/.test(host));
    baseUrl = shouldUseMarketItemUrl ? itemUrl : productUrl || itemUrl;
  } catch {
    baseUrl = itemUrl || productUrl;
  }
  if (!baseUrl) return "";
  try {
    const url = new URL(baseUrl);
    url.searchParams.set("hanakoRoomPost", "1");
    return url.href;
  } catch {
    return baseUrl;
  }
}

function openRoomHelperAutoPost(product, fallbackUrl = "") {
  const url = buildRoomHelperAutoPostUrl(product, fallbackUrl);
  if (!url) return showToast("商品URLが未登録です");
  window.open(url, "_blank", "noopener");
}

function buildOwnRoomPostedItemFromUrl(url, label = "") {
  const parsed = parseRakutenItemCodeFromUrl(url);
  const normalizedUrl = normalizeComparableUrl(url);
  const canonicalProductId = parsed.shopCode && parsed.itemCode ? `rakuten:${parsed.shopCode}:${parsed.itemCode}` : "";
  return {
    id: createId(),
    source: "own-room-import",
    url: safeHttpUrl(url),
    normalizedUrl,
    canonicalProductId,
    shopCode: parsed.shopCode || "",
    itemCode: parsed.itemCode || "",
    name: trimText(String(label || "").replace(url, "").trim(), 80),
    importedAt: new Date().toISOString(),
  };
}

function parseOwnRoomPostedItems(text) {
  const source = String(text || "");
  const urls = [...source.matchAll(/https?:\/\/[^\s"'<>）)]+/gi)].map((match) => match[0].replace(/[.,、。]+$/, ""));
  const itemCodes = [...source.matchAll(/(?:itemcode=|itemCode=)([a-z0-9_-]+%3A[a-z0-9_-]+|[a-z0-9_-]+:[a-z0-9_-]+)/gi)]
    .map((match) => decodeURIComponent(match[1]));
  const directCodes = [...source.matchAll(/\b([a-z0-9][a-z0-9_-]{2,}:[0-9][a-z0-9_-]{3,})\b/gi)].map((match) => match[1]);
  const items = [];
  const seen = new Set();

  urls.forEach((url) => {
    const item = buildOwnRoomPostedItemFromUrl(url, source.split(/\r?\n/).find((line) => line.includes(url)) || "");
    const key = item.canonicalProductId || item.normalizedUrl;
    if (!key || seen.has(key)) return;
    seen.add(key);
    items.push(item);
  });

  [...itemCodes, ...directCodes].forEach((code) => {
    const [shopCode, itemCode] = String(code).split(":");
    if (!shopCode || !itemCode) return;
    const canonicalProductId = `rakuten:${shopCode}:${itemCode}`;
    if (seen.has(canonicalProductId)) return;
    seen.add(canonicalProductId);
    items.push({
      id: createId(),
      source: "own-room-import",
      url: "",
      normalizedUrl: "",
      canonicalProductId,
      shopCode,
      itemCode,
      name: "",
      importedAt: new Date().toISOString(),
    });
  });

  source.split(/\r?\n/)
    .map((line) => line.trim())
    .filter(isLikelyOwnRoomProductName)
    .slice(0, 200)
    .forEach((name) => {
      const key = normalizeComparableProductName(name);
      if (!key || seen.has(key)) return;
      seen.add(key);
      items.push({
        id: createId(),
        source: "own-room-import",
        url: "",
        normalizedUrl: "",
        canonicalProductId: "",
        shopCode: "",
        itemCode: "",
        name,
        importedAt: new Date().toISOString(),
      });
    });
  return items;
}

function isLikelyOwnRoomProductName(line) {
  const value = String(line || "").trim();
  if (value.length < 10 || value.length > 140) return false;
  if (/https?:\/\/|itemcode=|^\d+円?$|^[\d,.\s%％]+$/.test(value)) return false;
  if (/ROOM|楽天市場|プロフィール|フォロー|フォロワー|いいね|コメント|コレクション|コーディネート|商品を検索|購入履歴|お気に入り|もっと見る/.test(value)) return false;
  return normalizeComparableProductName(value).length >= 6;
}

function getOwnRoomPostedKey(item) {
  return item?.canonicalProductId || item?.normalizedUrl || normalizeComparableUrl(item?.url || "") || normalizeComparableProductName(item?.name || "");
}

function buildOwnRoomPostedItemFromProduct(product, source = "room-helper-posted") {
  if (!product) return null;
  const enriched = enrichProductForOps(product);
  const base = buildOwnRoomPostedItemFromUrl(enriched.url || enriched.sourceUrl || "", enriched.name || product.name || "");
  return {
    ...base,
    source,
    productId: product.id || "",
    url: safeHttpUrl(enriched.url || enriched.sourceUrl || base.url || ""),
    normalizedUrl: normalizeComparableUrl(enriched.ops?.normalizedUrl || enriched.url || enriched.sourceUrl || base.url || ""),
    canonicalProductId: enriched.ops?.canonicalProductId || base.canonicalProductId || "",
    shopCode: enriched.ops?.shopCode || base.shopCode || "",
    itemCode: enriched.ops?.itemCode || base.itemCode || "",
    name: enriched.name || product.name || base.name || "",
    image: enriched.image || product.image || "",
    postedAt: new Date().toISOString(),
  };
}

function rememberOwnRoomPostedProduct(product, source = "room-helper-posted") {
  const item = buildOwnRoomPostedItemFromProduct(product, source);
  if (!item) return false;
  state.ownRoomPostedItems ||= [];
  const key = getOwnRoomPostedKey(item);
  if (!key) return false;
  const existing = state.ownRoomPostedItems.find((entry) => getOwnRoomPostedKey(entry) === key || (item.productId && entry.productId === item.productId));
  if (existing) {
    Object.assign(existing, {
      ...item,
      id: existing.id,
      importedAt: existing.importedAt || item.importedAt,
      updatedAt: new Date().toISOString(),
    });
    return false;
  }
  state.ownRoomPostedItems.unshift(item);
  return true;
}

function forgetOwnRoomPostedProduct(product) {
  if (!product) return;
  const item = buildOwnRoomPostedItemFromProduct(product);
  const key = getOwnRoomPostedKey(item);
  state.ownRoomPostedItems = (state.ownRoomPostedItems || []).filter((entry) => {
    if (entry.source !== "room-helper-posted" && entry.source !== "daily-room-posted") return true;
    if (item.productId && entry.productId === item.productId) return false;
    return key ? getOwnRoomPostedKey(entry) !== key : true;
  });
}

function importOwnRoomPostedItems(text) {
  const parsedItems = parseOwnRoomPostedItems(text);
  if (!parsedItems.length) {
    showOwnRoomPostedStatus("楽天市場の商品URL、ROOMの商品URL、または itemcode=shop:item を貼り付けてください", true);
    return;
  }
  state.ownRoomPostedItems ||= [];
  const existingKeys = new Set(state.ownRoomPostedItems.map(getOwnRoomPostedKey).filter(Boolean));
  let added = 0;
  parsedItems.forEach((item) => {
    const key = getOwnRoomPostedKey(item);
    if (!key || existingKeys.has(key)) return;
    state.ownRoomPostedItems.unshift(item);
    existingKeys.add(key);
    added += 1;
  });
  saveState();
  renderOwnRoomPostedPanel();
  renderProducts();
  renderDailySelection();
  showOwnRoomPostedStatus(added ? `掲載済み商品を${added}件追加しました。商品を探すから自動除外します。` : "新しく追加できる掲載済み商品はありませんでした");
}

function showOwnRoomPostedStatus(message, isError = false) {
  const status = document.querySelector("#ownRoomPostedStatus");
  if (!status) return showToast(message);
  status.hidden = false;
  status.textContent = message;
  status.classList.toggle("error", Boolean(isError));
}

function renderOwnRoomPostedPanel() {
  const count = document.querySelector("#ownRoomPostedCount");
  const list = document.querySelector("#ownRoomPostedList");
  const urlInput = document.querySelector("#ownRoomUrl");
  const items = state.ownRoomPostedItems || [];
  if (count) count.textContent = `${items.length}件`;
  if (urlInput && document.activeElement !== urlInput) urlInput.value = state.ownRoomUrl || "";
  if (!list) return;
  list.innerHTML = items.slice(0, 8).map((item) => `
    <div class="posted-room-chip">
      <span>${escapeHtml(item.name || item.canonicalProductId || item.url || "掲載済み商品")}</span>
      <button type="button" data-remove-own-room-posted="${escapeHtml(item.id)}" aria-label="削除">×</button>
    </div>
  `).join("") || `<p class="muted">まだ掲載済み商品は登録されていません。</p>`;
  list.querySelectorAll("[data-remove-own-room-posted]").forEach((button) => button.addEventListener("click", () => {
    state.ownRoomPostedItems = (state.ownRoomPostedItems || []).filter((item) => item.id !== button.dataset.removeOwnRoomPosted);
    saveState();
    renderOwnRoomPostedPanel();
    renderProducts();
    renderDailySelection();
  }));
}

function renderDailySelection(showAll = false) {
  const grid = document.querySelector("#dailySelectionGrid");
  const kpiGrid = document.querySelector("#opsKpiGrid");
  if (!grid || !kpiGrid) return;
  const selection = getLatestDailySelection();
  const postedMatcher = buildOwnRoomPostedMatcher();
  if (!selection) {
    kpiGrid.innerHTML = [
      ["候補", state.products.length],
      ["初期表示", "未作成"],
      ["重複防止", "未計測"],
      ["削減率", "未計測"],
    ].map(([label, value]) => `<div><span>${label}</span><strong>${value}</strong></div>`).join("");
    grid.innerHTML = `<div class="ops-empty"><strong>今朝のおすすめは未作成です</strong><p>「今朝のおすすめを作る」を押すと、登録済み商品からSランクだけを表示します。</p></div>`;
    return;
  }
  const items = (showAll ? selection.items : selection.visibleItems)
    .filter((item) => item.decision !== "excluded")
    .filter((item) => !postedMatcher.hasDailyItem(item))
    .slice(0, 20);
  const postedExcluded = (showAll ? selection.items : selection.visibleItems)
    .filter((item) => item.decision !== "excluded")
    .filter((item) => postedMatcher.hasDailyItem(item)).length;
  kpiGrid.innerHTML = [
    ["収集候補", selection.sourceCount],
    ["保存候補", selection.candidateCount],
    ["確認対象", items.length],
    ["ROOM掲載済み除外", postedExcluded],
    ["削減率", `${selection.kpis?.expectedReviewReductionRate || 0}%`],
    ["重複防止", selection.kpis?.duplicatePrevented || 0],
    ["状態", selection.job?.status === "fallback" ? "前回/手動データ" : "最新"],
  ].map(([label, value]) => `<div><span>${label}</span><strong>${value}</strong></div>`).join("");
  if (!items.length) {
    grid.innerHTML = `<div class="ops-empty"><strong>表示できる候補がありません</strong><p>商品を登録するか、候補20表示で除外済み商品を確認してください。</p></div>`;
    return;
  }
  grid.innerHTML = items.map((item) => renderDailySelectionCard(item)).join("");
  bindDailySelectionCardActions(grid);
}

function renderDailySelectionCard(item) {
  const saleReasons = item.salePotentialBreakdown?.factors || [];
  const operationReasons = item.operationPriorityBreakdown?.factors || [];
  const collections = item.recommendedCollections || [];
  const missing = item.missingItems || [];
  return `
    <article class="daily-card rank-${escapeHtml(item.rank)} decision-${escapeHtml(item.decision || "pending")}" data-daily-product="${escapeHtml(item.id)}" data-canonical="${escapeHtml(item.canonicalProductId)}">
      <label class="daily-card-check"><input type="checkbox" data-daily-select="${escapeHtml(item.id)}"><span>${escapeHtml(item.rank)}</span></label>
      ${item.mainImageUrl ? `<img src="${escapeHtml(item.mainImageUrl)}" alt="">` : `<div class="daily-placeholder">品</div>`}
      <div class="daily-card-body">
        <div class="daily-title-row">
          <h4>${escapeHtml(item.name || "商品名未設定")}</h4>
          <button type="button" data-daily-detail="${escapeHtml(item.id)}">理由</button>
        </div>
        <p>${escapeHtml([item.brand, item.category, item.price].filter(Boolean).join(" / "))}</p>
        <div class="daily-score-row">
          <span>売れやすさ <strong>${item.salePotentialScore}</strong></span>
          <span>運用優先 <strong>${item.operationPriorityScore}</strong></span>
          <span class="repost-state">${escapeHtml(item.repost?.status || "投稿可能")}</span>
          ${item.decision === "posted" ? `<span class="posted-state">ROOM投稿済み</span>` : ""}
        </div>
        <div class="daily-collections">
          ${collections.map((collection) => `<span>${escapeHtml(collection.name)} ${collection.score}</span>`).join("") || "<span>未分類</span>"}
        </div>
        <details class="daily-reasons">
          <summary>加点・注意理由を見る</summary>
          <div class="daily-reason-columns">
            <div><strong>加点</strong>${saleReasons.slice(0, 4).map((reason) => `<p>+${reason.points} ${escapeHtml(reason.label)}</p>`).join("")}</div>
            <div><strong>運用</strong>${operationReasons.slice(0, 4).map((reason) => `<p>+${reason.points} ${escapeHtml(reason.label)}</p>`).join("")}</div>
            <div><strong>注意</strong><p>${escapeHtml(item.repost?.reason || "問題なし")}</p><p>${escapeHtml(missing.length ? `不足: ${missing.join(" / ")}` : "不足なし")}</p></div>
          </div>
        </details>
        <div class="daily-actions">
          <button class="primary" type="button" data-daily-adopt="${escapeHtml(item.id)}">採用</button>
          <button type="button" data-daily-image="${escapeHtml(item.id)}">画像生成へ</button>
          <button type="button" data-daily-room="${escapeHtml(item.id)}">ROOM文へ</button>
          <button type="button" data-daily-room-copy="${escapeHtml(item.id)}">ROOM文コピー</button>
          <button type="button" data-daily-room-copy-open="${escapeHtml(item.id)}">コピーしてROOM</button>
          <button type="button" data-daily-room-open="${escapeHtml(item.id)}">ROOMへ開く</button>
          <button type="button" data-daily-room-posted="${escapeHtml(item.id)}">投稿済み</button>
          <button type="button" data-daily-hold="${escapeHtml(item.id)}">保留</button>
          <button type="button" data-daily-exclude="${escapeHtml(item.id)}">除外</button>
        </div>
      </div>
    </article>`;
}

function bindDailySelectionCardActions(root) {
  root.querySelectorAll("[data-daily-adopt]").forEach((button) => button.addEventListener("click", () => setDailyDecision(button.dataset.dailyAdopt, "adopted")));
  root.querySelectorAll("[data-daily-exclude]").forEach((button) => button.addEventListener("click", () => setDailyDecision(button.dataset.dailyExclude, "excluded")));
  root.querySelectorAll("[data-daily-hold]").forEach((button) => button.addEventListener("click", () => setDailyDecision(button.dataset.dailyHold, "held")));
  root.querySelectorAll("[data-daily-image]").forEach((button) => button.addEventListener("click", () => sendProductToPipeline(button.dataset.dailyImage, "画像待ち")));
  root.querySelectorAll("[data-daily-room]").forEach((button) => button.addEventListener("click", () => sendProductToRoomQueue(button.dataset.dailyRoom)));
  root.querySelectorAll("[data-daily-room-copy]").forEach((button) => button.addEventListener("click", () => copyDailyRoomPost(button.dataset.dailyRoomCopy)));
  root.querySelectorAll("[data-daily-room-copy-open]").forEach((button) => button.addEventListener("click", () => copyDailyRoomPostAndOpen(button.dataset.dailyRoomCopyOpen)));
  root.querySelectorAll("[data-daily-room-open]").forEach((button) => button.addEventListener("click", () => openDailyRoomProduct(button.dataset.dailyRoomOpen)));
  root.querySelectorAll("[data-daily-room-posted]").forEach((button) => button.addEventListener("click", () => markDailyRoomPosted(button.dataset.dailyRoomPosted)));
  root.querySelectorAll("[data-daily-detail]").forEach((button) => button.addEventListener("click", () => showDailyDetail(button.dataset.dailyDetail)));
}

function bindOpsActions() {
  if (document.body.dataset.opsBound === "true") return;
  document.body.dataset.opsBound = "true";
  document.querySelector("#runDailySelection")?.addEventListener("click", () => runDailySelection());
  document.querySelector("#showAllDailyCandidates")?.addEventListener("click", () => renderDailySelection(true));
  document.querySelector("#selectAllDailyVisible")?.addEventListener("change", (event) => {
    document.querySelectorAll("#dailySelectionGrid [data-daily-select]").forEach((input) => { input.checked = event.target.checked; });
  });
  document.querySelector("#bulkAdoptDaily")?.addEventListener("click", () => bulkDailyAction((id) => setDailyDecision(id, "adopted", false), "採用しました"));
  document.querySelector("#bulkExcludeDaily")?.addEventListener("click", () => bulkDailyAction((id) => setDailyDecision(id, "excluded", false), "除外しました"));
  document.querySelector("#bulkSendImageQueue")?.addEventListener("click", () => bulkDailyAction((id) => sendProductToPipeline(id, "画像待ち", false), "画像生成キューへ送りました"));
  document.querySelector("#bulkSendRoomQueue")?.addEventListener("click", () => bulkDailyAction((id) => sendProductToRoomQueue(id, false), "ROOM文生成へ送りました"));
}

function selectedDailyIds() {
  return [...document.querySelectorAll("#dailySelectionGrid [data-daily-select]:checked")].map((input) => input.dataset.dailySelect);
}

function bulkDailyAction(callback, message) {
  const ids = selectedDailyIds();
  if (!ids.length) return showToast("先に商品を選択してください");
  ids.forEach(callback);
  saveState();
  renderDailySelection();
  renderOpsPipeline();
  renderRoomQueue();
  showToast(`${ids.length}件を${message}`);
}

function setDailyDecision(productId, decision, shouldSave = true) {
  const selection = getLatestDailySelection();
  const product = state.products.find((item) => item.id === productId);
  if (!selection || !product) return;
  [selection.items, selection.visibleItems].forEach((list) => {
    (list || []).forEach((item) => {
      if (item.id === productId) item.decision = decision;
    });
  });
  product.opsDecision = decision;
  if (decision === "adopted") sendProductToPipeline(productId, "採用", false);
  saveUserDecision("Product", productId, decision, product.opsDecision, { decision }, "今日のおすすめから変更");
  if (shouldSave) {
    saveState();
    renderDailySelection();
    renderOpsPipeline();
    showToast(decision === "excluded" ? "除外しました" : decision === "held" ? "保留にしました" : "採用しました");
  }
}

function sendProductToPipeline(productId, status = "採用", shouldSave = true) {
  const product = state.products.find((item) => item.id === productId);
  if (!product) return;
  state.postPlans ||= [];
  const existing = state.postPlans.find((plan) => plan.productId === productId && (status === "投稿済み" || !["投稿済み", "成果確認済み"].includes(plan.status)));
  const collections = getDailyItem(productId)?.recommendedCollections || window.HanakoOpsEngine.recommendCollections(enrichProductForOps(product), state.collections);
  if (existing) {
    existing.status = status;
    existing.updatedAt = new Date().toISOString();
  } else {
    state.postPlans.unshift({
      id: createId(),
      productId,
      productName: product.name,
      image: product.image || "",
      status,
      collectionIds: collections.slice(0, 3).map((item) => item.collectionId),
      recommendedCollections: collections.slice(0, 3),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
  if (status === "投稿済み" || status === "Posted") {
    product.opsDecision = "posted";
    rememberOwnRoomPostedProduct(product, "room-helper-posted");
  }
  if (shouldSave) {
    saveState();
    renderOpsPipeline();
    renderOwnRoomPostedPanel();
    showToast(`${product.name}を${status}へ移動しました`);
  }
}

function sendProductToRoomQueue(productId, shouldSave = true) {
  const product = state.products.find((item) => item.id === productId);
  if (!product) return;
  sendProductToPipeline(productId, "文章完成", false);
  ensureRoomQueueItem(productId, { generateText: false });
  if (shouldSave) {
    saveState();
    renderRoomQueue();
    renderOpsPipeline();
    showToast("ROOM文生成キューへ送りました");
  }
}

function ensureRoomQueueItem(productId, { generateText = true, markDone = false } = {}) {
  const product = state.products.find((item) => item.id === productId);
  if (!product) return null;
  state.roomQueue ||= [];
  const text = generateText ? buildRoomPostText(product) : "";
  let item = state.roomQueue.find((entry) => entry.productId === productId && !entry.done)
    || state.roomQueue.find((entry) => entry.productId === productId);
  if (item) {
    item.productName = product.name;
    item.productUrl = product.url || item.productUrl || "";
    item.image = product.image || item.image || "";
    if (text) item.text = text;
    if (!item.text && item.copy) item.text = item.copy;
    item.updatedAt = new Date().toISOString();
  } else {
    item = {
      id: createId(),
      productId,
      productName: product.name,
      productUrl: product.url || "",
      image: product.image || "",
      text,
      done: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    state.roomQueue.unshift(item);
  }
  if (markDone) {
    item.done = true;
    item.postedAt = new Date().toISOString();
  }
  return item;
}

async function copyDailyRoomPost(productId) {
  const item = ensureRoomQueueItem(productId, { generateText: true });
  if (!item?.text) return showToast("ROOM投稿文を作れませんでした");
  await copyRoomText(item.text);
  saveState();
  renderRoomQueue();
  showToast("ROOM投稿文をコピーしました");
}

async function copyDailyRoomPostAndOpen(productId) {
  const item = ensureRoomQueueItem(productId, { generateText: true });
  const product = state.products.find((entry) => entry.id === productId);
  if (!item?.text) return showToast("ROOM投稿文を作れませんでした");
  const copyPromise = copyRoomText(item.text);
  openRoomHelperAutoPost(product, item?.productUrl || product?.url || "");
  await copyPromise;
  saveState();
  renderRoomQueue();
  showToast("ROOM投稿文をコピーして投稿画面を開きました");
}

function openDailyRoomProduct(productId) {
  const item = ensureRoomQueueItem(productId, { generateText: false });
  const product = state.products.find((entry) => entry.id === productId);
  openRakutenRoomPostScreen(product, item?.productUrl || product?.url || "");
}

function markDailyRoomPosted(productId) {
  const item = ensureRoomQueueItem(productId, { generateText: true, markDone: true });
  if (!item) return;
  sendProductToPipeline(productId, "投稿済み", false);
  const selection = getLatestDailySelection();
  [selection?.items, selection?.visibleItems].forEach((list) => {
    (list || []).forEach((entry) => {
      if (entry.id === productId) entry.decision = "posted";
    });
  });
  const product = state.products.find((entry) => entry.id === productId);
  if (product) {
    product.opsDecision = "posted";
    rememberOwnRoomPostedProduct(product, "daily-room-posted");
  }
  saveUserDecision("Product", productId, "posted", "room-ready", "posted", "今朝のおすすめからROOM投稿済み");
  saveState();
  renderDailySelection();
  renderProducts();
  renderOwnRoomPostedPanel();
  renderRoomQueue();
  renderOpsPipeline();
  renderHome();
  showToast("ROOM投稿済みにしました");
}

function getDailyItem(productId) {
  const selection = getLatestDailySelection();
  return selection?.items?.find((item) => item.id === productId) || null;
}

function showDailyDetail(productId) {
  const item = getDailyItem(productId);
  if (!item) return;
  const collections = (item.recommendedCollections || []).map((collection, index) => `${index + 1}. ${collection.name} 適合度${collection.score}`).join("\n");
  const saleReasons = (item.salePotentialBreakdown?.factors || []).map((reason) => `+${reason.points} ${reason.label}`).join("\n");
  const opReasons = (item.operationPriorityBreakdown?.factors || []).map((reason) => `+${reason.points} ${reason.label}`).join("\n");
  alert(`総合ランク: ${item.rank}\n売れやすさ: ${item.salePotentialScore}\n運用優先度: ${item.operationPriorityScore}\n\n推奨コレクション\n${collections || "なし"}\n\n売れやすさ理由\n${saleReasons}\n\n運用理由\n${opReasons}\n\n重複/再投稿\n${item.repost?.status} / ${item.repost?.reason}`);
}

function renderOpsPipeline() {
  const board = document.querySelector("#opsPipelineBoard");
  if (!board) return;
  state.postPlans ||= [];
  const statuses = [
    "Candidate",
    "Adopted",
    "AI image waiting",
    "AI image running",
    "AI image done",
    "AI image failed",
    "Copy done",
    "Scheduled",
    "Posted",
    "Result checked",
  ];
  board.innerHTML = statuses.map((status) => {
    const plans = state.postPlans.filter((plan) => plan.status === status).slice(0, 20);
    return `<section class="pipeline-column"><h4>${status}<span>${plans.length}</span></h4>${plans.map(renderPipelineCard).join("") || "<p>No items</p>"}</section>`;
  }).join("");
}

function renderPipelineCard(plan) {
  const product = state.products.find((item) => item.id === plan.productId);
  const collections = plan.recommendedCollections || [];
  return `<article class="pipeline-card">
    ${plan.image ? `<img src="${escapeHtml(plan.image)}" alt="">` : ""}
    <strong>${escapeHtml(plan.productName || product?.name || "Product")}</strong>
    <small>${escapeHtml(collections[0]?.name || "Collection undecided")}</small>
  </article>`;
}

function saveUserDecision(entityType, entityId, decision, beforeValue, afterValue, reason = "") {
  state.userDecisions ||= [];
  state.userDecisions.unshift({
    id: createId(),
    entityType,
    entityId,
    decision,
    beforeValue,
    afterValue,
    reason,
    createdAt: new Date().toISOString(),
  });
  state.userDecisions = state.userDecisions.slice(0, 500);
}

function runPhase2AutomationJobs(reason = "manual") {
  if (!window.HanakoPhase2Engine) return;
  ensureOpsState();
  const startedAt = new Date().toISOString();
  const job = {
    id: createId(),
    jobName: "phase2Automation",
    reason,
    status: "running",
    startedAt,
    targetCount: 0,
    successCount: 0,
    errorCount: 0,
  };
  state.jobRuns.unshift(job);
  try {
    const selection = getLatestDailySelection();
    const items = selection?.items || state.products.map((product) => enrichProductForOps(product));
    const context = {
      products: state.products,
      posts: buildOpsPostHistory(),
      collectionMemberships: state.collectionMemberships,
      performanceAggregates: state.performanceAggregates,
    };

    items.forEach((item) => {
      const product = state.products.find((entry) => entry.id === item.id) || item;
      const adjusted = window.HanakoPhase2Engine.applyScoreAdjustments(item, state.scoreAdjustments);
      if (adjusted.correction) {
        item.performanceAdjustedScore = adjusted.finalScore;
        item.performanceAdjustmentBreakdown = adjusted;
      }
      item.recommendedCollections = window.HanakoPhase2Engine.classifyCollections(product, state.collections, {
        ...context,
        collectionMemberships: state.collectionMemberships,
      });
    });

    const pendingMemberships = window.HanakoPhase2Engine.buildPendingMemberships(items, state.collections, {
      ...context,
      collectionMemberships: state.collectionMemberships,
    });
    mergeById(state.collectionMemberships, pendingMemberships);

    state.collectionBalanceSnapshots = state.collections.map((collection) => (
      window.HanakoPhase2Engine.analyzeCollectionBalance(collection, state.collectionMemberships, state.products, state.salesResults)
    ));

    state.postSimilarities = buildPhase2PostSimilarities();
    state.decisionInboxItems = mergeOpenInboxItems(window.HanakoPhase2Engine.generateDecisionInbox({
      selectionItems: items,
      postSimilarities: state.postSimilarities,
      salesAttributions: state.salesAttributions,
    }));

    state.performanceAggregates = window.HanakoPhase2Engine.aggregatePerformance({
      products: state.products,
      posts: buildOpsPostHistory(),
      salesResults: state.salesResults,
      attributions: state.salesAttributions,
      metrics: state.metrics,
    });
    state.scoreAdjustments = mergeScoreAdjustments(window.HanakoPhase2Engine.calculateScoreAdjustments(state.performanceAggregates));
    state.weeklyInsights = [window.HanakoPhase2Engine.buildWeeklyInsights({
      performanceAggregates: state.performanceAggregates,
      userDecisions: state.userDecisions,
    }), ...(state.weeklyInsights || []).filter((item) => item.id !== `weekly-${new Date().toISOString().slice(0, 10)}`)].slice(0, 12);

    job.targetCount = items.length;
    job.successCount = items.length;
    job.status = "success";
    job.finishedAt = new Date().toISOString();
  } catch (error) {
    job.status = "failed";
    job.errorCount = 1;
    job.finishedAt = new Date().toISOString();
    state.errorLogs.unshift({
      id: createId(),
      source: "phase2Automation",
      message: error.message || String(error),
      createdAt: new Date().toISOString(),
    });
  }
  state.jobRuns = state.jobRuns.slice(0, 80);
  state.errorLogs = state.errorLogs.slice(0, 100);
}

function buildPhase2PostSimilarities() {
  if (!window.HanakoPhase2Engine) return [];
  const posts = buildOpsPostHistory();
  return (state.postPlans || []).flatMap((plan) => {
    const product = state.products.find((item) => item.id === plan.productId) || {};
    const candidate = {
      ...product,
      productId: product.id,
      canonicalProductId: product.ops?.canonicalProductId,
      brand: product.details?.brand || product.ops?.brand || "",
      category: product.category || "",
      colorFamily: product.details?.color || product.ops?.color || "",
      scene: plan.scene || product.scene || "",
      backgroundLocation: plan.backgroundLocation || "",
      pose: plan.pose || "",
      hairstyle: plan.hairstyle || "",
      problemSolution: plan.problemSolution || product.hook || "",
      copyType: plan.copyType || "",
      copyText: plan.copyText || plan.copy || "",
      imageLayout: plan.imageLayout || "",
      collectionIds: plan.collectionIds || [],
    };
    return window.HanakoPhase2Engine.findSimilarPosts(candidate, posts, { compareDays: 90 })
      .filter((similarity) => similarity.similarityScore >= 40)
      .map((similarity) => ({
        id: `${plan.id}-${similarity.existingPostId}`,
        newPostPlanId: plan.id,
        ...similarity,
      }));
  }).slice(0, 80);
}

function mergeOpenInboxItems(nextItems) {
  const resolved = (state.decisionInboxItems || []).filter((item) => item.status === "resolved");
  const manualOpen = (state.decisionInboxItems || []).filter((item) => item.status === "open" && item.manual);
  return [...resolved, ...manualOpen, ...nextItems.filter((item) => !resolved.some((done) => done.id === item.id))].slice(0, 200);
}

function mergeById(target, rows) {
  const map = new Map((target || []).map((item) => [item.id, item]));
  rows.forEach((row) => {
    if (!map.has(row.id)) map.set(row.id, row);
  });
  target.splice(0, target.length, ...map.values());
}

function mergeScoreAdjustments(nextRows) {
  const existing = new Map((state.scoreAdjustments || []).map((item) => [item.id, item]));
  return nextRows.map((row) => ({ ...row, isEnabled: existing.get(row.id)?.isEnabled ?? row.isEnabled }));
}

function renderPhase2Panels() {
  renderDecisionInbox();
  renderCollectionRules();
  renderSalesCsvPreview();
  renderPerformanceAnalytics();
  renderWeeklyInsights();
}

function renderDecisionInbox() {
  const summary = document.querySelector("#decisionInboxSummary");
  const list = document.querySelector("#decisionInboxList");
  if (!summary || !list) return;
  const openItems = (state.decisionInboxItems || []).filter((item) => item.status !== "resolved").sort((a, b) => b.priority - a.priority);
  const byType = openItems.reduce((acc, item) => {
    acc[item.type] = (acc[item.type] || 0) + 1;
    return acc;
  }, {});
  summary.innerHTML = [
    ["未処理", openItems.length],
    ["重複", byType.duplicate || 0],
    ["分類", byType.collection || 0],
    ["類似投稿", byType.similar_post || 0],
    ["売上紐付け", byType.sales_link || 0],
  ].map(([label, value]) => `<div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join("");
  if (!openItems.length) {
    list.innerHTML = `<div class="phase2-empty"><strong>判断待ちはありません</strong><p>高確信度の分類と低リスク商品は自動で進みます。</p></div>`;
    return;
  }
  list.innerHTML = openItems.slice(0, 20).map((item) => {
    const entity = getInboxEntity(item);
    return `<article class="decision-card" data-inbox-id="${escapeHtml(item.id)}">
      <div>
        <span class="status-pill">${escapeHtml(inboxTypeLabel(item.type))}</span>
        <strong>${escapeHtml(entity?.name || entity?.productName || item.entityId || "対象データ")}</strong>
        <p>${escapeHtml(item.reason)}</p>
        <small>推奨: ${escapeHtml(item.recommendedAction)} / 確信度 ${escapeHtml(item.recommendationConfidence || 0)}%</small>
      </div>
      <div class="decision-actions">
        <button class="primary" type="button" data-inbox-resolve="${escapeHtml(item.id)}">推奨で解決</button>
        <button type="button" data-inbox-ignore="${escapeHtml(item.id)}">今回は無視</button>
      </div>
    </article>`;
  }).join("");
}

function getInboxEntity(item) {
  if (item.entityType === "Product") return state.products.find((product) => product.id === item.entityId);
  if (item.entityType === "PostPlan") return state.postPlans.find((plan) => plan.id === item.entityId);
  if (item.entityType === "SalesResult") return state.salesResults.find((sale) => sale.id === item.entityId);
  return null;
}

function inboxTypeLabel(type) {
  return {
    duplicate: "重複確認",
    repost: "再投稿判断",
    collection: "コレクション確認",
    similar_post: "類似投稿",
    sales_link: "売上紐付け",
    data_missing: "データ不足",
  }[type] || type;
}

function resolveInboxItem(id, resolution = "recommended") {
  const item = state.decisionInboxItems.find((entry) => entry.id === id);
  if (!item) return;
  item.status = "resolved";
  item.resolution = resolution;
  item.resolvedAt = new Date().toISOString();
  saveUserDecision(item.entityType, item.entityId, `inbox:${resolution}`, item.reason, item.recommendedAction, "Phase 2判断待ち受信箱");
  state.automationDecisions.unshift({
    id: createId(),
    inboxItemId: id,
    action: resolution,
    reason: item.reason,
    createdAt: new Date().toISOString(),
  });
}

function renderCollectionRules() {
  const list = document.querySelector("#collectionRuleList");
  if (!list || !window.HanakoPhase2Engine) return;
  const previews = state.collections.map((rule) => window.HanakoPhase2Engine.previewRule(rule, state.products, {
    collectionMemberships: state.collectionMemberships,
    products: state.products,
    performanceAggregates: state.performanceAggregates,
  }));
  list.innerHTML = previews.map((preview) => {
    const rule = preview.rule;
    const balance = state.collectionBalanceSnapshots.find((item) => item.collectionId === rule.collectionId);
    return `<article class="collection-rule-card">
      <div>
        <span class="status-pill">${escapeHtml(rule.automationMode)}</span>
        <strong>${escapeHtml(rule.name)}</strong>
        <p>${escapeHtml(rule.description || "説明未設定")}</p>
        <small>対象 ${preview.targetCount}件 / 自動予約 ${preview.autoTargetCount}件 / 偏り ${escapeHtml(balance?.status || "未集計")}</small>
      </div>
      <div class="decision-actions">
        <button type="button" data-rule-toggle="${escapeHtml(rule.collectionId)}">${rule.isActive ? "一時停止" : "再開"}</button>
        <button type="button" data-rule-duplicate="${escapeHtml(rule.collectionId)}">複製</button>
      </div>
    </article>`;
  }).join("");
}

function addCollectionRuleFromForm(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  if (!name) return showToast("ルール名を入れてください");
  const rule = window.HanakoPhase2Engine.normalizeRule({
    id: createId(),
    collectionId: createId(),
    name,
    automationMode: data.get("automationMode"),
    minimumConfidence: Number(data.get("minimumConfidence") || 86),
    requiredConditions: { category: splitCsv(data.get("requiredCategory")) },
    preferredConditions: { taste: splitCsv(data.get("preferredTaste")) },
    description: "画面から追加した分類ルール",
  });
  state.collections.unshift(rule);
  state.collectionRuleVersions.unshift({
    id: createId(),
    collectionRuleId: rule.id,
    version: 1,
    snapshot: rule,
    changeReason: "manual_create",
    createdAt: new Date().toISOString(),
  });
  runPhase2AutomationJobs("collection-rule-create");
  saveState();
  renderPhase2Panels();
  form.reset();
  showToast("コレクションルールを追加しました");
}

function splitCsv(value) {
  return String(value || "").split(",").map((item) => item.trim()).filter(Boolean);
}

function renderSalesCsvPreview() {
  const target = document.querySelector("#salesCsvPreview");
  if (!target) return;
  const latest = state.csvImports?.[0];
  const pending = window.pendingSalesCsvImport;
  if (pending) {
    target.innerHTML = `<div class="csv-map-grid">
      <div><span>文字コード</span><strong>${escapeHtml(pending.encoding)}</strong></div>
      <div><span>行数</span><strong>${pending.rows.length}</strong></div>
      <div><span>自動マッピング</span><strong>${Object.keys(pending.mapping).length}列</strong></div>
    </div>
    <p class="muted">${escapeHtml(pending.headers.join(" / "))}</p>
    <div class="csv-preview-table">${pending.rows.slice(0, 5).map((row) => `<p>${escapeHtml(row.slice(0, 6).join(" | "))}</p>`).join("")}</div>`;
    return;
  }
  if (!latest) {
    target.innerHTML = `<div class="phase2-empty"><strong>CSV未取込</strong><p>楽天アフィリエイトの成果CSVを選ぶと、列を自動判定して重複なしで取り込みます。</p></div>`;
    return;
  }
  target.innerHTML = `<div class="csv-map-grid">
    <div><span>前回取込</span><strong>${escapeHtml(latest.fileName || latest.id)}</strong></div>
    <div><span>新規</span><strong>${latest.insertedCount || 0}</strong></div>
    <div><span>重複スキップ</span><strong>${latest.duplicateCount || 0}</strong></div>
    <div><span>要確認</span><strong>${latest.needsReviewCount || 0}</strong></div>
  </div>`;
}

async function handleSalesCsvFile(event) {
  const file = event.target.files?.[0];
  if (!file || !window.HanakoPhase2Engine) return;
  const buffer = await file.arrayBuffer();
  const candidates = [
    ["UTF-8", "utf-8"],
    ["Shift_JIS", "shift_jis"],
  ];
  let parsed = null;
  for (const [label, encoding] of candidates) {
    try {
      const text = new TextDecoder(encoding).decode(buffer);
      const csv = window.HanakoPhase2Engine.parseCsv(text);
      if (csv.headers.length) {
        parsed = { ...csv, encoding: label };
        break;
      }
    } catch {
      // Try next encoding.
    }
  }
  if (!parsed) return showToast("CSVを読み込めませんでした");
  window.pendingSalesCsvImport = {
    fileName: file.name,
    encoding: parsed.encoding,
    headers: parsed.headers,
    rows: parsed.rows,
    mapping: getSavedOrAutoMapping(parsed.headers),
  };
  renderSalesCsvPreview();
}

function getSavedOrAutoMapping(headers) {
  const key = headers.map((header) => String(header).trim()).join("|");
  const saved = state.csvColumnMappings.find((item) => item.headerFingerprint === key);
  return saved?.mapping || window.HanakoPhase2Engine.autoMapColumns(headers);
}

function executeSalesImport() {
  const pending = window.pendingSalesCsvImport;
  if (!pending || !window.HanakoPhase2Engine) return showToast("先にCSVを選んでください");
  const importId = createId();
  const results = window.HanakoPhase2Engine.rowsToSalesResults(pending.headers, pending.rows, pending.mapping, importId);
  const fingerprints = new Set((state.salesResults || []).map((item) => item.importFingerprint));
  let insertedCount = 0;
  let duplicateCount = 0;
  results.forEach((result) => {
    if (fingerprints.has(result.importFingerprint)) {
      duplicateCount += 1;
      return;
    }
    state.salesResults.unshift(result);
    fingerprints.add(result.importFingerprint);
    insertedCount += 1;
  });
  const attributions = results
    .filter((result) => !state.salesAttributions.some((item) => item.salesResultId === result.id))
    .map((result) => window.HanakoPhase2Engine.attributeSales(result, state.products, buildOpsPostHistory()));
  mergeById(state.salesAttributions, attributions);
  const headerFingerprint = pending.headers.map((header) => String(header).trim()).join("|");
  state.csvColumnMappings.unshift({ id: createId(), headerFingerprint, mapping: pending.mapping, createdAt: new Date().toISOString() });
  const importRow = {
    id: importId,
    fileName: pending.fileName,
    encoding: pending.encoding,
    rowCount: pending.rows.length,
    insertedCount,
    duplicateCount,
    autoLinkedCount: attributions.filter((item) => item.status === "confirmed").length,
    needsReviewCount: attributions.filter((item) => item.status !== "confirmed").length,
    createdAt: new Date().toISOString(),
  };
  state.csvImports.unshift(importRow);
  window.pendingSalesCsvImport = null;
  runPhase2AutomationJobs("sales-csv-import");
  saveState();
  renderPhase2Panels();
  showToast(`CSV取込: 新規${insertedCount}件 / 重複${duplicateCount}件`);
}

function renderPerformanceAnalytics() {
  const summary = document.querySelector("#performanceSummary");
  const adjustments = document.querySelector("#scoreAdjustmentList");
  if (!summary || !adjustments) return;
  const totals = (state.salesResults || []).reduce((acc, item) => {
    acc.salesCount += Number(item.quantity || 1);
    acc.salesAmount += Number(item.salesAmount || 0);
    acc.rewardAmount += Number(item.rewardAmount || 0);
    return acc;
  }, { salesCount: 0, salesAmount: 0, rewardAmount: 0 });
  const topAggregates = [...(state.performanceAggregates || [])]
    .filter((item) => Number(item.sampleSize || 0) > 0)
    .sort((a, b) => Number(b.conversionRate || 0) - Number(a.conversionRate || 0))
    .slice(0, 8);
  summary.innerHTML = [
    ["売上件数", totals.salesCount],
    ["売上金額", `${totals.salesAmount.toLocaleString()}円`],
    ["成果報酬", `${totals.rewardAmount.toLocaleString()}円`],
    ["集計セグメント", state.performanceAggregates?.length || 0],
  ].map(([label, value]) => `<div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join("")
    + topAggregates.map((item) => `<article class="performance-row"><strong>${escapeHtml(item.dimension)} / ${escapeHtml(item.dimensionValue)}</strong><span>成果${item.salesCount}件 / サンプル${item.sampleSize}件</span></article>`).join("");
  adjustments.innerHTML = (state.scoreAdjustments || []).slice(0, 12).map((item) => `
    <article class="score-adjustment-row">
      <div><strong>${escapeHtml(item.dimension)}：${escapeHtml(item.dimensionValue)}</strong><p>${escapeHtml(item.reason || "")}</p><small>サンプル${item.sampleSize}件 / 補正 ${item.adjustmentValue > 0 ? "+" : ""}${item.adjustmentValue}</small></div>
      <button type="button" data-score-toggle="${escapeHtml(item.id)}">${item.isEnabled === false ? "有効化" : "無効化"}</button>
    </article>`).join("") || `<div class="phase2-empty"><strong>実績補正はまだありません</strong><p>20件以上のサンプルが集まるまで断定的な補正はしません。</p></div>`;
}

function renderWeeklyInsights() {
  const panel = document.querySelector("#weeklyInsightPanel");
  if (!panel) return;
  const insight = state.weeklyInsights?.[0];
  if (!insight) {
    panel.innerHTML = `<div class="phase2-empty"><strong>レポート未生成</strong><p>CSV取込後に更新すると、事実と推測を分けて改善案を出します。</p></div>`;
    return;
  }
  panel.innerHTML = `<div class="weekly-columns">
    <section><h4>事実</h4>${(insight.facts || []).slice(0, 5).map((item) => `<p>${escapeHtml(item)}</p>`).join("") || "<p>十分な実績がまだありません。</p>"}</section>
    <section><h4>推測</h4>${(insight.assumptions || []).slice(0, 5).map((item) => `<p>${escapeHtml(item)}</p>`).join("") || "<p>サンプル不足のため保留です。</p>"}</section>
    <section><h4>次の一手</h4>${(insight.recommendations || []).slice(0, 6).map((item) => `<p>${escapeHtml(item)}</p>`).join("") || "<p>まず成果CSVを取り込みます。</p>"}</section>
  </div>`;
}

function bindPhase2Actions() {
  if (document.body.dataset.phase2Bound === "true") return;
  document.body.dataset.phase2Bound = "true";
  document.querySelector("#collectionRuleForm")?.addEventListener("submit", addCollectionRuleFromForm);
  document.querySelector("#testCollectionRules")?.addEventListener("click", () => {
    runPhase2AutomationJobs("rule-test");
    saveState();
    renderPhase2Panels();
    showToast("ルールをテストしました");
  });
  document.querySelector("#bulkResolveInbox")?.addEventListener("click", () => {
    (state.decisionInboxItems || []).filter((item) => item.status !== "resolved").slice(0, 20).forEach((item) => resolveInboxItem(item.id, "bulk_recommended"));
    saveState();
    renderPhase2Panels();
    showToast("表示分を解決しました");
  });
  document.querySelector("#salesCsvFile")?.addEventListener("change", handleSalesCsvFile);
  document.querySelector("#executeSalesImport")?.addEventListener("click", executeSalesImport);
  document.querySelector("#recalculatePerformance")?.addEventListener("click", () => {
    runPhase2AutomationJobs("performance-recalculate");
    saveState();
    renderPhase2Panels();
    showToast("成果分析を再集計しました");
  });
  document.querySelector("#generateWeeklyInsight")?.addEventListener("click", () => {
    runPhase2AutomationJobs("weekly-insight");
    saveState();
    renderWeeklyInsights();
    showToast("改善レポートを更新しました");
  });
  document.addEventListener("click", (event) => {
    const resolveButton = event.target.closest("[data-inbox-resolve]");
    if (resolveButton) {
      resolveInboxItem(resolveButton.dataset.inboxResolve, "recommended");
      saveState();
      renderPhase2Panels();
    }
    const ignoreButton = event.target.closest("[data-inbox-ignore]");
    if (ignoreButton) {
      resolveInboxItem(ignoreButton.dataset.inboxIgnore, "ignored");
      saveState();
      renderPhase2Panels();
    }
    const toggleRule = event.target.closest("[data-rule-toggle]");
    if (toggleRule) {
      const rule = state.collections.find((item) => item.collectionId === toggleRule.dataset.ruleToggle);
      if (rule) {
        rule.isActive = !rule.isActive;
        state.collectionRuleVersions.unshift({ id: createId(), collectionRuleId: rule.id, version: Date.now(), snapshot: rule, changeReason: "toggle", createdAt: new Date().toISOString() });
        runPhase2AutomationJobs("rule-toggle");
        saveState();
        renderPhase2Panels();
      }
    }
    const duplicateRule = event.target.closest("[data-rule-duplicate]");
    if (duplicateRule) {
      const rule = state.collections.find((item) => item.collectionId === duplicateRule.dataset.ruleDuplicate);
      if (rule && window.HanakoPhase2Engine) {
        const copy = window.HanakoPhase2Engine.normalizeRule({ ...rule, id: createId(), collectionId: createId(), name: `${rule.name} コピー`, automationMode: "confirm" });
        state.collections.unshift(copy);
        saveState();
        renderCollectionRules();
      }
    }
    const scoreToggle = event.target.closest("[data-score-toggle]");
    if (scoreToggle) {
      const adjustment = state.scoreAdjustments.find((item) => item.id === scoreToggle.dataset.scoreToggle);
      if (adjustment) {
        adjustment.isEnabled = adjustment.isEnabled === false;
        saveState();
        renderPerformanceAnalytics();
      }
    }
  });
}

function runPhase3Agent(reason = "manual") {
  if (!window.HanakoPhase3Engine) {
    showToast("Phase3 engine is not loaded");
    return null;
  }
  ensureOpsState();
  const latestSelection = getLatestDailySelection();
  const selectionItems = Array.isArray(latestSelection?.items) && latestSelection.items.length
    ? latestSelection.items
    : (state.products || []).slice(0, 200);
  const run = window.HanakoPhase3Engine.buildAgentRun({
    products: state.products || [],
    selectionItems,
    posts: state.posts || [],
    collections: state.collections || [],
    salesResults: state.salesResults || [],
    performanceAggregates: state.performanceAggregates || [],
    scoreAdjustments: state.scoreAdjustments || [],
    calendar: state.calendar || [],
    aiProvider: getSelectedAiName(),
  });
  run.reason = reason;
  state.aiAgentRuns = [run, ...(state.aiAgentRuns || []).filter((item) => item.id !== run.id)].slice(0, 30);
  state.aiProductEvaluations = mergeAiRows(state.aiProductEvaluations, run.evaluations);
  state.aiPostPlans = mergeAiRows(state.aiPostPlans, run.plans);
  state.aiImageJobs = mergeAiRows(state.aiImageJobs, run.plans.map((plan) => ({ ...plan.imageJob, productId: plan.productId, planId: plan.id })));
  state.aiCopyBundles = mergeAiRows(state.aiCopyBundles, run.plans.map((plan) => ({ id: plan.id, productId: plan.productId, ...plan.copyBundle })));
  state.aiCollectionSuggestions = mergeAiRows(state.aiCollectionSuggestions, run.collectionSuggestions || []);
  state.aiRepostSuggestions = mergeAiRows(
    state.aiRepostSuggestions,
    (run.reposts || []).map((item) => ({ id: window.HanakoPhase3Engine.stableHash(`repost:${item.productId}`), ...item }))
  );
  state.aiSalesInsights = mergeAiRows(state.aiSalesInsights, [run.salesInsight].filter(Boolean));
  state.aiImprovementReports = mergeAiRows(state.aiImprovementReports, [run.weeklyReport].filter(Boolean));
  state.aiSchedulePlans = mergeAiRows(state.aiSchedulePlans, (run.schedule || []).map((item) => ({ id: window.HanakoPhase3Engine.stableHash(`schedule:${item.day}:${item.productId}`), ...item })));
  state.aiLearningProfile = buildAiLearningProfile(run);
  saveUserDecision("AiAgent", run.id, "generated", null, { planCount: run.plans.length, reason }, "Phase3 AI agent");
  saveState();
  renderAiAgentDashboard();
  renderOpsPipeline();
  showToast("AIが今日の投稿準備を作りました");
  return run;
}

function mergeAiRows(existing = [], incoming = []) {
  const rows = new Map();
  (existing || []).forEach((item) => item?.id && rows.set(item.id, item));
  (incoming || []).forEach((item) => item?.id && rows.set(item.id, item));
  return Array.from(rows.values()).sort((a, b) => String(b.generatedAt || b.createdAt || "").localeCompare(String(a.generatedAt || a.createdAt || ""))).slice(0, 500);
}

function buildAiLearningProfile(run = null) {
  const adopted = (state.userDecisions || []).filter((item) => /adopt|approve|accept/i.test(`${item.decision} ${item.afterValue || ""}`)).length;
  const excluded = (state.userDecisions || []).filter((item) => /exclude|reject|skip/i.test(`${item.decision} ${item.afterValue || ""}`)).length;
  const sales = (state.salesResults || []).reduce((sum, item) => sum + (Number(item.salesAmount) || 0), 0);
  return {
    updatedAt: new Date().toISOString(),
    adoptedDecisions: adopted,
    excludedDecisions: excluded,
    totalSalesAmount: sales,
    lastRunId: run?.id || state.aiLearningProfile?.lastRunId || "",
    styleSignals: ["adult cute", "high-looking", "travel", "ROOM friendly", "low effort approval"],
  };
}

function renderAiAgentDashboard() {
  const section = document.querySelector("#aiAgentSummary");
  if (!section) return;
  const run = state.aiAgentRuns?.[0] || null;
  const plans = state.aiPostPlans || [];
  const waitingImages = (state.aiImageJobs || []).filter((item) => item.status === "waiting").length;
  const scheduled = (state.aiSchedulePlans || []).length;
  const inbox = (state.decisionInboxItems || []).filter((item) => item.status !== "resolved").length;
  const strongPlans = plans.filter((plan) => plan.aiRank === "S").length;
  section.innerHTML = `
    <article><strong>${strongPlans}</strong><span>Sランク案</span></article>
    <article><strong>${waitingImages}</strong><span>画像待ち</span></article>
    <article><strong>${scheduled}</strong><span>投稿予定</span></article>
    <article><strong>${inbox}</strong><span>判断待ち</span></article>
  `;
  const taskList = document.querySelector("#aiTaskList");
  if (taskList) {
    const tasks = run?.tasks?.length ? run.tasks : [
      { title: "AIに今日の投稿準備を作らせる", detail: "商品選定、画像プロンプト、ROOM文、投稿予定までまとめて作ります。", count: plans.length },
    ];
    taskList.innerHTML = tasks.slice(0, 6).map((task) => `
      <article class="ai-task-card">
        <strong>${escapeHtml(task.title || "AIタスク")}</strong>
        <p>${escapeHtml(task.detail || "")}</p>
        <span>${Number(task.count || 0)}件</span>
      </article>
    `).join("");
  }
  const planList = document.querySelector("#aiPlanList");
  if (planList) {
    const visiblePlans = plans.slice(0, 8);
    planList.innerHTML = visiblePlans.length
      ? visiblePlans.map(renderAiPlanCard).join("")
      : `<p class="muted">「AIに作らせる」を押すと、今日の投稿案がここに並びます。</p>`;
  }
  const assistantLog = document.querySelector("#aiAssistantLog");
  if (assistantLog) {
    const messages = (state.aiAssistantMessages || []).slice(0, 8);
    assistantLog.innerHTML = messages.length
      ? messages.map((message) => `<div class="ai-message ${message.role === "user" ? "user" : "assistant"}">${escapeHtml(message.text)}</div>`).join("")
      : `<div class="ai-message assistant">「今日は何を投稿する？」みたいに聞いてください。</div>`;
  }
}

function renderAiPlanCard(plan) {
  const product = (state.products || []).find((item) => item.id === plan.productId) || {};
  const image = product.image || product.mainImageUrl || "";
  const collection = plan.collectionCandidates?.[0]?.name || "AIおすすめコレクション";
  const roomCopy = plan.copyBundle?.room || "";
  const imagePrompt = plan.imageJob?.prompt || "";
  return `<article class="ai-plan-card">
    ${image ? `<img src="${escapeHtml(image)}" alt="">` : ""}
    <div>
      <strong>${escapeHtml(plan.productName || product.name || "商品")}</strong>
      <p>${escapeHtml(collection)}</p>
      <small>${escapeHtml(plan.aiRank || "-")} / ${Number(plan.aiTotalScore || 0)}pt</small>
    </div>
    <div class="ai-plan-actions">
      <button type="button" class="ghost-button" data-ai-copy-image="${escapeHtml(plan.id)}">画像プロンプト</button>
      <button type="button" class="ghost-button" data-ai-copy-copy="${escapeHtml(plan.id)}">ROOM文</button>
      <button type="button" class="primary-button" data-ai-approve="${escapeHtml(plan.id)}">OK</button>
    </div>
    <textarea hidden data-ai-image-prompt="${escapeHtml(plan.id)}">${escapeHtml(imagePrompt)}</textarea>
    <textarea hidden data-ai-room-copy="${escapeHtml(plan.id)}">${escapeHtml(roomCopy)}</textarea>
  </article>`;
}

function approveAiPlan(planId) {
  const plan = (state.aiPostPlans || []).find((item) => item.id === planId);
  if (!plan) return;
  const product = (state.products || []).find((item) => item.id === plan.productId);
  if (product) {
    sendProductToPipeline(product.id, "AI image waiting", false);
  }
  state.aiPostPlans = (state.aiPostPlans || []).map((item) => item.id === planId ? { ...item, status: "approved", approvedAt: new Date().toISOString() } : item);
  state.aiImageJobs = (state.aiImageJobs || []).map((item) => item.planId === planId ? { ...item, status: "waiting" } : item);
  saveUserDecision("AiPostPlan", planId, "approved", plan.status, "approved", "Phase3 approval");
  saveState();
  renderAiAgentDashboard();
  renderOpsPipeline();
  showToast("AI投稿案を承認しました");
}

function bindPhase3Actions() {
  document.querySelector("#runAiAgent")?.addEventListener("click", () => {
    runPhase3Agent("manual");
  });
  document.querySelector("#approveAiTopPlans")?.addEventListener("click", () => {
    (state.aiPostPlans || []).slice(0, 5).forEach((plan) => approveAiPlan(plan.id));
    renderAiAgentDashboard();
  });
  document.querySelector("#aiPlanList")?.addEventListener("click", (event) => {
    const approveButton = event.target.closest("[data-ai-approve]");
    const imageButton = event.target.closest("[data-ai-copy-image]");
    const copyButton = event.target.closest("[data-ai-copy-copy]");
    if (approveButton) approveAiPlan(approveButton.dataset.aiApprove);
    if (imageButton) {
      const text = document.querySelector(`[data-ai-image-prompt="${CSS.escape(imageButton.dataset.aiCopyImage)}"]`)?.value || "";
      copyText(text);
    }
    if (copyButton) {
      const text = document.querySelector(`[data-ai-room-copy="${CSS.escape(copyButton.dataset.aiCopyCopy)}"]`)?.value || "";
      copyText(text);
    }
  });
  document.querySelector("#aiAssistantForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.querySelector("#aiAssistantQuestion");
    const question = input?.value?.trim();
    if (!question || !window.HanakoPhase3Engine) return;
    const run = state.aiAgentRuns?.[0] || runPhase3Agent("assistant");
    const answer = window.HanakoPhase3Engine.answerAssistant(question, {
      run,
      products: state.products || [],
      posts: state.posts || [],
      collections: state.collections || [],
      salesResults: state.salesResults || [],
    });
    state.aiAssistantMessages = [
      { id: createId(), role: "assistant", text: answer, createdAt: new Date().toISOString() },
      { id: createId(), role: "user", text: question, createdAt: new Date().toISOString() },
      ...(state.aiAssistantMessages || []),
    ].slice(0, 50);
    input.value = "";
    saveState();
    renderAiAgentDashboard();
  });
}

function ensurePhase4DailyRun() {
  if (!window.HanakoPhase4Engine) return;
  const today = new Date().toISOString().slice(0, 10);
  const latest = state.aiPhase4Runs?.[0];
  if (latest?.generatedAt?.slice(0, 10) === today) return;
  runPhase4LearningCycle("daily-auto", true);
}

function runPhase4LearningCycle(reason = "manual", quiet = false) {
  if (!window.HanakoPhase4Engine) {
    if (!quiet) showToast("Phase4 engine is not loaded");
    return null;
  }
  ensureOpsState();
  const run = window.HanakoPhase4Engine.runLearningCycle({
    products: state.products || [],
    posts: state.posts || [],
    aiPostPlans: state.aiPostPlans || [],
    aiAgentRuns: state.aiAgentRuns || [],
    salesResults: state.salesResults || [],
    metrics: state.metrics || [],
    collections: state.collections || [],
    performanceAggregates: state.performanceAggregates || [],
    scoreAdjustments: state.scoreAdjustments || [],
    aiKnowledgeBase: state.aiKnowledgeBase || [],
  });
  run.reason = reason;
  state.aiPhase4Runs = [run, ...(state.aiPhase4Runs || []).filter((item) => item.id !== run.id)].slice(0, 60);
  state.aiLearningEvents = mergeAiRows(state.aiLearningEvents, run.observations || []);
  state.aiKnowledgeBase = mergeAiRows(state.aiKnowledgeBase, run.knowledge || []);
  state.aiDailyRetrospectives = mergeAiRows(state.aiDailyRetrospectives, [run.retrospective].filter(Boolean));
  state.aiImprovementPlans = mergeAiRows(state.aiImprovementPlans, run.improvements || []);
  state.aiWeightProposals = mergeAiRows(state.aiWeightProposals, run.weightProposals || []);
  state.aiWinPatterns = mergeAiRows(state.aiWinPatterns, run.winPatterns || []);
  state.aiLosePatterns = mergeAiRows(state.aiLosePatterns, run.losePatterns || []);
  state.aiExperimentPlans = mergeAiRows(state.aiExperimentPlans, [run.exploration].filter(Boolean));
  state.aiSimulations = mergeAiRows(state.aiSimulations, run.simulations || []);
  state.aiWeeklyMeetings = mergeAiRows(state.aiWeeklyMeetings, [run.weeklyMeeting].filter(Boolean));
  state.aiMonthlyMeetings = mergeAiRows(state.aiMonthlyMeetings, [run.monthlyMeeting].filter(Boolean));
  state.aiBrandKnowledge = (state.aiKnowledgeBase || []).filter((item) => item.type === "brand").slice(0, 100);
  state.aiBackgroundKnowledge = (state.aiKnowledgeBase || []).filter((item) => item.type === "background").slice(0, 100);
  state.aiCopyKnowledge = (state.aiKnowledgeBase || []).filter((item) => item.type === "copyType").slice(0, 100);
  state.aiImageKnowledge = (state.aiLearningEvents || []).map((item) => ({
    id: `image_${item.id}`,
    productId: item.productId,
    features: item.imageFeatures,
    actualScore: item.actualScore,
    outcome: item.outcome,
    updatedAt: item.createdAt,
  })).slice(0, 200);
  saveUserDecision("AiLearningCycle", run.id, "generated", null, { knowledge: run.knowledge.length, reason }, "Phase4 self learning");
  saveState();
  renderAiLearningDashboard();
  if (!quiet) showToast("AIの反省会と改善案を更新しました");
  return run;
}

function renderAiLearningDashboard() {
  const summary = document.querySelector("#aiLearningSummary");
  if (!summary) return;
  const run = state.aiPhase4Runs?.[0] || null;
  const knowledgeCount = state.aiKnowledgeBase?.length || 0;
  const winCount = state.aiWinPatterns?.length || 0;
  const loseCount = state.aiLosePatterns?.length || 0;
  const explorationCount = run?.exploration?.candidates?.length || state.aiExperimentPlans?.[0]?.candidates?.length || 0;
  summary.innerHTML = `
    <article><strong>${knowledgeCount}</strong><span>学習メモ</span></article>
    <article><strong>${winCount}</strong><span>勝ちパターン</span></article>
    <article><strong>${loseCount}</strong><span>注意パターン</span></article>
    <article><strong>${explorationCount}</strong><span>探索枠</span></article>
  `;
  renderAiLearningList("#aiLearningTop10", run?.dashboard?.top10 || [], (item) => `
    <article><strong>${escapeHtml(item.productName || "商品")}</strong><small>${Number(item.score || 0)}pt / ${escapeHtml(item.reason || "")}</small></article>
  `);
  renderAiLearningList("#aiLearningImprovements", run?.dashboard?.weeklyImprovements || state.aiImprovementPlans || [], (item) => `
    <article><strong>${escapeHtml(item.action || "改善案")}</strong><small>+${Number(item.expectedImpact || 0)}% / ${escapeHtml(item.reason || "")}</small></article>
  `);
  renderAiLearningList("#aiLearningExploration", run?.dashboard?.explorationItems || [], (item) => `
    <article><strong>${escapeHtml(item.productName || "探索商品")}</strong><small>${Number(item.explorationScore || 0)}pt / ${escapeHtml(item.reason || "")}</small></article>
  `);
  const patterns = [
    ...(run?.dashboard?.winPatterns || state.aiWinPatterns || []).slice(0, 3),
    ...(run?.dashboard?.cautionBrands || state.aiLosePatterns || []).slice(0, 3),
  ];
  renderAiLearningList("#aiLearningPatterns", patterns, (item) => `
    <article><strong>${escapeHtml(item.title || item.value || "パターン")}</strong><small>${escapeHtml(item.reason || item.verdict || "")}</small></article>
  `);
}

function renderAiLearningList(selector, items, renderItem) {
  const target = document.querySelector(selector);
  if (!target) return;
  target.innerHTML = items.length ? items.map(renderItem).join("") : `<p class="muted">売上やクリックを記録してから「今日の反省会」を作ると表示されます。</p>`;
}

function bindPhase4Actions() {
  document.querySelector("#runAiLearningCycle")?.addEventListener("click", () => runPhase4LearningCycle("manual"));
  document.querySelector("#copyAiWeeklyMeeting")?.addEventListener("click", () => {
    const meeting = state.aiWeeklyMeetings?.[0];
    if (!meeting) return showToast("先に今日の反省会を作ってください");
    copyText(`【${meeting.title}】\n\nFacts\n${(meeting.facts || []).map((item) => `・${item}`).join("\n")}\n\nAssumptions\n${(meeting.assumptions || []).map((item) => `・${item}`).join("\n")}\n\nNext strategy\n${(meeting.nextStrategy || []).map((item) => `・${item}`).join("\n")}`);
  });
  document.querySelector("#aiLearningQuestionForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.querySelector("#aiLearningQuestion");
    const question = input?.value?.trim();
    if (!question || !window.HanakoPhase4Engine) return;
    const run = state.aiPhase4Runs?.[0] || runPhase4LearningCycle("rag-question", true);
    const answer = window.HanakoPhase4Engine.answer(question, {
      run,
      knowledge: state.aiKnowledgeBase || [],
      aiKnowledgeBase: state.aiKnowledgeBase || [],
    });
    const target = document.querySelector("#aiLearningAnswer");
    if (target) target.textContent = answer;
    input.value = "";
  });
}

function renderHomeCommandCenter() {
  const focusProduct = getHomeFocusProduct();
  const activeCalendar = (state.calendar || []).filter((item) => !item.done);
  const hasDraft = Boolean((state.drafts || []).length || (state.roomQueue || []).length);
  const productReady = Boolean(focusProduct?.url && focusProduct?.hook);
  const readiness = Math.min(100,
    (state.products?.length ? 25 : 0)
    + (productReady ? 20 : 0)
    + (hasDraft ? 20 : 0)
    + (activeCalendar.length ? 20 : 0)
    + ((state.metrics || []).length ? 15 : 0));
  const readinessNode = document.querySelector("#homeReadinessValue");
  const progressNode = document.querySelector("#homeProgressBar");
  if (readinessNode) readinessNode.textContent = `${readiness}%`;
  if (progressNode) progressNode.style.width = `${readiness}%`;

  const action = getHomeNextAction(focusProduct, productReady, hasDraft, activeCalendar);
  const actionTitle = document.querySelector("#homeNextActionTitle");
  const actionReason = document.querySelector("#homeNextActionReason");
  const actionButton = document.querySelector("#homeNextActionButton");
  if (actionTitle) actionTitle.textContent = action.title;
  if (actionReason) actionReason.textContent = action.reason;
  if (actionButton) {
    actionButton.textContent = action.button;
    actionButton.dataset.target = action.target;
  }

  const insight = getPerformanceInsight("all", "balanced");
  const insightNode = document.querySelector("#homeInsight");
  if (insightNode) insightNode.textContent = insight.sampleSize
    ? `現在の勝ち型は「${viralPatternLabels[insight.pattern]}」。実績${insight.sampleSize}件を反映中です。`
    : "成果を2件以上記録すると、反応が良い構成を自動で優先します。";

  const focusNode = document.querySelector("#homeFocusProduct");
  const planNode = document.querySelector("#homeDailyPlan");
  const planButton = document.querySelector("#homeBuildPlan");
  if (focusNode) focusNode.textContent = focusProduct ? `主役｜${focusProduct.name}` : "主役商品を登録してください";
  if (planButton) planButton.disabled = !focusProduct;
  if (!planNode) return;
  if (!focusProduct) {
    planNode.innerHTML = `<p class="muted">商品を登録すると、Instagram・Threads・Xの企画と投稿時間を提案します。</p>`;
    return;
  }

  const recommendations = buildProductRecommendations(focusProduct);
  const platformMarks = { Instagram: "IG", Threads: "TH", X: "X" };
  planNode.innerHTML = recommendations.map((recommendation, index) => `
    <div class="home-plan-row">
      <span class="home-platform-mark platform-${recommendation.platform.toLowerCase()}">${platformMarks[recommendation.platform]}</span>
      <div>
        <strong>${escapeHtml(recommendation.angle)}</strong>
        <small>${escapeHtml(recommendation.dayLabel)} ${escapeHtml(recommendation.time)}｜${escapeHtml(trimText(recommendation.reason, 56))}</small>
      </div>
      <button type="button" data-home-plan-index="${index}" data-home-product="${focusProduct.id}">作る</button>
    </div>`).join("");
  planNode.querySelectorAll("[data-home-plan-index]").forEach((button) => {
    button.addEventListener("click", () => {
      const product = state.products.find((item) => item.id === button.dataset.homeProduct);
      const recommendation = buildProductRecommendations(product)[Number(button.dataset.homePlanIndex)];
      if (!product || !recommendation) return;
      applyProductRecommendation(product, recommendation);
      activateView("generator");
      generateEditorialPost(false);
    });
  });
}

function getHomeFocusProduct() {
  const products = state.products || [];
  if (!products.length) return null;
  const scheduledIds = new Set((state.calendar || []).filter((item) => !item.done).map((item) => item.productId));
  return products
    .map((product, index) => ({
      product,
      score: (scheduledIds.has(product.id) ? -6 : 0)
        + (product.url ? 5 : 0)
        + (product.image ? 4 : 0)
        + (product.hook ? 3 : 0)
        + (product.details?.brand || product.details?.location ? 2 : 0)
        - index * 0.01,
    }))
    .sort((a, b) => b.score - a.score)[0].product;
}

function getHomeNextAction(product, productReady, hasDraft, activeCalendar) {
  if (!product) return { title: "最初の商品を登録", reason: "URLか商品検索から追加すると、3媒体の投稿案を自動で作れます。", button: "商品を探す", target: "products" };
  if (!productReady) return { title: "主役商品の情報を整える", reason: `「${product.name}」へURLと推しポイントを入れると、投稿文の具体性が上がります。`, button: "商品を確認", target: "products" };
  if (!hasDraft) return { title: "今日の投稿文を1本作る", reason: `「${product.name}」のおすすめ企画ができています。まず完成稿を作りましょう。`, button: "SNS投稿を作る", target: "generator" };
  if (!activeCalendar.length) return { title: "投稿時間を決める", reason: "右のスマートプランから3媒体のおすすめ時間をまとめて予定へ入れられます。", button: "投稿予定を見る", target: "calendar" };
  if (!(state.metrics || []).length) return { title: "投稿後の反応を記録", reason: "表示・保存・ROOMクリックを入れると、次回から伸びる構成を優先します。", button: "成果を記録", target: "analytics" };
  return { title: "次の投稿を仕上げる", reason: `${activeCalendar.length}件の予定があります。今日の順番を確認して投稿を進めましょう。`, button: "予定を確認", target: "calendar" };
}

function addHomeSmartPlan() {
  const product = getHomeFocusProduct();
  if (!product) return showToast("先に商品を登録してください");
  const existing = new Set((state.calendar || []).filter((item) => !item.done).map((item) => `${item.productId}:${item.platform}`));
  let added = 0;
  buildProductRecommendations(product).forEach((recommendation) => {
    const key = `${product.id}:${recommendation.platform}`;
    if (existing.has(key)) return;
    const scheduled = nextWeekdayAt(recommendation.weekday, recommendation.time);
    state.calendar.unshift({
      id: createId(),
      date: scheduled.date,
      time: recommendation.time,
      platform: recommendation.platform,
      productId: product.id,
      pattern: recommendation.pattern,
      copy: `${product.name}\n${recommendation.angle}｜${viralPatternLabels[recommendation.pattern]}\n${recommendation.reason}`,
      done: false,
    });
    existing.add(key);
    added += 1;
  });
  if (!added) return showToast("この商品の3媒体プランはすでに予定へ入っています");
  saveState();
  renderCalendar();
  showToast(`${product.name}の${added}投稿を予定に追加しました`);
}

function bindForms() {
  document.querySelector("#productForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    state.products.unshift(enrichProductForOps({
      id: createId(),
      name: form.get("name").trim(),
      url: form.get("url").trim(),
      image: form.get("image").trim(),
      details: parseProductDetails(form.get("details")),
      category: form.get("category"),
      price: form.get("price").trim(),
      hook: form.get("hook").trim(),
    }));
    event.currentTarget.reset();
    saveState();
    renderProducts();
    renderDailySelection();
    renderOpsPipeline();
    renderProductOptions();
    renderRoomProductOptions();
    renderCoordinateOptions();
    renderAngleOptions();
    showToast("商品を追加しました");
  });

  document.querySelector("#metricForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    state.metrics.unshift({
      id: createId(),
      date: form.get("date"),
      platform: form.get("platform").trim() || "未設定",
      post: form.get("post").trim() || "投稿テーマなし",
      pattern: form.get("pattern") || "",
      views: Number(form.get("views") || 0),
      saves: Number(form.get("saves") || 0),
      replies: Number(form.get("replies") || 0),
      clicks: Number(form.get("clicks") || 0),
      sales: Number(form.get("sales") || 0),
    });
    event.currentTarget.reset();
    document.querySelector('input[name="date"]').valueAsDate = new Date();
    saveState();
    renderMetrics();
    renderLearningHint();
    showToast("成果を記録しました");
  });
}

const socialCreativeDefaults = {
  characterRole: "昼は家業の八百屋を手伝い、夜はバーでピアノを弾く。海外旅行とつけ麺とファッションが好きなライフスタイルクリエイター",
  characterVoice: "明るく親しみやすく、無理に背伸びをしない。気取らない短文と心地よい改行で、食・音楽・服の楽しさを自然に伝え、自慢や煽りを避けて会話の余白を残す",
  safetyBoundary: "店名、正確な住所、営業時間、勤務日、移動ルート、家族の個人情報を補完・公開しない。未確認の職業、居住地、交友関係、旅行、恋愛、購入、実績を事実として作らず、AI画像や創作の情景は必要に応じて明示する",
  sceneTheme: "",
  outfit: "",
  hairStyle: "",
  pose: "",
  composition: "",
  lighting: "",
  location: "",
  threadsImageCount: 4,
  extra: "",
  scenePreset: "auto",
  outfitPreset: "auto",
  hairPreset: "keep",
  posePreset: "auto",
  compositionPreset: "auto",
  lightingPreset: "auto",
  locationPreset: "world",
  carouselPreset: "story",
  selectedConcept: "",
  hanakoMode: true,
  hanakoExpression: "bashful",
  hanakoSensualLevel: "off",
  hanakoPhotobookMode: false,
  hanakoInstagramMode: false,
  hanakoInstagramBuzzKawaiiMode: false,
  hanakoInstagramBuzzStory: "",
  hanakoInstagramOutingBuzzMode: false,
  hanakoInstagramOutingBuzzStory: "",
  hanakoThreadsMode: false,
  hanakoBuzzKawaiiMode: false,
  hanakoBuzzKawaiiTheme: "",
  hanakoFourShotPlans: {},
  hanakoGrocerStoryMode: false,
  hanakoGrocerStory: "",
  hanakoThreadsAbMode: false,
  hanakoThreadsAbAxis: "outfit",
  hanakoThreadsAbB: "",
  hanakoThreadsAbLayout: "auto",
  hanakoPhotobookTheme: "softMorning",
  hanakoPhotobookCount: 12,
  hanakoPhotobookBrief: "",
  hanakoIdea: "vegetable",
};

const hanakoExpressionOptions = {
  bashful: { label: "少し恥じらう「はにかみ笑顔」", prompt: "視線を一度下に落とし、照れくさそうにふっと笑ってから視線を合わせる。控えめでピュアな、自然なはにかみ笑顔" },
  bigsmile: { label: "クシャッとした満面の笑み", prompt: "目が自然に細くなるほど思い切り笑う、飾らず安心感のある満面の笑み" },
  upward: { label: "さりげない上目遣い", prompt: "あごを少し引き、首をわずかに傾けて自然に見上げる。瞳が柔らかく見える控えめな上目遣い" },
  coveredLaugh: { label: "口元に手を添えた照れ笑い", prompt: "笑いながら片手を口元へ軽く添える、親しみと奥ゆかしさのある自然な照れ笑い" },
  surpriseSmile: { label: "少し驚いてからほどける笑顔", prompt: "少し目を丸くした驚きが、すぐ柔らかな笑顔へほどける自然な瞬間" },
  softEyeContact: { label: "目を合わせた柔らかな微笑み", prompt: "カメラと自然に目を合わせ、安心感と親近感が伝わる柔らかな微笑み" },
  cheekRest: { label: "頬杖をついた親しげな笑顔", prompt: "頬杖を軽くつき、近くで会話しているように目を合わせる親しげな笑顔" },
  hairTuckSmile: { label: "髪を耳にかけながら微笑む", prompt: "髪を耳へ自然にかける仕草の途中で、少し照れながら優しく微笑む" },
  gentlePout: { label: "少しだけ頬をふくらませた甘い表情", prompt: "頬をほんの少しだけふくらませた、幼くなりすぎない愛嬌のある甘い表情" },
  overShoulderSmile: { label: "振り返りながら目を合わせる笑顔", prompt: "肩越しに自然に振り返り、視線が合った瞬間に見せる控えめで嬉しそうな笑顔" },
  straw: { label: "ストローをくわえた口元", prompt: "飲み物を飲む流れでストローを自然にくわえた、わざとらしくない軽いアヒル口" },
  wink: { label: "少し不器用なウインク", prompt: "完璧に作り込まず、少し照れながら片目を閉じる、愛嬌のある不器用なウインク" },
  tehepero: { label: "失敗したときの「てへぺろ」", prompt: "軽く舌先を見せておどける、明るくコミカルで親しみやすい表情。舌を過度に強調しない" },
  invitingGaze: { label: "誘うような大人の眼差し", prompt: "成人女性があごをわずかに引き、カメラへゆっくり視線を合わせる。口角を少し上げ、露骨にならない上品で自信のある誘うような眼差し" },
  playfulTongue: { label: "いたずらっぽい舌出し", prompt: "成人女性が笑顔のまま舌先をほんの少しだけ見せる、いたずらっぽく親しみやすい表情。舌や口元を過度に強調せず自然にする" },
  lipBiteSmile: { label: "下唇へ軽く触れる照れ笑い", prompt: "成人女性が下唇へ前歯を一瞬だけ軽く触れさせ、少し照れながら目を合わせる。唇を歪めず、自然で上品な表情にする" },
  closeSoftGaze: { label: "近い距離で見つめる柔らかな表情", prompt: "成人女性が近い会話距離からカメラと穏やかに目を合わせ、目元を柔らかくして小さく微笑む、親密さと安心感のある表情" },
  halfLiddedSmile: { label: "少し目を細めた余裕の微笑み", prompt: "成人女性がまぶたを自然に少しだけ下げ、口角を控えめに上げる。眠そうになりすぎない、落ち着きと余裕を感じる大人の微笑み" },
  secretSmile: { label: "秘密を共有するような微笑み", prompt: "成人女性がカメラへまっすぐ目を合わせ、何かを知っているように片方の口角をわずかに上げる、遊び心と親近感のある微笑み" },
  dontWantToLeave: { label: "帰りたくない気持ちを隠す視線", prompt: "成人女性が帰り際に一度横へ視線を逃がし、名残惜しさを隠すように小さく微笑んでからカメラを見上げる。露骨に誘惑せず、言いかけた本音と夜の余韻が伝わる表情" },
  waitingForAnswer: { label: "返事を待つ少し不安な微笑み", prompt: "成人女性があごを少し引いてカメラと目を合わせ、返事を待つように目元へ小さな期待と不安をにじませる。口元は控えめな微笑みで、守ってあげたくなる自然な親近感を表す" },
  lookAwayThenMeet: { label: "目をそらしてから見つめ返す", prompt: "成人女性が照れて一度だけ視線を横へ外し、次の瞬間にまっすぐ見つめ返す。頬と口元にわずかなはにかみを残し、会話距離のドキッとする瞬間を上品に表現する" },
  lastTrainHope: { label: "終電を気にしながら期待する目", prompt: "成人女性が駅の時計を一度確認したあと、帰るか迷うようにカメラを見上げる。目元にもう少し一緒にいたい期待をにじませ、口元は小さくはにかむ" },
  rainCloseSmile: { label: "傘の近さに照れる微笑み", prompt: "成人女性が相合い傘の近い距離に少し照れ、いったん伏し目になってからカメラと目を合わせて柔らかく微笑む。濡れた不快感ではなく、雨音の中の親密さを表す" },
  coldPleading: { label: "寒さを理由に甘える眼差し", prompt: "成人女性が寒そうに肩を少しすぼめ、相手の袖口をそっと持ちながら温かさを求めるように見上げる。困らせる演技ではなく、信頼と甘えが伝わる自然な眼差し" },
  gateFarewell: { label: "別れ際の名残惜しい振り返り", prompt: "成人女性が改札へ向かったあとに振り返り、離れがたい気持ちを目元と控えめな微笑みに残す。泣き顔にはせず、また会いたい余韻を上品に表す" },
  handholdNervous: { label: "手をつなぐ直前の緊張した笑顔", prompt: "成人女性が差し出しかけた手とカメラを交互に見て、少し緊張しながら小さく微笑む。期待、照れ、安心感が同時に伝わる自然な表情" },
  caughtLooking: { label: "見つめていたのがばれた照れ顔", prompt: "成人女性が相手を見つめていたことに気づかれ、少し目を丸くしてから恥ずかしそうに視線を外し、口元だけで微笑む自然な表情" },
  onlyYouSmile: { label: "相手だけに見せる小さな微笑み", prompt: "成人女性が周囲ではなくカメラの相手だけへ静かに目を合わせ、口角をほんの少し上げる、特別感と安心感のある微笑み" },
  surpriseEyeContact: { label: "不意に目が合った驚き笑顔", prompt: "成人女性が不意に目が合って一瞬だけ驚き、その直後に頬が上がる明るい笑顔へ変わる瞬間" },
  whisperSecret: { label: "内緒話をする直前の表情", prompt: "成人女性が声を小さくする直前のように少し近づき、目元へいたずらっぽさを残して柔らかく微笑む。口を過度に強調しない" },
  missedYou: { label: "会えて安心したほっとする笑顔", prompt: "成人女性が待っていた相手を見つけ、肩の力が抜けて目元から安心が広がる、飾らない嬉しそうな笑顔" },
  jealousPout: { label: "少しだけ嫉妬した控えめな膨れ顔", prompt: "成人女性が頬をほんの少しだけふくらませ、責めるのではなく甘えるようにカメラを見る。幼くならない愛嬌のある表情" },
  praiseShy: { label: "褒められて目をそらす照れ笑い", prompt: "成人女性が褒められた直後に視線を斜め下へ逃がし、頬と口元に嬉しさが残る自然な照れ笑い" },
  sleepyTrust: { label: "安心して眠そうに見つめる表情", prompt: "成人女性が安心できる相手の前でまぶたを少しだけ下げ、力の抜けた穏やかな微笑みを見せる。疲れや不健康さは出さない" },
  comeCloserEyes: { label: "もう少し近くへ来てほしい眼差し", prompt: "成人女性が身体は動かさず、瞳とわずかな首の傾きだけでカメラの相手へ近づいてほしい気持ちを伝える。露骨に誘惑せず上品にする" },
  goodbyePause: { label: "さよならを言う前のためらう微笑み", prompt: "成人女性が別れの言葉を言いかけて一瞬止まり、名残惜しさとまた会いたい気持ちを控えめな微笑みに残す" },
  eating: { label: "幸せそうに頬張る顔", prompt: "おいしいものを自然に頬張り、喜びでぱっと明るくなる無邪気な表情" },
  blank: { label: "少し口が開いた「ぽかん」顔", prompt: "驚きや気の抜けた瞬間に唇が少しだけ開いた、リラックスした柔らかい表情" },
  sleepy: { label: "眠そうなトロンとした目", prompt: "安心してくつろぎ、まぶたが少し下がった眠そうな目。疲労や不健康さではなく穏やかなリラックス感" },
  morningSoft: { label: "起きたての柔らかな微笑み", prompt: "朝の光の中で力の抜けた目元と口元を見せる、清潔感のある起きたて風の柔らかな微笑み" },
  windowDaydream: { label: "窓の外を見てふと微笑む", prompt: "窓の外へ視線を向けて物思いにふけり、ふと口元がほころぶ穏やかな表情" },
  sideglance: { label: "伏し目からの流し目", prompt: "一度視線を落としてから静かに横へ視線を向ける、知的で落ち着いた表情。過度に誘惑的にしない" },
  subtlesmile: { label: "口角だけを上げた余裕のある微笑み", prompt: "歯を見せず口角をわずかに上げ、優しく見つめる上品で洗練された微笑み" },
  calmGaze: { label: "静かに見つめる落ち着いた眼差し", prompt: "力みのない真っすぐな視線と穏やかな口元で、知性と余裕を感じさせる落ち着いた眼差し" },
  confidentSmile: { label: "自信を感じる控えめな微笑み", prompt: "姿勢を整え、口角をわずかに上げた、華美ではない自信と品を感じる控えめな微笑み" },
  shySideSmile: { label: "横目ではにかむ笑顔", prompt: "視線を横へ逃がしてからカメラへ戻し、少し照れたように口元だけ先に笑う自然な表情。本人の目元と顔立ちを保つ" },
  sunlitSquint: { label: "光に目を細めた自然な笑顔", prompt: "柔らかな撮影光を受けて目を自然に少し細め、頬が上がる明るい笑顔。眩しすぎるしかめ顔にはしない" },
  curiousTilt: { label: "首をかしげた問いかけ顔", prompt: "首をわずかに傾け、目を自然に開いて話しかけるように見つめる。幼く見せず、親しみやすい大人の好奇心を表す" },
  playfulBrow: { label: "片眉を少し上げたいたずら笑顔", prompt: "片眉をほんの少し上げ、口角を控えめに上げる遊び心のある笑顔。左右の顔立ちを歪ませず自然にする" },
  expectantGaze: { label: "会えるのを待つような眼差し", prompt: "視線をカメラへ静かに向け、目元に期待と温かさをにじませて小さく微笑む。大げさな演技や過度な色気を避ける" },
};

const hanakoExtraOutfits = [
  { label: "職業・趣味系（新着10）", items: [
    { id: "lookBarista", label: "カフェのバリスタ風", prompt: "成人女性のバリスタ風。無地のシャツ、ブラウンのエプロン、落ち着いたパンツ。実在店舗のロゴなし" },
    { id: "lookFlorist", label: "花屋のフローリスト風", prompt: "成人女性のフローリスト風。淡色ブラウス、リネンエプロン、花束を扱いやすいシンプルな装い" },
    { id: "lookLibrarian", label: "書店・司書風", prompt: "成人女性の司書風。上品なカーディガン、襟付きブラウス、膝丈スカート、本の質感に合う落ち着いた配色" },
    { id: "lookPhotographer", label: "フォトグラファー風", prompt: "成人女性の写真家風。黒のシンプルなトップス、動きやすいカーゴパンツ、細身のカメラストラップ" },
    { id: "lookPianist", label: "ピアニストの演奏会風", prompt: "成人女性のピアニスト風。深いネイビーの袖付きドレス、控えめなアクセサリー、鍵盤を弾きやすい袖口" },
    { id: "lookArtist", label: "アトリエの絵描き風", prompt: "成人女性の画家風。白いシャツ、ペイントのついた無地エプロン、デニム。筆やパレットを自然に扱う" },
    { id: "lookTennis", label: "テニス好きのスポーティ風", prompt: "成人女性のテニス愛好家風。襟付きスポーツトップス、動きやすいプリーツスコートとインナーショーツ、清潔感ある配色" },
    { id: "lookCyclist", label: "週末サイクリング風", prompt: "成人女性の週末サイクリング風。軽いウィンドブレーカー、スポーティなロングパンツ、ヘルメットを持つ安全な休憩場面" },
    { id: "lookCamper", label: "キャンプ好きのアウトドア風", prompt: "成人女性のキャンプ愛好家風。フリースベスト、長袖カットソー、実用的なカーゴパンツ。焚き火に近づきすぎない" },
    { id: "lookBaker", label: "休日のお菓子作り風", prompt: "成人女性のベイキング風。柔らかなシャツとコットンエプロン、髪をまとめた衛生的なキッチンスタイル" },
  ] },
  { label: "物語のある職業コスプレ（新着10）", items: [
    { id: "jobMuseumCurator", label: "美術館キュレーター風", prompt: "成人女性の架空の美術館キュレーター風コスプレ。黒の端正なジャケット、白いハイネック、落ち着いたロングスカート、無地の薄い手袋。作品へ触れず、知的な案内の場面にする" },
    { id: "jobTrainAttendant", label: "レトロ列車アテンダント風", prompt: "成人女性の架空のレトロ列車アテンダント風コスプレ。深緑の膝丈ワンピース、控えめな金の飾り、小さな帽子、低いヒール。実在鉄道のロゴや制服を再現しない" },
    { id: "jobAstronomyGuide", label: "星空案内人風", prompt: "成人女性の星空案内人風コスプレ。濃紺のジャケットとパンツ、星柄の細いスカーフ、小さな星図の手帳。望遠鏡のそばで夜空を案内する落ち着いた姿" },
    { id: "jobAquariumGuide", label: "水族館ガイド風", prompt: "成人女性の架空の水族館ガイド風コスプレ。青緑の襟付きシャツ、ネイビーのパンツ、無地の案内バインダー。水槽前で来場者の通路を塞がず魚を紹介する" },
    { id: "jobRadioHost", label: "深夜ラジオのパーソナリティ風", prompt: "成人女性のラジオパーソナリティ風コスプレ。柔らかなワイン色のブラウス、黒のワイドパンツ、ヘッドホン。架空のスタジオでマイクへ自然に向かい、放送局名は出さない" },
    { id: "jobCinemaUsher", label: "映画館の案内係風", prompt: "成人女性の架空の映画館案内係風コスプレ。ボルドーのベスト、白いシャツ、黒の膝丈スカート、手持ちの小さなライト。実在映画館のロゴやポスターを使わない" },
    { id: "jobAntiqueShop", label: "アンティーク店主風", prompt: "成人女性のアンティーク店主風コスプレ。クリーム色のブラウス、ブラウンのベストとロングスカート、細い革ベルト。小物を丁寧に扱う落ち着いた店内場面" },
    { id: "jobArchitect", label: "建築デザイナー風", prompt: "成人女性の建築デザイナー風コスプレ。白いシャツ、グレーのテーラードベスト、黒いスラックス、無地の図面ケース。架空の設計室で模型を見る知的な姿" },
    { id: "jobTravelEditor", label: "旅雑誌編集者風", prompt: "成人女性の旅雑誌編集者風コスプレ。サンドカラーの軽いジャケット、白いブラウス、動きやすい濃色パンツ、小さなカメラ。架空の取材風景として自然に見せる" },
    { id: "jobTailor", label: "仕立て屋のテーラー風", prompt: "成人女性の仕立て屋風コスプレ。白シャツ、濃紺のベストとパンツ、首に巻いたメジャー。裁断台で布見本を選び、針やハサミを危険な持ち方で見せない" },
  ] },
  { label: "アニメの成人キャラクター風コスプレ（新着10）", items: [
    { id: "cosYor", label: "ヨル・フォージャー風｜SPY×FAMILY", prompt: "成人女性による『SPY×FAMILY』ヨル・フォージャーを想起させるコスプレ。黒いドレス、金色の髪飾り、長い黒髪。武器や暴力的場面は描かない" },
    { id: "cosFrieren", label: "フリーレン風｜葬送のフリーレン", prompt: "成人女性による『葬送のフリーレン』フリーレン風コスプレ。白と金のローブ、淡い銀髪のツインテール、ファンタジーの旅装" },
    { id: "cosNami", label: "ナミ風｜ONE PIECE", prompt: "成人女性による『ONE PIECE』ナミ風コスプレ。オレンジ色の髪、航海士らしい軽快なジャケットとデニム、露出を抑えた冒険スタイル" },
    { id: "cosRobin", label: "ニコ・ロビン風｜ONE PIECE", prompt: "成人女性による『ONE PIECE』ニコ・ロビン風コスプレ。黒髪、落ち着いた紫系のジャケットとロングスカート、知的な冒険家の雰囲気" },
    { id: "cosHancock", label: "ボア・ハンコック風｜ONE PIECE", prompt: "成人女性による『ONE PIECE』ボア・ハンコック風コスプレ。長い黒髪、赤紫の上品なロングドレス、堂々とした姿勢。過度な露出は避ける" },
    { id: "cosTsunade", label: "綱手風｜NARUTO", prompt: "成人女性による『NARUTO』綱手風コスプレ。淡い金髪、緑の羽織、グレーのインナー、忍者の師匠らしい自信ある装い" },
    { id: "cosMakima", label: "マキマ風｜チェンソーマン", prompt: "成人女性による『チェンソーマン』マキマ風コスプレ。赤みのある髪の三つ編み、白シャツ、黒いネクタイとスーツ。暴力や流血は描かない" },
    { id: "cosYoruichi", label: "四楓院夜一風｜BLEACH", prompt: "成人女性による『BLEACH』四楓院夜一風コスプレ。紫がかった髪、紫と黒の動きやすい戦闘服風衣装。安全な静止ポーズ" },
    { id: "cosRiza", label: "リザ・ホークアイ風｜鋼の錬金術師", prompt: "成人女性による『鋼の錬金術師』リザ・ホークアイ風コスプレ。金髪をまとめ、青系の軍服風ジャケットと端正なパンツ。銃は描かない" },
    { id: "cosFaye", label: "フェイ・ヴァレンタイン風｜カウボーイビバップ", prompt: "成人女性による『カウボーイビバップ』フェイ・ヴァレンタイン風コスプレ。紫の髪と赤系ジャケット、黄色のトップスを露出控えめにアレンジしたレトロSF衣装" },
  ] },
  { label: "オリジナル人気コスプレ（新着5）", items: [
    { id: "cosSpacePilot", label: "レトロ宇宙船パイロット", prompt: "成人女性のオリジナルSFパイロット衣装。白と紺のジャケット、胸元の架空ワッペン、機能的なパンツ" },
    { id: "cosFantasyHealer", label: "ファンタジーの癒やし手", prompt: "成人女性のオリジナルファンタジー衣装。淡い青のローブ、繊細な刺繍、小さな薬草ポーチ。実在作品の印は使わない" },
    { id: "cosCafeDetective", label: "カフェ探偵", prompt: "成人女性の架空の探偵衣装。チェックのベスト、トレンチコート、小さな手帳を合わせた街角の装い" },
    { id: "cosMoonMagician", label: "月夜のマジシャン", prompt: "成人女性のオリジナルマジシャン衣装。深い紺のケープ、星の刺繍、シルクハット。既存キャラクターの紋章は使わない" },
    { id: "cosRetroIdol", label: "レトロポップなステージアイドル", prompt: "成人女性のオリジナルステージ衣装。明るいジャケット、揺れるプリーツスカート、控えめなスパンコール。架空のデザイン" },
  ] },
  { label: "好印象ファッション（新着10）", items: [
    { id: "fashionWhiteShirt", label: "白シャツ×濃色デニム", prompt: "質の良い白シャツと濃色のストレートデニム。袖を自然にまくった清潔感ある大人カジュアル" },
    { id: "fashionCardiganMini", label: "淡色カーディガン×台形ミニ", prompt: "淡色の柔らかなカーディガン、無地トップス、端正な台形ミニスカート。座る時も丈を整える" },
    { id: "fashionKnitDress", label: "上品なリブニットワンピ", prompt: "身体のラインを拾いすぎない膝丈のリブニットワンピース。温かみのあるアイボリーと小ぶりなアクセサリー" },
    { id: "fashionTweedSet", label: "淡色ツイードのセットアップ", prompt: "淡いピンクベージュのツイードジャケットと同素材の上品なスカート。飾りボタンは控えめ" },
    { id: "fashionPoloPleats", label: "ポロニット×プリーツスカート", prompt: "清潔感あるネイビーのポロニットと膝上プリーツスカート。健康的なスポーティガーリー" },
    { id: "fashionRibbonBlouse", label: "細リボンブラウス×フレア", prompt: "白い細リボンブラウスと淡色フレアスカート。リボンは顔を隠さない大きさで上品に" },
    { id: "fashionJacketShorts", label: "オーバージャケット×きれいめショートパンツ", prompt: "淡いベージュのオーバージャケットと丈の安定したきれいめショートパンツ。大人の街歩きスタイル" },
    { id: "fashionDenimDress", label: "デニムワンピ×白カーデ", prompt: "落ち着いたデニムの膝丈ワンピースに白い薄手カーディガン。爽やかな休日の装い" },
    { id: "fashionMonochrome", label: "黒ニット×白フレアのモノトーン", prompt: "端正な黒の長袖ニットと白いフレアスカート。素材感の違いで魅せるシンプルなモノトーン" },
    { id: "fashionSatinSkirt", label: "短丈ニット×サテンスカート", prompt: "淡い短丈ニットと光沢を抑えたサテンのミモレ丈スカート。肌見せより素材の上品さを主役にする" },
  ] },
  { label: "八百屋であざと可愛い（新着3）", items: [
    { id: "grocerRibbonApron", label: "細リボンブラウス×淡色エプロン", prompt: "成人女性の八百屋コーデ。白い細リボンブラウス、セージ色の清潔なエプロン、濃色パンツ。実在店舗名を出さず、作業しやすさとあざとすぎない可愛さを両立する" },
    { id: "grocerCardiganDenim", label: "ふんわりカーデ×デニムエプロン", prompt: "成人女性の八百屋コーデ。淡いピンクのカーディガン、白トップス、無地のデニムエプロン、動きやすいロングボトム。野菜の色に負けない柔らかな配色" },
    { id: "grocerPoloApron", label: "ポロニット×ギャルソンエプロン", prompt: "成人女性の八百屋コーデ。ネイビーのポロニット、生成りのギャルソンエプロン、端正なパンツ。袖と髪を衛生的に整え、親しみやすく見せる" },
  ] },
  { label: "夜のバーで清楚可愛い（新着3）", items: [
    { id: "barNavyPianist", label: "ネイビーの清楚ピアノワンピ", prompt: "成人女性の夜のバー衣装。深いネイビーの袖付き膝下ワンピース、小粒パール、低めヒール。胸元を開けず、間接照明に映える清楚な演奏会スタイル" },
    { id: "barWhiteBlouse", label: "白ブラウス×黒フレア", prompt: "成人女性の夜のバー衣装。透けない白ブラウス、黒のミモレ丈フレアスカート、華奢なイヤリング。モノトーンで清潔感と夜の華やかさを両立する" },
    { id: "barVelvetDress", label: "深緑ベルベットの上品ワンピ", prompt: "成人女性の夜のバー衣装。深緑の控えめなベルベットワンピース、長袖、膝下丈、小さな金色アクセサリー。露出に頼らず素材と陰影で魅せる" },
  ] },
  { label: "受け身寄り職業ムード（新着3）", items: [
    { id: "softAssistant", label: "控えめなアシスタント風", prompt: "成人女性の架空のアシスタント風コーデ。淡色ブラウス、柔らかなカーディガン、膝丈スカート、メモ帳。従属や強制ではなく、控えめで一生懸命な好印象を表す" },
    { id: "shyApprentice", label: "初々しいパティシエ見習い風", prompt: "成人女性の架空のパティシエ見習い風。清潔なコックコート、淡色エプロン、小さなスカーフ。失敗を恐れつつ頑張る初々しさを健全に表現する" },
    { id: "gentleReception", label: "緊張気味の受付スタッフ風", prompt: "成人女性の架空の受付スタッフ風。上品なジャケット、膝丈スカート、スカーフ、無地の名札。控えめな緊張と丁寧さを主役にし、実在企業を示さない" },
  ] },
  { label: "主導的な職業ムード（新着3）", items: [
    { id: "confidentDirector", label: "自信あるクリエイティブディレクター風", prompt: "成人女性の架空のクリエイティブディレクター風。黒のテーラードジャケット、白トップス、端正なパンツ、資料フォルダー。威圧ではなく判断力と余裕を見せる" },
    { id: "coolBartender", label: "クールな女性バーテンダー風", prompt: "成人女性の架空のバーテンダー風。白シャツ、黒ベスト、細いタイ、黒パンツ。実在店を示さず、落ち着いた所作とプロらしい自信を見せる" },
    { id: "sharpLawyer", label: "知的な女性弁護士風", prompt: "成人女性の架空の弁護士風。ネイビーの端正なスーツ、白ブラウス、細身の眼鏡、書類ケース。権力の乱用ではなく知性と堂々とした姿勢を表す" },
  ] },
  { label: "エヴァンゲリオン風コスプレ（新着2）", items: [
    { id: "cosReiBandageGym", label: "綾波レイ風｜包帯×体操服アレンジ", prompt: "成人女性による『新世紀エヴァンゲリオン』綾波レイ風のイベントコスプレ。短い淡い水色の髪、赤い瞳、白い半袖の体操トップス、不透明で丈が安定した濃紺のスポーツショーツ、白い室内運動靴。額と片腕の包帯は清潔な演出用で、血、傷口、痛み、拘束感を描かない。未成年に見せず、健康的な全身ファッション撮影にする" },
    { id: "cosAsukaClassic", label: "惣流・アスカ・ラングレー風", prompt: "成人女性による『新世紀エヴァンゲリオン』惣流・アスカ・ラングレー風のイベントコスプレ。長い赤褐色のツインテール、赤いヘアクリップ、青い瞳、赤を基調にした近未来的なパイロットスーツ風衣装。身体へ過度に密着させず、不透明な素材で健全なヒロイン撮影にする" },
  ] },
  { label: "VIVANT2・ハン リンシン風（新着1）", items: [
    { id: "cosHanLinxin", label: "ハン・リンシン風｜黒×金の情報組織責任者", prompt: "成人女性による日曜劇場『VIVANT』第2シーズンのハン・リンシンを想起させるコスプレ。黒のハイネックまたは立ち襟のロングジャケット、金色のチャイナボタン、黒のワイドパンツまたはロングスカート、控えめな金のアクセサリー。非常に長い一本の黒い三つ編みと深い赤の口紅を合わせる。武器、暴力、実在組織の印章は描かず、民間情報組織の責任者らしい威厳を出す" },
  ] },
  { label: "非性的なイベント仮装（新着1）", items: [
    { id: "cosKindergarten", label: "園児風のイベント仮装（成人モデル）", prompt: "成人女性のイベント仮装。明るい青のスモック、黄色い帽子、小さな赤い通園バッグ、白い靴下と運動靴。人物の顔立ちと体格は明確に成人のままにし、子どもや実在の園は登場させない。非性的で明るい衣装紹介写真にする" },
  ] },
  { label: "ドロンジョ風コスプレ（新着1）", items: [
    { id: "cosDoronjo", label: "ドロンジョ風｜黒×赤の怪盗スタイル", prompt: "成人女性による『ヤッターマン』ドロンジョを想起させるコスプレ。黒と赤を基調にした不透明なマスク、立ち襟のケープ、身体に合った黒の衣装、赤い手袋とロングブーツ。髪は明るい金髪で高くまとめ、芝居がかった悪役の華やかさを表す。武器や暴力は描かず、全身をファッション撮影として端正に見せる" },
  ] },
  { label: "毎日着たい可愛いコーデ（新着10）", items: [
    { id: "cuteCherryCardigan", label: "さくらんぼカーデ×白フレア", prompt: "成人女性向け。小さなさくらんぼ刺繍の淡色カーディガン、白い膝丈フレアスカート、小ぶりな赤いバッグ。柄を増やしすぎず清潔感を保つ" },
    { id: "cuteSailorKnit", label: "セーラーカラーニット×デニム", prompt: "成人女性向け。アイボリーの小さなセーラーカラーニット、濃色ストレートデニム、赤いフラットシューズ。制服ではなく休日の大人可愛い装いにする" },
    { id: "cuteGinghamDress", label: "ギンガムワンピ×赤カーデ", prompt: "成人女性向け。細かな黒白ギンガムの膝下ワンピース、短い赤カーディガン、黒いローファー。柄の大きさと縫い目を全画像で統一する" },
    { id: "cuteLaceCollar", label: "レース襟ブラウス×淡色パンツ", prompt: "成人女性向け。小さなレース襟の白ブラウス、淡いピンクベージュのハイウエストパンツ、華奢なメリージェーン。甘さと動きやすさを両立する" },
    { id: "cuteBowDenim", label: "後ろリボンニット×デニムスカート", prompt: "成人女性向け。背中上部に小さなリボンがある淡色ニット、膝丈デニムスカート、白いスニーカー。背中や胸元を開けすぎない" },
    { id: "cutePastelTweed", label: "パステルツイード×プリーツ", prompt: "成人女性向け。ミントとアイボリーの控えめなツイードジャケット、白いプリーツスカート、小さなチェーンバッグ。装飾を少数に絞って高見えさせる" },
    { id: "cutePeterPan", label: "丸襟ワンピ×細ベルト", prompt: "成人女性向け。小さな丸襟のネイビーワンピース、白い細ベルト、低いヒール。膝下丈で幼く見えないクラシカルな可愛さにする" },
    { id: "cuteRibbonVest", label: "リボンブラウス×ニットベスト", prompt: "成人女性向け。細いリボンの白ブラウス、淡いブルーのニットベスト、グレーのAラインスカート。学生服ではなく大人のプレッピーにする" },
    { id: "cuteRoseSkirt", label: "無地ニット×小花柄スカート", prompt: "成人女性向け。くすみピンクの無地ニット、細かなローズ柄の膝下スカート、ブラウンの小ぶりバッグ。柄は自然に連続させる" },
    { id: "cuteCloudHoodie", label: "雲色パーカー×チュール重ね", prompt: "成人女性向け。淡い空色のコンパクトパーカー、不透明な裏地付きチュールスカート、白いスニーカー。部屋着に見えない軽やかな街歩きコーデ" },
  ] },
  { label: "20代向け・可愛いミニ丈コーデ（新着20）", items: [
    { id: "mini20IvoryBolero", label: "アイボリーボレロ×花柄ミニ", prompt: "20歳以上の成人女性向け。アイボリーの短丈ニットボレロ、胸元の閉じた白トップス、小花柄の台形ミニスカート、ブラウンのショートブーツ。スカートには見えないインナーパンツを合わせる" },
    { id: "mini20PinkShirt", label: "ピンクシャツ×白プリーツミニ", prompt: "20歳以上の成人女性向け。淡いピンクのオーバーシャツ、白いリブトップス、不透明な白のプリーツミニ、ライトグレーのスニーカー。丈は太もも中ほどで安定させインナーパンツを着用する" },
    { id: "mini20NavyCardigan", label: "ネイビーカーデ×チェックミニ", prompt: "20歳以上の成人女性向け。金ボタンのネイビーカーディガン、白いクルーネックトップス、細かなグレーチェックの台形ミニ、黒タイツ、ローファー。学生服ではなく大人の休日プレッピーにする" },
    { id: "mini20MintTweed", label: "ミントツイード×白ミニ", prompt: "20歳以上の成人女性向け。ミント色のノーカラーツイードジャケット、白い台形ミニスカート、ベージュの薄手タイツ、白いメリージェーン。装飾を絞った上品な春コーデ" },
    { id: "mini20BlueKnit", label: "水色ニット×デニムミニ", prompt: "20歳以上の成人女性向け。ふんわりした水色ニット、濃色の台形デニムミニスカート、白いソックス、ブラウンローファー。裾がめくれない厚手デニムとインナーパンツを使う" },
    { id: "mini20RibbonBlouse", label: "細リボンブラウス×黒ミニ", prompt: "20歳以上の成人女性向け。胸元の閉じた白ブラウスと細い黒リボン、黒の台形ミニ、グレータイツ、黒いストラップシューズ。モノトーンに小さな赤バッグを一点だけ加える" },
    { id: "mini20LavenderSet", label: "ラベンダーニットアップ", prompt: "20歳以上の成人女性向け。ラベンダーのコンパクトカーディガンと同素材の台形ミニスカート、白いインナー、アイボリーのショートブーツ。身体へ密着しすぎない端正なニットアップ" },
    { id: "mini20CreamSweat", label: "クリームスウェット×黒ミニ", prompt: "20歳以上の成人女性向け。小さな無地刺繍のクリーム色スウェット、黒のプリーツミニ、黒タイツ、白いボリュームスニーカー。スポーティーでも清潔感のある街歩きコーデ" },
    { id: "mini20RedCardigan", label: "赤カーデ×デニムミニ", prompt: "20歳以上の成人女性向け。鮮やかな赤のクルーネックカーディガン、白トップス、濃紺デニムの台形ミニ、黒タイツ、ブラウンローファー。色数を赤・白・濃紺に絞る" },
    { id: "mini20GrayJacket", label: "グレージャケット×白ミニ", prompt: "20歳以上の成人女性向け。ライトグレーのオーバージャケット、淡いブルーのシャツ、白い台形ミニ、チャコールのタイツ、白いスニーカー。肩の抜け感と端正さを両立する" },
    { id: "mini20RoseKnit", label: "ローズニット×千鳥ミニ", prompt: "20歳以上の成人女性向け。くすみローズのハイネックニット、細かな白黒千鳥柄のミニスカート、黒タイツ、黒ショートブーツ。柄の連続性を保ち秋冬らしくまとめる" },
    { id: "mini20SailorCardigan", label: "セーラーカーデ×ベージュミニ", prompt: "20歳以上の成人女性向け。小さなセーラーカラーのアイボリーカーディガン、ベージュの台形ミニ、白ソックス、ブラウンローファー。制服ではなく大人向けのマリンカジュアルにする" },
    { id: "mini20GinghamJacket", label: "ギンガムジャケット×黒ミニ", prompt: "20歳以上の成人女性向け。細かな黒白ギンガムの短丈ジャケット、無地の白トップス、黒のAラインミニ、薄手黒タイツ、赤いフラットシューズ。柄はジャケットだけに限定する" },
    { id: "mini20DenimLayer", label: "デニムジャケット×チュールミニ", prompt: "20歳以上の成人女性向け。淡色デニムジャケット、白いクルーネックTシャツ、不透明な裏地付きの淡いピンクチュールミニ、白いスニーカー。甘さとカジュアルを半分ずつにする" },
    { id: "mini20GreenPolo", label: "グリーンポロニット×白ミニ", prompt: "20歳以上の成人女性向け。深いグリーンのポロニット、白い台形ミニ、ベージュタイツ、ブラウンローファー、小さなキャンバスバッグ。胸元を閉じた知的な配色にする" },
    { id: "mini20Peplum", label: "ペプラムニット×ショートパンツ", prompt: "20歳以上の成人女性向け。淡いピンクのペプラムニット、スカートに見える黒のラップショートパンツ、薄手黒タイツ、黒いメリージェーン。動きやすく裾が安定する構造にする" },
    { id: "mini20FurVest", label: "ファーベスト×ニットミニ", prompt: "20歳以上の成人女性向け。毛足の短いアイボリーのフェイクファーベスト、ベージュの長袖ニット、ブラウンの台形ニットミニ、厚手タイツ、ショートブーツ。素材感を上品に統一する" },
    { id: "mini20TrackJacket", label: "短丈トラックジャケット×プリーツ", prompt: "20歳以上の成人女性向け。ネイビーと白の短丈トラックジャケット、白トップス、グレーのプリーツミニ、黒のインナーパンツ、白スニーカー。スポーツユニフォームではない都会的なミックスコーデ" },
    { id: "mini20CapeCoat", label: "ミニケープコート×チェックミニ", prompt: "20歳以上の成人女性向け。淡いベージュの短いケープコート、白ハイネック、ブラウンチェックの台形ミニ、ダークブラウンタイツ、ロングブーツ。ケープで上半身に上品なボリュームを出す" },
    { id: "mini20Monochrome", label: "白カーデ×黒バルーンミニ", prompt: "20歳以上の成人女性向け。白いコンパクトカーディガン、黒い不透明トップス、控えめなボリュームの黒バルーンミニ、黒タイツ、白いフラットシューズ。モノトーンでも柔らかな可愛さを保つ" },
  ] },
  { label: "おうち時間のラフ可愛い部屋着（新着7）", items: [
    { id: "roomCherrySweat", label: "さくらんぼ刺繍スウェット×ジョガー", prompt: "成人女性のくつろぐ部屋着。小さなさくらんぼ刺繍を一点だけ入れたアイボリーのゆるいスウェット、淡いグレーの柔らかなジョガーパンツ、白いルームソックス。上下の丈と柄を全カットで固定する" },
    { id: "roomWaffleHenley", label: "ワッフルヘンリー×リブパンツ", prompt: "成人女性のラフな部屋着。淡い水色の長袖ワッフルヘンリートップス、チャコールのゆったりしたリブパンツ。ボタンは閉じたまま、柔らかな素材感を自然光で見せる" },
    { id: "roomPinkZipHoodie", label: "くすみピンクのジップパーカー×白パンツ", prompt: "成人女性の自宅用コーデ。くすみピンクのゆったりしたジップパーカーを白いクルーネックTシャツの上に着て、生成りのストレートルームパンツを合わせる。ジップ位置は胸元を覆う高さで固定する" },
    { id: "roomStripeTee", label: "細ボーダーロングT×ネイビージョガー", prompt: "成人女性の気取らない部屋着。白と淡いネイビーの細いボーダー柄の長袖Tシャツ、無地ネイビーのジョガーパンツ、薄手のルームソックス。柄幅と色を全画像で統一する" },
    { id: "roomKnitVest", label: "ニットベスト×シャツワンピの部屋着", prompt: "成人女性の可愛い部屋着。柔らかな白の長袖シャツワンピースに、淡いミントの短いニットベストと不透明なレギンスを重ねる。襟と裾を整え、ゆったりしたシルエットを保つ" },
    { id: "roomLavenderSet", label: "ラベンダーのコットン上下セット", prompt: "成人女性のリラックスした部屋着。ラベンダー色の無地コットン長袖トップスと同色のゆったりしたロングパンツ、小さな白いヘアクリップ。上下の色差を作らず自然なシワを残す" },
    { id: "roomSoftCardigan", label: "ふわりカーデ×ギンガムパンツ", prompt: "成人女性の休日の部屋着。淡いクリーム色の長袖カーディガンを白いTシャツの上に羽織り、細かなピンクと白のギンガム柄のゆったりパンツを合わせる。ボタンを留め、柄を全カットで連続させる" },
  ] },
  { label: "黒川あかね風コスプレ（新着1）", items: [
    { id: "cosAkaneKurokawa", label: "黒川あかね風｜【推しの子】", prompt: "成人女性による『【推しの子】』黒川あかね風の私服コスプレ。青みのある長いダークヘア、薄い前髪、淡いブルーの襟付きブラウス、ネイビーのカーディガン、上品な膝丈スカート。観察力のある若手女優の静かな存在感。実在の本人写真ではなく衣装だけを再現し、健全な日常スナップにする" },
  ] },
  { label: "清楚なアニメヒロイン風コスプレ（新着10）", items: [
    { id: "cosFern", label: "フェルン風｜葬送のフリーレン", prompt: "成人女性による『葬送のフリーレン』フェルン風コスプレ。長い紫色の髪、白い上着と黒いロングスカート、落ち着いた旅の装い。杖は安全な小道具とし、穏やかで知的な雰囲気にする" },
    { id: "cosViolet", label: "ヴァイオレット風｜ヴァイオレット・エヴァーガーデン", prompt: "成人女性による『ヴァイオレット・エヴァーガーデン』のヴァイオレット風コスプレ。金髪の編み込み、青いジャケット、白い襟元、長いプリーツスカート、クラシカルなブローチ。手紙を大切に持つ端正な姿" },
    { id: "cosMiyo", label: "斎森美世風｜わたしの幸せな結婚", prompt: "成人女性による『わたしの幸せな結婚』斎森美世風コスプレ。暗めの長い髪を控えめにまとめ、淡い藤色と生成りの上品な着物を正しく着付ける。静かな優しさと芯の強さを表す" },
    { id: "cosYukino", label: "雪ノ下雪乃風｜俺ガイル", prompt: "成人女性による『やはり俺の青春ラブコメはまちがっている。』雪ノ下雪乃風コスプレ。艶のある長い黒髪、ネイビーの端正なブレザーと膝丈プリーツスカート、白シャツ。成人モデルとして知的で凛とした印象にする" },
    { id: "cosChizuru", label: "水原千鶴風｜彼女、お借りします", prompt: "成人女性による『彼女、お借りします』水原千鶴風コスプレ。長いブラウンヘア、淡いピンクのカーディガン、白いブラウス、上品なフレアスカート。親しみやすい私服の印象を大切にする" },
    { id: "cosKurisu", label: "牧瀬紅莉栖風｜STEINS;GATE", prompt: "成人女性による『STEINS;GATE』牧瀬紅莉栖風コスプレ。赤みのある長い髪、白シャツに細いネクタイ、ブラウンのジャケットとショートパンツ、黒タイツ。研究者の知的な雰囲気で健全に見せる" },
    { id: "cosShoko", label: "西宮硝子風｜聲の形", prompt: "成人女性による『聲の形』西宮硝子風コスプレ。淡い茶色の長い髪、白いカーディガン、柔らかな色の膝丈スカート、控えめなバッグ。穏やかな日常の装いとして描き、障害を演技的に誇張しない" },
    { id: "cosSawako", label: "黒沼爽子風｜君に届け", prompt: "成人女性による『君に届け』黒沼爽子風コスプレ。艶のある長い黒髪、白シャツ、ネイビーのカーディガンと膝丈プリーツスカート。成人モデルの清潔感ある日常コスプレとして描く" },
    { id: "cosTohru", label: "本田透風｜フルーツバスケット", prompt: "成人女性による『フルーツバスケット』本田透風コスプレ。ブラウンの長い髪をリボンでまとめ、白ブラウスと淡いブルーのカーディガン、落ち着いた膝丈スカート。柔らかな笑顔と丁寧な所作" },
    { id: "cosEmilia", label: "エミリア風｜Re:ゼロ", prompt: "成人女性による『Re:ゼロから始める異世界生活』エミリア風コスプレ。長い銀髪、白と淡い紫の長袖ファンタジーワンピース、胸元を覆う端正な襟、紫の髪飾り。清楚な旅装として全身を見せる" },
  ] },
  { label: "アイドルのオフの日・私服（新着10）", items: [
    { id: "idolOffBlueCardigan", label: "空色カーデ×白デニム", prompt: "成人アイドルのオフの日の私服。空色のコンパクトなカーディガン、白Tシャツ、白のストレートデニム、シルバーの小さなピアス。爽やかな三色でまとめる" },
    { id: "idolOffRoseTweed", label: "ローズツイード×濃色デニム", prompt: "成人アイドルの私服。くすみローズの短丈ツイードジャケット、白のシンプルなトップス、濃紺ストレートデニム、黒いフラットシューズ。華やかさを一点に絞る" },
    { id: "idolOffMintShirt", label: "ミントシャツ×白フレア", prompt: "成人アイドルの私服。淡いミントのオーバーシャツ、白のクルーネックインナー、白い膝下フレアスカート、小さなキャンバスバッグ。風を受ける軽さを出す" },
    { id: "idolOffBlackRibbon", label: "黒リボンブラウス×グレースラックス", prompt: "成人アイドルの私服。細い黒リボンの白ブラウス、グレーのワイドスラックス、黒のローファー。可愛さと知的さを半分ずつ見せる" },
    { id: "idolOffRedKnit", label: "赤ニット×黒ロングスカート", prompt: "成人アイドルの私服。鮮やかな赤のクルーネックニット、黒の落ち感あるロングスカート、低いヒール、小さな黒バッグ。街角で映える赤を主役にする" },
    { id: "idolOffDenimJacket", label: "淡色デニム×花柄ワンピ", prompt: "成人アイドルの私服。淡いデニムジャケット、細かな青い花柄の膝下ワンピース、白スニーカー。柄の大きさを控えめにし、歩くと裾が自然に揺れる" },
    { id: "idolOffIvoryKnit", label: "アイボリーニット×サテンスカート", prompt: "成人アイドルの私服。ゆとりあるアイボリーのニット、くすみピンクの膝下サテンスカート、ベージュのショートブーツ。質感の対比で上品に見せる" },
    { id: "idolOffNavyPolo", label: "ネイビーポロ×白パンツ", prompt: "成人アイドルの私服。ネイビーのニットポロ、白のワイドパンツ、ブラウンの細ベルト、白いスニーカー。気取らない休日のきれいめコーデ" },
    { id: "idolOffLavenderHoodie", label: "ラベンダーパーカー×プリーツ", prompt: "成人アイドルの私服。淡いラベンダーの無地パーカー、グレーの膝丈プリーツスカート、黒タイツ、白スニーカー。肩の力が抜けた可愛さを出す" },
    { id: "idolOffGreenTrench", label: "セージトレンチ×クリームワンピ", prompt: "成人アイドルの私服。淡いセージグリーンの軽いトレンチコート、クリーム色の膝下ワンピース、ブラウンのフラットシューズ。コートを開きすぎず春の散歩らしく見せる" },
  ] },
];

const hanakoExtraExpressions = [{ label: "キュンとする表情（新着20）", items: [
  { id: "sparkleRecognition", label: "見つけた瞬間のぱっとした笑顔", prompt: "知っている人を見つけた瞬間、目元がぱっと明るくなる自然な笑顔" },
  { id: "tinyRelief", label: "ほっとした小さな微笑み", prompt: "緊張がほどけ、肩の力が抜けて口元に小さな安堵の笑みが出る" },
  { id: "shyThankYou", label: "ありがとうを言う照れ顔", prompt: "感謝を伝えながら視線を少し落とし、照れくさそうに微笑む" },
  { id: "caughtLaughing", label: "笑っているところを見られた顔", prompt: "思わず笑ってしまった瞬間にカメラに気づき、さらに照れた笑顔になる" },
  { id: "gentleSurprise", label: "嬉しい知らせに目を丸くする顔", prompt: "嬉しい知らせを受けて目を自然に丸くし、口元が笑顔に変わる" },
  { id: "almostLaugh", label: "笑いをこらえきれない顔", prompt: "唇を軽く結んでも目元から笑いがあふれる、いたずらを共有するような表情" },
  { id: "quietAdmiration", label: "見とれるような柔らかな眼差し", prompt: "好きな景色を見つめるような穏やかな視線と、ほんの少し上がる口角" },
  { id: "pleasedBlush", label: "褒められて照れた笑顔", prompt: "褒められた嬉しさを隠しきれず、頬が少し上がる控えめな笑顔" },
  { id: "peekSmile", label: "隠れたところからのぞく笑顔", prompt: "本や花束の横から顔を少しのぞかせ、目が合って柔らかく微笑む" },
  { id: "playfulChallenge", label: "いたずらを思いついた笑み", prompt: "片方の眉がほんの少し上がり、楽しそうに目を合わせる軽い挑戦の笑み" },
  { id: "warmWelcome", label: "おかえりと言うような笑顔", prompt: "相手を迎える時の温かい視線と、目元まで笑う穏やかな表情" },
  { id: "softPout", label: "ちょっと拗ねた口元", prompt: "唇をわずかにすぼめ、すぐに笑いそうな目元を残す大人の愛嬌" },
  { id: "sharedSecret", label: "内緒話をする前の表情", prompt: "少し身を寄せて目を合わせ、何か楽しい話を始めそうな小さな笑み" },
  { id: "sunnyEyes", label: "目元で笑う晴れやかな顔", prompt: "口元は控えめでも、目元と頬に明るさが出る晴れやかな微笑み" },
  { id: "windyHairSmile", label: "風で髪が揺れた時の笑顔", prompt: "風で髪が揺れた瞬間に片目を少し細め、自然に笑いがこぼれる" },
  { id: "sleepyGreeting", label: "眠そうなおはようの顔", prompt: "起きたての穏やかな目元でカメラを見て、ゆっくり小さく微笑む" },
  { id: "curiousEyes", label: "何を見てるの？の問いかけ顔", prompt: "首をわずかに傾げ、親しみやすく目を合わせる好奇心のある表情" },
  { id: "proudLittleSmile", label: "うまくできた時の得意げな笑み", prompt: "小さな成功を喜び、照れながらも少し得意げに微笑む" },
  { id: "gentleGoodbye", label: "またねの名残惜しい微笑み", prompt: "振り返りながら目を合わせ、少し名残惜しさのある柔らかな笑み" },
  { id: "blinkingSmile", label: "まばたき後のふんわり笑顔", prompt: "自然なまばたきの後に視線が合い、ふっと表情がやわらぐ瞬間" },
] },
{ label: "八百屋であざと可愛い表情（新着3）", items: [
  { id: "grocerPeekSmile", label: "野菜越しののぞき込み笑顔", prompt: "成人女性が旬の野菜の横から顔を少しのぞかせ、目が合った瞬間に嬉しそうに微笑む。幼くせず自然な愛嬌にする" },
  { id: "grocerTasteQuestion", label: "どっちが好き？の問いかけ顔", prompt: "成人女性が二つの野菜を見比べてからカメラへ首を少し傾け、好みを尋ねるように目元で笑う" },
  { id: "grocerProudSmile", label: "おすすめを見つけた得意げ笑顔", prompt: "成人女性がきれいな野菜を見つけ、少し得意げに口角を上げながら相手だけへ視線を向ける" },
] },
{ label: "夜のバーで清楚可愛い表情（新着3）", items: [
  { id: "barQuietSmile", label: "演奏後の静かな微笑み", prompt: "成人女性が演奏を終えて肩の力を抜き、余韻を残した穏やかな目元で小さく微笑む" },
  { id: "barSoftSideGaze", label: "照明の中の清楚な横目", prompt: "成人女性がグラスや鍵盤から視線を上げ、横目でカメラと合ってから控えめに微笑む。誘惑的にしすぎない" },
  { id: "barWelcomeEyes", label: "一席あけて迎える優しい目", prompt: "成人女性が近くの席へ案内するように、安心感のある目元と上品な微笑みを見せる" },
] },
{ label: "受け身寄り職業表情（新着3）", items: [
  { id: "softAwaitingReply", label: "返事を待つ緊張の微笑み", prompt: "成人女性が指示ではなく返事を待つ場面で、少し緊張しながらも信頼を感じる控えめな微笑みを見せる" },
  { id: "shyCorrection", label: "教えてもらって照れる顔", prompt: "成人女性が優しく助言された直後、視線を少し落としてから感謝を込めてはにかむ。萎縮や恐怖は描かない" },
  { id: "earnestUpward", label: "一生懸命な控えめ上目遣い", prompt: "成人女性がメモを確認してからあごを少し引き、真剣さと少しの不安を含む柔らかな上目遣いで見つめる" },
] },
{ label: "主導的な職業表情（新着3）", items: [
  { id: "leaderKnowingSmile", label: "答えを知っている余裕の笑み", prompt: "成人女性がまっすぐ目を合わせ、片方の口角をほんの少し上げる。威圧せず、判断力と余裕を感じる表情" },
  { id: "leaderBrowChallenge", label: "片眉を上げた軽い挑戦", prompt: "成人女性が片眉を自然に少し上げ、相手の答えを楽しみに待つような知的で遊び心のある表情" },
  { id: "leaderApproval", label: "よくできましたの満足顔", prompt: "成人女性が相手の成果を認め、落ち着いた目元と小さな微笑みで肯定を伝える。上から目線にしすぎない" },
] },
{ label: "ハン・リンシン風の表情（新着3）", items: [
  { id: "hanLinxinAppraisal", label: "相手を値踏みする静かな眼差し", prompt: "成人女性が革張りソファへ深く座り、あごをわずかに引いて相手の反応を静かに観察する。眉を動かしすぎず、口元は閉じたまま知性と警戒を表す" },
  { id: "hanLinxinPhoneResolve", label: "電話越しに決断する鋭い表情", prompt: "成人女性が電話の相手へ低く落ち着いて指示する場面。目線を一点へ定め、唇を軽く結び、焦りではなく即断する責任者の覚悟を見せる" },
  { id: "hanLinxinControlledThreat", label: "微笑まずに圧をかける冷静な表情", prompt: "成人女性が正面から相手を見据え、目元だけをわずかに細める。怒鳴ったり睨みつけたりせず、自分の正義と揺るがない意志が伝わる抑制された表情" },
] },
{ label: "ふんわり可愛い表情（新着6）", items: [
  { id: "cuteNoseCrinkle", label: "鼻を少しくしゅっとした笑顔", prompt: "成人女性が楽しくて鼻をほんの少しくしゅっとさせ、目元まで自然に笑う。顔を歪ませず愛嬌のある瞬間にする" },
  { id: "cuteCheekSmile", label: "頬がふわっと上がる微笑み", prompt: "成人女性が嬉しさを隠しきれず、頬が柔らかく上がる控えめな微笑み。過度な美肌加工を避ける" },
  { id: "cuteOopsSmile", label: "しまった、の照れ笑い", prompt: "成人女性が小さな失敗に気づいて一瞬目を丸くし、すぐ申し訳なさそうに照れ笑いする自然な表情" },
  { id: "cuteHappyTears", label: "嬉しくて目が少し潤む笑顔", prompt: "成人女性の瞳が嬉しさでわずかに潤み、泣き崩れず穏やかに微笑む。涙を過度に強調しない" },
  { id: "cuteSecretGiggle", label: "内緒でくすっと笑う顔", prompt: "成人女性が声を抑えてくすっと笑い、カメラの相手と秘密を共有するように目を合わせる" },
  { id: "cuteSnackDelight", label: "ひと口で幸せになった顔", prompt: "成人女性が小さなひと口を味わった直後、目元が明るくなって幸せそうに微笑む。食べ物と口元を自然にする" },
] },
{ label: "ツンデレな表情（新着6）", items: [
  { id: "tsunSidePout", label: "横を向いたまま少し拗ねる", prompt: "成人女性が顔を少し横へ向け、唇をわずかに結びつつ目だけカメラへ戻す。怒りではなく照れ隠しが伝わるツンデレ表情" },
  { id: "tsunHiddenSmile", label: "笑顔を隠しきれない強がり顔", prompt: "成人女性が平静を装って口元を結ぶが、片方の口角と目元に嬉しさが漏れる。嫌悪や威圧にしない" },
  { id: "tsunArchedBrow", label: "片眉を上げた『別に』顔", prompt: "成人女性が片眉をほんの少し上げ、視線を外しながらも相手の反応を気にしている。高圧的にならない可愛い強がり" },
  { id: "tsunBlushGlance", label: "頬を赤らめた鋭い横目", prompt: "成人女性が照れて頬を少し赤らめ、困ったような横目でカメラを見る。睨みではなく動揺と好意を中心にする" },
  { id: "tsunReluctantThanks", label: "仕方なくお礼を言う照れ顔", prompt: "成人女性が視線を少し落とし、素直になりきれないまま小さく感謝を伝える。口元にはごく薄い微笑みを残す" },
  { id: "tsunTurnBack", label: "背を向けかけて振り返る顔", prompt: "成人女性が背を向けて歩き出しかけ、やはり気になって肩越しに振り返る。名残惜しさを隠す可愛いツンデレ表情" },
] },
{ label: "あざと可愛い表情（新着10）", items: [
  { id: "coyChinTilt", label: "あごを引いて見上げる微笑み", prompt: "成人女性があごを少し引き、瞳だけをカメラへ向けて控えめに微笑む。上目遣いを誇張せず、親しみと計算された可愛さを両立する" },
  { id: "coyLipSmile", label: "口角だけで笑ういたずら顔", prompt: "成人女性が唇を閉じたまま片方の口角をほんの少し上げ、いたずらが成功したように目元で笑う。挑発的にしすぎない" },
  { id: "coyBlink", label: "返事を待つゆっくりまばたき", prompt: "成人女性が返事を待つ瞬間にゆっくりまばたきし、目を開きかけた柔らかな表情を見せる。眠そうにせず自然な一瞬として描く" },
  { id: "coyCaughtSmile", label: "見つめていたのがばれた笑顔", prompt: "成人女性がカメラを見つめていたことに気づかれ、一度視線をそらしながら笑みを隠しきれない。照れと嬉しさを自然に混ぜる" },
  { id: "coyPleaseEyes", label: "お願いをする潤んだ眼差し", prompt: "成人女性が両眉をわずかに寄せ、瞳へ自然な光を入れて小さくお願いするように見つめる。涙や極端な困り顔にはしない" },
  { id: "coyCheekPuff", label: "頬をほんの少し膨らませる", prompt: "成人女性が頬をわずかに膨らませ、目元には笑いを残してカメラを見る。子どもっぽくせず、冗談めいた軽い拗ね顔にする" },
  { id: "coySecretLook", label: "内緒を打ち明ける直前の目線", prompt: "成人女性が声を少し潜める直前のように顔を近づけすぎない範囲で傾け、カメラだけへ秘密めいた視線を向ける。口元は自然な微笑みにする" },
  { id: "coyPraiseWait", label: "褒め言葉を待つ期待顔", prompt: "成人女性が服や髪を見せたあと、あごを軽く傾けて相手の反応を待つ。期待を瞳と薄い笑顔で表し、わざとらしい驚き顔にしない" },
  { id: "coyLookBackGrin", label: "振り返って小さく笑う", prompt: "成人女性が歩き出したあと肩越しに振り返り、相手がついて来るのを確かめるように小さく笑う。首と肩の角度を自然にする" },
  { id: "coyAlmostWink", label: "ウインク寸前の片目笑顔", prompt: "成人女性が片目を少し細め、完全なウインクになる直前の自然な笑顔を見せる。左右の目の大きさを崩しすぎず、軽快で可愛い表情にする" },
] },
{ label: "あざとい表情・第二弾（新着10）", items: [
  { id: "coySecondGlance", label: "通り過ぎてから二度見する笑顔", prompt: "成人女性が一度視線を外してから思い出したようにもう一度カメラを見て、嬉しさを隠しきれず少し笑う" },
  { id: "coyAlmostConfess", label: "言いかけて飲み込む照れ顔", prompt: "成人女性が言葉を口にする直前で唇を軽く閉じ、目だけで気持ちを伝える。恋愛を断定せず自然な照れを残す" },
  { id: "coyGiftReveal", label: "小さな贈り物を見せる期待顔", prompt: "成人女性が手元の小さな包みを見せながら、相手の反応を待つように目元を輝かせる。物を顔の前へ重ねない" },
  { id: "coySavedSeat", label: "隣の席を見てから微笑む", prompt: "成人女性が空いた隣席へ一度視線を落とし、カメラへ戻して穏やかに微笑む。押しつけず気軽な誘いの雰囲気にする" },
  { id: "coyProudSecret", label: "秘密を知っている得意げな顔", prompt: "成人女性が小さな発見をまだ言わず、眉をほんの少し上げて楽しそうに目元で笑う。表情を作り込みすぎない" },
  { id: "coyTeaSteam", label: "飲み物越しのほっとした目線", prompt: "成人女性が温かいカップを顔より低く持ち、湯気越しに目を合わせてふっと笑う。口元や瞳を湯気で隠さない" },
  { id: "coyRainPause", label: "雨音に耳を傾ける微笑み", prompt: "成人女性が窓の雨を見てからカメラへ視線を戻し、静かな時間を共有するように微笑む。濡れた衣服は演出しない" },
  { id: "coyNotYet", label: "まだ内緒、と笑う目元", prompt: "成人女性が声を出さずに目元だけで『まだ内緒』と伝えるように微笑む。指を唇へ押し当てず軽い遊び心を出す" },
  { id: "coyFavoriteFound", label: "お気に入りを見つけた嬉しい顔", prompt: "成人女性が気に入った服や小物に目を向け、カメラへ戻した瞬間に頬が柔らかく上がる。自然な発見の表情にする" },
  { id: "coyQuietApproval", label: "褒められて小さくうなずく顔", prompt: "成人女性が相手の言葉を聞いて小さく一度うなずき、視線を合わせたまま控えめに笑う。過度に甘えた演技にしない" },
] },
{ label: "あどけない大人可愛い表情（新着8）", items: [
  { id: "innocentWideSmile", label: "うれしさが顔いっぱいの笑顔", prompt: "成人女性が予想外に嬉しい出来事へ反応し、瞳と頬が自然に明るくなる無邪気な笑顔。顔立ちと体格は成人のまま保ち、幼児的な誇張をしない" },
  { id: "innocentCuriousEyes", label: "興味津々のきらきらした目", prompt: "成人女性が初めて見るものへ関心を向け、目を自然に少し大きくして口元を柔らかく緩める。驚愕顔やアニメ風の巨大な瞳にしない" },
  { id: "innocentTinySurprise", label: "小さく『わっ』と驚く顔", prompt: "成人女性が小さな発見に気づき、眉をわずかに上げて口を少しだけ開く。大げさにせず、その直後に笑いそうな明るい驚きにする" },
  { id: "innocentProudGlow", label: "できた！の得意げな笑顔", prompt: "成人女性が小さな成功を喜び、胸を張りすぎず目元を輝かせて得意げに微笑む。子どもの演技ではなく大人の素直な喜びとして描く" },
  { id: "innocentSleepySmile", label: "眠気をこらえるふわっと笑顔", prompt: "成人女性が安心した場所で眠気をこらえ、目元を少し細めて柔らかく微笑む。寝ぼけすぎず、清潔感のある穏やかな表情にする" },
  { id: "innocentShyHello", label: "初対面みたいな照れ笑い", prompt: "成人女性が少し緊張しながら挨拶し、視線を一度外してから控えめな笑顔で戻す。未成年に見せず、初々しい親しみを表す" },
  { id: "innocentHappyNod", label: "こくんとうなずく嬉しい顔", prompt: "成人女性が提案に同意して小さく一度うなずき、嬉しさのある目元でカメラを見る。首の角度と髪の動きを自然にする" },
  { id: "innocentWonderSmile", label: "景色に見とれる微笑み", prompt: "成人女性がきれいな光や景色へ目を向け、感動がゆっくり笑顔へ変わる瞬間。横顔でも成人らしい骨格と自然な肌を保つ" },
] },
{ label: "イベント仮装に合う表情（新着2）", items: [
  { id: "costumeWarmSmile", label: "仮装を楽しむ明るい笑顔", prompt: "成人女性がイベント衣装を楽しみ、カメラへ自然で明るい笑顔を向ける。幼児の表情を演じず成人らしい顔立ちを保つ" },
  { id: "costumeCuriousSmile", label: "小物を見つけた楽しい表情", prompt: "成人女性が衣装の小物を見つめ、少し驚いてから柔らかく笑う。子どもを模倣せずイベント撮影らしい自然な表情にする" },
] },
{ label: "ドロンジョ風の表情（新着3）", items: [
  { id: "doronjoConfidentSmile", label: "ドロンジョ風｜余裕のある微笑み", prompt: "成人女性が仮面越しにカメラを見つめ、片方の口角を少し上げる。勝ち気で芝居がかった余裕を見せる" },
  { id: "doronjoSurprised", label: "ドロンジョ風｜計画が外れた驚き", prompt: "成人女性が予想外の展開に一瞬目を丸くし、すぐに強がるような笑みに戻る。コミカルで軽快な表情" },
  { id: "doronjoChallenge", label: "ドロンジョ風｜挑戦的な視線", prompt: "成人女性があごをわずかに上げ、仮面越しにまっすぐ視線を向ける。威圧的にならず、舞台上の悪役らしい自信を出す" },
] },
{ label: "黒川あかね風の表情（新着3）", items: [
  { id: "akaneObserving", label: "あかね風｜静かに観察する目", prompt: "成人女性が相手の言葉を丁寧に聞き、目元だけで小さな気づきを示す。口元は控えめに、知的で落ち着いた表情にする" },
  { id: "akaneStageShift", label: "あかね風｜役へ入る直前の眼差し", prompt: "成人女性が呼吸を整えて視線を少し上げ、静かな日常顔から舞台へ向かう強い目線へ切り替わる瞬間を表す" },
  { id: "akaneSoftRelief", label: "あかね風｜ほっとした小さな笑顔", prompt: "成人女性が緊張をほどき、目を少し細めて安心したように微笑む。大げさなアイドル笑顔ではなく素の優しさを見せる" },
] }];

const hanakoExtraPoses = [{ label: "インフルエンサー撮影ポーズ（新着20）", items: [
  { id: "poseWallLean", label: "壁に肩を軽く預ける", prompt: "片肩を壁に軽く預け、背筋と視線を自然に保つファッションスナップ" },
  { id: "poseWallLookBack", label: "壁沿いに歩いて振り返る", prompt: "壁に沿って歩きながら肩越しに振り返る。全身の重心と足運びを自然にする" },
  { id: "posePocketSmile", label: "片手をポケットに入れて微笑む", prompt: "片手をポケットへ自然に入れ、もう片手は身体の横で力を抜く" },
  { id: "poseBagSwing", label: "バッグを軽く揺らす", prompt: "バッグを片手で軽く持ち、歩くリズムで少し揺れる瞬間。指と持ち手を正確に描く" },
  { id: "poseSleeveAdjust", label: "袖を整えながら目を合わせる", prompt: "片手で反対側の袖口を軽く整え、ふとカメラへ目を向ける" },
  { id: "poseCollarTouch", label: "襟に指を添える", prompt: "片手の指先を襟へそっと添え、胸元を開かず自然な目線で写る" },
  { id: "poseSunShade", label: "手で日差しを少し遮る", prompt: "片手を額の少し上にかざし、柔らかな日差しを眺める。顔は隠さない" },
  { id: "poseSideStep", label: "横へ一歩踏み出す", prompt: "横へ軽く一歩踏み出し、服のシルエットと動きを見せる安定したポーズ" },
  { id: "poseHeelLift", label: "片足のかかとを少し上げる", prompt: "片足のかかとを少し浮かせ、膝と重心を自然にした立ち姿" },
  { id: "poseChairTurn", label: "椅子から軽く振り返る", prompt: "椅子に安定して座り、上半身だけを自然に振り返る。脚と椅子の接地を正確にする" },
  { id: "poseCoffeeHold", label: "カップを両手で持つ", prompt: "小さなカップを両手で自然に持ち、飲む前にふと目を合わせる" },
  { id: "poseBookClose", label: "本を閉じて顔を上げる", prompt: "本を閉じる途中で顔を上げる。指が本へ自然に触れ、表紙に読める文字を作らない" },
  { id: "poseHairSweep", label: "髪を片側へ払う", prompt: "片手で髪を肩の後ろへ軽く払い、もう片手は自然に下ろす" },
  { id: "poseJacketDrape", label: "上着を片腕にかける", prompt: "上着を片腕へ自然にかけ、着ている服を整ったまま見せる" },
  { id: "poseWindowProfile", label: "窓辺で横顔を見せる", prompt: "窓辺で半身になり、顔の輪郭へ柔らかな光を受ける。窓外に特定できる場所を描かない" },
  { id: "poseFlowerSmell", label: "花に顔を寄せる", prompt: "小さな花束へ顔を少し近づけ、香りを楽しむ自然な横顔。花は顔を隠さない" },
  { id: "poseMirrorSmile", label: "鏡越しに笑いかける", prompt: "鏡を見てからカメラへ柔らかく微笑む。鏡像と人物の手足を一致させる" },
  { id: "poseSitCrossAnkle", label: "座って足首をそろえる", prompt: "椅子に浅すぎず座り、両足首を自然にそろえる上品なポートレート" },
  { id: "poseCushionTurn", label: "クッションを抱えて振り向く", prompt: "クッションを両腕で自然に抱え、横から振り向く。腕と布の境界を明確にする" },
  { id: "poseFramePeek", label: "ドア枠から顔をのぞかせる", prompt: "安全な室内のドア枠に片手を軽く添え、顔を少しのぞかせる。手指と枠の位置を自然にする" },
] },
{ label: "八百屋であざと可愛いポーズ（新着3）", items: [
  { id: "poseGrocerPeek", label: "野菜かごの横からのぞく", prompt: "成人女性が野菜かごの横から上半身を少しだけのぞかせ、両手はかごの縁へ自然に添える。商品を傷めない" },
  { id: "poseGrocerCompare", label: "両手で二つを見比べる", prompt: "成人女性が左右の手に一つずつ野菜を持ち、どちらが好きか尋ねるようにカメラを見る。指と商品を正確に描く" },
  { id: "poseGrocerOffer", label: "おすすめをそっと差し出す", prompt: "成人女性が旬の野菜を両手で胸元より下からカメラ側へ軽く差し出す。手前へ誇張せず、衛生的で自然な接客姿勢にする" },
] },
{ label: "夜のバーで清楚可愛いポーズ（新着3）", items: [
  { id: "poseBarPianoTurn", label: "鍵盤から静かに振り返る", prompt: "成人女性がピアノ椅子へ安定して座り、片手を鍵盤の近くへ置いたまま上半身だけを自然に振り返る" },
  { id: "poseBarGlassHold", label: "ノンアルグラスを両手で持つ", prompt: "成人女性が透明なノンアルコールドリンクのグラスを両手で持ち、飲む前に穏やかに目を合わせる" },
  { id: "poseBarSeatInvite", label: "隣の席を上品に示す", prompt: "成人女性がカウンター横の空席を開いた手で控えめに示し、もう片手は身体の前へ自然に置く" },
] },
{ label: "受け身寄り職業ポーズ（新着3）", items: [
  { id: "poseAssistantNotes", label: "メモを抱えて返事を待つ", prompt: "成人女性がメモ帳を胸元より下で両手に持ち、姿勢を整えて相手の返事を待つ。萎縮せず丁寧な印象にする" },
  { id: "poseApprenticePresent", label: "仕上がりを控えめに見せる", prompt: "成人女性が完成品のトレーを両手で安全に持ち、少し緊張しながら相手へ確認を求める。食品と指を自然に描く" },
  { id: "poseReceptionGuide", label: "両手をそろえて案内する", prompt: "成人女性が身体の前で両手を上品にそろえ、軽く会釈して進行方向を示す。従属的に誇張しない" },
] },
{ label: "主導的な職業ポーズ（新着3）", items: [
  { id: "poseDirectorBrief", label: "資料を片手に方針を示す", prompt: "成人女性が資料フォルダーを片手に持ち、もう片方の開いた手で要点を示す。腕組みで威圧せず堂々と立つ" },
  { id: "poseBartenderCounter", label: "カウンター越しに静かに見つめる", prompt: "成人女性が清潔なバーカウンターへ片手を軽く添え、背筋を伸ばして落ち着いた視線を向ける" },
  { id: "poseLawyerGlasses", label: "眼鏡を整えて問いかける", prompt: "成人女性が片手で眼鏡のつるを軽く整え、もう片手に閉じた書類ケースを持って相手へ問いかける" },
] },
{ label: "エヴァンゲリオン風コスプレポーズ（新着8）", items: [
  { id: "poseReiQuietStand", label: "綾波風｜静かな直立と横目", prompt: "成人女性が体育倉庫の安全な通路で背筋を伸ばして静かに立ち、腕は身体の横へ自然に下ろし、横目からカメラへ視線を戻す。包帯へ触れず、負傷や弱さを強調しない" },
  { id: "poseReiBallHold", label: "綾波風｜ボールを両手で持つ", prompt: "成人女性が清潔なバレーボールを胸元より下で両手に持ち、無表情に近い穏やかな目線を向ける。指、ボール、腕の重なりを正確にし、健康的な体育撮影にする" },
  { id: "poseReiBenchSit", label: "綾波風｜ベンチで静かに着席", prompt: "成人女性が明るい体育倉庫内の安全なベンチへ深く腰掛け、膝と足元を自然にそろえ、両手を太ももの上へ軽く置いて静かにカメラを見る。脚や包帯を強調せず、ベンチとの接地を正確にする" },
  { id: "poseReiWindowProfile", label: "綾波風｜移動中の窓辺で横顔", prompt: "成人女性が飛行機または高速鉄道の窓側座席へ安全に座り、シートベルトを着用して窓外へ静かに視線を向ける。片手は膝上、もう片手はバッグへ自然に添え、横顔と淡い髪を主役にする" },
  { id: "poseAsukaConfident", label: "アスカ風｜腰に手を添える自信ポーズ", prompt: "成人女性が片手を腰へ軽く添え、もう片腕は自然に下ろし、片足を半歩前へ出して自信のある視線を向ける。胸や腰を誇張せず、堂々としたヒロインらしさを見せる" },
  { id: "poseAsukaHairFlip", label: "アスカ風｜ツインテールを払って振り返る", prompt: "成人女性が長い赤褐色の髪を片手で肩の後ろへ軽く払い、肩越しに振り返る。髪、手指、腕の位置を自然にし、挑戦的だが健全な表情にする" },
  { id: "poseAsukaArmsCrossed", label: "アスカ風｜腕を軽く組んだ余裕の立ち姿", prompt: "成人女性が胸元を隠す位置で腕を軽く組み、背筋を伸ばして片足へ自然に重心を置く。あごをわずかに上げ、自信は見せても威圧的になりすぎない" },
  { id: "poseAsukaStepForward", label: "アスカ風｜一歩踏み出す挑戦ポーズ", prompt: "成人女性がカメラへ向かって力強く一歩踏み出し、片手を開いたまま前方へ軽く示す。走ったり飛びかかったりせず、足運び、指、髪の揺れを自然に描く" },
] },
{ label: "ハン・リンシン風のポーズ（新着3）", items: [
  { id: "poseHanLinxinSofa", label: "革張りソファで指揮する", prompt: "成人女性が豪奢な革張りソファへ深く腰掛け、背筋を保ち、片腕を肘掛けへ置き、もう片手を膝上へ静かに置く。長い三つ編みを身体の前へ自然に流し、余裕ある責任者の存在感を見せる" },
  { id: "poseHanLinxinPhone", label: "電話を耳に当てて作戦判断する", prompt: "成人女性がスマートフォンを片手で耳へ当て、窓辺または重厚な机の横へ立つ。反対の手は机の縁へ軽く添え、長い三つ編み、電話、指を自然に分離して描く" },
  { id: "poseHanLinxinConfront", label: "両手を背後で組み静かに対峙する", prompt: "成人女性が両手を背中側で軽く組み、肩を開いてまっすぐ立ち、相手との距離を保ったまま正面を見据える。威嚇動作や武器を使わず、静かな姿勢だけで緊張感を作る" },
] },
{ label: "あどけない大人可愛いポーズ（新着8）", items: [
  { id: "poseInnocentSmallWave", label: "顔の横で小さく手を振る", prompt: "成人女性が顔の横より少し低い位置で片手を小さく振り、会えた喜びを自然に示す。手のひらを巨大化せず、指を自然な5本にする" },
  { id: "poseInnocentToeBounce", label: "うれしくて片足を軽く弾ませる", prompt: "成人女性が立ったまま片方のかかとを軽く上げ、嬉しさで一瞬弾むような動きを見せる。両足を交差させず、重心と接地を安定させる" },
  { id: "poseInnocentHandsClasp", label: "両手を前でふんわり合わせる", prompt: "成人女性が両手を胸元より下で柔らかく重ね、首を少し傾けて微笑む。指を絡ませず、幼児的な祈りのポーズにしない" },
  { id: "poseInnocentPeekCorner", label: "角から半歩だけのぞく", prompt: "成人女性がドア枠や壁の角から顔と片肩をのぞかせ、相手を見つけて嬉しそうに微笑む。隠し撮りの印象を避け、明るく安全な場所にする" },
  { id: "poseInnocentFoundTreasure", label: "見つけたものを両手で見せる", prompt: "成人女性が小さな日用品や飲み物を胸元より下で両手に持ち、発見を共有するように見せる。商品名や文字を出さず、手指と物体を自然に分離する" },
  { id: "poseInnocentChairSwing", label: "椅子で足をそろえて軽く揺れる", prompt: "成人女性が安定した椅子へ深く座り、膝と足首をそろえたまま足先を軽く動かす。脚を強調せず、椅子との接地と成人らしい姿勢を保つ" },
  { id: "poseInnocentSleeveHands", label: "長めの袖から指先を少し見せる", prompt: "成人女性が長めの袖口を手の甲まで自然に下ろし、両手を身体の前へ軽くそろえる。口元を隠さず、服のサイズを不自然に大きくしない" },
  { id: "poseInnocentLookUpPoint", label: "見つけた景色をそっと指さす", prompt: "成人女性が景色や光へ片手の人差し指を自然に向け、振り返って相手にも知らせる。腕を伸ばしすぎず、指、視線、対象の方向を一致させる" },
] },
{ label: "イベント仮装に合うポーズ（新着2）", items: [
  { id: "poseCostumeWave", label: "衣装を見せて手を振る", prompt: "成人女性が背筋を伸ばして立ち、片手を肩の高さで軽く振る。衣装の全体像と手指を自然に見せる" },
  { id: "poseCostumeBag", label: "バッグを持って振り返る", prompt: "成人女性が衣装の小さなバッグを片手に持ち、歩き出す前に肩越しに振り返る。子どもの演技や身体の強調はしない" },
] },
{ label: "ドロンジョ風のポーズ（新着3）", items: [
  { id: "poseDoronjoCape", label: "ドロンジョ風｜ケープを広げる", prompt: "成人女性が両手でケープの端を軽く広げ、正面を向いて堂々と立つ。布と腕の重なりを自然にし、衣装の全体像を見せる" },
  { id: "poseDoronjoMask", label: "ドロンジョ風｜仮面に手を添える", prompt: "成人女性が片手の指先を仮面の縁へ軽く添え、肩越しに振り返る。目を隠さず、手指と仮面を自然に描く" },
  { id: "poseDoronjoCommand", label: "ドロンジョ風｜作戦を示す", prompt: "成人女性が片手を腰に添え、もう片方の開いた手で前方を示す。武器を持たず、芝居がかった悪役らしいリーダーの姿勢にする" },
] },
{ label: "シルエットが映えるポーズ（新着10）", items: [
  { id: "poseHipBackSubtle", label: "ヒップを後ろへ出す振り返りポーズ", prompt: "成人女性が横向きの立ち姿で腰を後ろへ引き、ヒップラインが分かるように肩越しに振り返る。背筋と両足の重心を自然に保ち、服のシルエットを全身で見せる" },
  { id: "poseHipShift", label: "片脚へ重心を移すS字立ち", prompt: "成人女性が片脚へ自然に重心を移し、肩と腰に穏やかな対角線を作る。腰を反らしすぎず足元まで写す" },
  { id: "poseWaistHandTurn", label: "片手を腰に添えて半身", prompt: "成人女性が片手を腰へ軽く添え、身体をカメラから30度ほど斜めに向ける。もう片腕は自然に下ろす" },
  { id: "poseSideStepLookback", label: "横へ一歩出て振り返る", prompt: "成人女性が横へ一歩踏み出し、身体の向きは進行方向のまま顔だけ自然に振り返る。裾と髪の動きを見せる" },
  { id: "poseJacketWaist", label: "ジャケットの裾を整える", prompt: "成人女性が両手でジャケットの裾を軽く整え、ウエスト位置と服の仕立てを見せる。衣服を開いたりずらしたりしない" },
  { id: "poseCrossAnklesStand", label: "足首を交差したリラックス立ち", prompt: "成人女性が壁から少し離れて立ち、足首を軽く交差し、肩の力を抜く。膝と腰をねじらず全身の線を自然にする" },
  { id: "poseLongStride", label: "歩幅を少し広げた一歩", prompt: "成人女性が安全な歩道で普段より少し大きな一歩を踏み出す。両足の接地、服の揺れ、腕の振りを写実的にする" },
  { id: "poseChairSideLine", label: "椅子に横向きで座る", prompt: "成人女性が安定した椅子へ横向きに深く座り、背筋を伸ばして足を自然にそろえる。腰や脚を誇張しない" },
  { id: "poseArmRaisedStretch", label: "片腕を上げて軽く伸びる", prompt: "成人女性が片腕を頭の横へ軽く上げ、もう片腕を自然に下ろして伸びをする。上着と裾は整ったまま保つ" },
  { id: "poseBagShoulderProfile", label: "バッグを肩に掛けた横姿", prompt: "成人女性がバッグを片肩へ掛け、真横より少し前へ顔を向けて立つ。バッグのストラップと服のラインを明瞭にする" },
] },
{ label: "黒川あかね風のポーズ（新着3）", items: [
  { id: "poseAkaneScript", label: "あかね風｜台本を閉じて顔を上げる", prompt: "成人女性が無地の台本を胸より下でそっと閉じ、考えごとからカメラへ目線を戻す。文字は読めず、両手の指を自然にする" },
  { id: "poseAkaneHair", label: "あかね風｜髪を耳へかけて振り向く", prompt: "成人女性が片手で長い髪を耳の後ろへ整え、半身のまま静かに振り返る。顔と衣装を隠さず、落ち着いた所作にする" },
  { id: "poseAkaneCurtain", label: "あかね風｜舞台袖で一歩を踏み出す", prompt: "成人女性が舞台袖のカーテンから安全な一歩を踏み出し、背筋を伸ばす。衣装を整えたまま、舞台へ向かう集中を表す" },
] }];

// 同じ姉妹名で服装・ポーズ・表情を組み合わせられるコスプレセット。
hanakoExtraOutfits.push({ label: "五等分の花嫁・5姉妹コスプレ", items: [
  { id: "cosQuintIchika", label: "中野一花｜五等分の花嫁", prompt: "ハナ本人の顔立ちを保った成人女性による『五等分の花嫁』中野一花風コスプレ。白い襟付きシャツを少しラフに着こなし、緑のプリーツスカート、黒いタイツ、ローファー。衣装用の淡いピンクのショートウィッグと右耳の小さなピアスで長女らしい余裕を表す。髪型の指定は衣装用ウィッグとして扱い、本人の顔をキャラクターの顔へ変えない" },
  { id: "cosQuintNino", label: "中野二乃｜五等分の花嫁", prompt: "ハナ本人の顔立ちを保った成人女性による『五等分の花嫁』中野二乃風コスプレ。白い襟付きシャツ、薄いベージュのカーディガン、緑のプリーツスカート、黒のハイソックス、ローファー。衣装用のピンク系ロングウィッグの左右に黒と青の蝶形リボンを一つずつ留める。華やかで自信のある雰囲気。髪型は衣装用ウィッグとして扱い、本人の顔を変えない" },
  { id: "cosQuintMiku", label: "中野三玖｜五等分の花嫁", prompt: "ハナ本人の顔立ちを保った成人女性による『五等分の花嫁』中野三玖風コスプレ。白い襟付きシャツ、青い長袖カーディガン、緑のプリーツスカート、黒いタイツ、ローファー。青いオーバーイヤーヘッドホンを首に掛け、衣装用の赤茶色のロングウィッグを片側へ自然に流す。物静かで優しい雰囲気。髪型は衣装用ウィッグとして扱い、本人の顔を変えない" },
  { id: "cosQuintYotsuba", label: "中野四葉｜五等分の花嫁", prompt: "ハナ本人の顔立ちを保った成人女性による『五等分の花嫁』中野四葉風コスプレ。白い襟付きシャツに黄色系のリボンタイ、ベージュのニットベスト、緑のプリーツスカート、白いハイソックス、ローファー。衣装用のオレンジ系ボブウィッグに、上向きの二つの輪がある緑の大きなリボンを一つ付ける。元気で親しみやすい雰囲気。髪型は衣装用ウィッグとして扱い、本人の顔を変えない" },
  { id: "cosQuintItsuki", label: "中野五月｜五等分の花嫁", prompt: "ハナ本人の顔立ちを保った成人女性による『五等分の花嫁』中野五月風コスプレ。白い襟付きシャツ、赤いカーディガン、緑のプリーツスカート、黒いハイソックス、ローファー。衣装用の赤みのあるロングウィッグの前髪左右に黄色い星形ヘアピンを一つずつ付ける。真面目でひたむきな雰囲気。髪型は衣装用ウィッグとして扱い、本人の顔を変えない" },
] });
hanakoExtraExpressions.push({ label: "五等分の花嫁・5姉妹の表情", items: [
  { id: "quintIchikaSmile", label: "中野一花｜余裕のあるお姉さんの微笑み", prompt: "中野一花をイメージし、肩の力を抜いて目を少し細め、相手を優しく見守る余裕のある微笑み。口角をわずかに上げた遊び心を添え、ハナ本人の顔立ちを保つ" },
  { id: "quintNinoBlush", label: "中野二乃｜強気なのに照れる笑顔", prompt: "中野二乃をイメージし、まっすぐな目線と少し上がったあごで自信を見せつつ、頬をほんのり染めて柔らかく微笑む。怒り顔へ誇張せず、ハナ本人の顔立ちを保つ" },
  { id: "quintMikuShy", label: "中野三玖｜控えめにはにかむ目元", prompt: "中野三玖をイメージし、あごを少し引いて静かに目を合わせ、頬をほんのり染めて小さくはにかむ。口元は閉じた柔らかな笑みで、ハナ本人の顔立ちを保つ" },
  { id: "quintYotsubaJoy", label: "中野四葉｜元気いっぱいのにっこり笑顔", prompt: "中野四葉をイメージし、目元を明るく輝かせ、頬を自然に上げて弾むようににっこり笑う。元気で素直な喜びを伝え、ハナ本人の顔立ちを保つ" },
  { id: "quintItsukiEarnest", label: "中野五月｜真面目さがほどける優しい笑顔", prompt: "中野五月をイメージし、真剣に相手を見るまっすぐな目元から、少し照れた優しい笑みがこぼれる瞬間。眉間に力を入れすぎず、ハナ本人の顔立ちを保つ" },
] });
hanakoExtraPoses.push({ label: "五等分の花嫁・5姉妹のポーズ", items: [
  { id: "poseQuintIchika", label: "中野一花｜片手を腰に添えて振り返る", prompt: "中野一花をイメージし、片手を腰へ軽く添えて身体を斜めに向け、肩越しにゆったり振り返る。もう片腕は自然に下ろし、背筋と重心を安定させる" },
  { id: "poseQuintNino", label: "中野二乃｜腕をゆるく組んで顔を向ける", prompt: "中野二乃をイメージし、胸より下で腕をゆるく組んで半身で立ち、カメラへ顔を向ける。指と腕の重なりを自然に描き、衣装の左右のリボンを見せる" },
  { id: "poseQuintMiku", label: "中野三玖｜ヘッドホンにそっと手を添える", prompt: "中野三玖をイメージし、首に掛けたヘッドホンの片側へ片手をそっと添え、もう片手はカーディガンの裾付近で自然に下ろす。肩を少しすぼめた静かな立ち姿。ヘッドホンを耳や指と融合させない" },
  { id: "poseQuintYotsuba", label: "中野四葉｜顔の横で小さく手を振る", prompt: "中野四葉をイメージし、両足を安定して接地したまま身体を少し前へ向け、片手を顔の横に上げて元気に手を振る。もう片腕は自然に下ろし、頭の緑リボンと顔を隠さない" },
  { id: "poseQuintItsuki", label: "中野五月｜本を胸元で抱えて首をかしげる", prompt: "中野五月をイメージし、閉じた無地の本を両手で胸より下にそっと抱え、背筋を伸ばして首を少しかしげる。手指と本の輪郭を正確に描き、左右の星形ピンを見せる" },
] });

const hanakoExtraLocations = [{ label: "人物が映えるシンプル背景（新着10）", items: [
  { id: "backdropIvoryWall", label: "アイボリーの塗り壁", prompt: "凹凸の少ないアイボリーの塗り壁と柔らかな拡散光。人物の輪郭を背景から分離する" },
  { id: "backdropWarmGray", label: "温かいグレーの壁", prompt: "ニュートラルな温かいグレーの壁、控えめな陰影。服の色と肌の質感を主役にする" },
  { id: "backdropBlush", label: "淡いピンクの無地壁", prompt: "淡いブラッシュピンクの無地壁と柔らかな光。小物を増やさず表情を引き立てる" },
  { id: "backdropSage", label: "セージグリーンの壁", prompt: "落ち着いたセージグリーンの壁と自然な反射光。人物が背景に埋もれない色差を保つ" },
  { id: "backdropBlue", label: "くすみブルーの壁", prompt: "くすんだブルーのマットな壁。顔色が青くならない温かい補助光を使う" },
  { id: "backdropLinen", label: "生成りリネンの背景", prompt: "しわの少ない生成りのリネン背景、柔らかな窓光。布の端や撮影器具は写さない" },
  { id: "backdropArch", label: "白いアーチ壁", prompt: "白いシンプルなアーチ形の壁。線を少なくし、人物の頭や身体を切らない構図" },
  { id: "backdropConcrete", label: "淡色モルタルの壁", prompt: "淡色モルタルのマットな壁と均一な光。ストリート感を出しつつ人物を明るく保つ" },
  { id: "backdropWood", label: "明るい木の板壁", prompt: "明るい木の板壁。木目は控えめで自然にし、服装と表情より目立たせない" },
  { id: "backdropCreamStudio", label: "クリーム色の無地スタジオ", prompt: "クリーム色のシームレスなスタジオ背景。床との境界を自然にし、光とポーズだけで変化をつける" },
] },
{ label: "移動・学校設備の背景（新着3）", items: [
  { id: "gymStorage", label: "体育倉庫", prompt: "成人モデルの撮影用として整頓された明るい体育倉庫。ボール、マット、跳び箱を背景へ安全に配置し、出入口と通路を塞がない。学校名、生徒、未成年、閉じ込められた印象を描かない" },
  { id: "airplaneCabin", label: "飛行機の機内", prompt: "飛行中の安全で清潔な旅客機内。成人女性はシートベルトを正しく着用するか通路に立たず着席し、実在航空会社のロゴ、便名、座席番号を出さない" },
  { id: "shinkansenCabin", label: "新幹線の車内", prompt: "走行中の清潔な高速鉄道の車内。成人女性は座席へ安全に着席し、荷物を通路へ置かない。実在鉄道会社、列車名、駅名、座席番号を出さない" },
] },
{ label: "VIVANT2・シンシー風の場所（新着6）", items: [
  { id: "hanLinxinOrnateOffice", label: "深紅と木彫の豪奢な執務室", prompt: "深紅の壁、重厚な木彫家具、革張りソファ、暖色の卓上ランプがある架空の海外執務室。実在の国章、組織名、住所、読める文書を出さず、静かな権力と緊張感を表す" },
  { id: "hanLinxinNightDining", label: "夜景を望む秘密の会食室", prompt: "床から天井までの窓越しに匿名の夜景が見える、磨かれた長い食卓とキャンドルのある架空の会食室。実在都市を特定できるランドマークや店名を出さない" },
  { id: "hanLinxinCommandRoom", label: "薄暗い民間情報組織の作戦室", prompt: "暗い木材と黒い机、抽象化された地図、閉じた資料フォルダー、控えめな間接照明のある架空の作戦室。実在機密、判読可能な個人情報、武器を描かない" },
  { id: "hanLinxinHeadquartersHall", label: "シンシー本部風の静かな回廊", prompt: "濃色の木製パネル、深紅の絨毯、等間隔の暖色壁灯が続く架空の民間情報組織本部の回廊。人通りは少なく、実在組織の標章、監視映像、読める案内表示を出さない" },
  { id: "hanLinxinPrivateStudy", label: "古書と地図に囲まれた私設書斎", prompt: "天井までの本棚、革張りの椅子、重厚な机、抽象化された古地図、柔らかな卓上ランプがある静かな私設書斎。書名や文書は判読不能にし、知性と日常の思索時間を表す" },
  { id: "hanLinxinGardenPavilion", label: "石庭を望む東屋と回廊", prompt: "石畳、暗い木の柱、控えめな植栽、水面を望む屋根付きの東屋がある架空の庭園。早朝または夕方の静かな光を使い、実在する寺院、邸宅、国を特定できる意匠を避ける" },
] },
{ label: "地味だけど映える日常風景（新着12）", items: [
  { id: "dailyApartmentHall", label: "普通のマンション廊下", prompt: "清潔だが飾り気のないマンションの共用廊下。白い壁、等間隔の照明、控えめな生活感を生かし、部屋番号、表札、住所、住人を判読できないようにする" },
  { id: "dailyParcelLocker", label: "宅配ロッカー前", prompt: "マンションの宅配ロッカーが並ぶ明るい共用スペース。ロッカー番号、伝票、住所、個人名、配送会社ロゴを読めないようにし、通行を妨げない" },
  { id: "dailyBikeParking", label: "住宅街の自転車置き場", prompt: "屋根付きで整頓された住宅街の自転車置き場。自転車を背景の反復要素として使い、防犯登録、住宅名、人物の顔を特定できないようにする" },
  { id: "dailyCoinParking", label: "静かなコインパーキング", prompt: "昼間または夕方の小さなコインパーキング。人物は車道や駐車枠の外の安全な歩道側に立ち、車のナンバー、会社名、料金表示を判読不能にする" },
  { id: "dailyCrosswalkWait", label: "いつもの横断歩道の待ち時間", prompt: "住宅街にある普通の横断歩道の手前。人物は歩道内で安全に信号を待ち、実在する地名、店舗名、車のナンバーを出さない" },
  { id: "dailyDrugstoreAisle", label: "ドラッグストアの日用品売場", prompt: "明るく清潔なドラッグストアの日用品売場。陳列棚の色と反復を背景にし、実在ブランド名、価格、効能表示、他の買い物客の顔を判読できないようにする" },
  { id: "dailyHomeEntrance", label: "帰宅した玄関", prompt: "靴が少数きれいに並んだ一般的な住居の玄関。鍵、郵便物、住所、家族写真を写さず、帰宅直後の自然な生活感と柔らかな室内光を生かす" },
  { id: "dailyElevatorLobby", label: "エレベーターホール", prompt: "無機質で明るいマンションまたはオフィスのエレベーターホール。階数、建物名、監視画面、案内表示を判読不能にし、扉の反射で顔を重複させない" },
  { id: "dailyOfficePantry", label: "オフィスの給湯スペース", prompt: "小さく清潔なオフィスの給湯スペース。無地のマグカップと簡素な棚を背景にし、会社名、書類、名札、端末画面、同僚の顔を出さない" },
  { id: "dailyPublicBench", label: "近所の何気ないベンチ", prompt: "住宅街の小さな緑地にある普通のベンチ。派手な観光要素を避け、木漏れ日と日常の静けさを主役にし、場所を特定できる看板を出さない" },
  { id: "dailyLaundryBalcony", label: "洗濯物のない生活ベランダ", prompt: "安全な手すりと無地の外壁がある一般的な住居のベランダ。洗濯物、室内、住所、隣家の生活情報を写さず、人物は手すりから十分離れる" },
  { id: "dailyTrainSeat", label: "いつもの通勤電車の座席", prompt: "空いている架空の通勤電車内の座席。人物は正しく着席し、路線名、駅名、広告、乗客の顔を判読不能にして、静かな移動時間を表す" },
] },
{ label: "普段の街で使える背景（新着10）", items: [
  { id: "dailyPostbox", label: "住宅街の郵便ポスト横", prompt: "普通の住宅街にある郵便ポストの横の歩道。封筒の宛名、住所、通行人の顔を出さず、投函後の自然な立ち姿を撮る" },
  { id: "dailyBusShelter", label: "昼のバス停の待合スペース", prompt: "屋根のある一般的なバス停。時刻表と路線名を読めなくし、乗車待ちの人の通行を妨げない。昼の柔らかな光を使う" },
  { id: "dailyLibraryReturn", label: "図書館の返却棚付近", prompt: "静かな図書館の返却棚の近く。書名、利用者カード、他の人の顔を判読できず、通路を塞がない場所で撮る" },
  { id: "dailyStationLocker", label: "駅のコインロッカー前", prompt: "明るい駅構内のコインロッカー前。駅名、ロッカー番号、利用者の荷物や顔を特定できないようにし、通行の邪魔をしない" },
  { id: "dailyApartmentStairs", label: "マンションの共用階段", prompt: "清潔で広い共用階段の踊り場。手すりから離れ、安全に立ち止まる。部屋番号や建物名を写さない" },
  { id: "dailyCafePickup", label: "カフェの受け取りカウンター脇", prompt: "店名のない明るいカフェの受け取りカウンター脇。注文票、他客の顔、実在ロゴを出さず、動線の外で飲み物を持つ" },
  { id: "dailyOfficeCorridor", label: "普通のオフィス廊下", prompt: "白い壁と均一な照明の普通のオフィス廊下。社名、名札、書類、部屋番号を読めなくし、すれ違う人を写さない" },
  { id: "dailyRiversidePath", label: "近所の川沿いの舗装路", prompt: "観光名所ではない川沿いの舗装路。安全な歩行帯で撮り、橋の名称や住所を特定できる看板を出さない" },
  { id: "dailyGroceryFridge", label: "スーパーの冷蔵棚の前", prompt: "一般的なスーパーの冷蔵棚。実在商品名、価格、他の買い物客の顔を判読不能にし、棚の扉や通路を塞がない" },
  { id: "dailyHomeWindowSeat", label: "家の窓際の小さな椅子", prompt: "飾り気のない住居の窓際に置かれた小さな椅子。外の住所や隣家、家族写真を写さず、自然光と静かな生活感を見せる" },
] },
{ label: "近所の道・日常スナップ（新着10）", items: [
  { id: "neighborhoodCornerMorning", label: "朝日が斜めに差す曲がり角", prompt: "住宅街の匿名の曲がり角。低い朝日が塀へ斜めに差し、人物の顔を明るく保つ。表札や番地は出さず歩道側で撮る" },
  { id: "neighborhoodHedgePath", label: "生け垣が続く静かな歩道", prompt: "低い生け垣と明るい舗装路が続く普通の住宅街。葉の緑を服の差し色にし、私有地へ入らず安全な歩行帯を保つ" },
  { id: "neighborhoodCrosswalk", label: "横断歩道を渡る前の一瞬", prompt: "生活道路の横断歩道手前。信号待ちの安全な場所で振り向く一瞬を撮り、車道上や走る車の近くには立たない" },
  { id: "neighborhoodRainLane", label: "雨上がりの細い路地", prompt: "雨上がりの住宅街の小道。浅い水たまりに空の色が映り、人物は乾いた歩行部分へ立つ。番地や実在店舗名を出さない" },
  { id: "neighborhoodBrickWall", label: "レンガ塀沿いの帰り道", prompt: "低いレンガ塀と街路樹が並ぶ近所の道。レンガの質感を控えめな背景にし、人物の顔と服を鮮明にする" },
  { id: "neighborhoodEveningShadows", label: "夕方の長い影が伸びる歩道", prompt: "夕暮れの広い歩道へ本人の長い影が自然に伸びる。通行人の顔や家の表札を出さず、影と人物の向きを一致させる" },
  { id: "neighborhoodFlowerFence", label: "季節の花が見えるフェンス沿い", prompt: "住宅街の公共歩道側に季節の小さな花が見えるフェンス。花を画面端の前景に使い、私有の花壇へ入らない" },
  { id: "neighborhoodParkApproach", label: "小さな公園へ続く並木道", prompt: "近所の小さな公園へ向かう普通の並木道。木漏れ日を顔へ柔らかく当て、遊具や子ども、住所が分かる標識は写さない" },
  { id: "neighborhoodShopShutter", label: "淡色シャッター前の通り", prompt: "閉店中の架空の小さな店の淡い色のシャッターを背景にした歩道。店名や落書きを描かず、シャッターの水平線で服をすっきり見せる" },
  { id: "neighborhoodStreetlampBlue", label: "街灯がともる帰宅前の道", prompt: "青い夕空と暖色街灯が混ざる住宅街の明るい歩道。人物は十分な照明の下に立ち、暗い裏道や住所の手掛かりを出さない" },
] }];

// Everyday influencer styling shared by selectors, prompts and fixed daily settings.
const hanakoInfluencerDailyCatalog = {
  expression: [
    {"id":"dailyGirlExpressionListeningNod","label":"話を聞く、納得のやさしい目","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。相手の話をうなずいて受け止めた直後の表情。眉間は緩め、唇を自然に閉じたまま目元へ理解と親しみを表す"},
    {"id":"dailyGirlExpressionJustSaidHi","label":"「やっほー」の声をかけた瞬間","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。気軽に挨拶した直後の、口が小さく自然に開いた笑顔。頬は上げすぎず、レンズへ親しげな視線を向ける"},
    {"id":"dailyGirlExpressionSmileAfterLaugh","label":"笑った後に残る、頬の余韻","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。ひとしきり笑った後で呼吸が落ち着いた瞬間。唇は自然に閉じ、頬と目尻だけに笑いの余韻を残す"},
    {"id":"dailyGirlExpressionTinyNoseScrunch","label":"鼻先を少しくしゃっとさせた笑顔","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。楽しくて鼻先と目尻がほんの少しだけくしゃっとなる笑顔。鼻や目の形を変えず、顔全体をゆがめない"},
    {"id":"dailyGirlExpressionQuietEditorial","label":"すんとした透明感のある表情","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。眉と顎の力を抜き、口角を作りすぎず静かにレンズを見る。冷たい睨み顔ではなく、穏やかで飾らないファッションスナップの表情"},
    {"id":"dailyGirlExpressionLipCornerRelax","label":"片方だけほどけた自然な口角","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。口元の左右を無理に対称へ整えず、片方の口角がごくわずかにほどける自然な微笑み。本人の顔立ちと歯並びを保つ"},
    {"id":"dailyGirlExpressionCheekLiftClosedLips","label":"唇を閉じて、頬で笑う","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。唇を軽く閉じたまま頬がふっくら持ち上がる笑顔。頬を膨らませたり、輪郭を加工したりせず本人の自然な笑顔にする"},
    {"id":"dailyGirlExpressionSoftUpperTeeth","label":"上の歯が少し見える軽い笑顔","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。口角を無理なく横へ広げ、上の歯が少しだけ見える軽やかな笑顔。口を大きく開けず、歯を増やしたり均一な白へ変えたりしない"},
    {"id":"dailyGirlExpressionLaughingSideBreath","label":"横を向いてふっと笑った口元","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。顔をわずかに横へ向けたまま、ふっと息がもれるような小さな笑顔。目元も自然に緩め、歯や舌を強調しない"},
    {"id":"dailyGirlExpressionSmallWow","label":"小さな「わあ」が伝わる目","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。大げさに目を見開かず、瞳が少し明るくなって唇が小さく開く嬉しい発見の表情。驚愕や演技じみた顔にしない"},
    {"id":"dailyGirlExpressionTryNotToGrin","label":"うれしさを隠す、まっすぐな口元","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。口元をいったんまっすぐに保ちながら、目尻にだけ嬉しさが出る瞬間。唇を強く噛まず、緊張や不機嫌に見せない"},
    {"id":"dailyGirlExpressionPleasedDownwardEyes","label":"お気に入りを見て満足げな伏し目","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。視線を斜め下の手元付近へ自然に落とし、好きなものを眺めるような満足げな口元にする。まぶたを閉じず、穏やかな幸福感を表す"},
    {"id":"dailyGirlExpressionFreshAfterStretch","label":"ひと息ついた、すっきり顔","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。深呼吸を終えたように顎と眉の力を抜き、目を自然に開いた清々しい表情。眠そうにせず、朝に限らない爽やかな空気にする"},
    {"id":"dailyGirlExpressionThinkingSmallSmile","label":"考えごとに混ざる小さな笑み","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。視線をレンズのすぐ横へ置き、何か思い出して口角がわずかに上がった思索的な表情。眉間を寄せず、本人の目の形を保つ"},
    {"id":"dailyGirlExpressionGentleAgreement","label":"「それいいね」が伝わる微笑み","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。眉を少しだけ持ち上げ、相手の提案へ賛成したように温かく笑う。口元は軽く開いても自然な範囲で、感情を誇張しない"},
    {"id":"dailyGirlExpressionCameraReadyExhale","label":"撮影前の息を抜いた自然な顔","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。ポーズを決める直前に息をふっと抜き、唇と肩の力が緩んだ一瞬。レンズと目を合わせ、無表情ではない柔らかな集中を残す"},
    {"id":"dailyGirlExpressionSoftDetermination","label":"今日を楽しむ、きりっと優しい目","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。眉をつり上げず、目線だけを少しはっきりさせた前向きな表情。口元にはわずかな微笑みを置き、自信と親しみを両立する"},
    {"id":"dailyGirlExpressionAlmostSpeaking","label":"話しかける直前の柔らかな口元","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。相手へひと言話しかける直前の、唇がわずかに離れた自然な表情。目線をまっすぐ向け、口や舌を過度に強調しない"},
    {"id":"dailyGirlExpressionSweetReminiscence","label":"楽しかったことを思い出す笑顔","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。視線を少し遠くへ置き、楽しい出来事を思い出しているような静かな微笑み。涙や寂しさを加えず、表情だけで余韻を伝える"},
    {"id":"dailyGirlExpressionGratefulEyes","label":"目尻で伝える、やさしい感謝","prompt":"成人女性本人の顔立ち・目の形・肌の質感を保つ。唇は控えめに微笑み、両目の目尻が自然に緩む温かな表情。上目遣いを強制せず、落ち着いた大人の親しみを表す"},
  ],
  hair: [
    {"id":"dailyGirlHairBubbleLowPony","label":"玉ねぎ結びのゆるローポニー","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。低い位置で結んだ長いポニーテールに、細い同系色ゴムを数か所だけ置き、結び目の間を軽く丸く整える。毛先まで長さを見せ、玉を巨大にしない"},
    {"id":"dailyGirlHairRopeTwistPony","label":"ロープ編みの長めポニーテール","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。低めの長いポニーテールを二束に分け、緩やかなロープ状へねじって毛先で留める。頭皮を引っ張らず、束のつながりを自然に描く"},
    {"id":"dailyGirlHairFishtailLong","label":"ほどよくほぐしたフィッシュボーン","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。長い髪を片側へ寄せ、細かなフィッシュボーン編みにまとめる。編み目を少しだけほぐし、毛先と顔まわりは自然な厚みを残す"},
    {"id":"dailyGirlHairDoubleFrontBraids","label":"前髪横に細い三つ編みを2本","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。長い髪の大部分は下ろし、顔の左右に細い三つ編みを一本ずつ作る。編み込みは目にかけず、残した髪の長さを明瞭に見せる"},
    {"id":"dailyGirlHairBraidedCrownLoose","label":"自分の髪の編み込みカチューシャ","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。耳付近の細い毛束を編み、頭の上へカチューシャのように渡して留める。長い後ろ髪は下ろし、付け毛や短髪へ変えない"},
    {"id":"dailyGirlHairTopKnotHalfDown","label":"小さなハーフお団子＋下ろしロング","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。頭頂近くの少量の毛束だけを小さなお団子にし、残りの長い髪を背中へ下ろす。団子を高く膨らませすぎず、全体の髪量を保つ"},
    {"id":"dailyGirlHairClawHalfTwist","label":"小さなバンスクリップの半ねじり","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。上半分の髪を軽くねじり、マットな小さなバンスクリップで留める。下半分の長い髪はそのまま下ろし、クリップと毛束を融合させない"},
    {"id":"dailyGirlHairBraidedLowPony","label":"低い三つ編みポニー","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。うなじ付近でゆるく一つ結びにし、長い毛束全体を太めの三つ編みへまとめる。毛先を短くせず、編み目を均一にしすぎない"},
    {"id":"dailyGirlHairLoopTailPony","label":"輪をひとつ作った長めポニー","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。低い一つ結びの根元だけに小さな輪を作り、長い毛先を輪の下から流す。短いお団子にまとめきらず、長い尾の流れを見せる"},
    {"id":"dailyGirlHairRibbonLacedBraid","label":"細リボンを織り込んだ一本編み","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。低い位置の長い三つ編みに、無地の細いリボンを一本だけ織り込む。リボンは毛束へ自然に沿わせ、大きな飾りや舞台衣装風にしない"},
    {"id":"dailyGirlHairTwinBraidsLoose","label":"低い位置のほぐしツイン三つ編み","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。長い髪を左右二束に分け、耳より下から緩い三つ編みにする。大人らしい控えめなボリュームで、左右の髪の長さをそろえる"},
    {"id":"dailyGirlHairHeartTwistHalf","label":"小さなハートねじりのハーフアップ","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。左右の少量の毛束を後頭部で小さなハート状へねじり留めし、残りの長い髪を下ろす。ハートは髪で自然に作り、大きな装飾を追加しない"},
    {"id":"dailyGirlHairParallelSidePins","label":"片側の平行ピン＋さらさらロング","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。長いストレートを下ろし、片側のこめかみ付近に細い無地のピンを二本平行に留める。両目と顔の輪郭を隠さず、毛先まで艶を自然に残す"},
    {"id":"dailyGirlHairLightWetTexture","label":"束感だけ足したセミウェットロング","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。長い髪の毛先へ軽いオイルの束感を足し、根元は自然な空気感を保つ。濡れた直後の水滴や硬い整髪料感を出さず、顔へ張り付けない"},
    {"id":"dailyGirlHairSlickLongPony","label":"すっきり根元の長めローポニー","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。分け目を自然に整え、顔まわりをすっきりまとめた低いポニーテール。長い毛先はしなやかに落とし、引っ張りすぎた頭皮や極端な濡れ感を作らない"},
    {"id":"dailyGirlHairWideBandLong","label":"太めカチューシャのふんわりロング","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。無地で少し幅のある布カチューシャを使い、頭頂の自然な丸みと長い下ろし髪を残す。頭を大きく見せる厚みやロゴを付けない"},
    {"id":"dailyGirlHairDoubleKnotHalf","label":"二段くるりんぱのロングハーフアップ","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。上半分の髪を少量ずつ二段でくるりんぱし、細いねじりが縦につながるハーフアップ。下ろした毛先は長いままにし、結び目を複雑に増やさない"},
    {"id":"dailyGirlHairScarfPonyWrap","label":"細スカーフを巻いたロングポニー","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。低い位置でまとめた長いポニーテールの根元へ小さな無地スカーフを巻く。スカーフの端は短く、毛先の長さと本来の髪色を主役にする"},
    {"id":"dailyGirlHairSoftCShapedEnds","label":"顔まわりは流して毛先だけ内巻き","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。長い髪を全体には巻かず、顔まわりを頬の外へ軽く流し、毛先だけに緩いC字の内巻きを作る。短いボブに見せず、胸下までの自然な長さを保つ"},
    {"id":"dailyGirlHairSideClipLayerFlow","label":"細長クリップで片耳を見せるロング","prompt":"成人女性本人の顔立ちと髪色を保ち、元画像の長い髪の長さ・毛量を短く切り替えず維持するロングヘア用アレンジ。片側の耳の後ろへ毛束を寄せ、細長いマットなヘアクリップで留める。反対側は長く下ろし、既存の顔まわりの毛を生かして立体感を作る"},
  ],
  outfit: [
    {"id":"dailyGirlOutfitChambrayCamisole","label":"シャンブレーシャツ＋白キャミワンピ","prompt":"成人女性向けの、自然に着られる日常のファッション。淡いシャンブレーの長袖シャツを、不透明な白い膝下キャミソールワンピースへ羽織る。シャツの前は自然に開け、細いサンダルと小さなかごバッグで日常的にまとめる"},
    {"id":"dailyGirlOutfitBurgundyStripe","label":"ボーダーT＋バーガンディカーデ","prompt":"成人女性向けの、自然に着られる日常のファッション。細いネイビーのボーダーTシャツにバーガンディの薄手カーディガンを肩掛けし、ベージュのストレートパンツとローファーを合わせる。大きなロゴは入れない"},
    {"id":"dailyGirlOutfitSageUtilitySkirt","label":"セージのベスト＋白タックミディ","prompt":"成人女性向けの、自然に着られる日常のファッション。セージグリーンの短いユーティリティベスト、白い長袖カットソー、アイボリーのタック入り膝下スカート。スポーティすぎず、布の厚みと実用的なポケットを自然に見せる"},
    {"id":"dailyGirlOutfitNavyDenimJumper","label":"紺デニムのジャンパースカート","prompt":"成人女性向けの、自然に着られる日常のファッション。濃紺デニムの膝下ジャンパースカートに、細い襟のストライプブラウスを重ねる。黒いフラットシューズと小さなショルダーバッグで大人の日常着にする"},
    {"id":"dailyGirlOutfitSoftYellowSlacks","label":"淡い黄色のニット＋グレースラックス","prompt":"成人女性向けの、自然に着られる日常のファッション。バターイエローのクルーネック薄手ニットと、ライトグレーのセンタープレスパンツ。白いスニーカーと小さなシルバーアクセサリーで明るく端正にまとめる"},
    {"id":"dailyGirlOutfitDenimMidiVest","label":"白T＋ニットベスト＋デニムミディ","prompt":"成人女性向けの、自然に着られる日常のファッション。無地の白Tシャツ、生成りの透かしすぎないニットベスト、濃色デニムの膝下台形スカート。歩けるフラットシューズで、素朴だが洗練された重ね着にする"},
    {"id":"dailyGirlOutfitGinghamWidePants","label":"小粒ギンガムブラウス＋白ワイド","prompt":"成人女性向けの、自然に着られる日常のファッション。黒白の細かなギンガムブラウスと、不透明な白いハイウエストワイドパンツ。袖のふくらみは控えめにし、黒い細ベルトとバレエシューズで整える"},
    {"id":"dailyGirlOutfitKhakiLaceLayer","label":"カーキシャツ＋裾レーススカート","prompt":"成人女性向けの、自然に着られる日常のファッション。淡いカーキのワークシャツに、不透明なアイボリーの膝下スカートを合わせる。裾だけに細いレースを使い、茶色のサンダルで甘さを控えめにする"},
    {"id":"dailyGirlOutfitPinkOxfordDenim","label":"ピンクのオックスシャツ＋グレーデニム","prompt":"成人女性向けの、自然に着られる日常のファッション。淡いピンクのオックスフォードシャツを自然なフィットで着て、色落ちを抑えたグレーのストレートデニムを合わせる。白いスニーカーと細い腕時計で軽快にまとめる"},
    {"id":"dailyGirlOutfitBrownVestSax","label":"ブラウンのジレ＋サックスシャツ","prompt":"成人女性向けの、自然に着られる日常のファッション。薄いブラウンのテーラードジレ、サックスブルーの長袖シャツ、同系色のワイドパンツ。肩を張らせず、控えめなゴールド金具の小さなバッグを添える"},
    {"id":"dailyGirlOutfitRibPoloFlare","label":"アイボリーのリブポロ＋緑フレア","prompt":"成人女性向けの、自然に着られる日常のファッション。襟付きのアイボリー長袖リブポロと、深いグリーンの膝下フレアスカート。黒いメリージェーンで、普段の買い物にも合う整った大人可愛い装いにする"},
    {"id":"dailyGirlOutfitNylonSkirtCardigan","label":"薄手カーデ＋ナイロンロングスカート","prompt":"成人女性向けの、自然に着られる日常のファッション。ライトグレーの短めカーディガンと、黒いナイロン素材のロングスカート。白い薄底スニーカーと無地の小さなバッグで、きれいめと実用感を混ぜる"},
    {"id":"dailyGirlOutfitStripeShirtKnitVest","label":"ブルーストライプ＋ネイビーベスト","prompt":"成人女性向けの、自然に着られる日常のファッション。淡いブルーのストライプ長袖シャツ、ネイビーの薄手Vネックベスト、白いストレートパンツ。袖口と襟の重なりをきれいに見せ、制服のような意匠にしない"},
    {"id":"dailyGirlOutfitLavenderCargo","label":"ラベンダーカーデ＋アイボリーカーゴ","prompt":"成人女性向けの、自然に着られる日常のファッション。ラベンダーの丸首カーディガンと、不透明なアイボリーのゆるいカーゴパンツ。黒いフラットサンダルを合わせ、ポケットは大きすぎず大人らしいバランスにする"},
    {"id":"dailyGirlOutfitBlackSquareNeckLinen","label":"黒スクエアネック＋リネンパンツ","prompt":"成人女性向けの、自然に着られる日常のファッション。開きすぎない黒のスクエアネック長袖トップスに、ベージュのリネン混ワイドパンツ。細いブラウンベルトと黒いバレエシューズで、素材の違いを上品に見せる"},
    {"id":"dailyGirlOutfitEcruSalopette","label":"生成りサロペット＋細リブT","prompt":"成人女性向けの、自然に着られる日常のファッション。生成りの膝下まで覆うワイドサロペットと、くすみブルーの細リブ長袖Tシャツ。金具を控えめにし、白いスニーカーで親しみやすい休日コーデにする"},
    {"id":"dailyGirlOutfitPeplumDenim","label":"控えめペプラム＋濃紺デニム","prompt":"成人女性向けの、自然に着られる日常のファッション。白い長袖の控えめペプラムブラウスと、濃紺のストレートデニム。腰のフリルを膨らませすぎず、小さな赤いバッグと黒いフラットシューズでまとめる"},
    {"id":"dailyGirlOutfitShortQuiltSkirt","label":"短丈キルトジャケット＋ニットミディ","prompt":"成人女性向けの、自然に着られる日常のファッション。薄いオリーブ色の短丈キルトジャケット、不透明な白トップス、チャコールの膝下ニットスカート。厚みと縫い目を自然にし、軽いショートブーツを合わせる"},
    {"id":"dailyGirlOutfitLinenShirtDots","label":"リネンシャツ＋小粒ドットミディ","prompt":"成人女性向けの、自然に着られる日常のファッション。生成りの長袖リネンシャツを、黒地に小さな白ドットの膝下スカートへ軽くタックインする。茶色いフラットサンダルで、柔らかな日常スナップの装いにする"},
    {"id":"dailyGirlOutfitCollarlessDenimJacket","label":"ノーカラーデニム＋タックワンピ","prompt":"成人女性向けの、自然に着られる日常のファッション。インディゴのノーカラーデニムジャケットに、淡いグレーの膝下タックワンピース。白いフラットシューズで軽くし、襟なしの端正な首元と自然な裾を見せる"},
  ],
  composition: [
    {"id":"dailyGirlCompositionFullBodyFourFive","label":"4:5・足元まで入る日常コーデ全身","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。縦4:5で頭頂から靴の先まで入れ、人物の上下に少し余白を残す。目線から胸の高さで自然に撮り、顔と服の比率を加工せず、背景の生活感を少量残す"},
    {"id":"dailyGirlCompositionHalfBodyHandsIncluded","label":"両手まで入る、腰上の会話距離","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。縦4:5で頭頂から腰下まで入れ、両手を自然な大きさで収める。近い会話距離の自然な遠近感で、手首や頭を切らず、表情と日常の小物を両方見せる"},
    {"id":"dailyGirlCompositionWallAndShoesBreathing","label":"無地の塀＋足元の余白","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。人物を画面中央寄りへ全身で置き、道沿いの塀は背景の薄い面として使う。靴の下に少し地面を残し、頭から目地が生えないよう位置をずらす"},
    {"id":"dailyGirlCompositionDoorHandleSidePortrait","label":"ドアノブを端に入れる上半身","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。顔を主役にした腰上構図で、背景の閉じた扉のドアノブを画面端へ小さく入れる。扉の垂直線を保ち、ノブや木目より人物の瞳を鮮明にする"},
    {"id":"dailyGirlCompositionCropAtCalfStraight","label":"ふくらはぎまでのまっすぐスナップ","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。頭頂からふくらはぎの中ほどまでを自然な正面寄りで収める。膝の関節で切らず、服の裾と両手を含め、広角で脚や顔を伸ばさない"},
    {"id":"dailyGirlCompositionSeatedFeetAndTable","label":"座り姿・足先と小さな机の端","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。安定した椅子へ座る人物を、目線に近い高さから足先まで収める。机は画面端だけへ置き、顔・両手・膝の重なりを自然にし、座面との接地も見せる"},
    {"id":"dailyGirlCompositionSingleMirrorFullFace","label":"鏡越しでも顔が見える全身","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。縦長の鏡に写る全身を一つだけ描き、スマートフォンは顔から少し横へずらす。実像と鏡像を不必要に二重表示せず、髪・衣服・手指の向きを鏡として正しく保つ"},
    {"id":"dailyGirlCompositionSideHairAndOutfit","label":"片側の長い髪と服を見せる膝上","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。顔を自然な3/4に保ち、片肩へ流れる長い髪と上着の縫い目が読める膝上構図。髪で両目を隠さず、背景は日常の面を一つ残す"},
    {"id":"dailyGirlCompositionHandsBelowSmile","label":"手元を笑顔の少し下に置く胸上","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。頭頂から胸下まで収め、顔のすぐ下に自然な両手や小物を小さく置く。口元を覆わず、手を巨大にせず、表情と手の仕草を一枚で見せる"},
    {"id":"dailyGirlCompositionKitchenCounterDiagonal","label":"キッチン台の端を斜めに入れる","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。腰上の人物を主役にし、キッチン台の前端を画面下に穏やかな斜線として入れる。台で胴体を不自然に切らず、顔と両手へ柔らかな光を回す"},
    {"id":"dailyGirlCompositionRoomCornerBalanced","label":"部屋の角を左右へ振り分ける","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。一般的な部屋の二面の壁が作る角を、人物の頭の真後ろから少し外して配置する。人物は全身または膝下まで、家具は端に一つだけ入れて生活の奥行きを作る"},
    {"id":"dailyGirlCompositionWindowCurtainEdge","label":"カーテンの端と窓光の肩上","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。顔と肩を中心に、薄いカーテンの端を画面の片側へ少量だけ入れる。布は顔へかぶせず、逆光でも両目と肌の自然な明るさを残す"},
    {"id":"dailyGirlCompositionLowShelfWaistFrame","label":"低い棚の高さで整える腰上","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。低い棚の水平線を腰より下へ置き、人物の顔と手を明瞭に写す腰上構図。棚の線を首や目の高さへ通さず、家の静かな日常感を残す"},
    {"id":"dailyGirlCompositionOutfitCenteredSoftSides","label":"コーデ中央・左右に少し生活感","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。人物の服全体を中央に全身で収め、背景の左右端にだけ玄関の靴箱や壁の角を控えめに残す。背景を完全なスタジオへ変えず、顔と服へ視線を集める"},
    {"id":"dailyGirlCompositionBagAtHipPortrait","label":"腰のバッグも見える膝上","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。頭頂から膝の少し下までを収め、肩から腰へ下がるバッグのストラップと本体を自然に見せる。手とバッグの境界を明確にし、顔を主役のまま保つ"},
    {"id":"dailyGirlCompositionPortraitVerticalWallTexture","label":"壁の質感を片側に残す縦ポートレート","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。頭頂から胸下までの縦ポートレートで、人物は中央寄り、片側に塀や室内壁の細かな質感を少量見せる。壁へ近づけすぎず、髪の輪郭を柔らかな影で分ける"},
    {"id":"dailyGirlCompositionTwoStepDistance","label":"二歩ぶん離れた自然な全身","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。撮影者が人物から二歩ほど離れた親しみやすい距離の全身写真。頭頂と足先を切らず、強い望遠圧縮も広角誇張も使わず、普通のスマホ写真らしい空気を残す"},
    {"id":"dailyGirlCompositionEyesAtUpperThird","label":"瞳を上三分の一に置くバストアップ","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。両目を画面上から約三分の一の高さへ置き、頭頂と肩先を自然に収めた胸上構図。下側には服の襟と手の一部が読める余白を残し、過度な接写をしない"},
    {"id":"dailyGirlCompositionSkirtAndSmileMidshot","label":"裾の形と笑顔を一緒に見せる","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。頭頂からスカートの裾より少し下まで収める正面寄りのファッション写真。裾の広がりを誇張せず、顔・両手・服の形が一目で分かる距離にする"},
    {"id":"dailyGirlCompositionOffCenterHomeSnapshot","label":"生活空間の真ん中を少し外す","prompt":"成人女性の顔立ち・体格を保ち、独立した一枚の写真として撮る。人物を画面の中央からほんの少しだけ外し、生活空間の床と壁を自然に残す全身または膝下写真。大きな余白や広告風の文字を作らず、日常の一枚にする"},
  ],
  pose: [
    {"id":"dailyGirlPoseKeysAtWaist","label":"鍵を腰の高さでそっと持つ","prompt":"成人女性の自然な日常スナップ。片手で無地のキーホルダーを腰の高さに持ち、もう片方の腕は自然に下ろす。鍵をレンズへ突き出さず、両足の接地と手指の重なりを自然に保つ"},
    {"id":"dailyGirlPoseToteBothHands","label":"トートの持ち手を前でそろえる","prompt":"成人女性の自然な日常スナップ。無地のトートバッグの左右の持ち手を身体の前で軽くそろえる。肘を張らず肩の力を抜き、バッグで服全体や顔を隠さない"},
    {"id":"dailyGirlPosePhoneAtSide","label":"スマホを横に下げてふと目線","prompt":"成人女性の自然な日常スナップ。スマートフォンを片手で腰の横へ自然に下げ、画面から顔を上げた瞬間の立ち姿。スマホ画面は見せず、空いた手を無理に曲げない"},
    {"id":"dailyGirlPoseMugAtWaist","label":"マグを腰の前で包む","prompt":"成人女性の自然な日常スナップ。無地のマグを腰より少し上で両手に包み、腕と肩の力を抜いて立つ。カップの取っ手と指を区別し、顔や服の襟を隠さない"},
    {"id":"dailyGirlPoseShirtCuffCheck","label":"袖のボタンを確かめる手元","prompt":"成人女性の自然な日常スナップ。片手で反対の長袖のボタン付近へ軽く触れ、袖口を確認しながら顔を自然にレンズへ戻す。袖を引っ張らず、左右の手首と指を正しくつなぐ"},
    {"id":"dailyGirlPoseSneakerHeelDown","label":"スニーカーのかかとを整えて立つ","prompt":"成人女性の自然な日常スナップ。片足を半歩だけ後ろへ置き、かかとを靴の中へ落ち着かせた直後の自然な立ち姿。手はバッグか身体の横に置き、足首を無理に曲げない"},
    {"id":"dailyGirlPoseBookAtHip","label":"閉じた本を腰の横へ抱える","prompt":"成人女性の自然な日常スナップ。無地の表紙の閉じた本を片腕で腰の横に軽く抱え、もう片手は自然に下ろす。本で胴体を大きく覆わず、背筋と足の重心を安定させる"},
    {"id":"dailyGirlPoseFrontHemFlat","label":"トップスの前裾を軽く整える","prompt":"成人女性の自然な日常スナップ。両手の指先でトップスの前裾を軽く平らに整える瞬間。服を持ち上げず、ウエストの形と自然な手指の動きを見せる"},
    {"id":"dailyGirlPoseCardiganButtonTouch","label":"カーデのボタンに指を添える","prompt":"成人女性の自然な日常スナップ。片手の指先をカーディガンの中央のボタンへ軽く添え、もう片腕は力を抜く。胸元を開けず、ボタンと手指を融合させない"},
    {"id":"dailyGirlPoseSunglassesInHand","label":"外したサングラスを低く持つ","prompt":"成人女性の自然な日常スナップ。外した無地のサングラスを片手で腰の横に持ち、顔を見せて自然に立つ。眼鏡を口へ当てず、レンズと指先の境界を明確にする"},
    {"id":"dailyGirlPoseSmallPouchZip","label":"ポーチのファスナーに手を添える","prompt":"成人女性の自然な日常スナップ。小さな無地ポーチを片手で身体の前に支え、反対の手をファスナーへ軽く添える。中身や文字を見せず、バッグの構造と指の本数を自然にする"},
    {"id":"dailyGirlPosePaperBagSwing","label":"小さな紙袋を横に下げる","prompt":"成人女性の自然な日常スナップ。無地の小さな紙袋を片手で身体の横へ下げ、反対の足へ自然に重心を置く。袋を大きく振らず、持ち手と指の接触を正しくする"},
    {"id":"dailyGirlPoseHatBrimLightTouch","label":"帽子のつばをそっと直す","prompt":"成人女性の自然な日常スナップ。着用している帽子がある場合だけ片手でつばを軽く整え、顔と両目を隠さず微笑む。帽子未指定なら小物を追加せず、手を自然に身体の横へ戻す"},
    {"id":"dailyGirlPoseCheckWatchRelaxed","label":"腕時計をちらりと確かめる","prompt":"成人女性の自然な日常スナップ。片方の前腕を腰より少し上に上げ、腕時計をちらりと見る。反対の手は軽く手首の下へ添え、肘と肩を張らず、時計文字盤は判読不能にする"},
    {"id":"dailyGirlPoseJacketFoldArm","label":"畳んだ羽織を腕に掛ける","prompt":"成人女性の自然な日常スナップ。自然に脱いで整えた羽織を片方の前腕へ掛け、反対の手で小さなバッグを持つ。服装はきちんと着たまま、羽織の重みと肘の位置を自然に見せる"},
    {"id":"dailyGirlPosePalmOnShelf","label":"低い棚へ片手を軽く置く","prompt":"成人女性の自然な日常スナップ。腰の高さ程度の安定した棚へ片方の手のひらを軽く置き、身体は棚へ押し付けずに立つ。肩をすくめず、もう片腕は自然に下ろす"},
    {"id":"dailyGirlPoseFoldUmbrellaAtSide","label":"閉じた傘を足元へ向けて持つ","prompt":"成人女性の自然な日常スナップ。乾いた閉じた傘を片手で身体の横に持ち、傘先を自分の足元寄りの床へ向ける。振り回さず、両足と傘が交差しない落ち着いた立ち姿にする"},
    {"id":"dailyGirlPoseBagSetDownPause","label":"バッグを置いて顔を上げる","prompt":"成人女性の自然な日常スナップ。安定した椅子の座面へ小さなバッグを置き終え、片手だけを持ち手へ残して顔を上げる。前屈しすぎず、バッグと椅子と手の接触を自然にする"},
    {"id":"dailyGirlPoseSittingHandsOnBag","label":"膝上のバッグに両手を重ねる","prompt":"成人女性の自然な日常スナップ。安定した椅子に深く座り、膝を自然にそろえ、小さなバッグを膝上へ置いて両手を軽く重ねる。指を絡めず、足裏かつま先の接地を無理なく描く"},
    {"id":"dailyGirlPoseDoorBeforeLeave","label":"閉じたドア前でお出かけ前の一枚","prompt":"成人女性の自然な日常スナップ。閉じたドアから半歩離れ、片手で小さなバッグを持ち、もう片手をドア側の腰の横へ自然に下ろす。扉を開けず、正面寄りで服と表情を見せる"},
  ],
  location: [
    {"id":"dailyGirlLocationHomeToiletDoor","label":"自宅・トイレのドア前（廊下側）","prompt":"場所を特定できない架空の日常背景。一般的な日本の住居の廊下から、閉じたトイレの無地の木製ドア前を写す。背景はドア、控えめな取っ手、白い壁と床だけ。扉は開けず、トイレ内部や便器、使用場面は写さない。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationRoadsideResidentialWall","label":"いつもの道の塀の前","prompt":"場所を特定できない架空の日常背景。普通の住宅街の歩道沿いにある、低めのベージュの住宅の塀の前。目地と小さな植栽の影を控えめに見せ、人物は塀へ登らず歩道内に立つ。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationHomeWashroomOuterDoor","label":"自宅・洗面所のドア横の白い壁","prompt":"場所を特定できない架空の日常背景。一般的な住居の洗面所へ続く閉じた扉の横。白い壁と木枠の自然な質感、廊下へ回る柔らかな室内光を見せ、洗面所の中や生活用品は写し込まない。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationClosetSlidingDoor","label":"自宅・クローゼット扉の前","prompt":"場所を特定できない架空の日常背景。淡い木目の閉じたクローゼットの引き戸の前。床へ自然な影を落とし、家具を増やさず、普段の支度の途中のような飾らない部屋の景色にする。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationPlainBedroomDoor","label":"自宅・寝室の無地ドアの前","prompt":"場所を特定できない架空の日常背景。日本の一般的な住居にある無地の寝室ドアの廊下側。扉は閉じ、ドア枠と床の水平垂直を自然に保ち、私物やベッドは見せない。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationKitchenSideWall","label":"自宅・キッチン横の小さな無地壁","prompt":"場所を特定できない架空の日常背景。一般的な家のキッチン脇の無地の壁。画面の端に清潔な作業台の角を少しだけ残し、調味料の文字や洗い物を主役にしない、日常の拡散光にする。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationCurtainRailCorner","label":"自宅・レースカーテン脇の壁の角","prompt":"場所を特定できない架空の日常背景。家の薄いレースカーテンと壁が接する小さな角。窓を大きな撮影スタジオへ変えず、普通の窓幅と柔らかな昼の光を生かす。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationWoodSkirtingWall","label":"自宅・巾木のある部屋の白壁","prompt":"場所を特定できない架空の日常背景。白い壁と細い木製の巾木、日常的なフローリングだけの部屋の一角。傷や木目は控えめに残し、人物の影と服の色が自然に読める背景にする。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationShoeCabinetSide","label":"自宅・靴箱横の玄関内壁","prompt":"場所を特定できない架空の日常背景。一般的な住居の靴箱の側面と、その横に続く無地の内壁。靴や鍵は並べず、玄関の段差を小さく端へ入れ、人物は平らな室内側に立つ。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationDiningChairBack","label":"自宅・ダイニングの椅子の後ろ","prompt":"場所を特定できない架空の日常背景。普通の家の木製ダイニングチェアの背と、淡い壁のある生活空間。テーブルは画面端だけに置き、豪華な内装や大量の小物へ変えない。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationHomeIntercomWall","label":"自宅・インターホン脇の壁","prompt":"場所を特定できない架空の日常背景。一般的な住居の室内インターホンが小さく付いた壁の前。機器の画面は消し、ブランド名や文字は描かず、普段の廊下の柔らかな明るさにする。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationLinenCabinetDoor","label":"自宅・リネン収納の扉の前","prompt":"場所を特定できない架空の日常背景。家の廊下にある淡いグレーのリネン収納の閉じた扉の前。小さな取っ手と控えめな木目だけの背景にし、衣類やタオルを見せない。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationResidentialHedgeWall","label":"生け垣と低い塀のつなぎ目","prompt":"場所を特定できない架空の日常背景。住宅街の歩道から見える、手入れされた小さな生け垣と低い塀のつなぎ目。葉の影を軽く残し、人物は敷地へ入らず歩道内の安全な位置に立つ。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationQuietRollerShutter","label":"シャッター脇の明るい歩道","prompt":"場所を特定できない架空の日常背景。普通の商店街の閉じた無地の薄いグレーのシャッター脇。人物は店舗の入口を塞がず歩道の広い部分に立ち、看板や落書きを追加しない。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationNeighborhoodTileWall","label":"近所の小さなタイル壁","prompt":"場所を特定できない架空の日常背景。住宅街の建物脇にある、小さな生成り色タイルが並ぶ外壁。観光スポットにせず、タイルの繰り返しと日常の光を控えめに生かす。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationNarrowLaneCorner","label":"住宅街の曲がり角の壁","prompt":"場所を特定できない架空の日常背景。交通のない住宅街の路地の曲がり角を歩道側から写す。角の外壁と奥へ続く淡い舗装面を少し見せ、人物は車道へ踏み出さない。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationOrdinaryFencePath","label":"金網フェンス横のいつもの歩道","prompt":"場所を特定できない架空の日常背景。普通の住宅街の金網フェンス沿いの広い歩道。フェンスの反復を薄くぼかし、その奥は抽象的な緑だけにして、人物をフェンスへ登らせない。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationUtilityPoleShadowWall","label":"電柱の影が落ちる無地の壁","prompt":"場所を特定できない架空の日常背景。住宅街の無地の外壁へ細い電柱の影が落ちる、ごく普通の午後の歩道。電線や柱で人物の顔を横切らせず、派手な装飾のない生活の景色にする。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationPedestrianStoneEdge","label":"歩道の植え込みの縁の横","prompt":"場所を特定できない架空の日常背景。近所の歩道にある低い植え込みの石の縁の横。人物は石へ乗らず、平らな舗装面へ立つ。低い緑と足元の自然な影を少し入れた日常の景色にする。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
    {"id":"dailyGirlLocationBackstreetWhiteGarage","label":"白い車庫扉の横の歩道","prompt":"場所を特定できない架空の日常背景。住宅街の閉じた白い車庫扉と、その脇の無地壁が見える歩道。車やナンバープレートを入れず、出入口を塞がない位置で普通の街角スナップにする。表札・住所・住戸番号・個人名・読める看板やロゴ、他人の顔は入れない。"},
  ],
};
hanakoExtraExpressions.push({ label: "インフルエンサー女子の表情（新着20）", items: hanakoInfluencerDailyCatalog.expression });
hanakoExtraOutfits.push({ label: "インフルエンサー女子の日常コーデ（新着20）", items: hanakoInfluencerDailyCatalog.outfit });
hanakoExtraPoses.push({ label: "インフルエンサー女子の日常ポーズ（新着20）", items: hanakoInfluencerDailyCatalog.pose });
hanakoExtraLocations.push({ label: "インフルエンサー女子の日常風景（新着20）", items: hanakoInfluencerDailyCatalog.location });

const hanakoIdeaCatalog = [
  { id: "vegetable", title: "八百屋の小さな発見", description: "旬の色や形から始まる朝の観察メモ", brief: "旬の野菜や果物から見つけた小さな発見を、店名や住所を出さずに等身大の短文で共有する", pattern: "observation", scene: "vegetableMorning", outfit: "grocer", pose: "vegetable", composition: "detail", lighting: "produce", carousel: "review" },
  { id: "piano", title: "夜のピアノ", description: "演奏前後の気分とバーの静かな余韻", brief: "夜のピアノを弾く前後の気分や音の余韻を、店を特定できる情報なしで短く切り取る", pattern: "scenestory", scene: "pianoNight", outfit: "piano", pose: "piano", composition: "waist", lighting: "bar", carousel: "story" },
  { id: "tsukemen", title: "今日のつけ麺", description: "ひと口目の感想や好みを会話の入口に", brief: "実際に公開してよい範囲のつけ麺の感想を、食感や気分を中心に短く伝える。未確認の店名や来店体験は作らない", pattern: "observation", scene: "tsukemenMoment", outfit: "tsukemen", pose: "eating", composition: "detail", lighting: "cafe", carousel: "review" },
  { id: "fashion", title: "服選びの迷い", description: "甘めきれいめの着回しと小物の気分", brief: "今日の服選びで迷った点や、色・丈・小物の小さな発見を読者が返信しやすい言葉で共有する", pattern: "observation", scene: "cityDusk", outfit: "city", pose: "bag", composition: "full", lighting: "golden", carousel: "styling" },
  { id: "citywalk", title: "街歩きメモ", description: "夕方の光、風、音を一場面にする", brief: "街歩きで気づいた光、風、音、景色のどれか一つを、場所を特定しすぎない短い日常メモにする", pattern: "scenestory", scene: "cityDusk", outfit: "city", pose: "walk", composition: "wide", lighting: "golden", carousel: "story" },
  { id: "travel", title: "海外旅行・秘境", description: "世界都市くじの絶景を旅の憧れとして紹介", brief: "世界都市くじで選んだ絶景や秘境を、実際に訪れたと断定せず、行ってみたい気分や装いのイメージとして表現する", pattern: "editorpick", scene: "travelScenic", outfit: "travel", pose: "lookback", composition: "wide", lighting: "golden", carousel: "story" },
  { id: "reset", title: "気分を整える時間", description: "飲み物や静かな時間をやさしい短文に", brief: "飲み物、音楽、窓辺など、気分を整える小さな時間を説明しすぎず余韻のある短文にする", pattern: "scenestory", scene: "quietReset", outfit: "sweetclean", pose: "seated", composition: "waist", lighting: "morning", carousel: "story" },
  { id: "bar", title: "バーの空気", description: "間接照明と一日の終わりを大人っぽく", brief: "バーの間接照明や一日の終わりの空気を、店名、住所、勤務日を出さずに上品な一場面として表現する", pattern: "scenestory", scene: "pianoNight", outfit: "piano", pose: "seated", composition: "editorial", lighting: "bar", carousel: "story" },
  { id: "afterdate", title: "帰りたくない夜", description: "デート帰りの名残惜しさを問いかけに", brief: "デート帰りの夜、別れ際にもう少し一緒にいたい気持ちがこぼれる場面。『今夜は帰りたくないって言ったら困りますか？』のような、相手が返事をしたくなる短い問いかけを毎回違う自然な言葉で作る。露骨な性的表現や実体験の断定は避け、名残惜しさ、照れ、期待を上品に残す", pattern: "scenestory", scene: "nightAfterDate", outfit: "influencerEvening", pose: "oneStepCloser", composition: "waist", lighting: "neon", carousel: "story" },
  { id: "lasttrain", title: "終電を見送る", description: "時計を見たあと、もう少し一緒にいたい夜", brief: "終電前の駅で時計を見たあと、もう一本見送るか相手へそっと尋ねる場面。焦らせず、相手が『待つよ』と答えたくなる名残惜しさを短い問いかけにする", pattern: "scenestory", scene: "lastTrain", outfit: "lastTrainCoat", pose: "watchLastTrain", composition: "platformStory", lighting: "neon", location: "stationPlatformNight", expression: "lastTrainHope", carousel: "story" },
  { id: "umbrella", title: "雨の相合い傘", description: "傘の中の近い距離と照れた目線", brief: "雨の帰り道、一本の傘へ入って肩が近づく場面。雨が止まなくてもいいと思う気持ちを、軽く返事できる問いかけか短い本音にする", pattern: "scenestory", scene: "sharedUmbrella", outfit: "umbrellaTrench", pose: "shareUmbrellaLean", composition: "umbrellaClose", lighting: "neon", location: "stationCanopyRain", expression: "rainCloseSmile", carousel: "story" },
  { id: "sleeve", title: "寒い夜の袖つかみ", description: "寒さを理由に少しだけ近づく", brief: "寒い夜の帰り道で相手の袖口をそっとつまみ、もう少し近くにいてもいいか尋ねる場面。甘えと信頼を中心に、露骨にならない短文にする", pattern: "scenestory", scene: "coldSleeve", outfit: "warmSleeveKnit", pose: "gentleSleeveHold", composition: "sleeveDetail", lighting: "warm", location: "winterStreetLights", expression: "coldPleading", carousel: "story" },
  { id: "gate", title: "改札で振り返る", description: "別れ際、数歩進んでからもう一度見る", brief: "駅の改札へ向かって数歩進んだあと、言い忘れたように振り返る場面。また会いたい気持ちと少しの寂しさを、説明しすぎない余韻のある一文にする", pattern: "scenestory", scene: "ticketGateLookback", outfit: "gateDateJacket", pose: "gateTurnBack", composition: "gateLookback", lighting: "neon", location: "ticketGateNight", expression: "gateFarewell", carousel: "story" },
  { id: "handhold", title: "手をつなぐ直前", description: "触れそうな指先と返事を待つ表情", brief: "夜の散歩中、手をつなぐ直前に指先が近づき、言葉にせず返事を待つ場面。見る人が続きを想像できる短い問いかけにし、接触を強制する表現は避ける", pattern: "scenestory", scene: "beforeHoldingHands", outfit: "handholdCardigan", pose: "handAlmostTouch", composition: "handReach", lighting: "blue", location: "riversideNightWalk", expression: "handholdNervous", carousel: "story" },
];

function renderHanakoIdeas(refresh = false) {
  const profile = getSocialCreativeProfile();
  const section = document.querySelector("#snsHanakoIdeas");
  const target = document.querySelector("#snsHanakoIdeaCards");
  if (section) section.hidden = !profile.hanakoMode;
  if (!target) return;
  const offset = refresh ? ((state.hanakoIdeaOffset || 0) + 1) % hanakoIdeaCatalog.length : (state.hanakoIdeaOffset || 0);
  if (refresh) state.hanakoIdeaOffset = offset;
  const ideas = [...hanakoIdeaCatalog.slice(offset), ...hanakoIdeaCatalog.slice(0, offset)];
  target.innerHTML = ideas.map((idea) => `<button type="button" class="sns-hanako-idea ${profile.hanakoIdea === idea.id ? "selected" : ""}" data-hanako-idea="${idea.id}"><strong>${idea.title}</strong><small>${idea.description}</small></button>`).join("");
  target.querySelectorAll("[data-hanako-idea]").forEach((button) => button.addEventListener("click", () => applyHanakoIdea(button.dataset.hanakoIdea)));
  const selected = hanakoIdeaCatalog.find((idea) => idea.id === profile.hanakoIdea);
  const summary = document.querySelector("#snsSelectedHanakoIdea");
  if (summary && selected) summary.textContent = `選択中：${selected.title}｜${selected.description}`;
  if (refresh) saveState();
}

function applyHanakoIdea(id) {
  const idea = hanakoIdeaCatalog.find((item) => item.id === id);
  if (!idea) return;
  const setSelect = (selector, value) => { const input = document.querySelector(selector); if (input && [...input.options].some((option) => option.value === value)) input.value = value; };
  const brief = document.querySelector("#postBrief");
  if (brief) brief.value = idea.brief;
  setSelect("#viralPatternSelect", idea.pattern);
  setSelect("#snsScenePreset", idea.scene);
  setSelect("#snsOutfitPreset", idea.outfit || "auto");
  setSelect("#snsPosePreset", idea.pose);
  setSelect("#snsCompositionPreset", idea.composition);
  setSelect("#snsLightingPreset", idea.lighting);
  setSelect("#snsLocationPreset", "world");
  if (idea.location) setSelect("#snsLocationPreset", idea.location);
  if (idea.expression) setSelect("#snsHanakoExpression", idea.expression);
  setSelect("#snsCarouselPreset", idea.carousel);
  state.socialCreativeProfile = { ...getSocialCreativeProfile(), hanakoIdea: idea.id };
  saveSocialCreativeProfile();
  saveGeneratorPreferences();
  renderHanakoIdeas();
  renderHanakoGasSettings();
  showToast(`「${idea.title}」を投稿設定へ反映しました`);
}

const hanakoGasFieldMap = {
  hanakoGasScene: "snsScenePreset",
  hanakoGasOutfit: "snsOutfitPreset",
  hanakoGasHair: "snsHairPreset",
  hanakoGasPose: "snsPosePreset",
  hanakoGasComposition: "snsCompositionPreset",
  hanakoGasLighting: "snsLightingPreset",
  hanakoGasLocation: "snsLocationPreset",
  hanakoGasImageCount: "snsThreadsImageCount",
  hanakoGasCarousel: "snsCarouselPreset",
  hanakoGasExtra: "snsCreativeExtra",
};

function renderHanakoGasSettings() {
  const section = document.querySelector("#snsHanakoGasSettings");
  const profile = getSocialCreativeProfile();
  const enabled = profile.hanakoMode;
  if (section) section.hidden = !enabled;
  const sensual = document.querySelector("#snsHanakoSensualLevel");
  if (sensual) sensual.value = profile.hanakoSensualLevel || "off";
  renderHanakoPhotobookSettings();
  renderHanakoTimeRecommendation();
  Object.entries(hanakoGasFieldMap).forEach(([mirrorId, sourceId]) => {
    const mirror = document.querySelector(`#${mirrorId}`);
    const source = document.querySelector(`#${sourceId}`);
    if (!mirror || !source) return;
    if (mirror.tagName === "SELECT" && mirror.innerHTML !== source.innerHTML) {
      const selectedValue = source.value || mirror.value;
      mirror.innerHTML = source.innerHTML;
      if ([...mirror.options].some((option) => option.value === selectedValue)) mirror.value = selectedValue;
    }
    mirror.value = source.value;
  });
  renderHanakoInstagramSettings();
  renderHanakoThreadsSettings();
  document.dispatchEvent(new Event('hanako-sns-ui-change'));
}

function renderHanakoPhotobookSettings() {
  const profile = getSocialCreativeProfile();
  const enabled = Boolean(profile.hanakoPhotobookMode);
  const toggle = document.querySelector("#snsHanakoPhotobookMode");
  const settings = document.querySelector("#snsHanakoPhotobookSettings");
  const theme = document.querySelector("#snsHanakoPhotobookTheme");
  const count = document.querySelector("#snsHanakoPhotobookCount");
  const brief = document.querySelector("#snsHanakoPhotobookBrief");
  if (toggle) toggle.checked = enabled;
  if (settings) settings.hidden = !enabled;
  if (theme) theme.value = profile.hanakoPhotobookTheme || "softMorning";
  if (count) count.value = String(profile.hanakoPhotobookCount || 12);
  if (brief) brief.value = profile.hanakoPhotobookBrief || "";
}

const hanakoInstagramLocations = ["homeLiving", "homeSofa", "homeBedroom", "homeBed", "homeKitchen", "homeWindow", "homeDesk", "homeVanity", "room", "studioDaylight", "studioPastel", "studioNoir", "park"];
const hanakoInstagramOutfits = ["sweetIvoryKnitMini", "softBlueShirtDress", "pinkTweedDress", "blackRibbonKnit", "whiteLaceDenim", "offShoulderWidePants", "satinBowBlouse", "cardiganFloralDress", "navyPoloMini", "creamWrapSkirt", "miniLolita", "miniBandGal"];
const hanakoInstagramPoses = ["fingerHeartNearFace", "ribbonAdjust", "jacketOnShoulder", "chairSideTurn", "curtainPeek", "mirrorHalfTurn", "stepTowardCamera", "handsBackLean", "seatedSideLegs", "hairTouch", "lookback", "nyanNyan", "wanWan"];
const hanakoInstagramLooks = [
  { id: "sweet", label: "照れた甘さ", direction: "はにかみ、上目遣い、柔らかな仕草で親しみやすい可愛さを見せる", locations: ["homeLiving", "homeSofa", "homeWindow", "studioPastel", "park"], outfits: ["sweetIvoryKnitMini", "pinkTweedDress", "blackRibbonKnit", "cardiganFloralDress", "miniLolita"], poses: ["fingerHeartNearFace", "handsBackLean", "hairTouch", "nyanNyan", "wanWan"], expressions: ["bashful", "upward", "shySideSmile", "curiousTilt"], compositions: ["face", "waist", "eye"] },
  { id: "flirty", label: "いたずらっぽい視線", direction: "振り返りと視線の変化で、露出に頼らないドキッとする距離感を作る", locations: ["homeSofa", "homeBedroom", "homeVanity", "studioDaylight", "studioNoir"], outfits: ["offShoulderWidePants", "satinBowBlouse", "creamWrapSkirt", "blackRibbonKnit", "miniBandGal"], poses: ["chairSideTurn", "mirrorHalfTurn", "ribbonAdjust", "lookback"], expressions: ["secretSmile", "invitingGaze", "overShoulderSmile", "halfLiddedSmile"], compositions: ["editorial", "waist", "eye"] },
  { id: "date", label: "デート服のときめき", direction: "清潔感のある装いと弾む表情で、一緒に過ごしたくなる明るさを見せる", locations: ["homeLiving", "homeWindow", "studioDaylight", "studioPastel", "park"], outfits: ["softBlueShirtDress", "whiteLaceDenim", "navyPoloMini", "cardiganFloralDress"], poses: ["stepTowardCamera", "jacketOnShoulder", "lookback"], expressions: ["sunlitSquint", "expectantGaze", "softEyeContact", "shySideSmile"], compositions: ["full", "waist", "face"] },
  { id: "elegant", label: "大人の余裕", direction: "落ち着いた眼差し、布の質感、上品な陰影で洗練された色気を見せる", locations: ["homeSofa", "homeBedroom", "studioNoir", "studioDaylight"], outfits: ["satinBowBlouse", "offShoulderWidePants", "creamWrapSkirt", "pinkTweedDress"], poses: ["chairSideTurn", "ribbonAdjust", "jacketOnShoulder", "seatedSideLegs"], expressions: ["softEyeContact", "invitingGaze", "halfLiddedSmile", "subtlesmile"], compositions: ["editorial", "waist", "eye"] },
  { id: "idolOff", label: "アイドルのオフの日", direction: "近所の道を歩く自然体の私服。最初の一枚は表情か小物で目を引き、撮りすぎない休日スナップにする", locations: hanakoExtraLocations.find((group) => group.label === "近所の道・日常スナップ（新着10）").items.map((item) => item.id), outfits: hanakoExtraOutfits.find((group) => group.label === "アイドルのオフの日・私服（新着10）").items.map((item) => item.id), poses: ["lookback", "stepTowardCamera", "hairTouch", "jacketOnShoulder"], expressions: ["softEyeContact", "sunlitSquint", "sparkleRecognition", "tinyRelief"], compositions: ["videoOpenTurn", "videoOpenStep", "videoOpenForeground", "videoOpenDetail", "videoOpenReflection", "videoOpenDoor"] },
];
const hanakoInstagramBuzzStories = [
  { id: "lazyMorning", label: "休日の寝起き", direction: "恋人だけが知っているような、起きてから笑顔になるまでの柔らかな朝", shots: ["ベッドの端で目を覚まし、カメラに気づいて眠そうに小さく微笑む表情アップ", "窓光の中で髪を整えながらラグへ移り、朝の服装が分かる膝上カット", "温かい飲み物を両手で持ち、隣へ座ってほしそうに目を合わせる中距離", "クッションへ頬を寄せ、もう少し一緒にいたそうに視線を戻す静かな余韻"] },
  { id: "movieNight", label: "ふたりの映画時間", direction: "映画より隣の表情が気になる、ソファで過ごす親密な夜", shots: ["ソファで映画を見始め、面白い場面に目を輝かせる横顔寄り", "ブランケットを膝へ整え、飲み物を持ってこちらへ感想を求める膝上", "クッションを抱えながら笑いをこらえきれず、カメラと目が合う中距離", "映画が終わっても立ち上がらず、名残惜しそうに小さく振り返る余韻"] },
  { id: "rainyHome", label: "雨の日のおうちデート", direction: "雨音を聞きながら、何もしない時間まで可愛く見える午後", shots: ["窓の雨粒を見ていた横顔から、ふとカメラへ気づく表情アップ", "ラグに座り、窓光と室内コーデを一緒に見せる自然な全身寄り", "マグカップを片手に、空いた隣をもう片手で軽く示す親密な中距離", "窓へ戻しかけて肩越しに微笑み、雨の日が続いてほしいような余韻"] },
  { id: "dateReady", label: "デート前の支度", direction: "出かける直前、似合うか聞きたくなる期待と照れを4枚で見せる", shots: ["鏡の前で髪を整え、鏡越しではなく本人がカメラへ期待の目を向けるアップ", "ベッド脇またはラグでバッグを持ち、選んだコーデ全体を見せる全身", "襟や袖を最後に整え、似合うか返事を待つように首を傾ける中距離", "ドアへ向かう前に肩越しへ振り返り、一緒に行こうと微笑む余韻"] },
  { id: "snackBreak", label: "おやつを半分こ", direction: "好きなものを分け合う、親近感のある小さな休日", shots: ["おやつを見つけて嬉しさが顔へ出た自然な表情アップ", "ラグの低いテーブル脇で座り、服装と明るい室内が分かる膝上", "小皿や個包装のおやつをこちらへ差し出し、半分こを誘う中距離", "一口味わって満足そうに目を細め、カメラへ笑顔を戻す余韻"] },
  { id: "musicShare", label: "好きな曲を一緒に", direction: "片方のイヤホンから始まる、ふたりだけの音楽時間", shots: ["好きな曲のイントロで表情がぱっと明るくなる顔寄り", "ベッドの端またはラグへ自然に座り、リズムに合わせて足先を軽く動かす膝上", "片方のイヤホンをこちらへ差し出し、反応を待ちながら目を合わせる中距離", "曲の余韻で視線を外し、最後にもう一度小さく微笑む横顔"] },
  { id: "photoChoice", label: "写真を一緒に選ぶ", direction: "撮った写真を見返しながら、距離が自然に近づく可愛い時間", shots: ["スマートフォン画面ではなくカメラへ、どれが好きか尋ねる好奇心のあるアップ", "ソファへ座って端末を膝上に置き、室内コーデが見える膝上", "画面をこちらへ見せるのではなく、隣で一緒に見るよう身体を少し寄せる中距離", "お気に入りが決まり、満足そうに端末を伏せて目を合わせる余韻"] },
  { id: "pillowTalk", label: "眠る前の内緒話", direction: "夜の静かな室内で、もう少し話したい気持ちを上品に残す", shots: ["ベッドのヘッドボードへ座って寄り、内緒話を始める前の柔らかな表情アップ", "ブランケットを膝へかけ、読書灯と服装が分かる落ち着いた膝上", "クッションを抱えて相手の返事を待ち、少し照れて目を合わせる中距離", "照明を落とす前に横顔から視線を戻し、おやすみを惜しむ静かな余韻"] },
  { id: "roomDance", label: "好きな曲で小さく踊る", direction: "部屋の中で気分が上がり、自然な笑顔がこぼれる明るい4枚", shots: ["音楽が始まって思わず笑顔になる瞬間の表情アップ", "ラグの上で安全に小さなステップを踏み、服の動きが見える全身", "髪を整えながら照れ笑いし、こちらも誘うように片手を軽く差し出す中距離", "曲が終わり、息を整えながら満足そうに振り返る余韻"] },
  { id: "weekendPlan", label: "次の休日を相談", direction: "ベッドやラグで予定を話し、返事を待つ彼女らしい距離感", shots: ["行きたい場所を思いつき、期待が瞳へ表れる表情アップ", "ラグに地図や文字の読めない雑誌を閉じて置き、自然に座る膝上", "次はどこへ行くか尋ねるように首を傾け、こちらの反応を待つ中距離", "話がまとまり、楽しみを隠せずクッション越しに微笑む余韻"] },
];
const hanakoInstagramOutingStories = [
  { id: "stationMeet", label: "待ち合わせで見つけた瞬間", direction: "待ち合わせで相手を見つけた喜びから、一緒に歩き出すまでの彼女感", locations: ["station", "ticketGateNight", "stationStairs"], lights: ["morning", "golden", "blue"], shots: ["待ち合わせ場所でカメラの相手を見つけ、瞳が明るくなる表情アップ", "ミニ丈コーデ、靴、バッグまで見える全身で、相手へ小さく手を振る", "並んで歩き始める直前、半歩近づいて楽しそうに目を合わせる膝上", "数歩先から肩越しに振り返り、早く行こうと誘うように微笑む余韻"] },
  { id: "cafeTerraceDate", label: "カフェテラスの寄り道", direction: "飲み物を待つ時間まで可愛く見える、自然体のお出かけデート", locations: ["cafeTerrace", "cafe"], lights: ["cafe", "morning", "golden"], shots: ["テラス席を見つけて嬉しそうに振り返る、髪と表情が主役の上半身", "席へ向かう歩き姿でミニ丈コーデのシルエットを上品な全身で見せる", "飲み物を片手に、向かいの相手へ一口どう？と目で尋ねる中距離", "席を立つ前に頬杖をやめて目線を戻し、もう少し話したそうな余韻"] },
  { id: "shoppingWalk", label: "街歩きで見つけた可愛いもの", direction: "ショーウィンドウの発見を共有し、一緒に選ぶ楽しさを感じる4枚", locations: ["shoppingArcade", "street", "alley"], lights: ["morning", "cloudy", "golden"], shots: ["街角で気になるものを見つけ、思わず立ち止まった好奇心のある表情アップ", "ショーウィンドウ沿いを歩き、ミニ丈コーデ全体と街の奥行きを見せる全身", "カメラ側へ少し寄り、これ可愛くない？と反応を待つ親密な中距離", "歩き出してからもう一度振り返り、次も一緒に見ようと笑う余韻"] },
  { id: "riversideSunset", label: "夕暮れの川沿い散歩", direction: "夕日の中で距離が少しずつ近づく、映画のような帰り道", locations: ["riverside", "riversideNightWalk", "pedestrianBridge"], lights: ["golden", "blue"], shots: ["夕日を見ていた横顔から、カメラへ気づいて柔らかく微笑む表情アップ", "風に揺れる髪とミニ丈コーデを安全な歩道の全身構図で見せる", "歩調を合わせるよう半歩近づき、バッグの持ち手を持ちながら目を合わせる膝上", "夕景へ歩き出す前に肩越しへ振り返り、まだ帰りたくない余韻を残す"] },
  { id: "bookstoreDetour", label: "本屋で同じ一冊を選ぶ", direction: "偶然同じ本へ手を伸ばす、静かで可愛いお出かけの一幕", locations: ["bookstore", "bookstoreAisle"], lights: ["warm", "cloudy"], shots: ["棚の一冊に気づき、興味を引かれた横顔の表情アップ", "本棚の間を歩く全身で、落ち着いたミニ丈コーデと足元を見せる", "同じ本へ手を伸ばしかけてカメラの相手と目が合い、照れ笑いする中距離", "本を胸より低く抱え、先に読む？と尋ねるように振り返る余韻"] },
  { id: "museumQuietDate", label: "美術館の静かなデート", direction: "静かな展示空間で視線と言葉少なな反応を共有する洗練された彼女感", locations: ["museum"], lights: ["cloudy", "warm"], shots: ["作品を見ていた横顔から、感想を伝えたそうに目を向ける上半身", "展示室の余白に立ち、上品なミニ丈コーデをファッション広告風の全身で見せる", "少し近づいて小声で感想を伝えるような、期待のある膝上カット", "次の展示へ進みながら肩越しに目線を戻し、ついてきてと微笑む余韻"] },
  { id: "nightConvenience", label: "夜のちょっとした買い物", direction: "何気ない夜の寄り道を、親しみやすい彼女感と都会の光で可愛く見せる", locations: ["convenienceNight", "vendingCorner", "winterStreetLights"], lights: ["neon", "blue", "warm"], shots: ["夜の灯りの下で温かい飲み物を見つけ、嬉しそうにカメラを見る表情アップ", "明るく安全な歩道で、上着とミニ丈コーデを全身で自然に見せる", "飲み物を二つ持ち、どちらにする？とこちらへ差し出す親密な中距離", "歩き出す前に片方を大切に持ち、隣へ来てと目線で誘う余韻"] },
  { id: "parkWeekend", label: "休日の公園デート", direction: "明るい自然光と小さな発見で、話しかけやすい休日の彼女感を作る", locations: ["park"], lights: ["morning", "cloudy", "golden"], shots: ["木漏れ日の中で何かを見つけ、カメラへ知らせたくて笑う表情アップ", "安全な遊歩道を歩き、ミニ丈コーデと季節の景色を見せる全身", "ベンチの隣を軽く示し、ここ座る？と尋ねるような親密な膝上", "散歩を再開する直前、名残惜しそうに目線を戻す柔らかな余韻"] },
];
for (const location of hanakoInstagramOutingStories.flatMap((story) => story.locations)) {
  if (!hanakoInstagramLocations.includes(location)) hanakoInstagramLocations.push(location);
}
const hanakoThreadsLocations = ["homeLiving", "homeSofa", "homeBedroom", "homeBed", "homeKitchen", "homeWindow", "homeDesk", "homeVanity", "room", "studioDaylight", "studioPastel", "studioNoir", "park", "cafe", "cafeTerrace", "bookstore", "museum", "riverside", "street", "rooftop", "grocer", "pianoBar", "noodle", "stationPlatformNight", "stationCanopyRain", "winterStreetLights", "ticketGateNight", "riversideNightWalk", "subwayPlatform", "stationStairs", "convenienceNight", "vendingCorner", "busStopEvening", "pedestrianBridge", "shoppingArcade", "laundromat", "bookstoreAisle", "supermarketAisle"];
const hanakoThreadsOutfits = ["sweetIvoryKnitMini", "softBlueShirtDress", "pinkTweedDress", "blackRibbonKnit", "whiteLaceDenim", "cardiganFloralDress", "navyPoloMini", "creamWrapSkirt", "cafeCasual", "seiso", "miniLolita", "miniBandGal", "lastTrainCoat", "umbrellaTrench", "warmSleeveKnit", "gateDateJacket", "handholdCardigan", "miniRibbonCardigan", "miniTurtleneckBoots", "miniTweedSet", "miniShirtKnit", "miniMonotone", "miniDenimJacket", "miniPoloSocks", "miniOffShoulder", "miniSweaterDress", "miniBlazer", "animeMagicHeroine", "animeFantasySwordswoman", "animeCyberIdol", "animeShrineGuardian", "animeAcademyMage", "cosplayCafeMaid", "cosplayNurse", "cosplaySecretary", "cosplayTeacher", "cosplayPolice", "cosplayChef", "cosplayBunny", "cosplayHotel", "cosplayGamer", "cosplayOfficeLady", "cosplaySailorMoon", "cosplayFrieren", "cosplayMitsuri", "cosplayShinobu", "cosplayKiki", "cosplayFujiko", "cosplayChisato", "cosplayTakina", "cosplayKana", "cosplayRuby"];
const hanakoThreadsPoses = ["fingerHeartNearFace", "hairTouch", "cheekHands", "cupHold", "jacketAdjust", "handsBackLean", "lookback", "nyanNyan", "wanWan", "watchLastTrain", "shareUmbrellaLean", "gentleSleeveHold", "gateTurnBack", "handAlmostTouch", "subwayPoleGlance", "hairTieMoment", "coatPocketLean", "scarfAdjustGaze", "bagBehindBack", "seatNextTap", "shareEarphone", "drinkOffer", "doorHoldLookback", "tiptoeWhisper"];
const hanakoThreadsExpressions = ["bashful", "bigsmile", "upward", "coveredLaugh", "surpriseSmile", "softEyeContact", "shySideSmile", "sunlitSquint", "curiousTilt", "expectantGaze", "lastTrainHope", "rainCloseSmile", "coldPleading", "gateFarewell", "handholdNervous", "caughtLooking", "onlyYouSmile", "surpriseEyeContact", "whisperSecret", "missedYou", "jealousPout", "praiseShy", "sleepyTrust", "comeCloserEyes", "goodbyePause"];
const hanakoBuzzKawaiiThemes = [
  { id: "protect", label: "守ってあげたい", locations: ["homeWindow", "cafe", "busStopEvening", "stationCanopyRain", "dailyApartmentHall", "dailyHomeEntrance"], outfits: ["sweetIvoryKnitMini", "warmSleeveKnit", "handholdCardigan", "softBlueShirtDress", "cuteCherryCardigan", "cutePeterPan", "mini20IvoryBolero", "mini20PinkShirt", "mini20SailorCardigan"], poses: ["gentleSleeveHold", "cupHold", "handsBackLean", "scarfAdjustGaze", "poseInnocentHandsClasp", "poseInnocentSleeveHands", "poseInnocentPeekCorner"], expressions: ["bashful", "coldPleading", "waitingForAnswer", "sleepyTrust", "cuteCheekSmile", "cuteOopsSmile", "innocentSleepySmile", "innocentShyHello", "innocentHappyNod"], compositions: ["face", "bust", "influencerHighDiagonal", "creativeHalfHiddenDoor"], lights: ["morning", "cloudy", "warm"] },
  { id: "surprise", label: "不意にドキッ", locations: ["subwayPlatform", "bookstoreAisle", "convenienceNight", "pedestrianBridge", "dailyElevatorLobby", "dailyCrosswalkWait"], outfits: ["blackRibbonKnit", "miniTweedSet", "miniBlazer", "creamWrapSkirt", "cuteSailorKnit"], poses: ["lookback", "hairTieMoment", "doorHoldLookback", "subwayPoleGlance"], expressions: ["caughtLooking", "surpriseEyeContact", "lookAwayThenMeet", "shySideSmile", "tsunBlushGlance", "tsunTurnBack"], compositions: ["influencerShoulderBack", "influencerCandidTilt", "influencerTeleCompression", "creativeShadowDouble"], lights: ["blue", "neon", "warm"] },
  { id: "girlfriend", label: "彼女感", locations: ["homeKitchen", "cafeTerrace", "riverside", "shoppingArcade", "dailyDrugstoreAisle", "dailyPublicBench"], outfits: ["cardiganFloralDress", "whiteLaceDenim", "cafeCasual", "miniRibbonCardigan", "cuteGinghamDress", "cuteRoseSkirt", "mini20BlueKnit", "mini20RedCardigan", "mini20DenimLayer", "mini20GreenPolo"], poses: ["drinkOffer", "shareEarphone", "seatNextTap", "jacketAdjust", "poseInnocentSmallWave", "poseInnocentFoundTreasure", "poseInnocentLookUpPoint"], expressions: ["softEyeContact", "missedYou", "onlyYouSmile", "bigsmile", "cuteNoseCrinkle", "cuteSecretGiggle", "coyCaughtSmile", "coyPraiseWait", "coyLookBackGrin", "innocentWideSmile", "innocentCuriousEyes", "innocentWonderSmile"], compositions: ["waist", "influencerCafeTable", "influencerThreeQuarter", "creativeThroughShelf"], lights: ["cafe", "morning", "golden"] },
  { id: "littleDevil", label: "清楚×小悪魔", locations: ["studioDaylight", "homeVanity", "pianoBar", "rooftop", "dailyOfficePantry"], outfits: ["pinkTweedDress", "satinBowBlouse", "miniMonotone", "miniOffShoulder", "cutePastelTweed"], poses: ["ribbonAdjust", "chairSideTurn", "tiptoeWhisper", "bagBehindBack"], expressions: ["secretSmile", "playfulBrow", "upward", "halfLiddedSmile", "tsunHiddenSmile", "tsunArchedBrow", "coyChinTilt", "coyLipSmile", "coySecretLook", "coyAlmostWink"], compositions: ["editorial", "influencerLowDiagonal", "influencerMirrorSide", "creativeGlassRefraction"], lights: ["warm", "bar", "neon"] },
  { id: "walkHome", label: "一緒に帰りたい", locations: ["ticketGateNight", "stationPlatformNight", "riversideNightWalk", "winterStreetLights"], outfits: ["lastTrainCoat", "gateDateJacket", "miniTurtleneckBoots", "umbrellaTrench"], poses: ["gateTurnBack", "watchLastTrain", "handAlmostTouch", "coatPocketLean"], expressions: ["lastTrainHope", "gateFarewell", "goodbyePause", "expectantGaze"], compositions: ["influencerWalkTracking", "influencerLeadingLines", "influencerEnvironmentalWide"], lights: ["blue", "neon", "warm"] },
  { id: "compliment", label: "褒めたくなる", locations: ["studioPastel", "museum", "bookstore", "homeLiving"], outfits: ["pinkTweedDress", "navyPoloMini", "miniTweedSet", "softBlueShirtDress", "mini20MintTweed", "mini20LavenderSet", "mini20GinghamJacket", "mini20Monochrome"], poses: ["jacketOnShoulder", "hairTouch", "fingerHeartNearFace", "stepTowardCamera", "poseInnocentToeBounce", "poseInnocentChairSwing"], expressions: ["praiseShy", "sunlitSquint", "coveredLaugh", "curiousTilt", "innocentTinySurprise", "innocentProudGlow"], compositions: ["influencerCenteredSymmetry", "influencerProfileRim", "thigh"], lights: ["morning", "cloudy", "golden"] },
  { id: "conversation", label: "コメントしたくなる", locations: ["cafe", "laundromat", "supermarketAisle", "homeSofa"], outfits: ["cafeCasual", "homeHoodie", "miniShirtKnit", "whiteLaceDenim"], poses: ["cheekHands", "cupHold", "seatNextTap", "drinkOffer"], expressions: ["curiousTilt", "gentlePout", "wink", "surpriseSmile", "coyBlink", "coyPleaseEyes", "coyCheekPuff"], compositions: ["bust", "influencerForegroundBlur", "influencerCafeTable"], lights: ["cafe", "cloudy", "warm"] },
  { id: "cinema", label: "映画のワンシーン", locations: ["stationCanopyRain", "pedestrianBridge", "pianoBar", "rooftop"], outfits: ["umbrellaTrench", "blackRibbonKnit", "miniBlazer", "gateDateJacket"], poses: ["shareUmbrellaLean", "lookback", "gateTurnBack", "scarfAdjustGaze"], expressions: ["rainCloseSmile", "dontWantToLeave", "comeCloserEyes", "onlyYouSmile"], compositions: ["influencerDoorFrame", "influencerWindowReflection", "influencerNegativeSpace"], lights: ["blue", "neon", "bar"] },
];
const hanakoGrocerStories = [
  { id: "tomatoChoice", label: "今日のトマト、どっち？", hook: "色も形も違うトマトからお気に入りを探す、答えたくなる八百屋時間", question: "丸い子と細長い子、今日はどっちを連れて帰りたい？", shots: ["朝の野菜箱を開け、つやのあるトマトを見つけて瞳が明るくなる表情アップ", "赤や黄色のトマトを丁寧に並べる手元と横顔。清潔な作業風景を見せる", "形の違うトマトを左右の手に一つずつ持ち、真剣に見比べる膝上カット", "カメラへ気づき、どちらが好きか尋ねるように首を傾ける親密な中距離", "選んだ一つを頬の近くに置き、少し得意げに笑う明るい表情アップ", "紙袋へ野菜を入れながら、相手の答えを待つ自然な作業カット", "おすすめの一つをカメラ側へそっと差し出し、受け取ってほしそうに微笑む", "店先へ戻る途中で肩越しに振り返り、答えを待つ余韻を残す"] },
  { id: "carrotRescue", label: "ちょっと個性的なにんじん", hook: "形が不揃いでも可愛い一本を見つけ、見る人も応援したくなる小さな発見", question: "見た目が個性的な野菜、むしろ選びたくなる？", shots: ["野菜箱をのぞき込み、少し変わった形のにんじんを見つけて驚く表情アップ", "にんじんを両手で傷つけないよう持ち上げ、形を確かめる腰上カット", "隣の整ったにんじんと並べ、違いを楽しそうに見比べる手元中心の写真", "個性的な一本をカメラへ見せ、可愛くない？と目で尋ねる中距離", "その一本を選ぶと決め、嬉しそうに小さくうなずく自然な笑顔", "葉や土を丁寧に整え、商品として大切に扱う作業中の横顔", "紙袋へそっと入れ、見守っていた相手へ安心した笑顔を向ける", "作業台を離れる前に振り返り、この子で正解だよねと問いかける余韻"] },
  { id: "seasonColor", label: "旬の色を集める朝", hook: "色のきれいな旬野菜を集めながら、最後に今日の推し色を聞く鮮やかな物語", question: "今日いちばん元気をもらえる野菜の色は何色？", shots: ["朝の柔らかな光の中、色鮮やかな野菜棚を見て思わず微笑む表情アップ", "赤・黄・緑の野菜を順番に整える全身寄りの作業カット", "黄色い野菜を手に取り、光へかざさず自然な高さで色を確かめる横顔", "緑の野菜越しに顔をのぞかせ、カメラと目が合って笑う可愛い中距離", "赤い野菜を加えて三色を見比べ、迷って頬を少し緩める膝上カット", "選んだ色の野菜を小さなかごへまとめる手元と服装のディテール", "完成した色のかごをこちらへ見せ、今日の推し色を尋ねる明るい笑顔", "色の並ぶ棚の奥へ戻りながら、もう一度カメラへ目線を返す余韻"] },
  { id: "mysteryVegetable", label: "この野菜、名前わかる？", hook: "少し珍しい野菜をきっかけに、知っている人が思わず教えたくなる8枚", question: "この野菜、見かけたらどうやって食べてみたい？", shots: ["少し珍しい形の野菜を見つけ、これは何だろうと好奇心を見せる表情アップ", "野菜を両手で丁寧に持ち、全体の形が分かる自然な腰上カット", "表面の模様や葉を近くで観察する横顔と手元のディテール", "カメラへ向き直り、名前が分かる？と目で尋ねる首かしげの中距離", "思いついたように目を輝かせ、調理法を想像する柔らかな笑顔", "ほかの旬野菜と合わせ、食卓の組み合わせを考える作業カット", "おすすめの組み合わせを二つ並べ、どちらが気になるか問いかける膝上", "珍しい野菜を棚へ戻し、答えを楽しみにする肩越しの余韻"] },
  { id: "paperBagGift", label: "野菜の小さな贈りもの", hook: "おすすめを選び紙袋へ詰める工程を、もらった気分になる恋人目線で描く", question: "紙袋にあと一つ入れるなら、何を選ぶ？", shots: ["空の紙袋を広げ、何を入れようか楽しそうに考える表情アップ", "旬の野菜棚から最初の一つを選ぶ自然な全身カット", "色や大きさを確かめながら、二つ目の野菜を丁寧に選ぶ手元", "カメラへおすすめを見せ、これ好き？と反応を待つ親密な中距離", "選んだ野菜を紙袋へそっと入れる横顔とエプロン姿", "袋の中を確認し、もう一つ足そうか迷う可愛い頬の緩み", "完成した紙袋を両手でこちらへ差し出し、受け取ってと微笑む", "渡した後の空いた両手をエプロン前で重ね、嬉しそうに見送る余韻"] },
  { id: "tinyMistake", label: "ころんと転がった一個", hook: "安全な小さなハプニングから笑顔へつながる、親近感のある八百屋の一幕", question: "転がった野菜、拾うの手伝ってくれる？", shots: ["野菜を並べる途中、一つが作業台の上でころんと動いて驚く表情アップ", "床へ落とさず両手で受け止め、ほっとした瞬間の膝上カット", "受け止めた野菜を見て、思わず照れ笑いする自然な横顔", "カメラへ大丈夫だったよと見せる、野菜を胸より低く持った中距離", "今度は慎重に箱へ戻し、真剣な横顔の作業カット", "きれいに並んだ列を見て満足そうに小さくうなずく全身寄り", "一番きれいな一つをこちらへ見せ、手伝ってくれたお礼のように微笑む", "次の箱へ向かう前に肩越しで振り返り、一緒に続ける？と余韻を残す"] },
];
hanakoInstagramLocations.push(...hanakoExtraLocations[0].items.map((item) => item.id));
hanakoInstagramLocations.push(...hanakoExtraLocations.slice(1).flatMap((group) => group.items.map((item) => item.id)));
hanakoInstagramOutfits.push(...hanakoExtraOutfits[0].items.map((item) => item.id), ...hanakoExtraOutfits[4].items.map((item) => item.id), ...hanakoExtraOutfits[1].items.map((item) => item.id));
hanakoInstagramPoses.push(...hanakoExtraPoses[0].items.map((item) => item.id));
hanakoInstagramOutfits.push(...hanakoExtraOutfits.slice(5).flatMap((group) => group.items.map((item) => item.id)));
hanakoInstagramPoses.push(...hanakoExtraPoses.slice(1).flatMap((group) => group.items.map((item) => item.id)));
hanakoThreadsLocations.push(...hanakoExtraLocations[0].items.map((item) => item.id));
hanakoThreadsLocations.push(...hanakoExtraLocations.slice(1).flatMap((group) => group.items.map((item) => item.id)));
hanakoThreadsOutfits.push(...hanakoExtraOutfits[0].items.map((item) => item.id), ...hanakoExtraOutfits[4].items.map((item) => item.id), ...hanakoExtraOutfits[1].items.map((item) => item.id));
hanakoThreadsPoses.push(...hanakoExtraPoses[0].items.map((item) => item.id));
hanakoThreadsExpressions.push(...hanakoExtraExpressions[0].items.map((item) => item.id));
hanakoThreadsOutfits.push(...hanakoExtraOutfits.slice(5).flatMap((group) => group.items.map((item) => item.id)));
hanakoThreadsPoses.push(...hanakoExtraPoses.slice(1).flatMap((group) => group.items.map((item) => item.id)));
hanakoThreadsExpressions.push(...hanakoExtraExpressions.slice(1).flatMap((group) => group.items.map((item) => item.id)));
for (const [index, look] of hanakoInstagramLooks.entries()) {
  const start = index * 5;
  look.locations.push(...hanakoExtraLocations[0].items.slice(index * 3, index === 3 ? 10 : index * 3 + 3).map((item) => item.id));
  look.outfits.push(...hanakoExtraOutfits[4].items.slice(index * 3, index === 3 ? 10 : index * 3 + 3).map((item) => item.id));
  look.poses.push(...hanakoExtraPoses[0].items.slice(start, start + 5).map((item) => item.id));
  look.expressions.push(...hanakoExtraExpressions[0].items.slice(start, start + 5).map((item) => item.id));
}
const hanakoThreadsAbFields = {
  outfit: { source: "snsOutfitPreset", label: "コーデの雰囲気" },
  hair: { source: "snsHairPreset", label: "髪型" },
  expression: { source: "snsHanakoExpression", label: "表情" },
  pose: { source: "snsPosePreset", label: "ポーズ" },
};
const hanakoThreadsAbLooks = [
  { a: "ryousanDate", b: "jiraiCasual", aHair: "straight", bHair: "ribbonHalfup", location: "homeVanity", aCopy: "ふんわり甘めの王道コーデ", bCopy: "少し遊び心のある甘辛コーデ" },
  { a: "ryousanTweed", b: "jiraiOnepiece", aHair: "looseWave", bHair: "lowpony", location: "homeBedroom", aCopy: "淡色ツイードで上品に", bCopy: "黒レースで少しクールに" },
  { a: "ryousanRibbon", b: "jiraiSetup", aHair: "halfup", bHair: "sidePart", location: "homeWindow", aCopy: "リボンとフレアで可愛く", bCopy: "黒ジャケットで甘辛に" },
  { a: "cardiganFloralDress", b: "blackRibbonKnit", aHair: "looseWave", bHair: "ribbonHalfup", location: "studioDaylight", aCopy: "花柄でやわらかな雰囲気", bCopy: "モノトーンに甘さをひとさじ" },
  { a: "miniPleats", b: "miniTweed", aHair: "lowpony", bHair: "straight", location: "homeWindow", scene: "雨粒が見える同じ窓辺。窓外の街を特定できない柔らかな雨の日の室内光", aVisual: "黒の長袖ニット、落ち着いたプリーツミニ、黒いタイツ", bVisual: "白い長袖ブラウス、淡色ツイードのスカート", aCopy: "黒ニットとプリーツの甘辛クラシカル", bCopy: "白ブラウスとツイードの柔らかなガーリー" },
];
const hanakoThreadsAbExpressions = [
  { a: "upward", b: "gentlePout", aCopy: "ふわっと目が合う上目遣い", bCopy: "少し拗ねたようなぷく顔" },
  { a: "bashful", b: "wink", aCopy: "照れたような微笑み", bCopy: "遊び心のあるウインク" },
  { a: "softEyeContact", b: "playfulBrow", aCopy: "まっすぐ見つめる笑顔", bCopy: "いたずらっぽい片眉の表情" },
  { a: "bigsmile", b: "gentlePout", aCopy: "くしゃっと笑う自然体", bCopy: "少しだけ甘えたぷく顔" },
];
function getHanakoThreadsAbLayout(axis, layout = "auto") {
  return "separate";
}

function getHanakoThreadsAbOptions(axis) {
  const source = document.querySelector(`#${hanakoThreadsAbFields[axis]?.source || "snsOutfitPreset"}`);
  return [...(source?.options || [])].filter((option) => option.value && !["auto", "keep"].includes(option.value));
}

function chooseHanakoThreadsAbB(axis, aValue) {
  const options = getHanakoThreadsAbOptions(axis).filter((option) => option.value !== aValue);
  const preferred = axis === "outfit" ? options.filter((option) => hanakoThreadsOutfits.includes(option.value))
    : axis === "expression" ? options.filter((option) => hanakoThreadsExpressions.includes(option.value)) : options;
  const candidates = preferred.length ? preferred : options;
  const recent = state.hanakoThreadsAbRecent || [];
  const fresh = candidates.filter((option) => !recent.includes(`${axis}:${aValue}:${option.value}`));
  const pool = fresh.length ? fresh : candidates;
  return pool.length ? pool[Math.floor(Math.random() * pool.length)].value : "";
}

function renderHanakoThreadsAbSettings() {
  const profile = getSocialCreativeProfile();
  const enabled = Boolean(profile.hanakoThreadsMode && profile.hanakoThreadsAbMode);
  const toggle = document.querySelector("#snsHanakoThreadsAbMode");
  const settings = document.querySelector("#snsHanakoThreadsAbSettings");
  const axisSelect = document.querySelector("#snsHanakoThreadsAbAxis");
  const bSelect = document.querySelector("#snsHanakoThreadsAbB");
  const layoutSelect = document.querySelector("#snsHanakoThreadsAbLayout");
  if (toggle) toggle.checked = Boolean(profile.hanakoThreadsAbMode);
  if (settings) settings.hidden = !enabled;
  if (!axisSelect || !bSelect) return;
  const axis = hanakoThreadsAbFields[profile.hanakoThreadsAbAxis] ? profile.hanakoThreadsAbAxis : "outfit";
  axisSelect.value = axis;
  if (layoutSelect) layoutSelect.value = profile.hanakoThreadsAbLayout || "auto";
  const aValue = document.querySelector(`#${hanakoThreadsAbFields[axis].source}`)?.value || "";
  const options = getHanakoThreadsAbOptions(axis).filter((option) => option.value !== aValue);
  bSelect.replaceChildren(...options.map((option) => new Option(option.textContent.trim(), option.value)));
  if (options.some((option) => option.value === profile.hanakoThreadsAbB)) bSelect.value = profile.hanakoThreadsAbB;
}

function renderHanakoThreadsSettings() {
  const profile = getSocialCreativeProfile();
  const enabled = Boolean(profile.hanakoThreadsMode);
  const toggle = document.querySelector("#snsHanakoThreadsMode");
  const settings = document.querySelector("#snsHanakoThreadsSettings");
  if (toggle) toggle.checked = enabled;
  if (settings) settings.hidden = !enabled;
  renderHanakoShotControl(profile);
  const countSelect = document.querySelector("#snsHanakoThreadsCount");
  if (countSelect) { countSelect.value = String([2, 3, 4, 8].includes(profile.threadsImageCount) ? profile.threadsImageCount : 3); countSelect.disabled = Boolean(profile.hanakoThreadsAbMode || profile.hanakoGrocerStoryMode); }
  const buzzStatus = document.querySelector("#snsHanakoBuzzKawaiiStatus");
  const buzzTheme = hanakoBuzzKawaiiThemes.find((item) => item.id === profile.hanakoBuzzKawaiiTheme);
  if (buzzStatus) buzzStatus.textContent = profile.hanakoBuzzKawaiiMode && buzzTheme
    ? `選択中：${buzzTheme.label}｜${getHanakoFourShotPlan(profile)?.label || "4枚の物語"}。構図・仕草の16パターンから重複を避けて選びます。`
    : "清潔感と恋人目線を軸に、場所・服装・髪型・表情・ポーズ・構図・光をまとめて選びます。";
  const grocerStatus = document.querySelector("#snsHanakoGrocerStoryStatus");
  const grocerStory = hanakoGrocerStories.find((item) => item.id === profile.hanakoGrocerStory);
  if (grocerStatus) grocerStatus.textContent = profile.hanakoGrocerStoryMode && grocerStory
    ? `選択中：${grocerStory.label}｜八百屋での出来事を8枚の可愛い物語にします。`
    : "八百屋で起きる小さな物語を毎回選び、コメントしたくなる8枚へつなげます。";
  renderHanakoThreadsAbSettings();
  for (const id of ["snsLocationPreset", "hanakoGasLocation"]) {
    const select = document.querySelector(`#${id}`);
    if (!select) continue;
    [...select.options].forEach((option) => { option.disabled = enabled && !hanakoThreadsLocations.includes(option.value); });
  }
}

function recommendHanakoThreads() {
  const valid = (id, values) => values.filter((value) => [...(document.querySelector(`#${id}`)?.options || [])].some((option) => option.value === value));
  const locations = valid("snsLocationPreset", hanakoThreadsLocations);
  const outfits = valid("snsOutfitPreset", hanakoThreadsOutfits);
  const poses = valid("snsPosePreset", hanakoThreadsPoses);
  if (!locations.length || !outfits.length || !poses.length) return;
  const pickOne = (items) => items[Math.floor(Math.random() * items.length)];
  const weightedCompositions = ["face", "face", "bust", "bust", "waist", "editorial", "influencerThreeQuarter", "influencerHighDiagonal", "influencerLowDiagonal", "influencerShoulderBack", "influencerForegroundBlur", "influencerDoorFrame", "influencerMirrorSide", "influencerWindowReflection", "influencerWalkTracking", "influencerCafeTable", "influencerSeatedAisle", "influencerLeadingLines", "influencerNegativeSpace", "influencerTeleCompression", "influencerFloorHigh", "influencerProfileRim", "influencerCenteredSymmetry", "influencerHandDetailLead", "influencerEnvironmentalWide", "influencerCandidTilt", "creativeThroughShelf", "creativeReflectionPuddle", "creativeCeilingCorner", "creativeHalfHiddenDoor", "creativeShadowDouble", "creativeEscalatorLayers", "creativeForegroundHands", "creativeGlassRefraction", "creativeTopDownSpiral", "creativeSplitDepth", "videoOpenTurn", "videoOpenStep", "videoOpenForeground", "videoOpenDetail", "videoOpenReflection", "videoOpenDoor"];
  const recent = state.hanakoThreadsRecent || [];
  const choices = Array.from({ length: 30 }, () => ({ location: pickOne(locations), outfit: pickOne(outfits), pose: pickOne(poses), expression: pickOne(hanakoThreadsExpressions), composition: pickOne(weightedCompositions) }));
  const score = (item) => recent.reduce((total, previous, index) => total + (previous === JSON.stringify(item) ? 100 : 0) + (["location", "outfit", "pose", "expression"].reduce((sum, key) => sum + (JSON.parse(previous)[key] === item[key] ? 1 : 0), 0) * (recent.length - index)), 0);
  const chosen = choices.sort((a, b) => score(a) - score(b))[0];
  state.hanakoThreadsRecent = [JSON.stringify(chosen), ...recent].slice(0, 12);
  const set = (id, value) => { const input = document.querySelector(`#${id}`); if (input) input.value = value; };
  set("snsLocationPreset", chosen.location);
  set("snsOutfitPreset", chosen.outfit);
  set("snsPosePreset", chosen.pose);
  set("snsHanakoExpression", chosen.expression);
  set("snsCompositionPreset", chosen.composition);
  const abEnabled = Boolean(document.querySelector("#snsHanakoThreadsAbMode")?.checked);
  const abLayout = getHanakoThreadsAbLayout(document.querySelector("#snsHanakoThreadsAbAxis")?.value || "outfit", document.querySelector("#snsHanakoThreadsAbLayout")?.value || "auto");
  set("snsThreadsImageCount", abEnabled ? "2" : String(getSocialCreativeProfile().threadsImageCount === 2 ? 2 : 3));
  set("snsHanakoSensualLevel", "off");
  for (const id of ["snsVisualLocation", "snsOutfit", "snsPose", "snsComposition"]) set(id, "");
  state.socialCreativeProfile = { ...getSocialCreativeProfile(), hanakoBuzzKawaiiMode: false, hanakoBuzzKawaiiTheme: "", hanakoGrocerStoryMode: false, hanakoGrocerStory: "" };
  saveSocialCreativeProfile();
  renderHanakoGasSettings();
}

function createHanakoBuzzKawaii() {
  const valuesIn = (id, values) => {
    const available = new Set([...(document.querySelector(`#${id}`)?.options || [])].map((option) => option.value));
    return values.filter((value) => available.has(value));
  };
  const pick = (items) => items[Math.floor(Math.random() * items.length)];
  const recent = state.hanakoBuzzKawaiiRecent || [];
  const recentThemes = recent.slice(0, 4).map((item) => item.theme);
  const freshThemes = hanakoBuzzKawaiiThemes.filter((theme) => !recentThemes.includes(theme.id));
  const themePool = freshThemes.length ? freshThemes : hanakoBuzzKawaiiThemes;
  const hairPool = valuesIn("snsHairPreset", ["straight", "wave", "looseWave", "lowpony", "highPony", "halfup", "ribbonHalfup", "looseBraid", "bob", "outerBob", "earTuck", "wind", "cuteTwinBunsLoose", "cuteRibbonBraids", "cuteBubblePony", "cuteMiniBraids", "cuteSideBun", "cuteLayeredBob", "cuteHeartHalfUp", "cuteScarfPony", "cuteBraidedCrown", "cuteFlippedLob"]);
  hairPool.push(...valuesIn("snsHairPreset", ["longRibbonHalfUp", "longSwanWave", "longSideTwist", "longAiryBang", "longPearlBraid", "longSoftHime", "longLowTwin", "longScarfHalfUp", "longFeatherEnds", "longSideSweep"]));
  hairPool.push(...valuesIn("snsHairPreset", ["twinLongVelvet", "twinLongWave", "twinLongBraid", "twinLongHalf", "twinLongBubble", "twinLongSide"]));
  const candidates = Array.from({ length: 40 }, () => {
    const theme = pick(themePool);
    const location = pick(valuesIn("snsLocationPreset", theme.locations));
    const outfit = pick(valuesIn("snsOutfitPreset", theme.outfits));
    const pose = pick(valuesIn("snsPosePreset", theme.poses));
    const expression = pick(valuesIn("snsHanakoExpression", theme.expressions));
    const composition = pick(valuesIn("snsCompositionPreset", theme.compositions));
    const lighting = pick(valuesIn("snsLightingPreset", theme.lights));
    return { theme: theme.id, location, outfit, hair: pick(hairPool), pose, expression, composition, lighting };
  }).filter((item) => Object.values(item).every(Boolean));
  if (!candidates.length) return showToast("バズかわ設定の候補を作れませんでした");
  const similarity = (candidate, previous) => ["theme", "location", "outfit", "hair", "pose", "expression", "composition", "lighting"]
    .reduce((sum, key) => sum + (candidate[key] === previous[key] ? 1 : 0), 0);
  const chosen = candidates.sort((a, b) => recent.reduce((sum, item, index) => sum + similarity(a, item) * (recent.length - index), 0)
    - recent.reduce((sum, item, index) => sum + similarity(b, item) * (recent.length - index), 0))[0];
  chooseHanakoFourShotPlan("threads");
  const set = (id, value) => { const input = document.querySelector(`#${id}`); if (input) input.value = value; };
  document.querySelector("#snsHanakoMode").checked = true;
  document.querySelector("#snsHanakoThreadsMode").checked = true;
  document.querySelector("#snsHanakoInstagramMode").checked = false;
  document.querySelector("#snsHanakoPhotobookMode").checked = false;
  document.querySelector("#snsHanakoThreadsAbMode").checked = false;
  activePlatform = "Threads";
  document.querySelectorAll("#platformTabs button").forEach((button) => button.classList.toggle("active", button.dataset.platform === "Threads"));
  set("snsLocationPreset", chosen.location);
  set("snsOutfitPreset", chosen.outfit);
  set("snsHairPreset", chosen.hair);
  set("snsPosePreset", chosen.pose);
  set("snsHanakoExpression", chosen.expression);
  set("snsCompositionPreset", chosen.composition);
  set("snsLightingPreset", chosen.lighting);
  set("snsHanakoThreadsCount", "4");
  set("snsThreadsImageCount", "4");
  set("snsHanakoSensualLevel", "off");
  for (const id of ["snsVisualLocation", "snsOutfit", "snsHairStyle", "snsPose", "snsComposition", "snsLighting"]) set(id, "");
  state.hanakoBuzzKawaiiRecent = [chosen, ...recent].slice(0, 30);
  state.socialCreativeProfile = { ...getSocialCreativeProfile(), hanakoBuzzKawaiiMode: true, hanakoBuzzKawaiiTheme: chosen.theme, hanakoGrocerStoryMode: false, hanakoGrocerStory: "" };
  saveSocialCreativeProfile();
  renderHanakoPhotobookSettings();
  renderHanakoInstagramSettings();
  renderHanakoThreadsSettings();
  renderHanakoGasSettings();
  renderSocialConcepts();
  const theme = hanakoBuzzKawaiiThemes.find((item) => item.id === chosen.theme);
  showToast(`「${theme?.label || "バズかわ"}」で4枚の設定を作りました`);
}

function createHanakoGrocerStory() {
  const pick = (items) => items[Math.floor(Math.random() * items.length)];
  const available = (id, values) => {
    const options = new Set([...(document.querySelector(`#${id}`)?.options || [])].map((option) => option.value));
    return values.filter((value) => options.has(value));
  };
  const recent = state.hanakoGrocerStoryRecent || [];
  const freshStories = hanakoGrocerStories.filter((story) => !recent.slice(0, 3).includes(story.id));
  const story = pick(freshStories.length ? freshStories : hanakoGrocerStories);
  const outfits = available("snsOutfitPreset", ["grocer", "grocerKnit", "grocerRibbonApron", "grocerCardiganDenim", "grocerPoloApron"]);
  const hairs = available("snsHairPreset", ["lowpony", "highPony", "halfup", "ribbonHalfup", "looseBraid", "earTuck", "cuteScarfPony", "cuteSideBun", "cuteBraidedCrown"]);
  const expressions = available("snsHanakoExpression", ["grocerPeekSmile", "grocerTasteQuestion", "grocerProudSmile", "bigsmile", "curiousTilt", "surpriseSmile", "softEyeContact", "coveredLaugh"]);
  if (!outfits.length || !hairs.length || !expressions.length) return showToast("八百屋ストーリーの候補を作れませんでした");
  const set = (id, value) => { const input = document.querySelector(`#${id}`); if (input) input.value = value; };
  document.querySelector("#snsHanakoMode").checked = true;
  document.querySelector("#snsHanakoThreadsMode").checked = true;
  document.querySelector("#snsHanakoInstagramMode").checked = false;
  document.querySelector("#snsHanakoPhotobookMode").checked = false;
  document.querySelector("#snsHanakoThreadsAbMode").checked = false;
  activePlatform = "Threads";
  document.querySelectorAll("#platformTabs button").forEach((button) => button.classList.toggle("active", button.dataset.platform === "Threads"));
  set("snsScenePreset", "vegetableMorning");
  set("snsLocationPreset", "grocer");
  set("snsOutfitPreset", pick(outfits));
  set("snsHairPreset", pick(hairs));
  set("snsPosePreset", "vegetable");
  set("snsHanakoExpression", pick(expressions));
  set("snsCompositionPreset", "editorial");
  set("snsLightingPreset", "produce");
  set("snsCarouselPreset", "story");
  set("snsHanakoThreadsCount", "8");
  set("snsThreadsImageCount", "8");
  set("snsHanakoSensualLevel", "off");
  for (const id of ["snsVisualLocation", "snsOutfit", "snsHairStyle", "snsPose", "snsComposition", "snsLighting"]) set(id, "");
  state.hanakoGrocerStoryRecent = [story.id, ...recent].slice(0, 12);
  state.socialCreativeProfile = { ...getSocialCreativeProfile(), hanakoThreadsMode: true, hanakoThreadsAbMode: false, hanakoBuzzKawaiiMode: false, hanakoBuzzKawaiiTheme: "", hanakoGrocerStoryMode: true, hanakoGrocerStory: story.id, threadsImageCount: 8 };
  saveSocialCreativeProfile();
  renderHanakoPhotobookSettings();
  renderHanakoInstagramSettings();
  renderHanakoThreadsSettings();
  renderHanakoGasSettings();
  renderSocialConcepts();
  showToast(`「${story.label}」で八百屋ストーリー8枚を設定しました`);
}

function recommendHanakoThreadsAb({ rerollA = false } = {}) {
  if (rerollA) recommendHanakoThreads();
  const axis = document.querySelector("#snsHanakoThreadsAbAxis")?.value || "outfit";
  if (axis === "outfit" && rerollA) {
    const previous = state.hanakoThreadsAbLookIndex ?? -1;
    const next = previous < 0 ? 0 : (previous + 1 + Math.floor(Math.random() * (hanakoThreadsAbLooks.length - 1))) % hanakoThreadsAbLooks.length;
    const look = hanakoThreadsAbLooks[next];
    state.hanakoThreadsAbLookIndex = next;
    document.querySelector("#snsOutfitPreset").value = look.a;
    document.querySelector("#snsHairPreset").value = look.aHair;
    document.querySelector("#snsHairStyle").value = "";
    document.querySelector("#snsLocationPreset").value = look.location;
    document.querySelector("#snsCompositionPreset").value = "thigh";
    const bSelect = document.querySelector("#snsHanakoThreadsAbB");
    if (bSelect) {
      bSelect.replaceChildren(...getHanakoThreadsAbOptions("outfit").filter((option) => option.value !== look.a).map((option) => new Option(option.textContent.trim(), option.value)));
      bSelect.value = look.b;
    }
    saveSocialCreativeProfile();
    renderHanakoGasSettings();
    return;
  }
  if (axis === "expression" && rerollA) {
    const previous = state.hanakoThreadsAbExpressionIndex ?? -1;
    const next = previous < 0 ? 0 : (previous + 1 + Math.floor(Math.random() * (hanakoThreadsAbExpressions.length - 1))) % hanakoThreadsAbExpressions.length;
    const pair = hanakoThreadsAbExpressions[next];
    state.hanakoThreadsAbExpressionIndex = next;
    document.querySelector("#snsHanakoExpression").value = pair.a;
    document.querySelector("#snsOutfitPreset").value = "homeHoodie";
    document.querySelector("#snsHairPreset").value = "straight";
    document.querySelector("#snsHairStyle").value = "";
    document.querySelector("#snsLocationPreset").value = "homeWindow";
    document.querySelector("#snsCompositionPreset").value = "bust";
    const bSelect = document.querySelector("#snsHanakoThreadsAbB");
    if (bSelect) {
      bSelect.replaceChildren(...getHanakoThreadsAbOptions("expression").filter((option) => option.value !== pair.a).map((option) => new Option(option.textContent.trim(), option.value)));
      bSelect.value = pair.b;
    }
    saveSocialCreativeProfile();
    renderHanakoGasSettings();
    return;
  }
  const aSelect = document.querySelector(`#${hanakoThreadsAbFields[axis]?.source || "snsOutfitPreset"}`);
  if (aSelect && ["auto", "keep", ""].includes(aSelect.value)) {
    const options = getHanakoThreadsAbOptions(axis);
    if (options.length) aSelect.value = options[Math.floor(Math.random() * options.length)].value;
  }
  const aValue = aSelect?.value || "";
  const bValue = chooseHanakoThreadsAbB(axis, aValue);
  const bSelect = document.querySelector("#snsHanakoThreadsAbB");
  if (bSelect) {
    bSelect.replaceChildren(...getHanakoThreadsAbOptions(axis).filter((option) => option.value !== aValue).map((option) => new Option(option.textContent.trim(), option.value)));
    bSelect.value = bValue;
  }
  if (bValue) state.hanakoThreadsAbRecent = [`${axis}:${aValue}:${bValue}`, ...(state.hanakoThreadsAbRecent || [])].slice(0, 24);
  saveSocialCreativeProfile();
  renderHanakoThreadsAbSettings();
}

function renderHanakoInstagramSettings() {
  const enabled = Boolean(getSocialCreativeProfile().hanakoInstagramMode);
  const toggle = document.querySelector("#snsHanakoInstagramMode");
  const settings = document.querySelector("#snsHanakoInstagramSettings");
  if (toggle) toggle.checked = enabled;
  if (settings) settings.hidden = !enabled;
  renderHanakoShotControl(getSocialCreativeProfile());
  const look = hanakoInstagramLooks.find((item) => item.id === state.hanakoInstagramLook);
  const lookSummary = document.querySelector("#snsHanakoInstagramLook");
  if (lookSummary) lookSummary.textContent = `今回のおすすめ：${look?.label || "大人可愛いポートレート"}`;
  const buzzStatus = document.querySelector("#snsHanakoInstagramBuzzStatus");
  const buzzStory = hanakoInstagramBuzzStories.find((item) => item.id === getSocialCreativeProfile().hanakoInstagramBuzzStory);
  if (buzzStatus) buzzStatus.textContent = getSocialCreativeProfile().hanakoInstagramBuzzKawaiiMode
    ? `選択中：${buzzStory?.label || "室内の彼女感ストーリー"}｜${getHanakoFourShotPlan(getSocialCreativeProfile())?.label || "4枚の物語"}。16パターンから毎回選びます。`
    : "室内で過ごす彼女感のある物語を毎回選び、ハプニングモードで可愛い4枚にします。";
  const outingStatus = document.querySelector("#snsHanakoInstagramOutingBuzzStatus");
  const outingStory = hanakoInstagramOutingStories.find((item) => item.id === getSocialCreativeProfile().hanakoInstagramOutingBuzzStory);
  if (outingStatus) outingStatus.textContent = getSocialCreativeProfile().hanakoInstagramOutingBuzzMode
    ? `選択中：${outingStory?.label || "お出かけデート"}｜${getHanakoFourShotPlan(getSocialCreativeProfile())?.label || "4枚の物語"}。16パターンから毎回選びます。`
    : "ミニ丈のお出かけコーデと彼女感のある4枚を、場所と物語ごと自動で選びます。";
  for (const id of ["snsLocationPreset", "hanakoGasLocation"]) {
    const select = document.querySelector(`#${id}`);
    if (!select) continue;
    [...select.options].forEach((option) => { option.disabled = false; });
  }
}

function recommendHanakoInstagram() {
  const valid = (id, values) => values.filter((value) => [...(document.querySelector(`#${id}`)?.options || [])].some((option) => option.value === value));
  const locations = valid("snsLocationPreset", hanakoInstagramLocations);
  const outfits = valid("snsOutfitPreset", hanakoInstagramOutfits);
  const poses = valid("snsPosePreset", hanakoInstagramPoses);
  if (!locations.length || !outfits.length || !poses.length) return;
  const recent = state.hanakoInstagramRecent || [];
  const choices = Array.from({ length: 40 }, () => {
    const pickOne = (items) => items[Math.floor(Math.random() * items.length)];
    const look = pickOne(hanakoInstagramLooks);
    const location = pickOne(look.locations.filter((value) => locations.includes(value)));
    const locationPoses = look.poses.filter((pose) => poses.includes(pose) && (location !== "park" || ["fingerHeartNearFace", "jacketOnShoulder", "stepTowardCamera", "handsBackLean", "lookback", "hairTouch"].includes(pose)));
    return { look: look.id, location, outfit: pickOne(look.outfits.filter((value) => outfits.includes(value))), pose: pickOne(locationPoses), expression: pickOne(look.expressions), composition: pickOne(look.compositions) };
  });
  const score = (item) => recent.reduce((total, previous, index) => total + (previous === JSON.stringify(item) ? 100 : 0) + (["look", "location", "outfit", "pose", "expression", "composition"].reduce((matches, key) => matches + (JSON.parse(previous)[key] === item[key] ? (key === "look" ? 3 : 1) : 0), 0) * (recent.length - index)), 0);
  const chosen = choices.sort((a, b) => score(a) - score(b))[0];
  state.hanakoInstagramRecent = [JSON.stringify(chosen), ...recent].slice(0, 12);
  state.hanakoInstagramLook = chosen.look;
  const set = (id, value) => { const input = document.querySelector(`#${id}`); if (input) input.value = value; };
  set("snsLocationPreset", chosen.location);
  set("snsOutfitPreset", chosen.outfit);
  set("snsPosePreset", chosen.pose);
  set("snsHanakoExpression", chosen.expression);
  set("snsCompositionPreset", chosen.composition);
  set("snsThreadsImageCount", "3");
  set("snsHanakoSensualLevel", "mishap");
  for (const id of ["snsVisualLocation", "snsOutfit", "snsPose", "snsComposition"]) set(id, "");
  state.socialCreativeProfile = { ...getSocialCreativeProfile(), hanakoInstagramBuzzKawaiiMode: false, hanakoInstagramBuzzStory: "", hanakoInstagramOutingBuzzMode: false, hanakoInstagramOutingBuzzStory: "" };
  saveSocialCreativeProfile();
  renderHanakoGasSettings();
}

function createHanakoInstagramBuzzKawaii() {
  const available = (id, values) => {
    const options = new Set([...(document.querySelector(`#${id}`)?.options || [])].map((option) => option.value));
    return values.filter((value) => options.has(value));
  };
  const pick = (items) => items[Math.floor(Math.random() * items.length)];
  const locations = available("snsLocationPreset", ["homeBed", "homeBedroom", "homeSofa", "homeLiving", "room", "homeWindow"]);
  const outfits = available("snsOutfitPreset", ["homeKnit", "homeHoodie", "cuteCloudHoodie", "cuteCherryCardigan", "cuteSailorKnit", "mini20CreamSweat", "mini20IvoryBolero", "mini20PinkShirt", "mini20Monochrome", "roomCherrySweat", "roomWaffleHenley", "roomPinkZipHoodie", "roomStripeTee", "roomKnitVest", "roomLavenderSet", "roomSoftCardigan"]);
  const hairs = available("snsHairPreset", ["looseWave", "lowpony", "halfup", "ribbonHalfup", "bob", "outerBob", "cuteTwinBunsLoose", "cuteLayeredBob", "cuteFlippedLob", "cuteSideBun"]);
  hairs.push(...available("snsHairPreset", ["longRibbonHalfUp", "longAiryBang", "longSideTwist", "longFeatherEnds"]));
  hairs.push(...available("snsHairPreset", ["twinLongVelvet", "twinLongHalf", "twinLongWave"]));
  const poses = available("snsPosePreset", ["hugCushion", "blanketCheek", "cuddleCushionGaze", "poseInnocentChairSwing", "poseInnocentSleeveHands", "poseInnocentHandsClasp", "supineRelax"]);
  const expressions = available("snsHanakoExpression", ["morningSoft", "bashful", "cuteOopsSmile", "cuteNoseCrinkle", "cuteCheekSmile", "innocentSleepySmile", "innocentWideSmile", "coyCaughtSmile"]);
  const compositions = available("snsCompositionPreset", ["face", "bust", "waist", "thigh", "influencerFloorHigh", "creativeTopDownSpiral", "creativeSplitDepth"]);
  if (![locations, outfits, hairs, poses, expressions, compositions].every((items) => items.length)) return showToast("室内バズかわ4枚の候補を作れませんでした");
  const recent = state.hanakoInstagramBuzzRecent || [];
  const recentStoryIds = recent.slice(0, 5).map((item) => item.story).filter(Boolean);
  const freshStories = hanakoInstagramBuzzStories.filter((story) => !recentStoryIds.includes(story.id));
  const story = pick(freshStories.length ? freshStories : hanakoInstagramBuzzStories);
  const candidates = Array.from({ length: 30 }, () => ({
    story: story.id, location: pick(locations), outfit: pick(outfits), hair: pick(hairs), pose: pick(poses), expression: pick(expressions), composition: pick(compositions),
  }));
  const similarity = (candidate, previous) => Object.keys(candidate).reduce((score, key) => score + (candidate[key] === previous[key] ? 1 : 0), 0);
  const chosen = candidates.sort((a, b) => recent.reduce((score, item, index) => score + similarity(a, item) * (recent.length - index), 0)
    - recent.reduce((score, item, index) => score + similarity(b, item) * (recent.length - index), 0))[0];
  chooseHanakoFourShotPlan("instagramIndoor");
  const set = (id, value) => { const input = document.querySelector(`#${id}`); if (input) input.value = value; };
  document.querySelector("#snsHanakoMode").checked = true;
  document.querySelector("#snsHanakoInstagramMode").checked = true;
  document.querySelector("#snsHanakoPhotobookMode").checked = false;
  document.querySelector("#snsHanakoThreadsMode").checked = false;
  set("snsLocationPreset", chosen.location);
  set("snsOutfitPreset", chosen.outfit);
  set("snsHairPreset", chosen.hair);
  set("snsPosePreset", chosen.pose);
  set("snsHanakoExpression", chosen.expression);
  set("snsCompositionPreset", chosen.composition);
  set("snsThreadsImageCount", "4");
  set("snsHanakoSensualLevel", "mishap");
  for (const id of ["snsVisualLocation", "snsOutfit", "snsHairStyle", "snsPose", "snsComposition", "snsLighting"]) set(id, "");
  activePlatform = "Instagram";
  document.querySelectorAll("#platformTabs button").forEach((button) => button.classList.toggle("active", button.dataset.platform === "Instagram"));
  state.hanakoInstagramBuzzRecent = [chosen, ...recent].slice(0, 24);
  state.socialCreativeProfile = { ...getSocialCreativeProfile(), hanakoInstagramMode: true, hanakoInstagramBuzzKawaiiMode: true, hanakoInstagramBuzzStory: story.id, hanakoInstagramOutingBuzzMode: false, hanakoInstagramOutingBuzzStory: "", hanakoThreadsMode: false, hanakoBuzzKawaiiMode: false };
  saveSocialCreativeProfile();
  renderHanakoPhotobookSettings();
  renderHanakoInstagramSettings();
  renderHanakoThreadsSettings();
  renderHanakoGasSettings();
  renderSocialConcepts();
  showToast(`「${story.label}」でインスタ向けバズかわ4枚を設定しました`);
}

function createHanakoInstagramOutingBuzz() {
  const available = (id, values) => {
    const options = new Set([...(document.querySelector(`#${id}`)?.options || [])].map((option) => option.value));
    return values.filter((value) => options.has(value));
  };
  const pick = (items) => items[Math.floor(Math.random() * items.length)];
  const recent = state.hanakoInstagramOutingRecent || [];
  const recentStoryIds = recent.slice(0, 5).map((item) => item.story).filter(Boolean);
  const freshStories = hanakoInstagramOutingStories.filter((story) => !recentStoryIds.includes(story.id));
  const story = pick(freshStories.length ? freshStories : hanakoInstagramOutingStories);
  const locations = available("snsLocationPreset", story.locations);
  const outfits = available("snsOutfitPreset", ["miniRibbonCardigan", "miniTurtleneckBoots", "miniTweedSet", "miniShirtKnit", "miniMonotone", "miniDenimJacket", "miniPoloSocks", "miniOffShoulder", "miniSweaterDress", "miniBlazer", "mini20IvoryBolero", "mini20PinkShirt", "mini20BlueKnit", "mini20RedCardigan", "mini20DenimLayer", "mini20GreenPolo", "mini20MintTweed", "mini20LavenderSet", "mini20GinghamJacket", "mini20Monochrome"]);
  const hairs = available("snsHairPreset", ["straight", "looseWave", "highPony", "halfup", "ribbonHalfup", "outerBob", "earTuck", "cuteHeartHalfUp", "cuteRibbonBraids", "cuteSideBun", "cuteFlippedLob"]);
  hairs.push(...available("snsHairPreset", ["longSwanWave", "longPearlBraid", "longScarfHalfUp", "longSideSweep"]));
  hairs.push(...available("snsHairPreset", ["twinLongBraid", "twinLongBubble", "twinLongSide"]));
  const poses = available("snsPosePreset", ["stepTowardCamera", "handsBackLean", "lookback", "bagStrapShy", "oneStepCloser", "jacketOnShoulder", "hairTouch", "gateTurnBack", "seatNextTap", "drinkOffer"]);
  const expressions = available("snsHanakoExpression", ["softEyeContact", "shySideSmile", "expectantGaze", "caughtLooking", "onlyYouSmile", "surpriseEyeContact", "praiseShy", "comeCloserEyes", "goodbyePause", "coyLookBackGrin"]);
  const compositions = available("snsCompositionPreset", ["face", "bust", "waist", "thigh", "full", "editorial", "influencerThreeQuarter", "influencerHighDiagonal", "influencerShoulderBack", "influencerWalkTracking"]);
  const lights = available("snsLightingPreset", story.lights);
  if (![locations, outfits, hairs, poses, expressions, compositions, lights].every((items) => items.length)) return showToast("お出かけバズかわ4枚の候補を作れませんでした");
  const candidates = Array.from({ length: 36 }, () => ({ story: story.id, location: pick(locations), outfit: pick(outfits), hair: pick(hairs), pose: pick(poses), expression: pick(expressions), composition: pick(compositions), lighting: pick(lights) }));
  const similarity = (candidate, previous) => Object.keys(candidate).reduce((score, key) => score + (candidate[key] === previous[key] ? 1 : 0), 0);
  const chosen = candidates.sort((a, b) => recent.reduce((score, item, index) => score + similarity(a, item) * (recent.length - index), 0) - recent.reduce((score, item, index) => score + similarity(b, item) * (recent.length - index), 0))[0];
  chooseHanakoFourShotPlan("instagramOuting");
  const set = (id, value) => { const input = document.querySelector(`#${id}`); if (input) input.value = value; };
  document.querySelector("#snsHanakoMode").checked = true;
  document.querySelector("#snsHanakoInstagramMode").checked = true;
  document.querySelector("#snsHanakoThreadsMode").checked = false;
  document.querySelector("#snsHanakoPhotobookMode").checked = false;
  activePlatform = "Instagram";
  document.querySelectorAll("#platformTabs button").forEach((button) => button.classList.toggle("active", button.dataset.platform === "Instagram"));
  set("snsScenePreset", "date");
  set("snsLocationPreset", chosen.location);
  set("snsOutfitPreset", chosen.outfit);
  set("snsHairPreset", chosen.hair);
  set("snsPosePreset", chosen.pose);
  set("snsHanakoExpression", chosen.expression);
  set("snsCompositionPreset", chosen.composition);
  set("snsLightingPreset", chosen.lighting);
  set("snsCarouselPreset", "story");
  set("snsThreadsImageCount", "4");
  set("snsHanakoSensualLevel", "mishap");
  for (const id of ["snsVisualLocation", "snsOutfit", "snsHairStyle", "snsPose", "snsComposition", "snsLighting"]) set(id, "");
  state.hanakoInstagramOutingRecent = [chosen, ...recent].slice(0, 24);
  state.socialCreativeProfile = { ...getSocialCreativeProfile(), hanakoInstagramMode: true, hanakoInstagramBuzzKawaiiMode: false, hanakoInstagramBuzzStory: "", hanakoInstagramOutingBuzzMode: true, hanakoInstagramOutingBuzzStory: story.id, hanakoThreadsMode: false, hanakoBuzzKawaiiMode: false };
  saveSocialCreativeProfile();
  renderHanakoPhotobookSettings();
  renderHanakoInstagramSettings();
  renderHanakoThreadsSettings();
  renderHanakoGasSettings();
  renderSocialConcepts();
  showToast(`「${story.label}」でお出かけバズかわ4枚を設定しました`);
}

function bindHanakoGasSettings() {
  Object.entries(hanakoGasFieldMap).forEach(([mirrorId, sourceId]) => {
    const mirror = document.querySelector(`#${mirrorId}`);
    const source = document.querySelector(`#${sourceId}`);
    if (!mirror || !source || mirror.dataset.bound) return;
    mirror.dataset.bound = "true";
    mirror.addEventListener("change", () => {
      const profile = getSocialCreativeProfile();
      const locations = profile.hanakoThreadsMode ? hanakoThreadsLocations : null;
      if (mirrorId === "hanakoGasLocation" && locations && !locations.includes(mirror.value)) mirror.value = "studioDaylight";
      source.value = mirror.value;
      saveSocialCreativeProfile();
      const abAxis = getSocialCreativeProfile().hanakoThreadsAbAxis;
      if (getSocialCreativeProfile().hanakoThreadsAbMode && hanakoThreadsAbFields[abAxis]?.source === sourceId) recommendHanakoThreadsAb();
    });
    if (mirror.tagName === "TEXTAREA") mirror.addEventListener("input", () => {
      source.value = mirror.value;
      saveSocialCreativeProfile();
    });
  });
  document.querySelector("#generateHanakoGasImage")?.addEventListener("click", () => {
    generateBothSocialGeminiPrompts(true, true);
    renderSocialGeminiProgress();
    document.querySelector("#snsGeminiTools")?.scrollIntoView({ behavior: "smooth", block: "start" });
    showToast("選択したGAS設定で画像と本文の指示を作りました");
  });
  document.querySelector("#applyHanakoTimeRecommendation")?.addEventListener("click", applyHanakoTimeRecommendation);
  renderHanakoGasSettings();
}

function getHanakoTimeRecommendation(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 10) return { label: "朝のやわらか投稿", detail: "起きたての空気と自然光で親近感を作る", idea: "reset", outfit: "pajamaCotton", pose: "windowDrink", composition: "waist", lighting: "morning", location: "homeWindow", expression: "morningSoft" };
  if (hour >= 10 && hour < 14) return { label: "昼の好感度投稿", detail: "明るい表情と清楚なコーデで軽やかに", idea: "fashion", outfit: "dateShirtDress", pose: "walk", composition: "full", lighting: "cafe", location: "cafe", expression: "bigsmile" };
  if (hour >= 14 && hour < 18) return { label: "午後のカフェ映え投稿", detail: "会話したくなる距離感と旬のインフルエンサーコーデ", idea: "fashion", outfit: "influencerCafe", pose: "cheekHands", composition: "editorial", lighting: "cafe", location: "cafeTerrace", expression: "softEyeContact" };
  if (hour >= 18 && hour < 22) return { label: "夕方〜夜の街歩き投稿", detail: "ゴールデンアワーと振り返りで保存したくなる一枚に", idea: "citywalk", outfit: "influencerJacket", pose: "lookback", composition: "full", lighting: "golden", location: "world", expression: "overShoulderSmile" };
  if (hour >= 22 || hour < 1) return { label: "夜の大人っぽ投稿", detail: "静かな余韻と間接照明で世界観を深める", idea: "piano", outfit: "influencerEvening", pose: "pianoTurn", composition: "editorial", lighting: "bar", location: "pianoBar", expression: "subtlesmile" };
  return { label: "深夜のリラックス投稿", detail: "無理に盛らず、眠る前の柔らかな空気を残す", idea: "reset", outfit: "pajamaSatin", pose: "supineRelax", composition: "waist", lighting: "warm", location: "homeBed", expression: "sleepy" };
}

function renderHanakoTimeRecommendation() {
  const recommendation = getHanakoTimeRecommendation();
  const title = document.querySelector("#snsHanakoTimeRecommendationTitle");
  const detail = document.querySelector("#snsHanakoTimeRecommendationDetail");
  if (title) title.textContent = recommendation.label;
  if (detail) detail.textContent = `${new Date().getHours()}時台｜${recommendation.detail}`;
}

function applyHanakoTimeRecommendation() {
  const recommendation = getHanakoTimeRecommendation();
  applyHanakoIdea(recommendation.idea);
  const selections = {
    snsOutfitPreset: recommendation.outfit,
    snsPosePreset: recommendation.pose,
    snsCompositionPreset: recommendation.composition,
    snsLightingPreset: recommendation.lighting,
    snsLocationPreset: recommendation.location,
    snsHanakoExpression: recommendation.expression,
  };
  Object.entries(selections).forEach(([id, value]) => {
    const select = document.querySelector(`#${id}`);
    if (select && [...select.options].some((option) => option.value === value)) select.value = value;
  });
  saveSocialCreativeProfile();
  renderHanakoExpressionControl();
  showToast(`現在時刻のおすすめ「${recommendation.label}」を反映しました`);
}

function renderHanakoExpressionControl() {
  const profile = getSocialCreativeProfile();
  const control = document.querySelector("#snsHanakoExpressionControl");
  const select = document.querySelector("#snsHanakoExpression");
  const hint = document.querySelector("#snsHanakoExpressionHint");
  if (control) control.hidden = !profile.hanakoMode;
  document.querySelector("#generator")?.classList.toggle("hanako-mode-active", Boolean(profile.hanakoMode));
  if (select && select.value !== profile.hanakoExpression) select.value = profile.hanakoExpression || "bashful";
  const expression = hanakoExpressionOptions[select?.value || profile.hanakoExpression] || hanakoExpressionOptions.bashful;
  if (hint) hint.textContent = `${expression.prompt}。`;
  renderHanakoIdeas();
  renderHanakoGasSettings();
}

function getSocialPrimarySubject() {
  if (getSocialCreativeProfile().hanakoMode) return {
    id: "hanako-lifestyle",
    name: "ハナの日常",
    category: "ライフスタイル",
    price: "",
    hook: "商品紹介ではなく、ハナの小さな発見と気分を主役にする",
    url: "",
    image: "",
    details: {},
  };
  return state.products.find((item) => item.id === selectedProduct.value) || state.products[0] || null;
}

const hanakoThreadsProfile = {
  handle: "@hanako47258",
  displayName: "ハナ｜着回しと日々のメモ",
  verifiedSampleSize: 4,
  sheetSampleSize: 23,
  targetLength: "23〜43文字（平均32字）",
  voice: "短い感情・宣言や時間・近況から始める。気取らない短文と心地よい改行で、余韻、絵文字、軽いユーモアのいずれかで柔らかく締める",
  themes: "つけ麺、旬の野菜、家業の八百屋、夜のピアノ、バーの空気、ファッション、街歩き、気分を整える時間、海外旅行、秘境",
  audience: "食・音楽・ファッションのある日常を楽しみ、自分らしい時間を大切にしたい人",
  visualStyle: "都会的で清潔感のあるライフスタイル写真。ネイビー、黒、白、生成り、深いグリーンを基調に、旬の野菜の色、バーの間接照明、ピアノの質感、海外旅行や洗練されたファッションを自然に組み合わせる",
};

function initializeHanakoDefaultMode() {
  if (state.hanakoDefaultVersion === 1) return;
  state.hanakoDefaultVersion = 1;
  state.socialCreativeProfile = {
    ...getSocialCreativeProfile(),
    characterRole: socialCreativeDefaults.characterRole,
    characterVoice: socialCreativeDefaults.characterVoice,
    safetyBoundary: socialCreativeDefaults.safetyBoundary,
    hanakoMode: true,
  };
  const currentValues = state.generatorSettings?.values || {};
  state.generatorSettings = {
    platform: "Threads",
    values: { ...currentValues, goalSelect: "reply", hookSelect: "auto", viralPatternSelect: "scenestory", toneSelect: "natural" },
  };
  activePlatform = "Threads";
  const checkbox = document.querySelector("#snsHanakoMode");
  if (checkbox) checkbox.checked = true;
  saveState();
  restoreGeneratorPreferences();
  populateSocialPatternStudio();
}

const socialConceptCatalog = [
  { id: "observation", type: "観察メモ", title: "使う場面から見えた小さな発見", reason: "商品を一つの主役として、細部や使いどころを等身大に伝えます。", pattern: "observation", scene: "trend", pose: "detail", composition: "detail", carousel: "review" },
  { id: "minilesson", type: "ミニ講座", title: "選ぶ前に知っておきたい3つの視点", reason: "保存したくなる知識に、商品を自然な実例として登場させます。", pattern: "minilesson", scene: "room", pose: "hold", composition: "sequence", carousel: "lesson" },
  { id: "scenestory", type: "場面ストーリー", title: "予定のある日の支度から始める", reason: "朝・通学・通勤・おでかけの一場面で、商品の役割を物語にします。", pattern: "scenestory", scene: "morning", pose: "walk", composition: "full", carousel: "story" },
  { id: "editorpick", type: "編集部推し", title: "今週の一品を深掘り", reason: "推す理由と確認ポイントを分け、煽らずに魅力を整理します。", pattern: "editorpick", scene: "cafe", pose: "hold", composition: "waist", carousel: "review" },
  { id: "mythbuster", type: "思い込み外し", title: "“似合わないかも”をほどく見方", reason: "よくある思い込みを、コーデや選び方の具体策へ変えます。", pattern: "mythbuster", scene: "season", pose: "mirror", composition: "full", carousel: "lesson" },
  { id: "trendbrief", type: "トレンド解説", title: "今っぽさを一点だけ取り入れる", reason: "流行の特徴と長く使うコツを、主役商品でわかりやすく見せます。", pattern: "trendbrief", scene: "trend", pose: "walk", composition: "wide", carousel: "trend" },
  { id: "comparison", type: "候補比較", title: "予定別に候補を選び分ける", reason: "複数の商品候補がある時だけ、勝ち負けではなく用途別に整理します。", pattern: "comparison", scene: "cafe", pose: "hold", composition: "sequence", carousel: "lesson", requiresMultiple: true },
];

function getSocialConceptCandidates() {
  const productCount = (state.products || []).filter((product) => product?.name).length;
  return socialConceptCatalog.filter((concept) => !concept.requiresMultiple || productCount >= 2);
}

function renderSocialConcepts(refresh = false) {
  const target = document.querySelector("#snsConceptCards");
  if (!target) return;
  const profile = getSocialCreativeProfile();
  const candidates = getSocialConceptCandidates();
  const offset = refresh ? ((state.socialConceptOffset || 0) + 1) % candidates.length : (state.socialConceptOffset || 0) % candidates.length;
  if (refresh) state.socialConceptOffset = offset;
  const ordered = [...candidates.slice(offset), ...candidates.slice(0, offset)];
  const goal = document.querySelector("#goalSelect")?.value || "save";
  const product = state.products.find((item) => item.id === selectedProduct?.value) || state.products[0];
  const goalPreferred = { save: "minilesson", room: "editorpick", reply: "scenestory", follow: "trendbrief" }[goal];
  const platformPreferred = product?.category === "ホテル・旅行" ? "scenestory" : (goalPreferred || (activePlatform === "Threads" ? "scenestory" : activePlatform === "X" ? "observation" : "editorpick"));
  const preferred = ordered.find((item) => item.id === platformPreferred);
  const visible = [preferred, ...ordered.filter((item) => item !== preferred)].filter(Boolean).slice(0, 3);
  target.innerHTML = visible.map((concept, index) => `<button type="button" class="sns-concept-card ${profile.selectedConcept === concept.id ? "selected" : ""}" data-sns-concept="${concept.id}"><span>${index === 0 ? "おすすめ · " : ""}${concept.type}</span><strong>${concept.title}</strong><small>${concept.reason}</small></button>`).join("");
  target.querySelectorAll("[data-sns-concept]").forEach((button) => button.addEventListener("click", () => applySocialConcept(button.dataset.snsConcept)));
  if (refresh) saveState();
}

function applySocialConcept(id) {
  const concept = getSocialConceptCandidates().find((item) => item.id === id);
  if (!concept) return;
  const setValue = (selector, value) => { const input = document.querySelector(selector); if (input && [...(input.options || [])].some((option) => option.value === value)) input.value = value; };
  setValue("#viralPatternSelect", concept.pattern);
  setValue("#snsScenePreset", concept.scene);
  setValue("#snsPosePreset", concept.pose);
  setValue("#snsCompositionPreset", concept.composition);
  setValue("#snsCarouselPreset", concept.carousel);
  state.socialCreativeProfile = { ...getSocialCreativeProfile(), selectedConcept: concept.id };
  saveSocialCreativeProfile();
  const selected = document.querySelector("#snsSelectedConcept");
  if (selected) selected.textContent = `選択中：${concept.type}「${concept.title}」｜${concept.reason}`;
  renderSocialConcepts();
  showToast(`「${concept.type}」を投稿設計へ反映しました`);
}

function toggleHanakoPostMode(enabled, notify = true) {
  state.socialCreativeProfile = { ...getSocialCreativeProfile(), hanakoMode: enabled };
  if (enabled) {
    activePlatform = "Threads";
    document.querySelectorAll("#platformTabs button").forEach((button) => button.classList.toggle("active", button.dataset.platform === "Threads"));
    const setValue = (id, value) => { const input = document.querySelector(`#${id}`); if (input && [...(input.options || [])].some((option) => option.value === value)) input.value = value; };
    setValue("goalSelect", "reply");
    setValue("hookSelect", "auto");
    setValue("viralPatternSelect", "scenestory");
    setValue("toneSelect", "natural");
    setValue("snsScenePreset", "auto");
    setValue("snsPosePreset", "walk");
    setValue("snsCompositionPreset", "sequence");
    setValue("snsLightingPreset", "golden");
    setValue("snsCarouselPreset", "story");
    const count = document.querySelector("#snsThreadsImageCount");
    if (count) count.value = "4";
    renderAngleOptions();
  }
  saveSocialCreativeProfile();
  renderHanakoExpressionControl();
  renderSocialConcepts();
  if (notify) showToast(enabled ? "ハナ投稿モードを有効にしました" : "通常のSNS投稿モードに戻しました");
}

function getSocialCreativeProfile() {
  const saved = state.socialCreativeProfile || {};
  const migratedSensualLevel = saved.hanakoSensualLevel || (saved.hanakoSensualMode ? "standard" : "off");
  return { ...socialCreativeDefaults, ...saved, hanakoSensualLevel: migratedSensualLevel };
}

function populateSocialPatternStudio() {
  const profile = getSocialCreativeProfile();
  const fields = {
    snsCharacterRole: "characterRole",
    snsCharacterVoice: "characterVoice",
    snsSafetyBoundary: "safetyBoundary",
    snsSceneTheme: "sceneTheme",
    snsOutfit: "outfit",
    snsHairStyle: "hairStyle",
    snsPose: "pose",
    snsComposition: "composition",
    snsLighting: "lighting",
    snsVisualLocation: "location",
    snsThreadsImageCount: "threadsImageCount",
    snsCreativeExtra: "extra",
    snsScenePreset: "scenePreset",
    snsOutfitPreset: "outfitPreset",
    snsHairPreset: "hairPreset",
    snsPosePreset: "posePreset",
    snsCompositionPreset: "compositionPreset",
    snsLightingPreset: "lightingPreset",
    snsLocationPreset: "locationPreset",
    snsCarouselPreset: "carouselPreset",
    snsHanakoExpression: "hanakoExpression",
  };
  Object.entries(fields).forEach(([id, key]) => {
    const input = document.querySelector(`#${id}`);
    if (input) input.value = profile[key] ?? "";
  });
  const hanakoMode = document.querySelector("#snsHanakoMode");
  if (hanakoMode) hanakoMode.checked = Boolean(profile.hanakoMode);
  const sensualLevel = document.querySelector("#snsHanakoSensualLevel");
  if (sensualLevel) sensualLevel.value = profile.hanakoSensualLevel || "off";
  renderHanakoPhotobookSettings();
  renderHanakoInstagramSettings();
  renderHanakoThreadsSettings();
  renderHanakoExpressionControl();
  renderSocialPatternAnalysis();
  renderSocialConcepts();
  const concept = socialConceptCatalog.find((item) => item.id === profile.selectedConcept);
  const selected = document.querySelector("#snsSelectedConcept");
  if (selected && concept) selected.textContent = `選択中：${concept.type}「${concept.title}」｜${concept.reason}`;
}

function saveSocialCreativeProfile() {
  const value = (id) => document.querySelector(`#${id}`)?.value.trim() || "";
  const instagramMode = Boolean(document.querySelector("#snsHanakoInstagramMode")?.checked);
  const instagramBuzzKawaiiMode = instagramMode && Boolean(getSocialCreativeProfile().hanakoInstagramBuzzKawaiiMode);
  const instagramOutingBuzzMode = instagramMode && Boolean(getSocialCreativeProfile().hanakoInstagramOutingBuzzMode);
  const instagramFourShotMode = instagramBuzzKawaiiMode || instagramOutingBuzzMode;
  const threadsMode = Boolean(document.querySelector("#snsHanakoThreadsMode")?.checked);
  const threadsAbMode = threadsMode && Boolean(document.querySelector("#snsHanakoThreadsAbMode")?.checked);
  const grocerStoryMode = threadsMode && !threadsAbMode && Boolean(getSocialCreativeProfile().hanakoGrocerStoryMode);
  if (instagramMode || threadsMode) {
    const location = document.querySelector("#snsLocationPreset");
    if (threadsMode && location && !hanakoThreadsLocations.includes(location.value)) location.value = "studioDaylight";
    const abLayout = getHanakoThreadsAbLayout(value("snsHanakoThreadsAbAxis") || "outfit", value("snsHanakoThreadsAbLayout") || "auto");
    const selectedThreadsCount = [2, 3, 4, 8].includes(Number(value("snsHanakoThreadsCount"))) ? Number(value("snsHanakoThreadsCount")) : 3;
    for (const [id, fixed] of [["snsThreadsImageCount", threadsAbMode ? "2" : instagramMode ? (instagramFourShotMode ? "4" : "3") : grocerStoryMode ? "8" : String(selectedThreadsCount)], ["snsHanakoSensualLevel", instagramMode ? "mishap" : "off"]]) {
      const input = document.querySelector(`#${id}`);
      if (input) input.value = fixed;
    }
    const freeLocation = document.querySelector("#snsVisualLocation");
    if (threadsMode && freeLocation) freeLocation.value = "";
  }
  state.socialCreativeProfile = {
    characterRole: value("snsCharacterRole"),
    characterVoice: value("snsCharacterVoice"),
    safetyBoundary: value("snsSafetyBoundary"),
    sceneTheme: value("snsSceneTheme"),
    outfit: value("snsOutfit"),
    hairStyle: value("snsHairStyle"),
    pose: value("snsPose"),
    composition: value("snsComposition"),
    lighting: value("snsLighting"),
    location: value("snsVisualLocation"),
    threadsImageCount: Number(value("snsThreadsImageCount") || 4),
    extra: value("snsCreativeExtra"),
    scenePreset: value("snsScenePreset") || "auto",
    outfitPreset: value("snsOutfitPreset") || "auto",
    hairPreset: value("snsHairPreset") || "keep",
    posePreset: value("snsPosePreset") || "auto",
    compositionPreset: value("snsCompositionPreset") || "auto",
    lightingPreset: value("snsLightingPreset") || "auto",
    locationPreset: value("snsLocationPreset") || "world",
    carouselPreset: value("snsCarouselPreset") || "story",
    selectedConcept: getSocialCreativeProfile().selectedConcept || "",
    hanakoMode: Boolean(document.querySelector("#snsHanakoMode")?.checked),
    hanakoExpression: value("snsHanakoExpression") || "bashful",
    hanakoSensualLevel: value("snsHanakoSensualLevel") || "off",
    hanakoPhotobookMode: Boolean(document.querySelector("#snsHanakoPhotobookMode")?.checked),
    hanakoInstagramMode: instagramMode,
    hanakoFourShotPlans: getSocialCreativeProfile().hanakoFourShotPlans || {},
    hanakoInstagramBuzzKawaiiMode: instagramBuzzKawaiiMode,
    hanakoInstagramBuzzStory: instagramBuzzKawaiiMode ? getSocialCreativeProfile().hanakoInstagramBuzzStory : "",
    hanakoInstagramOutingBuzzMode: instagramOutingBuzzMode,
    hanakoInstagramOutingBuzzStory: instagramOutingBuzzMode ? getSocialCreativeProfile().hanakoInstagramOutingBuzzStory : "",
    hanakoThreadsMode: threadsMode,
    hanakoBuzzKawaiiMode: threadsMode && !threadsAbMode && Boolean(getSocialCreativeProfile().hanakoBuzzKawaiiMode),
    hanakoBuzzKawaiiTheme: threadsMode && !threadsAbMode ? getSocialCreativeProfile().hanakoBuzzKawaiiTheme : "",
    hanakoGrocerStoryMode: grocerStoryMode,
    hanakoGrocerStory: grocerStoryMode ? getSocialCreativeProfile().hanakoGrocerStory : "",
    hanakoThreadsAbMode: threadsAbMode,
    hanakoThreadsAbAxis: value("snsHanakoThreadsAbAxis") || "outfit",
    hanakoThreadsAbB: value("snsHanakoThreadsAbB"),
    hanakoThreadsAbLayout: value("snsHanakoThreadsAbLayout") || "auto",
    hanakoPhotobookTheme: value("snsHanakoPhotobookTheme") || "softMorning",
    hanakoPhotobookCount: Math.max(8, Math.min(30, Number(value("snsHanakoPhotobookCount") || 12))),
    hanakoPhotobookBrief: value("snsHanakoPhotobookBrief").slice(0, 1200),
    hanakoIdea: getSocialCreativeProfile().hanakoIdea || "vegetable",
  };
  saveState();
  markSocialGeminiPromptStale();
}

function parseSocialDelimitedText(text) {
  const delimiter = String(text || "").split("\n", 1)[0].includes("\t") ? "\t" : ",";
  const rows = [];
  let row = [];
  let value = "";
  let quoted = false;
  const source = String(text || "").replace(/^\uFEFF/, "");
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (char === '"' && quoted && source[index + 1] === '"') {
      value += '"';
      index += 1;
    } else if (char === '"') quoted = !quoted;
    else if (char === delimiter && !quoted) {
      row.push(value.trim());
      value = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && source[index + 1] === "\n") index += 1;
      row.push(value.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      value = "";
    } else value += char;
  }
  row.push(value.trim());
  if (row.some(Boolean)) rows.push(row);
  if (rows.length < 2) return [];
  const headers = rows[0].map((item) => item.replace(/\s+/g, ""));
  return rows.slice(1).map((items) => Object.fromEntries(headers.map((header, index) => [header, items[index] || ""])));
}

function analyzeSocialPatternPosts(posts) {
  const countMap = (values) => values.filter(Boolean).reduce((map, item) => ((map[item] = (map[item] || 0) + 1), map), {});
  const top = (map, limit = 5) => Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, limit);
  const number = (value) => Number(String(value || 0).replace(/[,，]/g, "")) || 0;
  const normalized = posts.map((post, index) => {
    const body = post.本文 || post.body || "";
    const reactions = number(post.いいね || post.likes) + number(post.コメント || post.comments) + number(post.リポスト || post.reposts) + number(post.シェア || post.shares);
    return {
      id: `${Date.now()}-${index}`,
      platform: post.媒体 || post.platform || "未設定",
      date: post.投稿日 || post.date || "",
      body,
      hashtags: post.ハッシュタグ || post.hashtags || "",
      media: post.メディア種別 || post.media || "未設定",
      url: post.投稿URL || post.url || "",
      likes: number(post.いいね || post.likes),
      comments: number(post.コメント || post.comments),
      reposts: number(post.リポスト || post.reposts),
      shares: number(post.シェア || post.shares),
      theme: post.画像テーマ || post.theme || "その他",
      memo: post.メモ || post.memo || "",
      reactions,
    };
  }).filter((post) => post.body || post.theme);
  const total = normalized.length || 1;
  const emojiCount = normalized.reduce((sum, post) => sum + ((post.body.match(/\p{Extended_Pictographic}/gu) || []).length), 0);
  const reactions = normalized.reduce((sum, post) => sum + post.reactions, 0);
  const themes = top(countMap(normalized.flatMap((post) => post.theme.split(/[・、,/]/).map((item) => item.trim()))), 8);
  const platforms = top(countMap(normalized.map((post) => post.platform)), 5);
  const media = top(countMap(normalized.map((post) => post.media)), 5);
  const topPosts = [...normalized].sort((a, b) => b.reactions - a.reactions).slice(0, 5);
  return {
    sampleSize: normalized.length,
    averageLength: Math.round(normalized.reduce((sum, post) => sum + post.body.length, 0) / total),
    averageEmoji: Math.round((emojiCount / total) * 10) / 10,
    averageReactions: Math.round(reactions / total),
    themes,
    platforms,
    media,
    topPosts,
    posts: normalized.slice(0, 500),
  };
}

async function importSocialPatternCsv(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const rows = parseSocialDelimitedText(await file.text());
  if (!rows.length) return showToast("投稿データを読み取れませんでした");
  const completedRows = rows.filter((post) => String(post.本文 || post.body || post.画像テーマ || post.theme || "").trim());
  if (!completedRows.length) return showToast("本文または画像テーマを入力した投稿がありません");
  const threadsRows = completedRows.filter((post) => /threads/i.test(String(post.媒体 || post.platform || "")));
  const trainingRows = (threadsRows.length ? threadsRows : completedRows)
    .map((post, index) => ({ post, index, time: Date.parse(post.投稿日 || post.date || "") || 0 }))
    .sort((a, b) => b.time - a.time || a.index - b.index)
    .slice(0, 20)
    .map((item) => item.post);
  const analysis = analyzeSocialPatternPosts(trainingRows);
  state.socialPatternPosts = analysis.posts;
  state.socialPatternAnalysis = { ...analysis, posts: undefined, importedAt: new Date().toISOString(), fileName: file.name, isThreadsTraining: Boolean(threadsRows.length), targetSize: 20 };
  saveState();
  renderSocialPatternAnalysis();
  markSocialGeminiPromptStale();
  showToast(analysis.sampleSize >= 20 ? "最新20件でハナ投稿モードを再学習しました" : `${analysis.sampleSize}件を分析しました。あと${20 - analysis.sampleSize}件で20件学習です`);
}

function downloadHanakoCsvTemplate() {
  const headers = ["媒体", "投稿日", "本文", "ハッシュタグ", "メディア種別", "投稿URL", "いいね", "コメント", "リポスト", "シェア", "画像テーマ", "メモ"];
  const rows = Array.from({ length: 20 }, (_, index) => ["Threads", "", "", "", "画像", "", "", "", "", "", "", `最新${index + 1}件目`]);
  const escape = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const csv = `\uFEFF${[headers, ...rows].map((row) => row.map(escape).join(",")).join("\r\n")}`;
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "hanako_threads_latest20_template.csv";
  link.click();
  URL.revokeObjectURL(url);
  showToast("最新20件用CSVテンプレートを保存しました");
}

function renderSocialPatternAnalysis() {
  const target = document.querySelector("#snsPatternAnalysisSummary");
  const hanakoStatus = document.querySelector("#snsHanakoLearningStatus");
  if (!target) return;
  const analysis = state.socialPatternAnalysis || {};
  if (!analysis.sampleSize) {
    target.textContent = "過去投稿CSVを読み込むと、文量・テーマ・反応上位の型を投稿生成へ反映します。";
    if (hanakoStatus) hanakoStatus.textContent = "ハナ投稿モードの再学習：0 / 20件";
    return;
  }
  const themes = (analysis.themes || []).slice(0, 3).map(([name, count]) => `${name}(${count})`).join("、");
  target.textContent = `${analysis.sampleSize}件を分析｜平均${analysis.averageLength}字｜平均反応${analysis.averageReactions}件｜上位テーマ ${themes || "未分類"}`;
  if (hanakoStatus) {
    const learned = Math.min(analysis.sampleSize || 0, 20);
    hanakoStatus.textContent = learned >= 20
      ? `ハナ投稿モードの再学習：20 / 20件 完了｜${analysis.fileName || "CSV"}`
      : `ハナ投稿モードの再学習：${learned} / 20件｜あと${20 - learned}件`;
  }
}

function bindSocialPatternStudio() {
  populateSocialPatternStudio();
  bindHanakoGasSettings();
  document.querySelector("#snsPatternCsvFile")?.addEventListener("change", importSocialPatternCsv);
  ["snsCharacterRole", "snsCharacterVoice", "snsSafetyBoundary", "snsSceneTheme", "snsOutfit", "snsHairStyle", "snsPose", "snsComposition", "snsLighting", "snsVisualLocation", "snsThreadsImageCount", "snsCreativeExtra", "snsScenePreset", "snsOutfitPreset", "snsHairPreset", "snsPosePreset", "snsCompositionPreset", "snsLightingPreset", "snsLocationPreset", "snsCarouselPreset", "snsHanakoExpression"].forEach((id) => {
    document.querySelector(`#${id}`)?.addEventListener("change", saveSocialCreativeProfile);
  });
  document.querySelector("#refreshSnsConcepts")?.addEventListener("click", () => renderSocialConcepts(true));
  document.querySelector("#snsHanakoMode")?.addEventListener("change", (event) => toggleHanakoPostMode(event.currentTarget.checked));
  document.querySelector("#snsHanakoExpression")?.addEventListener("change", renderHanakoExpressionControl);
  document.querySelector("#snsHanakoSensualLevel")?.addEventListener("change", saveSocialCreativeProfile);
  document.querySelector("#snsHanakoPhotobookMode")?.addEventListener("change", () => {
    if (document.querySelector("#snsHanakoPhotobookMode")?.checked) {
      document.querySelector("#snsHanakoInstagramMode").checked = false;
      document.querySelector("#snsHanakoThreadsMode").checked = false;
    }
    saveSocialCreativeProfile();
    renderHanakoPhotobookSettings();
    renderHanakoInstagramSettings();
    renderHanakoThreadsSettings();
  });
  document.querySelector("#snsHanakoInstagramMode")?.addEventListener("change", (event) => {
    if (event.currentTarget.checked) {
      document.querySelector("#snsHanakoPhotobookMode").checked = false;
      document.querySelector("#snsHanakoThreadsMode").checked = false;
      activePlatform = "Instagram";
      document.querySelectorAll("#platformTabs button").forEach((button) => button.classList.toggle("active", button.dataset.platform === "Instagram"));
      recommendHanakoInstagram();
    } else saveSocialCreativeProfile();
    renderHanakoPhotobookSettings();
    renderHanakoInstagramSettings();
    renderHanakoThreadsSettings();
  });
  document.querySelector("#snsHanakoThreadsMode")?.addEventListener("change", (event) => {
    if (event.currentTarget.checked) {
      document.querySelector("#snsHanakoPhotobookMode").checked = false;
      document.querySelector("#snsHanakoInstagramMode").checked = false;
      activePlatform = "Threads";
      document.querySelectorAll("#platformTabs button").forEach((button) => button.classList.toggle("active", button.dataset.platform === "Threads"));
      recommendHanakoThreads();
    } else saveSocialCreativeProfile();
    renderHanakoPhotobookSettings();
    renderHanakoInstagramSettings();
    renderHanakoThreadsSettings();
  });
  document.querySelector("#rerollHanakoInstagram")?.addEventListener("click", recommendHanakoInstagram);
  document.querySelector("#createHanakoInstagramBuzzKawaii")?.addEventListener("click", createHanakoInstagramBuzzKawaii);
  document.querySelector("#createHanakoInstagramOutingBuzz")?.addEventListener("click", createHanakoInstagramOutingBuzz);
  document.querySelector("#rerollHanakoThreads")?.addEventListener("click", () => {
    if (getSocialCreativeProfile().hanakoThreadsAbMode) recommendHanakoThreadsAb({ rerollA: true });
    else recommendHanakoThreads();
  });
  document.querySelector("#createHanakoBuzzKawaii")?.addEventListener("click", createHanakoBuzzKawaii);
  document.querySelector("#createHanakoGrocerStory")?.addEventListener("click", createHanakoGrocerStory);
  document.querySelector("#snsHanakoThreadsAbMode")?.addEventListener("change", (event) => {
    saveSocialCreativeProfile();
    if (event.currentTarget.checked) recommendHanakoThreadsAb({ rerollA: true });
    renderHanakoThreadsSettings();
  });
  document.querySelector("#snsHanakoThreadsAbAxis")?.addEventListener("change", () => recommendHanakoThreadsAb({ rerollA: true }));
  document.querySelector("#snsHanakoThreadsAbB")?.addEventListener("change", saveSocialCreativeProfile);
  document.querySelector("#snsHanakoThreadsCount")?.addEventListener("change", (event) => {
    document.querySelector("#snsThreadsImageCount").value = event.currentTarget.value;
    if (Number(event.currentTarget.value) !== 4) state.socialCreativeProfile = { ...getSocialCreativeProfile(), hanakoBuzzKawaiiMode: false, hanakoBuzzKawaiiTheme: "" };
    if (Number(event.currentTarget.value) !== 8) state.socialCreativeProfile = { ...getSocialCreativeProfile(), hanakoGrocerStoryMode: false, hanakoGrocerStory: "" };
    saveSocialCreativeProfile();
    renderHanakoThreadsSettings();
  });
  document.querySelector("#rerollHanakoThreadsAb")?.addEventListener("click", () => recommendHanakoThreadsAb({ rerollA: true }));
  Object.values(hanakoThreadsAbFields).forEach(({ source }) => document.querySelector(`#${source}`)?.addEventListener("change", () => {
    if (getSocialCreativeProfile().hanakoThreadsAbMode && hanakoThreadsAbFields[getSocialCreativeProfile().hanakoThreadsAbAxis]?.source === source) recommendHanakoThreadsAb();
  }));
  document.querySelector("#snsLocationPreset")?.addEventListener("change", (event) => {
    const profile = getSocialCreativeProfile();
    const locations = profile.hanakoThreadsMode ? hanakoThreadsLocations : null;
    if (locations && !locations.includes(event.currentTarget.value)) {
      event.currentTarget.value = "studioDaylight";
      saveSocialCreativeProfile();
    }
    renderHanakoGasSettings();
  });
  ["snsHanakoPhotobookTheme", "snsHanakoPhotobookCount"].forEach((id) => document.querySelector(`#${id}`)?.addEventListener("change", saveSocialCreativeProfile));
  document.querySelector("#snsHanakoPhotobookBrief")?.addEventListener("input", saveSocialCreativeProfile);
  document.querySelector("#refreshHanakoIdeas")?.addEventListener("click", () => renderHanakoIdeas(true));
  document.querySelector("#downloadHanakoCsvTemplate")?.addEventListener("click", downloadHanakoCsvTemplate);
}

function bindActions() {
  profileText.addEventListener("input", saveState);
  bindInstallButton();
  bindProductImporter();
  bindOpsActions();

  document.querySelector("#copyProfile").addEventListener("click", () => copyText(profileText.value));
  document.querySelector("#resetProfile").addEventListener("click", () => {
    profileText.value = defaultProfile;
    saveState();
    showToast("推奨プロフィールに戻しました");
  });

  document.querySelectorAll("#platformTabs button").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("#platformTabs button").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      activePlatform = button.dataset.platform;
      renderAngleOptions();
      renderLearningHint();
      renderSocialConcepts();
      renderSocialGeminiProductPreview();
      saveGeneratorPreferences();
      markSocialGeminiPromptStale();
    });
  });
  selectedProduct.addEventListener("change", () => {
    const product = state.products.find((item) => item.id === selectedProduct.value);
    applyRecommendedSnsDefaults(product);
    renderSocialConcepts();
  });
  bindSocialDirectProductImport();
  bindSocialPatternStudio();

  document.querySelector("#audienceSelect")?.addEventListener("change", (event) => {
    event.currentTarget.dataset.socialAutoAudience = event.currentTarget.value === "auto" ? "true" : "false";
    markSocialGeminiPromptStale();
  });
  document.querySelector("#optimizationSelect").addEventListener("change", renderLearningHint);
  document.querySelector("#goalSelect")?.addEventListener("change", () => renderSocialConcepts());

  document.querySelector("#generatePost").addEventListener("click", () => generateEditorialPost(false));
  document.querySelector("#generateVariation").addEventListener("click", () => generateEditorialPost(true));
  document.querySelector("#generateThree").addEventListener("click", generateThreeEditorialPosts);
  document.querySelector("#sendSocialGeminiImage")?.addEventListener("click", shareSocialReferenceToGemini);
  document.querySelector("#snsHanakoShotIndex")?.addEventListener("change", () => generateBothSocialGeminiPrompts(true, false));
  document.querySelector("#sendSocialGeminiCopy")?.addEventListener("click", () => sendSocialGeminiToGemini("copy"));
  document.querySelector("#snsCoordPhotoLibrary")?.addEventListener("click", handleCoordinatePhotoLibraryClick);
  document.querySelector("#goToHomePhotoLibrary")?.addEventListener("click", () => {
    activateView("brief");
    window.setTimeout(() => document.querySelector("#homePhotoLibraryTitle")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  });
  document.querySelector("#goToSocialGemini")?.addEventListener("click", () => {
    generateBothSocialGeminiPrompts(true);
    renderSocialGeminiProgress();
    document.querySelector("#snsGeminiTools")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.querySelector("#copySocialGeminiImagePrompt")?.addEventListener("click", () => copyText(snsGeminiPrompt?.value || ""));
  document.querySelector("#copySocialGeminiCopyPrompt")?.addEventListener("click", () => copyText(snsGeminiCopyPrompt?.value || ""));
  document.querySelector("#openSocialGeminiImage")?.addEventListener("click", shareSocialReferenceToGemini);
  document.querySelector("#openSocialGeminiCopy")?.addEventListener("click", () => copyAndOpenSocialGemini("copy"));
  document.querySelector("#snsRefreshReferenceBoard")?.addEventListener("click", async () => {
    const generated = generateBothSocialGeminiPrompts(true, false);
    if (!generated) return;
    const prepared = await prepareSocialReferenceBoard();
    showToast(prepared ? "SNS画像ボードを再作成しました" : "SNS画像ボードを作れませんでした");
  });
  document.querySelector("#snsDownloadReferenceBoard")?.addEventListener("click", downloadSocialReferenceBoard);
  document.querySelector("#snsGeneratedImage")?.addEventListener("change", previewSocialGeminiImage);
  document.querySelector("#snsGeminiResult")?.addEventListener("input", renderSocialGeminiProgress);
  document.querySelector("#applySocialGeminiCopy")?.addEventListener("click", applySocialGeminiCopy);
  document.querySelector("#downloadSocialGeminiImage")?.addEventListener("click", downloadSocialGeminiImage);
  bindSocialHanakoTeacher();
  document.querySelector("#generator")?.addEventListener("change", (event) => {
    if (!event.target?.closest?.(".sns-gemini-tools")) saveGeneratorPreferences();
    markSocialGeminiPromptStale(event);
  });
  window.addEventListener("focus", handleSocialGeminiReturn);
  postOutput.addEventListener("input", () => renderChecks(postOutput.value));

  document.querySelector("#copyPost").addEventListener("click", () => copyText(postOutput.value));
  document.querySelector("#publishPost").addEventListener("click", publishGeneratedPost);
  document.querySelector("#refreshConnections").addEventListener("click", refreshSocialConnections);
  bindRoomActions();
  bindCoordinateActions();

  document.querySelector("#saveDraft").addEventListener("click", () => {
    if (!postOutput.value.trim()) return showToast("投稿を生成してください");
    state.drafts.unshift({
      id: createId(),
      platform: activePlatform,
      copy: postOutput.value,
      pattern: lastGenerationContext?.viralPattern || "",
      goal: lastGenerationContext?.goal || "",
      createdAt: new Date().toISOString(),
    });
    saveState();
    showToast("下書きを保存しました");
  });

  document.querySelector("#scheduleTomorrow").addEventListener("click", () => {
    if (!postOutput.value.trim()) return showToast("投稿を生成してください");
    const date = new Date();
    date.setDate(date.getDate() + 1);
    state.calendar.unshift({
      id: createId(),
      date: date.toISOString().slice(0, 10),
      platform: activePlatform,
      copy: postOutput.value,
      done: false,
    });
    saveState();
    renderCalendar();
    showToast("明日のカレンダーに追加しました");
  });

  document.querySelector("#clearCalendar").addEventListener("click", () => {
    state.calendar = state.calendar.filter((item) => !item.done);
    saveState();
    renderCalendar();
    showToast("完了済みを整理しました");
  });

  document.querySelector("#exportBtn").addEventListener("click", () => {
    exportData();
    document.querySelector("#dataMenu")?.removeAttribute("open");
  });
  document.querySelector("#importInput").addEventListener("change", async (event) => {
    await importData(event);
    document.querySelector("#dataMenu")?.removeAttribute("open");
  });
  document.addEventListener("click", (event) => {
    const dataMenu = document.querySelector("#dataMenu");
    if (dataMenu?.open && !dataMenu.contains(event.target)) dataMenu.removeAttribute("open");
  });
}

function bindProductImporter() {
  const importUrl = document.querySelector("#productImportUrl");
  const importBtn = document.querySelector("#importProductBtn");
  const searchQuery = document.querySelector("#productSearchQuery");
  const searchBtn = document.querySelector("#searchProductBtn");
  bindOwnRoomPostedImporter();
  if (!importUrl || !importBtn) return;

  const importProduct = async () => {
    const url = normalizeRakutenImportUrl(importUrl.value);
    if (!url) {
      showProductImportStatus("楽天ROOM、楽天市場、楽天トラベルのURLを入力してください", true);
      importUrl.focus();
      return;
    }

    if (!cloudSync.configured) {
      showProductImportStatus("クラウド接続が未設定です", true);
      return;
    }

    if (!cloudSync.signedIn) {
      showProductImportStatus("先に画面上部の「同期」からログインしてください", true);
      return;
    }

    const originalLabel = importBtn.textContent;
    importBtn.disabled = true;
    importBtn.textContent = "取得中...";
    showProductImportStatus("楽天の商品・宿泊施設情報を確認しています");

    try {
      const product = await fetchRakutenProduct(url);
      fillProductForm(product, url);
      showProductImportStatus(product.category === "ホテル・旅行"
        ? "宿泊施設情報を入力しました。内容を確認して「追加」を押してください"
        : "商品情報を入力しました。内容を確認して「追加」を押してください");
    } catch (error) {
      showProductImportStatus(error.message || "商品情報を取得できませんでした", true);
    } finally {
      importBtn.disabled = false;
      importBtn.textContent = originalLabel;
    }
  };

  importBtn.addEventListener("click", importProduct);
  importUrl.addEventListener("paste", () => window.setTimeout(importProduct, 0));
  importUrl.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      importProduct();
    }
  });

  const searchProducts = async () => {
    const query = searchQuery?.value.trim();
    if (!query) {
      showProductImportStatus("検索したい商品名を入力してください", true);
      searchQuery?.focus();
      return;
    }

    if (!cloudSync.configured) {
      showProductImportStatus("クラウド接続が未設定です", true);
      return;
    }

    if (!cloudSync.signedIn) {
      showProductImportStatus("先に画面上部の「同期」からログインしてください", true);
      return;
    }

    const originalLabel = searchBtn.textContent;
    searchBtn.disabled = true;
    searchBtn.textContent = "検索中...";
    showProductImportStatus("楽天市場から候補を探しています");

    try {
      const results = await fetchRakutenProductSearch(query);
      renderProductSearchResults(results);
      showProductImportStatus(results.length
        ? "候補を表示しました。登録したい商品を選んでください"
        : "候補が見つかりませんでした。キーワードを少し変えてください", !results.length);
    } catch (error) {
      showProductImportStatus(error.message || "商品検索に失敗しました", true);
      renderProductSearchResults([]);
      if (error.rakutenCode === "RAKUTEN_SEARCH_UNAVAILABLE" || isRakutenQuotaError(error) || isRakutenImportNetworkError(error)) {
        const link = document.createElement("a");
        link.href = "https://search.rakuten.co.jp/search/mall/" + encodeURIComponent(query) + "/";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "楽天市場でこのキーワードを検索 ↗";
        link.style.cssText = "display:inline-flex;align-items:center;min-height:44px;text-decoration:underline";
        document.querySelector("#productImportStatus")?.append(document.createElement("br"), link);
      }
    } finally {
      searchBtn.disabled = false;
      searchBtn.textContent = originalLabel;
    }
  };

  searchBtn?.addEventListener("click", searchProducts);
  searchQuery?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      searchProducts();
    }
  });
}

function bindOwnRoomPostedImporter() {
  const roomUrl = document.querySelector("#ownRoomUrl");
  const openButton = document.querySelector("#openOwnRoomUrl");
  const pasteInput = document.querySelector("#ownRoomPostedPaste");
  const importButton = document.querySelector("#importOwnRoomPosted");
  const clearButton = document.querySelector("#clearOwnRoomPosted");
  if (!roomUrl || roomUrl.dataset.bound) return;
  roomUrl.dataset.bound = "true";
  roomUrl.value = state.ownRoomUrl || "";
  roomUrl.addEventListener("input", () => {
    state.ownRoomUrl = roomUrl.value.trim();
    saveState();
  });
  openButton?.addEventListener("click", () => {
    const url = safeHttpUrl(roomUrl.value.trim() || state.ownRoomUrl || "https://room.rakuten.co.jp/");
    window.open(url, "_blank", "noopener");
    showOwnRoomPostedStatus("開いたROOMの商品リンクやページ本文をコピーして、下の欄に貼り付けてください");
  });
  importButton?.addEventListener("click", () => importOwnRoomPostedItems(pasteInput?.value || ""));
  pasteInput?.addEventListener("paste", () => {
    window.setTimeout(() => {
      if ((pasteInput.value.match(/https?:\/\/|itemcode=|[a-z0-9_-]+:[0-9][a-z0-9_-]+/gi) || []).length >= 1) {
        showOwnRoomPostedStatus("貼り付けを確認しました。「掲載済みリストを作る」を押すと除外対象に入ります。");
      }
    }, 0);
  });
  clearButton?.addEventListener("click", () => {
    state.ownRoomPostedItems = [];
    saveState();
    renderOwnRoomPostedPanel();
    renderProducts();
    renderDailySelection();
    showOwnRoomPostedStatus("掲載済みリストをクリアしました");
  });
}

async function fetchRakutenProduct(url, signal) {
  const token = await cloudSync.getAccessToken();
  let response;
  try {
    response = await fetch(`${cloudSync.url}/functions/v1/rakuten-product-import`, {
      method: "POST",
      headers: {
        apikey: cloudSync.key,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ url }),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw createRakutenImportError("商品取得サーバーに接続できませんでした。通信環境を確認してください。", "SYNC_CORS", error);
  }

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const code = response.status === 404 ? "SYNC_API_404" : `SYNC_HTTP_${response.status}`;
    throw createRakutenImportError(body.error || "楽天の商品情報を取得できませんでした", code);
  }
  return body;
}

async function fetchRakutenProductSearch(query, signal, coordinateBudget = false) {
  const token = await cloudSync.getAccessToken();
  let response;
  try {
    response = await fetch(`${cloudSync.url}/functions/v1/rakuten-product-import`, {
      method: "POST",
      headers: {
        apikey: cloudSync.key,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(coordinateBudget ? { query, coordinateBudget } : { query }),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw createRakutenImportError("商品検索サーバーに接続できませんでした。通信環境を確認してください。", "SYNC_CORS", error);
  }

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const code = response.status === 404 ? "SYNC_API_404" : `SYNC_HTTP_${response.status}`;
    const failure = createRakutenImportError(body.error || "楽天の商品検索に失敗しました", code);
    failure.rakutenCode = body.code;
    throw failure;
  }
  fetchRakutenProductSearch.resumeAt = 0;
  return Array.isArray(body.results) ? body.results : [];
}

function createRakutenImportError(message, code, cause) {
  const error = new Error(message);
  error.syncCode = code;
  error.cause = cause;
  return error;
}

function fillProductForm(product, originalUrl) {
  const form = document.querySelector("#productForm");
  form.elements.name.value = product.name || "";
  form.elements.url.value = originalUrl || product.sourceUrl || product.url || "";
  form.elements.image.value = product.image || "";
  form.elements.details.value = JSON.stringify(product.details || {});
  form.elements.price.value = product.price || "";
  form.elements.hook.value = product.hook || "";
  const categoryOption = [...form.elements.category.options].find((option) => option.value === product.category);
  if (categoryOption) form.elements.category.value = product.category;
}

function renderProductSearchResults(results) {
  const container = document.querySelector("#productSearchResults");
  if (!container) return;
  const postedMatcher = buildOwnRoomPostedMatcher();
  const visibleResults = (results || []).filter((product) => !postedMatcher.hasSearchProduct(product));
  const excludedCount = (results || []).length - visibleResults.length;
  container.innerHTML = "";
  container.hidden = !visibleResults.length;
  if (!visibleResults.length && excludedCount) {
    showProductImportStatus("検索結果はすべて自分の楽天ROOMに掲載済みだったため除外しました");
    return;
  }
  if (excludedCount) showProductImportStatus(`自分の楽天ROOMに掲載済みの商品を${excludedCount}件除外しました`);
  visibleResults.forEach((product) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "product-search-result";
    card.innerHTML = `
      ${product.image ? `<img src="${escapeHtml(product.image)}" alt="">` : `<span class="product-search-placeholder">品</span>`}
      <span>
        <strong>${escapeHtml(product.name || "商品名未取得")}</strong>
        <small>${escapeHtml([product.price, product.shopName || product.details?.brand, product.category].filter(Boolean).join(" / "))}</small>
      </span>
      <em>選ぶ</em>
    `;
    card.addEventListener("click", () => {
      fillProductForm(product, product.sourceUrl || product.url || "");
      container.hidden = true;
      showProductImportStatus("商品情報を入力しました。内容を確認して「追加」を押してください");
      document.querySelector("#productForm").scrollIntoView({ behavior: "smooth", block: "center" });
    });
    container.appendChild(card);
  });
}

function showProductImportStatus(message, isError = false) {
  const status = document.querySelector("#productImportStatus");
  status.textContent = message;
  status.className = `import-status${isError ? " error" : ""}`;
  status.hidden = false;
}

async function refreshSocialConnections() {
  const message = document.querySelector("#connectionMessage");
  if (!cloudSync.signedIn) {
    message.textContent = "先に画面上部の「同期」からログインしてください。";
    return;
  }

  message.textContent = "接続状況を確認しています...";
  try {
    const result = await callSocialApi({ action: "status" });
    updateConnectionCard("X", result.connections?.x);
    updateConnectionCard("Instagram", result.connections?.instagram);
    updateConnectionCard("Threads", result.connections?.threads);
    message.textContent = "Supabase Secretsの設定状況を確認しました。";
  } catch (error) {
    message.textContent = error.message || "接続状況を確認できませんでした。";
  }
}

function updateConnectionCard(platform, connected) {
  const card = document.querySelector(`[data-connection="${platform}"]`);
  const stateLabel = card?.querySelector(".connection-state");
  if (!stateLabel) return;
  stateLabel.textContent = connected ? "接続済み" : "未接続";
  stateLabel.classList.toggle("connected", Boolean(connected));
}

async function publishGeneratedPost() {
  const text = postOutput.value.trim();
  if (!text) return showToast("先に投稿を生成してください");
  if (!cloudSync.signedIn) return showToast("先に同期ログインしてください");

  const product = state.products.find((item) => item.id === selectedProduct.value) || null;
  if (activePlatform === "Instagram" && !product?.image) {
    return showToast("Instagram投稿には商品画像が必要です");
  }

  const approved = window.confirm(`${activePlatform}へこの内容を投稿します。よろしいですか？`);
  if (!approved) return;

  const button = document.querySelector("#publishPost");
  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = "投稿中...";
  try {
    const result = await callSocialApi({
      action: "publish",
      platform: activePlatform,
      text,
      imageUrl: product?.image || "",
    });
    showToast(`${activePlatform}へ投稿しました`);
    state.metrics.unshift({
      id: createId(),
      date: new Date().toISOString().slice(0, 10),
      platform: activePlatform,
      post: `API投稿 ${result.id || ""}`.trim(),
      pattern: lastGenerationContext?.viralPattern || "",
      views: 0,
      saves: 0,
      replies: 0,
      clicks: 0,
      sales: 0,
    });
    saveState();
    renderMetrics();
  } catch (error) {
    showToast(error.message || "投稿できませんでした");
  } finally {
    button.disabled = false;
    button.textContent = originalLabel;
  }
}

async function callSocialApi(payload) {
  const token = await cloudSync.getAccessToken();
  const response = await fetch(`${cloudSync.url}/functions/v1/social-publish`, {
    method: "POST",
    headers: {
      apikey: cloudSync.key,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "SNS連携でエラーが発生しました");
  return body;
}

let hanakoDailyDrafts = [];
let hanakoDailyRefreshing = false;
let hanakoDailyWorking = false;
let hanakoDailySettingsDirty = false;
let hanakoDailyPollTimer;

function bindHanakoDaily() {
  document.querySelector("#hanakoDailySave")?.addEventListener("click", saveHanakoDailySettings);
  document.querySelector("#hanakoDailyRefresh")?.addEventListener("click", () => refreshHanakoDaily(true));
  document.querySelector("#hanakoDailyCreateNow")?.addEventListener("click", createHanakoDailyNow);
  document.querySelector("#hanakoDaily")?.addEventListener("change", (event) => {
    if (event.target.matches("input, select") && event.target.id !== "hanakoDailyNowPlatform") hanakoDailySettingsDirty = true;
    renderHanakoDailyStoryPreview();
  });
  document.querySelector("#hanakoDailyDrafts")?.addEventListener("click", handleHanakoDailyDraftClick);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && cloudSync.signedIn) refreshHanakoDaily();
  });
  renderHanakoDailyPhoto();
  renderHanakoDailyStoryPreview();
  if (cloudSync.signedIn) refreshHanakoDaily();
}

function renderHanakoDailySignedOut() {
  clearTimeout(hanakoDailyPollTimer);
  hanakoDailySettingsDirty = false;
  hanakoDailyDrafts = [];
  const list = document.querySelector("#hanakoDailyDrafts");
  if (list) list.innerHTML = "";
  setHanakoDailyStatus("クラウドにログインすると設定と下書きを表示します。");
  renderHanakoDailyPhoto();
}

function setHanakoDailyStatus(message) {
  const node = document.querySelector("#hanakoDailyStatus");
  if (node) node.textContent = message;
}

function renderHanakoDailyPhoto() {
  const node = document.querySelector("#hanakoDailyPhoto");
  const photo = getSelectedCoordinatePhoto();
  if (node) node.textContent = photo
    ? `本人写真：${photo.name}（自動作成に使用）`
    : "本人写真がありません。ホームの「自分の全身写真」で写真を追加してください。";
}

function selectedHanakoDailyLook() {
  const selected = (id) => {
    const input = document.querySelector(`#${id}`);
    if (["auto", "keep", "world"].includes(input?.value || "")) return "";
    const option = input?.selectedOptions?.[0];
    return option?.dataset?.imagePrompt || option?.textContent?.trim() || "";
  };
  return {
    autoVariation: Boolean(document.querySelector("#hanakoDailyVariation")?.checked),
    instagramImageCount: document.querySelector("#hanakoDailyInstagramCount")?.value === "4" ? 4 : 3,
    threadsImageCount: document.querySelector("#hanakoDailyThreadsCount")?.value === "4" ? 4 : 3,
    storyTheme: document.querySelector("#hanakoDailyStoryTheme")?.value || "auto",
    scene: selected("hanakoGasScene"),
    location: selected("hanakoGasLocation"),
    locationId: document.querySelector("#hanakoGasLocation")?.value || "",
    outfit: selected("hanakoGasOutfit"),
    hair: selected("hanakoGasHair"),
    pose: selected("hanakoGasPose"),
    composition: selected("hanakoGasComposition"),
    expression: selected("snsHanakoExpression"),
    light: selected("hanakoGasLighting"),
  };
}

function renderHanakoDailyStoryPreview() {
  const preview = document.querySelector("#hanakoDailyStoryPreview");
  if (!preview) return;
  const look = selectedHanakoDailyLook();
  preview.hidden = look.instagramImageCount !== 4 && look.threadsImageCount !== 4;
  const themes = {
    auto: ["目が合う表紙", "可愛い発見", "表情と動きの変化", "また見たくなる余韻"],
    cafe: ["ひと休みの誘い", "手元と服のディテール", "ふとほどける笑顔", "くつろぎの余韻"],
    date: ["待ち合わせの目線", "一歩近づく全身コーデ", "袖口と服のディテール", "振り返る照れ笑い"],
    outfit: ["目が留まる表情と服", "コーデ全体のシルエット", "袖口と素材の可愛さ", "肩越しの笑顔"],
    surprise: ["ふいに目が合う", "気づいて少し驚く", "照れ隠しの仕草", "やわらかな笑顔"],
  };
  preview.innerHTML = (themes[look.storyTheme] || themes.auto).map((text, index) => `<li><b>${index + 1}枚目</b><span>${text}</span></li>`).join("");
}

async function persistHanakoDailySettings(requirePhoto = false) {
  if (!cloudSync.signedIn) throw new Error("先にクラウド同期へログインしてください");
  const instagramEnabled = Boolean(document.querySelector("#hanakoDailyInstagramEnabled")?.checked);
  const threadsEnabled = Boolean(document.querySelector("#hanakoDailyThreadsEnabled")?.checked);
  const photoConsent = Boolean(document.querySelector("#hanakoDailyPhotoConsent")?.checked);
  const needsPhoto = requirePhoto || instagramEnabled || threadsEnabled;
  if (needsPhoto && !photoConsent) throw new Error("本人写真の画像生成APIへの送信に同意してください");
  const photo = getSelectedCoordinatePhoto();
  if (needsPhoto && !photo) throw new Error("本人写真を先に登録してください");
  if (photo) photo.path ||= recoverPrivatePhotoPath(photo.signedUrl);
  if (needsPhoto && !photo?.path) throw new Error("本人写真の保存先を確認できません。同期を更新してください");
    await cloudSync.authorizedFetch("/rest/v1/hanako_auto_settings?on_conflict=user_id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({
        user_id: cloudSync.user.id,
        instagram_enabled: instagramEnabled,
        threads_enabled: threadsEnabled,
        photo_consent: photoConsent,
        instagram_time: document.querySelector("#hanakoDailyInstagramTime")?.value || "08:00",
        threads_time: document.querySelector("#hanakoDailyThreadsTime")?.value || "18:00",
        reference_path: photo?.path || "",
        look: selectedHanakoDailyLook(),
        updated_at: new Date().toISOString(),
      }),
    });
  hanakoDailySettingsDirty = false;
}

function setHanakoDailyWorking(working) {
  hanakoDailyWorking = working;
  for (const input of document.querySelectorAll("#hanakoDaily input, #hanakoDaily select, #hanakoDailySave, #hanakoDailyCreateNow")) input.disabled = working;
}

async function saveHanakoDailySettings() {
  if (hanakoDailyWorking) return;
  setHanakoDailyWorking(true);
  setHanakoDailyStatus("設定を保存しています…");
  try {
    await persistHanakoDailySettings();
    await refreshHanakoDaily();
    setHanakoDailyStatus("設定を保存しました。指定時刻以降に非公開下書きを自動作成します。「今すぐ作成」も使えます。");
    showToast("毎日の自動作成を設定しました");
  } catch (error) {
    setHanakoDailyStatus(error.message || "設定を保存できませんでした");
    showToast("自動作成の設定を保存できませんでした");
  } finally {
    setHanakoDailyWorking(false);
  }
}

async function createHanakoDailyNow() {
  if (hanakoDailyWorking) return;
  const platform = document.querySelector("#hanakoDailyNowPlatform")?.value;
  const platforms = platform === "both" ? ["Instagram", "Threads"] : [platform];
  if (platforms.some((item) => !["Instagram", "Threads"].includes(item))) return;
  setHanakoDailyWorking(true);
  setHanakoDailyStatus("今の設定を保存して、今日の下書きを準備しています…");
  try {
    await persistHanakoDailySettings(true);
    const result = await callSocialApi({ action: "createDailyDrafts", platforms });
    await refreshHanakoDaily(false, false);
    const created = result.drafts?.filter((draft) => draft.created).length || 0;
    setHanakoDailyStatus(created
      ? `今日の${created}件の下書きを受け付けました。本文 → 画像の順に作成します。進捗は自動更新されます。`
      : "今日の下書きを表示しました。作成中ならそのままお待ちください。エラーの場合は「生成を再試行」を使えます。");
    showToast(created ? "下書きの作成を開始しました" : "今日の下書きを確認してください");
  } catch (error) {
    setHanakoDailyStatus(error.message || "作成を開始できませんでした");
    showToast(error.message || "作成を開始できませんでした");
  } finally {
    setHanakoDailyWorking(false);
  }
}

async function refreshHanakoDaily(showFeedback = false, reloadSettings = !hanakoDailySettingsDirty) {
  if (!cloudSync.signedIn || hanakoDailyRefreshing) return;
  hanakoDailyRefreshing = true;
  renderHanakoDailyPhoto();
  try {
    const [settingsResponse, draftsResponse] = await Promise.all([
      cloudSync.authorizedFetch(`/rest/v1/hanako_auto_settings?select=instagram_enabled,threads_enabled,instagram_time,threads_time,photo_consent,reference_path,look&user_id=eq.${encodeURIComponent(cloudSync.user.id)}&limit=1`),
      cloudSync.authorizedFetch(`/rest/v1/hanako_auto_drafts?select=id,platform,local_date,status,caption,image_paths,look,error,published_id,created_at&user_id=eq.${encodeURIComponent(cloudSync.user.id)}&order=created_at.desc&limit=20`),
    ]);
    const settings = (await settingsResponse.json())[0];
    hanakoDailyDrafts = await draftsResponse.json();
    if (settings && reloadSettings && !hanakoDailySettingsDirty) {
      document.querySelector("#hanakoDailyInstagramEnabled").checked = Boolean(settings.instagram_enabled);
      document.querySelector("#hanakoDailyThreadsEnabled").checked = Boolean(settings.threads_enabled);
      document.querySelector("#hanakoDailyPhotoConsent").checked = Boolean(settings.photo_consent);
      document.querySelector("#hanakoDailyInstagramTime").value = String(settings.instagram_time || "08:00").slice(0, 5);
      document.querySelector("#hanakoDailyThreadsTime").value = String(settings.threads_time || "18:00").slice(0, 5);
      document.querySelector("#hanakoDailyVariation").checked = settings.look?.autoVariation !== false;
      document.querySelector("#hanakoDailyInstagramCount").value = settings.look?.instagramImageCount === 4 ? "4" : "3";
      document.querySelector("#hanakoDailyThreadsCount").value = settings.look?.threadsImageCount === 4 ? "4" : "3";
      document.querySelector("#hanakoDailyStoryTheme").value = ["auto", "cafe", "date", "outfit", "surprise"].includes(settings.look?.storyTheme) ? settings.look.storyTheme : "auto";
    }
    renderHanakoDailyStoryPreview();
    await renderHanakoDailyDrafts();
    if (showFeedback) showToast("下書きを更新しました");
    if (!settings) setHanakoDailyStatus("未設定です。時刻と本人写真を確認して保存してください。");
    else if (!settings.instagram_enabled && !settings.threads_enabled) setHanakoDailyStatus("毎日作成はOFFです。「今すぐ作成」は毎日作成をONにせず使えます。");
    else if (!settings.photo_consent) setHanakoDailyStatus("本人写真の送信同意がOFFです。ONにして設定を保存するまで自動作成しません。");
    else setHanakoDailyStatus("自動作成を設定済み。下書きが完成したら、画像と本文を確認して公開できます。");
  } catch (error) {
    setHanakoDailyStatus(`下書きを読み込めません: ${error.message || "クラウド設定を確認してください"}`);
  } finally {
    hanakoDailyRefreshing = false;
    clearTimeout(hanakoDailyPollTimer);
    if (cloudSync.signedIn && hanakoDailyDrafts.some((draft) => ["pending", "generating"].includes(draft.status))) {
      hanakoDailyPollTimer = setTimeout(() => { if (!document.hidden) refreshHanakoDaily(false, false); }, 20000);
    }
  }
}

async function renderHanakoDailyDrafts() {
  const list = document.querySelector("#hanakoDailyDrafts");
  if (!list) return;
  if (!hanakoDailyDrafts.length) {
    list.innerHTML = "<p>下書きはまだありません。「今すぐ作成」するか、保存した毎日の作成時刻をお待ちください。</p>";
    return;
  }
  const statusLabels = { pending: "生成待ち", generating: "画像を生成中", ready: "確認待ち", failed: "生成エラー", publishing: "公開中", published: "公開済み", publish_uncertain: "公開結果の確認が必要" };
  const cards = await Promise.all(hanakoDailyDrafts.map(async (draft) => {
    const imagePaths = Array.isArray(draft.image_paths) ? draft.image_paths : [];
    const images = await Promise.all(imagePaths.map(async (path, index) => {
      try {
        const signed = await cloudSync.createSignedImageUrl(path, 1800);
        return `<a href="${escapeHtml(signed.signedUrl)}" target="_blank" rel="noopener"><img src="${escapeHtml(signed.signedUrl)}" alt="${escapeHtml(draft.platform)} ${index + 1}枚目" loading="lazy"></a>`;
      } catch { return `<span>画像${index + 1}を読めません</span>`; }
    }));
    const expectedCount = draft.look?.imageCount === 4 ? 4 : 3;
    const ready = draft.status === "ready" && images.length === expectedCount;
    const editable = draft.status === "ready";
    return `<article class="sns-hanako-draft" data-daily-draft="${escapeHtml(draft.id)}">
      <div class="sns-hanako-draft-head"><strong>${escapeHtml(draft.platform)} · ${escapeHtml(draft.local_date)}</strong><span>${escapeHtml(statusLabels[draft.status] || draft.status)}</span></div>
      <small>${images.length} / ${expectedCount}枚${draft.look?.story?.title ? ` · ${escapeHtml(draft.look.story.title)}` : ""}</small>
      ${images.length ? `<div class="sns-hanako-draft-images" data-image-count="${expectedCount}">${images.join("")}</div>` : ""}
      <label class="field-label" for="daily-caption-${escapeHtml(draft.id)}">投稿文</label>
      <textarea id="daily-caption-${escapeHtml(draft.id)}" data-daily-caption ${editable ? "" : "readonly"}>${escapeHtml(draft.caption || "")}</textarea>
      ${draft.error ? `<small class="sns-hanako-draft-error">${escapeHtml(draft.error)}</small>` : ""}
      ${editable ? `<div class="sns-hanako-draft-actions"><button type="button" data-daily-action="save">本文を保存</button><button type="button" class="primary" data-daily-action="publish" ${ready ? "" : "disabled"}>確認して公開</button></div>` : ""}
      ${draft.status === "failed" ? `<div class="sns-hanako-draft-actions"><button type="button" data-daily-action="retry">生成を再試行</button></div>` : ""}
    </article>`;
  }));
  // Read edits after signing images, so typing during an in-flight refresh is retained.
  const edits = new Map([...list.querySelectorAll("[data-daily-draft]")].flatMap((card) => {
    const input = card.querySelector("[data-daily-caption]");
    return input && !input.readOnly && input.value !== input.defaultValue ? [[card.dataset.dailyDraft, input.value]] : [];
  }));
  const focused = document.activeElement?.matches("[data-daily-caption]") ? document.activeElement : null;
  const focusDraft = focused?.closest("[data-daily-draft]")?.dataset.dailyDraft;
  const selection = focused ? [focused.selectionStart, focused.selectionEnd] : null;
  list.innerHTML = cards.join("");
  for (const card of list.querySelectorAll("[data-daily-draft]")) {
    const input = card.querySelector("[data-daily-caption]");
    if (!input || input.readOnly) continue;
    if (edits.has(card.dataset.dailyDraft)) input.value = edits.get(card.dataset.dailyDraft);
    if (card.dataset.dailyDraft === focusDraft) {
      input.focus({ preventScroll: true });
      input.setSelectionRange(...selection);
    }
  }
}

async function handleHanakoDailyDraftClick(event) {
  const button = event.target.closest("button[data-daily-action]");
  if (!button || !cloudSync.signedIn) return;
  const card = button.closest("[data-daily-draft]");
  const draft = hanakoDailyDrafts.find((item) => item.id === card?.dataset.dailyDraft);
  if (!draft) return;
  if (button.dataset.dailyAction === "retry") {
    if (draft.status !== "failed") return;
    button.disabled = true;
    try {
      await callSocialApi({ action: "retryDraft", draftId: draft.id });
      showToast("再試行を受け付けました。次の生成処理で続きを作ります");
      await refreshHanakoDaily();
    } catch (error) {
      showToast(error.message || "再試行できませんでした");
    } finally { button.disabled = false; }
    return;
  }
  if (draft.status !== "ready") return;
  const caption = card.querySelector("[data-daily-caption]")?.value.trim() || "";
  if (!caption) return showToast("投稿文を入力してください");
  button.disabled = true;
  try {
    if (caption !== draft.caption || button.dataset.dailyAction === "save") {
      await cloudSync.authorizedFetch(`/rest/v1/hanako_auto_drafts?id=eq.${encodeURIComponent(draft.id)}`, {
        method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ caption }),
      });
      draft.caption = caption;
    }
    if (button.dataset.dailyAction === "save") {
      showToast("本文を保存しました");
      return;
    }
    const expectedCount = draft.look?.imageCount === 4 ? 4 : 3;
    if (draft.image_paths?.length !== expectedCount) return showToast("画像がそろってから公開してください");
    if (!window.confirm(`${draft.platform}へ画像${expectedCount}枚と本文を公開します。画像を確認しましたか？`)) return;
    button.textContent = "公開中…";
    const result = await callSocialApi({ action: "publishDraft", draftId: draft.id });
    showToast(`${draft.platform}へ公開しました${result.id ? `（${result.id}）` : ""}`);
    await refreshHanakoDaily();
  } catch (error) {
    showToast(error.message || "公開できませんでした");
    await refreshHanakoDaily();
  } finally {
    button.disabled = false;
    if (button.dataset.dailyAction === "publish") button.textContent = "確認して公開";
  }
}

function bindInstallButton() {
  const installBtn = document.querySelector("#installBtn");
  const installModal = document.querySelector("#installModal");
  const closeInstallModal = document.querySelector("#closeInstallModal");
  const installBackdrop = document.querySelector("#installBackdrop");
  const shareInstallLink = document.querySelector("#shareInstallLink");
  const safariNote = document.querySelector("#safariNote");
  if (!installBtn) return;

  const userAgent = navigator.userAgent;
  const isIos = /iPhone|iPad|iPod/.test(userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/.test(userAgent) && !/CriOS|FxiOS|EdgiOS/.test(userAgent);
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

  if (isIos && !isStandalone) {
    installBtn.hidden = false;
  }

  const openIosGuide = () => {
    safariNote.hidden = isSafari;
    installModal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeIosGuide = () => {
    installModal.hidden = true;
    document.body.style.overflow = "";
  };

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installBtn.hidden = false;
  });

  installBtn.addEventListener("click", async () => {
    if (isIos) {
      openIosGuide();
      return;
    }

    if (!deferredInstallPrompt) return;

    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installBtn.hidden = true;
  });

  closeInstallModal?.addEventListener("click", closeIosGuide);
  installBackdrop?.addEventListener("click", closeIosGuide);

  shareInstallLink?.addEventListener("click", async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url: location.href });
      } catch {
        // 共有シートを閉じた場合は何もしない。
      }
      return;
    }

    await copyText(location.href);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !installModal.hidden) closeIosGuide();
  });
}

function bindCloudSync() {
  const syncBtn = document.querySelector("#syncBtn");
  const syncModal = document.querySelector("#syncModal");
  const syncBackdrop = document.querySelector("#syncBackdrop");
  const closeSyncModal = document.querySelector("#closeSyncModal");
  const loginForm = document.querySelector("#syncLoginForm");
  const createAccountBtn = document.querySelector("#createSyncAccount");
  const syncNowBtn = document.querySelector("#syncNowBtn");
  const logoutBtn = document.querySelector("#syncLogoutBtn");
  const diagnoseBtn = document.querySelector("#syncDiagnoseBtn");
  const resendConfirmationBtn = document.querySelector("#resendSyncConfirmation");
  const recoverPasswordBtn = document.querySelector("#recoverSyncPassword");
  if (!syncBtn || !syncModal) return;

  const openModal = () => {
    clearSyncMessage();
    renderCloudAccountUi();
    if (lastCloudSyncError) showSyncMessage(lastCloudSyncError, true);
    syncModal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    syncModal.hidden = true;
    document.body.style.overflow = "";
  };

  syncBtn.addEventListener("click", openModal);
  const fromRoomDashboard = new URLSearchParams(location.search).get("room-sync") === "1";
  if (fromRoomDashboard && !cloudSync.signedIn) openModal();
  syncBackdrop?.addEventListener("click", closeModal);
  closeSyncModal?.addEventListener("click", closeModal);

  loginForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(loginForm);
    await runCloudAction(async () => {
      await cloudSync.signIn(String(form.get("email")).trim(), String(form.get("password")));
      await reconcileCloudData();
      if (fromRoomDashboard) location.replace("./room-dashboard.html");
      loginForm.reset();
      renderCloudAccountUi();
      showSyncMessage("ログインして同期しました");
      showToast("ログインして同期しました");
      await refreshHanakoDaily();
    });
  });

  createAccountBtn?.addEventListener("click", async () => {
    if (!loginForm.reportValidity()) return;
    const form = new FormData(loginForm);
    await runCloudAction(async () => {
      const result = await cloudSync.signUp(String(form.get("email")).trim(), String(form.get("password")));
      if (result.confirmationRequired) {
        showSyncMessage("登録できました。確認メールが届かない場合は、SupabaseのAuthentication > Providers > EmailでConfirm emailをOFFにしてから「ログインして同期」を押してください。");
        return;
      }
      await cloudSync.save(cloneState());
      renderCloudAccountUi();
      showSyncMessage("同期アカウントを作成しました");
      showToast("同期アカウントを作成しました");
    });
  });

  resendConfirmationBtn?.addEventListener("click", async () => {
    const email = getSyncEmail(loginForm);
    if (!email) return showSyncMessage("メールアドレスを入力してから確認メールを再送してください。", true);
    await runCloudAction(async () => {
      await cloudSync.resendConfirmation(email);
      showSyncMessage("確認メールの再送をSupabaseへ依頼しました。届かない場合はSupabaseのAuthentication > Providers > EmailでConfirm emailをOFFにしてください。");
      showToast("確認メールを再送しました");
    });
  });

  recoverPasswordBtn?.addEventListener("click", async () => {
    const email = getSyncEmail(loginForm);
    if (!email) return showSyncMessage("メールアドレスを入力してからパスワード再設定を押してください。", true);
    await runCloudAction(async () => {
      await cloudSync.recoverPassword(email);
      showSyncMessage("パスワード再設定メールの送信をSupabaseへ依頼しました。届かない場合はSupabaseのAuthメール送信設定かSMTP制限を確認してください。");
      showToast("再設定メールを送りました");
    });
  });

  syncNowBtn?.addEventListener("click", async () => {
    await runCloudAction(async () => {
      await reconcileCloudData();
      showToast("最新データに同期しました");
    });
  });

  diagnoseBtn?.addEventListener("click", async () => {
    const originalLabel = diagnoseBtn.textContent;
    diagnoseBtn.disabled = true;
    diagnoseBtn.textContent = "診断中...";
    try {
      showSyncMessage("Supabase接続を診断しています...");
      const report = await cloudSync.diagnose();
      report.localStorage = await getLocalStorageDiagnostic();
      showSyncMessage(formatCloudDiagnosticReport(report), report.results.some((item) => !item.ok));
    } catch (error) {
      showSyncMessage(normalizeCloudErrorMessage(error), true);
    } finally {
      diagnoseBtn.disabled = false;
      diagnoseBtn.textContent = originalLabel;
    }
  });

  logoutBtn?.addEventListener("click", () => {
    cloudSync.signOut();
    setSyncStatus("off");
    renderCloudAccountUi();
    showToast("同期からログアウトしました");
    renderHanakoDailySignedOut();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && cloudSync.signedIn) pullCloudIfNewer();
  });

  window.addEventListener("online", () => {
    if (cloudSync.signedIn) reconcileCloudData().catch((error) => {
      setSyncStatus("error");
      lastCloudSyncError = normalizeCloudErrorMessage(error);
      showSyncMessage(lastCloudSyncError, true);
    });
  });

  window.setInterval(() => {
    if (cloudSync.signedIn && document.visibilityState === "visible") pullCloudIfNewer();
  }, 30_000);

  if (cloudSync.signedIn) {
    setSyncStatus("busy");
    reconcileCloudData().catch((error) => {
      setSyncStatus("error");
      lastCloudSyncError = normalizeCloudErrorMessage(error);
      showSyncMessage(lastCloudSyncError, true);
    });
  } else {
    setSyncStatus("off");
  }
}

function getSyncEmail(loginForm) {
  const email = String(new FormData(loginForm).get("email") || "").trim();
  const input = loginForm?.querySelector("#syncEmail");
  if (!email) input?.focus();
  return email;
}

function renderCloudAccountUi() {
  const setupState = document.querySelector("#syncSetupState");
  const loginForm = document.querySelector("#syncLoginForm");
  const accountState = document.querySelector("#syncAccountState");
  const accountEmail = document.querySelector("#syncAccountEmail");
  const lastSyncText = document.querySelector("#lastSyncText");

  setupState.hidden = cloudSync.configured;
  loginForm.hidden = !cloudSync.configured || cloudSync.signedIn;
  accountState.hidden = !cloudSync.signedIn;
  if (cloudSync.signedIn) accountEmail.textContent = cloudSync.user.email || "同期アカウント";
  lastSyncText.textContent = lastCloudSyncAt
    ? `最終同期: ${lastCloudSyncAt.toLocaleString("ja-JP")}`
    : "まだ同期していません";
}

async function runCloudAction(action) {
  try {
    clearSyncMessage();
    setSyncStatus("busy");
    await action();
    lastCloudSyncError = "";
    setSyncStatus(cloudSync.signedIn ? "online" : "off");
  } catch (error) {
    setSyncStatus("error");
    const message = normalizeCloudErrorMessage(error);
    lastCloudSyncError = message;
    showSyncMessage(message, true);
    showToast(message);
    renderCloudAccountUi();
  }
}

function normalizeCloudErrorMessage(error) {
  const code = String(error?.syncCode || "").trim();
  if (code) return `[${code}] ${cloudSyncUserMessage(code, error)}`;
  const raw = String(error?.message || error || "").trim();
  if (!raw) return "同期に失敗しました。同期画面を開き直して、もう一度「ログインして同期」を押してください。";
  if (/SYNC_AUTH_(401|403)|jwt|token|expired|invalid|unauthorized|401|403/i.test(raw)) {
    return `[${raw.match(/SYNC_AUTH_(401|403)/i)?.[0] || "SYNC_AUTH"}] メールアドレス・パスワードが違うか、同期ログインの有効期限が切れています。ログインし直してください。`;
  }
  if (/SYNC_API_404|404/i.test(raw)) {
    return "[SYNC_API_404] 同期APIのURLまたはエンドポイントが見つかりません。Supabase設定とSQL作成状況を確認してください。";
  }
  if (/SYNC_CONFLICT_409|409/i.test(raw)) {
    return "[SYNC_CONFLICT_409] 同期データが競合しました。端末内データは残したままです。少し待ってから再同期してください。";
  }
  if (/SYNC_RATE_429|429/i.test(raw)) {
    return "[SYNC_RATE_429] 同期APIのアクセス回数制限に当たっています。少し時間を置いてから再同期してください。";
  }
  if (/SYNC_SERVER_5\d\d|50\d|51\d|52\d|53\d|54\d|55\d|56\d|57\d|58\d|59\d/i.test(raw)) {
    const matchedCode = raw.match(/SYNC_SERVER_5\d\d/i)?.[0] || "SYNC_SERVER_5XX";
    return `[${matchedCode}] 同期サーバー側でエラーが発生しました。Supabaseの状態を確認してください。`;
  }
  if (/SYNC_TIMEOUT|timeout|AbortError/i.test(raw)) {
    return "[SYNC_TIMEOUT] 同期通信がタイムアウトしました。端末内データは残したままです。少し待って再同期してください。";
  }
  if (/SYNC_CORS|failed to fetch|network|load failed|internet|offline|TypeError/i.test(raw)) {
    return "[SYNC_CORS] Supabaseに接続できませんでした。CORS、API停止、公開URL、Publishable keyを確認してください。";
  }
  return raw;
}

function cloudSyncUserMessage(code, error) {
  const operation = cloudSyncOperationLabel(error?.detail?.operation || "");
  if (code === "SYNC_AUTH_REQUIRED") return "先にクラウド同期へログインしてください。";
  if (code === "SYNC_AUTH_CONFIRM") return "確認メールが未完了です。メールが届かない場合は、SupabaseのAuthentication > Providers > EmailでConfirm emailをOFFにしてからログインしてください。";
  if (code === "SYNC_AUTH_EXISTS") return "このメールアドレスは登録済みです。「初回登録」ではなく「ログインして同期」を押してください。";
  if (code === "SYNC_AUTH_PASSWORD") return "パスワード条件を満たしていません。8文字以上のパスワードで登録してください。";
  if (code === "SYNC_AUTH_EMAIL") return "メールアドレスを確認できませんでした。入力したメールアドレスを確認してください。";
  if (code === "SYNC_CONFIG_MISSING") return "Supabaseの公開URLまたはPublishable keyが未設定です。config.jsを確認してください。";
  if (code === "SYNC_CONFIG_URL") return "同期APIのURLが相対パス、または不正なURLです。GitHub PagesではSupabaseの本番URLを使ってください。";
  if (code === "SYNC_API_404") return "同期APIのURLまたはエンドポイントが見つかりません。SupabaseのURL、テーブル作成、SQL実行状況を確認してください。";
  if (code === "SYNC_CONFLICT_409") return "同期データが競合しました。端末内データは残したままです。少し待ってから再同期してください。";
  if (code === "SYNC_RATE_429") return "同期APIのアクセス回数制限に当たっています。少し時間を置いてから再同期してください。";
  if (code === "SYNC_CORS") return `${operation}でSupabaseに接続できませんでした。CORS、ネットワーク、API停止、公開URL、Publishable keyを確認してください。`;
  if (code === "SYNC_TIMEOUT") return `${operation}がタイムアウトしました。端末内データは残したままです。少し待って再同期してください。`;
  if (/^SYNC_AUTH_(400|401|403|422)$/.test(code)) return "メールアドレス・パスワードが違うか、同期ログインの有効期限が切れています。ログインし直してください。";
  if (/^SYNC_SERVER_5\d\d$/.test(code)) return "同期サーバー側でエラーが発生しました。Supabaseの状態を確認してください。";
  if (/^SYNC_HTTP_/.test(code)) return `同期APIからエラーが返りました。詳細はブラウザのconsole.errorを確認してください。${error?.message ? ` (${error.message})` : ""}`;
  return error?.message || "同期に失敗しました。詳細はブラウザのconsole.errorを確認してください。";
}

function cloudSyncOperationLabel(operation) {
  const labels = {
    sign_in: "ログイン処理",
    sign_up: "初回登録",
    refresh_session: "ログイン更新",
    load_sync_data: "同期データ取得",
    save_sync_data: "同期データ保存",
    sign_photo_url: "写真URL更新",
    photo_storage: "写真保存",
    cloud_request: "同期通信",
  };
  return labels[operation] || "同期通信";
}

function showSyncMessage(message, isError = false) {
  const element = document.querySelector("#syncMessage");
  if (!element) return;
  element.textContent = message;
  element.className = `sync-message${isError ? " error" : ""}`;
  element.hidden = false;
}

function formatCloudDiagnosticReport(report) {
  const lines = [
    `診断結果: ${report.supabaseUrl || "URL未設定"}`,
    `URL形式: ${report.usingAbsoluteUrl ? "OK" : "NG（相対パス）"}`,
  ];
  const labels = {
    auth_settings: "Auth設定",
    auth_token_options: "ログインAPI",
    rest_table: "同期テーブル",
  };
  (report.results || []).forEach((item) => {
    const status = item.status ? ` HTTP ${item.status}` : "";
    const result = item.ok ? "OK" : `${item.code || "SYNC_UNKNOWN"}${status}`;
    lines.push(`${labels[item.name] || item.name}: ${result}`);
  });
  if (report.localStorage) {
    lines.push(`端末保存: ${report.localStorage.ok ? "OK" : "NG"}${report.localStorage.summary ? `（${report.localStorage.summary}）` : ""}`);
  }
  const hasError = (report.results || []).some((item) => !item.ok);
  lines.push(hasError
    ? "NGのコードが出た場合は、そのコードを送ってください。端末内データは削除していません。"
    : "接続はOKです。ログインできない場合は、メールアドレス・パスワード・確認メール完了を確認してください。端末内データは削除していません。");
  return lines.join("\n");
}

async function getLocalStorageDiagnostic() {
  const json = JSON.stringify(state || {});
  const appKb = Math.round(json.length / 1024);
  const result = { ok: true, summary: `アプリデータ約${appKb}KB` };
  if (navigator.storage?.estimate) {
    try {
      const estimate = await navigator.storage.estimate();
      const usageMb = Math.round((estimate.usage || 0) / 1024 / 1024);
      const quotaMb = Math.round((estimate.quota || 0) / 1024 / 1024);
      if (quotaMb) result.summary = `アプリデータ約${appKb}KB / 端末保存 ${usageMb}MB中 ${quotaMb}MB`;
    } catch {
      // Safariでは取得できないことがあるため、アプリデータ量だけ表示する。
    }
  }
  try {
    localStorage.setItem("__hanako_storage_test__", "1");
    localStorage.removeItem("__hanako_storage_test__");
  } catch (error) {
    result.ok = false;
    result.summary = `容量不足の可能性あり / アプリデータ約${appKb}KB`;
  }
  return result;
}

function clearSyncMessage() {
  const element = document.querySelector("#syncMessage");
  if (!element) return;
  element.hidden = true;
  element.textContent = "";
}

function scheduleCloudSave() {
  if (!cloudSync.signedIn) return;
  window.clearTimeout(cloudSaveTimer);
  setSyncStatus("busy");
  cloudSaveTimer = window.setTimeout(() => {
    saveCloudNow().catch((error) => {
      setSyncStatus("error");
      lastCloudSyncError = normalizeCloudErrorMessage(error);
      showSyncMessage(lastCloudSyncError, true);
    });
  }, 800);
}

async function saveCloudNow() {
  if (!cloudSync.signedIn) return;
  await cloudSync.save(cloneState());
  lastCloudSyncAt = new Date();
  lastCloudSyncError = "";
  setSyncStatus("online");
  renderCloudAccountUi();
}

async function reconcileCloudData() {
  const cloudRow = await cloudSync.load();
  if (!cloudRow?.payload) {
    await saveCloudNow();
    return;
  }

  const cloudTime = new Date(cloudRow.payload.updatedAt || cloudRow.updated_at || 0).getTime();
  const localTime = new Date(state.updatedAt || 0).getTime();
  if (!hasMeaningfulLocalData || cloudTime > localTime) {
    applyCloudState(cloudRow.payload);
  } else {
    await saveCloudNow();
    if (state.coordinatePhotos?.some((photo) => !coordinatePhotoPreviewCache.has(photo.id))) {
      await refreshCoordinatePhotoLibraryUrls();
    }
  }
  lastCloudSyncAt = new Date();
  lastCloudSyncError = "";
  setSyncStatus("online");
  renderCloudAccountUi();
}

async function pullCloudIfNewer() {
  try {
    const cloudRow = await cloudSync.load();
    const cloudTime = new Date(cloudRow?.payload?.updatedAt || cloudRow?.updated_at || 0).getTime();
    const localTime = new Date(state.updatedAt || 0).getTime();
    if (cloudRow?.payload && cloudTime > localTime) applyCloudState(cloudRow.payload);
    lastCloudSyncAt = new Date();
    lastCloudSyncError = "";
    setSyncStatus("online");
  } catch (error) {
    setSyncStatus("error");
    lastCloudSyncError = normalizeCloudErrorMessage(error);
    showSyncMessage(lastCloudSyncError, true);
  }
}

function applyCloudState(payload) {
  coordinateSelectionController?.abort();
  const previousPhotoId = state.selectedCoordinatePhotoId;
  const previousDefaultPhotoId = state.defaultCoordinatePhotoId;
  suppressCloudSave = true;
  Object.keys(state).forEach((key) => delete state[key]);
  Object.assign(state, payload);
  ensureOpsState(state);
  restoreCoordinatePhotoSelection(state, state.defaultCoordinatePhotoId === previousDefaultPhotoId ? previousPhotoId : "");
  hasMeaningfulLocalData = true;
  persistAppStateSafely();
  profileText.value = state.profile || defaultProfile;
  state.appearance ||= { avatarTheme: "original" };
  applyAppearance();
  renderProducts();
  renderDailySelection();
  renderOpsPipeline();
  renderProductOptions();
  restoreGeneratorPreferences();
  renderRoomProductOptions();
  renderCoordinateOptions();
  renderCoordinatePhotoLibrary();
  refreshCoordinatePhotoLibraryUrls();
  renderRoomQueue();
  renderCalendar();
  renderMetrics();
  renderPhase2Panels();
  renderAiAgentDashboard();
  renderAiLearningDashboard();
  renderHome();
  suppressCloudSave = false;
  document.dispatchEvent(new Event('hanako-sns-ui-change'));
}

function cloneState() {
  return JSON.parse(JSON.stringify(state));
}

function setSyncStatus(status) {
  const dot = document.querySelector("#syncDot");
  const label = document.querySelector("#syncLabel");
  const button = document.querySelector("#syncBtn");
  dot.className = `sync-dot ${status === "off" ? "" : status}`.trim();
  label.textContent = status === "online" ? "同期済み" : status === "busy" ? "同期中" : "同期設定";
  button.dataset.status = status;
  button.setAttribute("aria-label", `${label.textContent}。クラウド同期を開く`);
}

function renderProducts() {
  productGrid.innerHTML = "";
  const postedMatcher = buildOwnRoomPostedMatcher();
  const visibleProducts = (state.products || []).filter((product) => !postedMatcher.hasProduct(product));
  if (!visibleProducts.length) {
    productGrid.innerHTML = `<p class="muted">未投稿の商品候補はありません。新しい商品をURLか検索から追加してください。</p>`;
    return;
  }
  visibleProducts.forEach((product) => {
    const recommendations = buildProductRecommendations(product);
    const cardFacts = product.category === "ホテル・旅行"
      ? [product.details?.location, product.details?.rating ? `評価 ${product.details.rating}` : ""].filter(Boolean).join(" / ")
      : [product.details?.brand, product.details?.color, product.details?.material].filter(Boolean).slice(0, 3).join(" / ");
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      ${product.image ? `<img class="product-image" src="${escapeHtml(product.image)}" alt="" loading="lazy">` : `<div class="product-image product-image-placeholder">PHOTO</div>`}
      <div class="product-card-main">
        <div>
          <p class="eyebrow">${escapeHtml(product.category || "PRODUCT")}</p>
          <h4>${escapeHtml(product.name)}</h4>
        </div>
        <p class="muted">${escapeHtml(product.hook || "推しポイント未設定")}</p>
        ${cardFacts ? `<p class="muted">${escapeHtml(cardFacts)}</p>` : ""}
      </div>
      <div class="product-meta">
        <span class="tag">${escapeHtml(product.category)}</span>
        <span class="tag">${escapeHtml(product.price || "価格未設定")}</span>
      </div>
      <div class="recommendation-list">
        <p class="eyebrow">おすすめ投稿プラン</p>
        ${recommendations.map((recommendation, index) => `
          <article class="recommendation-item">
            <div class="recommendation-head">
              <strong>${escapeHtml(recommendation.platform)}｜${escapeHtml(recommendation.angle)}</strong>
              <span>${escapeHtml(recommendation.dayLabel)} ${escapeHtml(recommendation.time)}</span>
            </div>
            <p>${escapeHtml(recommendation.reason)}</p>
            <div class="recommendation-actions">
              <button data-use-plan="${product.id}" data-plan-index="${index}">この案で作る</button>
              <button data-schedule-plan="${product.id}" data-plan-index="${index}">予定に追加</button>
            </div>
          </article>
        `).join("")}
      </div>
      <div class="product-card-actions">
        <button class="primary" data-use="${product.id}">SNS投稿へ</button>
        ${product.category !== "ホテル・旅行" ? `<button data-room-use="${product.id}">ROOM文へ</button><button data-room-copy-open-product="${product.id}">コピーしてROOM</button><button data-room-open-product="${product.id}">ROOMを開く</button>` : ""}
        <button data-delete="${product.id}">削除</button>
      </div>
    `;
    productGrid.appendChild(card);
  });

  productGrid.querySelectorAll("[data-use]").forEach((button) => {
    button.addEventListener("click", () => {
      const product = state.products.find((item) => item.id === button.dataset.use);
      if (!product) return;
      selectedProduct.value = product.id;
      applyRecommendedSnsDefaults(product);
      openView("generator");
    });
  });

  productGrid.querySelectorAll("[data-use-plan]").forEach((button) => {
    button.addEventListener("click", () => {
      const product = state.products.find((item) => item.id === button.dataset.usePlan);
      const recommendation = buildProductRecommendations(product)[Number(button.dataset.planIndex)];
      if (!product || !recommendation) return;
      applyProductRecommendation(product, recommendation);
      openView("generator");
      generateEditorialPost(false);
    });
  });

  productGrid.querySelectorAll("[data-room-use]").forEach((button) => {
    button.addEventListener("click", () => {
      roomProductSelect.value = button.dataset.roomUse;
      renderRoomProductPreview();
      openView("room");
      generateRoomPost();
    });
  });

  productGrid.querySelectorAll("[data-room-open-product]").forEach((button) => {
    button.addEventListener("click", () => {
      const product = state.products.find((item) => item.id === button.dataset.roomOpenProduct);
      openRakutenRoomPostScreen(product, product?.url || "");
    });
  });

  productGrid.querySelectorAll("[data-room-copy-open-product]").forEach((button) => {
    button.addEventListener("click", () => copyProductRoomPostAndOpen(button.dataset.roomCopyOpenProduct));
  });

  productGrid.querySelectorAll("[data-schedule-plan]").forEach((button) => {
    button.addEventListener("click", () => {
      const product = state.products.find((item) => item.id === button.dataset.schedulePlan);
      const recommendation = buildProductRecommendations(product)[Number(button.dataset.planIndex)];
      if (!product || !recommendation) return;
      scheduleProductRecommendation(product, recommendation);
    });
  });

  productGrid.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      state.products = state.products.filter((item) => item.id !== button.dataset.delete);
      saveState();
      renderProducts();
      renderDailySelection();
      renderOpsPipeline();
      renderProductOptions();
      renderRoomProductOptions();
      renderCoordinateOptions();
      renderAngleOptions();
    });
  });
}

function buildProductRecommendations(product) {
  if (!product) return [];
  const isTravel = product.category === "ホテル・旅行";
  const text = `${product.name} ${product.hook || ""}`;
  const isSale = /セール|クーポン|割引|半額|ポイント|お買い物マラソン|スーパーSALE/i.test(text);
  const learned = ["Instagram", "Threads", "X"].reduce((map, platform) => {
    map[platform] = getPerformanceInsight(platform, "balanced");
    return map;
  }, {});

  if (isTravel) {
    return [
      recommendation("Instagram", "女子旅ホテル保存版", learned.Instagram, "checklist", "save", 0, "20:30", "日曜夜は次の旅行を考える時間に合わせ、客室・アクセス・料金を保存用に整理します。", { travelPriority: "room" }),
      recommendation("Threads", "次の旅の候補", learned.Threads, "microstory", "reply", 4, "21:00", "週末前に旅の気分が高まる時間帯。宿を選ぶ時の本音から自然な会話を作ります。", { travelPriority: "access" }),
      recommendation("X", isSale ? "セール・クーポン確認" : "予約前チェック", learned.X, isSale ? "ranking" : "comparison", "room", isSale ? 5 : 2, isSale ? "12:10" : "20:00", isSale ? "昼休みに最新料金とクーポンを短く確認できる速報型です。" : "料金・立地・キャンセル条件を短く比較し、予約ページへつなげます。", { travelPriority: isSale ? "cost" : "access" }),
    ];
  }

  const instagramAngle = ["バッグ", "シューズ", "アクセサリー"].includes(product.category) ? "高見え深掘り" : "着回し保存版";
  const xAngle = isSale ? "セール速報" : ["バッグ", "シューズ"].includes(product.category) ? "買う前チェック" : "2商品比較";
  const fashionPriority = /素材|綿|コットン|リネン|ニット|シアー/.test(text) ? "material" : /細見え|華奢|骨格|ウエスト|脚長/.test(text) ? "balance" : "versatility";
  const timing = fashionRecommendationTiming(product.category, isSale);
  return [
    recommendation("Instagram", instagramAngle, learned.Instagram, product.category === "バッグ" ? "checklist" : "beforeafter", "save", timing.Instagram.weekday, timing.Instagram.time, `${product.category}は写真と具体的な着回し・確認項目をまとめると、保存して比較する理由を作りやすいです。`, { fashionPriority, fashionOccasion: timing.Instagram.occasion }),
    recommendation("Threads", "今日の可愛い発掘", learned.Threads, "microstory", "reply", timing.Threads.weekday, timing.Threads.time, timing.Threads.reason, { fashionPriority, fashionOccasion: timing.Threads.occasion }),
    recommendation("X", xAngle, learned.X, isSale ? "ranking" : "comparison", "room", timing.X.weekday, timing.X.time, isSale ? "セール情報を昼休みに短く確認できる形で、価格・在庫の最新確認へつなげます。" : "比較と買う前チェックを短く提示し、ROOMで詳細を見る流れを作ります。", { fashionPriority: isSale ? "cost" : fashionPriority, fashionOccasion: timing.X.occasion }),
  ];
}

function fashionRecommendationTiming(category, isSale) {
  if (isSale) {
    return {
      Instagram: { weekday: 5, time: "20:00", occasion: "weekend" },
      Threads: { weekday: 5, time: "12:15", occasion: "weekend", reason: "セールを確認しやすい昼休みに、気になる理由と確認点を短く共有します。" },
      X: { weekday: 5, time: "12:10", occasion: "weekend" },
    };
  }
  if (["バッグ", "アクセサリー"].includes(category)) {
    return {
      Instagram: { weekday: 5, time: "20:30", occasion: "date" },
      Threads: { weekday: 4, time: "21:00", occasion: "date", reason: "週末前の夜に、いつもの服へ可愛さを足す小物として会話を作ります。" },
      X: { weekday: 5, time: "12:15", occasion: "date" },
    };
  }
  if (["アウター", "シューズ"].includes(category)) {
    return {
      Instagram: { weekday: 0, time: "20:30", occasion: "campus" },
      Threads: { weekday: 2, time: "07:45", occasion: "campus", reason: "朝の服選びと天気を意識する時間に、実用性を含む短い発見として届けます。" },
      X: { weekday: 2, time: "12:15", occasion: "office" },
    };
  }
  return {
    Instagram: { weekday: 0, time: "20:30", occasion: "date" },
    Threads: { weekday: 2, time: "21:00", occasion: "campus", reason: "平日夜に、商品説明ではなく『今日気になった理由』を短く話す共感型です。" },
    X: { weekday: 4, time: "20:00", occasion: "office" },
  };
}

function recommendation(platform, angle, learned, fallbackPattern, goal, weekday, time, reason, settings = {}) {
  const useLearned = learned?.sampleSize >= 2;
  return {
    platform,
    angle,
    pattern: useLearned ? learned.pattern : fallbackPattern,
    goal,
    weekday,
    dayLabel: ["日", "月", "火", "水", "木", "金", "土"][weekday] + "曜",
    time,
    reason: `${reason}${useLearned ? ` 過去実績から「${viralPatternLabels[learned.pattern]}」を優先します。` : ""}`,
    ...settings,
  };
}

function applyProductRecommendation(product, recommendation) {
  selectedProduct.value = product.id;
  document.querySelector(`#platformTabs button[data-platform="${recommendation.platform}"]`)?.click();
  const angleSelect = document.querySelector("#angleSelect");
  if ([...angleSelect.options].some((option) => option.value === recommendation.angle)) angleSelect.value = recommendation.angle;
  document.querySelector("#viralPatternSelect").value = recommendation.pattern;
  document.querySelector("#goalSelect").value = recommendation.goal;
  const optimization = { room: "click", save: "save", reply: "balanced", follow: "reach" }[recommendation.goal] || "balanced";
  document.querySelector("#optimizationSelect").value = optimization;
  if (recommendation.fashionPriority) document.querySelector("#fashionPrioritySelect").value = recommendation.fashionPriority;
  if (recommendation.fashionOccasion) document.querySelector("#fashionOccasionSelect").value = recommendation.fashionOccasion;
  if (recommendation.travelPriority) document.querySelector("#travelPrioritySelect").value = recommendation.travelPriority;
  renderLearningHint();
}

function applyRecommendedSnsDefaults(product, notify = true) {
  if (!product) return;
  const recommendations = buildProductRecommendations(product);
  const recommendation = recommendations.find((item) => item.platform === activePlatform) || recommendations[0];
  if (!recommendation) return;
  applyProductRecommendation(product, recommendation);

  const text = `${product.name || ""} ${product.hook || ""} ${product.details?.color || ""} ${product.details?.material || ""}`;
  const setSelect = (id, value) => {
    const select = document.querySelector(`#${id}`);
    if (select && [...select.options].some((option) => option.value === value)) select.value = value;
  };
  if (product.category !== "ホテル・旅行") {
    const priority = /素材|綿|コットン|リネン|シアー|ニット|着心地/.test(text)
      ? "material"
      : /骨格|細見え|華奢|ウエスト|脚長/.test(text)
        ? "balance"
        : /高見え|上品|きれいめ|質感/.test(text)
          ? "premium"
          : /プチプラ|価格|コスパ|セール|割引/.test(text)
          ? "cost"
          : "versatility";
    const concern = /透け|汗|雨|撥水|半袖|ノースリーブ|シアー/.test(text)
      ? "weather"
      : /ウエスト|腰|お腹/.test(text)
        ? "waist"
        : /丈|ロング|ミニ|身長/.test(text)
          ? "length"
          : /ストレッチ|歩き|軽量|締め付け/.test(text)
            ? "comfort"
            : "upper";
    const occasion = recommendSocialFashionOccasion(product, text, { priority, concern });
    const emotion = concern === "weather" ? "weather" : priority === "balance" ? "body" : priority === "cost" ? "budget" : priority === "premium" ? "confidence" : "repeat";
    setSelect("audienceSelect", "auto");
    document.querySelector("#audienceSelect")?.setAttribute("data-social-auto-audience", "true");
    setSelect("fashionPrioritySelect", priority);
    setSelect("fashionConcernSelect", concern);
    setSelect("fashionOccasionSelect", occasion);
    setSelect("emotionSelect", emotion);
  } else {
    const travelPriority = /駅|アクセス|徒歩|空港/.test(text) ? "access" : /温泉|大浴場/.test(text) ? "spa" : /朝食|食事|レストラン/.test(text) ? "food" : /安|料金|クーポン/.test(text) ? "cost" : "room";
    setSelect("travelPrioritySelect", travelPriority);
    setSelect("emotionSelect", "confidence");
  }
  setSelect("hookSelect", "auto");
  setSelect("ownershipSelect", "considering");
  saveGeneratorPreferences();
  renderSocialGeminiProductPreview();
  markSocialGeminiPromptStale();
  if (notify) showToast(`${product.name}に合うSNS設定を自動で選びました`);
}

function recommendSocialFashionOccasion(product, text = "", meta = {}) {
  const base = ["campus", "office", "date", "weekend", "cafeGirls"].filter((value) => fashionOccasionLabels[value]);
  const candidates = [...base];
  const push = (...values) => values.forEach((value) => {
    if (fashionOccasionLabels[value]) candidates.push(value);
  });
  const source = `${text || ""} ${product?.category || ""} ${product?.name || ""}`;
  if (/通勤|オフィス|仕事|ジャケット|ブラウス|シャツ|パンツ|きちんと/.test(source)) {
    push("office", "presentation", "internship", "afterWork", "coldOffice");
  }
  if (/大学|授業|ゼミ|発表|通学|キャンパス/.test(source)) {
    push("campus", "seminar", "library", "presentation");
  }
  if (/デート|カフェ|レストラン|ワンピ|スカート|ブラウス|お呼ばれ/.test(source)) {
    push("date", "dinner", "museum", "brunch", "movie", "hotelLunch");
  }
  if (/推し|ライブ|イベント|遠征|写真|映え/.test(source)) {
    push("oshi", "concert", "photoDay", "girlsNight");
  }
  if (/旅行|トラベル|街歩き|リゾート|海|空港|軽量|歩きやす/.test(source)) {
    push("travel", "airport", "resort", "weekend", "photoDay");
  }
  if (/雨|撥水|濡れ|梅雨/.test(source) || meta.concern === "weather") push("rainyCommute", "office", "oneMile");
  if (/暑|汗|接触冷感|UV|半袖|ノースリーブ/.test(source)) push("hotDay", "picnic", "shopping");
  if (/冷房|カーデ|羽織|アウター/.test(source)) push("coldOffice", "afterWork", "movie");
  if (/結婚式|二次会|パーティ|お呼ばれ/.test(source)) push("weddingGuest", "dinner", "hotelLunch");
  if (/親|家族|帰省|上品|清楚/.test(source)) push("familyMeet", "brunch", "office");
  if (["バッグ", "シューズ", "アクセサリー"].includes(product?.category)) {
    push("shopping", "museum", "date", "girlsNight", "photoDay", "oneMile");
  }
  const unique = [...new Set(candidates)].filter((value) => fashionOccasionLabels[value]);
  return chooseSocialLotteryValue("fashionOccasion", activePlatform, unique, `${product?.id || "product"}-${meta.priority || ""}-${meta.concern || ""}`);
}

function scheduleProductRecommendation(product, recommendation) {
  const scheduled = nextWeekdayAt(recommendation.weekday, recommendation.time);
  state.calendar.unshift({
    id: createId(),
    date: scheduled.date,
    time: recommendation.time,
    platform: recommendation.platform,
    productId: product.id,
    pattern: recommendation.pattern,
    copy: `${product.name}\n${recommendation.angle}｜${viralPatternLabels[recommendation.pattern]}\n${recommendation.reason}`,
    done: false,
  });
  saveState();
  renderCalendar();
  showToast(`${recommendation.dayLabel} ${recommendation.time}の予定に追加しました`);
}

function nextWeekdayAt(weekday, time) {
  const now = new Date();
  const [hour, minute] = time.split(":").map(Number);
  const target = new Date(now);
  let days = (weekday - now.getDay() + 7) % 7;
  target.setHours(hour, minute, 0, 0);
  if (days === 0 && target <= now) days = 7;
  target.setDate(now.getDate() + days);
  const date = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, "0")}-${String(target.getDate()).padStart(2, "0")}`;
  return { date, time };
}

function renderProductOptions() {
  const previous = selectedProduct.value;
  selectedProduct.innerHTML = "";
  state.products.forEach((product) => {
    const option = document.createElement("option");
    option.value = product.id;
    option.textContent = `${product.name} / ${product.category}`;
    selectedProduct.appendChild(option);
  });
  if ([...selectedProduct.options].some((option) => option.value === previous)) selectedProduct.value = previous;
  document.querySelector("#todayFocus").textContent = state.products[0]?.name || "商品を追加";
  renderSocialGeminiProductPreview();
}

function saveGeneratorPreferences() {
  const ids = [
    "selectedProduct", "angleSelect", "audienceSelect", "goalSelect", "optimizationSelect",
    "emotionSelect", "hookSelect", "ownershipSelect", "viralPatternSelect", "seasonSelect",
    "toneSelect", "fashionOccasionSelect", "fashionPrioritySelect", "fashionConcernSelect",
    "travelCompanionSelect", "travelPrioritySelect", "postBrief",
  ];
  const values = {};
  ids.forEach((id) => {
    const element = document.querySelector(`#${id}`);
    if (element) values[id] = element.value;
  });
  state.generatorSettings = { platform: activePlatform, values };
  saveState();
}

function restoreGeneratorPreferences() {
  const preferences = state.generatorSettings;
  if (!preferences) {
    renderAngleOptions();
    return;
  }
  if (["Instagram", "Threads", "X"].includes(preferences.platform)) activePlatform = preferences.platform;
  document.querySelectorAll("#platformTabs button").forEach((button) => {
    button.classList.toggle("active", button.dataset.platform === activePlatform);
  });
  const values = preferences.values || {};
  Object.entries(values).forEach(([id, value]) => {
    if (id === "angleSelect") return;
    const element = document.querySelector(`#${id}`);
    if (!element) return;
    if (element.tagName === "SELECT" && ![...element.options].some((option) => option.value === value)) return;
    element.value = value;
  });
  renderAngleOptions();
  const angleSelect = document.querySelector("#angleSelect");
  if ([...angleSelect.options].some((option) => option.value === values.angleSelect)) angleSelect.value = values.angleSelect;
  renderSocialGeminiProductPreview();
  document.dispatchEvent(new Event('hanako-sns-ui-change'));
}

function renderSocialGeminiProductPreview() {
  const target = document.querySelector("#snsGeminiProductPreview");
  if (!target) return;
  const product = state.products.find((item) => item.id === selectedProduct.value) || state.products[0];
  if (!product) {
    target.innerHTML = `<p class="muted">商品を登録すると、選んだAIへ渡す画像と商品情報がここに表示されます。</p>`;
    renderSocialGeminiProgress();
    return;
  }
  const imageUrl = safeHttpUrl(product.image);
  const productUrl = safeHttpUrl(product.url);
  target.innerHTML = `
    ${imageUrl ? `<img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(product.name)}">` : `<span class="sns-gemini-product-placeholder">品</span>`}
    <div class="sns-gemini-product-copy">
      <span>${escapeHtml(activePlatform)}で使用</span>
      <strong>${escapeHtml(product.name)}</strong>
      <small>${escapeHtml([product.category, product.price].filter(Boolean).join(" / "))}</small>
    </div>
    <div class="sns-gemini-product-links">
      ${imageUrl ? `<a href="${escapeHtml(imageUrl)}" target="_blank" rel="noopener noreferrer">商品画像を開く</a>` : ""}
      ${productUrl ? `<a href="${escapeHtml(productUrl)}" target="_blank" rel="noopener noreferrer">商品ページ</a>` : ""}
    </div>`;
  renderSocialGeminiProgress();
  updateSocialReferenceBoardPreview();
}

function safeHttpUrl(value) {
  try {
    const url = new URL(String(value || ""), window.location.href);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function normalizeRakutenImportUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  const compact = raw.replace(/^\/+/, "");
  if (/^(room|item|books|travel|brandavenue)\.rakuten\.(co\.jp|com)\//i.test(compact)) {
    return `https://${compact}`;
  }
  if (/^www\.rakuten\.(co\.jp|com)\//i.test(compact)) return `https://${compact}`;
  if (/^jp\//i.test(compact) || /^[a-z0-9_-]+\/\d{8,}/i.test(compact) || /^room_[a-z0-9_-]+\/items\//i.test(compact)) {
    return `https://room.rakuten.co.jp/${compact}`;
  }
  return raw;
}

function bindCoordinateActions() {
  if (!coordinateOutput || !coordBoard) return;
  populateCoordinateOverseasCities();
  applyRandomCoordinateLocation();
  const coordinateImportUrl = document.querySelector("#coordProductUrl");
  const coordinateImportButton = document.querySelector("#coordImportProduct");
  let coordinateImportController;
  bindCoordinateMarket(() => Boolean(coordinateImportController));
  let coordinatePasteTimer;
  const resetImportButton = () => {
    coordinateImportButton.disabled = false;
    coordinateImportButton.textContent = "商品を読み込む";
  };
  const cancelCoordinateImport = () => {
    if (!coordinateImportController) return;
    coordinateImportController.abort();
    coordinateSelectionController?.abort();
    coordinateImportController = null;
    resetImportButton();
  };
  const importCoordinateProduct = async () => {
    if (coordinateImportButton.disabled) return;
    const controller = new AbortController();
    coordinateImportController = controller;
    coordinateImportButton.disabled = true;
    coordinateImportButton.textContent = "読込中...";
    try {
      await importProductForCoordinate(coordinateImportUrl, controller.signal);
    } finally {
      if (coordinateImportController === controller) {
        coordinateImportController = null;
        resetImportButton();
      }
    }
  };
  coordinateImportButton?.addEventListener("click", importCoordinateProduct);
  coordinateImportUrl?.addEventListener("input", cancelCoordinateImport);
  coordinateImportUrl?.addEventListener("paste", () => {
    clearTimeout(coordinatePasteTimer);
    coordinatePasteTimer = window.setTimeout(importCoordinateProduct, 0);
  });
  document.querySelector("#clearCoordProductUrl")?.addEventListener("click", () => {
    clearTimeout(coordinatePasteTimer);
    cancelCoordinateImport();
    coordinateImportUrl.value = "";
    showCoordinateImportStatus("URLをクリアしました。次の商品URLを貼り付けられます。");
    coordinateImportUrl.focus();
  });
  coordinateImportUrl?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      importCoordinateProduct();
    }
  });
  document.querySelector("#coordPhoto")?.addEventListener("change", uploadCoordinatePhotos);
  document.querySelector("#coordPhotoLibrary")?.addEventListener("click", handleCoordinatePhotoLibraryClick);
  document.querySelector("#homeCoordPhoto")?.addEventListener("change", uploadCoordinatePhotos);
  document.querySelector("#homeCoordPhotoLibrary")?.addEventListener("click", handleCoordinatePhotoLibraryClick);
  document.querySelector("#replaceCoordPhoto")?.addEventListener("change", replaceMissingCoordinatePhoto);
  document.querySelector("#retryHomePhotoRestore")?.addEventListener("click", async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    button.textContent = "写真を復元中…";
    try {
      await refreshCoordinatePhotoLibraryUrls();
    } finally {
      button.disabled = false;
      button.textContent = "表示されない写真を復元";
    }
  });
  document.querySelector("#coordMainProduct")?.addEventListener("change", (event) => {
    cancelCoordinateImport();
    coordinateSelectionController?.abort();
    const product = state.products.find((item) => item.id === event.currentTarget.value);
    if (product) applyRecommendedCoordinateDefaults(coordinateProductForSelection(product));
  });
  document.querySelector("#coordImagePattern")?.addEventListener("change", (event) => {
    if (isHanakoTeacherPattern(event.currentTarget.value)) applySelectedHanakoTeacher();
    else updateHanakoTeacherPreview();
    if (coordinateOutput.value.trim()) {
      const coordinate = getSelectedCoordinate();
      setCoordinatePrompts(coordinate);
      drawCoordinateBoard(coordinate, coordinateOutput.value);
    }
  });
  document.querySelector("#coordLocation")?.addEventListener("change", () => {
    updateCoordinateCityVisibility();
    refreshCoordinatePromptsAfterSettingChange();
  });
  document.querySelector("#coordCity")?.addEventListener("change", () => {
    rememberUsedOverseasCity("coordinate", document.querySelector("#coordCity")?.value);
    refreshCoordinatePromptsAfterSettingChange();
  });
  document.querySelector("#coordPose")?.addEventListener("change", refreshCoordinatePromptsAfterSettingChange);
  applyRandomCoordinatePose();
  document.querySelector("#rerollHanakoTeacher")?.addEventListener("click", () => {
    activateHanakoTeacherMode("random", true, true);
  });
  document.querySelector("#autoCoordinate")?.addEventListener("click", () => autoSelectCoordinateItems());
  document.querySelector("#generateCoordinate")?.addEventListener("click", async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      await generateCoordinateFromControls();
    } catch (error) {
      showCoordinateImportStatus(error.message || "コーデを作成できませんでした", true);
    } finally {
      button.disabled = false;
    }
  });
  document.querySelectorAll("#coordOnepiece, #coordTop, #coordBottom, #coordBag, #coordShoes, #coordAccessory")
    .forEach((select) => select.addEventListener("change", () => {
      coordinateSelectionController?.abort();
      select.dataset.manual = "true";
    }));
  document.querySelectorAll("#coordStyle, #coordOccasion, #coordSeason, #coordColorMood, #coordConcern, #coordPriority")
    .forEach((select) => select.addEventListener("change", () => {
      coordinateSelectionController?.abort();
      document.querySelector("#coordMainProduct").dataset.reselect = "true";
    }));
  document.querySelector("#copyCoordinateText")?.addEventListener("click", () => copyText(coordinateOutput.value));
  document.querySelector("#copyGeminiImagePrompt")?.addEventListener("click", copyCoordinateImagePrompt);
  document.querySelector("#copyGeminiCaptionPrompt")?.addEventListener("click", () => copyText(coordGeminiCaptionPrompt.value));
  document.querySelector("#openGemini")?.addEventListener("click", openGemini);
  document.querySelector("#shareCoordinateToGemini")?.addEventListener("click", shareCoordinateToGemini);
  document.querySelector("#downloadCoordinateBoard")?.addEventListener("click", downloadCoordinateBoard);
  document.querySelector("#coordGeneratedImage")?.addEventListener("change", previewGeneratedCoordinateImage);
  bindHanakoTeacherSelector();
  updateHanakoTeacherPreview();
}

function bindSocialDirectProductImport() {
  const urlInput = document.querySelector("#socialProductUrl");
  const importButton = document.querySelector("#socialImportAndGenerate");
  const clearButton = document.querySelector("#socialClearProductUrl");
  if (!urlInput || urlInput.dataset.bound) return;
  urlInput.dataset.bound = "true";
  const importSocialProduct = () => importProductForSocial(urlInput, importButton);
  importButton?.addEventListener("click", importSocialProduct);
  urlInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      importSocialProduct();
    }
  });
  urlInput.addEventListener("paste", () => {
    window.setTimeout(() => {
      if (/rakuten|room\.rakuten/i.test(urlInput.value)) {
        showSocialImportStatus("URLを確認しました。「SNS投稿を作る」を押すと商品を読み込みます。");
      }
    }, 0);
  });
  clearButton?.addEventListener("click", () => {
    urlInput.value = "";
    showSocialImportStatus("URLをクリアしました。次の商品URLを貼り付けられます。");
    urlInput.focus();
  });
}

function isHanakoTeacherPattern(pattern = document.querySelector("#coordImagePattern")?.value) {
  const normalized = String(pattern || "").replace(/\s+/g, "").trim();
  return normalized === "ハナコ先生の吹き出し解説"
    || (normalized.includes("ハナコ先生") && normalized.includes("吹き出し"));
}

async function uploadCoordinatePhotos(event) {
  const files = [...(event.target.files || [])];
  event.target.value = "";
  if (!files.length) return;
  const status = document.querySelector(event.target.id === "homeCoordPhoto" ? "#homeCoordPhotoStatus" : "#coordPhotoStatus");
  if (!cloudSync.signedIn) {
    const message = "先に画面上の同期設定からログインしてください";
    if (status) {
      status.textContent = message;
      status.classList.add("error");
    }
    return showToast(message);
  }
  const available = Math.max(0, COORDINATE_PHOTO_LIMIT - state.coordinatePhotos.length);
  if (!available) return showToast(`写真は${COORDINATE_PHOTO_LIMIT}枚までです。入れ替える写真を削除してください`);
  const targets = files.slice(0, available);
  try {
    status?.classList.remove("error");
    if (status) status.textContent = `${targets.length}枚を安全に保存しています…`;
    let uploadedCount = 0;
    for (const file of targets) {
      const extension = String(file.name || "").split(".").pop().toLowerCase();
      const looksLikeImage = file.type.startsWith("image/") || ["jpg", "jpeg", "png", "webp", "heic", "heif", "avif"].includes(extension);
      if (!looksLikeImage) throw new Error("画像ファイルを選んでください");
      if (file.size > 10 * 1024 * 1024) throw new Error("写真は1枚10MB以下にしてください");
      const uploaded = await cloudSync.uploadPrivateImage(file);
      // 表示できた端末プレビューだけを「保存済み」と扱わない。クラウドの実体を再取得して確認する。
      const verifiedCopy = await cloudSync.downloadPrivateImage(uploaded.path);
      if (!verifiedCopy.size) throw new Error("クラウドに保存した写真を確認できませんでした。もう一度お試しください");
      const photo = {
        id: createId(),
        name: file.name || `全身写真${state.coordinatePhotos.length + 1}`,
        path: uploaded.path,
        signedUrl: uploaded.signedUrl,
        expiresAt: uploaded.expiresAt,
        createdAt: new Date().toISOString(),
      };
      coordinatePhotoDataUrl = await persistCoordinatePhotoPreview(photo.id, verifiedCopy);
      state.coordinatePhotos.push(photo);
      state.selectedCoordinatePhotoId = photo.id;
      uploadedCount += 1;
    }
    if (!uploadedCount) throw new Error("写真を読み込めませんでした。写真アプリから画像を選び直してください");
    saveState();
    markRoomImagePromptStale();
    markSocialGeminiPromptStale();
    coordinateBoardDataUrl = "";
    coordinateBoardHasPerson = false;
    renderCoordinatePhotoLibrary();
    if (coordinateOutput.value.trim()) await drawCoordinateBoard(getSelectedCoordinate(), coordinateOutput.value);
    showToast(`${uploadedCount}枚の写真を保存しました`);
  } catch (error) {
    const message = error.message || "写真を保存できませんでした";
    if (status) {
      status.textContent = message;
      status.classList.add("error");
    }
    showToast(message);
  }
}

function restoreCoordinatePhotoSelection(target, currentPhotoId = "") {
  target.coordinatePhotos = Array.isArray(target.coordinatePhotos) ? target.coordinatePhotos : [];
  const hasPhoto = (id) => id && target.coordinatePhotos.some((photo) => photo?.id === id);
  if (!hasPhoto(target.defaultCoordinatePhotoId)) target.defaultCoordinatePhotoId = "";
  target.selectedCoordinatePhotoId = [currentPhotoId, target.defaultCoordinatePhotoId, target.selectedCoordinatePhotoId]
    .find(hasPhoto) || target.coordinatePhotos[0]?.id || "";
}

async function handleCoordinatePhotoLibraryClick(event) {
  const replaceButton = event.target.closest("[data-replace-coordinate-photo]");
  if (replaceButton) {
    event.stopPropagation();
    const input = document.querySelector("#replaceCoordPhoto");
    if (input) {
      input.dataset.photoId = replaceButton.dataset.replaceCoordinatePhoto;
      input.click();
    }
    return;
  }
  const deleteButton = event.target.closest("[data-delete-coordinate-photo]");
  if (deleteButton) {
    event.stopPropagation();
    const photo = state.coordinatePhotos.find((item) => item.id === deleteButton.dataset.deleteCoordinatePhoto);
    if (!photo) return;
    try {
      await cloudSync.removePrivateImage(photo.path);
      await removeCoordinatePhotoPreview(photo.id);
      coordinatePhotoPreviewErrors.delete(photo.id);
      state.coordinatePhotos = state.coordinatePhotos.filter((item) => item.id !== photo.id);
      restoreCoordinatePhotoSelection(state, state.selectedCoordinatePhotoId);
      saveState();
      markRoomImagePromptStale();
      markSocialGeminiPromptStale();
      coordinateBoardDataUrl = "";
      coordinateBoardHasPerson = false;
      renderCoordinatePhotoLibrary();
      showToast("写真を削除しました");
    } catch (error) {
      showToast(error.message || "写真を削除できませんでした");
    }
    return;
  }
  const defaultButton = event.target.closest("[data-default-coordinate-photo]");
  const selectButton = event.target.closest("[data-select-coordinate-photo]");
  const photoId = defaultButton?.dataset.defaultCoordinatePhoto || selectButton?.dataset.selectCoordinatePhoto;
  if (!photoId || !state.coordinatePhotos.some((photo) => photo.id === photoId)) return;
  if (defaultButton) state.defaultCoordinatePhotoId = photoId;
  state.selectedCoordinatePhotoId = photoId;
  saveState();
  markRoomImagePromptStale();
  markSocialGeminiPromptStale();
  coordinateBoardDataUrl = "";
  coordinateBoardHasPerson = false;
  renderCoordinatePhotoLibrary();
  showToast(defaultButton ? "次回から使う既定の写真を保存しました" : "今回使う写真を選びました");
  try {
    await ensureSelectedCoordinatePhotoUrl();
    saveState();
    renderCoordinatePhotoLibrary();
    if (coordinateOutput.value.trim()) drawCoordinateBoard(getSelectedCoordinate(), coordinateOutput.value);
  } catch (error) {
    const message = "写真は選択済みです。画像URLは生成時にもう一度更新します。";
    document.querySelectorAll("#coordPhotoStatus, #homeCoordPhotoStatus, #snsCoordPhotoStatus").forEach((status) => {
      status.textContent = message;
      status.classList.add("error");
    });
    showToast(message);
  }
}

function renderCoordinatePhotoLibrary() {
  state.coordinatePhotos ||= [];
  const selected = getSelectedCoordinatePhoto();
  coordinatePhotoDataUrl = selected ? getCoordinatePhotoDisplaySrc(selected) : "";
  const libraryHtml = state.coordinatePhotos.length ? state.coordinatePhotos.map((photo, index) => {
    const isDefault = photo.id === state.defaultCoordinatePhotoId;
    return `
      <div class="coord-photo-card${photo.id === selected?.id ? " selected" : ""}">
        <button type="button" data-select-coordinate-photo="${escapeHtml(photo.id)}" aria-label="${index + 1}枚目の写真を今回使う" aria-pressed="${photo.id === selected?.id}">
          ${renderCoordinatePhotoThumb(photo, index)}
          <strong>${escapeHtml(photo.name || `写真${index + 1}`)}</strong>
        </button>
        <button class="coord-photo-default" type="button" data-default-coordinate-photo="${escapeHtml(photo.id)}"
          aria-label="${isDefault ? `${index + 1}枚目は既定の写真` : `${index + 1}枚目を既定の写真にする`}"${isDefault ? " disabled" : ""}>${isDefault ? "既定の写真" : "既定にする"}</button>
        <button class="coord-photo-delete" type="button" data-delete-coordinate-photo="${escapeHtml(photo.id)}" aria-label="この写真を削除">×</button>
        ${coordinatePhotoPreviewErrors.has(photo.id) && !coordinatePhotoPreviewCache.has(photo.id) ? `<button class="coord-photo-replace" type="button" data-replace-coordinate-photo="${escapeHtml(photo.id)}">元写真を選び直す</button>` : ""}
      </div>`;
  }).join("") : `<p class="muted">まだ写真がありません。「写真を追加」から登録してください。</p>`;
  document.querySelectorAll("#coordPhotoLibrary, #homeCoordPhotoLibrary, #snsCoordPhotoLibrary").forEach((target) => {
    target.innerHTML = libraryHtml;
  });
  const selectedName = selected?.name || "未選択";
  const unavailableCount = state.coordinatePhotos.filter((photo) => !coordinatePhotoPreviewCache.has(photo.id)).length;
  const failedPhotos = state.coordinatePhotos.filter((photo) => coordinatePhotoPreviewErrors.has(photo.id) && !coordinatePhotoPreviewCache.has(photo.id));
  const failedCount = failedPhotos.length;
  const failureHint = failedPhotos.length ? `（${failedPhotos.map((photo) => `${photo.name || "写真"}: ${coordinatePhotoPreviewErrors.get(photo.id)}`).join("／")}）` : "";
  const statusText = cloudSync.signedIn
    ? `${state.coordinatePhotos.length}/${COORDINATE_PHOTO_LIMIT}枚登録中。今回使う写真：${selectedName}${failedCount ? `｜${failedCount}枚はクラウドと端末の写真を確認してください${failureHint}。元写真が残っていれば各枠から選び直せます` : unavailableCount ? `｜${unavailableCount}枚の画像を復元中` : ""}`
    : "写真を追加・更新するには、クラウド同期へログインしてください。";
  const retryButton = document.querySelector("#retryHomePhotoRestore");
  if (retryButton) retryButton.hidden = !cloudSync.signedIn || unavailableCount === 0;
  document.querySelectorAll("#coordPhotoStatus, #homeCoordPhotoStatus, #snsCoordPhotoStatus").forEach((status) => {
    status.textContent = statusText;
    status.classList.toggle("error", failedCount > 0);
  });
  renderRoomImagePhotoPreview();
  hydrateCoordinatePhotoPreviews();
}

function renderCoordinatePhotoThumb(photo, index) {
  const src = getCoordinatePhotoDisplaySrc(photo);
  if (src) return `<img src="${escapeHtml(src)}" alt="保存した全身写真${index + 1}">`;
  const failed = coordinatePhotoPreviewErrors.has(photo.id);
  const reason = failed ? coordinatePhotoPreviewErrors.get(photo.id) || "" : "";
  return `<div class="coord-photo-thumb-empty" aria-label="保存した全身写真${index + 1}を${failed ? `復元できませんでした。${reason}` : "復元中"}">${failed ? "復元失敗" : "復元中"}</div>`;
}

function getCoordinatePhotoDisplaySrc(photo) {
  if (!photo?.id) return "";
  const localPreview = coordinatePhotoPreviewCache.get(photo.id);
  if (localPreview) return localPreview;
  if (coordinatePhotoPreviewErrors.has(photo.id)) return "";
  if (photo.signedUrl && Number(photo.expiresAt || 0) - Date.now() > 60 * 1000) return photo.signedUrl;
  return "";
}

async function hydrateCoordinatePhotoPreviews() {
  if (coordinatePhotoPreviewHydrating || !state.coordinatePhotos?.length) return;
  const missing = state.coordinatePhotos.filter((photo) => photo?.id && !coordinatePhotoPreviewCache.has(photo.id) && !coordinatePhotoPreviewErrors.has(photo.id));
  if (!missing.length) return;
  coordinatePhotoPreviewHydrating = true;
  let changed = false;
  let failed = false;
  try {
    for (const photo of missing) {
      photo.path ||= recoverPrivatePhotoPath(photo.signedUrl);
      const localPreview = await readPersistedCoordinatePhotoPreview(photo.id);
      if (localPreview) {
        coordinatePhotoPreviewCache.set(photo.id, localPreview);
        changed = true;
        continue;
      }
      if ((photo.signedUrl && Number(photo.expiresAt || 0) - Date.now() > 60 * 1000) || (cloudSync.signedIn && photo.path)) {
        try {
          const preview = await loadCoordinatePhotoPreview(photo);
          if (preview) changed = true;
          else {
            coordinatePhotoPreviewErrors.set(photo.id, "写真の保存先を確認できませんでした");
            failed = true;
          }
        } catch (error) {
          coordinatePhotoPreviewErrors.set(photo.id, error.message || "写真を復元できませんでした");
          failed = true;
        }
      } else if (cloudSync.signedIn) {
        coordinatePhotoPreviewErrors.set(photo.id, "写真の保存先を確認できませんでした");
        failed = true;
      }
    }
  } finally {
    coordinatePhotoPreviewHydrating = false;
  }
  if (changed || failed) renderCoordinatePhotoLibrary();
}

function getSelectedCoordinatePhoto() {
  return state.coordinatePhotos?.find((photo) => photo.id === state.selectedCoordinatePhotoId) || state.coordinatePhotos?.[0] || null;
}

async function ensureSelectedCoordinatePhotoUrl() {
  const photo = getSelectedCoordinatePhoto();
  if (!photo) return "";
  photo.path ||= recoverPrivatePhotoPath(photo.signedUrl);
  if (photo.signedUrl && Number(photo.expiresAt || 0) - Date.now() > 10 * 60 * 1000) {
    await loadCoordinatePhotoPreview(photo);
    return photo.signedUrl;
  }
  if (!cloudSync.signedIn) throw new Error("写真URLの更新にはクラウド同期へのログインが必要です");
  const signed = await cloudSync.createSignedImageUrl(photo.path);
  Object.assign(photo, signed);
  await loadCoordinatePhotoPreview(photo);
  return photo.signedUrl;
}

async function loadCoordinatePhotoPreview(photo = getSelectedCoordinatePhoto()) {
  if (!photo) {
    coordinatePhotoDataUrl = "";
    return "";
  }
  if (coordinatePhotoPreviewCache.has(photo.id)) {
    coordinatePhotoDataUrl = coordinatePhotoPreviewCache.get(photo.id);
    return coordinatePhotoDataUrl;
  }
  const localPreview = await readPersistedCoordinatePhotoPreview(photo.id);
  if (localPreview) {
    coordinatePhotoPreviewCache.set(photo.id, localPreview);
    coordinatePhotoDataUrl = localPreview;
    return localPreview;
  }
  photo.path ||= recoverPrivatePhotoPath(photo.signedUrl);
  if (cloudSync.signedIn && photo.path) {
    try {
      const dataUrl = await persistCoordinatePhotoPreview(photo.id, await cloudSync.downloadPrivateImage(photo.path));
      coordinatePhotoPreviewErrors.delete(photo.id);
      coordinatePhotoDataUrl = dataUrl;
      return dataUrl;
    } catch (error) {
      const detail = error?.status === 404 ? "クラウドに元画像が見つかりません" : error?.message || "クラウドから写真を復元できませんでした";
      coordinatePhotoPreviewErrors.set(photo.id, detail);
    }
  }
  if (!photo.signedUrl && cloudSync.signedIn && photo.path) Object.assign(photo, await cloudSync.createSignedImageUrl(photo.path));
  if (!photo.signedUrl) {
    coordinatePhotoPreviewErrors.set(photo.id, photo.path ? "クラウド画像のURLを発行できません" : "保存先情報がありません。端末とクラウドに写真があるか確認してください");
    return "";
  }
  let response;
  try {
    response = await fetch(photo.signedUrl, { cache: "no-store" });
    if (!response.ok) throw new Error(`photo fetch ${response.status}`);
  } catch (error) {
    if (!cloudSync.signedIn || !photo.path) throw new Error("保存した写真を読み込めませんでした");
    Object.assign(photo, await cloudSync.createSignedImageUrl(photo.path));
    response = await fetch(photo.signedUrl, { cache: "no-store" });
    if (!response.ok) throw new Error(response.status === 404 ? "クラウドに元画像が見つかりません" : "保存した写真を読み込めませんでした");
  }
  const dataUrl = await persistCoordinatePhotoPreview(photo.id, await response.blob());
  coordinatePhotoPreviewCache.set(photo.id, dataUrl);
  coordinatePhotoPreviewErrors.delete(photo.id);
  coordinatePhotoDataUrl = dataUrl;
  persistAppStateSafely();
  return dataUrl;
}

async function requestPersistentPhotoStorage() {
  if (!navigator.storage?.persist) return false;
  try {
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

function openPrivateMediaDb() {
  if (!("indexedDB" in window)) return Promise.resolve(null);
  return new Promise((resolve) => {
    const request = indexedDB.open(PRIVATE_MEDIA_DB, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PRIVATE_MEDIA_STORE)) db.createObjectStore(PRIVATE_MEDIA_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
    request.onblocked = () => resolve(null);
  });
}

async function writePrivateMediaAsset(key, blob) {
  const db = await openPrivateMediaDb();
  if (!db || !blob) return false;
  return new Promise((resolve) => {
    const transaction = db.transaction(PRIVATE_MEDIA_STORE, "readwrite");
    transaction.objectStore(PRIVATE_MEDIA_STORE).put(blob, key);
    transaction.oncomplete = () => { db.close(); resolve(true); };
    transaction.onerror = () => { db.close(); resolve(false); };
    transaction.onabort = () => { db.close(); resolve(false); };
  });
}

async function readPrivateMediaAsset(key) {
  const db = await openPrivateMediaDb();
  if (!db) return null;
  return new Promise((resolve) => {
    const transaction = db.transaction(PRIVATE_MEDIA_STORE, "readonly");
    const request = transaction.objectStore(PRIVATE_MEDIA_STORE).get(key);
    request.onsuccess = () => resolve(request.result instanceof Blob ? request.result : null);
    request.onerror = () => resolve(null);
    transaction.oncomplete = () => db.close();
    transaction.onerror = () => db.close();
  });
}

async function deletePrivateMediaAsset(key) {
  const db = await openPrivateMediaDb();
  if (!db) return false;
  return new Promise((resolve) => {
    const transaction = db.transaction(PRIVATE_MEDIA_STORE, "readwrite");
    transaction.objectStore(PRIVATE_MEDIA_STORE).delete(key);
    transaction.oncomplete = () => { db.close(); resolve(true); };
    transaction.onerror = () => { db.close(); resolve(false); };
    transaction.onabort = () => { db.close(); resolve(false); };
  });
}

function privatePhotoAssetKey(photoId) {
  return `photo:${photoId}`;
}

async function persistCoordinatePhotoPreview(photoId, sourceBlob) {
  const dataUrl = await createCanvasCompatiblePhotoPreview(sourceBlob);
  coordinatePhotoPreviewCache.set(photoId, dataUrl);
  const file = dataUrlToFile(dataUrl, `${photoId}.jpg`);
  await writePrivateMediaAsset(privatePhotoAssetKey(photoId), file);
  if ("caches" in window) {
    try {
      const cache = await caches.open(COORDINATE_PHOTO_CACHE);
      await cache.put(coordinatePhotoCacheKey(photoId), new Response(file, { headers: { "Content-Type": file.type || "image/jpeg" } }));
    } catch {
      // メモリ上のプレビューは使えるため、端末保存だけ失敗しても続行する。
    }
  }
  return dataUrl;
}

async function readPersistedCoordinatePhotoPreview(photoId) {
  const indexedBlob = await readPrivateMediaAsset(privatePhotoAssetKey(photoId));
  if (indexedBlob) {
    try { return await readOriginalFileAsDataUrl(indexedBlob); } catch { /* 破損した端末コピーはクラウドから再取得する。 */ }
  }
  if (!("caches" in window)) return "";
  try {
    const cache = await caches.open(COORDINATE_PHOTO_CACHE);
    const response = await cache.match(coordinatePhotoCacheKey(photoId));
    if (!response) return "";
    const blob = await response.blob();
    await writePrivateMediaAsset(privatePhotoAssetKey(photoId), blob);
    return readOriginalFileAsDataUrl(blob);
  } catch {
    return "";
  }
}

async function removeCoordinatePhotoPreview(photoId) {
  coordinatePhotoPreviewCache.delete(photoId);
  await deletePrivateMediaAsset(privatePhotoAssetKey(photoId));
  if (!("caches" in window)) return;
  try {
    const cache = await caches.open(COORDINATE_PHOTO_CACHE);
    await cache.delete(coordinatePhotoCacheKey(photoId));
  } catch {
    // 端末側キャッシュが既に無い場合は何もしない。
  }
}

function coordinatePhotoCacheKey(photoId) {
  return new URL(`./__photo_preview__/${encodeURIComponent(photoId)}`, location.href).href;
}

function recoverPrivatePhotoPath(signedUrl) {
  try {
    const url = new URL(signedUrl || "", location.href);
    const marker = "/object/sign/hanako-private-photos/";
    const index = url.pathname.indexOf(marker);
    if (index < 0) return "";
    return url.pathname.slice(index + marker.length).split("/").map(decodeURIComponent).join("/");
  } catch {
    return "";
  }
}

async function createCanvasCompatiblePhotoPreview(sourceBlob) {
  const original = await readOriginalFileAsDataUrl(sourceBlob);
  const image = await loadImage(original).catch(() => null);
  if (!image) return original;
  const maxSide = 1800;
  const scale = Math.min(1, maxSide / Math.max(image.naturalWidth || image.width, image.naturalHeight || image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round((image.naturalWidth || image.width) * scale));
  canvas.height = Math.max(1, Math.round((image.naturalHeight || image.height) * scale));
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.9);
}

async function refreshCoordinatePhotoLibraryUrls() {
  if (!cloudSync.signedIn || !state.coordinatePhotos?.length) return;
  coordinatePhotoPreviewErrors.clear();
  let repaired = false;
  for (const photo of state.coordinatePhotos) {
    try {
      photo.path ||= recoverPrivatePhotoPath(photo.signedUrl);
      const persisted = await readPersistedCoordinatePhotoPreview(photo.id);
      const localPreview = persisted || coordinatePhotoPreviewCache.get(photo.id) || "";
      if (localPreview) coordinatePhotoPreviewCache.set(photo.id, localPreview);
      if (photo.path) {
        try {
          const remote = await cloudSync.downloadPrivateImage(photo.path);
          if (!remote.size) throw new Error("クラウドの写真が空です");
          if (!localPreview) await persistCoordinatePhotoPreview(photo.id, remote);
          continue;
        } catch (error) {
          if (error?.status !== 404) throw error;
        }
      }
      if (localPreview) {
        const backup = dataUrlToFile(localPreview, `${photo.id}.jpg`);
        const uploaded = await cloudSync.uploadPrivateImage(backup);
        const verified = await cloudSync.downloadPrivateImage(uploaded.path);
        if (!verified.size) throw new Error("再保存した写真を確認できませんでした");
        Object.assign(photo, uploaded);
        repaired = true;
        continue;
      }
      coordinatePhotoPreviewErrors.set(photo.id, "クラウドに元画像がなく、この端末にもコピーがありません");
    } catch (error) {
      coordinatePhotoPreviewErrors.set(photo.id, error.message || "クラウドから写真を復元できませんでした");
    }
  }
  if (repaired) saveState();
  else persistAppStateSafely();
  renderCoordinatePhotoLibrary();
}

async function replaceMissingCoordinatePhoto(event) {
  const file = event.target.files?.[0];
  const photoId = event.target.dataset.photoId;
  event.target.value = "";
  if (!file || !photoId) return;
  const photo = state.coordinatePhotos.find((item) => item.id === photoId);
  if (!photo || !cloudSync.signedIn) return showToast("写真の再登録にはログインが必要です");
  try {
    if (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) throw new Error("10MB以下の画像を選んでください");
    const uploaded = await cloudSync.uploadPrivateImage(file);
    const verified = await cloudSync.downloadPrivateImage(uploaded.path);
    if (!verified.size) throw new Error("再登録した写真を確認できませんでした");
    await persistCoordinatePhotoPreview(photo.id, verified);
    Object.assign(photo, uploaded, { name: file.name });
    coordinatePhotoPreviewErrors.delete(photo.id);
    saveState();
    renderCoordinatePhotoLibrary();
    showToast("元写真を再登録しました");
  } catch (error) {
    coordinatePhotoPreviewErrors.set(photo.id, error.message || "写真を再登録できませんでした");
    renderCoordinatePhotoLibrary();
    showToast(error.message || "写真を再登録できませんでした");
  }
}

function chooseRandomHanakoTeacher() {
  const candidates = hanakoTeacherGuides.filter((guide) => guide.id !== currentHanakoTeacher?.id);
  currentHanakoTeacher = candidates[Math.floor(Math.random() * candidates.length)] || hanakoTeacherGuides[0];
  updateHanakoTeacherPreview();
  return currentHanakoTeacher;
}

function bindHanakoTeacherSelector() {
  const selector = document.querySelector("#coordHanakoTeacher");
  const coverflow = document.querySelector("#teacherCoverflow");
  if (!selector || !coverflow) return;
  const items = getHanakoTeacherCoverflowItems();
  selector.innerHTML = items.map((item) => `<option value="${item.id}">${item.name}</option>`).join("");
  selector.value = hanakoTeacherMode;
  selector.addEventListener("change", (event) => {
    activateHanakoTeacherMode(event.currentTarget.value, true);
  });

  coverflow.innerHTML = items.map((item) => `
    <button class="teacher-coverflow-card" type="button" role="option" aria-selected="false" data-teacher-mode="${item.id}" title="${item.name}">
      <span class="teacher-coverflow-image-wrap">
        <img src="${item.avatar}" alt="">
        ${item.badge ? `<small>${item.badge}</small>` : ""}
      </span>
      <strong>${item.shortName}</strong>
    </button>`).join("");
  coverflow.addEventListener("click", (event) => {
    const card = event.target.closest("[data-teacher-mode]");
    if (card) activateHanakoTeacherMode(card.dataset.teacherMode, true);
  });
  coverflow.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    stepHanakoTeacherCoverflow(event.key === "ArrowRight" ? 1 : -1);
  });
  coverflow.addEventListener("scroll", () => {
    window.requestAnimationFrame(paintHanakoTeacherCoverflow);
    window.clearTimeout(hanakoTeacherCoverflowScrollTimer);
    hanakoTeacherCoverflowScrollTimer = window.setTimeout(selectCenteredHanakoTeacherCard, 140);
  }, { passive: true });
  document.querySelector("#teacherCoverflowPrev")?.addEventListener("click", () => stepHanakoTeacherCoverflow(-1));
  document.querySelector("#teacherCoverflowNext")?.addEventListener("click", () => stepHanakoTeacherCoverflow(1));
  window.addEventListener("resize", paintHanakoTeacherCoverflow, { passive: true });
  syncHanakoTeacherCoverflow(true);
}

function getHanakoTeacherCoverflowItems() {
  const appearanceId = state.appearance?.avatarTheme || "original";
  const appearanceGuide = hanakoTeacherGuides.find((guide) => guide.id === appearanceId)
    || (appearanceId === "custom" && state.appearance?.customAvatar ? {
      id: "custom",
      name: "自作アイコンのハナコ先生",
      avatar: state.appearance.customAvatar,
      tone: "自分で選んだアイコンでコーデを解説",
    } : hanakoTeacherGuides[0]);
  const featuredIds = new Set(["ribbonresort", "marineswim"]);
  const featured = hanakoTeacherGuides.filter((guide) => featuredIds.has(guide.id));
  const remaining = hanakoTeacherGuides.filter((guide) => !featuredIds.has(guide.id));
  return [
    { id: "random", name: "毎回ランダム", shortName: "おまかせ", avatar: currentHanakoTeacher.avatar, badge: "↻" },
    { id: "appearance", name: "選んだアプリアイコン", shortName: "アプリと同じ", avatar: appearanceGuide.avatar, badge: "同じ" },
    ...[...featured, ...remaining].map((guide) => ({ ...guide, shortName: guide.name.replace(/の?ハナコ(先生)?$/, "") })),
  ];
}

function activateHanakoTeacherMode(mode, scrollSelected = true, refreshComment = false) {
  const validModes = new Set(["random", "appearance", ...hanakoTeacherGuides.map((guide) => guide.id)]);
  hanakoTeacherMode = validModes.has(mode) ? mode : "random";
  const selector = document.querySelector("#coordHanakoTeacher");
  if (selector) selector.value = hanakoTeacherMode;
  applySelectedHanakoTeacher();
  syncHanakoTeacherCoverflow(scrollSelected);
  if (coordinateOutput.value.trim()) {
    const coordinate = getSelectedCoordinate();
    if (refreshComment) coordinate.hanakoComment = chooseHanakoTeacherComment(coordinate, true);
    setCoordinatePrompts(coordinate);
    drawCoordinateBoard(coordinate, coordinateOutput.value);
  }
}

function stepHanakoTeacherCoverflow(direction) {
  const items = getHanakoTeacherCoverflowItems();
  const currentIndex = Math.max(0, items.findIndex((item) => item.id === hanakoTeacherMode));
  const nextIndex = Math.min(items.length - 1, Math.max(0, currentIndex + direction));
  activateHanakoTeacherMode(items[nextIndex].id, true);
}

function selectCenteredHanakoTeacherCard() {
  if (Date.now() < hanakoTeacherCoverflowIgnoreUntil) return;
  const coverflow = document.querySelector("#teacherCoverflow");
  if (!coverflow) return;
  const center = coverflow.getBoundingClientRect().left + coverflow.clientWidth / 2;
  const cards = [...coverflow.querySelectorAll("[data-teacher-mode]")];
  const nearest = cards.reduce((best, card) => {
    const rect = card.getBoundingClientRect();
    const distance = Math.abs(rect.left + rect.width / 2 - center);
    return !best || distance < best.distance ? { card, distance } : best;
  }, null);
  const mode = nearest?.card.dataset.teacherMode;
  if (mode && mode !== hanakoTeacherMode) activateHanakoTeacherMode(mode, false);
}

function syncHanakoTeacherCoverflow(scrollSelected = false) {
  const coverflow = document.querySelector("#teacherCoverflow");
  if (!coverflow) return;
  const randomImage = coverflow.querySelector('[data-teacher-mode="random"] img');
  const appearanceImage = coverflow.querySelector('[data-teacher-mode="appearance"] img');
  const appearanceId = state.appearance?.avatarTheme || "original";
  const appearanceGuide = hanakoTeacherGuides.find((guide) => guide.id === appearanceId)
    || (appearanceId === "custom" && state.appearance?.customAvatar ? {
      avatar: state.appearance.customAvatar,
    } : hanakoTeacherGuides[0]);
  if (randomImage) randomImage.src = currentHanakoTeacher.avatar;
  if (appearanceImage) appearanceImage.src = appearanceGuide.avatar;
  coverflow.querySelectorAll("[data-teacher-mode]").forEach((card) => {
    const selected = card.dataset.teacherMode === hanakoTeacherMode;
    card.classList.toggle("selected", selected);
    card.setAttribute("aria-selected", String(selected));
  });
  if (scrollSelected) {
    const selectedCard = coverflow.querySelector(`[data-teacher-mode="${hanakoTeacherMode}"]`);
    if (selectedCard) {
      hanakoTeacherCoverflowIgnoreUntil = Date.now() + 550;
      selectedCard.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }
  window.requestAnimationFrame(paintHanakoTeacherCoverflow);
}

function paintHanakoTeacherCoverflow() {
  const coverflow = document.querySelector("#teacherCoverflow");
  if (!coverflow) return;
  const bounds = coverflow.getBoundingClientRect();
  const center = bounds.left + bounds.width / 2;
  coverflow.querySelectorAll("[data-teacher-mode]").forEach((card) => {
    const rect = card.getBoundingClientRect();
    const offset = Math.max(-2.2, Math.min(2.2, (rect.left + rect.width / 2 - center) / Math.max(82, rect.width)));
    const distance = Math.abs(offset);
    card.style.setProperty("--cover-rotate", `${offset * -24}deg`);
    card.style.setProperty("--cover-scale", String(Math.max(0.72, 1 - distance * 0.16)));
    card.style.setProperty("--cover-opacity", String(Math.max(0.48, 1 - distance * 0.22)));
    card.style.setProperty("--cover-z", String(Math.round(20 - distance * 5)));
  });
}

function applySelectedHanakoTeacher() {
  if (hanakoTeacherMode === "random") return chooseRandomHanakoTeacher();
  const selectedId = hanakoTeacherMode === "appearance" ? state.appearance?.avatarTheme : hanakoTeacherMode;
  currentHanakoTeacher = hanakoTeacherGuides.find((guide) => guide.id === selectedId) || hanakoTeacherGuides[0];
  updateHanakoTeacherPreview();
  return currentHanakoTeacher;
}

function updateHanakoTeacherPreview() {
  const preview = document.querySelector("#hanakoTeacherPreview");
  if (!preview) return;
  preview.hidden = !isHanakoTeacherPattern();
  const avatar = document.querySelector("#hanakoTeacherAvatar");
  const name = document.querySelector("#hanakoTeacherName");
  const tone = document.querySelector("#hanakoTeacherTone");
  if (avatar) avatar.src = currentHanakoTeacher.avatar;
  if (name) name.textContent = currentHanakoTeacher.name;
  if (tone) tone.textContent = currentHanakoTeacher.tone;
  syncHanakoTeacherCoverflow(false);
}

async function importProductForCoordinate(urlInput, signal) {
  const url = normalizeRakutenImportUrl(urlInput?.value.trim());
  if (!url) {
    showCoordinateImportStatus("楽天ROOMまたは楽天市場の商品URLを入力してください", true);
    urlInput?.focus();
    return;
  }
  if (urlInput && urlInput.value.trim() !== url) urlInput.value = url;
  if (!cloudSync.configured) return showCoordinateImportStatus("先にクラウド同期を設定してください", true);
  if (!cloudSync.signedIn) return showCoordinateImportStatus("画面上部の「同期」からログインしてください", true);

  showCoordinateImportStatus("商品情報を読み込んでいます...");
  let registered;
  try {
    let usedFallback = false;
    let imported;
    try {
      imported = normalizeCoordinateImportedProduct(await fetchRakutenProduct(url, signal), url);
    } catch (error) {
      if (signal.aborted) return;
      const saved = state.products.find((item) => item.url && item.image && coordinateProductKey({ url: item.url }) === coordinateProductKey({ url }));
      if (!isRakutenQuotaError(error) && !isRakutenImportNetworkError(error) && !(saved && ["SYNC_HTTP_422","SYNC_HTTP_502","SYNC_HTTP_503"].includes(error.syncCode))) throw error;
      usedFallback = true;
      imported = saved || normalizeCoordinateImportedProduct(buildRoomImportFallbackProduct(url, error), url);
      showCoordinateImportStatus(saved ? "商品情報を更新できなかったため、登録済みの商品を使います。" : isRakutenQuotaError(error)
        ? "楽天APIの取得上限に当たったため、URLから仮登録してコーデを作ります..."
        : "商品取得サーバーに接続できないため、URLから仮登録してコーデを作ります...");
    }
    if (signal.aborted) return;
    if (isDefiniteTravelProduct(imported, url)) throw new Error("このURLは宿泊施設として判定されました。ファッション商品の楽天URLを入力してください");
    const requestedKey = coordinateProductKey({ url });
    const resolvedKey = coordinateProductKey(imported);
    let product = state.products.find((item) => item.url && coordinateProductKey({ url: item.url }) === requestedKey)
      || state.products.find((item) => [requestedKey, resolvedKey].includes(coordinateProductKey(item)));
    if (product) {
      if (!usedFallback) {
        const details = { ...product.details };
        if (details.source === "room-url-fallback") {
          delete details.source;
          delete details.importWarning;
        }
        for (const [key, value] of Object.entries(imported.details || {})) {
          if (value !== "" && value != null) details[key] = value;
        }
        Object.assign(product, enrichProductForOps({
          ...product, details,
          name: imported.name || product.name,
          url: /room\.rakuten\.co\.jp\//i.test(product.url || "") ? product.url : url,
          resolvedUrl: imported.resolvedUrl || product.resolvedUrl,
          image: imported.image || product.image,
          category: imported.category === "その他" ? product.category : imported.category || product.category,
          price: imported.price || product.price,
          hook: imported.hook || product.hook,
        }));
      }
    } else {
      product = enrichProductForOps({
        id: createId(),
        name: imported.name || "楽天ROOMの商品",
        url,
        resolvedUrl: imported.resolvedUrl || "",
        image: imported.image || "",
        details: imported.details || {},
        category: imported.category || "その他",
        price: imported.price || "",
        hook: imported.hook || "コーデの雰囲気を整えやすい",
      });
      state.products.unshift(product);
    }
    saveState();
    registered = product;
    renderProducts();
    renderProductOptions();
    renderRoomProductOptions();
    renderCoordinateOptions();
    renderAngleOptions();
    const name = shortCoordinateProductName(product.name.replace(/^【[^】]*(?:OFF|クーポン|セール|%|％)[^】]*】\s*/i, ""));
    const source = usedFallback
      ? product.details?.source === "room-url-fallback" ? "URLを仮登録しました" : "登録済みの情報を使います"
      : "登録済みです";
    showCoordinateImportStatus(`「${name}」${source}。コーデを作成しています...`);
    const ready = await selectCoordinateProduct(coordinateProductForSelection(product));
    if (signal.aborted) return;
    if (!ready) {
      showCoordinateImportStatus(`「${name}」${source}。選択が変わったので作成を中断しました。`);
      return;
    }
    await generateCoordinate();
    if (signal.aborted) return;
    const cached = fetchRakutenProductSearch.resumeAt > Date.now() ? "外部検索を一時停止中のため、候補は登録済みの商品から選んでいます。" : "";
    showCoordinateImportStatus(`「${name}」のコーデ文・画像ボードを作りました。${usedFallback ? source + "。時間をおいて再読込すると商品情報を更新できます。" : ""}${cached}`);
  } catch (error) {
    if (!signal.aborted) showCoordinateImportStatus(registered
      ? `「${shortCoordinateProductName(registered.name)}」は登録済みです。コーデ作成をやり直してください。${error.message || ""}`
      : error.message || "商品情報を読み込めませんでした", true);
  }
}

function normalizeCoordinateImportedProduct(imported, originalUrl) {
  const product = { ...imported, details: { ...(imported?.details || {}) } };
  const detectedCategory = detectFashionCategory(product.name) || detectFashionCategory(product.category);
  if (detectedCategory && product.category !== "ホテル・旅行") product.category = detectedCategory;
  if (product.category !== "ホテル・旅行") return product;
  const sourceUrl = product.sourceUrl || product.url || originalUrl;
  if (isExplicitRakutenTravelUrl(sourceUrl) || isExplicitRakutenTravelUrl(originalUrl)) return product;

  const text = `${product.name || ""} ${product.hook || ""} ${product.details?.brand || ""}`;
  const fashionCategory = detectFashionCategory(text);
  const travelText = `${product.name || ""} ${product.hook || ""} ${product.details?.location || ""}`;
  const hasTravelIdentity = hasTravelProductIdentity(travelText);
  if (!fashionCategory && hasTravelIdentity) return product;

  const category = fashionCategory || "トップス";
  return {
    ...product,
    category,
    kind: "product",
    hook: createCoordinateHook({ category }),
    details: {
      brand: product.details?.brand || "",
      color: product.details?.color || "",
      material: product.details?.material || "",
      rating: product.details?.rating || "",
      reviewCount: product.details?.reviewCount || "",
    },
    coordinateCategoryCorrected: true,
  };
}

function isDefiniteTravelProduct(product, originalUrl) {
  if (product?.category !== "ホテル・旅行") return false;
  if (isExplicitRakutenTravelUrl(product?.sourceUrl || product?.url || "") || isExplicitRakutenTravelUrl(originalUrl)) return true;
  const text = `${product?.name || ""} ${product?.hook || ""} ${product?.details?.location || ""}`;
  return hasTravelProductIdentity(text);
}

function hasTravelProductIdentity(value) {
  return /ホテル|旅館|宿泊|客室|温泉|リゾート|チェックイン|朝食付き|素泊まり|\b(?:hotel|inn|villa|lodge|resort|stay)\b/i.test(String(value || ""));
}

function isExplicitRakutenTravelUrl(value) {
  try {
    const host = new URL(String(value || "")).hostname.toLowerCase();
    return host === "travel.rakuten.co.jp" || host.endsWith(".travel.rakuten.co.jp");
  } catch {
    return false;
  }
}

function detectFashionCategory(value) {
  const text = String(value || "").normalize("NFKC")
    .replace(/(?:オフ|ドロップ|ワン|オープン|カットアウト)\s*ショルダー|シャーリング|レイヤリング/g, "");
  if (/スカート/.test(text) && /インナー(?:パンツ|スカート)/.test(text)) return "スカート";
  if (/マタニティ|授乳服/.test(text)) return "マタニティ";
  if (/ブラジャー|ショーツ|ランジェリー|補正下着|ナイトブラ/.test(text)) return "ランジェリー";
  if (/インナー|ペチコート|肌着/.test(text)) return "インナー";
  if (/水着|ラッシュガード|ビキニ|スイムウェア/.test(text)) return "水着・水際";
  if (/ルームウェア|パジャマ|部屋着/.test(text)) return "ルームウェア";
  if (/浴衣|ゆかた|甚平/.test(text)) return "浴衣";
  if (/レインコート|レインウェア|雨具/.test(text)) return "レインウェア";
  if (/スポーツウェア|ヨガウェア|トレーニングウェア/.test(text)) return "スポーツウェア";
  if (/ブライダル|ウェディング|花嫁/.test(text)) return "ブライダル";
  if (/パンプス|サンダル|スニーカー|ブーツ|シューズ|ローファー/.test(text) && !/靴下|ソックス/.test(text)) return "シューズ";
  if (/スーツ|フォーマル|礼服|喪服/.test(text) && !/バッグ|鞄|ワンピ|ドレス|スカート/.test(text)) return "スーツ・フォーマル";
  if (/セットアップ/.test(text)) return "セットアップ";
  if (/オールインワン|サロペット|ジャンプスーツ/.test(text)) return "オールインワン";
  if (/カーディガン|ボレロ/.test(text)) return "カーディガン";
  if (/コート|ジャケット|ブルゾン|アウター|パーカー/.test(text)) return "アウター";
  if (/ワンピ|ドレス|チュニック|ジャンパースカート/.test(text)) return "ワンピース";
  if (/スカート|スカパン/.test(text)) return "スカート";
  if (/デニム|ジーンズ|ジーパン/.test(text)) return "デニム";
  if (/パンツ|ズボン|スラックス|キュロット/.test(text)) return "パンツ";
  if (/バッグ|鞄|トート|ショルダーバッグ|リュック|ポーチ/.test(text)) return "バッグ";
  if (/靴(?!下)/.test(text)) return "シューズ";
  if (/財布|ウォレット|カードケース/.test(text)) return "財布";
  if (/帽子|キャップ|ハット|ベレー/.test(text)) return "帽子";
  if (/ヘアクリップ|バレッタ|シュシュ|カチューシャ|ヘアアクセ/.test(text)) return "ヘアアクセサリー";
  if (/腕時計|ウォッチ/.test(text)) return "腕時計";
  if (/ストール|マフラー|スカーフ/.test(text)) return "ストール・マフラー";
  if (/ベルト/.test(text)) return "ベルト";
  if (/サングラス|眼鏡|メガネ/.test(text)) return "サングラス";
  if (/タイツ|靴下|ソックス|レギンス/.test(text)) return "レッグウェア";
  if (/傘|日傘/.test(text)) return "傘";
  if (/ピアス|イヤリング|ネックレス|リング|アクセサリ|ブレスレット|バングル/.test(text)) return "アクセサリー";
  if (/ニット|セーター/.test(text)) return "ニット";
  if (/ブラウス|シャツ|カットソー|Tシャツ|トップス|ベスト|キャミソール|スウェット|トレーナー|プルオーバー/.test(text)) return "トップス";
  return "";
}

function coordinateProductForSelection(product) {
  if (!product) return null;
  if (product.category === "腕時計" && /アクセサリー・腕時計\s*(?:ネックレス|ペンダント)/.test(product.name || "")) {
    return { ...product, category: "アクセサリー" };
  }
  // 過去に肩のデザインや「インナーパンツ付き」で誤分類された商品も、登録データを壊さず補正。
  if (["バッグ", "アクセサリー", "インナー", "その他", "スーツ・フォーマル"].includes(product.category)) {
    const category = detectFashionCategory(product.name);
    if (["トップス", "ニット", "スカート", "アウター", "カーディガン", "ワンピース", "シューズ"].includes(category) && category !== product.category) {
      return { ...product, category };
    }
  }
  return product;
}

function selectCoordinateProduct(product) {
  const mainSelect = document.querySelector("#coordMainProduct");
  if (!mainSelect || ![...mainSelect.options].some((option) => option.value === product.id)) {
    throw new Error("主役商品の選択欄を更新できませんでした");
  }
  // 主役は専用欄に固定。羽織りのときだけトップス欄を中に着る服に使う。
  mainSelect.value = product.id;
  return applyRecommendedCoordinateDefaults(product, false);
}

function showCoordinateImportStatus(message, isError = false) {
  const target = document.querySelector("#coordImportStatus");
  if (!target) return;
  target.textContent = message;
  target.classList.toggle("error", isError);
}

function renderCoordinateOptions() {
  const products = state.products.map(coordinateProductForSelection);
  const mainSelect = document.querySelector("#coordMainProduct");
  if (mainSelect) {
    const previousMain = mainSelect.value;
    mainSelect.innerHTML = `<option value="">主役商品を選ぶ</option>`;
    products
      .filter((product) => product.category !== "ホテル・旅行")
      .forEach((product) => {
        const option = document.createElement("option");
        option.value = product.id;
        option.textContent = `${product.name} / ${product.category}`;
        mainSelect.appendChild(option);
      });
    if ([...mainSelect.options].some((option) => option.value === previousMain)) mainSelect.value = previousMain;
  }
  const configs = [
    ["#coordOnepiece", ["ワンピース", "オールインワン"]],
    ["#coordTop", ["トップス", "ニット", "カーディガン", "アウター"]],
    ["#coordBottom", ["スカート", "パンツ", "デニム"]],
    ["#coordBag", ["バッグ"]],
    ["#coordShoes", ["シューズ"]],
    ["#coordAccessory", ["アクセサリー", "ヘアアクセサリー", "帽子", "腕時計", "ストール・マフラー", "ベルト", "サングラス", "レッグウェア", "傘", "財布", "ファッション小物"]],
  ];
  configs.forEach(([selector, categories]) => {
    const select = document.querySelector(selector);
    if (!select) return;
    const previous = select.value;
    select.innerHTML = `<option value="">使わない</option>`;
    products
      .filter((product) => categories.includes(product.category))
      .forEach((product) => {
        const option = document.createElement("option");
        option.value = product.id;
        option.textContent = `${product.name} / ${product.price || "価格未設定"}`;
        select.appendChild(option);
      });
    if ([...select.options].some((option) => option.value === previous)) select.value = previous;
  });
}

function getSelectedCoordinate() {
  const byId = (selector) => coordinateProductForSelection(state.products.find((product) => product.id === document.querySelector(selector)?.value));
  const mainProduct = byId("#coordMainProduct");
  const onepiece = byId("#coordOnepiece");
  const pieces = [
    mainProduct,
    onepiece,
    onepiece && byId("#coordTop")?.category !== "アウター" ? null : byId("#coordTop"),
    onepiece ? null : byId("#coordBottom"),
    byId("#coordBag"),
    byId("#coordShoes"),
    byId("#coordAccessory"),
  ].filter((product, index, products) => product && products.findIndex((item) => item?.id === product.id) === index);
  return {
    style: document.querySelector("#coordStyle")?.value || "大人ガーリー",
    occasion: document.querySelector("#coordOccasion")?.value || "友達とカフェ",
    hairStyle: document.querySelector("#coordHairStyle")?.value || "元写真の髪型を保つ",
    pose: document.querySelector("#coordPose")?.value || "全身が見える自然な立ち姿",
    imagePattern: document.querySelector("#coordImagePattern")?.value || "ハナコ先生の吹き出し解説",
    concern: document.querySelector("#coordConcern")?.value || "朝、服が決まらない",
    priority: document.querySelector("#coordPriority")?.value || "着回しやすさ",
    colorMood: document.querySelector("#coordColorMood")?.value || "商品から自動で整える",
    season: document.querySelector("#coordSeason")?.value || "今の季節",
    location: document.querySelector("#coordLocation")?.value || "overseas",
    city: document.querySelector("#coordCity")?.value || "パリ",
    landmark: getCoordinateSelectedLandmark(),
    hanakoTeacher: currentHanakoTeacher,
    hanakoComment: currentHanakoComment,
    personPhotoUrl: getSelectedCoordinatePhoto()?.signedUrl || "",
    products: pieces,
    mainProduct: mainProduct || pieces[0] || null,
  };
}

function populateCoordinateOverseasCities() {
  const select = document.querySelector("#coordCity");
  if (!select || select.options.length) return;
  getRoomOverseasCities().forEach(([city, landmark]) => {
    const option = document.createElement("option");
    option.value = city;
    option.textContent = `${city}（${landmark}）`;
    option.dataset.landmark = landmark;
    select.appendChild(option);
  });
}

function applyRandomCoordinateLocation() {
  const location = document.querySelector("#coordLocation");
  const city = document.querySelector("#coordCity");
  if (location) location.value = "overseas";
  if (city) city.value = chooseBalancedOverseasCity("coordinate");
  updateCoordinateCityVisibility();
}

function coordinatePoseOptions() {
  const select = document.querySelector("#coordPose");
  return select ? [...select.options].map((option) => option.value).filter(Boolean) : [
    "全身が見える自然な立ち姿",
    "片足を少し前に出したきれいめ立ち",
    "バッグを持って軽く振り向く",
    "歩き出す瞬間のファッションスナップ",
  ];
}

function chooseRandomCoordinatePose(product = null) {
  const options = coordinatePoseOptions();
  const category = product?.category || "";
  const preferred = {
    ワンピース: ["歩き出す瞬間のファッションスナップ", "スカートや裾をふわっと見せるポーズ", "両手で小さなハートを作る本当に可愛いポーズ", "片足をちょこんと曲げるガーリースナップ", "片足を少し前に出したきれいめ立ち"],
    スカート: ["スカートや裾をふわっと見せるポーズ", "袖口をつまんで照れ笑いする守りたくなるポーズ", "歩き出す瞬間のファッションスナップ", "階段や街角で重心をきれいに見せる立ち姿"],
    パンツ: ["片手を前に差し出すスパイダーマン風ファッションポーズ", "片足を少し前に出したきれいめ立ち", "歩き出す瞬間のファッションスナップ", "鏡を見るような自然な横向き"],
    バッグ: ["バッグを抱えて小さく振り向くきゅんポーズ", "バッグを持って軽く振り向く", "小物を見せながら首元をすっきり見せる", "カフェ前で片手を添える上品ポーズ"],
    シューズ: ["椅子に浅く座って足元を見せる", "階段や街角で重心をきれいに見せる立ち姿", "歩き出す瞬間のファッションスナップ"],
    アクセサリー: ["頬に片手を添えて少し首をかしげる可愛いポーズ", "小物を見せながら首元をすっきり見せる", "カフェ前で片手を添える上品ポーズ", "鏡を見るような自然な横向き"],
    アウター: ["低めにしゃがんで片手を伸ばすヒーロー風ポーズ", "バッグを持って軽く振り向く", "歩き出す瞬間のファッションスナップ", "片足を少し前に出したきれいめ立ち"],
    トップス: ["片手を前に差し出すスパイダーマン風ファッションポーズ", "袖口をつまんで照れ笑いする守りたくなるポーズ", "小物を見せながら首元をすっきり見せる", "片足を少し前に出したきれいめ立ち", "カフェ前で片手を添える上品ポーズ"],
  }[category] || options;
  const available = preferred.filter((pose) => options.includes(pose));
  const pool = available.length ? available : options;
  return pool[Math.floor(Math.random() * pool.length)] || "全身が見える自然な立ち姿";
}

function applyRandomCoordinatePose(product = null) {
  const select = document.querySelector("#coordPose");
  if (!select) return "";
  const pose = chooseRandomCoordinatePose(product);
  select.value = pose;
  return pose;
}

function updateCoordinateCityVisibility() {
  const field = document.querySelector("#coordCityField");
  if (field) field.hidden = document.querySelector("#coordLocation")?.value !== "overseas";
}

function getCoordinateSelectedLandmark() {
  const city = document.querySelector("#coordCity")?.value || "パリ";
  return getRoomOverseasCities().find(([name]) => name === city)?.[1] || "エッフェル塔";
}

function refreshCoordinatePromptsAfterSettingChange() {
  if (!coordinateOutput?.value.trim()) return;
  const coordinate = getSelectedCoordinate();
  setCoordinatePrompts(coordinate);
  void drawCoordinateBoard(coordinate, coordinateOutput.value);
}

async function generateCoordinateFromControls() {
  const main = document.querySelector("#coordMainProduct");
  if (main?.value && (main.dataset.generatedFor === main.value || main.dataset.reselect)) {
    return autoSelectCoordinateItems(true, true, true);
  }
  coordinateSelectionController?.abort();
  return generateCoordinate();
}

async function autoSelectCoordinateItems(generateAfter = true, notify = true, preserveManual = false) {
  coordinateSelectionController?.abort();
  const fashionProducts = state.products.filter((product) => product.category !== "ホテル・旅行").map(coordinateProductForSelection);
  if (!fashionProducts.length) return showToast("先にファッション商品を登録してください");
  const mainSelect = document.querySelector("#coordMainProduct");
  const main = fashionProducts.find((product) => product.id === mainSelect?.value) || fashionProducts[0];
  if (mainSelect && [...mainSelect.options].some((option) => option.value === main.id)) mainSelect.value = main.id;
  if (mainSelect) {
    delete mainSelect.dataset.generatedFor;
    delete mainSelect.dataset.reselect;
  }

  clearCoordinateCompanionSelects(preserveManual);
  const base = getSelectedCoordinate();
  const context = coordinateSelectionContext(base, state.coordinateSelectionHistory);
  const slots = coordinateCompanionSlots(main.category).filter(({ selector }) => {
    if (document.querySelector(selector)?.dataset.manual) return false;
    if (base.products.some((item) => item.category === "ワンピース" || item.category === "オールインワン")) {
      return selector !== "#coordTop" && selector !== "#coordBottom";
    }
    return true;
  });
  const selected = [...base.products];
  const searchSlots = [];
  for (const slot of slots) {
    const candidate = chooseCoordinateCompanion(fashionProducts, slot, context, selected);
    setCoordinateCompanion(slot, candidate, selected);
    const recent = context.history[0]?.[slot.selector];
    if (!preserveManual || !candidate?.image || recent?.key === coordinateProductKey(candidate)) {
      searchSlots.push(slot);
    }
  }

  if (searchSlots.length && cloudSync.configured && cloudSync.signedIn && fetchRakutenProductSearch.resumeAt > Date.now()) {
    if (notify) showCoordinateImportStatus("外部検索を一時停止中です。登録済みの商品から選びました。");
  } else if (searchSlots.length && cloudSync.configured && cloudSync.signedIn) {
    const controller = new AbortController();
    coordinateSelectionController = controller;
    const fixed = selected.filter((item) => !searchSlots.some((slot) => slot.categories.includes(item.category)));
    await fillCoordinateSlotsFromRakuten(fixed, searchSlots, context, controller, notify);
    if (controller.signal.aborted) return false;
  }
  const selectedCount = getSelectedCoordinate().products.length;
  if (notify) showToast(selectedCount > 1
    ? "主役・シーン・季節に合う組み合わせを選びました"
    : "合う商品が見つかりませんでした。楽天検索設定を確認してください");
  if (generateAfter) await generateCoordinate();
  return true;
}

function setCoordinateCompanion(slot, candidate, selected) {
  const select = document.querySelector(slot.selector);
  if (!select) return;
  select.value = candidate?.id || "";
  if (select.value) selected.push(candidate);
}

function clearCoordinateCompanionSelects(preserveManual) {
  ["#coordOnepiece", "#coordTop", "#coordBottom", "#coordBag", "#coordShoes", "#coordAccessory"].forEach((selector) => {
    const select = document.querySelector(selector);
    if (!select || (preserveManual && select.dataset.manual)) return;
    delete select.dataset.manual;
    select.value = "";
  });
}

function coordinateCompanionSlots(mainCategory) {
  const common = [
    { selector: "#coordBag", categories: ["バッグ"], keyword: "レディース バッグ" },
    { selector: "#coordShoes", categories: ["シューズ"], keyword: "レディース シューズ" },
    { selector: "#coordAccessory", categories: ["アクセサリー", "ヘアアクセサリー", "帽子", "腕時計", "ストール・マフラー", "ベルト", "サングラス", "レッグウェア", "傘", "財布", "ファッション小物"], keyword: "レディース ファッション小物 アクセサリー" },
  ];
  if (["ワンピース", "オールインワン", "セットアップ", "スーツ・フォーマル", "ブライダル", "ルームウェア", "水着・水際", "浴衣", "スポーツウェア", "レインウェア"].includes(mainCategory)) return common;
  if (["トップス", "ニット"].includes(mainCategory)) return [
    { selector: "#coordBottom", categories: ["スカート", "パンツ", "デニム"], keyword: "レディース スカート パンツ" },
    ...common,
  ];
  if (["スカート", "パンツ", "デニム"].includes(mainCategory)) return [
    { selector: "#coordTop", categories: ["トップス", "ニット"], keyword: "レディース ブラウス ニット トップス" },
    ...common,
  ];
  if (["アウター", "カーディガン"].includes(mainCategory)) return [
    { selector: "#coordTop", categories: ["トップス", "ニット"], keyword: "レディース ブラウス トップス" },
    { selector: "#coordBottom", categories: ["スカート", "パンツ", "デニム"], keyword: "レディース スカート パンツ" },
    ...common,
  ];
  return [
    { selector: "#coordTop", categories: ["トップス", "ニット"], keyword: "レディース ブラウス トップス" },
    { selector: "#coordBottom", categories: ["スカート", "パンツ", "デニム"], keyword: "レディース スカート パンツ" },
    ...common.filter((slot) => !slot.categories.includes(mainCategory)),
  ];
}

async function fillCoordinateSlotsFromRakuten(fixed, slots, context, controller, notify) {
  const button = document.querySelector("#autoCoordinate");
  const originalLabel = button?.dataset.idleLabel || button?.textContent || "";
  if (button) {
    button.dataset.idleLabel = originalLabel;
    button.disabled = true;
    button.textContent = "楽天市場からコーデを検索中...";
  }
  if (notify) showCoordinateImportStatus("主役とシーンに合う商品を楽天市場から探しています...");
  const { signal } = controller;
  const selected = [...fixed];
  let added = 0;
  let unavailable = false;
  try {
    for (const slot of slots) {
      const query = buildCoordinateRakutenQuery(slot, context);
      let results;
      try {
        results = await fetchRakutenProductSearch(query, signal, usesCoordinateBudget(slot));
        if (!signal.aborted && slot.selector === "#coordBottom" && context.miniPreferred
            && !chooseCoordinateCompanion(results, slot, context, selected) && !document.querySelector(slot.selector)?.value) {
          results = await fetchRakutenProductSearch("レディース ミニスカート", signal, true);
        }
      } catch (error) {
        if (signal.aborted) throw error;
        if (error.rakutenCode === "RAKUTEN_SEARCH_UNAVAILABLE" || isRakutenQuotaError(error) || isRakutenImportNetworkError(error)) {
          // All slots share the same search endpoint. Keep the local picks made above.
          fetchRakutenProductSearch.resumeAt = Date.now() + 5 * 60 * 1000;
          throw error;
        }
        unavailable = true;
        continue;
      }
      if (signal.aborted) return;
      const pool = [...state.products, ...results].map(coordinateProductForSelection);
      const candidate = chooseCoordinateCompanion(pool, slot, context, selected);
      if (!candidate) continue;
      const existing = state.products.find((item) => coordinateProductKey(item) === coordinateProductKey(candidate));
      const product = existing || addRakutenSearchProductToPipeline(candidate);
      if (product && !existing) {
        added += 1;
        renderCoordinateOptions();
      }
      setCoordinateCompanion(slot, coordinateProductForSelection(product), selected);
    }
    if (notify) showCoordinateImportStatus(unavailable
      ? "一部の商品を検索できなかったため、登録済みの候補も使いました。"
      : added
      ? `楽天市場から相性のよい商品を${added}点追加し、コーデに選びました`
      : "登録済みの商品からシーンに合うコーデを選びました");
  } catch (error) {
    if (signal.aborted) return;
    console.warn("[Coordinate Rakuten search fallback]", error);
    if (!notify) return;
    if (error.rakutenCode === "RAKUTEN_SEARCH_UNAVAILABLE") {
      showCoordinateImportStatus("楽天検索が利用できないため、登録済みの商品から選びました。5分後のコーデ作成から検索を再開します。");
    } else if (isRakutenQuotaError(error)) {
      showCoordinateImportStatus("楽天APIの取得上限中です。登録済みの商品だけでコーデを作ります。時間をおいて再読込すると追加候補も探せます。");
    } else if (isRakutenImportNetworkError(error)) {
      showCoordinateImportStatus("楽天検索サーバーに接続できませんでした。登録済みの商品だけでコーデを作ります。");
    } else {
      showCoordinateImportStatus(error.message || "楽天市場のコーデ検索に失敗しました", true);
    }
  } finally {
    if (added) {
      saveState();
      renderProducts();
      renderRoomProductOptions();
      renderAngleOptions();
    }
    if (button && controller === coordinateSelectionController) {
      coordinateSelectionController = null;
      button.disabled = false;
      button.textContent = originalLabel;
    }
  }
}

function addRakutenSearchProductToPipeline(item) {
  const url = item.sourceUrl || item.url || "";
  const existing = state.products.find((product) => url && product.url === url);
  if (existing) return existing;
  const product = {
    id: createId(),
    name: item.name || "楽天市場の商品",
    url,
    resolvedUrl: item.resolvedUrl || "",
    image: item.image || "",
    details: { ...(item.details || {}), shopName: item.shopName || item.details?.brand || "" },
    category: item.category || "その他",
    price: item.price || "",
    hook: item.hook || createCoordinateHook(item),
  };
  state.products.unshift(product);
  return product;
}

function coordinateMarketPlan(main, target, keyword, context, manual, onepiece) {
  const mainSlot = (query) => ({ selector: "#coordMainProduct", query, title: "主役候補" });
  if (target === "main" || (!main && target === "auto")) {
    return [mainSlot(keyword || (context.season === "冬" ? "ニット" : "ブラウス"))];
  }
  const look = context.look || {};
  const bag = context.roomy ? "トートバッグ" : context.resort ? "ショルダーバッグ"
    : ["ミニバッグ", "ハンドバッグ"].includes(look.bag) ? look.bag : "ショルダーバッグ";
  const shoes = context.rain ? "レインシューズ" : context.walking ? "スニーカー"
    : context.formal ? "パンプス" : /ブーツ/.test(look.shoes) && /秋|冬/.test(context.season) ? "ショートブーツ"
      : ["ローファー", "スニーカー"].includes(look.shoes) ? look.shoes : "パンプス";
  const hair = /ハイネック|タートル|ボウタイ|襟付き|ビジュー/.test(main?.name || "") || /バレエ|プレッピー/.test(context.style);
  const types = {
    "#coordBottom": ["ミニスカート", "ミニスカート"],
    "#coordTop": ["トップス", context.season === "冬" && !context.formal ? "ニット" : "ブラウス"],
    "#coordBag": ["バッグ", bag],
    "#coordShoes": ["シューズ", shoes],
    "#coordAccessory": ["アクセサリー", hair ? "ヘアアクセサリー" : "ネックレス"],
  };
  if (!main) return [mainSlot(types[target][1])];
  return coordinateCompanionSlots(main.category)
    .filter(({ selector }) => (target === "auto" ? !manual.has(selector) : target === selector)
      && !(onepiece && ["#coordTop", "#coordBottom"].includes(selector)))
    .map(slot => ({ ...slot, title: types[slot.selector][0], query: types[slot.selector][1] }));
}

function newCoordinateCandidates(items, slot, context, selected, saved, budget, shown, outfits = []) {
  const keys = new Set(saved.flatMap(p => [coordinateProductKey(p), normalizeComparableUrl(p.image)]).filter(Boolean));
  const pool = [];
  for (const row of items) {
    const url = row.resolvedUrl || row.sourceUrl || "";
    if (!/^https:\/\/(?:item|brandavenue)\.rakuten\.co\.jp\/[^/?#]+\/[^/?#]+/i.test(url)
      || !/^https:\/\/(?:[a-z0-9-]+\.)*(?:rakuten\.co\.jp|r10s\.jp|rakuten\.ne\.jp)\//i.test(row.image || "")) continue;
    const item = coordinateProductForSelection({ ...row, sourceUrl: url, resolvedUrl: url });
    const key = coordinateProductKey(item), image = normalizeComparableUrl(item.image);
    const amount = Number(String(item.price || "").replace(/[^\d]/g, ""));
    if (keys.has(key) || keys.has(image) || (budget && (!amount || amount > budget))) continue;
    if (!item.name || /キッズ|子供用|子ども用|ジュニア|ペット用|ドール用|メンズ専用|レンタル|中古|訳あり品|ふるさと納税/.test(item.name)) continue;
    if (slot.query === "ネックレス" && !/ネックレス|ペンダント/.test(item.name)) continue;
    if (slot.query === "ヘアアクセサリー" && item.category !== "ヘアアクセサリー") continue;
    if (/福袋(?!.*(?:対象|クーポン))|練習用|ダンス専用|靴のみの販売では/.test(item.name)) continue;
    const mens = item.name.search(/メンズ|男性用|\bMEN(?:'S|S)?\b/i);
    const womens = item.name.search(/レディース|女性用|男女兼用|ユニセックス|\bWOMEN\b/i);
    if (mens >= 0 && (womens < 0 || womens > mens)) continue;
    if (slot.categories && !slot.categories.includes(item.category)) continue;
    if (slot.query === "ミニスカート" && coordinateCompanionType(item) !== "ミニスカート") continue;
    if (!slot.categories && /^(その他|ホテル・旅行|インナー|ランジェリー)$/.test(item.category)) continue;
    keys.add(key);
    keys.add(image);
    pool.push(item);
  }
  const ranked = [];
  for (const repeat of [false, true]) {
    const remaining = pool.filter(p => shown.has(coordinateProductKey(p)) === repeat);
    while (remaining.length && ranked.length < (slot.categories ? 3 : 6)) {
      const variant = ranked.length;
      const best = slot.categories ? chooseCoordinateCompanion(remaining, slot, { ...context, variant }, outfits[variant] || selected) : remaining[0];
      if (!best) break;
      ranked.push(best);
      remaining.splice(remaining.indexOf(best), 1);
    }
  }
  return ranked;
}

function coordinateMarketSets(groups) {
  if (groups.length < 2) return [];
  const seen = new Set();
  const sets = [];
  for (const [index, title] of ["A おすすめ", "B 甘め", "C すっきり"].entries()) {
    const entries = groups.map(({slot, items}) => ({slot, item: items[index % items.length]}));
    const key = JSON.stringify(entries.map(e => coordinateProductKey(e.item)));
    if (seen.has(key)) continue;
    seen.add(key);
    const prices = entries.map(e => Number(String(e.item.price || "").normalize("NFKC").replace(/[^0-9]/g, "")));
    const total = prices.every(n => n > 0) ? prices.reduce((sum, n) => sum + n, 0) : 0;
    sets.push({index, title, entries, total});
  }
  return sets;
}

function bindCoordinateMarket(importing) {
  const el = id => document.getElementById(id);
  const panel = el("coordDiscovery");
  if (!panel || panel.dataset.bound) return;
  panel.dataset.bound = "1";
  const results = el("cdResults"), run = el("cdRun"), sets = el("cdSets"), status = el("cdStatus");
  const main = el("coordMainProduct"), target = el("cdTarget"), price = el("cdPrice"), keyword = el("cdKeyword");
  const cache = new Map(), shown = new Set();
  let request, anchor, picks = [], retryAfter = 0;
  const node = (tag, value) => {
    const child = document.createElement(tag);
    child.textContent = value;
    return child;
  };
  const reset = () => {
    request?.abort();
    request = null;
    picks = [];
    results.replaceChildren();
    status.textContent = "";
    run.textContent = "楽天市場から自動検索";
    sets.replaceChildren();
    el("cdKeywordField").hidden = target.value !== "main";
  };
  for (const input of [target, price, main, ...document.querySelectorAll(".coord-picker select, #coordStyle, #coordOccasion, #coordSeason, #coordColorMood, #coordConcern, #coordPriority")]) {
    input.addEventListener("change", reset);
  }
  keyword.addEventListener("input", reset);
  keyword.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); if (!request) run.click(); }
  });
  document.querySelectorAll("#autoCoordinate, #generateCoordinate, #coordProductUrl, #coordImportProduct").forEach(control =>
    control.addEventListener(control.id === "coordProductUrl" ? "input" : "click", reset, true));

  const apply = entries => {
    if (main.value !== anchor) { reset(); status.textContent = "主役が変わりました。もう一度検索してください。"; return; }
    if (importing()) return;
    const interrupted = Boolean(request);
    request?.abort();
    coordinateSelectionController?.abort();
    const matched = entries.map(({slot, item}) => ({
      slot, item: state.products.find(p => coordinateProductKey(p) === coordinateProductKey(item)) || addRakutenSearchProductToPipeline(item)
    }));
    renderCoordinateOptions();
    for (const {slot, item} of matched) {
      const control = document.querySelector(slot.selector);
      control.value = item.id;
      if (control === main) {
        clearCoordinateCompanionSelects(false);
        applyRecommendedCoordinateDefaults(item, false, false);
        delete main.dataset.generatedFor;
        delete main.dataset.reselect;
        target.value = "auto";
      } else {
        control.dataset.manual = "true";
      }
    }
    saveState();
    renderProducts();
    renderRoomProductOptions();
    renderAngleOptions();
    if (matched[0].slot.categories) {
      request = null;
      const used = new Set(matched.map(entry => entry.slot.selector));
      picks = picks.filter(p => !used.has(p.slot.selector));
      for (const group of [...results.children]) if (used.has(group.dataset.slot)) group.remove();
      renderSets();
      run.textContent = "別の候補を探す";
    } else reset();
    refreshCoordinatePromptsAfterSettingChange();
    status.textContent = matched[0].slot.selector === "#coordMainProduct"
      ? "主役に設定しました。もう一度自動検索すると、この服に合う商品を探せます。"
      : matched.length + "点をコーデに追加しました。" + (interrupted ? "再検索で残りのアイテムも探せます。" : "選んだ商品は手動選択として残ります。");
  };
  const renderSets = () => {
    sets.replaceChildren();
    for (const {index, title, entries, total} of coordinateMarketSets(picks)) {
      const button = node("button", title);
      button.type = "button";
      button.id = index === 0 ? "cdSet" : "cdSet" + index;
      const sum = total ? "　約" + total.toLocaleString("ja-JP") + "円" : "";
      button.append(node("span", entries.length + "点を使う" + sum));
      button.addEventListener("click", () => apply(entries));
      sets.append(button);
    }
  };
  const show = (slot, items, failed) => {
    const group = document.createElement("section");
    group.dataset.slot = slot.selector;
    group.append(node("strong", slot.title));
    const grid = node("div", "");
    grid.className = "cd-grid";
    for (const [i,item] of items.entries()) {
      const card = node("div", ""), link = node("a", ""), img = document.createElement("img");
      if (slot.categories) {
        const label = ["A おすすめ", "B 甘め", "C すっきり"][i];
        card.append(node("small", items.length === 1 ? "共通" : items.length === 2 && i === 0 ? "A・C 共通" : label));
      }
      link.href = item.resolvedUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.title = item.name;
      img.src = item.image;
      img.alt = "";
      img.loading = "lazy";
      img.referrerPolicy = "no-referrer";
      img.addEventListener("error", () => img.replaceWith(node("small", "商品ページで画像を見る")));
      const label = item.name.replace(/【[^】]*】/g, "").trim();
      link.append(img, node("span", label || item.name));
      const use = node("button", slot.categories ? "コーデに使う" : "主役にする");
      use.type = "button";
      use.addEventListener("click", () => apply([{slot, item}]));
      card.append(link, node("b", item.price || "価格を確認"), use);
      grid.append(card);
      shown.add(coordinateProductKey(item));
    }
    if (items.length) group.append(grid);
    else {
      const more = node("a", "楽天市場で「" + slot.query + "」を見る ↗");
      more.href = "https://search.rakuten.co.jp/search/mall/" + encodeURIComponent(slot.query) + "/";
      more.target = "_blank";
      more.rel = "noopener noreferrer";
      group.append(node("p", failed ? "検索できませんでした。" : "条件に合う未登録の商品がありません。"), more);
    }
    results.append(group);
  };
  run.addEventListener("click", async () => {
    if (request) {
      request.abort();
      request = null;
      run.textContent = "もう一度検索";
      status.textContent = "検索を止めました。";
      renderSets();
      return;
    }
    if (!cloudSync.configured || !cloudSync.signedIn) { status.textContent = "OPSにログインしてから検索してください。"; return; }
    if (Date.now() < retryAfter) { status.textContent = "楽天の検索上限に達しました。時間をおいてお試しください。"; return; }
    if (importing()) { status.textContent = "商品URLの読み込みが終わってから検索してください。"; return; }
    reset();
    coordinateSelectionController?.abort();
    anchor = main.value;
    const coordinate = getSelectedCoordinate();
    const current = anchor ? coordinate.mainProduct : null;
    const context = coordinateSelectionContext(coordinate, state.coordinateSelectionHistory);
    const manual = new Set([...document.querySelectorAll(".coord-picker select[data-manual]")].map(e => "#" + e.id));
    const plan = coordinateMarketPlan(current, target.value, target.value === "main" ? keyword.value.trim() : "", context, manual, el("coordOnepiece").value);
    if (!plan.length) { status.textContent = "主役と手動選択を残せる空き枠がありません。探すものを選び直してください。"; return; }
    const selected = coordinate.products.filter(p => !plan.some(s => s.categories?.includes(p.category)));
    const outfits = Array.from({length: 3}, () => [...selected]);
    const posted = buildOwnRoomPostedMatcher();
    const controller = new AbortController();
    request = controller;
    const signal = controller.signal;
    run.textContent = "検索を止める";
    let count = 0, failed = 0, limited = false;
    try {
      for (const slot of plan) {
        status.textContent = (plan.indexOf(slot) + 1) + " / " + plan.length + "　" + slot.query + "を検索中…";
        let items = [];
        try {
          let page = cache.get(slot.query);
          if (!page || Date.now() - page.at > 300000) {
            if (slot !== plan[0]) await new Promise(resolve => setTimeout(resolve, 1100));
            if (signal.aborted) return;
            const rows = await fetchRakutenProductSearch(slot.query, signal);
            if (signal.aborted || anchor !== main.value) return;
            page = { at: Date.now(), rows };
            if (cache.size >= 20) cache.delete(cache.keys().next().value);
            if (rows.length) cache.set(slot.query, page);
          }
          items = newCoordinateCandidates(page.rows.filter(item => !posted.hasProduct(item)), slot, context, selected, state.products, Number(price.value), shown, outfits);
          if (items.length && slot.categories) {
            picks.push({slot, items});
            outfits.forEach((look, i) => look.push(items[i % items.length]));
          }
          count += items.length;
          show(slot, items, false);
        } catch (error) {
          if (signal.aborted) return;
          failed++;
          show(slot, [], true);
          if (isRakutenQuotaError(error)) { retryAfter = Date.now() + 300000; limited = true; break; }
          if (["SYNC_HTTP_401", "SYNC_HTTP_403", "SYNC_CORS"].includes(error.syncCode)) break;
        }
      }
      const summary = count ? count + "点の候補。価格・在庫は商品ページで確認してください。" : "";
      status.textContent = summary + (limited ? "楽天の検索上限で停止しました。"
        : failed && !count ? "検索に失敗しました。時間をおくか、品名だけで試してください。"
        : failed ? "一部の検索ができませんでした。" : !count ? "予算や探すものを変えてみてください。" : "");
    } finally {
      if (request === controller) {
        request = null;
        run.textContent = "別の候補を探す";
        renderSets();
      }
    }
  });
}

function applyRecommendedCoordinateDefaults(product, notify = true, fill = true) {
  if (!product || product.category === "ホテル・旅行") return;
  const text = `${product.name || ""} ${product.hook || ""} ${product.details?.color || ""} ${product.details?.material || ""}`;
  const setSelect = (id, value) => {
    const select = document.querySelector(`#${id}`);
    if (select && [...select.options].some((option) => option.value === value)) select.value = value;
  };
  const { style, occasion, concern, priority } = recommendCoordinateSettings(product, text);
  const colorMood = /黒|ブラック|ネイビー|濃色/.test(text)
    ? "白ベースで明るく"
    : /赤|ピンク|ブルー|グリーン|イエロー|パープル/.test(text)
      ? "差し色をひとつ"
      : /白|ホワイト|アイボリー|ベージュ|淡色/.test(text)
        ? "黒・濃色で引き締め"
        : "商品から自動で整える";
  const season = /半袖|ノースリーブ|シアー|サンダル|接触冷感|夏/.test(text)
    ? "夏"
    : /コート|ダウン|裏起毛|ブーツ|厚手|冬/.test(text)
      ? "冬"
      : /トレンチ|カーディガン|春/.test(text)
        ? "春"
        : /秋|スエード/.test(text)
          ? "秋"
          : "今の季節";
  const imagePattern = "ハナコ先生の吹き出し解説";
  const hairStyle = occasion === "きれいめ通勤" || occasion === "ホテルランチ"
    ? "低めポニーテール"
    : occasion === "デート" || occasion === "美術館デート" || occasion === "記念日レストラン"
      ? "ふんわりハーフアップ"
      : occasion === "海辺・リゾート" || occasion === "街歩き・海外旅行"
        ? "ゆる巻きロング"
        : occasion === "推し活・イベント"
          ? "高めツインテール"
      : "元写真の髪型を保つ";

  setSelect("coordStyle", style);
  setSelect("coordOccasion", occasion);
  setSelect("coordConcern", concern);
  setSelect("coordPriority", priority);
  setSelect("coordColorMood", colorMood);
  setSelect("coordSeason", season);
  setSelect("coordImagePattern", imagePattern);
  setSelect("coordHairStyle", hairStyle);
  const pose = applyRandomCoordinatePose(product);
  applyRandomCoordinateLocation();
  setSelect("coordMainProduct", product.id);
  const recommendation = fill ? autoSelectCoordinateItems(false, false) : true;
  if (notify) showToast(`おすすめを自動選択｜${style}・${occasion}・${concern}・${priority}・${pose}`);
  return recommendation;
}

function recommendCoordinateSettings(product, sourceText = "") {
  const text = String(sourceText || `${product.name || ""} ${product.hook || ""} ${product.details?.color || ""} ${product.details?.material || ""}`).toLowerCase();
  const category = product.category || "";
  const has = (pattern) => pattern.test(text);

  const style = has(/骨格|細見え|華奢|ウエスト|脚長|マーメイド|ハイウエスト/)
    ? "骨格ウェーブ意識"
    : has(/韓国|ミニ|クロップド|ショート丈|ワイド|タック/)
      ? "韓国きれいめガーリー"
      : has(/淡色|アイボリー|ベージュ|オフホワイト|くすみ|ミルク|エクリュ/)
        ? "パリっぽ淡色シック"
        : has(/通勤|オフィス|仕事|テーラード|上品|きれいめ|パール|ツイード/)
          ? "上品フェミニン"
          : has(/リゾート|海|サンダル|リネン|かご|旅行|トラベル/)
            ? "リゾートきれいめ"
            : has(/バレエ|チュール|リボン|サテン|メリージェーン/)
              ? "バレエコア甘め"
              : has(/大学|通学|スクール|ローファー|カーディガン|プレッピー/)
                ? "清楚プレッピー"
                : has(/スウェット|デニム|スニーカー|カジュアル|ロゴ/)
                  ? "抜け感カジュアル"
                  : has(/渋谷|トレンド|推し活|イベント/)
                    ? "渋谷おでかけ"
                    : has(/カフェ|休日|リラックス/)
                      ? "週末カフェ"
                      : "大人ガーリー";

  const occasion = has(/通勤|オフィス|仕事|テーラード|きちんと|セットアップ/)
    ? "きれいめ通勤"
    : has(/雨|撥水|レイン|梅雨|傘/)
      ? "雨の日のおでかけ"
      : has(/空港|機内|キャリー|移動|トラベル/)
        ? "空港・移動日"
        : has(/旅行|海外|街歩き|トラベル/)
          ? "街歩き・海外旅行"
          : has(/リゾート|海|ビーチ|サンダル|かご/)
            ? "海辺・リゾート"
            : has(/ホテル|ランチ|ラウンジ|上品/)
              ? "ホテルランチ"
              : has(/デート|お呼ばれ|記念日|レース|リボン|フリル|ワンピース/)
                ? "デート"
                : has(/美術館|ミュージアム|クラシカル/)
                  ? "美術館デート"
                  : has(/推し活|イベント|ライブ|コンサート/)
                    ? "推し活・イベント"
                    : has(/大学|通学|スクール|ローファー|カーディガン/)
                      ? "大学・通学"
                      : ["バッグ", "シューズ", "アクセサリー"].includes(category) || has(/買い物|ショッピング/)
                        ? "休日ショッピング"
                        : "友達とカフェ";

  const concern = has(/骨格|細見え|華奢|ウエスト|脚長|体型|着やせ|マーメイド|ハイウエスト/)
    ? "全身のバランスを整えたい"
    : has(/低身長|小柄|ミニ丈|ショート丈|丈感/)
      ? "低身長でもバランスよく見せたい"
      : has(/二の腕|袖|半袖|ノースリーブ|フレンチスリーブ/)
        ? "二の腕をさりげなくカバーしたい"
        : has(/脚|下半身|腰|ヒップ|ワイド|フレア|スカート|パンツ/)
          ? "下半身を重く見せたくない"
          : has(/雨|撥水|レイン|梅雨|傘/)
            ? "雨の日でも可愛くいたい"
            : has(/透け|露出|シアー|レース|キャミ|ノースリーブ/)
              ? "透け感や露出を上品に調整したい"
              : has(/接触冷感|冷感|涼|裏起毛|防寒|気温差/)
                ? "気温差に対応したい"
                : has(/顔映り|顔まわり|明る|パール|白|ホワイト/)
                  ? "顔まわりを明るく見せたい"
                  : has(/映え|写真|推し活|華やか/)
                    ? "写真でスタイルよく見せたい"
                    : has(/旅行|海外|リゾート|トラベル/)
                      ? "海外旅行で浮かない可愛さにしたい"
                      : has(/荷物|収納|バッグ|トート|リュック/)
                        ? "荷物が多い日も可愛くしたい"
                        : has(/歩き|スニーカー|ローファー|パンプス|サンダル|軽量/)
                          ? "歩きやすさと可愛さを両立したい"
                          : has(/高見え|上品|素材感|本革|ツイード/)
                            ? "高見えするのに頑張りすぎたくない"
                            : has(/リボン|フリル|甘め|ピンク|ティアード/)
                              ? "甘さを残して大人っぽく見せたい"
                              : has(/着回し|万能|2way|3way|定番|ベーシック/)
                                ? "いつも同じ組み合わせになる"
                                : "朝、服が決まらない";

  const priority = has(/骨格|細見え|華奢|ウエスト|脚長|体型|着やせ|マーメイド|ハイウエスト/)
    ? "スタイルバランス"
    : has(/高見え|上品|きれいめ|素材感|パール|ツイード|本革/)
      ? "高見え"
      : has(/軽量|歩き|ストレッチ|スニーカー|通学|撥水|洗える|楽ちん/)
        ? "動きやすさ"
        : has(/映え|写真|推し活|華やか/)
          ? "写真映え"
          : "着回しやすさ";

  return { style, occasion, concern, priority };
}

function buildCoordinateMoodSceneGuide(coordinate) {
  const styleGuides = {
    "韓国きれいめガーリー": "すっきりしたIライン、短め丈、淡い色、余白のある韓国カフェ風。甘さは控えめで、清潔感と今っぽさを優先する。",
    "パリっぽ淡色シック": "アイボリー、ベージュ、モカを軸に、細い線と余白でパリの街角に似合う上品な淡色コーデにする。",
    "上品フェミニン": "柔らかい素材、パール感、小さな曲線を使い、職場やランチでも浮かない大人の甘さに整える。",
    "抜け感カジュアル": "デニム、スニーカー、ゆるい落ち感を使い、気取らないのにだらしなく見えない休日感を作る。",
    "クラシカルガーリー": "襟、リボン、チェック、ローファーなどを品よく使い、古着風ではなく清楚なクラシック感にする。",
    "ホテルラウンジ風": "光沢、落ち感、淡いゴールドやモカを少しだけ使い、静かで高級感のある大人ガーリーにする。",
    "リゾートきれいめ": "風を感じる軽い素材、明るい色、かごバッグやサンダル感を使い、旅先でも品よく見える抜けを作る。",
    "バレエコア甘め": "チュール、サテン、リボン、メリージェーン感を一点だけ効かせ、幼くならない淡色バレエムードにする。",
    "モード甘辛ミックス": "甘い主役に黒や直線小物を合わせ、可愛さを残したまま輪郭を強くする。",
    "清楚プレッピー": "カーディガン、ローファー、プリーツ、シャツ感を上品に使い、学生っぽさよりきちんと感を優先する。",
    "大人ロマンティック": "花柄、レース、柔らかい色を使うが、面積を絞って静かなロマンティック感にする。",
    "ミニマル高見え": "色数、装飾、文字を抑え、シルエットと素材感だけで高見えする余白を作る。",
  };
  const sceneGuides = {
    "美術館デート": "静かな展示室や美術館前の自然光。歩く、立ち止まる、作品を見るような落ち着いたポーズにする。",
    "ホテルランチ": "ホテルラウンジや明るいレストランの上質な光。椅子やテーブルは控えめで、服の品の良さを見せる。",
    "推し活・イベント": "イベント前の高揚感を少し入れつつ、推し色は一点だけ。派手なライブ会場風にはしない。",
    "雨の日のおでかけ": "濡れた道、透明傘、曇り空のやわらかい光。暗く沈ませず、足もとと素材の清潔感を見せる。",
    "海辺・リゾート": "海風、白い壁、明るい空。肌見せは上品に抑え、服の軽さとリラックス感を主役にする。",
    "空港・移動日": "空港ラウンジや明るいターミナル風。荷物を持っても疲れて見えない、動きやすく整った構図にする。",
    "女子会ディナー": "夜のレストラン前や上品な照明。盛りすぎず、顔まわりと小物に華やかさを集める。",
    "記念日レストラン": "特別感のあるやわらかい照明。ドレスアップ感は出すが、過剰なパーティー感にはしない。",
    "図書館・作業カフェ": "本、ノート、窓辺の自然光。知的で落ち着いた可愛さにし、服の清潔感を優先する。",
    "街歩き・海外旅行": "海外の街角で自然に歩くスナップ。ランドマークは控えめに入れ、服と人物を主役にする。",
    "学校帰りのおでかけ": "通学後に寄り道する自然な雰囲気。制服風にはせず、清楚で動きやすい私服感にする。",
    "公園ピクニック": "芝生、木漏れ日、ベンチなどを控えめに。ナチュラルだけど生活感が出すぎないようにする。",
  };
  const styleGuide = styleGuides[coordinate.style] || "大人ガーリー＆甘めきれいめを軸に、商品が自然に欲しくなる上品な着用イメージにする。";
  const sceneGuide = sceneGuides[coordinate.occasion] || "選んだシーンが一目で伝わる背景とポーズにする。ただし商品と人物より背景を目立たせない。";
  return `【雰囲気とシーンの具体化】
・雰囲気「${coordinate.style}」: ${styleGuide}
・シーン「${coordinate.occasion}」: ${sceneGuide}
・雰囲気とシーンは背景だけでなく、ポーズ、髪型、小物、余白、文字量にも反映する
・テーマを盛りすぎず、1枚のブランド広告として自然に見える範囲で表現する`;
}

function coordinateLookFor(coordinate, season, history) {
  const main = coordinate.mainProduct;
  if (!main) return null;
  const cold = season === "冬" || season === "秋";
  const looks = [
    ["台形", "ミニバッグ", cold ? "ロングブーツ" : "メリージェーン"],
    ["プリーツ", "ショルダーバッグ", "ローファー"],
    ["フレア", "ハンドバッグ", "バレエシューズ"],
    [cold ? "ツイード" : "レース", "チェーンバッグ", "パンプス"],
    ["デニム", "ボストンバッグ", "スニーカー"],
    ["ラップ", "ハンドバッグ", cold ? "ショートブーツ" : "パンプス"],
    ["チェック", "サッチェルバッグ", "メリージェーン"],
    ["ティアード", "リボンバッグ", "バレエシューズ"],
  ];
  // Keep indices 0–7 compatible with saved looks. Rotate the bag and shoe
  // pairings independently after each round of eight skirt silhouettes.
  const text = String(main.name || "").replace(/【[^】]*】/g, " ");
  const style = coordinate.style || "";
  const start = /ボア|ブルゾン|シャギー|オーバーサイズ|ゆったり|ビッグシルエット/.test(text) ? 0
    : /ロゴ|ポロ|スウェット|カーディガン/.test(text) ? 1
      : /リボン|フリル|レース|ボウタイ/.test(text) ? 5
        : /ジャケット|パール|きれいめ/.test(text) ? 3
          : /キャミ|Tシャツ|スニーカー|パーカー/i.test(text) ? 4
            : /プレッピー|通学|クラシカル/.test(style) ? 1
              : /バレエ|ロマンティック/.test(style) ? 7
                : /モード|韓国|骨格ウェーブ/.test(style) ? 0
                  : /上品|ホテル|きれいめ/.test(style) ? 3
                    : /カジュアル/.test(style) ? 4 : 2;
  const key = coordinateProductKey(main);
  const same = history.find((row) => row?.mainKey === key && Number.isInteger(row.look));
  let index = same ? (same.look + 1) % 32 : start;
  if (history[0]?.look % 8 === index % 8) index = (index + 1) % 32;
  const round = Math.floor(index / 8);
  const skirt = looks[index % 8][0];
  const bag = looks[(index + [0, 3, 5, 6][round]) % 8][1];
  const shoes = looks[(index + [0, 2, 7, 4][round]) % 8][2];
  return { index, skirt, bag, shoes };
}

function coordinateSelectionContext(coordinate, history) {
  const { occasion, style, priority, concern, colorMood } = coordinate;
  const season = coordinate.season === "今の季節"
    ? { spring: "春", summer: "夏", autumn: "秋", winter: "冬" }[currentSeason()]
    : coordinate.season;
  const work = /通勤/.test(occasion);
  const formal = work || /ホテル|記念日|ディナー/.test(occasion);
  const rain = /雨/.test(occasion);
  const resort = /海辺|リゾート/.test(occasion);
  const walking = /旅行|移動|通学|ピクニック/.test(occasion) || /動きやすさ|歩きやすさ/.test(`${priority} ${concern}`);
  const roomy = work || walking || /荷物/.test(concern);
  const casual = walking || /カジュアル|通学|プレッピー/.test(style);
  const recent = Array.isArray(history) ? history.slice(0, 16) : [];
  const look = coordinateLookFor(coordinate, season, recent);
  const miniPreferred = Boolean(look) || !work;
  return {
    season, formal, rain, resort, casual, walking, roomy, miniPreferred, colorMood, look, style,
    wave: /骨格ウェーブ|ハイウエスト|脚長|腰位置|重心/.test([style, concern, priority, coordinate.mainProduct?.name].join(" ")),
    mainKey: coordinate.mainProduct ? coordinateProductKey(coordinate.mainProduct) : "",
    history: recent,
    types: {
      "#coordBottom": miniPreferred
        ? ["ミニスカート"]
        : ["テーパードパンツ", "ミディスカート", "ストレートパンツ", "ワイドパンツ"],
      "#coordBag": resort ? ["かごバッグ", "ショルダーバッグ", "ミニバッグ"]
        : roomy ? ["ショルダーバッグ", "トートバッグ", "リュック", "ハンドバッグ"]
          : ["ミニバッグ", "ショルダーバッグ", "ハンドバッグ", "チェーンバッグ"],
      "#coordShoes": rain ? ["レインシューズ", "ローファー", "ショートブーツ"]
        : resort && season !== "冬" ? ["サンダル", "バレエシューズ", "スニーカー"]
          : formal ? ["パンプス", "ローファー", "バレエシューズ"]
            : walking ? ["スニーカー", "ローファー", "バレエシューズ"]
              : ["バレエシューズ", "メリージェーン", "ローファー", season === "夏" ? "サンダル" : "ショートブーツ"],
    },
  };
}

function coordinateProductKey(product) {
  const url = product.resolvedUrl || product.sourceUrl || product.url;
  // アフィリエイトリンクはクエリにリンク先を持つため、同じパスの商品を混同しない。
  if (/^https?:\/\/(?:hb\.afl|affiliate)\.rakuten\.co\.jp\//i.test(url)) {
    try {
      const target = new URL(url).searchParams.get("pc");
      return target ? normalizeComparableUrl(target) : url;
    } catch { return url; }
  }
  return normalizeComparableUrl(url) || product.id || product.name;
}

function coordinateCompanionType(product) {
  const name = product.name || "";
  const types = {
    スカート: [[/ミニ\s*(?:丈|スカ|(?:プリーツ|フレア|台形|デニム|チェック|ツイード|ティアード|ラップ|Aライン)\s*スカート)|スカート\s*ミニ(?!マ)|ショート丈|膝上|ひざ上|台形ミニ|プリーツミニ/, "ミニスカート"], [/ロング|マキシ/, "ロングスカート"], [/ミディ|ミモレ|膝丈|ひざ丈/, "ミディスカート"]],
    パンツ: [[/テーパード/, "テーパードパンツ"], [/ワイド|ガウチョ/, "ワイドパンツ"], [/ストレート|スラックス|タック/, "ストレートパンツ"]],
    バッグ: [[/かご|カゴ|バスケット/, "かごバッグ"], [/リュック|バックパック/, "リュック"], [/トート/, "トートバッグ"], [/チェーン/, "チェーンバッグ"], [/サッチェル/, "サッチェルバッグ"], [/ボストン/, "ボストンバッグ"], [/リボン/, "リボンバッグ"], [/ミニ|ポシェット|クラッチ/, "ミニバッグ"], [/ショルダー|斜め掛け|斜めがけ/, "ショルダーバッグ"], [/ハンド/, "ハンドバッグ"]],
    シューズ: [[/レイン|防水|撥水/, "レインシューズ"], [/スニーカー/, "スニーカー"], [/メリージェーン/, "メリージェーン"], [/バレエ/, "バレエシューズ"], [/ローファー/, "ローファー"], [/サンダル|ミュール/, "サンダル"], [/ロングブーツ|ニーハイ/, "ロングブーツ"], [/ブーツ/, "ショートブーツ"], [/パンプス/, "パンプス"]],
  };
  return types[product.category]?.find(([pattern]) => pattern.test(name))?.[1] || product.category;
}

function coordinateRecentUse(history, selector, field, value) {
  return history.reduce((total, row, index) => total + (row?.[selector]?.[field] === value ? (index === 0 ? 3 : 1) : 0), 0);
}

function coordinateLookKeyword(selector, context) {
  const { look, rain, resort, walking, formal, roomy } = context;
  if (!look) return "";
  if (selector === "#coordBottom") return look.skirt;
  if (selector === "#coordBag" && !roomy && !resort) return look.bag;
  if (selector === "#coordShoes" && !rain && !resort && !walking && !formal) return look.shoes;
  return "";
}

function buildCoordinateRakutenQuery(slot, context) {
  const keyword = coordinateLookKeyword(slot.selector, context);
  if (keyword) return slot.selector === "#coordBottom"
    ? "レディース ミニスカート " + keyword
    : "レディース " + keyword;
  const types = context.types[slot.selector] || [];
  const type = [...types].sort((a, b) => {
    const priority = (value) => (value === "ミニスカート" ? 4 : 0)
      - types.indexOf(value) - coordinateRecentUse(context.history, slot.selector, "type", value);
    return priority(b) - priority(a);
  })[0];
  const style = context.formal ? "きれいめ" : context.resort ? "リゾート" : context.casual ? "カジュアル" : "大人可愛い";
  const season = ["夏", "冬"].includes(context.season) ? context.season : "";
  return [type ? `レディース ${type}` : slot.keyword, style, season].filter(Boolean).join(" ");
}

function coordinateItemColor(product) {
  const value = String(product.details?.color || product.name || "")
    .replace(/ブラックフライデー|黒字|赤字|白髪|白金|青山|黒田|白色灯|ホワイトデー/gi, "");
  const colors = [
    ["白", /ホワイト|アイボリー|生成り|エクリュ|白/], ["黒", /ブラック|黒/],
    ["茶", /ベージュ|ブラウン|キャメル|モカ|茶色/], ["灰", /グレー|シルバー|灰色/],
    ["紺", /ネイビー|紺/], ["青", /ブルー|水色|青/], ["桃", /ピンク|ラベンダー|パープル/],
    ["緑", /グリーン|ミント|カーキ/], ["赤", /レッド|ボルドー|赤/], ["黄", /イエロー|マスタード|黄色/],
  ];
  // A listing with several colourways doesn't identify the one in the photo.
  const matches = colors.filter(([, pattern]) => pattern.test(value));
  return matches.length === 1 ? matches[0][0] : "";
}

function usesCoordinateBudget(slot) {
  return ["#coordBottom", "#coordBag", "#coordShoes"].includes(slot.selector);
}

function coordinateBudgetScore(price) {
  const amount = Number(String(price ?? "").normalize("NFKC").replace(/[,\s]/g, "").match(/\d+/)?.[0]);
  if (!amount) return 0;
  const distance = Math.abs(amount - 5000);
  // Within the target band, let color, silhouette and recent use decide.
  if (distance <= 1000) return 7 - distance / 1000;
  return Math.max(-5, 6 - (distance - 1000) / 200);
}

function coordinateStyleScore(product, context, selected, color, palette) {
  const describe = p => [p.name, p.details?.material].join(" ").normalize("NFKC")
    .replace(/【[^】]*(?:クーポン|OFF|限定価格|ポイント)[^】]*】/gi, " ")
    .replace(/ネックレス|ブレスレット|フィットネス|レースアップ/g, " ");
  const text = describe(product);
  const prior = selected.map(describe);
  const hero = prior[0] || "";
  const print = /花柄|小花|ボーダー|チェック柄|千鳥|ドット柄|水玉|ストライプ|レオパード|総柄|アニマル柄/;
  const simple = /無地|シンプル|プレーン|ミニマル|ベーシック/;
  const sweet = /リボン|フリル|チュール|レース|パール|サテン|ビジュー|バレエ|ハート|ティアード|メリージェーン/;
  const clean = /スクエア|レザー|直線|タイト|台形|ローファー|ポインテッド|スムース|細身|華奢/;
  const neutral = ["白", "黒", "茶", "灰", "紺"];
  const dark = ["黒", "紺", "灰"];
  const light = ["白", "茶", "桃"];
  let score = 0;
  if (/メンズ|男性用|\bMEN(?:'S|S)?\b/i.test(text)) score -= 7;
  if (context.roomy && product.category === "バッグ") {
    if (/大容量|大きめ|A4|収納力|仕切り|マチ広/i.test(text)) score += 4;
    else if (/ランチバッグ|ミニトート|小さめ/.test(text)) score -= 4;
  }
  if (color && !palette.has(color) && palette.size >= 3) score -= 9;
  if (context.colorMood === "差し色をひとつ" && color && !neutral.includes(color)
    && [...palette].every(c => neutral.includes(c)) && /バッグ|シューズ|アクセサリー/.test(product.category)) score += 5;
  if (prior.some(t => print.test(t))) score += print.test(text) ? -9 : simple.test(text) ? 4 : 1;
  if (sweet.test(hero) && (simple.test(text) || clean.test(text))) score += 3;
  if (prior.filter(t => sweet.test(t)).length >= 2 && sweet.test(text)) score -= 7;
  const metal = t => /ゴールド|金色/.test(t) === /シルバー|銀色/.test(t) ? "" : /ゴールド|金色/.test(t) ? "gold" : "silver";
  const hardware = metal(text), previous = prior.map(metal).find(Boolean);
  if (hardware && previous) score += hardware === previous ? 3 : -3;
  if (context.wave) {
    if (product.category === "スカート") score += /ハイウエスト|ハイウェスト|腰高|脚長/.test(text) ? 6 : /ローライズ/.test(text) ? -6 : 0;
    if (/トップス|ニット/.test(product.category) && /ショート丈|クロップド|コンパクト/.test(text)) score += 4;
    if (product.category === "バッグ" && !context.roomy && /ミニ|小さめ/.test(text)) score += 3;
  }
  const style = context.style || "";
  if (/プレッピー|通学|クラシカル/.test(style) && /プリーツ|チェック|ローファー|サッチェル/.test(text)) score += 5;
  if (/淡色|パリ/.test(style) && light.includes(color)) score += 4;
  if (/上品|ホテル|きれいめ/.test(style) && /パール|細身|ツイード|レザー|ポインテッド/.test(text)) score += 4;
  if (/韓国|モード|ミニマル/.test(style) && (clean.test(text) || simple.test(text))) score += 4;
  if (/カジュアル/.test(style) && /デニム|キャンバス|スニーカー|ナイロン/.test(text)) score += 4;
  if (context.variant === 1) {
    if (sweet.test(text) || /フレア|ふんわり|丸み|ギャザー|フェミニン|ガーリー|フラワー|キルティング/.test(text)) score += 8;
    if (light.includes(color)) score += 4;
  } else if (context.variant === 2) {
    if (simple.test(text) || clean.test(text)) score += 8;
    if (dark.includes(color)) score += 4;
    if (sweet.test(text) || print.test(text)) score -= 3;
  } else if (/ガーリー|甘め|バレエ|ロマンティック/.test(style) && sweet.test(text)) score += 3;
  // Only a tie-breaker when both review fields are present.
  const rating = Number(product.details?.rating);
  const reviews = Number(String(product.details?.reviewCount || "").replace(/,/g, ""));
  if (rating > 0 && rating <= 5 && reviews >= 10) score += Math.min(1, (rating - 4) * Math.min(1, reviews / 50));
  return score;
}

function chooseCoordinateCompanion(products, slot, context, selected) {
  const types = context.types[slot.selector] || [];
  const keyword = coordinateLookKeyword(slot.selector, context);
  const lastForMain = context.history.find((row) => context.mainKey && row?.mainKey === context.mainKey);
  const focus = ["#coordBottom", "#coordBag", "#coordShoes"].includes(slot.selector);
  const selectedKeys = new Set(selected.map(coordinateProductKey));
  const selectedColors = new Set(selected.map(coordinateItemColor).filter(Boolean));
  const roomyTop = selected.some((product) => ["トップス", "ニット", "アウター", "カーディガン"].includes(product.category)
    && /オーバーサイズ|ボリューム袖|ビッグシルエット|ゆったり/.test(product.name || ""));
  const neutralColors = ["白", "黒", "茶", "灰", "紺"];
  const hasAccent = [...selectedColors].some((color) => !neutralColors.includes(color));
  let best;
  let bestScore = -Infinity;
  for (const product of products) {
    if (!slot.categories.includes(product.category)) continue;
    const key = coordinateProductKey(product);
    if (!key || selectedKeys.has(key)) continue;
    const type = coordinateCompanionType(product);
    const typeRank = types.indexOf(type);
    const text = `${product.name || ""} ${product.details?.material || ""}`;
    const color = coordinateItemColor(product);
    const mini = type === "ミニスカート";
    if (slot.selector === "#coordBottom" && context.miniPreferred && !mini) continue;
    if (/汚れ有|汚れあり|訳あり品|B品|キッズ専用|子供用|ドール用|ペット用/.test(text)) continue;
    if (slot.selector === "#coordBag" && /バッグ用|付け?替え|ストラップ単品|ショルダー(?:紐|ベルト)単品|バッグインバッグ/.test(text)) continue;
    if (slot.selector === "#coordShoes" && /靴下|インソール単品|シューズケース|靴ひも|靴紐/.test(text)) continue;
    if (context.season === "夏" && /裏起毛|ボア|防寒|ブーツ|コーデュロイ/.test(text) && type !== "レインシューズ") continue;
    if (context.season === "冬" && /サンダル|接触冷感|かごバッグ|ノースリーブ/.test(text)) continue;
    if (context.rain && (type === "サンダル" || /スエード|かご/.test(text))) continue;
    let fit = typeRank < 0 ? 0 : Math.max(2, 6 - typeRank);
    if (keyword && (type === keyword || text.includes(keyword))) fit += context.variant ? 3 : 9;
    if (mini && !context.miniPreferred) fit -= 10;
    if (mini && roomyTop && /台形|タイト|ラップ/.test(text)) fit += 2;
    if (slot.selector === "#coordTop" && selected[0]?.category === "アウター") {
      if (/オーバーサイズ|ビッグシルエット|厚手|ボリューム袖/.test(text)) fit -= 5;
      if (/リブ|薄手|ハイネック|フィット/.test(text)) fit += 3;
    }
    if (roomyTop && type === "テーパードパンツ") fit += 2;
    if (roomyTop && type === "ワイドパンツ") fit -= 2;
    if (context.formal && (type === "スニーカー" || product.category === "デニム")) fit -= 7;
    if (type === "レインシューズ" && context.rain) fit += 10;
    if (fit <= -7) continue;
    if (color && selectedColors.has(color)) fit += 3;
    else if (neutralColors.includes(color)) fit += 2;
    else if (color && hasAccent) fit -= 4;
    if (context.colorMood === "淡色ワントーン" && color) fit += ["白", "茶", "灰"].includes(color) ? 3 : -2;
    if (context.colorMood === "白ベースで明るく" && color === "白") fit += 3;
    if (context.colorMood === "黒・濃色で引き締め" && ["黒", "紺"].includes(color)) fit += 3;
    fit += coordinateStyleScore(product, context, selected, color, selectedColors);
    // 直前の同じ品は代替がある限り避ける。形違い・同じ主役で未使用の品も優先。
    if (usesCoordinateBudget(slot)) fit += coordinateBudgetScore(product.price);
    const previous = context.history[0]?.[slot.selector];
    const imageKey = product.image && normalizeComparableUrl(product.image);
    const reused = (entry) => entry && (entry.key === key || (product.id && entry.id === product.id)
      || (imageKey && entry.image === imageKey));
    const repeat = context.history.slice(0, 8).reduce((cost, row, index) => {
      const entry = row?.[slot.selector];
      if (!reused(entry)) return cost;
      const paired = focus && ["#coordBottom", "#coordBag"].some((other) => selectedKeys.has(row[other]?.key));
      return cost + (8 - index) + (paired ? 5 : 0);
    }, 0);
    const sameShape = !mini && focus && previous?.type === type;
    const score = fit - (product.image ? 0 : 150) - (reused(previous) ? 100 : 0)
      - (reused(lastForMain?.[slot.selector]) ? 30 : 0) - repeat - (sameShape ? 5 : 0);
    if (score > bestScore) {
      best = product;
      bestScore = score;
    }
  }
  return best || null;
}

function rememberCoordinateSelection(coordinate) {
  const history = Array.isArray(state.coordinateSelectionHistory) ? state.coordinateSelectionHistory : [];
  const context = coordinateSelectionContext(coordinate, history);
  const row = {};
  for (const slot of coordinateCompanionSlots(coordinate.mainProduct?.category)) {
    const product = coordinate.products.find((item) => item.id !== coordinate.mainProduct?.id && slot.categories.includes(item.category));
    if (!product) continue;
    const image = /^https?:\/\/[^/]*r10s\.jp\//i.test(product.image || "") ? normalizeComparableUrl(product.image) : "";
    row[slot.selector] = { id: product.id, key: coordinateProductKey(product), type: coordinateCompanionType(product), image };
  }
  if (!Object.keys(row).length) return;
  row.mainKey = context.mainKey;
  row.look = context.look?.index;
  state.coordinateSelectionHistory = [row, ...history.slice(0, 15)];
  saveState();
}

async function generateCoordinate() {
  let photoWarning = "";
  if (!getSelectedCoordinatePhoto()) photoWarning = "本人写真が未選択です。ホーム画面で今回使う写真を選んでください";
  try {
    await ensureSelectedCoordinatePhotoUrl();
  } catch (error) {
    photoWarning = "本人写真を一時的に読めないため、写真欄は仮表示で作成しました";
  }
  let coordinate = getSelectedCoordinate();
  if (!coordinate.products.length) return showToast("コーデに使う商品を選んでください");
  if (coordinate.location === "overseas") rememberUsedOverseasCity("coordinate", coordinate.city);
  if (isHanakoTeacherPattern(coordinate.imagePattern)) {
    applySelectedHanakoTeacher();
    coordinate = getSelectedCoordinate();
    coordinate.hanakoComment = chooseHanakoTeacherComment(coordinate, true);
  }
  refreshCoordinateHandwrittenPoints(coordinate);
  const analysis = buildCoordinateAnalysis(coordinate);
  const text = buildCoordinateText(coordinate);
  coordinateOutput.value = text;
  setCoordinatePrompts(coordinate);
  document.querySelector("#coordStatus").textContent = photoWarning
    ? "作成済み：本人写真を再確認"
    : analysis.roomReady ? "投稿条件を確認済み" : "要確認：商品を追加";
  await drawCoordinateBoard(coordinate, text);
  rememberCoordinateSelection(coordinate);
  const mainSelect = document.querySelector("#coordMainProduct");
  if (mainSelect && mainSelect.value === coordinate.mainProduct?.id) mainSelect.dataset.generatedFor = mainSelect.value;
  if (getSelectedCoordinatePhoto() && !coordinateBoardHasPerson) {
    document.querySelector("#coordStatus").textContent = "要確認：本人写真を選び直してください";
    return showToast("本人写真を画像ボードへ入れられませんでした。ホームで写真を選び直してください");
  }
  showToast(photoWarning || (analysis.roomReady ? "コーデ・画像ボード・2つのプロンプトを作りました" : "コーデと2つのプロンプトを作りました。ROOM投稿には商品を2点以上選んでください"));
}

function setCoordinatePrompts(coordinate) {
  renderCoordinateProductNameCopies(coordinate);
  if (coordGeminiPrompt) coordGeminiPrompt.value = adaptPromptToSelectedAi(buildOutfitImagePrompt(coordinate));
  if (coordGeminiCaptionPrompt) coordGeminiCaptionPrompt.value = adaptPromptToSelectedAi(buildCoordinateCaptionPrompt(coordinate));
}

function shortCoordinateProductName(name) {
  const text = String(name || "").replace(/\s+/g, " ").trim();
  const characters = typeof Intl.Segmenter === "function"
    ? Array.from(new Intl.Segmenter("ja", { granularity: "grapheme" }).segment(text), (part) => part.segment)
    : Array.from(text);
  return characters.slice(0, COORDINATE_PRODUCT_COPY_LIMIT).join("");
}

function renderCoordinateProductNameCopies(coordinate) {
  const section = document.querySelector("#coordProductNameCopies");
  const list = document.querySelector("#coordProductNameCopyList");
  if (!section || !list) return;
  list.replaceChildren();
  for (const product of coordinate.products || []) {
    const name = shortCoordinateProductName(product.name);
    if (!name) continue;
    const row = document.createElement("div");
    row.className = "coord-product-name-copy";
    const detail = document.createElement("div");
    const category = document.createElement("strong");
    category.textContent = product.category || "商品";
    const preview = document.createElement("p");
    preview.textContent = name;
    preview.title = product.name;
    detail.append(category, preview);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `商品名を${COORDINATE_PRODUCT_COPY_LIMIT}文字コピー`;
    button.setAttribute("aria-label", `${product.category || "商品"}：${name}をコピー`);
    button.addEventListener("click", () => copyText(name));
    row.append(detail, button);
    list.append(row);
  }
  section.hidden = !list.childElementCount;
}

async function copyCoordinateImagePrompt() {
  try {
    await ensureSelectedCoordinatePhotoUrl();
    const coordinate = getSelectedCoordinate();
    setCoordinatePrompts(coordinate);
    await copyText(coordGeminiPrompt.value);
    showToast("最新の写真URL入りプロンプトをコピーしました");
  } catch (error) {
    showToast(error.message || "プロンプトをコピーできませんでした");
  }
}

function buildCoordinateText(coordinate) {
  const analysis = buildCoordinateAnalysis(coordinate);
  const categories = coordinate.products.map((product) => product.category).join("・");
  const supportingRoles = analysis.itemRoles.slice(1);
  const itemLines = (supportingRoles.length ? supportingRoles : analysis.itemRoles)
    .map((item) => `・${item.emoji} ${item.name}｜${trimText(item.role, 38)}`)
    .join("\n");
  return `※アフィリエイトを含みます\n\nおはファッション🌸\n${analysis.headline}\n\n「${coordinate.concern}」に寄り添うコーデです。\n${analysis.solution}\n\n🎀 主役｜${analysis.mainName}\n${analysis.mainReason}\n\n🪄 似合わせ設計\n・形｜${analysis.silhouette}\n・色｜${analysis.colorPlan}\n・季節｜${analysis.seasonPlan}\n\n👗 合わせた理由\n${itemLines}\n\n🔎 買う前チェック\n${analysis.checks.map((item) => `・${item}`).join("\n")}\n${analysis.missingNote ? `\n💡 ${analysis.missingNote}\n` : ""}${analysis.totalLabel ? `\n予算メモ｜${analysis.totalLabel}\n` : ""}\n${coordinate.occasion}の日に、頑張りすぎず「ちゃんと可愛い」を作りたい方へ🩷\n保存して手持ち服と比べてみてください。\n\n#楽天ROOM #ファッションハナコ #大人ガーリー #${categories.split("・").filter(Boolean)[0] || "甘めきれいめ"}`;
}

function createCoordinateHook(product) {
  const hooks = {
    トップス: "顔まわりを華やかに見せやすい主役アイテム",
    アウター: "羽織るだけで全体の印象を整えやすい",
    ワンピース: "一枚でコーデの雰囲気が決まりやすい",
    スカート: "甘めに寄せつつ大人っぽいラインを作りやすい",
    パンツ: "甘めトップスをすっきり見せやすい",
    バッグ: "淡色コーデに可愛さを足しやすい",
    シューズ: "足元をきれいめにまとめやすい",
    アクセサリー: "さりげなく華やかさを足しやすい",
  };
  return hooks[product.category] || "コーデの雰囲気を整えやすい";
}

function buildCoordinateAnalysis(coordinate) {
  const main = coordinate.mainProduct || coordinate.products[0];
  const categories = new Set(coordinate.products.map((product) => product.category));
  const bottom = coordinate.products.find((product) => ["スカート", "パンツ"].includes(product.category));
  const colors = [...new Set(coordinate.products.map((product) => product.details?.color).filter(Boolean))];
  const concernSolutions = {
    "朝、服が決まらない": "主役を先に決め、色を3色以内にまとめる",
    "甘すぎ・子どもっぽく見せたくない": "甘い要素を主役ひとつに絞り、直線的な小物で締める",
    "全身のバランスを整えたい": "上下のボリュームに差をつけ、重心を散らさない",
    "いつも同じ組み合わせになる": "いつもの服に質感か小物で一か所だけ変化を足す",
    "気温差に対応したい": "脱ぎ着できる一枚と、温度調整しやすい素材を重ねる",
    "写真で可愛く見せたい": "顔まわりに明るさを置き、全身に縦の流れを作る",
    "二の腕をさりげなくカバーしたい": "袖の立体感と肩まわりの落ち感を使い、腕を隠しすぎず自然に整える",
    "下半身を重く見せたくない": "上半身へ軽い見せ場を作り、足もとは淡色か細身で抜けを残す",
    "低身長でもバランスよく見せたい": "重心を上げる短め丈と小さめ小物で、全身を縦に見せる",
    "顔まわりを明るく見せたい": "白や淡色、光る小物を顔の近くへ置き、表情まで明るく見せる",
    "高見えするのに頑張りすぎたくない": "色数を抑え、素材感と直線小物でさりげなく上品に寄せる",
    "荷物が多い日も可愛くしたい": "容量のあるバッグを主役の色とつなげ、実用感をコーデの一部にする",
    "歩きやすさと可愛さを両立したい": "足もとは歩ける形にして、顔まわりかトップスで可愛さを足す",
    "雨の日でも可愛くいたい": "濡れても重く見えにくい素材と足もとを選び、明るい色で沈ませない",
    "透け感や露出を上品に調整したい": "透けや肌見せは一点だけにし、他を落ち着いた面積で受け止める",
    "写真でスタイルよく見せたい": "縦ライン、腰位置、手元の余白を整え、写真で輪郭がきれいに見える流れを作る",
    "甘さを残して大人っぽく見せたい": "甘い要素を消さず、締め色と直線小物で大人の余裕へ変える",
    "海外旅行で浮かない可愛さにしたい": "街並みに負けない主役感を残しつつ、色数を抑えて上品な旅スナップにする",
  };
  const priorityPlans = {
    "着回しやすさ": "主役以外をベーシックにして、別の予定にもつなげる",
    "高見え": "色数を抑え、素材感と小物の形をそろえる",
    "スタイルバランス": "上半身と下半身のボリュームを片方だけに寄せる",
    "動きやすさ": "歩く・座る・荷物を持つ動作を邪魔しない組み合わせにする",
    "写真映え": "顔まわりと主役に明暗差をつけ、輪郭を背景へ埋もれさせない",
  };
  const colorPlans = {
    "商品から自動で整える": colors.length ? `${colors.slice(0, 2).join("＋")}を軸に、全体を3色以内へ` : "主役の色＋白系＋締め色の3色以内",
    "淡色ワントーン": "白・アイボリー・淡色を重ね、素材差でぼんやり見えを防ぐ",
    "白ベースで明るく": "白を広く使い、主役の色を一か所に集める",
    "黒・濃色で引き締め": "バッグか足元へ濃色を置き、甘さを大人っぽく締める",
    "差し色をひとつ": "ベースを2色に抑え、小物ひとつだけを差し色にする",
  };
  const seasonPlans = {
    "今の季節": `${currentSeason()}の気温に合わせ、羽織りと足元で調整`,
    春: "朝夕の気温差に備え、軽い羽織りを足せる余白を残す",
    夏: "透け・汗・日差しを確認し、涼しく見える明るい面積を作る",
    秋: "軽い重ね着と深みのある小物で、季節感をひとつ足す",
    冬: "防寒を保ちながら、上半身へ厚みを集めすぎない",
  };
  const mini = bottom && coordinateCompanionType(bottom) === "ミニスカート";
  const silhouette = mini
    ? /プリーツ/.test(bottom.name) ? "プリーツミニの縦ラインを見せて、軽やかに脚長バランス"
      : /ツイード|チェック/.test(bottom.name) ? "柄や織りが映えるミニ丈に、主役の色をひとつ拾って統一感を"
        : /フレア|ティアード|フリル/.test(bottom.name) ? "ミニスカートの揺れる裾を見せて、腰まわりはすっきり"
          : /デニム/.test(bottom.name) ? "デニムミニで甘さを引き算。足もとまで軽やかに"
            : "主役のシルエットを生かして、ミニ丈ですっきりコンパクトに"
    : main?.category === "ワンピース"
    ? "ワンピースの縦ラインを主役に、小物を小さくまとめる"
    : bottom?.category === "スカート"
      ? "トップスをコンパクトに見せ、スカートの揺れを主役にする"
      : bottom?.category === "パンツ"
        ? "上半身の甘さをパンツの直線で整える"
        : "主役のボリュームと反対側をすっきりまとめる";
  const itemEmoji = { ワンピース: "👗", トップス: "👚", アウター: "🧥", スカート: "🎀", パンツ: "👖", バッグ: "👜", シューズ: "👠", アクセサリー: "✨" };
  const itemRoles = coordinate.products.map((product, index) => ({
    name: product.name,
    emoji: itemEmoji[product.category] || "♡",
    role: index === 0
      ? `主役として${product.hook || createCoordinateHook(product)}`
      : `${createCoordinateHook(product)}。主役の甘さと色を邪魔せず整える役`,
  }));
  const checks = [
    main?.category === "ワンピース" ? "着丈と靴を履いた時の裾位置" : "トップスをイン・アウトした時の重心",
    coordinate.priority === "動きやすさ" ? "歩く・座る・腕を上げる動作のしやすさ" : "素材の厚み、透け感、裏地の有無",
    "商品画像とレビューで実際の色味・サイズ感を確認",
    "ROOMへ投稿する時は、実際の写真に写っている商品だけを登録",
  ];
  const missing = [];
  if (!categories.has("バッグ")) missing.push("小さめバッグ");
  if (!categories.has("シューズ")) missing.push("主役と明るさをそろえた靴");
  if (!categories.has("アクセサリー")) missing.push("華奢なアクセサリー");
  const total = coordinate.products.reduce((sum, product) => sum + (productPriceNumber(product.price) || 0), 0);
  const apparelCategories = new Set(["ワンピース", "トップス", "ニット", "カーディガン", "アウター", "スカート", "パンツ", "デニム", "セットアップ", "オールインワン", "スーツ・フォーマル", "ブライダル", "ルームウェア", "水着・水際", "浴衣", "マタニティ", "スポーツウェア", "レインウェア"]);
  const needsMini = !bottom && !categories.has("デニム") && !categories.has("ワンピース")
    && !categories.has("オールインワン") && coordinateCompanionSlots(main?.category).some(slot => slot.selector === "#coordBottom");
  if (needsMini) missing.unshift("主役に合うミニスカート");
  const roomReady = coordinate.products.length >= 2 && coordinate.products.some((product) => apparelCategories.has(product.category));
  return {
    headline: `${coordinate.style}｜${coordinate.occasion}の解決コーデ`,
    mainName: main?.name || "主役アイテム",
    mainReason: main?.hook || createCoordinateHook(main || {}),
    solution: `${concernSolutions[coordinate.concern] || concernSolutions["朝、服が決まらない"]}。${priorityPlans[coordinate.priority] || priorityPlans["着回しやすさ"]}`,
    silhouette,
    colorPlan: colorPlans[coordinate.colorMood] || colorPlans["商品から自動で整える"],
    seasonPlan: seasonPlans[coordinate.season] || seasonPlans["今の季節"],
    itemRoles,
    checks,
    missingNote: missing.length ? `${missing.slice(0, 2).join("、")}を加えると完成度が上がります。` : "",
    totalLabel: total ? `選択商品の合計 約${total.toLocaleString("ja-JP")}円` : "",
    roomReady,
  };
}

function buildCoordinateFashionScore(coordinate) {
  const products = coordinate.products || [];
  const categoryText = products.map((product) => product.category || "").join(" ");
  const productText = products.map((product) => `${product.name || ""} ${product.category || ""} ${product.hook || ""} ${product.details?.color || ""} ${product.details?.material || ""}`).join(" ");
  const scoreText = `${coordinate.style || ""} ${coordinate.occasion || ""} ${coordinate.concern || ""} ${coordinate.priority || ""} ${coordinate.colorMood || ""} ${coordinate.season || ""} ${coordinate.location || ""} ${coordinate.city || ""} ${categoryText} ${productText}`;
  const hasCategory = (patterns) => patterns.some((pattern) => products.some((product) => pattern.test(`${product.category || ""} ${product.name || ""}`)));
  const clampScore = (value, min = 30, max = 98) => Math.max(min, Math.min(max, Math.round(value)));
  const scoreOffset = (key, range = 6) => {
    const seed = hashText(`${scoreText}:${key}`);
    return seed % (range * 2 + 1) - range;
  };
  const scoreProfile = hashText(`${scoreText}:profile`) % 5;
  const fullBody = hasCategory([/ワンピース/, /セットアップ/, /オールインワン/, /スーツ/, /浴衣/]);
  const hasTop = hasCategory([/トップス/, /ブラウス/, /シャツ/, /ニット/, /カーディガン/, /アウター/, /ベスト/]);
  const hasBottom = hasCategory([/スカート/, /パンツ/, /デニム/]);
  const hasBag = hasCategory([/バッグ/, /トート/, /ショルダー/]);
  const hasShoes = hasCategory([/シューズ/, /靴/, /パンプス/, /サンダル/, /ブーツ/, /スニーカー/]);
  const hasAccessory = hasCategory([/アクセ/, /ピアス/, /イヤリング/, /ネックレス/, /ヘア/, /帽子/, /小物/, /ベルト/]);
  const colorPatterns = [
    ["白", /白|ホワイト|アイボリー|オフ|生成り/],
    ["黒", /黒|ブラック/],
    ["ベージュ", /ベージュ|エクリュ|グレージュ|モカ|ブラウン|茶/],
    ["ピンク", /ピンク|ローズ|ラベンダー|パープル|紫/],
    ["青", /ブルー|水色|ネイビー|紺|青/],
    ["緑", /グリーン|ミント|カーキ|緑/],
    ["赤", /レッド|赤|ボルドー/],
    ["黄", /イエロー|黄色|ゴールド/],
    ["グレー", /グレー|灰|シルバー/],
  ];
  const colorFamilies = new Set(colorPatterns.filter(([, pattern]) => pattern.test(scoreText)).map(([label]) => label));
  const colorCount = colorFamilies.size || Math.min(3, products.filter((product) => product.details?.color).length);
  const neutralColorCount = ["白", "黒", "ベージュ", "グレー"].filter((color) => colorFamilies.has(color)).length;
  const hasSoftColor = ["白", "ベージュ", "ピンク", "青", "緑"].some((color) => colorFamilies.has(color));
  const itemCount = products.length;
  const categoryBalance = 33
    + Math.min(itemCount, 6) * 4
    + (fullBody ? 13 : 0)
    + (!fullBody && hasTop ? 13 : 0)
    + (!fullBody && hasBottom ? 13 : 0)
    + (hasBag ? 9 : 0)
    + (hasShoes ? 9 : 0)
    + (hasAccessory ? 5 : 0)
    - (itemCount <= 1 ? 18 : 0)
    - (itemCount >= 6 ? 8 : 0)
    + (scoreProfile === 0 ? 8 : scoreProfile === 3 ? -7 : 0)
    + scoreOffset("category", 12);
  const colorHarmony = 45
    + (colorCount >= 2 && colorCount <= 3 ? 20 : 0)
    + (colorCount === 1 ? 8 : 0)
    - (colorCount >= 5 ? 23 : colorCount === 4 ? 13 : 0)
    + (neutralColorCount >= 2 ? 8 : 0)
    + (/淡色|大人可愛い|ガーリー|フェミニン/.test(scoreText) && hasSoftColor ? 11 : 0)
    + (/モノトーン|きれいめ|通勤/.test(scoreText) && neutralColorCount >= 2 ? 9 : 0)
    + (coordinate.colorMood && coordinate.colorMood !== "商品から自動で整える" ? 7 : 0)
    + (scoreProfile === 1 ? 9 : scoreProfile === 4 ? -8 : 0)
    + scoreOffset("color", 14);
  const sceneFit = 38
    + (coordinate.occasion ? 10 : 0)
    + (coordinate.season ? 6 : 0)
    + (coordinate.location === "overseas" ? 9 : coordinate.location ? 4 : 0)
    + (/通勤|大学|仕事/.test(scoreText) && (hasTop || fullBody) && (hasBottom || fullBody) ? 16 : 0)
    + (/デート|女子会|カフェ/.test(scoreText) && (fullBody || hasBottom) && (hasBag || hasAccessory) ? 16 : 0)
    + (/旅行|おでかけ/.test(scoreText) && (hasBag || hasShoes) ? 14 : 0)
    + (/推し活/.test(scoreText) && (hasAccessory || colorCount >= 2) ? 11 : 0)
    + (scoreProfile === 2 ? 10 : scoreProfile === 0 ? -6 : 0)
    + scoreOffset("scene", 13);
  const solutionPower = 36
    + (coordinate.concern ? 11 : 0)
    + (coordinate.priority ? 7 : 0)
    + (products.some((product) => product.hook) ? 8 : 0)
    + (/二の腕|顔まわり|上半身|華奢/.test(scoreText) && (hasTop || fullBody) ? 17 : 0)
    + (/下半身|脚|腰|体型|細見え/.test(scoreText) && (hasBottom || fullBody) ? 17 : 0)
    + (/朝|服が決まらない|時短/.test(scoreText) && (fullBody || (hasTop && hasBottom)) ? 14 : 0)
    + (/気温|冷房|寒暖|羽織/.test(scoreText) && hasCategory([/カーディガン/, /アウター/, /シャツ/]) ? 17 : 0)
    + (/着回し|高見え/.test(scoreText) && (neutralColorCount >= 1 || colorCount <= 3) ? 10 : 0)
    + (scoreProfile === 3 ? 10 : scoreProfile === 1 ? -7 : 0)
    + scoreOffset("solution", 15);
  const trendMood = 39
    + (/(ガーリー|きれいめ|高見え|甘め|淡色|韓国|フェミニン|上品|大人可愛い)/.test(scoreText) ? 17 : 5)
    + (/(シアー|サテン|レース|リボン|チュール|パール|クロシェ|ラメ|フリル)/.test(scoreText) ? 15 : 0)
    + (hasAccessory ? 7 : 0)
    + (hasBag ? 6 : 0)
    + (coordinate.city ? 8 : 0)
    + (scoreProfile === 4 ? 12 : scoreProfile === 2 ? -7 : 0)
    + scoreOffset("trend", 16);
  const metrics = [
    { label: "完成度", value: clampScore(categoryBalance, 34, 98) },
    { label: "配色", value: clampScore(colorHarmony, 32, 97) },
    { label: "シーン", value: clampScore(sceneFit, 32, 96) },
    { label: "解決力", value: clampScore(solutionPower, 32, 97) },
    { label: "映え感", value: clampScore(trendMood, 34, 98) },
  ];
  let values = metrics.map((metric) => metric.value);
  let spread = Math.max(...values) - Math.min(...values);
  if (spread < 24) {
    const boostIndex = hashText(`${scoreText}:boost`) % metrics.length;
    const dropIndex = (boostIndex + 2) % metrics.length;
    const extra = 24 - spread;
    metrics[boostIndex].value = clampScore(metrics[boostIndex].value + 10 + Math.ceil(extra / 2), 34, 98);
    metrics[dropIndex].value = clampScore(metrics[dropIndex].value - 10 - Math.ceil(extra / 2), 30, 97);
    const nudgeIndex = (boostIndex + 4) % metrics.length;
    metrics[nudgeIndex].value = clampScore(metrics[nudgeIndex].value + scoreOffset(`nudge-${nudgeIndex}`, 8), 30, 98);
  }
  const average = metrics.reduce((sum, metric) => sum + metric.value, 0) / metrics.length;
  const outfitBonus = (itemCount >= 5 ? 4 : itemCount >= 4 ? 2 : itemCount >= 3 ? 0 : -6) + (fullBody && itemCount >= 3 ? 3 : 0);
  const power = clampScore(average + outfitBonus + scoreOffset("power", 8), 42, 97);
  const rank = power >= 91 ? "S" : power >= 84 ? "A" : power >= 76 ? "B" : power >= 67 ? "C" : power >= 57 ? "D" : "E";
  const rankLabels = {
    S: "神コーデ級",
    A: "主役級",
    B: "好印象",
    C: "あと一歩",
    D: "整え直し",
    E: "組み直し",
  };
  return {
    rank,
    rankLabel: rankLabels[rank],
    power,
    metrics,
    summary: `${rank}ランク / ${power}pt / ${rankLabels[rank]}`,
  };
}

function buildCoordinateStyleKit(coordinate, analysis = buildCoordinateAnalysis(coordinate)) {
  const colorText = `${coordinate.colorMood || ""} ${analysis.colorPlan || ""} ${(coordinate.products || []).map((product) => `${product.details?.color || ""} ${product.name || ""} ${product.category || ""}`).join(" ")}`;
  const colorOptions = [
    { label: "ivory", jp: "アイボリー", hex: "#f7efe5", patterns: [/アイボリー|オフ|白|ホワイト|生成り|エクリュ|cream|ivory/i] },
    { label: "pink beige", jp: "ピンクベージュ", hex: "#eec9d3", patterns: [/ピンク|ローズ|桜|サクラ|コーラル|pink|rose/i] },
    { label: "mocha", jp: "モカ", hex: "#a98676", patterns: [/モカ|ブラウン|茶|キャメル|ベージュ|グレージュ|brown|beige|mocha/i] },
    { label: "lavender", jp: "ラベンダー", hex: "#d9c8ed", patterns: [/ラベンダー|ライラック|紫|パープル|lavender|lilac|purple/i] },
    { label: "sax blue", jp: "サックス", hex: "#b9d6ea", patterns: [/ブルー|水色|サックス|青|blue|sax/i] },
    { label: "mint", jp: "ミント", hex: "#c5dfd3", patterns: [/ミント|グリーン|緑|カーキ|green|mint|khaki/i] },
    { label: "navy", jp: "ネイビー", hex: "#364255", patterns: [/ネイビー|紺|navy/i] },
    { label: "black", jp: "ブラック", hex: "#2f292c", patterns: [/黒|ブラック|black/i] },
    { label: "gray", jp: "グレー", hex: "#b9b3af", patterns: [/グレー|灰|gray|grey/i] },
  ];
  const picked = [];
  for (const color of colorOptions) {
    if (color.patterns.some((pattern) => pattern.test(colorText)) && !picked.some((item) => item.label === color.label)) {
      picked.push(color);
    }
  }
  const fallbackPalettes = {
    "淡色ワントーン": ["ivory", "pink beige", "mocha"],
    "白ベースで明るく": ["ivory", "sax blue", "mocha"],
    "黒・濃色で引き締め": ["ivory", "black", "pink beige"],
    "差し色をひとつ": ["ivory", "mocha", "lavender"],
    "商品から自動で整える": ["ivory", "pink beige", "mocha"],
  };
  const byLabel = Object.fromEntries(colorOptions.map((color) => [color.label, color]));
  const fallback = (fallbackPalettes[coordinate.colorMood] || fallbackPalettes["商品から自動で整える"]).map((label) => byLabel[label]).filter(Boolean);
  const palette = [...picked, ...fallback].filter(Boolean).reduce((items, color) => {
    if (!items.some((item) => item.label === color.label)) items.push(color);
    return items;
  }, []).slice(0, 3);
  const badgeOptions = {
    "朝、服が決まらない": "朝の迷い解決",
    "甘すぎ・子どもっぽく見せたくない": "甘さ大人化",
    "全身のバランスを整えたい": "全身バランスUP",
    "いつも同じ組み合わせになる": "マンネリ回避",
    "気温差に対応したい": "気温差OK",
    "写真で可愛く見せたい": "写真映え強化",
    "二の腕をさりげなくカバーしたい": "二の腕すっきり",
    "下半身を重く見せたくない": "重心軽やか",
    "低身長でもバランスよく見せたい": "小柄バランス",
    "顔まわりを明るく見せたい": "顔映りUP",
    "高見えするのに頑張りすぎたくない": "こなれ高見え",
    "荷物が多い日も可愛くしたい": "大容量かわいい",
    "歩きやすさと可愛さを両立したい": "歩ける可愛さ",
    "雨の日でも可愛くいたい": "雨の日きれいめ",
    "透け感や露出を上品に調整したい": "上品肌見せ",
    "写真でスタイルよく見せたい": "写真スタイルUP",
    "甘さを残して大人っぽく見せたい": "甘さ大人化",
    "海外旅行で浮かない可愛さにしたい": "旅先で映える",
  };
  const badge = badgeOptions[coordinate.concern] || "可愛く解決";
  const subBadge = coordinate.priority ? `${coordinate.priority}を優先` : "今日の正解コーデ";
  const recipeByConcern = {
    "朝、服が決まらない": ["決まりやすさ", 45, "きれいめ", 35, "抜け感", 20],
    "甘すぎ・子どもっぽく見せたくない": ["大人感", 45, "甘さ", 30, "引き算", 25],
    "全身のバランスを整えたい": ["縦ライン", 40, "軽さ", 30, "締め色", 30],
    "いつも同じ組み合わせになる": ["新鮮さ", 40, "着回し", 35, "差し色", 25],
    "気温差に対応したい": ["羽織り", 40, "軽さ", 35, "調整力", 25],
    "写真で可愛く見せたい": ["写真映え", 45, "透明感", 35, "小物感", 20],
    "二の腕をさりげなくカバーしたい": ["袖バランス", 45, "抜け感", 30, "華奢見え", 25],
    "下半身を重く見せたくない": ["重心アップ", 40, "足もと軽さ", 35, "締め色", 25],
    "低身長でもバランスよく見せたい": ["腰位置", 42, "縦ライン", 34, "小物感", 24],
    "顔まわりを明るく見せたい": ["顔映り", 45, "透明感", 35, "上品小物", 20],
    "高見えするのに頑張りすぎたくない": ["素材感", 42, "余白", 33, "きちんと感", 25],
    "荷物が多い日も可愛くしたい": ["実用性", 40, "バッグ調和", 35, "軽さ", 25],
    "歩きやすさと可愛さを両立したい": ["歩きやすさ", 42, "可愛げ", 33, "清潔感", 25],
    "雨の日でも可愛くいたい": ["雨対応", 42, "明るさ", 34, "足もと", 24],
    "透け感や露出を上品に調整したい": ["上品肌見せ", 42, "安心感", 34, "抜け感", 24],
    "写真でスタイルよく見せたい": ["縦ライン", 42, "腰位置", 33, "写真映え", 25],
    "甘さを残して大人っぽく見せたい": ["甘さ", 35, "大人感", 40, "締め色", 25],
    "海外旅行で浮かない可愛さにしたい": ["旅映え", 42, "上品さ", 33, "動きやすさ", 25],
  };
  const recipeBase = recipeByConcern[coordinate.concern] || ["甘さ", 40, "きれいめ", 35, "抜け感", 25];
  const recipe = [
    { label: recipeBase[0], value: recipeBase[1] },
    { label: recipeBase[2], value: recipeBase[3] },
    { label: recipeBase[4], value: recipeBase[5] },
  ];
  return { palette, badge, subBadge, recipe };
}

function drawCoordinateStyleKitReference(ctx, coordinate, analysis) {
  const kit = buildCoordinateStyleKit(coordinate, analysis);
  const x = 310;
  const y = 254;
  ctx.save();
  ctx.shadowColor = "rgba(89, 52, 61, 0.018)";
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = "rgba(255, 250, 248, 0.16)";
  roundRect(ctx, x, y, 238, 54, 18);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(205, 106, 139, 0.16)";
  ctx.lineWidth = 1.1;
  roundRect(ctx, x, y, 238, 54, 18);
  ctx.stroke();
  ctx.strokeStyle = "rgba(205, 106, 139, 0.2)";
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 16, y + 42);
  ctx.quadraticCurveTo(x + 92, y + 49, x + 178, y + 43);
  ctx.stroke();
  ctx.fillStyle = "rgba(132, 89, 95, 0.58)";
  ctx.font = "700 12px Georgia, 'Times New Roman', serif";
  ctx.fillText("solution note", x + 16, y + 20);
  ctx.fillStyle = "rgba(47, 41, 44, 0.7)";
  ctx.font = "800 19px 'Yu Gothic UI', Meiryo, sans-serif";
  ctx.fillText(trimText(kit.badge, 12), x + 16, y + 40);

  const px = 572;
  const py = 254;
  ctx.fillStyle = "#7a5d50";
  ctx.font = "700 13px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("3 COLOR PALETTE", px, py - 8);
  kit.palette.forEach((color, index) => {
    const cx = px + 18 + index * 52;
    const cy = py + 24;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fillStyle = color.hex;
    ctx.fill();
    ctx.strokeStyle = "rgba(95, 72, 65, 0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();
  });
  ctx.fillStyle = "#6b584b";
  ctx.font = "700 13px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText(kit.palette.map((color) => color.label).join(" / "), px, py + 54);

  const rx = 70;
  const ry = 318;
  const rw = 650;
  const rh = 42;
  ctx.shadowColor = "rgba(89, 52, 61, 0.016)";
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = "rgba(255, 250, 248, 0.14)";
  roundRect(ctx, rx, ry, rw, rh, 19);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(205, 106, 139, 0.14)";
  ctx.lineWidth = 1;
  roundRect(ctx, rx, ry, rw, rh, 18);
  ctx.stroke();
  ctx.strokeStyle = "rgba(205, 106, 139, 0.18)";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(rx + 18, ry + 28);
  ctx.lineTo(rx + 146, ry + 24);
  ctx.stroke();
  ctx.fillStyle = "rgba(138, 98, 89, 0.56)";
  ctx.font = "800 13px Georgia, 'Times New Roman', serif";
  ctx.fillText("STYLE RECIPE", rx + 18, ry + 20);
  ctx.font = "800 17px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillStyle = "rgba(47, 41, 44, 0.68)";
  const recipeText = kit.recipe.map((item) => `${item.label} ${item.value}%`).join(" / ");
  ctx.fillText(recipeText, rx + 164, ry + 25);
  ctx.restore();
}

async function drawCoordinateBoard(coordinate, text) {
  const targetCanvas = coordBoard;
  if (!targetCanvas) return;
  const renderId = ++coordinateBoardRenderId;
  const canvas = document.createElement("canvas");
  canvas.width = targetCanvas.width;
  canvas.height = targetCanvas.height;
  const analysis = buildCoordinateAnalysis(coordinate);
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff8f9";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#f8dce4";
  ctx.fillRect(0, 0, canvas.width, 250);
  ctx.fillStyle = "#2f292c";
  ctx.font = "700 56px Yu Gothic UI, Meiryo, sans-serif";
  wrapCanvasText(ctx, analysis.headline, 70, 95, 660, 64, 2);
  ctx.font = "28px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillStyle = "#795c50";
  ctx.fillText(`${coordinate.priority} / ${coordinate.colorMood}`, 72, 206);

  const selectedPhoto = getSelectedCoordinatePhoto();
  let selectedPhotoSource = "";
  if (selectedPhoto) {
    try {
      await ensureSelectedCoordinatePhotoUrl();
      selectedPhotoSource = coordinatePhotoPreviewCache.get(selectedPhoto.id)
        || await loadCoordinatePhotoPreview(selectedPhoto)
        || selectedPhoto.signedUrl
        || "";
    } catch {
      selectedPhotoSource = coordinatePhotoPreviewCache.get(selectedPhoto.id) || selectedPhoto.signedUrl || "";
    }
  }
  const personImage = selectedPhotoSource ? await loadImage(selectedPhotoSource).catch(() => null) : null;
  coordinateBoardHasPerson = Boolean(personImage);
  if (personImage) {
    drawCoverImage(ctx, personImage, 760, 54, 230, 230, 18);
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.fillRect(778, 234, 194, 34);
    ctx.fillStyle = "#8f3e5d";
    ctx.font = "700 18px Yu Gothic UI, Meiryo, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("選んだ本人写真", 875, 258);
    ctx.textAlign = "left";
  } else {
    drawPlaceholder(ctx, "PHOTO", 760, 54, 230, 230);
  }
  drawCoordinateStyleKitReference(ctx, coordinate, analysis);

  const teacherPattern = isHanakoTeacherPattern(coordinate.imagePattern);
  const products = coordinate.products.slice(0, COORDINATE_BOARD_LIMIT);
  const compactProductLayout = teacherPattern && products.length > 4;
  for (let index = 0; index < products.length; index += 1) {
    const product = products[index];
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = 70 + col * 485;
    const y = compactProductLayout ? 370 + row * 190 : 386 + row * 270;
    await drawProductCard(ctx, product, x, y, compactProductLayout);
    if (teacherPattern) drawTeacherHandwrittenPoint(ctx, product, index, x, y, coordinate, compactProductLayout);
  }

  if (teacherPattern) {
    try {
      await drawHanakoTeacherPanel(ctx, coordinate, analysis);
    } catch {
      drawHanakoTeacherFallbackPanel(ctx, coordinate);
    }
  } else {
    ctx.fillStyle = "#2f292c";
    ctx.font = "700 30px Yu Gothic UI, Meiryo, sans-serif";
    ctx.fillText("WHY IT WORKS", 72, 1220);
    ctx.font = "24px Yu Gothic UI, Meiryo, sans-serif";
    ctx.fillStyle = "#6c555e";
    wrapCanvasText(ctx, `${analysis.solution} 色は${analysis.colorPlan}`, 72, 1260, 930, 34, 2);
  }
  await drawCoordinateSignatureLogoReference(ctx);
  drawCoordinateLocationStampReference(ctx, coordinate);
  drawFashionScorePanel(ctx, buildCoordinateFashionScore(coordinate), 720, 1110, 290, 236);
  if (renderId !== coordinateBoardRenderId) return;
  const targetContext = targetCanvas.getContext("2d");
  targetContext.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
  targetContext.drawImage(canvas, 0, 0);
  coordinateBoardDataUrl = canvas.toDataURL("image/png");
}

async function drawCoordinateSignatureLogoReference(ctx) {
  const logoX = 70;
  const logoY = 254;
  const logoWidth = 220;
  const logoHeight = 52;
  ctx.save();
  ctx.fillStyle = "#6b584b";
  ctx.font = "700 15px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("SIGNATURE LOGO / 左上へ小さく", logoX, logoY - 10);
  const logo = await loadImage(ROOM_SIGNATURE_LOGO_PATH).catch(() => null);
  if (logo) {
    drawContainImage(ctx, logo, logoX, logoY, logoWidth, logoHeight);
  } else {
    drawFashionHanakoLogoText(ctx, logoX, logoY + 2, logoWidth, logoHeight);
  }
  ctx.restore();
}

function coordinateLocationStampText(coordinate) {
  if (coordinate.imagePattern === "オリジナル商品写真で投稿") return "";
  if (coordinate.location === "overseas") return `${coordinate.city} / ${coordinate.landmark}`;
  const labels = {
    "my-room": "自分のへや",
    "stylish-cafe": "おしゃれなカフェ",
    "stylish-outdoor": "おしゃれな屋外",
  };
  return labels[coordinate.location] || "おしゃれな屋外";
}

function drawCoordinateLocationStampReference(ctx, coordinate) {
  const stamp = coordinateLocationStampText(coordinate);
  if (!stamp) return;
  ctx.save();
  ctx.fillStyle = "#6b584b";
  ctx.font = "700 15px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("LOCATION / 右下へ小さく", 712, 1070);
  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  roundRect(ctx, 712, 1080, 300, 34, 17);
  ctx.fill();
  ctx.fillStyle = "#7a5d50";
  ctx.font = "700 18px Yu Gothic UI, Meiryo, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(trimText(stamp, 28), 862, 1103);
  ctx.textAlign = "left";
  ctx.restore();
}

async function drawHanakoTeacherPanel(ctx, coordinate, analysis) {
  const guide = coordinate.hanakoTeacher || currentHanakoTeacher;
  const comment = coordinate.hanakoComment || chooseHanakoTeacherComment(coordinate);
  const previewAvatar = document.querySelector("#hanakoTeacherAvatar");
  let avatar = previewAvatar?.complete && previewAvatar.naturalWidth > 0 ? previewAvatar : null;
  if (!avatar) avatar = await loadImage(guide.avatar).catch(() => null);
  if (!avatar) avatar = await loadImage("icons/hanako-avatar.jpg").catch(() => null);
  const avatarX = 70;
  const avatarY = 1110;
  const avatarSize = 210;
  const bubbleX = 70;
  const bubbleY = 910;
  const bubbleWidth = 940;
  const bubbleHeight = 164;

  ctx.save();
  ctx.fillStyle = "#fff";
  roundRect(ctx, bubbleX, bubbleY, bubbleWidth, bubbleHeight, 24);
  ctx.fill();
  ctx.strokeStyle = "#e4b9c8";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bubbleX + 76, bubbleY + bubbleHeight);
  ctx.lineTo(bubbleX + 105, bubbleY + bubbleHeight + 28);
  ctx.lineTo(bubbleX + 134, bubbleY + bubbleHeight);
  ctx.closePath();
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.strokeStyle = "#e4b9c8";
  ctx.stroke();

  ctx.fillStyle = "#a43d64";
  ctx.font = "800 23px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("ハナコ先生の今日のひとこと", bubbleX + 22, bubbleY + 34);
  ctx.fillStyle = "#4d3d43";
  ctx.font = "800 25px Yu Gothic UI, Meiryo, sans-serif";
  wrapCanvasText(ctx, `「${comment}」`, bubbleX + 22, bubbleY + 76, bubbleWidth - 44, 32, 3);

  ctx.fillStyle = "#f4cad7";
  ctx.beginPath();
  ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2 + 6, 0, Math.PI * 2);
  ctx.fill();
  if (avatar) drawCoverImage(ctx, avatar, avatarX, avatarY, avatarSize, avatarSize, avatarSize / 2);
  else drawPlaceholder(ctx, "ハナコ", avatarX, avatarY, avatarSize, avatarSize);
  ctx.restore();
}

function drawHanakoTeacherFallbackPanel(ctx, coordinate) {
  const comment = coordinate.hanakoComment || chooseHanakoTeacherComment(coordinate);
  const bubbleX = 70;
  const bubbleY = 910;
  const bubbleWidth = 940;
  const bubbleHeight = 164;
  ctx.save();
  ctx.fillStyle = "#fff";
  roundRect(ctx, bubbleX, bubbleY, bubbleWidth, bubbleHeight, 24);
  ctx.fill();
  ctx.strokeStyle = "#e4b9c8";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bubbleX + 76, bubbleY + bubbleHeight);
  ctx.lineTo(bubbleX + 105, bubbleY + bubbleHeight + 28);
  ctx.lineTo(bubbleX + 134, bubbleY + bubbleHeight);
  ctx.closePath();
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#a43d64";
  ctx.font = "800 23px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("ハナコ先生の今日のひとこと", bubbleX + 22, bubbleY + 34);
  ctx.fillStyle = "#4d3d43";
  ctx.font = "800 25px Yu Gothic UI, Meiryo, sans-serif";
  wrapCanvasText(ctx, `「${comment}」`, bubbleX + 22, bubbleY + 76, bubbleWidth - 44, 32, 3);
  ctx.fillStyle = "#f4cad7";
  ctx.beginPath();
  ctx.arc(175, 1215, 111, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#a43d64";
  ctx.font = "700 28px Yu Gothic UI, Meiryo, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("ハナコ先生", 175, 1225);
  ctx.textAlign = "left";
  ctx.restore();
}

function drawFashionScorePanel(ctx, fashionScore, x, y, width, height) {
  if (!fashionScore) return;
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
  roundRect(ctx, x, y, width, height, 20);
  ctx.fill();
  ctx.strokeStyle = "rgba(196, 77, 118, 0.34)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#8f3e5d";
  ctx.font = "800 17px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("可愛さスコア", x + 16, y + 28);
  ctx.font = "700 14px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillStyle = "#7c6870";
  ctx.fillText("おしゃれ自己判定", x + 16, y + 48);

  const badgeX = x + 16;
  const badgeY = y + 64;
  const badgeSize = 72;
  drawRoomStyleRankIcon(ctx, fashionScore.rank, badgeX, badgeY, badgeSize);

  ctx.fillStyle = "#3d3036";
  ctx.font = "900 26px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText(`${fashionScore.power}pt`, x + 102, y + 88);
  ctx.fillStyle = "#a43d64";
  ctx.font = "700 16px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("可愛さパワー", x + 102, y + 112);
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, x + 102, y + 124, 120, 28, 14);
  ctx.fill();
  ctx.fillStyle = "#a43d64";
  ctx.font = "800 16px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText(fashionScore.rankLabel, x + 116, y + 144);

  drawFashionRadarChart(ctx, fashionScore.metrics, x + 142, y + 168, 44);
  ctx.restore();
}

function drawRoomStyleRankIcon(ctx, rank, x, y, size) {
  const palettes = {
    S: ["#f5bfd1", "#b73f70", "#fff3f8"],
    A: ["#ffd2b6", "#d36a3d", "#fff4e8"],
    B: ["#d9cffd", "#7460c8", "#f6f2ff"],
    C: ["#cdebe2", "#438d78", "#effaf6"],
    D: ["#d8e5f4", "#557fa7", "#f2f7fc"],
    E: ["#e6d8cf", "#8f6c5a", "#faf5f1"],
  };
  const [light, dark, shine] = palettes[rank] || palettes.C;
  const centerX = x + size / 2;
  const centerY = y + size / 2;
  ctx.save();
  ctx.shadowColor = "rgba(122, 59, 85, 0.16)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  const outer = ctx.createLinearGradient(x, y, x + size, y + size);
  outer.addColorStop(0, shine);
  outer.addColorStop(0.42, light);
  outer.addColorStop(1, dark);
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.arc(centerX, centerY, size / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.64)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(centerX, centerY, size / 2 - 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
  ctx.beginPath();
  ctx.arc(x + size * 0.31, y + size * 0.26, size * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.font = "900 39px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText(rank, centerX, y + size * 0.66);
  ctx.font = "800 12px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("RANK", centerX, y + size * 0.86);
  if (rank === "S" || rank === "A") {
    ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
    ctx.font = "900 14px Yu Gothic UI, Meiryo, sans-serif";
    ctx.fillText("★", centerX, y + size * 0.26);
  }
  ctx.textAlign = "left";
  ctx.restore();
}

function drawFashionRadarChart(ctx, metrics, centerX, centerY, radius) {
  const count = metrics.length;
  const angleOffset = -Math.PI / 2;
  ctx.save();
  for (let ring = 1; ring <= 3; ring += 1) {
    ctx.beginPath();
    const ringRadius = radius * (ring / 3);
    for (let index = 0; index < count; index += 1) {
      const angle = angleOffset + (Math.PI * 2 * index) / count;
      const px = centerX + Math.cos(angle) * ringRadius;
      const py = centerY + Math.sin(angle) * ringRadius;
      if (index === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.strokeStyle = ring === 3 ? "#e4b9c8" : "#f2d7e0";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.beginPath();
  for (let index = 0; index < count; index += 1) {
    const angle = angleOffset + (Math.PI * 2 * index) / count;
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
  }
  ctx.strokeStyle = "#efd2dc";
  ctx.stroke();

  ctx.beginPath();
  metrics.forEach((metric, index) => {
    const angle = angleOffset + (Math.PI * 2 * index) / count;
    const metricRadius = radius * Math.max(0.18, Math.min(1, metric.value / 100));
    const px = centerX + Math.cos(angle) * metricRadius;
    const py = centerY + Math.sin(angle) * metricRadius;
    if (index === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fillStyle = "rgba(196, 77, 118, 0.28)";
  ctx.fill();
  ctx.strokeStyle = "#c44d76";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#6c555e";
  ctx.font = "700 12px Yu Gothic UI, Meiryo, sans-serif";
  metrics.forEach((metric, index) => {
    const angle = angleOffset + (Math.PI * 2 * index) / count;
    const labelX = centerX + Math.cos(angle) * (radius + 30);
    const labelY = centerY + Math.sin(angle) * (radius + 22);
    ctx.textAlign = labelX < centerX - 4 ? "right" : labelX > centerX + 4 ? "left" : "center";
    ctx.fillText(metric.label, labelX, labelY + 4);
  });
  ctx.textAlign = "left";
  ctx.restore();
}

function chooseHanakoTeacherComment(coordinate, force = false) {
  const variations = {
    "朝、服が決まらない": [
      "迷う日は主役を一つ。全部かわいくしようとすると、全部ぼやけるわ。",
      "鏡の前で悩みすぎ。最初に手が伸びた一着を、堂々と主役にしなさい。",
      "決まらない原因は服じゃなく欲張り。色を三つまでに絞って。",
      "朝の正解探しはおしまい。主役、引き立て役、締め色で十分よ。",
      "時間がない日は冒険しない。得意な形に、旬の小物を一つで勝てるわ。",
      "一着目で七割決めなさい。残り三割で迷うのが、おしゃれの余裕よ。",
      "トップスから迷うなら、先に靴を決めて。行き先が見えれば服も決まるわ。",
      "鏡の前で会議しすぎよ。今日いちばん着たい色を、議長にしなさい。",
      "朝の迷子は色数で救えるわ。ベース二色に、差し色は一つだけ。",
      "全部候補では何も決まらないの。まず一着、ハンガーへ戻して。",
      "予定に似合う服を選んで。気分だけで決めると、玄関でまた迷うわ。",
      "コーデは多数決じゃないの。主役が決まれば、脇役は静かについてくるわ。",
      "迷った朝ほどシルエット優先。色はあとから整えれば間に合うわ。",
      "昨日と違う必要はないの。昨日より一つ丁寧なら、それで十分よ。",
      "その三択、似た服ばかりよ。いちばん顔色がよく見える一着に決めなさい。",
      "朝から百点を狙わないで。清潔感、サイズ感、好きの三つで合格よ。",
      "着替え直すたび自信まで脱がないで。二回目で決定、それが今日のルールよ。",
    ],
    "甘すぎて幼く見えそう": [
      "甘さは一か所で十分。リボンもフリルも全部盛りでは、服に着られるわよ。",
      "かわいいを重ねすぎないで。黒か直線を一つ入れれば、大人に戻れるわ。",
      "ピンクが悪いんじゃないの。形まで甘くするから、幼く見えるのよ。",
      "フリルを選んだなら小物は静かに。全員センターではまとまらないわ。",
      "甘め服ほど姿勢と靴が大事。足もとを締めれば、ちゃんと大人よ。",
      "レースを着るなら色は落ち着かせて。甘さにも引き算は必要よ。",
      "丸い形ばかり集めないで。バッグか靴に角を一つ作りなさい。",
      "大人の甘さは面積で決まるの。かわいい柄は、小さく効かせて。",
      "パステル同士で眠らせないで。濃い色を一点、目覚ましにしなさい。",
      "リボンが主役なら髪はすっきり。かわいい同士にも席順があるわ。",
      "甘めトップスに甘めボトム、そこへ甘い靴？ デザートは一皿で十分よ。",
      "肌見せより抜け感よ。首、手首、足首のどこか一つを軽くして。",
      "かわいい服ほど素材を見て。つやを抑えると、ぐっと上品になるわ。",
      "白を足せば清楚、黒を足せば大人。迷ったら小物で温度を変えなさい。",
      "幼く見えるのは丈よりバランス。ウエスト位置を曖昧にしないで。",
      "甘さは隠さなくていいの。直線を一本添えて、堂々と着なさい。",
      "そのフリル、十分かわいいわ。アクセまで競わせる必要はないの。",
    ],
    "頑張りすぎて見えたくない": [
      "盛る場所は一つで十分。主役が二人いたら、コーデは迷子よ。",
      "気合いは見せるものじゃないの。色数を減らして、余裕を着なさい。",
      "全部新品みたいな顔をさせないで。抜け感は、いつもの一着で作るの。",
      "アクセも柄も主張中。ひとつ黙らせたら、急におしゃれになるわ。",
      "完璧より自然体。鏡を見て最初に気になる一つを、潔く外して。",
      "おしゃれです、と全身で叫ばないで。ひとつ黙ると余裕が生まれるわ。",
      "新品を並べるより、いつものデニムを一つ。抜け感は生活感から生まれるの。",
      "髪も服も小物も完璧？ なら口紅は軽く。全部満点は少し息苦しいわ。",
      "気合いは裏地に隠しなさい。表から見えるのは、さらっとした自信だけ。",
      "柄を着た日はアクセを休ませて。視線にも休憩場所が必要よ。",
      "そのコーデ、説明が多すぎるわ。テーマを一文で言えないなら一つ外して。",
      "盛ったあとに引くまでがコーデよ。最後の一手は、足し算じゃないの。",
      "きれいめに寄せすぎたら、バッグだけ日常へ戻して。急にこなれるわ。",
      "抜け感はだらしなさじゃないの。袖か襟元を少し軽くするだけでいいわ。",
      "主役服には普通の靴を。頑張りを隠せる人が、いちばん上手なの。",
      "全身に見せ場を作らないで。写真で最初に見せたい場所は一つよ。",
      "おしゃれの余裕は余白から。アクセを一個置いて出かけなさい。",
    ],
    "体型やバランスが気になる": [
      "隠すだけでは重くなるわ。縦ラインを作って、堂々とすっきり見せて。",
      "体型より重心を見て。腰の位置を少し上げれば、印象は変わるわ。",
      "ゆるい服を重ねるほど細くは見えないの。どこか一か所、形を出して。",
      "気になる場所を見張りすぎ。顔まわりを明るくして、視線を上へ。",
      "サイズを隠すより比率を整えて。上短め、下すっきりが近道よ。",
      "細く見せるより、重心を上げて。目線が変われば全身が変わるわ。",
      "長い服には小さなバッグ。面積の大きさは、小物で締めなさい。",
      "上下ゆったりは休みの日だけ。今日はどちらか一方にメリハリを。",
      "腰位置が消えると全身まで迷うわ。前だけ少し入れて、道を作って。",
      "気になる部分へ暗色を置きすぎないで。全身が重くなったら逆効果よ。",
      "首元を詰めた日は手首を見せて。抜け道が一つあれば軽くなるわ。",
      "丈が中途半端なら靴でつなげて。脚の線を途中で切らないこと。",
      "隠したい場所より、見せたい場所を決めて。視線はちゃんと誘導できるわ。",
      "ボリューム服には小さな顔まわり。髪をまとめるだけでも違うの。",
      "体型は欠点じゃないわ。服との比率が合っていないだけ、直せばいいの。",
      "ぴったりか、ゆったりか。曖昧なサイズ感がいちばん惜しいわ。",
      "縦長を作りたいなら色を分断しないで。靴まで流れをつなぎなさい。",
    ],
    "可愛いけれど予算も大事": [
      "安いから買うは卒業。三回着たいか、それだけで選びなさい。",
      "値札より出番を見て。一回しか着ない服が、いちばん高いのよ。",
      "似た服があるなら今日は見送り。かわいいと必要は、別のお話よ。",
      "予算がある日は主役へ集中。小物まで全部買う必要はないわ。",
      "セールの魔法に負けないで。定価でも欲しいか、そこで答えが出るわ。",
      "安さにときめいたのか、服にときめいたのか。そこは正直になりなさい。",
      "一着買うなら三コーデ考えて。浮かばない服は、クローゼットでも浮くわ。",
      "高見えは値段じゃなく手入れよ。毛玉のある服では、どんな新作も負けるわ。",
      "予算内でも妥協はしない。サイズが惜しい服は、結局着なくなるの。",
      "主役へお金、流行は小物。全部に頑張らなくてもおしゃれは作れるわ。",
      "送料無料に釣られて不要品を足さないで。送料より無駄遣いが高いわ。",
      "色違いは便利じゃないの。同じ役の服を増やしているだけかもしれないわ。",
      "買う理由がセールだけなら戻して。着る理由が三つあれば合格よ。",
      "手持ちの靴と合わない服は追加料金つき。そこまで計算して選びなさい。",
      "レビューの星より、自分の生活を見て。着る場面がなければ出番もないわ。",
      "かわいい予算は有限よ。似ている一着より、足りない一着へ使いなさい。",
      "プチプラほど縫い目と透け感を確認。値段ではなく、仕上がりを買うの。",
    ],
    "気温・雨・汗にも対応したい": [
      "我慢はおしゃれじゃないの。脱ぎ着できない服は、今日はお留守番よ。",
      "天気を無視した服は美しくないわ。羽織り一枚までがコーデよ。",
      "汗じみを心配して笑えないなら、その色は今日は選ばないで。",
      "雨の日に繊細すぎる靴はお休み。足もとが決まれば気分も崩れないわ。",
      "気温差には薄手を重ねて。根性で着る服なんて、おしゃれじゃないの。",
      "予報を見ずに服を決めるのは、地図なしで出かけるのと同じよ。",
      "雨の日の白い裾は勇気じゃないわ。汚れを気にしない丈を選んで。",
      "冷房までが夏コーデよ。薄い羽織りをバッグへ入れて完成。",
      "汗ばむ日は肌離れする素材へ。見た目より、機嫌よく過ごせる服を。",
      "風の強い日に揺れる裾ばかり選ばないで。かわいさにも安全確認が必要よ。",
      "気温差が大きい日は首元で調整。脱げない厚着は後悔するわ。",
      "雨の日は素材が主役。ぬれて困る服を選んだ時点で負けなの。",
      "暑い日に裏地まで重ねないで。透け対策と通気性、両方見なさい。",
      "天気に勝とうとしないの。味方につけたコーデが、最後まできれいよ。",
      "歩く日は靴から決めて。痛い足では、どんな服も素敵に見えないわ。",
      "梅雨の広がる髪まで考えて。襟元をすっきりさせれば慌てないわ。",
      "寒暖差の日は色より層。薄く重ねて、一枚ずつ調整しなさい。",
    ],
    "いつも同じコーデになる": [
      "全部変えなくていいの。小物を一つ替えるだけで、昨日とは別人よ。",
      "同じ服でも配色は変えられるわ。いつもの黒を、今日は淡色にして。",
      "マンネリの犯人は服じゃなく組み合わせ。上下を一度、別居させなさい。",
      "新しい服を買う前に靴を替えて。印象の半分は足もとが決めるわ。",
      "定番は悪くないの。襟元、袖、バッグのどれか一つだけ遊んで。",
      "同じ服でも前だけイン、袖をまくる。それだけで別の顔になるわ。",
      "マンネリなら反対色を足して。新しい服より、新しい配色よ。",
      "いつものトップスをスカートへ。相手を替えれば、服はまた働くわ。",
      "黒バッグ一択を休んで。小物の色を替えるだけで季節が動くわ。",
      "定番コーデに柄を一滴。全身変えるから失敗するのよ。",
      "毎回同じは似合っている証拠。でも丈感まで同じでは、少し退屈ね。",
      "服を買う前に着方を変えて。ボタン、袖、裾にはまだ伸びしろがあるわ。",
      "鏡だけでなく写真で見て。同じに見える原因が、案外すぐ分かるわ。",
      "アクセを替えずにマンネリと言わないで。小さな変化を侮らないこと。",
      "いつもの二色へ白を少し。抜けができれば、見慣れた服も新鮮よ。",
      "上下を固定ペアにしないで。クローゼット内の交友関係を広げなさい。",
      "同じ服こそ髪型を替えて。顔まわりが変わると印象は大きく動くわ。",
    ],
    "自信を持って出かけたい": [
      "似合うかより姿勢よ。色を三つに絞ったら、胸を張って出かけなさい。",
      "自信は服から借りていいの。いちばん好きな一着を主役にして。",
      "周りの正解より、自分が鏡で笑えるか。それが今日の合格よ。",
      "不安な日は冒険より得意を選んで。似合う形は、ちゃんと味方になるわ。",
      "服は決まってる。あとは下を向かないこと、それだけよ。",
      "似合う一着はもう選べてる。鏡へ減点を探しに戻らなくていいわ。",
      "人の視線より、自分の機嫌よ。背筋を伸ばせば今日の服は完成。",
      "不安なら好きな色を顔の近くへ。表情までちゃんと明るくなるわ。",
      "自信のない日は着慣れた形へ。新しさより安心感が味方になるの。",
      "隠れる服より、きれいに立てる服を。姿勢まで含めてコーデよ。",
      "誰かの似合うを借りなくていいの。あなたの好きが、今日の正解よ。",
      "最後に必要なのはアクセじゃないわ。鏡へ向かって一度笑いなさい。",
      "少し派手かも、くらいでちょうどいい。堂々と着れば似合って見えるわ。",
      "服に遠慮しないで。あなたが着るから、その一着が完成するの。",
      "欠点探しはここまで。今日いちばん素敵なところを一つ見つけて出発よ。",
      "安心できる靴を履きなさい。足取りが軽ければ、表情まで変わるわ。",
      "迷いは玄関へ置いていって。今日のあなたには、その服で十分よ。",
    ],
  };
  const options = variations[coordinate.concern] || [
    "かわいいは足し算じゃないの。主役を一つ決めて、あとは潔く引きなさい。",
    "おしゃれは全部を語らないの。見せ場を一つ決めて、余白を残して。",
    "迷ったら色を減らして。まとまりのない豪華さより、潔い普通が勝つわ。",
    "鏡で最初に目に入る場所が主役。ほかは競わせず、きれいに支えて。",
    "色、形、素材を全部盛らないで。見せ場は一つあるから効くのよ。",
    "かわいいだけで終わらせないで。今日の予定に似合ってこそ完成よ。",
    "小物は穴埋めではないの。コーデの最後に、意思を一つ足しなさい。",
    "違和感をアクセで隠さないで。まず丈と重心を整えるのが先よ。",
    "似合う服より、きれいに着られる服。姿勢まで味方になる一着を選んで。",
    "高見えの近道は色数とサイズ感。値段の話は、そのあとよ。",
    "写真で強い服と、毎日着たい服は別。今日は目的から選びなさい。",
    "主役を褒めたいなら、脇役は静かに。全員に台詞はいらないわ。",
    "迷ったときは足もとを見て。コーデの性格は、靴が決めているわ。",
    "その服の長所を一つ言える？ 言えたなら、そこを隠さず見せなさい。",
    "おしゃれは我慢大会じゃないの。笑顔で過ごせることまでが完成よ。",
  ];
  if (!force && currentHanakoComment && currentHanakoCommentConcern === coordinate.concern) return currentHanakoComment;
  const mainCategory = coordinate.mainProduct?.category || coordinate.products?.[0]?.category || "";
  const score = buildCoordinateFashionScore(coordinate);
  const categoryOptions = {
    トップス: [
      "顔まわりが主役の日は、下半身を静かに。目線が上がれば勝ちよ。",
      "トップスを褒められたいなら、ボトムは支え役。張り合わないで。",
      "袖と襟に見せ場があるなら、アクセは小さく。欲張ると印象が散るわ。",
    ],
    ワンピース: [
      "ワンピが主役の日は、小物で説明しすぎない。余裕まで着こなしよ。",
      "一枚で決まる服ほど、靴とバッグで品を決めなさい。",
      "ワンピは楽だけど油断は禁物。丈と足もとで大人度が決まるわ。",
    ],
    スカート: [
      "揺れるスカートには、上半身をすっきり。甘さに軸を作りなさい。",
      "スカートの可愛さを守るなら、靴で少しだけ現実に戻して。",
      "ふわっと見せたい日は、色を増やさない。軽さは整理から生まれるわ。",
    ],
    パンツ: [
      "パンツで締めた日は、顔まわりに可愛げを一滴。強すぎず整うわ。",
      "直線があると甘さは大人になるの。パンツを味方にしなさい。",
      "動きやすいだけで終わらせないで。小物でちゃんときれいめに戻すのよ。",
    ],
    バッグ: [
      "バッグは脇役じゃないわ。色をつなぐ司会者として働かせなさい。",
      "小さめバッグの日は、服の面積を整えて。全身が軽く見えるわ。",
      "バッグで締めるなら、ほかの小物は静かに。仕上げ役は一人で十分よ。",
    ],
    シューズ: [
      "足もとは最後じゃないの。靴が決まると、コーデの性格まで決まるわ。",
      "歩ける可愛さを選びなさい。痛い靴では表情まで曇るのよ。",
      "靴の色を拾えば全身がつながる。足もとだけ浮かせないで。",
    ],
    アクセサリー: [
      "光らせる場所は一つ。小さなきらめきほど、品よく効くわ。",
      "アクセは飾りじゃなく視線誘導。顔まわりへそっと仕事をさせて。",
      "主役服が強い日は、アクセは囁くくらいでちょうどいいわ。",
    ],
  };
  const rankOptions = {
    S: ["これは主役がはっきりしてる。あとは堂々と歩けば完成よ。", "盛っているのに散らかっていないわ。今日は写真を残しなさい。", "完成度は高いわ。小物を増やすより、この余白を守りなさい。", "今日は勝ち筋が見えてる。最後に姿勢だけ整えたら十分よ。", "主役と脇役の距離感がいいわ。欲張らない可愛さ、合格です。"],
    A: ["かなり整ってるわ。最後は靴かバッグの色を一つ拾えばもっと強い。", "ちゃんと可愛い。あと一つ引けば、大人の余裕まで出るわ。", "方向性はきれい。仕上げは髪か小物を軽くして、抜けを作って。", "ほぼ完成よ。差し色を足すより、素材感をそろえるほうが上品。", "あと少しで主役級。見せたい場所を一つだけ強めなさい。"],
    B: ["方向性はいいわ。主役をもう一段だけ目立たせると化けるわよ。", "まとまりは合格。次は素材感をそろえて高見えを狙いなさい。", "可愛い種はそろってる。重心か配色を一つ整えれば伸びるわ。", "今のままでも使えるけど、写真映えは小物の色で変わるわよ。", "惜しくない、育つコーデよ。主役の見せ方だけもう一歩。"],
    C: ["悪くないけど、見せ場が少し多いわ。一つだけ主役に戻して。", "惜しいわ。色か形、どちらか一つを減らすと急に整うの。", "かわいい方向には来てる。問題は説明の多さ、少し黙らせて。", "あと一歩ね。顔まわりか足もと、どちらかに視線を集めて。", "迷いが服に出てるわ。まず今日の目的を一つに絞りなさい。"],
    D: ["今日は足し算しすぎ。まず色を減らして、コーデを落ち着かせなさい。", "全部を頑張らないで。主役以外を普通に戻す勇気よ。", "可愛い要素が渋滞中。ひとつ降ろせば、ちゃんと進み出すわ。", "惜しい以前に方向整理ね。甘さ、きれいめ、楽さの優先順位を決めて。", "見せ場が多くて疲れて見えるわ。まず小物を一つ休ませて。"],
    E: ["組み直しましょう。主役、支え役、締め色を一つずつ決めるの。", "可愛い素材はあるわ。並べ方を変えれば、ちゃんと光るのよ。", "今日は一度リセット。好きな服を一つ残して、そこから始めましょう。", "服同士がまだ自己紹介中ね。役割を決めれば仲よくなるわ。", "焦らないで。主役を決めるだけで、半分はもう整うの。"],
  };
  const sceneOptions = {
    "大学・通学": [
      "通学日は盛りすぎより動きやすさ。可愛いは歩けてこそ残るのよ。",
      "キャンパスで浮かない可愛さ、大事よ。主役は一つ、荷物は軽くね。",
      "授業の日は座った時の丈も見て。立ち姿だけで決めるのは早いわ。",
    ],
    "友達とカフェ": [
      "カフェの日は上半身勝負よ。座っても可愛い顔まわりを作りなさい。",
      "写真に残る日は色数を減らして。背景まで味方にできるわ。",
      "友達と会う日は頑張りすぎない可愛さ。話しかけやすさも服の魅力よ。",
    ],
    "デート": [
      "デートの日は近くで見える素材感まで大事。つやと清潔感を味方にして。",
      "甘さは少し残していいの。足もとだけ大人にすれば、ちゃんと品が出るわ。",
      "相手ウケより自分の機嫌よ。笑って歩ける靴まで含めて正解。",
    ],
    "通勤": [
      "通勤はきちんと感だけじゃ足りないわ。どこか一つ、やわらかさを残して。",
      "オフィスの日は線を整えて。バッグと靴が静かなら服が上品に見えるわ。",
      "仕事服こそ顔色が大事。朝の鏡で沈む色は、今日は休ませて。",
    ],
    "旅行": [
      "旅行は写真映えと歩きやすさの両立よ。片方だけでは一日もたないわ。",
      "旅先では風と階段まで計算して。可愛い服にも現実感が必要よ。",
      "移動の日は軽さが正義。バッグと靴で疲れない可愛さを作りなさい。",
    ],
  };
  const locationOptions = coordinate.location === "overseas"
    ? [
      `${coordinate.city || "旅先"}なら、背景に負けない抜け感が必要よ。色数を絞って正解。`,
      `${coordinate.city || "海外の街"}の空気を借りるなら、服は語りすぎないほうが映えるわ。`,
      `旅先背景は強い味方。でも服まで騒ぐと負けるの。主役の輪郭を残して。`,
      `海外の街では足もとが写るわ。靴まで気を抜かない人が最後に勝つのよ。`,
      `${coordinate.city || "街角"}気分なら、小物は控えめに。背景と服を競わせないで。`,
    ]
    : coordinate.location === "my-room"
      ? [
        "部屋撮りは清潔感が命よ。服の色と背景のごちゃつきを戦わせないで。",
        "自分の部屋なら素材感がよく見えるわ。しわと透け感は先に整えて。",
        "室内の可愛さは光で決まるの。暗い小物より、顔まわりを明るくして。",
      ]
      : [
        "屋外では風までコーデの一部よ。揺れる服は、足もとで締めなさい。",
        "外で映える服は輪郭が大事。背景に溶けすぎない色を一つ残して。",
        "街歩きの日は遠目でのバランス。近くの可愛さだけで決めないで。",
      ];
  const weakestMetric = [...score.metrics].sort((a, b) => a.value - b.value)[0];
  const strongestMetric = [...score.metrics].sort((a, b) => b.value - a.value)[0];
  const metricOptions = {
    完成度: [
      "完成度を上げるなら役割分担よ。主役、支え役、締め役を曖昧にしないで。",
      "惜しいのは服じゃなく配置。視線の流れを一つ作れば整うわ。",
      "全体をまとめたい日は、最後の小物を足す前に一度引いて見なさい。",
    ],
    配色: [
      "配色が迷ったら三色まで。可愛い色も、集まりすぎると声が大きいの。",
      "色の勝負は量じゃないわ。主役色を一つ決めて、あとは支えに回して。",
      "淡色の日ほど締め色を忘れないで。ふんわりだけでは輪郭が消えるわ。",
    ],
    シーン: [
      "シーンに合う服は強いわ。可愛いだけでなく、その場で浮かないこと。",
      "予定に合っていない服は、どんなに可愛くても少し不安に見えるの。",
      "今日の場所を先に決めて。服はその景色に連れていくものよ。",
    ],
    解決力: [
      "悩みを隠すだけでは弱いわ。視線を上手に動かして、長所を見せて。",
      "かいけつ力を出すなら、気になる場所より見せたい場所を決めなさい。",
      "服で悩みを黙らせるのではなく、得意な部分をしゃべらせるのよ。",
    ],
    映え感: [
      "映えは派手さじゃないわ。写真で最初に見える形を整えなさい。",
      "写真映えを狙うなら、余白と輪郭。盛るより、見え方を決めるの。",
      "背景に勝つ必要はないの。服がきれいに見える距離感を作りなさい。",
    ],
  };
  const itemCountOptions = coordinate.products.length >= 5
    ? [
      "点数はそろってるけど品数が多いわ。見せ場を一つ休ませるともっと上品。",
      "商品が多い日は色を減らして。数の多さを整理できる人が上手なの。",
    ]
    : coordinate.products.length <= 2
      ? [
        "少ない点数で勝つなら、形の強さが必要よ。主役の輪郭を信じなさい。",
        "アイテム数が少ない日は素材感で勝負。小物を足すより質感を見て。",
      ]
      : [
        "点数のバランスはいいわ。あとは主役をどこに置くかだけ。",
        "三、四点で整える日は役割が命。全員に主役をさせないで。",
      ];
  const dynamicOptions = [
    ...(categoryOptions[mainCategory] || []),
    ...(rankOptions[score.rank] || []),
    ...(sceneOptions[coordinate.occasion] || []),
    ...locationOptions,
    ...(metricOptions[weakestMetric?.label] || []),
    ...itemCountOptions,
    `${score.rank}ランクなら、見せ場は十分。あとは${weakestMetric?.label || "バランス"}を少し整えて。`,
    `${strongestMetric?.label || "主役"}はいい線よ。弱いところを隠すより、そこをもっと活かしなさい。`,
    `今日の課題は${weakestMetric?.label || "まとまり"}ね。ここを整えるだけで、写真の印象が変わるわ。`,
    `可愛さパワー${score.power}点。今日は主役を信じて、余計な説明を減らしなさい。`,
  ];
  options.push(...dynamicOptions);
  const uniqueOptions = [...new Set(options)];
  const candidates = uniqueOptions.filter((comment) => !recentHanakoComments.includes(comment));
  const pool = candidates.length ? candidates : uniqueOptions;
  currentHanakoComment = pool[Math.floor(Math.random() * pool.length)] || uniqueOptions[0];
  recentHanakoComments = [currentHanakoComment, ...recentHanakoComments].slice(0, 24);
  currentHanakoCommentConcern = coordinate.concern;
  return currentHanakoComment;
}

function drawTeacherHandwrittenPoint(ctx, product, index, x, y, coordinate, compact = false) {
  const label = teacherPointLabel(product, coordinate);
  const textX = x + (compact ? 150 : 188);
  const textY = y + (compact ? 142 : 164);
  ctx.save();
  ctx.strokeStyle = index === 0 ? "#b83f6b" : "#d786a3";
  ctx.fillStyle = index === 0 ? "#a43d64" : "#b65d7d";
  ctx.lineWidth = 2.2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(textX, textY + 7);
  ctx.quadraticCurveTo(textX + 85, textY + 14, textX + 190, textY + 5);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(textX - 8, textY - 4);
  ctx.quadraticCurveTo(textX - 28, textY - 16, x + (compact ? 122 : 154), y + (compact ? 118 : 145));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + (compact ? 122 : 154), y + (compact ? 118 : 145));
  ctx.lineTo(x + (compact ? 131 : 163), y + (compact ? 114 : 141));
  ctx.lineTo(x + (compact ? 128 : 160), y + (compact ? 124 : 151));
  ctx.fill();
  ctx.font = "700 18px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText(`${index === 0 ? "主役♡" : "POINT"} ${label}`, textX, textY);
  ctx.restore();
}

function teacherPointLabel(product, coordinate) {
  return getCoordinateHandwrittenPoint(product, coordinate)?.copy || product.category || "";
}

async function drawProductCard(ctx, product, x, y, compact = false) {
  const cardHeight = compact ? 170 : 240;
  const imageSize = compact ? 120 : 150;
  const imageOffset = compact ? 14 : 18;
  const textX = x + (compact ? 150 : 188);
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, x, y, 440, cardHeight, 18);
  ctx.fill();
  ctx.strokeStyle = "#eadde1";
  ctx.stroke();
  await hydrateCoordinateProductImage(product);
  if (product.image) {
    const image = await loadCoordinateProductImage(product.image);
    if (image) drawCoverImage(ctx, image, x + imageOffset, y + imageOffset, imageSize, imageSize, 12);
    else drawProductImagePlaceholder(ctx, product.category, x + imageOffset, y + imageOffset, imageSize, imageSize);
  } else {
    drawProductImagePlaceholder(ctx, product.category, x + imageOffset, y + imageOffset, imageSize, imageSize);
  }
  ctx.fillStyle = "#2f292c";
  ctx.font = `${compact ? "700 22px" : "700 25px"} Yu Gothic UI, Meiryo, sans-serif`;
  wrapCanvasText(ctx, product.name, textX, y + (compact ? 36 : 45), compact ? 260 : 220, compact ? 27 : 32, 2);
  ctx.fillStyle = "#a43d64";
  ctx.font = `${compact ? "700 18px" : "700 21px"} Yu Gothic UI, Meiryo, sans-serif`;
  ctx.fillText(product.price || product.category, textX, y + (compact ? 105 : 130));
  if (!compact) {
    ctx.fillStyle = "#796e73";
    ctx.font = "20px Yu Gothic UI, Meiryo, sans-serif";
    wrapCanvasText(ctx, product.hook || createCoordinateHook(product), x + 18, y + 196, 390, 28, 1);
  }
}

async function hydrateCoordinateProductImage(product) {
  if (product.image || !product.url || !cloudSync.configured || !cloudSync.signedIn) return;
  if (!coordinateProductHydration.has(product.id)) {
    coordinateProductHydration.set(product.id, fetchRakutenProduct(product.url)
      .then((result) => {
        if (!result.image) return;
        product.image = result.image;
        saveState();
        renderProducts();
      })
      .catch(() => null)
      .finally(() => coordinateProductHydration.delete(product.id)));
  }
  await coordinateProductHydration.get(product.id);
}

function drawProductImagePlaceholder(ctx, category, x, y, width, height) {
  ctx.save();
  ctx.fillStyle = "#fff0f4";
  roundRect(ctx, x, y, width, height, 12);
  ctx.fill();
  ctx.strokeStyle = "#d889a5";
  ctx.lineWidth = 4;
  if (category === "バッグ") {
    roundRect(ctx, x + 35, y + 58, 80, 58, 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 75, y + 60, 24, Math.PI, 0);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(x + 46, y + 52);
    ctx.lineTo(x + 75, y + 34);
    ctx.lineTo(x + 104, y + 52);
    ctx.lineTo(x + 118, y + 105);
    ctx.lineTo(x + 32, y + 105);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.fillStyle = "#a43d64";
  ctx.font = "700 16px Yu Gothic UI, Meiryo, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("画像未登録", x + width / 2, y + height - 14);
  ctx.restore();
}

async function loadCoordinateProductImage(src) {
  if (!src) return null;
  if (coordinateImageCache.has(src)) return coordinateImageCache.get(src);
  if (coordinateImageRetryAt.get(src) > Date.now()) return null;
  if (coordinateImageRequests.has(src)) return coordinateImageRequests.get(src);
  const task = readCoordinateProductImage(src).finally(() => coordinateImageRequests.delete(src));
  coordinateImageRequests.set(src, task);
  return task;
}

async function readCoordinateProductImage(src) {
  let image = await loadImage(src).catch(() => null);
  if (!image && cloudSync.configured && cloudSync.signedIn && /^https?:\/\//i.test(src)) {
    try {
      const dataUrl = await fetchRakutenImageDataUrl(src);
      image = await loadImage(dataUrl);
    } catch {
      image = null;
    }
  }
  if (image) {
    coordinateImageCache.set(src, image);
    coordinateImageRetryAt.delete(src);
  } else if (cloudSync.signedIn && /^https?:\/\//i.test(src)) {
    coordinateImageRetryAt.set(src, Date.now() + 60000);
  }
  return image;
}

async function fetchRakutenImageDataUrl(imageUrl) {
  const token = await cloudSync.getAccessToken();
  const response = await fetch(`${cloudSync.url}/functions/v1/rakuten-product-import`, {
    method: "POST",
    headers: {
      apikey: cloudSync.key,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ imageUrl }),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || "商品画像を読み込めませんでした");
  }
  return blobToDataUrl(await response.blob());
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(String(reader.result || "")));
    reader.addEventListener("error", reject);
    reader.readAsDataURL(blob);
  });
}

async function generateGeminiPrompt() {
  try {
    await ensureSelectedCoordinatePhotoUrl();
  } catch (error) {
    return showToast(error.message || "自分の写真URLを準備できませんでした");
  }
  const coordinate = getSelectedCoordinate();
  const originalProductPhotoMode = coordinate.imagePattern === "オリジナル商品写真で投稿";
  if (!coordinate.personPhotoUrl && !originalProductPhotoMode) return showToast("先に保存した自分の全身写真を選んでください");
  if (!coordinate.products.length) return showToast("コーデに使う商品を選んでください");
  if (!document.querySelector("#coordMainProduct")?.value) return showToast("必ず画像に使う主役商品を選んでください");
  const coordinateText = coordinateOutput.value.trim() || buildCoordinateText(coordinate);
  coordinateOutput.value = coordinateText;
  ensureCoordinateHandwrittenPoints(coordinate);
  await drawCoordinateBoard(coordinate, coordinateText);
  setCoordinatePrompts(coordinate);
  document.querySelector("#coordStatus").textContent = "画像ボード・プロンプト準備済み";
  showToast("参照画像ボード1枚を使うプロンプトを作りました");
}

function buildOutfitImagePrompt(coordinate) {
  const mainProduct = coordinate.mainProduct || coordinate.products[0];
  const stylingPlan = buildCoordinateAnalysis(coordinate);
  const brand = getCoordinateBrand(mainProduct);
  const originalProductPhotoMode = coordinate.imagePattern === "オリジナル商品写真で投稿";
  const coordinateLocationInstruction = buildCoordinateLocationInstruction(coordinate, originalProductPhotoMode);
  const coordinateLocationStampInstruction = buildCoordinateLocationStampInstruction(coordinate, originalProductPhotoMode);
  const coordinateSignatureLogoInstruction = buildCoordinateSignatureLogoInstruction();
  const brandAdVisualInstruction = buildCoordinateBrandAdVisualInstruction(coordinate, originalProductPhotoMode);
  const maskLockInstruction = originalProductPhotoMode
    ? ""
    : `【最優先・マスク固定モード】
・参照画像ボードのPERSON欄がマスク着用なら、完成画像でも同じマスクを必ず着けたままにしてください
・服、髪型、ポーズを編集する前に、マスクを本人の顔の一部として固定してください
・マスクの色、形、大きさ、柄、ひも、顔を覆う範囲を変えないでください
・マスクを外す、薄くする、透明にする、別のマスクへ替える、口や鼻を描き足すことは禁止です
・マスクが残っていない画像は条件違反です。出力せず、同じマスクを復元してから完成させてください`;
  const qualityLockInstruction = `【出力フォーマットと品質の固定条件】
・完成画像は必ず縦3:4の1枚。1536×2048px相当以上の高解像度で出力する
・低解像度、ぼやけ、強い圧縮、ざらつき、白飛び、過度な美肌加工を避ける
・人物、主役商品、先生アイコン、吹き出し、手書きポイントの輪郭を鮮明にする
・商品は色、形、丈、柄、素材感を参照画像へ忠実に合わせ、別商品へ変えない
・指、手足、顔、服の重なり、バッグの持ち手、靴の左右を自然にする
・外周に白い額縁、白フチ、白い余白帯を作らない。写真とデザインは画面端まで自然に広げる
・ただし統一感のため、写真の最外周に薄ピンクの上品なラインフレームを必ず入れる。余白を作る額縁ではなく、画像の上に重なる繊細な縁取りにする
・薄ピンクのラインは2〜3px相当の主線＋内側に1px相当のごく淡い補助線で、前より少しだけ視認できるようにする。低彩度で上品にし、人物や文字より目立たせない。白枠、太枠、強いピンク、派手な角装飾は禁止
・文字、顔、商品は端で切らないが、そのために無地の白背景や白い安全余白を足さない
・画像内の文字を薄くしない。見出し、本文、吹き出し、手書きポイントは濃く、十分なコントラストで読みやすくする
・「STYLE EDIT」という文字は、見出し、ラベル、装飾、透かしのどこにも入れない
・特に最下部の文字は画像下端から8%以上離し、最後の句読点と閉じかぎ括弧まで完全に見せる
・主役コーデ約70%、解説要素約20%、呼吸できる余白約10%の情報量を保つ
・かわいさ、読みやすさ、商品確認のしやすさを同時に満たす、商用ファッション誌レベルへ仕上げる
・条件を満たさない途中案や低品質案は出力せず、完成画像だけを返す`;
  const items = coordinate.products.map((product) => `・${product.category}: ${product.name}
  ブランド: ${getCoordinateBrand(product) || "商品ページで確認"}
  推しポイント: ${product.hook || createCoordinateHook(product)}
  価格メモ: ${product.price || "未設定"}
  商品画像URL: ${product.image || "なし"}
  商品ページURL: ${product.url || "なし"}`).join("\n");
  const selectedProductManifest = coordinate.products.map((product, index) => `${index + 1}. ${product.category}「${product.name}」`).join("\n");
  const imageCopy = buildCoordinateImageCopy(coordinate);
  const fixedImageHeadline = imageCopy[0];
  const productPointNotes = buildHandwrittenProductPoints(coordinate);
  const imagePatternInstruction = getCoordinateImagePatternInstruction(coordinate.imagePattern, coordinate);
  const hanakoTeacher = coordinate.hanakoTeacher || currentHanakoTeacher;
  const hanakoTeacherReference = resolvePublicTeacherReference(hanakoTeacher);
  const hanakoTeacherComment = coordinate.hanakoComment || chooseHanakoTeacherComment(coordinate);
  const fashionScore = buildCoordinateFashionScore(coordinate);
  const fashionScoreInstruction = buildCoordinateFashionScorePrompt(fashionScore);
  const styleKit = buildCoordinateStyleKit(coordinate, stylingPlan);
  const styleKitInstruction = buildCoordinateStyleKitPrompt(styleKit);
  const moodSceneGuide = buildCoordinateMoodSceneGuide(coordinate);
  const attachmentInstruction = originalProductPhotoMode
    ? `【添付画像の役割・最優先】
・添付された参照画像ボードに写る商品だけを使う
・商品画像URLはアクセスしない。添付画像を基準に作る
・添付画像にない商品や人物を、似た画像や想像で補わない`
    : `【添付画像の役割・最優先】
・添付は「コーデ参照画像ボード」1枚だけ。PERSON欄は本人、PRODUCT欄は選択商品、TEACHER欄はハナコ先生の基準画像、SIGNATURE LOGO欄は左上へ入れる署名ロゴ、LOCATION欄は右下へ入れる場所表記、3 COLOR PALETTE欄は3色パレット、SOLUTION BADGE欄はほとんど透明な手書きお悩み解決メモ、STYLE RECIPE欄はほとんど透明な手書き配合メモ
・本人の顔、髪、体型、マスクはPERSON欄を最優先する
・服と小物は各PRODUCT欄、先生アイコンはTEACHER欄を最優先する
・SIGNATURE LOGO欄のロゴは、透明背景の小さな署名素材として左上へ控えめに入れる
・LOCATION欄の表記は、完成画像の右下へ小さく上品に入れる
・3 COLOR PALETTE欄、SOLUTION BADGE欄、STYLE RECIPE欄は、完成画像の余白へ小さく上品に入れる。特にSOLUTION BADGEとSTYLE RECIPEは枠の中をほとんど透明にし、写真になじむ手書きメモとして控えめに配置する
・画像内の吹き出し文、手書きポイント、見出し、配置も同じ参照ボードから読み取る
・商品画像URLと先生画像URLにはアクセスしない。URLより添付した参照画像を必ず優先する
・参照画像ボードが届いていない場合は画像を生成せず、「参照画像を1枚添付してください」とだけ返す`;
  const hanakoTeacherInstruction = isHanakoTeacherPattern(coordinate.imagePattern)
    ? `【ハナコ先生の吹き出し解説・必須】
・添付した画像ボードに写っている「${hanakoTeacher.name}」を、完成画像へ小さな先生役として登場させる
・先生画像URLは補助参照: ${hanakoTeacherReference.url}
・ハナコ先生はコーデを着る本人とは別の、丸いアイコン風の解説キャラクター。人物を2人並べた写真にはしない
・アイコンの顔、髪型、髪色、服、目の色を参照画像から変えず、描き直して別人にしない
・完成コーデを画面の約68%で大きく見せ、ハナコ先生は左下の安全な余白へ約28〜30%の大きさで、顔と表情がはっきり分かるよう配置する
・ハナコ先生を右端へ置かない。以前の左側レイアウトと同じく、左端から約6〜8%の安全余白を残し、頭、髪、リボン、丸いアイコンの輪郭を一切切らない
・ハナコ先生と吹き出しは画像左下で縦並びにし、吹き出しを先生の真上へ、先生をその下へ配置する。横並びや左右配置にしない
・吹き出しのしっぽは下向きにしてハナコ先生へつなげ、先生の顔やリボンへ本文を重ねない
・ハナコ先生からコーデへ向かう、白地にくすみピンク線の吹き出しを1個だけ付ける
・画像内で吹き出しとして描いてよいのは、このハナコ先生用の1個だけ。先生の近く、アイコンの上、商品ポイント、背景へ小さな追加吹き出しを作らない
・吹き出しは服へ重ねず、先生がやさしく授業しているような読み順にする
・吹き出しとは別に、選択した商品の正しい実物だけへ手書き風の矢印、丸囲み、下線、短いメモを入れる
・手書きポイントは商品ごとに具体的にし、同じ文を繰り返さない。服の色、形、重心、着回し、小物の役割を解説する
・先生の吹き出しは短い辛口総評、手書きポイントは各商品の解説として役割を分ける
・手書き文字は、くすみピンクとこげ茶の細いペンで丁寧に書いたファッションノート風にする
・吹き出しの見出しは必ず「ハナコ先生の今日のひとこと」。アイコンの種類名や「ラベンダーの」は見出しへ入れない
・吹き出し本文はこの1文だけ: 「${hanakoTeacherComment}」
・吹き出し内へ上記の見出しと本文以外を書かない。愛称、肩書き、掛け声、造語、擬音、補足、飾り文字を勝手に追加しない
・「なるんバー」のように意味を説明できない語、日本語として成立しない語、入力にない語を生成しない
・吹き出し全体を画像の左右端から8%以上、下端から8%以上離した安全域に置く。画像の最下端へ接触させない
・吹き出しの内側余白は少なめでよい。左右と上下に最低限の余白を残し、空白だらけの大きなカードにしない
・本文は1行16〜22文字を目安に自然な位置で改行し、最大3行まで使ってよい
・見出しは少し小さめ、本文は見出しより太く濃くして、スマホでも読みやすい文字サイズにする
・見出し、本文、句読点、閉じかぎ括弧をすべて吹き出しの内側へ収め、文字の周囲に必要十分な内側余白を残す
・本文を省略、要約、途中切れ、三点リーダー化しない。入りきらない場合は、吹き出しを上へ移動または縦に広げ、それでも必要なら全文が読める範囲で文字を小さくする
・文字を服、先生アイコン、画像の外へはみ出させない。文章の最後の1文字まで見えることを生成前に確認する
・画像ボードの先生アイコンと上記のひとことをセットで完成画像へ必ず反映する`
    : "";
  const sourceInstruction = originalProductPhotoMode
    ? `画像を生成してください。これは商品写真のレイアウト編集依頼です。文章だけで回答せず、添付した参照画像ボード1枚を使って、新しい完成画像を1枚作ってください。

添付画像にない商品や人物を新しく描かないでください。商品の色、形、柄、素材、ロゴを変えず、添付画像への正確さを最優先してください。`
    : `画像を生成してください。これは画像生成・写真編集の依頼です。文章だけで回答せず、添付した参照画像ボード1枚を使って、新しい完成画像を1枚生成してください。

参照画像ボードのPERSON欄は私本人の写真で、画像生成に使う権利があります。楽天ROOMのコーディネートへ投稿するための、究極におしゃれでかわいい「着用イメージ画像」に編集してください。`;
  const personInstruction = originalProductPhotoMode
    ? `【人物について】
・このパターンでは人物や着用モデルを生成しない
・本人写真の髪型設定は使わず、参照画像ボードのPRODUCT欄にある商品だけでコーデの組み合わせを見せる`
    : `【女の子】
・参照画像ボードのPERSON欄と同じ女の子だと分かるよう、顔、髪型、髪色、体型、肌の雰囲気を一貫させる
・別人にしない。年齢を変えない。顔を大きく加工しない
・この依頼では女の子はマスク着用が必須。元写真と同じマスクを必ず着けたままにする
・マスクの色、形、大きさ、柄、ひもの位置、顔を覆う範囲を元写真から変えない
・マスクを外す、別のマスクへ交換する、透明にする、口や鼻を見せる加工をしない
・元写真でマスクを着けていない場合は、新しくマスクを追加しない
・ポーズは元写真を生かしつつ、手元や足元を自然でかわいくアレンジする
・選んだポーズは「${coordinate.pose}」。本人らしさとマスクを保ちながら、このポーズの雰囲気へ自然に寄せる
・スパイダーマン風、ヒーロー風のポーズを選んだ場合も、ファッション広告として上品に抑える。極端なジャンプ、壁に張り付く動き、指が増える手の形、商品が隠れる激しいアクションは禁止
・片手を前に出す場合は、手を大きくしすぎず自然な遠近感にする。顔、マスク、服の形、バッグ、靴が見える全身バランスを保つ
・指、手足、顔、服の重なりを不自然にしない
・過度な露出や不自然な体型変更はしない`;
  const hairInstruction = originalProductPhotoMode
    ? "この商品写真パターンでは髪型の指定は使わない。人物を追加しない。"
    : `${coordinate.hairStyle}
・顔、髪色、本人らしい雰囲気は変えず、髪型だけを自然にこの指定へ合わせる
・「元写真の髪型を保つ」の場合は、長さ、前髪、分け目、髪の流れを変えない
・髪が服や顔へ不自然に重ならないようにする`;
  const layoutInstruction = originalProductPhotoMode
    ? `・元の商品写真が3:4でない場合は、商品を切らずに背景と余白を自然に広げる
・添付した画像ボードの商品が主役。各商品の色、形、柄が分かる構図にする`
    : `・元写真が3:4でない場合は、人物を切らずに背景と余白を自然に広げる
・女の子とコーデが主役。全身が見え、服の形と組み合わせが伝わる構図`;
  const consistencyInstruction = originalProductPhotoMode
    ? "・完成画像は縦3:4の1枚にまとめ、同じ実物商品写真を描き直さず一貫して使う"
    : "・完成画像は縦3:4の1枚にまとめ、同じ女の子、同じ髪型、同じコーデを一貫させる";
  const brandCoordinationInstruction = originalProductPhotoMode
    ? `・主役商品は、添付した画像ボードにある商品写真を基準に使う
・下の「使用許可された商品一覧」にある商品だけを使う
・同じブランドでも、画像ボードと一覧にない商品は画像へ追加しない
・商品の色、形、柄、ロゴを変えず、違う商品や人物を生成しない`
    : `・下の「使用許可された商品一覧」にある選択商品だけでコーデを作る
・主役商品を別の商品へ置き換えず、選択したほかの商品も省略せず、すべて1点ずつ完成コーデへ反映する
・同じブランドでも、一覧にない商品、似た商品、色違い、形違い、AIが考えた代用品を絶対に足さない
・選択商品を別カテゴリへ変えない。トップスをワンピースへ、スカートをパンツへ、バッグを別形状へ変えない
・実在しない商品名、ロゴ、柄、装飾を作らない。商品画像で確認できない細部は足さず、見えない側へ自然に逃がす
・一覧の商品写真が不足している場合は、似た商品を生成して埋めない。不足している商品名を短く伝え、画像生成を開始しない`;
  const productDisplayInstruction = originalProductPhotoMode
    ? `・画像ボードの商品写真は切り抜き、傾き補正、明るさ調整、自然な影、背景整理だけを行う
・商品そのものを再生成、着せ替え、変形、色変更しない
・元写真の質感を保ち、本人が撮影した商品写真のコラージュとして仕上げる`
    : `・画像ボードの商品画像を最優先し、商品名、商品画像URL、商品ページURLは補助照合に使う
・商品にないロゴや柄、ブランド名を勝手に追加しない
・完全な実物写真だと断定する見せ方ではなく、自然な着用イメージにする
・自然光で明るく、服の細部が見やすい高画質にする`;
  const finalSubjectCheck = originalProductPhotoMode
    ? "・画像ボードの商品写真の色、形、柄、ロゴが変わっていない"
    : "・最初にマスクを確認する。元写真と同じマスクが同じ状態で残り、口と鼻が見えていない";
  const imageTextRestriction = originalProductPhotoMode
    ? "・画像内にサービス名、URL、値段、新しいブランドロゴを文字として追加しない。元の商品写真に写っているロゴは消したり変えたりしない"
    : "・画像内に「楽天ROOM」「楽天ルーム」「ROOM」、URL、値段、ブランドロゴを入れない";
  return `${sourceInstruction}

${attachmentInstruction}

${maskLockInstruction}

${qualityLockInstruction}

${brandAdVisualInstruction}

【画像サイズと構図】
・完成画像は必ず縦3:4。推奨サイズは1536×2048px
${layoutInstruction}

${coordinateLocationInstruction}

${coordinateLocationStampInstruction}

${coordinateSignatureLogoInstruction}

【利用上の区分】
・この生成画像はコーデ検討・SNS用の着用イメージとして作る
・実際に本人が着用して撮影した事実や、ROOMのオリジナル写真であるかのように見せない
・ROOMへ実投稿する際は、本人が実際に着用して撮影した全身写真を使い、その写真に写っている商品だけを登録する
・店舗の商品画像を保存・加工した画像を、本人撮影の商品写真として扱わない

【コーデの雰囲気】
${coordinate.style}
シーン: ${coordinate.occasion}
ポーズ: ${coordinate.pose}
全体は明るく、清潔感があり、大人ガーリーで甘めきれいめ。かわいいだけでなく、まねしたくなる洗練されたファッション投稿にする。

${moodSceneGuide}

【スタイリストの設計図】
解決したい悩み: ${coordinate.concern}
一番優先すること: ${coordinate.priority}
解決方法: ${stylingPlan.solution}
シルエット: ${stylingPlan.silhouette}
色バランス: ${stylingPlan.colorPlan}
季節設計: ${stylingPlan.seasonPlan}
各アイテムの役割:
${stylingPlan.itemRoles.map((item) => `・${item.name}: ${item.role}`).join("\n")}
この設計を見た目で伝える。商品をただ並べず、主役・引き立て役・締め色の関係が一目で分かる完成コーデにする。

${fashionScoreInstruction}

${styleKitInstruction}

【選んだ髪型】
${hairInstruction}

【選んだ画像パターン】
${coordinate.imagePattern}
${imagePatternInstruction}
${consistencyInstruction}

${hanakoTeacherInstruction}

【必ず使う主役商品】
商品名: ${mainProduct.name}
ブランド: ${brand || "商品ページと商品画像URLから確認"}
カテゴリ: ${mainProduct.category}
商品画像URL: ${mainProduct.image || "なし"}
商品ページURL: ${mainProduct.url || "なし"}

【選択した商品】
${items}

【使用許可された商品一覧・この商品以外は禁止】
選択数: ${coordinate.products.length}点
${selectedProductManifest}
・上記${coordinate.products.length}点をすべて使う。1点も省略しない、別商品へ置換しない、一覧外の商品を追加しない

【選択商品固定の絶対条件】
${brandCoordinationInstruction}

${personInstruction}

【服の見せ方】
${productDisplayInstruction}

【選択商品の見た目を固定・最優先】
・画像ボード内の各商品画像を「似た商品の参考」ではなく、完成画像で再現する同一商品の設計図として扱う
・商品ごとに一覧番号、商品名、カテゴリ、商品画像を対応させ、別番号の商品特徴を混ぜない
・生成前に商品ごとに、色、配色、形、丈、袖丈、袖の形、襟ぐり、首元、ウエスト位置、裾、柄、柄の大きさと位置、素材感、ギャザー、フリル、リボン、ボタン、持ち手、金具を目で照合する
・上記の特徴を省略、単純化、誇張、左右反転、別の色へ変更しない。無地を柄物にせず、柄物を無地にしない
・トップスを別の襟や袖へ変えない。スカートやパンツの丈と広がりを変えない。バッグの輪郭、持ち手、色、金具を別デザインへ変えない
・体へ自然に沿わせるためのしわと遠近だけを調整し、商品のデザインそのものは編集しない
・商品画像で確認できない部分を想像で華美に足さない。判別できない細部は目立たせず、確認できる特徴を優先する
・完成前に各商品を参照画像と一つずつ見比べ、色、輪郭、丈、袖、襟、柄、装飾のどれか一つでも違う場合は、同じ商品に見えるまで修正する
・正確に再現できない商品を、似た別商品で代用しない。その場合は画像を完成扱いにせず再生成する
・主役だけ合っていても合格にしない。選択した${coordinate.products.length}点すべてが、それぞれの参照商品と同じであることを必須にする

【日本語のデザイン】
ファッションの特徴を「なやみ → かいけつ → かわいくなる理由」の流れで、余白に短く入れる。
雑誌のようにおしゃれで、少し楽しく、思わず読みたくなる配置にする。
文字は大きすぎず、人物や服に重ねない。むずかしい漢字は使わず、読みやすい日本語にする。
次の文章は書き換えず、そのまま使う。語尾の変更、要約、言い換え、単語の追加をしない:
${imageCopy.map((line) => `・${line}`).join("\n")}
・上の3文は必ず全文が読める余白へ配置する。入りきらない場合は文字を小さくする、2行に分ける、または配置を変える。途中を「…」で省略しない
・画像内に「色数を抑…」「素材感…」のような途中切れの文を残さない。文末まで表示できない文字要素は入れない
・画像の一番上の見出しは必ず「${fixedImageHeadline}」と一字一句同じにする
・見出しの「解決」は必ずこの2文字で書く。「いけつ」「かいけつ」の一部欠け、別の漢字、似た字へ変えない
・一番上の見出しはコピー用の完成文であり、助詞を削除したり、語順を変えたり、新しい言葉を足したりしない

【商品の手書き風ポイント】
・服と小物は写真らしい質感のまま残し、選択した商品だけに手書き風の矢印、細い囲み線、下線、短い平文ラベルを添える。商品用のミニふきだしは作らない
・くすみピンク、こげ茶、白を中心にしたペン画風で、雑誌の手書きメモや上品なスクラップブックのように仕上げる
・小さなリボン、ハート、きらめき、レース線、マスキングテープ風のアクセントを少量だけ使う
・下の「商品別の対応表」を先に照合し、1商品につき注釈は最大1個、全体で選択商品数を超えないようにする
・画像へ表示する文字は「表示文」のかぎ括弧内だけにする。「トップスの近く」「バッグの近く」「ワンピの近く」「〜の近く」という位置説明は画像へ書かない
・矢印の先端は、対応表の「矢印の終点」に指定された商品の実物へ必ず触れさせる。人物の顔、腕、背景、別の商品を指さない
・トップスの説明をバッグへ、バッグの説明を服へ、アクセの説明を顔へ付け替えない。カテゴリと解説内容を必ず一致させる
・対象商品を画像内で確実に判別できない場合は、その注釈だけを省略する。別の商品へ流用して数を埋めない
・人物の顔や服の大事な部分へ文字やかざりを重ねない。余白を生かし、情報を詰め込みすぎない
・テンプレートを貼っただけに見せず、線の太さ、文字サイズ、囲み方に変化をつけ、丁寧に作り込んだ編集画像にする
・手書き風でも日本語ははっきり読めるようにし、誤字や文字化けを出さない
・商品ポイントの文字も、下の「表示文」を一字一句そのまま使う。入力にない掛け声、愛称、造語、擬音を追加しない

商品別の対応表（画像へ書くのは「表示文」だけ）:
${productPointNotes.map((line) => `・${line}`).join("\n")}

【文字のルール】
・日本語の誤字、文字化け、意味のない文字を出さない
・画像へ書いてよい文章は、このプロンプト内で表示文として明示した文章、指定した見出し、指定した吹き出し本文だけ
・指定されていない文章を新しく作らない。意味を説明できない単語、一般的な日本語辞書にない造語、途中で切れた語を出さない
・文字の生成に少しでも自信がない場合は、その文字要素を追加せず省略する。ただし指定した先生の見出しと本文は省略せず正確に書く
・上部見出し「${fixedImageHeadline}」を出力直前に一文字ずつ照合し、違う文字や欠けがあれば正しい完成文へ直す
・文字数を増やしすぎない。読みにくい場合は文章を減らす
${imageTextRestriction}
・英語だけの見出しにせず、かわいい日本語を中心にする

【最終チェック】
・縦3:4になっている
${finalSubjectCheck}
${originalProductPhotoMode ? "" : "・マスクが無い、変形した、口や鼻が見える場合は完成扱いにせず、元写真と同じマスクへ直してから出力する"}
・1536×2048px相当以上の縦3:4で、人物、商品、文字が鮮明になっている
・一番上の見出しが「${fixedImageHeadline}」と完全一致し、「解決」の2文字が正しく読める
${isHanakoTeacherPattern(coordinate.imagePattern) ? `・指定URLと同じハナコ先生アイコンがある
・見出しは「ハナコ先生の今日のひとこと」になっている
・吹き出し本文「${hanakoTeacherComment}」の最初から最後の閉じかぎ括弧まで、省略や欠けがなく最大3行で読める
・吹き出しは画像下端から8%以上離れ、余白が多すぎない。本文は太く濃く、スマホで読みやすい
・先生の吹き出しは1個だけで、先生付近に別の小さい吹き出しや飾り文がない
・画像内の全テキストを一文字ずつ読み直し、入力にない語、意味不明語、造語、文字化け、途中切れが一つでもあれば、その文字を削除または指定文へ修正してから出力する
・商品への手書きポイントは選択商品数以内で、互いに重ならず読みやすい` : ""}
・手書きポイントは選択した商品だけに付き、表示文の内容と矢印の対象カテゴリが一致している
・選択商品の色、形、丈、袖、襟、柄、素材、装飾、バッグの輪郭と持ち手が、各商品画像URLと一致している
・使用許可された${coordinate.products.length}点がすべて画像内にあり、未選択商品、似た代用品、色違い、形違いが一つもない
・「トップスの近く」「バッグの近く」「ワンピの近く」「〜の近く」という不要な位置説明が画像内にない
・バッグを指す矢印に、顔まわり・トップス・足もとの説明が付いていない
・コーデが主役で、商品が自然に組み合わされている
・悩み「${coordinate.concern}」への解決が、シルエットと色の両方で伝わる
・季節とシーンに合わない厚着、薄着、靴、小物になっていない
・主役以外の商品が主張しすぎず、コーデ全体に一つの視線の流れがある
・画像にない商品を、実際に着用した商品として説明していない
・余白の日本語が読みやすく、課題解決風でかわいい。途中で切れた文章や「…」で省略した文章がない
・画像内に楽天ROOMを示す文字が入っていない
・右下に半透明で小さな可愛さランク、レーダーチャート、可愛さパワーのスコアカードがあり、コーデや商品を隠していない
・参照画像ボードの3 COLOR PALETTEと同じ3色カラーパレットが、小さく上品に入っている
・参照画像ボードのSOLUTION BADGEと同じお悩み解決メモが、枠内ほぼ透明の手書き風で小さく上品に入っている
・参照画像ボードのSTYLE RECIPEと同じ配合メモが、枠内ほぼ透明の手書き風で小さく上品に入っている
・左上にSIGNATURE LOGO欄と同じ小さな透明署名ロゴがあり、主張しすぎていない
・右下または右下スコアカードの少し上にLOCATION欄と同じロケーション表記があり、「mood」という文字を含んでいない
・レーダーチャートの周囲に意味のない単独数字がなく、軸名と形だけで特徴が伝わる
・パレット、解決バッジ、STYLE RECIPE、スコアカード、ロケーション表記、署名ロゴが互いに重ならず、情報が多すぎる印象になっていない

以上の条件をすべて守り、文章による説明や紹介文は返さず、完成画像だけを生成してください。`;
}

function buildCoordinateFashionScorePrompt(fashionScore) {
  return `【右下スコアカード・必須】
・完成画像の右下へ、コーデや商品を隠さない小さな情報カードを1個だけ入れる
・カードは画像幅の20〜24%以内、高さは画像高さの13〜16%以内。余白を詰め、右下に軽く重なる透明ステッカーのように小さくまとめる
・カード背景は白または淡いピンクの半透明ベース。不透明な大きい白カードにしない
・角丸、細いピンク線、少量の小さなハートやリボンで上品に飾る。装飾は文字より目立たせない
・スコアカードの表示形式は毎回必ず同じにする。配置、順番、見出し、ラベル名を変えない
・カード内は次の固定レイアウトだけにする
  1. 上部左寄せに見出し「可愛さスコア」
  2. 左側に楽天ROOMのランクアイコンと同じ雰囲気の丸いメダル型ランクバッジで「${fashionScore.rank}」を大きく表示。バッジはグラデーション、白い外枠、内側リング、上品な小さな光沢を入れたランクアイコンにする
  3. 右側に「${fashionScore.power}pt」を大きく表示し、その下に小さく「可愛さパワー」
  4. 点数の下に小さなリボンラベルまたはシールで「${fashionScore.rankLabel}」
  5. 下部に5軸レーダーチャートを1個だけ表示
・レーダーチャートの軸名は必ず「${fashionScore.metrics.map((metric) => metric.label).join(" / ")}」の5つだけにする
・レーダーチャートの評価値は ${fashionScore.metrics.map((metric) => `${metric.label}:${metric.value}`).join(" / ")} を使う。高すぎる満点感を出さず、少し辛口の自己判定に見せる
・レーダーチャートは指定値どおりに凹凸を大きめに描く。すべての軸を70点前後にそろえたり、毎回同じ正五角形にしない
・最高軸と最低軸の差が見た目で分かるように、得意な軸は外側へ、弱い軸は内側へ明確に配置する
・点数がCランク相当でない場合に、勝手に70点やCランクへ丸めない。必ず「${fashionScore.rank}」「${fashionScore.power}pt」をそのまま使う
・この診断では80点台でも十分高評価。チャートを盛って90点台や満点のように見せない
・スコアカードの見出しは必ず「可愛さスコア」。別名の「FASHION SCORE」「おしゃれ診断」「FASHION POWER」などに変えない
・右下カードは主役の服、顔、ハナコ先生の吹き出し、商品ポイントに重ねない。必要なら少し小さくしてもよい
・ランク、チャート、点数はこの指定から変えない。別の点数や別ランクを作らない
・レーダーチャートは「配色が強い」「抜け感が少し弱い」などが形で分かる納得感のあるバランスにする。正五角形の満点チャートにしない
・チャート外側に「95」「100」など意味不明な数字を単独表示しない。数字を書くのは可愛さパワーの「${fashionScore.power}pt」だけ
・「神コーデ級」などのランクラベルは、小さなリボン帯、シール、ハート囲みのどれかでかわいくデザインし、ただの黒文字にしない
・色は毎回、半透明ホワイト背景、ローズピンクの線、濃いブラウン文字、淡いピンクのチャート塗りで統一する
・レーダーチャートはピンク系の線と淡い塗りで、軸名は小さくても読める濃さにする
・スコアカード内に商品説明文、都市名、余計なキャッチコピー、意味のない単独数字を追加しない`;
}

function buildCoordinateStyleKitPrompt(styleKit) {
  const paletteLabels = styleKit.palette.map((color) => `${color.label}（${color.jp}）`).join(" / ");
  const paletteHex = styleKit.palette.map((color) => color.hex).join(" / ");
  const recipeText = styleKit.recipe.map((item) => `${item.label} ${item.value}%`).join(" / ");
  return `【3色カラーパレット＋お悩み解決バッジ＋STYLE RECIPE・必須】
・参照画像ボードの「3 COLOR PALETTE」「SOLUTION BADGE」「STYLE RECIPE」を、完成画像へ小さな編集パーツとして入れる
・カラーパレットは3色だけ。色名は「${paletteLabels}」、色は「${paletteHex}」を基準にする
・パレットは直径の小さな丸スウォッチ3つで、画像の上部または右上の余白へ控えめに配置する
・パレットは服の色選びの補助として見せる。主役商品、顔、ハナコ先生、吹き出し、可愛さスコアに重ねない
・お悩み解決バッジの文言は必ず「${styleKit.badge}」。完成画像ではバッジというより、半透明の薄い紙に手書きした小さな「solution note」として入れる
・お悩み解決バッジは枠の中をほとんど透明にする。アイボリーまたは淡いローズグレー地は透明度10〜22%くらい、くすみピンクの細い手書き下線も薄く添える。文字だけ読める程度にして、遠目では写真になじませる
・バッジの補足は必要な場合だけ「${styleKit.subBadge}」を小さく添える。長文にしない。太いシール、原色ラベル、大きなピル型、広告バナー風は禁止
・STYLE RECIPEは必ず見出し「STYLE RECIPE」と、配合「${recipeText}」を小さく入れる
・STYLE RECIPEはファッション誌の余白に手書きで添えた編集メモのようにする。枠の中は透明度10〜20%くらいのほぼ透明な白またはアイボリー地、細い罫線、薄いくすみピンクの小さな手書き線、濃すぎないモカブラウン文字で上品に見せる
・STYLE RECIPEは「なぜこのコーデが可愛いのか」を一瞬で伝える補助。スコアカードより小さく、商品や人物より目立たせない。写真の上に置いても空気のようになじむ薄さにする
・STYLE RECIPEの数値、語句、順番は変えない。別の英語、謎の数字、意味のない略語を追加しない
・デザインは淡いピンク、アイボリー、モカブラウンを中心に、ブランド広告のように上品で控えめにする
・パレット、バッジ、STYLE RECIPEは目立ちすぎず、画像全体の高級感と統一感を壊さない。特にバッジとSTYLE RECIPEの背景カードはほとんど透明でよい。子どもっぽい原色、太い縁取り、派手な影、巨大なステッカー、不透明な白い箱、アプリUI風のボタンは禁止
・画像ボードの見た目を参考にするが、完成画像ではより洗練された小さな手書き編集パーツとして整える
・カラーパレット、解決バッジ、STYLE RECIPE、可愛さスコア、ロケーション表記、署名ロゴの6要素は互いに重ねず、余白の中で整理して配置する`;
}

function buildCoordinateLocationInstruction(coordinate, originalProductPhotoMode) {
  if (originalProductPhotoMode) return `【場所】
・このパターンは本人撮影の商品写真が主役なので、新しい部屋、屋外、海外都市、ランドマークを生成しない`;
  if (coordinate.location === "overseas") return `【場所・海外都市】
・舞台は${coordinate.city}。背景に「${coordinate.landmark}」を、その都市だと自然に分かる大きさで少しだけ入れる
・ランドマークは背景全体の15〜25%を目安にし、女の子と選択商品より目立たせない。観光ポスターのように巨大化しない
・${coordinate.city}の実際の街並み、建築、光、季節感と矛盾しない構図にし、別都市の名所を混ぜない
・旅行中に自然に撮った上品なファッションスナップのように見せ、人物や商品と背景の光、遠近、影をなじませる`;
  if (coordinate.location === "my-room") return `【場所・自分のへや】
・舞台は明るく清潔でかわいい自分のへや。白、木の家具、小さな鏡、花や本を控えめに使う
・高級ホテルや巨大な邸宅にはせず、親しみやすく真似したくなる部屋にする`;
  if (coordinate.location === "stylish-cafe") return `【場所・おしゃれなカフェ】
・舞台は自然光の入る上品なカフェ。木、白、ガラスを使った落ち着く内装にする
・店名、企業ロゴ、メニュー価格、読めない看板文字は入れない`;
  return `【場所・おしゃれな屋外】
・舞台は緑と洗練された建物が調和する、おしゃれな屋外の小道やテラス
・特定できない看板や海外ランドマークは足さず、日常のお出かけスナップとして自然にする`;
}

function buildCoordinateLocationStampInstruction(coordinate, originalProductPhotoMode) {
  const stamp = coordinateLocationStampText(coordinate);
  if (originalProductPhotoMode || !stamp) return `【右下ロケーション表記】
・この商品写真パターンではロケーション表記を入れない`;
  return `【右下ロケーション表記】
・参照画像ボードのLOCATION欄にある表記を、完成画像の右下へ小さく上品に入れる
・表記は必ず「${stamp}」に統一する。「mood」という文字は入れない
・ロケーション表記は、こげ茶または上品なブラウンで、写真になじむ小さな文字にする
・右下の可愛さスコアカードと重なる場合は、スコアカードの少し上、または右下の空いている位置へ移動する
・服、顔、商品、ハナコ先生、吹き出し、手書きポイントを隠さない
・観光ポスターのように目立たせず、ROOM投稿画像と同じく「場所の小さな署名」くらいに控えめにする
・ロケーション名を別都市、別ランドマーク、英語だけ、誤字、文字化けへ変えない`;
}

function buildCoordinateSignatureLogoInstruction() {
  return `【SIGNATURE LOGO・必須】
・参照画像ボードの「SIGNATURE LOGO」欄にある透明ミニロゴ画像を、完成画像の左上へとても小さく上品に入れる
・ロゴを新しくデザインし直さない。SIGNATURE LOGO欄を透明背景の画像素材として扱い、その見た目、茶色系の配色、文字をできるだけそのまま小さく写す
・ロゴは背景なし、余白なし、検索窓なし、虫眼鏡なし。「検索」の文字は絶対に入れない
・画像幅の7〜10%くらいの小さめサイズで、透け感のある署名ロゴとして左上へ自然に置く
・主役コーデ、顔、商品、見出し、手書きポイントより目立たせない
・派手なハート、大きな装飾、太い縁取り、濃いピンク、強い影、巨大なロゴ、白い囲み、ポップすぎる配色は禁止
・文字化け、誤字、似た文字、別名は禁止。正確に書けない場合は、SIGNATURE LOGO欄の見た目をそのまま小さく写す`;
}

function buildCoordinateBrandAdVisualInstruction(coordinate, originalProductPhotoMode) {
  if (originalProductPhotoMode) return `【ビジュアルテイスト】
・白い額縁や余白だけの背景にせず、商品写真を上品なブランド広告のように編集する
・背景は無地白ではなく、淡い布、自然光の影、紙質感、木目、石、ガラス、街の空気感などを控えめに使う
・商品そのものは変えず、余白、光、影、文字組みで洗練された広告写真にする`;
  const locationMood = coordinate.location === "overseas"
    ? `${coordinate.city}の街並みと${coordinate.landmark}の空気感`
    : coordinate.location === "my-room"
      ? "明るい部屋の自然光、木の家具、鏡や花の気配"
      : coordinate.location === "stylish-cafe"
        ? "自然光が入る上品なカフェの奥行き"
        : "洗練された屋外の建築、緑、やわらかな光";
  return `【ビジュアルテイスト・最優先】
・白背景、白いスタジオ背景、無地の白壁、白い額縁、白い余白だけのデザインは禁止
・背景まで含めて、海外ブランド広告、ファッション誌のルックブック、セレクトショップの広告写真のように洗練させる
・舞台の空気感は「${locationMood}」。人物と服がその場所の光になじむよう、背景、影、奥行き、色温度を丁寧に作る
・背景は主役商品を邪魔しない程度に情報を持たせる。無地ではなく、建築、窓光、街角、布、石畳、植物、家具などを控えめに使う
・全体の色数は3色以内を目安にし、商品色、肌、背景、文字が一つのブランド広告としてまとまるようにする
・かわいい装飾を増やしすぎず、余白ではなく「光、影、奥行き、質感」で高級感を作る
・写真は画面端まで自然に広げる。外周に白い安全余白や白いフレームを残さない
・仕上げに、画面の一番外側へ薄ピンクの上品なラインフレームを必ず入れる。白い余白を伴う額縁ではなく、ブランド広告の紙面を締めるような繊細な縁取りにする
・ラインは2〜3px相当の主線＋内側の1px相当の淡い補助線にし、前より少しだけ見える濃さにする。人物、商品、文字、ロゴより目立たせない
・手書きポイント、ハナコ先生、スコアカード、ロケーション表記、署名ロゴは広告デザインの一部として小さく整理し、写真の完成度を壊さない`;
}

function generateGeminiCaptionPrompt() {
  const coordinate = getSelectedCoordinate();
  if (!coordinate.products.length) return showToast("コーデに使う商品を選んでください");
  if (!document.querySelector("#coordMainProduct")?.value) return showToast("紹介する主役商品を選んでください");
  coordGeminiCaptionPrompt.value = adaptPromptToSelectedAi(buildCoordinateCaptionPrompt(coordinate));
  document.querySelector("#coordStatus").textContent = "紹介文プロンプト作成済み";
  showToast("コーデ紹介文のプロンプトを作りました");
}

function buildCoordinateCaptionPrompt(coordinate) {
  const mainProduct = coordinate.mainProduct || coordinate.products[0];
  const stylingPlan = buildCoordinateAnalysis(coordinate);
  const greeting = buildRandomFashionGreeting();
  const brand = getCoordinateBrand(mainProduct);
  const brandProducts = [];
  const items = coordinate.products.map((product) => `・${product.category}: ${product.name}
  ブランド: ${getCoordinateBrand(product) || "商品ページで確認"}
  推しポイント: ${product.hook || createCoordinateHook(product)}
  価格メモ: ${product.price || "未設定"}`).join("\n");
  const brandItems = brandProducts.length
    ? brandProducts.map((product) => `・${product.category}: ${product.name}\n  推しポイント: ${product.hook || createCoordinateHook(product)}`).join("\n")
    : "追加候補なし";
  const locationLabel = coordinate.location === "overseas"
    ? `${coordinate.city}（背景のランドマーク: ${coordinate.landmark}）`
    : { "my-room": "自分のへや", "stylish-outdoor": "おしゃれな屋外", "stylish-cafe": "おしゃれなカフェ" }[coordinate.location] || "おしゃれな屋外";
  const overseasEpisodeInstruction = coordinate.location === "overseas"
    ? `・世界を旅する若いファッションハナコ先生の視点で、選んだ海外都市「${coordinate.city}」のミニ情報を本文へ自然に入れる
・都市情報は「${coordinate.landmark}」、街の色、建築、光、空気感のうち1〜2個だけを選び、コーデの色・丈・小物・抜け感と結びつけて書く
・観光ガイドの説明ではなく、「${coordinate.city}を歩くなら、なぜこのバランスが可愛く見えるのか」が読者に伝わる文章にする
・都市情報だけで独立した段落にしない。ファッションの課題解決の理由として、短い1文だけ差し込む
・実際に${coordinate.city}へ行った、そこで着た、撮影したとは断定しない。「${coordinate.city}を歩くなら」「${coordinate.landmark}を背景にした気分で」のような想像として自然に書く`
    : `・選んだ場所「${locationLabel}」の空気感を、ファッションの課題解決と結びつけて本文へ短く1文だけ入れる`;
  const captionLength = "必ず450文字以内（改行・絵文字・ハッシュタグ4個も含める）";
  return `次の完成コーデを読者へ紹介する、短くてかわいい文章を1案作ってください。商品の一覧説明ではなく、毎日読むとファッションやおしゃれの考え方が少しずつ身につく「小さなファッション講座」のような紹介文にしてください。

雰囲気: ${coordinate.style}
シーン: ${coordinate.occasion}
髪型: ${coordinate.hairStyle}
ポーズ: ${coordinate.pose}
画像パターン: ${coordinate.imagePattern}
解決したい悩み: ${coordinate.concern}
一番優先すること: ${coordinate.priority}
色バランス: ${coordinate.colorMood}
季節: ${coordinate.season}
画像の場所: ${locationLabel}
主役商品: ${mainProduct.name}
主役ブランド: ${brand || "商品ページで確認"}

選んだ商品:
${items}

追加商品について:
選択されていない商品は紹介しない。似た商品や同ブランドの別商品を追加しない。

スタイリストの設計:
・解決方法: ${stylingPlan.solution}
・シルエット: ${stylingPlan.silhouette}
・色: ${stylingPlan.colorPlan}
・季節: ${stylingPlan.seasonPlan}
・買う前チェック: ${stylingPlan.checks.join(" / ")}

【紹介文の条件】
・最初の1行は必ず「${greeting}」と一字一句同じにする
・「おはファッション〜っ！」の文字は毎回固定し、その直後の絵文字だけを今回指定した組み合わせにする
・本文は全体で${captionLength}。451文字以上は失敗。短すぎる感想文、長すぎる商品説明、箇条書きの羅列にはしない
・出力前に自分で文字数を確認し、450文字を超えそうなら、都市情報、比喩、言い換え、重複説明の順に削って必ず450文字以内へ収める
・文字数を守る優先順位は「冒頭フック」「悩みの解決理由」「都市/場所の一文」「買う前チェック」「前向きな締め」「ハッシュタグ4個」。迷ったら説明量を削り、意味が通る短い文章を優先する
・内部で冒頭3案と構成3案を考え、いちばん自然で保存したくなる完成稿だけを出す
・実際には内部で「共感から入る案」「結論から入る案」「小さな失敗を避ける案」を各4案作り、商品との一致度が最も高い1案を選ぶ
・語り手は「世界を股にかける若いファッションハナコ先生」。95か国を旅して世界の可愛いを見てきた、礼儀正しく親しみやすい先生として書く
・若い先生らしい軽やかさ、世界の街を見てきた説得力、女子大生にも届く共感を自然に混ぜる。ただし自慢話や旅行記を主役にしない
・「${greeting}」の次の本文冒頭80〜100文字で必ず読者をフックする
・冒頭80〜100文字は、1. よくある悩みへの共感、2. このコーデの結論、3. 明日まねできる学び、の3つを短く入れる
・冒頭80〜100文字の中に、主役商品、解決できる悩み「${coordinate.concern}」、かわいく見える理由を必ず入れる
・冒頭80〜100文字前後で一度空行を入れ、そこで「今日はこれを読めば何が分かるか」が伝わっている状態にする
・冒頭を広告っぽくしない。「買って」「急いで」「神」だけで釣らず、読者が自分の服選びに使える気づきで引き込む
・その後は「なぜ解決するか → 具体的な着こなしの見方 → 都市や場所の空気感 → 買う前チェック → 保存したくなる締め」の順へ自然につなげる。ただし450文字以内を最優先にし、長くなる場合は各要素を1文へまとめる
・全体は読みやすい3〜4段落にする。1段落は1〜2文まで。スマホで読んでも詰まって見えないように空行を入れる
・本文は${captionLength}で、1文を短めにし、読み終わったあとに「少し勉強になった」と感じる密度にする
${overseasEpisodeInstruction}
・話し手は礼儀正しく、ファッションが大好きな若いハナコ先生。先生っぽい助言は入れるが、上から目線にしない
・宣伝文を先に作らず、選んだシーンの具体的な一瞬、鏡の前の迷い、着た時に気になる点など、人が実際に考える順番から書く
・短い一文で気持ちを置き、その次の少し長い文で理由を説明する。全文を同じ長さ、同じ語尾にしない
・「かわいい」「高見え」「おすすめ」だけで終わらせず、丈、重心、色数、素材、小物のうち商品画像や情報で確認できる具体点へ言い換える
・毎回1つだけ「今日の学び」を自然に入れる。例: 色数は3色まで、重心は上げる、甘さは一点集中、足もとは抜けを作る、など
・「今日の学び」という見出しは不要。本文の中に自然な助言として入れる
・読者が手持ち服で再現できるように、商品を買わなくても使える着こなしの考え方を1つ入れる
・ただし無料の一般論だけで終わらせず、選択した主役商品と組み合わせた商品が欲しくなる理由へ戻す
・同じ段落で「です」「ます」を3回以上続けない。接続詞を毎文入れず、自然な間を作る
・一か所だけ、礼儀正しい女子大生らしい本音や小さな迷いを入れる。ただし購入・着用していない体験は作らない
・ハナコ先生として、自信のあるファッション解説に、愛のある鋭いひと言、くすっとする面白さ、若い感性の共感を自然に入れる
・「よくある服のなやみ → このコーデでのかいけつ → かわいく見える理由 → 都市の空気感と合う理由」の順で書く
・悩み「${coordinate.concern}」に共感し、選んだ服の形・色・小物がどう解決するかを具体的に書く
・「かわいい」「高見え」だけで済ませず、シルエット、色数、重心、丈、素材、小物、着回しから今回本当に役立つものを2〜3個選んで説明する
・先生らしい実用アドバイスとして「なぜ似合うか」「選ぶときに見る場所」「手持ち服で再現する方法」のうち1〜2個を入れる。450文字を超える場合は1個に絞る
・買う前に確認するポイントを1つ入れる。サイズ、丈、透け感、素材、洗濯表示、手持ち服との相性から商品に合うものを選ぶ
・抽象的なほめ言葉を続けず、読者が明日の服選びで実際に試せる内容にする
・都市情報は「知識」ではなく「着こなしの理由」として書く。例: 石畳の街なら足もとの軽さ、海辺の街なら白や淡色の抜け感、美術館の街なら色数を抑えた上品さ、というように服の話へ戻す
・都市情報を入れた後は必ずファッションの話へ戻し、本文が旅行紹介だけで終わらないようにする
・読み終えた人が一つ行動できるよう、「手持ち服の何を見るか」「商品ページのどこを確認するか」を具体的に示す
・主役商品を必ず具体的に紹介し、選択した商品の組み合わせによる統一感にふれる
・商品名を並べるだけにせず、色、形、素材感、全体のバランスがどうかわいく見えるかを書く
・選んだシーンで着たくなる一言と、読んだ人が前向きになれる締めを入れる
・1文を短めにし、読みやすい4段落に分ける。段落ごとの役割は「フック」「解説」「都市/場所の空気」「確認と締め」
・冒頭以外の絵文字も、文章になじむものを2〜4個選び、毎回同じ並びにせず、同じ絵文字を繰り返さない
・本文の最後は保存したくなる一言か、手持ち服を確認したくなる一言で締める
・その次の最終行に、内容と商品に合うハッシュタグを必ず4個だけ入れる。ハッシュタグ4個も450文字以内に含める
・ハッシュタグは必ず「#楽天ROOM」と「#ファッションハナコ」を入れる
・残り2個はコーデの系統、悩み、着用シーンから具体的に選ぶ
・ハッシュタグは重複させず、絵文字や文章を同じ行へ混ぜない。5個以上にしない
・むずかしい漢字、上から目線、乱暴な言い方、わざとらしい若者言葉、誇大表現は使わない
・特定の人物や作風を示す言葉、読者への乱暴な呼びかけは絶対に書かない
・実際に買った、着た、使ったと確認できない内容は断定しない
・完成後に、450文字以内か、意味の通らない見出し、同じ意味の繰り返し、根拠のない数字、不自然な若者言葉、AIらしい総まとめ表現がないか読み直し、あれば自然な日本語へ直す
・最後に商品カテゴリごとの整合性を確認し、バッグに顔まわり、靴に収納力、アクセサリーに着丈など、対象と説明が食い違う文を残さない
・「ご紹介します」「魅力が満載」「いかがでしたか」「ぜひチェック」「間違いなし」を使わず、本人の観察と役立つ助言で読ませる
・画像制作の指示や前置き、解説、見出しは書かない

完成した紹介文だけを出力してください。文字数カウントや補足説明は出力しないでください。`;
}

function buildRandomFashionGreeting() {
  const emojiSets = [
    "🌸👗✨", "🎀🪞🌷", "🩷👠✨", "🌼👗🫧", "🎀👜🌸",
    "💐👗🩰", "🌷🪄🩷", "👒🌸✨", "🦢🎀🪞", "🍓👗🤍",
    "🌹👜✨", "🫧👠🎀",
  ];
  const previous = buildRandomFashionGreeting.previousEmoji || "";
  const candidates = emojiSets.filter((emojiSet) => emojiSet !== previous);
  const selected = candidates[Math.floor(Math.random() * candidates.length)] || emojiSets[0];
  buildRandomFashionGreeting.previousEmoji = selected;
  return `おはファッション〜っ！${selected}`;
}

function getCoordinateBrand(product) {
  return String(product?.details?.brand || product?.details?.shopName || "").trim();
}

function getCoordinateImagePatternInstruction(pattern, coordinate) {
  const patterns = {
    "全身1カット＋手書きポイント": "女の子の全身を大きく1カットで見せ、商品の周囲に手書きポイントを配置する。",
    "おしゃれ雑誌の表紙風": "女の子を中央に大きく配置し、上品な雑誌表紙のような余白、見出し、手書きポイントで編集する。",
    "3カットのコラージュ": "全身のメインカットを大きく、同じコーデの別ポーズと商品ディテールを小さく2カット添える。",
    "商品アップ入り編集": "全身のメインカットに、主役商品の素材・形と小物が分かるアップ画像を2〜3個添える。",
    "おでかけスナップ風": "選んだシーンに合う自然な屋外背景で、歩く・振り返るなどのかわいいスナップ写真風にする。",
    "淡色スタジオ撮影風": "白と淡いピンクの明るいスタジオで、やわらかな自然光と少ない小物を使い上品に撮影する。",
    "ハナコ先生の吹き出し解説": "完成コーデを大きく見せ、今回選ばれたハナコの丸い先生アイコンを以前と同じ左下の安全な余白へ、顔がはっきり見える約28〜30%の大きさで配置する。先生は左端から6〜8%離して輪郭を切らず、吹き出しは先生の真上へ縦並びで配置する。吹き出しを先生の左右へ置かず、下向きのしっぽで先生へつなぐ。先生の吹き出し1個で悩みの解決を短く総評する。商品ポイントは選択した商品だけに最大1個ずつ付け、表示文と矢印の対象を商品別の対応表どおりに一致させる。選択していない商品や判別できない商品へ注釈を足さない。上部10%は短い見出し、中央約66%は完成コーデ、下部約24%は先生解説として毎回同じ情報階層を保つ。ファッション誌の解説ページのように、かわいく高品質で読みやすく整理する。",
    "コレクション表紙用": `コレクションの表紙として、中央に完成コーデを大きく見せる。上部に「大人かわいい ${coordinate.occasion} コーデ」と短く読みやすい日本語を置き、小さな一覧表示でもテーマが伝わる構図にする。重要な文字と商品は端へ寄せず、中央寄りの安全な範囲へ置く。画像内にサービス名は入れない。`,
    "オリジナル商品写真で投稿": "本人が撮影して添付した商品写真を切り抜き、明るさと背景だけを自然に整え、フラットレイまたは上品な商品コラージュにする。商品そのものを描き直さず、色・形・柄・ロゴを変えない。添付されていない商品や人物を生成しない。",
  };
  return patterns[pattern] || patterns["ハナコ先生の吹き出し解説"];
}

function getSameBrandProducts(mainProduct) {
  const brand = getCoordinateBrand(mainProduct).toLocaleLowerCase("ja-JP");
  if (!brand) return [];
  return state.products
    .filter((product) => product.id !== mainProduct?.id
      && product.category !== "ホテル・旅行"
      && getCoordinateBrand(product).toLocaleLowerCase("ja-JP") === brand)
    .slice(0, 6);
}

function buildCoordinateImageCopy(coordinate) {
  const analysis = buildCoordinateAnalysis(coordinate);
  return [
    `「${coordinate.concern}」をかわいく解決♡`,
    buildShortCoordinateSolutionLine(coordinate, analysis),
    `${coordinate.occasion}×${coordinate.priority}に、ちょうどいい♡`,
  ];
}

function buildShortCoordinateSolutionLine(coordinate, analysis) {
  const text = `${coordinate.concern || ""} ${coordinate.priority || ""} ${analysis.solution || ""}`;
  if (/気温差|温度|寒暖|羽織|重ね/.test(text)) return "重ねて脱げるから温度調整しやすい";
  if (/色数|配色|まとまり/.test(text)) return "色数をしぼってすっきり見せる";
  if (/体型|バランス|重心|脚長|すっきり/.test(text)) return "重心を上げてすっきり見せる";
  if (/甘すぎ|幼く|大人|上品/.test(text)) return "甘さを一点にしぼって大人顔に";
  if (/高見え|素材|きれいめ/.test(text)) return "素材感をそろえて高見えに";
  if (/写真映え|映え|華や/.test(text)) return "見せ場を一つ作って写真映え";
  if (/頑張り|抜け感|こなれ/.test(text)) return "主役を決めて抜け感を残す";
  return "主役を決めて全体をきれいに整える";
}

function buildHandwrittenProductPoints(coordinate) {
  return coordinate.products
    .slice(0, COORDINATE_BOARD_LIMIT)
    .map((product, index) => {
      const point = getCoordinateHandwrittenPoint(product, coordinate);
      if (!point) return `対象${index + 1}｜商品名: ${product.name}｜カテゴリ: ${product.category}｜注釈なし（対象を判別できる場合も文字を追加しない）`;
      return `対象${index + 1}${index === 0 ? "・主役" : ""}｜商品名: ${product.name}｜カテゴリ: ${product.category}｜表示文: 「${point.copy}」｜矢印の終点: ${point.target}`;
    });
}

function refreshCoordinateHandwrittenPoints(coordinate) {
  const previous = currentCoordinateHandwrittenPoints;
  const next = new Map();
  coordinate.products.slice(0, COORDINATE_BOARD_LIMIT).forEach((product) => {
    next.set(product.id, chooseCoordinateHandwrittenPoint(product, coordinate, previous.get(product.id)?.copy));
  });
  currentCoordinateHandwrittenPoints = next;
}

function ensureCoordinateHandwrittenPoints(coordinate) {
  coordinate.products.slice(0, COORDINATE_BOARD_LIMIT).forEach((product) => {
    if (!currentCoordinateHandwrittenPoints.has(product.id)) {
      currentCoordinateHandwrittenPoints.set(product.id, chooseCoordinateHandwrittenPoint(product, coordinate));
    }
  });
}

function getCoordinateHandwrittenPoint(product, coordinate) {
  if (!product) return null;
  ensureCoordinateHandwrittenPoints(coordinate || { products: [product] });
  return currentCoordinateHandwrittenPoints.get(product.id) || null;
}

function chooseCoordinateHandwrittenPoint(product, coordinate, previousCopy = "") {
  const text = `${product.name || ""} ${product.hook || ""} ${product.details?.color || ""} ${product.details?.material || ""}`;
  const contextual = [];
  if (/黒|ブラック|ネイビー|濃色/.test(text)) contextual.push("濃色で全体をきゅっと", "締め色で甘さを整える");
  if (/白|ホワイト|アイボリー|ベージュ|淡色/.test(text)) contextual.push("淡色でやさしくつなぐ", "明るい色で軽やかに");
  if (/赤|ピンク|ブルー|グリーン|イエロー|パープル/.test(text)) contextual.push("差し色はここにひとつ", "この色をコーデの主役に");
  if (/レース/.test(text)) contextual.push("レースは一か所で上品に", "繊細レースで華やぎ足し");
  if (/シアー|透け/.test(text)) contextual.push("透け感で重さをオフ", "シアー感で軽く見せる");
  if (/デニム/.test(text)) contextual.push("デニムで甘さをほどよく", "デニムで気負わず整える");
  if (/ニット|編み/.test(text)) contextual.push("編み地でやさしい立体感", "ニットの質感を主役に");
  if (/リボン/.test(text)) contextual.push("リボン主役で小物は静かに", "リボンへ視線を集めて");
  if (/フリル|ティアード/.test(text)) contextual.push("甘いディテールはここだけ", "揺れ感を一か所で効かせる");
  if (/ハイウエスト|脚長|ウエスト/.test(text)) contextual.push("高め重心で脚長バランス", "腰位置を上げてすっきり");
  if (/軽量|歩き|ストレッチ/.test(text)) contextual.push("動きやすさもかわいさの味方", "軽やかだから一日頼れる");

  const byCategory = {
    ワンピース: ["1まいでコーデが完成", "縦の流れですっきり見え", "主役ワンピは小物で引き算", "丈感を生かして上品に", "シルエットをきれいに見せる", "一枚で華やぎをつくる", "小物を静かにして主役顔", "全身の色数をすっきり"],
    トップス: ["顔まわりへ視線を集めて", "上半身を明るく見せる", "主役トップスで迷わない", "裾の入れ方で重心アップ", "首もとに抜け感をつくる", "ボトムは静かに受け止めて", "袖の表情をかわいく見せる", "トップスの形を主役に"],
    アウター: ["羽織りで縦ラインを追加", "重ねても軽く見せる", "前を開けてすっきり縦長", "コーデの輪郭をきれいに", "温度調整までおしゃれに", "肩まわりを端正に整える", "羽織るだけで印象を更新", "中の甘さをきれいに締める"],
    スカート: ["揺れ感をコーデの見せ場に", "高め重心ですらっと見せる", "トップスを受け止める主役丈", "広がりは上半身で引き算", "足もとまで流れをつなぐ", "やわらかな動きをひとさじ", "腰まわりをすっきり整える", "甘さは丈感で大人に寄せる"],
    パンツ: ["直線ラインで甘さを調整", "脚の流れをすっきり見せる", "きれいめパンツで大人顔", "トップスの甘さを受け止める", "センターラインを味方に", "足もとまで色をつなげる", "動きやすく端正にまとめる", "下半身をすっきり引き締め"],
    バッグ: ["バッグで配色をひとまとめ", "小物の色をここでつなぐ", "バッグでほどよい抜け感", "主役服を邪魔せず引き立てる", "サイズ感で全身を軽やかに", "手もとへ小さな見せ場を", "かっちり感を少しだけ足す", "コーデの仕上げ色を担当"],
    シューズ: ["足もとでコーデを引き締め", "靴の色で全身をつなぐ", "つま先まできれいめに", "軽い足もとで抜けをつくる", "歩きやすさまで抜かりなく", "靴で甘さの温度を調整", "足もとに小さな締め色", "全身の重心を靴で整える"],
    アクセサリー: ["顔まわりへ光をひとさじ", "小さなきらめきで上品に", "アクセは一点だけ効かせる", "主役服を邪魔しない輝き", "視線を上へ運ぶ仕上げ役", "余白にきらめきを添える", "甘さを上品にまとめる", "最後のひとさじで完成"],
  };
  const targetByCategory = {
    ワンピース: "ワンピース本体の身頃またはスカート部分",
    トップス: "上半身のトップス本体。バッグ、腕、顔ではない",
    アウター: "羽織っているアウター本体",
    スカート: "腰から下のスカート本体",
    パンツ: "脚を覆うパンツ本体",
    バッグ: "手または肩に持つバッグ本体。トップス、顔ではない",
    シューズ: "足に履いている靴本体",
    アクセサリー: "実際に着けているアクセサリー本体",
  };
  const base = byCategory[product.category] || ["全体をきれいにまとめる", "主役を引き立てる名脇役"];
  const concernSpecific = coordinate?.priority === "スタイルバランス"
    ? ["重心を整えてすっきり見え"]
    : coordinate?.priority === "高見え"
      ? ["素材感を生かして高見え"]
      : coordinate?.priority === "写真映え"
        ? ["写真で伝わる見せ場をここに"]
        : [];
  const options = [...new Set([...contextual, ...concernSpecific, ...base])];
  const candidates = options.filter((copy) => copy !== previousCopy);
  const copy = candidates[Math.floor(Math.random() * candidates.length)] || options[0];
  return { copy, target: targetByCategory[product.category] || "該当する商品の実物本体" };
}

function openGemini() {
  openGeminiDestination();
}

function shareCoordinateToGemini() {
  if (!coordinateBoardDataUrl) return showToast("先にコーデ文と画像ボードを作ってください");
  if (getSelectedCoordinatePhoto() && !coordinateBoardHasPerson) return showToast("本人写真が画像ボードに入っていません。写真を選び直して、もう一度コーデを作ってください");
  const coordinate = getSelectedCoordinate();
  setCoordinatePrompts(coordinate);
  const boardFile = dataUrlToFile(coordinateBoardDataUrl, "hanako-coordinate-reference.png");
  const files = [boardFile];
  if (!navigator.share || !navigator.canShare?.({ files })) {
    downloadReferenceFile(boardFile, "hanako-coordinate-reference.png");
    navigator.clipboard?.writeText(coordGeminiPrompt.value).catch(() => {});
    openGeminiDestination();
    return showToast(`参照画像を保存しました。${getSelectedAiName()}へ画像1枚を添付してください`);
  }
  const sharePromise = navigator.share({
    title: "Hanako Style Studio・コーデ作成",
    text: coordGeminiPrompt.value,
    files,
  });
  navigator.clipboard?.writeText(coordGeminiPrompt.value).catch(() => {});
  sharePromise
    .then(() => showToast(`${getSelectedAiName()}で入力欄を長押しし、コピー済みプロンプトを貼ってください`))
    .catch((error) => {
      if (error?.name !== "AbortError") showToast(error.message || `${getSelectedAiName()}へ共有できませんでした`);
    });
}

function downloadReferenceFile(file, fileName) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function dataUrlToFile(dataUrl, fileName) {
  const [header, payload = ""] = String(dataUrl || "").split(",");
  const mimeType = header.match(/data:([^;]+)/)?.[1] || "image/jpeg";
  const binary = header.includes(";base64") ? atob(payload) : decodeURIComponent(payload);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new File([bytes], fileName, { type: mimeType });
}

function openGeminiDestination() {
  const userAgent = navigator.userAgent || "";
  const isAndroid = /Android/i.test(userAgent);
  const isIos = /iPhone|iPad|iPod/i.test(userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  if (selectedAiProvider === "chatgpt") {
    if (isAndroid) {
      location.href = "intent://chatgpt.com/#Intent;scheme=https;package=com.openai.chatgpt;S.browser_fallback_url=https%3A%2F%2Fchatgpt.com%2F;end";
      return;
    }
    if (isIos) {
      let appOpened = false;
      const markOpened = () => { if (document.hidden) appOpened = true; };
      document.addEventListener("visibilitychange", markOpened, { once: true });
      location.href = "chatgpt://";
      window.setTimeout(() => {
        document.removeEventListener("visibilitychange", markOpened);
        if (!appOpened && !document.hidden) location.href = "https://chatgpt.com/";
      }, 1200);
      return;
    }
    window.open("https://chatgpt.com/", "_blank", "noopener,noreferrer");
    return;
  }

  if (isAndroid) {
    location.href = "intent://gemini.google.com/app#Intent;scheme=https;package=com.google.android.apps.bard;S.browser_fallback_url=https%3A%2F%2Fplay.google.com%2Fstore%2Fapps%2Fdetails%3Fid%3Dcom.google.android.apps.bard;end";
    return;
  }

  if (isIos) {
    let appOpened = false;
    const markOpened = () => {
      if (document.hidden) appOpened = true;
    };
    document.addEventListener("visibilitychange", markOpened, { once: true });
    location.href = "gemini://";
    window.setTimeout(() => {
      document.removeEventListener("visibilitychange", markOpened);
      if (!appOpened && !document.hidden) {
        location.href = "https://apps.apple.com/jp/app/google-gemini/id6477489729";
      }
    }, 1400);
    return;
  }

  window.open("https://gemini.google.com/app", "_blank", "noopener,noreferrer");
}

async function previewGeneratedCoordinateImage(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const dataUrl = await readFileAsDataUrl(file);
  const result = document.querySelector("#coordAiResult");
  result.hidden = false;
  result.innerHTML = `<img src="${dataUrl}" alt="AIで作った着用イメージ"><a class="primary" download="hanako-ai-outfit.png" href="${dataUrl}">添付画像を保存</a>`;
  document.querySelector("#coordStatus").textContent = "AI画像添付済み";
}

function downloadCoordinateBoard() {
  if (!coordinateBoardDataUrl) return showToast("先に画像ボードを作ってください");
  const link = document.createElement("a");
  link.href = coordinateBoardDataUrl;
  link.download = `hanako-coordinate-${new Date().toISOString().slice(0, 10)}.png`;
  link.click();
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", async () => {
      const dataUrl = String(reader.result || "");
      if (!file.type.startsWith("image/")) return resolve(dataUrl);
      try {
        const image = await loadImage(dataUrl);
        const maxSide = 1400;
        const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.88));
      } catch {
        resolve(dataUrl);
      }
    });
    reader.addEventListener("error", reject);
    reader.readAsDataURL(file);
  });
}

function readOriginalFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(String(reader.result || "")));
    reader.addEventListener("error", reject);
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    let resolvedSrc = String(src || "");
    try {
      const url = new URL(resolvedSrc, document.baseURI);
      resolvedSrc = url.href;
      if (["http:", "https:"].includes(url.protocol) && url.origin !== location.origin) {
        image.crossOrigin = "anonymous";
      }
    } catch {
      // data URLや一時URLはそのまま読み込む。
    }
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = resolvedSrc;
  });
}

function drawCoverImage(ctx, image, x, y, width, height, radius) {
  ctx.save();
  roundRect(ctx, x, y, width, height, radius);
  ctx.clip();
  const scale = Math.max(width / image.width, height / image.height);
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  ctx.drawImage(image, x + (width - drawWidth) / 2, y + (height - drawHeight) / 2, drawWidth, drawHeight);
  ctx.restore();
}

function drawContainImage(ctx, image, x, y, width, height) {
  const scale = Math.min(width / image.width, height / image.height);
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  ctx.drawImage(image, x + (width - drawWidth) / 2, y + (height - drawHeight) / 2, drawWidth, drawHeight);
}

function drawFashionHanakoLogoText(ctx, x, y, width, height) {
  ctx.save();
  ctx.fillStyle = "#4d3a31";
  ctx.font = "700 21px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("ファッションハナコ", x + 2, y + 28);
  ctx.strokeStyle = "rgba(169, 148, 130, 0.42)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 42);
  ctx.lineTo(x + Math.min(width - 20, 250), y + 42);
  ctx.stroke();
  ctx.font = "800 25px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("可愛さラボ", x + 2, y + 72);
  ctx.fillStyle = "#7b6658";
  ctx.font = "italic 13px Georgia, serif";
  ctx.fillText("Kawaisa Lab", x + 214, y + 72);
  ctx.restore();
}

function drawPlaceholder(ctx, label, x, y, width, height) {
  ctx.fillStyle = "#fff0f4";
  roundRect(ctx, x, y, width, height, 14);
  ctx.fill();
  ctx.fillStyle = "#a43d64";
  ctx.font = "700 22px Yu Gothic UI, Meiryo, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label, x + width / 2, y + height / 2 + 8);
  ctx.textAlign = "left";
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const chars = String(text || "").split("");
  let line = "";
  let lines = 0;
  for (const char of chars) {
    const test = line + char;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      line = char;
      lines += 1;
      if (lines >= maxLines) return;
    } else {
      line = test;
    }
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function bindRoomActions() {
  if (!roomProductSelect || !roomPostOutput) return;
  populateRoomOverseasCities();
  const roomProductUrl = document.querySelector("#roomProductUrl");
  const roomImportButton = document.querySelector("#roomImportAndGenerate");
  const roomClearButton = document.querySelector("#roomClearProductUrl");
  const importAndGenerate = () => importProductForRoom(roomProductUrl, roomImportButton);
  roomImportButton?.addEventListener("click", importAndGenerate);
  roomClearButton?.addEventListener("click", () => {
    roomProductUrl.value = "";
    showRoomImportStatus("URLをクリアしました。次の商品URLを貼り付けられます。");
    roomProductUrl.focus();
  });
  roomProductUrl?.addEventListener("paste", () => window.setTimeout(importAndGenerate, 0));
  roomProductUrl?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    importAndGenerate();
  });
  roomProductSelect.addEventListener("change", () => {
    renderRoomProductPreview();
    roomPostOutput.value = "";
    updateRoomCharacterCount();
    applyRoomImageRecommendations(getSelectedRoomProduct());
    renderRoomImagePhotoPreview();
    markRoomImagePromptStale();
    markRoomCollectionStale();
  });
  roomPostOutput.addEventListener("input", updateRoomCharacterCount);
  document.querySelector("#generateRoomPost").addEventListener("click", generateRoomPost);
  document.querySelector("#copyRoomPost").addEventListener("click", () => copyRoomText(roomPostOutput.value));
  document.querySelector("#copyOpenRoomProduct").addEventListener("click", copyAndOpenRoomProduct);
  document.querySelector("#addRoomQueue").addEventListener("click", addCurrentRoomPostToQueue);
  document.querySelector("#downloadRoomExtension").addEventListener("click", downloadRoomExtension);
  document.querySelectorAll("[data-room-image-mode]").forEach((button) => {
    button.addEventListener("click", () => setRoomImageMode(button.dataset.roomImageMode));
  });
  document.querySelector("#roomImagePose")?.addEventListener("change", markRoomImagePromptStale);
  document.querySelector("#roomImageHairStyle")?.addEventListener("change", markRoomImagePromptStale);
  document.querySelector("#roomImageMood")?.addEventListener("change", markRoomImagePromptStale);
  document.querySelector("#roomImageLocation")?.addEventListener("change", () => {
    updateRoomCityVisibility();
    markRoomImagePromptStale();
  });
  document.querySelector("#roomImageCity")?.addEventListener("change", () => {
    rememberUsedOverseasCity("room", document.querySelector("#roomImageCity")?.value);
    markRoomImagePromptStale();
  });
  document.querySelector("#generateRoomImagePrompt")?.addEventListener("click", () => generateRoomImagePrompt(false));
  document.querySelector("#copyRoomImagePrompt")?.addEventListener("click", copyRoomImagePrompt);
  document.querySelector("#openRoomSelectedAi")?.addEventListener("click", openGeminiDestination);
  document.querySelector("#openRoomImageGemini")?.addEventListener("click", openRoomImageGemini);
  document.querySelector("#generateRoomCollectionSet")?.addEventListener("click", generateRoomCollectionSet);
  document.querySelector("#copyRoomCollectionTitle")?.addEventListener("click", () => copyText(document.querySelector("#roomCollectionTitle")?.value || ""));
  document.querySelector("#copyRoomCollectionBody")?.addEventListener("click", () => copyText(document.querySelector("#roomCollectionBody")?.value || ""));
  document.querySelector("#copyRoomCollectionCoverPrompt")?.addEventListener("click", () => copyText(document.querySelector("#roomCollectionCoverPrompt")?.value || ""));
  document.querySelector("#copyRoomCollectionAiPrompt")?.addEventListener("click", () => copyText(document.querySelector("#roomCollectionAiPrompt")?.value || ""));
  document.querySelector("#copyRoomCollectionAll")?.addEventListener("click", copyRoomCollectionAll);
  document.querySelector("#openRoomCollectionAi")?.addEventListener("click", openRoomCollectionAi);
  document.querySelector("#roomCollectionTheme")?.addEventListener("change", markRoomCollectionStale);
  document.querySelector("#roomCollectionTone")?.addEventListener("change", markRoomCollectionStale);
  document.querySelector("#roomImagePhotoPreview")?.addEventListener("click", (event) => {
    if (event.target.closest("#roomChoosePhoto")) {
      activateView("brief");
      window.setTimeout(() => document.querySelector("#homePhotoLibraryTitle")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    }
  });
  applyRoomImageRecommendations(getSelectedRoomProduct());
  renderRoomImagePhotoPreview();
}

async function importProductForRoom(urlInput, button) {
  const url = normalizeRakutenImportUrl(urlInput?.value.trim());
  if (!url) {
    showRoomImportStatus("楽天ROOMまたは楽天市場の商品URLを入力してください", true);
    urlInput?.focus();
    return;
  }
  if (urlInput && urlInput.value.trim() !== url) urlInput.value = url;
  if (!cloudSync.configured) return showRoomImportStatus("先にクラウド同期を設定してください", true);
  if (!cloudSync.signedIn) return showRoomImportStatus("画面上部の「同期」からログインしてください", true);

  const originalLabel = button?.textContent || "投稿・画像を作る";
  if (button) {
    button.disabled = true;
    button.textContent = "読込中...";
  }
  showRoomImportStatus("商品情報を読み込んでいます...");
  try {
    let usedFallback = false;
    let imported;
    try {
      imported = normalizeCoordinateImportedProduct(await fetchRakutenProduct(url), url);
    } catch (error) {
      if (!isRakutenQuotaError(error) && !isRakutenImportNetworkError(error)) throw error;
      usedFallback = true;
      imported = buildRoomImportFallbackProduct(url, error);
      showRoomImportStatus(isRakutenQuotaError(error)
        ? "楽天APIの取得上限に当たったため、URLから仮登録して作成します..."
        : "商品取得サーバーに接続できないため、URLから仮登録して作成します...");
    }
    if (isDefiniteTravelProduct(imported, url)) throw new Error("ROOM投稿では楽天市場のファッション商品URLを入力してください");
    let product = findExistingProductForRoomImport(imported, url);
    if (product) {
      Object.assign(product, {
        name: imported.name || product.name,
        url,
        image: imported.image || product.image,
        details: { ...(product.details || {}), ...(imported.details || {}) },
        category: imported.category || product.category,
        price: imported.price || product.price,
        hook: imported.hook || product.hook,
        roomExplicitOverride: true,
      });
      product = enrichProductForOps(product);
      const index = state.products.findIndex((item) => item.id === product.id);
      if (index >= 0) state.products[index] = product;
    } else {
      product = enrichProductForOps({
        id: createId(),
        name: imported.name || "楽天の商品",
        url,
        image: imported.image || "",
        details: imported.details || {},
        category: imported.category || "その他",
        price: imported.price || "",
        hook: imported.hook || "リンク先で詳細を確認したい、気になる楽天アイテム",
        roomExplicitOverride: true,
      });
      state.products.unshift(product);
    }
    saveState();
    renderProducts();
    renderProductOptions();
    renderRoomProductOptions();
    renderCoordinateOptions();
    renderAngleOptions();
    roomProductSelect.value = product.id;
    renderRoomProductPreview();
    applyRoomImageRecommendations(product);
    renderRoomImagePhotoPreview();
    generateRoomPost();
    await generateRoomImagePrompt(true);
    showRoomImportStatus(usedFallback
      ? `取得上限のため仮情報で「${product.name}」のROOM文と画像プロンプトを作りました。あとで再読込すると商品名や画像を更新できます。`
      : `「${product.name}」のROOM文と画像プロンプトを作りました`);
    showToast(usedFallback ? "仮情報でROOM投稿を作りました" : "URLからROOM投稿と画像プロンプトを作りました");
  } catch (error) {
    showRoomImportStatus(error.message || "商品情報を読み込めませんでした", true);
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = originalLabel;
    }
  }
}

async function importProductForSocial(urlInput, button) {
  const url = normalizeRakutenImportUrl(urlInput?.value.trim());
  if (!url) {
    showSocialImportStatus("楽天ROOM、楽天市場、楽天トラベルの商品URLを入力してください", true);
    urlInput?.focus();
    return;
  }
  if (urlInput && urlInput.value.trim() !== url) urlInput.value = url;
  if (!cloudSync.configured) return showSocialImportStatus("先にクラウド同期を設定してください", true);
  if (!cloudSync.signedIn) return showSocialImportStatus("画面上部の「同期」からログインしてください", true);

  const originalLabel = button?.textContent || "SNS投稿を作る";
  if (button) {
    button.disabled = true;
    button.textContent = "読込中...";
  }
  showSocialImportStatus("商品情報を読み込んでいます...");
  try {
    let usedFallback = false;
    let imported;
    try {
      imported = normalizeSocialImportedProduct(await fetchRakutenProduct(url), url);
    } catch (error) {
      if (!isRakutenQuotaError(error) && !isRakutenImportNetworkError(error)) throw error;
      usedFallback = true;
      imported = normalizeSocialImportedProduct(buildRoomImportFallbackProduct(url, error), url);
      showSocialImportStatus(isRakutenQuotaError(error)
        ? "楽天APIの取得上限に当たったため、URLから仮登録してSNS投稿を作ります..."
        : "商品取得サーバーに接続できないため、URLから仮登録してSNS投稿を作ります...");
    }
    if (isDefiniteTravelProduct(imported, url) && !isExplicitRakutenTravelUrl(url)) {
      throw new Error("SNS投稿で旅行内容を作る場合は、楽天トラベルのURLを入力してください");
    }
    let product = findExistingProductForRoomImport(imported, url);
    if (product) {
      Object.assign(product, {
        name: imported.name || product.name,
        url,
        image: imported.image || product.image,
        details: { ...(product.details || {}), ...(imported.details || {}) },
        category: imported.category || product.category,
        price: imported.price || product.price,
        hook: imported.hook || product.hook,
        socialExplicitOverride: true,
      });
      product = enrichProductForOps(product);
      const index = state.products.findIndex((item) => item.id === product.id);
      if (index >= 0) state.products[index] = product;
    } else {
      product = enrichProductForOps({
        id: createId(),
        name: imported.name || "楽天の商品",
        url,
        image: imported.image || "",
        details: imported.details || {},
        category: imported.category || "その他",
        price: imported.price || "",
        hook: imported.hook || (imported.category === "ホテル・旅行" ? "予約前に条件を確認したい楽天トラベル候補" : "SNSで紹介しやすい、気になる楽天アイテム"),
        socialExplicitOverride: true,
      });
      state.products.unshift(product);
    }
    saveState();
    renderProducts();
    renderProductOptions();
    renderRoomProductOptions();
    renderCoordinateOptions();
    renderAngleOptions();
    selectedProduct.value = product.id;
    applyRecommendedSnsDefaults(product, false);
    renderSocialGeminiProductPreview();
    generateEditorialPost(false);
    showSocialImportStatus(usedFallback
      ? `取得上限のため仮情報で「${product.name}」のSNS投稿と画像プロンプトを作りました。あとで再読込すると商品名や画像を更新できます。`
      : `「${product.name}」のSNS投稿と画像プロンプトを作りました`);
    showToast(product.category === "ホテル・旅行"
      ? "楽天トラベル向けSNS投稿を作りました"
      : usedFallback ? "仮情報でSNS投稿を作りました" : "URLからSNS投稿を作りました");
  } catch (error) {
    showSocialImportStatus(error.message || "商品情報を読み込めませんでした", true);
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = originalLabel;
    }
  }
}

function normalizeSocialImportedProduct(imported, originalUrl) {
  const product = normalizeCoordinateImportedProduct(imported, originalUrl);
  if (!isExplicitRakutenTravelUrl(originalUrl)) return product;
  const text = `${product.name || ""} ${product.hook || ""} ${product.details?.location || ""}`.trim();
  const fallbackName = deriveRakutenTravelFallbackName(originalUrl);
  return {
    ...product,
    name: product.name && product.name !== "楽天ROOMの商品" ? product.name : fallbackName,
    url: originalUrl,
    sourceUrl: product.sourceUrl || originalUrl,
    resolvedUrl: product.resolvedUrl || originalUrl,
    category: "ホテル・旅行",
    kind: "travel",
    price: product.price || "料金は日程・プランで変動",
    hook: product.hook && !/商品情報の取得上限/.test(product.hook)
      ? product.hook
      : "写真の可愛さだけでなく、立地・客室・料金を予約前に確認したい楽天トラベル候補",
    details: {
      ...(product.details || {}),
      source: product.details?.source || "rakuten-travel-url",
      location: product.details?.location || extractTravelLocationHint(text) || "アクセスは楽天トラベルの予約画面で確認",
      importType: "rakuten-travel",
    },
  };
}

function isRakutenQuotaError(error) {
  const message = String(error?.message || error || "").toLowerCase();
  return error?.syncCode === "SYNC_HTTP_429" || /quota|exceeded|too many|rate.?limit|上限|制限|\b429\b/.test(message);
}

function isRakutenImportNetworkError(error) {
  const message = String(error?.message || error || "").toLowerCase();
  const code = String(error?.syncCode || error?.code || "").toLowerCase();
  return /failed to fetch|network|cors|blocked|unreachable|timeout|timed out|接続でき|通信|タイムアウト/.test(message)
    || /sync_(cors|timeout|fetch|network)/.test(code);
}

function buildRoomImportFallbackProduct(url, error) {
  const urlText = String(url || "");
  if (isExplicitRakutenTravelUrl(urlText)) {
    return {
      name: deriveRakutenTravelFallbackName(urlText),
      url: urlText,
      sourceUrl: urlText,
      resolvedUrl: urlText,
      image: "",
      category: "ホテル・旅行",
      kind: "travel",
      price: "料金は日程・プランで変動",
      hook: "写真映え、アクセス、客室、料金を予約前に確認したい楽天トラベル候補",
      details: {
        source: "rakuten-travel-url-fallback",
        importWarning: String(error?.message || "Rakuten API quota exceeded"),
        location: extractTravelLocationHint(urlText) || "アクセスは楽天トラベルの予約画面で確認",
        importType: "rakuten-travel",
      },
    };
  }
  const roomMatch = urlText.match(/room\.rakuten\.co\.jp\/([^/?#]+)\/(?:items\/)?([^/?#]+)/i);
  const itemMatch = parseRakutenItemCodeFromUrl(urlText);
  const label = roomMatch?.[2] || itemMatch.itemCode || "楽天ROOMの商品";
  const fallbackName = label === "楽天ROOMの商品" ? label : `楽天ROOMの商品 ${label}`;
  return {
    name: fallbackName,
    url: urlText,
    sourceUrl: urlText,
    resolvedUrl: urlText,
    image: "",
    category: "その他",
    price: "",
    hook: "商品情報の取得上限中でも、先にROOM投稿文と画像プロンプトを準備できます",
    details: {
      source: "room-url-fallback",
      importWarning: String(error?.message || "Rakuten API quota exceeded"),
      roomUser: roomMatch?.[1] || "",
      roomItemId: roomMatch?.[2] || "",
      shopCode: itemMatch.shopCode || "",
      itemCode: itemMatch.itemCode || "",
    },
  };
}

function deriveRakutenTravelFallbackName(value) {
  try {
    const url = new URL(String(value || ""));
    const parts = url.pathname.split("/").filter(Boolean);
    const last = parts.at(-1) || parts.at(-2) || "";
    const readable = decodeURIComponent(last)
      .replace(/\.(html?|php)$/i, "")
      .replace(/[-_]+/g, " ")
      .trim();
    if (readable && !/^\d+$/.test(readable)) return `楽天トラベル候補 ${readable}`;
  } catch {
    // generic label below
  }
  return "楽天トラベルの宿候補";
}

function extractTravelLocationHint(value) {
  const text = String(value || "");
  const match = text.match(/(東京|大阪|京都|神戸|横浜|札幌|函館|仙台|金沢|名古屋|軽井沢|箱根|熱海|伊豆|鎌倉|日光|長野|飛騨|高山|広島|宮島|福岡|長崎|熊本|鹿児島|沖縄|那覇|石垣|宮古島|ハワイ|ソウル|釜山|台北|バンコク|パリ|ロンドン|ローマ|ミラノ|ニューヨーク)/);
  return match?.[1] || "";
}

function findExistingProductForRoomImport(imported, originalUrl) {
  const enrichedImported = enrichProductForOps({
    id: "room-import-check",
    name: imported?.name || "",
    url: originalUrl || imported?.sourceUrl || imported?.resolvedUrl || "",
    image: imported?.image || "",
    details: imported?.details || {},
    category: imported?.category || "",
    price: imported?.price || "",
    hook: imported?.hook || "",
  });
  const urlKeys = new Set([originalUrl, imported?.sourceUrl, imported?.resolvedUrl, imported?.url]
    .filter(Boolean)
    .map(normalizeComparableUrl));
  const canonical = enrichedImported.ops?.canonicalProductId || "";
  const importedName = normalizeComparableProductName(imported?.name || "");
  return (state.products || []).find((item) => {
    const enriched = enrichProductForOps(item);
    const itemUrls = [item.url, item.sourceUrl, item.ops?.normalizedUrl, enriched.ops?.normalizedUrl]
      .filter(Boolean)
      .map(normalizeComparableUrl);
    if (itemUrls.some((itemUrl) => urlKeys.has(itemUrl))) return true;
    if (canonical && enriched.ops?.canonicalProductId === canonical) return true;
    return importedName && normalizeComparableProductName(item.name) === importedName;
  }) || null;
}

function showRoomImportStatus(message, isError = false) {
  const status = document.querySelector("#roomImportStatus");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("error", isError);
}

function showSocialImportStatus(message, isError = false) {
  const status = document.querySelector("#socialImportStatus");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("error", isError);
}

function renderRoomProductOptions() {
  if (!roomProductSelect) return;
  const previous = roomProductSelect.value;
  roomProductSelect.innerHTML = "";
  state.products.filter((product) => product.category !== "ホテル・旅行").forEach((product) => {
    const option = document.createElement("option");
    option.value = product.id;
    option.textContent = `${product.name} / ${product.category}`;
    roomProductSelect.appendChild(option);
  });
  if ([...roomProductSelect.options].some((option) => option.value === previous)) roomProductSelect.value = previous;
  renderRoomProductPreview();
}

function renderRoomProductPreview() {
  const target = document.querySelector("#roomProductPreview");
  if (!target) return;
  const product = getSelectedRoomProduct();
  if (!product) {
    target.innerHTML = `<p class="muted">ROOMへ投稿できる商品がありません。商品パイプラインへ登録してください。</p>`;
    return;
  }
  const facts = [product.category, product.price, product.details?.brand, product.details?.material].filter(Boolean);
  target.innerHTML = `
    ${product.image ? `<img src="${escapeHtml(product.image)}" alt="">` : `<div class="room-preview-placeholder">R</div>`}
    <div>
      <strong>${escapeHtml(product.name)}</strong>
      <p>${escapeHtml(product.hook || "推しポイント未設定")}</p>
      <div class="product-meta">${facts.map((fact) => `<span class="tag">${escapeHtml(fact)}</span>`).join("")}</div>
    </div>
  `;
}

function getSelectedRoomProduct() {
  return state.products.find((product) => product.id === roomProductSelect?.value) || state.products.find((product) => product.category !== "ホテル・旅行") || null;
}

function getRoomOverseasCities() {
  return [
    ["パリ", "エッフェル塔"], ["ロンドン", "ビッグ・ベン"], ["ニューヨーク", "ブルックリン橋"],
    ["ローマ", "コロッセオ"], ["ミラノ", "ドゥオーモ"], ["ベネチア", "運河とゴンドラ"],
    ["フィレンツェ", "サンタ・マリア・デル・フィオーレ大聖堂"], ["バルセロナ", "サグラダ・ファミリア"],
    ["マドリード", "マヨール広場"], ["リスボン", "黄色い路面電車"], ["アムステルダム", "運河沿いの街並み"],
    ["コペンハーゲン", "ニューハウン"], ["ウィーン", "シェーンブルン宮殿"], ["プラハ", "カレル橋"],
    ["ブダペスト", "国会議事堂"], ["アテネ", "アクロポリス"], ["イスタンブール", "ガラタ塔とボスポラス海峡"],
    ["ドバイ", "ブルジュ・ハリファ"], ["マラケシュ", "クトゥビーヤ・モスク"], ["シンガポール", "マリーナベイ"],
    ["ソウル", "Nソウルタワー"], ["台北", "台北101"], ["バンコク", "ワット・アルン"],
    ["ハノイ", "ホアンキエム湖"], ["ホーチミン", "中央郵便局"], ["シドニー", "オペラハウス"],
    ["メルボルン", "フリンダース・ストリート駅"], ["ホノルル", "ダイヤモンドヘッド"],
    ["ロサンゼルス", "ハリウッドサインとヤシ並木"], ["サンフランシスコ", "ゴールデンゲートブリッジ"],
    ["ブリュッセル", "グランプラス"], ["ストックホルム", "市庁舎と水辺の街並み"],
    ["オスロ", "オペラハウス"], ["ヘルシンキ", "ヘルシンキ大聖堂"],
    ["チューリッヒ", "リマト川と旧市街"], ["ジュネーブ", "大噴水"],
    ["ミュンヘン", "マリエン広場"], ["ベルリン", "ブランデンブルク門"],
    ["エディンバラ", "エディンバラ城"], ["ダブリン", "ハーフペニー橋"],
    ["ドゥブロヴニク", "城壁とアドリア海"], ["サントリーニ", "青いドームと白い街並み"],
    ["カイロ", "ギザのピラミッド"], ["ケープタウン", "テーブルマウンテン"],
    ["リオデジャネイロ", "コルコバードの丘"], ["ブエノスアイレス", "カミニート"],
    ["メキシコシティ", "ベジャス・アルテス宮殿"], ["バンクーバー", "カナダプレイスと山並み"],
    ["ケベックシティ", "シャトー・フロンテナック"], ["オークランド", "スカイタワー"],
    ["レイキャビク", "ハットルグリムス教会"], ["タリン", "塔の広場と旧市街"],
    ["リガ", "ブラックヘッド会館"], ["ビリニュス", "ゲディミナス塔"],
    ["ワルシャワ", "旧市街広場"], ["クラクフ", "ヴァヴェル城"],
    ["ザルツブルク", "ホーエンザルツブルク城"], ["インスブルック", "黄金の小屋根とアルプス"],
    ["ルツェルン", "カペル橋"], ["ベルン", "時計塔と旧市街"],
    ["リヨン", "フルヴィエール大聖堂"], ["ニース", "プロムナード・デ・ザングレ"],
    ["マルセイユ", "旧港"], ["ボルドー", "ブルス広場と水鏡"],
    ["セビリア", "スペイン広場"], ["グラナダ", "アルハンブラ宮殿"],
    ["バレンシア", "芸術科学都市"], ["ポルト", "ドン・ルイス1世橋"],
    ["ナポリ", "ナポリ湾とヴェスヴィオ山"], ["ボローニャ", "二本の塔"],
    ["スプリト", "ディオクレティアヌス宮殿"], ["リュブリャナ", "三本橋とリュブリャニツァ川"],
    ["ブラチスラバ", "ブラチスラバ城"], ["ソフィア", "アレクサンドル・ネフスキー大聖堂"],
    ["ブカレスト", "ルーマニア国立アテネ音楽堂"], ["ベオグラード", "要塞とドナウ川"],
    ["サラエボ", "ラテン橋"], ["スコピエ", "石橋"],
    ["トビリシ", "ナリカラ要塞と旧市街"], ["エレバン", "カスカードとアララト山"],
    ["ドーハ", "イスラム美術館と海岸線"], ["アブダビ", "シェイク・ザイード・グランド・モスク"],
    ["マスカット", "スルタン・カブース・グランド・モスク"], ["アンマン", "アンマン城塞"],
    ["ムンバイ", "インド門"], ["ジャイプール", "風の宮殿"],
    ["ニューデリー", "インド門と並木道"], ["クアラルンプール", "ペトロナスツインタワー"],
    ["ペナン", "ジョージタウンの街並み"], ["香港", "ビクトリア・ハーバー"],
    ["マカオ", "聖ポール天主堂跡"], ["上海", "外灘と浦東の街並み"],
    ["北京", "故宮の城門"], ["ウブド", "棚田と緑の小道"],
    ["クイーンズタウン", "ワカティプ湖とリマーカブルズ山脈"], ["トロント", "CNタワー"],
    ["モントリオール", "ノートルダム大聖堂と旧市街"], ["シカゴ", "クラウド・ゲートと高層街"],
    ["マイアミ", "サウスビーチのアールデコ街"], ["カルタヘナ", "カラフルな旧市街と時計塔"],
    ["マチュピチュ", "マチュピチュ遺跡"], ["クスコ", "クスコ旧市街"],
    ["ナスカ", "ナスカの地上絵"], ["イグアス", "イグアスの滝"],
    ["イースター島", "モアイ像"], ["テオティワカン", "太陽のピラミッド"],
    ["チチェン・イッツァ", "ククルカン神殿"], ["グアナファト", "カラフルな歴史地区"],
    ["アンティグア・グアテマラ", "石畳の旧市街と火山"], ["ハバナ", "オールド・ハバナ"],
    ["トリニダー", "キューバのコロニアルな街並み"], ["オウロ・プレット", "バロック教会と坂道"],
    ["サルバドール・デ・バイーア", "ペロウリーニョ地区"], ["バルパライソ", "丘の街とカラフルな家並み"],
    ["キト", "キト旧市街"], ["ガラパゴス", "溶岩海岸と青い海"],
    ["カッパドキア", "奇岩群と熱気球"], ["パムッカレ", "白い石灰棚"],
    ["エフェソス", "古代都市の大劇場"], ["ペトラ", "エル・ハズネ"],
    ["ワディ・ラム", "赤い砂漠と岩山"], ["エルサレム", "旧市街の石畳"],
    ["メンフィス", "ピラミッド地帯"], ["ルクソール", "カルナック神殿"],
    ["アブ・シンベル", "大神殿"], ["ラリベラ", "岩窟教会群"],
    ["ザンジバル", "ストーンタウン"], ["ラバト", "ウダイヤのカスバ"],
    ["フェズ", "迷路のような旧市街"], ["アイト・ベン・ハドゥ", "土の要塞集落"],
    ["チュニス", "メディナの路地"], ["カルタゴ", "古代カルタゴ遺跡"],
    ["アルベロベッロ", "トゥルッリの家並み"], ["マテーラ", "サッシの洞窟住居"],
    ["シエナ", "カンポ広場"], ["ピサ", "ピサの斜塔"],
    ["サン・ジミニャーノ", "中世の塔の街"], ["アッシジ", "サン・フランチェスコ聖堂"],
    ["モン・サン・ミシェル", "海に浮かぶ修道院"], ["ヴェルサイユ", "ヴェルサイユ宮殿"],
    ["ロワール渓谷", "古城と川沿いの風景"], ["ブルージュ", "運河と中世の街並み"],
    ["バース", "ローマ浴場とジョージアン建築"], ["ストーンヘンジ", "巨石遺跡"],
    ["オックスフォード", "ブレナム宮殿"], ["ポツダム", "サンスーシ宮殿"],
    ["レーゲンスブルク", "石橋と旧市街"], ["ホイアン", "ランタンの旧市街"],
    ["アンコール", "アンコール・ワット"], ["ルアンパバーン", "寺院とメコン川の街並み"],
    ["ロフォーテン諸島", "赤い漁村と切り立つフィヨルド"],
    ["フェロー諸島", "草屋根の村と断崖の海岸線"],
    ["スヴァールバル諸島", "氷河と北極の山並み"],
    ["セニャ島", "尖った山とフィヨルドの絶景道路"],
    ["ガイランゲルフィヨルド", "深い青のフィヨルドと滝"],
    ["トロムソ", "北極圏の街並みとオーロラの空"],
    ["サーレマー島", "風車と静かなバルト海の景色"],
    ["スカイ島", "オールドマン・オブ・ストーの岩山"],
    ["コッツウォルズ", "蜂蜜色の石造りの村"],
    ["ハルシュタット", "湖畔の村とアルプスの山影"],
    ["ドロミテ", "トレ・チーメの岩峰と高原"],
    ["ラウターブルンネン", "滝の谷とアルプスの村"],
    ["ツェルマット", "マッターホルンと山小屋の景色"],
    ["シャモニー", "モンブランと山岳リゾートの街並み"],
    ["アヌシー", "透明な湖と運河の旧市街"],
    ["エズ村", "地中海を見下ろす石造りの村"],
    ["チンクエテッレ", "崖沿いのカラフルな村"],
    ["アマルフィ海岸", "断崖の街並みと青い海"],
    ["プローチダ島", "パステル色の港町"],
    ["ラヴェッロ", "海を見下ろす庭園と石畳"],
    ["メテオラ", "奇岩の上の修道院群"],
    ["ミロス島", "白い岩肌とエーゲ海の青"],
    ["ザキントス島", "ナヴァイオビーチの白い断崖"],
    ["プリトヴィツェ湖群", "湖と滝が連なる森"],
    ["ブレッド湖", "湖上の教会と山並み"],
    ["コトル湾", "山に囲まれた入り江と旧市街"],
    ["モスタル", "石橋とエメラルド色の川"],
    ["シギショアラ", "丘の上の中世旧市街"],
    ["チヴィタ・ディ・バーニョレージョ", "天空に浮かぶ石の村"],
    ["ロンダ", "断崖の橋と白い街並み"],
    ["セテニル・デ・ラス・ボデガス", "岩に包まれた白い家並み"],
    ["フリヒリアナ", "白壁の村と花の小道"],
    ["ラゴス", "ポンタ・ダ・ピエダーデの海岸線"],
    ["シントラ", "霧の森とペーナ宮殿"],
    ["マデイラ島", "断崖とレヴァダの緑道"],
    ["アゾレス諸島", "火口湖と緑の丘"],
    ["サハラ砂漠", "砂丘と星空のキャンプ"],
    ["シェフシャウエン", "青い迷路の旧市街"],
    ["シワ・オアシス", "砂漠のオアシスと塩湖"],
    ["ソコトラ島", "竜血樹と白い砂浜"],
    ["バガン", "朝霧に浮かぶ仏塔群"],
    ["インレー湖", "水上集落と山並み"],
    ["九寨溝", "五彩の湖と森の渓谷"],
    ["張家界", "天に伸びる奇岩の峰"],
    ["桂林", "カルスト山水と漓江の景色"],
    ["サパ", "棚田と霧の山岳村"],
    ["エルニド", "石灰岩の島々とラグーン"],
    ["コロン島", "透明な湖と切り立つ岩山"],
    ["ラジャアンパット", "小島が浮かぶターコイズの海"],
    ["ワカチナ", "砂丘に囲まれたオアシス"],
    ["ファラサン諸島", "珊瑚礁と白砂の静かな島影"],
    ["ダナキル低地", "硫黄泉と塩の大地"],
    ["シミエン山地", "断崖と雲海の高原"],
    ["エルタ・アレ", "赤く光る溶岩湖"],
    ["ナミブ砂漠", "赤い砂丘とデッドフレイ"],
    ["スケルトン海岸", "霧に包まれた荒野と大西洋"],
    ["オカバンゴ・デルタ", "水路と草原が広がる湿地"],
    ["バザルート諸島", "砂丘とターコイズブルーの海"],
    ["キリマンジャロ山麓", "雪を抱く山とサバンナ"],
    ["セーシェル・ラディーグ島", "花崗岩と透明な海岸"],
    ["マダガスカル・バオバブ街道", "夕焼けに立つバオバブ並木"],
    ["レユニオン島", "火山と緑の渓谷"],
    ["ヨルダン・ダナ自然保護区", "砂岩の谷と山岳の小道"],
    ["オマーン・ワヒバ砂漠", "金色の砂丘とベドウィンの道"],
    ["ムサンダム半島", "アラビアのフィヨルドと青い入り江"],
    ["スコータイ", "蓮池と古代寺院の遺跡"],
    ["カオソック", "石灰岩の湖と熱帯雨林"],
    ["ニンビン", "水田と奇岩の川景色"],
    ["フォンニャ", "洞窟と深い緑の国立公園"],
    ["ムーカンチャイ", "曲線を描く黄金の棚田"],
    ["シーパンドン", "メコン川に浮かぶ小島群"],
    ["カンポット", "川沿いの町とボコール山"],
    ["シキホール島", "白砂の海と静かな森"],
    ["シアルガオ島", "ラグーンと椰子の道"],
    ["バタン諸島", "草原の丘と断崖の海"],
    ["ニセコ", "羊蹄山と白樺の高原"],
    ["礼文島", "花の丘と北の海岸線"],
    ["竹富島", "白砂の道と赤瓦の集落"],
    ["屋久島", "苔の森と深い渓谷"],
    ["隠岐諸島", "断崖の海岸と牧草地"],
    ["小笠原諸島", "濃い青の海と亜熱帯の森"],
    ["済州島・城山日出峰", "海に立つ火山の峰"],
    ["青海湖", "高原の湖と菜の花畑"],
    ["敦煌・鳴沙山", "砂丘と月牙泉"],
    ["カシュガル", "バザールと天山山脈の気配"],
    ["フンザ渓谷", "雪山と石造りの村"],
    ["ラダック", "月面のような谷と白い僧院"],
    ["スピティ渓谷", "荒野の山道とチベット寺院"],
    ["ポカラ", "フェワ湖とアンナプルナの山影"],
    ["ムスタン", "赤い崖と天空の村"],
    ["ブータン・パロ", "谷に浮かぶタクツァン僧院"],
    ["ギリ・トラワンガン", "珊瑚の海と夕暮れの小道"],
    ["コモド島", "ピンクビーチと乾いた丘"],
    ["フローレス島", "三色湖と火山の村"],
    ["タスマニア・フレシネ", "ワイングラスベイと白い砂浜"],
    ["ロード・ハウ島", "双峰の山と透明なラグーン"],
    ["クック諸島・アイツタキ", "環礁のラグーンと小島"],
    ["タヒチ・モーレア島", "緑の山と青い湾"],
    ["フィジー・ヤサワ諸島", "遠浅の海と白砂の島"],
    ["ニューカレドニア・イルデパン", "天然プールと南洋杉"],
    ["ボラボラ島", "オテマヌ山と水上ヴィラのラグーン"],
    ["モルディブ・バア環礁", "白砂の島と透明なターコイズラグーン"],
    ["セーシェル・プララン島", "椰子の森とアンス・ラジオの白浜"],
    ["ギリシャ・ナクソス島", "白い路地とエーゲ海の港町"],
    ["イタリア・ポジターノ", "断崖に重なるパステル色の街並み"],
    ["フランス・コルマール", "花飾りの木組み家と運河"],
    ["スイス・グリンデルワルト", "アイガー北壁と牧草地の村"],
    ["オーストリア・ザンクト・ギルゲン", "湖畔の町とアルプスの山影"],
    ["ノルウェー・レーヌ", "赤い漁師小屋と尖った山並み"],
    ["アイスランド・ヴィーク", "黒砂海岸とレイニスドランガルの岩柱"],
    ["グリーンランド・イルリサット", "氷山が浮かぶフィヨルド"],
    ["カナダ・バンフ", "ルイーズ湖とロッキー山脈"],
    ["アメリカ・セドナ", "赤い岩山と砂漠の光"],
    ["アメリカ・アンテロープキャニオン", "光が差し込む砂岩の渓谷"],
    ["チリ・トーレス・デル・パイネ", "尖塔の山と氷河湖"],
    ["ボリビア・ウユニ塩湖", "空を映す塩の鏡"],
    ["アルゼンチン・エルチャルテン", "フィッツロイ山とパタゴニアの小道"],
    ["タンザニア・ザンジバル北部", "白砂のビーチとインド洋の青"],
    ["ケニア・ラamu島", "スワヒリ建築の路地と海辺の町"],
    ["ウズベキスタン・サマルカンド", "青いタイルのレギスタン広場"],
    ["ブラジル・レンソイス・マラニャンセス", "白い砂丘に雨季の青い湖が連なる景観"],
    ["ブラジル・シャパーダ・ジアマンチーナ", "テーブルマウンテンと深い渓谷を望む高原"],
    ["コロンビア・カーニョ・クリスタレス", "赤や黄に色づく水草が透ける五色の川"],
    ["コロンビア・グアタペ", "巨大な一枚岩と無数の入り江を望む展望景観"],
    ["コロンビア・タタコア砂漠", "赤い迷路状の大地と灰色の荒野"],
    ["チリ・マーブルカテドラル", "青い湖水が削った大理石の洞窟と岩柱"],
    ["チリ・サラール・デ・タラ", "高地の塩原と奇岩とフラミンゴの湖"],
    ["アルゼンチン・ウマワカ渓谷", "七色の山肌とアンデスの小さな集落"],
    ["アルゼンチン・ペリト・モレノ氷河", "青い氷壁を安全な遊歩道から望む景観"],
    ["アルゼンチン・カタマルカ高原", "軽石の白い巨岩と赤い火山が広がる高地砂漠"],
    ["アメリカ・ホワイトサンズ", "純白の石膏砂丘と淡い青空"],
    ["アメリカ・ブライスキャニオン", "オレンジ色の尖塔群を望む高原の展望地"],
    ["アメリカ・モニュメントバレー", "赤いメサと長い砂漠道が続く西部景観"],
    ["アメリカ・イエローストーン", "虹色のグランド・プリズマティック・スプリング"],
    ["アメリカ・ボンネビル塩原", "白い塩の平原と遠い山並みが作るミニマルな景色"],
    ["カナダ・アブラハム湖", "透明な氷に白い気泡が重なる冬の湖面"],
    ["カナダ・ドラムヘラー", "フードゥー奇岩と縞模様の荒野"],
    ["メキシコ・ラス・コロラダス", "ピンク色の塩湖と白い塩の岸辺"],
    ["スペイン・バルデナス・レアレス", "乾いた台地に立つカスティルデティエラの奇岩"],
    ["スペイン・ラス・メドゥラス", "赤い岩峰と栗林が残る古代鉱山景観"],
    ["フランス・エトルタ", "白い断崖のアーチとノルマンディーの海"],
    ["フランス・ロカマドゥール", "断崖に重なる石造りの巡礼都市"],
    ["フランス・ヴェルドン渓谷", "石灰岩の峡谷とターコイズ色の川"],
    ["北アイルランド・ジャイアンツコーズウェイ", "六角形の玄武岩柱と荒い海岸線"],
    ["スコットランド・スタファ島", "フィンガルの洞窟へ続く玄武岩の海岸"],
    ["モンテネグロ・ドゥルミトル", "黒い湖と険しい石灰岩峰を望む山岳景観"],
    ["アルバニア・テス", "石造りの山村とアルバニア・アルプスの谷"],
    ["スロベニア・シュコツィアン洞窟", "巨大な地下渓谷を安全な展望路から望む景観"],
    ["ジョージア・ウシュグリ", "中世の防衛塔とコーカサスの雪山"],
    ["トルコ・サルダ湖", "白い鉱物質の岸辺と鮮やかな青い湖"],
    ["イラン・ホルムズ島", "赤土の谷と虹色の地層が続く海岸"],
    ["イラン・ゲシュム島", "星の谷の風食奇岩と砂色の峡谷"],
    ["イラン・カンドヴァン", "岩山をくり抜いた円錐形の住居群"],
    ["サウジアラビア・アルウラ", "砂岩の巨岩とナバテア遺跡が並ぶ砂漠"],
    ["カザフスタン・チャリンキャニオン", "赤い岩塔が連なる城の谷の遊歩道"],
    ["カザフスタン・コルサイ湖群", "針葉樹と天山山脈を映す青緑の湖"],
    ["キルギス・ソンクル湖", "高原湖とユルトと遠い雪山"],
    ["キルギス・スカスカ渓谷", "赤と黄の地層が作る童話のような奇岩"],
    ["タジキスタン・セブンレイクス", "色の異なる七つの山上湖と岩山"],
    ["モンゴル・ホンゴル砂丘", "歌う砂丘と草原とラクダの隊列"],
    ["中国・元陽棚田", "雲海と朝日を映す幾何学的な棚田"],
    ["中国・張掖丹霞", "赤や橙の縞模様が連なる虹色の山肌"],
    ["アルジェリア・タッシリ・ナジェール", "砂岩の岩塔と天然アーチが続くサハラの台地"],
    ["チャド・エネディ山地", "巨大な砂岩アーチと奇岩が立つ砂漠"],
    ["タンザニア・ナトロン湖", "赤く染まる浅い湖と塩の模様"],
    ["ボツワナ・マカディカディ塩湖", "白い塩原と孤立したバオバブの島"],
    ["マダガスカル・ツィンギー", "針のような石灰岩の森を望む安全な展望路"],
    ["マダガスカル・イサロ", "砂岩の峡谷と天然プールのオアシス"],
    ["モーリシャス・シャマレル", "七色の大地と熱帯の緑"],
    ["カーボベルデ・サントアンタン島", "鋭い火山峰と段々畑が落ち込む緑の谷"],
  ];
}

function populateRoomOverseasCities() {
  const select = document.querySelector("#roomImageCity");
  if (!select || select.options.length) return;
  getRoomOverseasCities().forEach(([city, landmark]) => {
    const option = document.createElement("option");
    option.value = city;
    option.textContent = `${city}（${landmark}）`;
    option.dataset.landmark = landmark;
    select.appendChild(option);
  });
}

function updateRoomCityVisibility() {
  const isOverseas = document.querySelector("#roomImageLocation")?.value === "overseas";
  const field = document.querySelector("#roomImageCityField");
  if (field) field.hidden = !isOverseas;
}

function chooseRandomRoomOverseasCity() {
  return chooseBalancedOverseasCity("room");
}

function getOverseasCityDeckStorageKeys(deckName) {
  return {
    storageKey: `hanako-${deckName}-overseas-city-deck`,
    globalLastKey: "hanako-overseas-city-global-last",
  };
}

function rememberUsedOverseasCity(deckName, city) {
  const selected = String(city || "").trim();
  const cities = getRoomOverseasCities().map(([name]) => name);
  if (!selected || !cities.includes(selected)) return;
  const { storageKey, globalLastKey } = getOverseasCityDeckStorageKeys(deckName);
  const validCities = new Set(cities);
  let deckState = { remaining: [], last: "" };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    const remaining = saved.total === cities.length && Array.isArray(saved.remaining)
      ? saved.remaining.filter((name, index, items) => validCities.has(name) && items.indexOf(name) === index && name !== selected)
      : shuffleCityDeck(cities.filter((name) => name !== selected));
    deckState = { remaining, last: selected, total: cities.length };
    localStorage.setItem(storageKey, JSON.stringify(deckState));
    localStorage.setItem(globalLastKey, selected);
  } catch {
    deckState.last = selected;
  }
  lastBalancedOverseasCity = selected;
}

function chooseBalancedOverseasCity(deckName) {
  const cities = getRoomOverseasCities().map(([city]) => city);
  const { storageKey, globalLastKey } = getOverseasCityDeckStorageKeys(deckName);
  const validCities = new Set(cities);
  let globalLast = lastBalancedOverseasCity;
  let deckState = { remaining: [], last: "" };
  try {
    const savedGlobalLast = localStorage.getItem(globalLastKey) || "";
    if (validCities.has(savedGlobalLast)) globalLast = savedGlobalLast;
  } catch {
    globalLast = lastBalancedOverseasCity;
  }
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    const remaining = saved.total === cities.length && Array.isArray(saved.remaining)
      ? saved.remaining.filter((city, index, items) => validCities.has(city) && items.indexOf(city) === index)
      : [];
    deckState = { remaining, last: validCities.has(saved.last) ? saved.last : "" };
  } catch {
    deckState = { remaining: [], last: "" };
  }
  if (!deckState.remaining.length) {
    deckState.remaining = shuffleCityDeck([...cities]);
  }
  const blockedCities = new Set([deckState.last, globalLast].filter(Boolean));
  if (deckState.remaining.length > 1 && blockedCities.has(deckState.remaining[0])) {
    const swapIndex = deckState.remaining.findIndex((city) => !blockedCities.has(city));
    if (swapIndex > 0) {
      [deckState.remaining[0], deckState.remaining[swapIndex]] = [deckState.remaining[swapIndex], deckState.remaining[0]];
    }
  }
  if (deckState.remaining.length === 1 && blockedCities.has(deckState.remaining[0]) && cities.length > 1) {
    deckState.remaining = shuffleCityDeck(cities.filter((city) => !blockedCities.has(city)));
    if (!deckState.remaining.length) deckState.remaining = shuffleCityDeck([...cities]);
  }
  const selected = deckState.remaining.shift() || cities[0] || "パリ";
  deckState.last = selected;
  deckState.total = cities.length;
  lastBalancedOverseasCity = selected;
  try {
    localStorage.setItem(storageKey, JSON.stringify(deckState));
    localStorage.setItem(globalLastKey, selected);
  } catch {
    // 保存できない環境でも、その回のランダム選択は続行する。
  }
  return selected;
}

function shuffleCityDeck(cities) {
  for (let index = cities.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [cities[index], cities[randomIndex]] = [cities[randomIndex], cities[index]];
  }
  return cities;
}

function setRoomImageMode(mode) {
  const value = mode === "collection" ? "collection" : "normal";
  const input = document.querySelector("#roomImageType");
  if (input) input.value = value;
  document.querySelectorAll("[data-room-image-mode]").forEach((button) => {
    const selected = button.dataset.roomImageMode === value;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  applyRoomImageRecommendations(getSelectedRoomProduct());
  markRoomImagePromptStale();
}

function applyRoomImageRecommendations(product) {
  if (!product) return;
  const mode = document.querySelector("#roomImageType")?.value || "normal";
  const pose = chooseRandomRoomImagePose(product, mode);
  const hairStyle = chooseRandomRoomImageHairStyle(pose);
  const mood = "ブランド広告のような洗練";
  const poseSelect = document.querySelector("#roomImagePose");
  const hairSelect = document.querySelector("#roomImageHairStyle");
  const moodSelect = document.querySelector("#roomImageMood");
  const locationSelect = document.querySelector("#roomImageLocation");
  const citySelect = document.querySelector("#roomImageCity");
  const location = mode === "collection" ? "my-room" : "overseas";
  const city = mode === "collection"
    ? citySelect?.value || "パリ"
    : chooseRandomRoomOverseasCity();
  if (poseSelect) poseSelect.value = pose;
  if (hairSelect) hairSelect.value = hairStyle;
  if (moodSelect) moodSelect.value = mood;
  if (locationSelect) locationSelect.value = location;
  if (citySelect) citySelect.value = city;
  updateRoomCityVisibility();
  const label = document.querySelector("#roomImageRecommendation");
  const locationLabel = location === "overseas" ? `海外・${city}` : "自分のへや";
  if (label) label.textContent = `${product.category}に合わせて「${pose}」×「${hairStyle}」×「${mood}」×「${locationLabel}」をランダム設定しました。`;
}

function chooseRandomRoomImagePose(product, mode = "normal") {
  const options = getSelectOptions("#roomImagePose");
  const category = product?.category || "";
  const preferred = mode === "collection"
    ? ["ブランド広告のような静かな正面立ち", "片手を軽く上げた雑誌風ポーズ", "頬に片手を添えて少し首をかしげる可愛いポーズ", "横向きでシルエットを見せるポーズ", "ショーウィンドウ前の洗練スナップ"]
    : {
      バッグ: ["バッグを抱えて小さく振り向くきゅんポーズ", "バッグを自然に持って振り向く", "商品へ目線を向けた斜め立ち", "カフェ前で片手を添える上品ポーズ"],
      シューズ: ["椅子に浅く座って足元を見せる", "階段や街角で重心をきれいに見せる立ち姿", "歩き出す瞬間の自然なスナップ"],
      アクセサリー: ["頬に片手を添えて少し首をかしげる可愛いポーズ", "小物を胸元で見せる広告風ポーズ", "片手を髪に添えた大人ガーリーポーズ", "商品へ目線を向けた斜め立ち"],
      ワンピース: ["両手で小さなハートを作る本当に可愛いポーズ", "ブランド広告のような静かな正面立ち", "歩き出す瞬間の自然なスナップ", "スカートや裾をふわっと見せるポーズ"],
      スカート: ["袖口をつまんで照れ笑いする守りたくなるポーズ", "スカートや裾をふわっと見せるポーズ", "片足を少し前に出したきれいめ立ち", "階段や街角で重心をきれいに見せる立ち姿"],
      パンツ: ["片手を前に差し出すスパイダーマン風ファッションポーズ", "片足を少し前に出したきれいめ立ち", "横向きでシルエットを見せるポーズ", "歩き出す瞬間の自然なスナップ"],
      アウター: ["低めにしゃがんで片手を伸ばすヒーロー風ポーズ", "商品へ目線を向けた斜め立ち", "ショーウィンドウ前の洗練スナップ", "バッグを自然に持って振り向く"],
      トップス: ["片手を前に差し出すスパイダーマン風ファッションポーズ", "袖口をつまんで照れ笑いする守りたくなるポーズ", "片手を髪に添えた大人ガーリーポーズ", "商品へ目線を向けた斜め立ち", "小物を胸元で見せる広告風ポーズ"],
    }[category] || options;
  const pool = preferred.filter((pose) => options.includes(pose));
  return pickRandomOption(pool.length ? pool : options, "全身が見える自然な立ち姿");
}

function chooseRandomRoomImageHairStyle(pose = "") {
  const options = getSelectOptions("#roomImageHairStyle");
  const poseText = String(pose);
  const avoid = [];
  if (/髪に添え|胸元|小物/.test(poseText)) avoid.push("上品なおだんごヘア", "低めポニーテール");
  if (/振り向く|横向き|歩き出す/.test(poseText)) avoid.push("上品なおだんごヘア");
  if (/椅子|足元|階段/.test(poseText)) avoid.push("ゆるい三つ編みアレンジ");
  const pool = options.filter((hairStyle) => hairStyle
    && hairStyle !== "元写真の髪型を保つ"
    && !avoid.includes(hairStyle));
  return pickRandomOption(pool.length ? pool : options, "元写真の髪型を保つ");
}

function getSelectOptions(selector) {
  const select = document.querySelector(selector);
  return select ? [...select.options].map((option) => option.value || option.textContent).filter(Boolean) : [];
}

function pickRandomOption(options, fallback) {
  return options[Math.floor(Math.random() * options.length)] || fallback;
}

function buildRoomPoseHairNaturalInstruction(pose, hairStyle) {
  const notes = [
    `【ポーズと髪型の自然さ】`,
    `・指定ポーズ「${pose}」と髪型「${hairStyle}」を、実際の人物写真として自然に見える範囲で合わせる`,
    "・髪は重力、肩、首、手の位置に自然に沿わせる。髪だけが宙に浮いたり、服や手に溶け込んだりしない",
    "・手、指、髪、耳、マスクの境界をはっきり分ける。手が髪を貫通したり、指が増えたり、髪飾りのように変形しない",
    "・写真を見た人がAI生成だと気づくような過剰なツヤ、左右非対称すぎる髪量、不自然な毛束、硬いポーズを避ける",
  ];
  if (/髪に添え|胸元|小物/.test(pose)) {
    notes.push("・手を髪に添える場合は、指先を髪の表面へ軽く置くだけにし、髪を握り込ませない。まとめ髪なら顔まわりの後れ毛に軽く触れる程度にする");
  }
  if (/振り向く|横向き|歩き出す/.test(pose)) {
    notes.push("・動きのあるポーズでは、髪の流れを体の向きと風に合わせる。後頭部や肩の髪が急に切れたり、左右で別の髪型にならないようにする");
  }
  if (/椅子|足元|階段/.test(pose)) {
    notes.push("・座る、足元を見せる、階段のポーズでは、髪が顔と首に自然に落ちるようにし、足元や商品を隠す長い毛束を作らない");
  }
  if (/おだんご|ポニーテール|三つ編み|まとめ髪/.test(hairStyle)) {
    notes.push("・まとめ髪は後頭部の位置、結び目、後れ毛を自然にし、頭から浮いた飾りのように見せない");
  }
  if (/スパイダーマン|ヒーロー/.test(pose)) {
    notes.push("・ヒーロー風ポーズはファッション広告として上品に抑える。極端なジャンプ、壁に張り付く動き、指が増える手の形、商品が隠れる激しいアクションは禁止");
    notes.push("・片手を前に出す場合も、手は自然な遠近感で小さめにし、服の形、バッグ、靴、顔、マスクが見える全身バランスを保つ");
  }
  return notes.join("\n");
}

function renderRoomImagePhotoPreview() {
  const target = document.querySelector("#roomImagePhotoPreview");
  if (!target) return;
  const photo = getSelectedCoordinatePhoto();
  if (!photo) {
    target.innerHTML = `<div><strong>本人写真が未選択です</strong><small>ホーム画面で全身写真を保存して選んでください。</small></div><button id="roomChoosePhoto" type="button">写真を選ぶ</button>`;
    return;
  }
  const src = getCoordinatePhotoDisplaySrc(photo);
  target.innerHTML = `${src ? `<img src="${escapeHtml(src)}" alt="今回使う本人写真">` : `<div class="coord-photo-thumb-empty">PHOTO</div>`}<div><strong>コーデと共通の本人写真</strong><small>${escapeHtml(photo.name || "選択中の写真")}を使います</small></div><button id="roomChoosePhoto" type="button">変更</button>`;
}

function markRoomImagePromptStale() {
  roomReferenceBoardDataUrl = "";
  roomReferenceBoardHasPerson = false;
  const status = document.querySelector("#roomImagePromptStatus");
  if (status) status.textContent = "設定を変更しました";
}

async function generateRoomImagePrompt(quiet = false) {
  const product = getSelectedRoomProduct();
  if (!product) return showToast("先に商品を選んでください");
  const roomLocation = document.querySelector("#roomImageLocation")?.value || "overseas";
  const roomCity = document.querySelector("#roomImageCity")?.value || "";
  if (roomLocation === "overseas") rememberUsedOverseasCity("room", roomCity);
  const warnings = [];
  let personPhotoUrl = "";
  let personPhotoSource = "";
  let boardReady = false;
  try {
    personPhotoUrl = await ensureSelectedCoordinatePhotoUrl();
    if (!personPhotoUrl) warnings.push("本人写真が未選択");
    personPhotoSource = await loadCoordinatePhotoPreview(getSelectedCoordinatePhoto());
  } catch {
    warnings.push("本人写真の更新待ち");
  }
  const mode = document.querySelector("#roomImageType")?.value || "normal";
  prepareRoomHanakoTeacher(product, mode);
  try {
    await drawRoomReferenceBoard(product, mode, personPhotoSource || personPhotoUrl);
    boardReady = Boolean(roomReferenceBoardDataUrl);
    if (getSelectedCoordinatePhoto() && !roomReferenceBoardHasPerson) warnings.push("本人写真をボードへ反映できませんでした");
  } catch {
    roomReferenceBoardDataUrl = "";
    roomReferenceBoardHasPerson = false;
    warnings.push("参照画像ボードを再作成してください");
  }
  if (!product.image) warnings.push("商品画像が未登録");
  const prompt = buildCurrentRoomImagePrompt(product, mode, personPhotoUrl);
  const output = document.querySelector("#roomImagePrompt");
  if (output) output.value = prompt;
  const status = document.querySelector("#roomImagePromptStatus");
  const baseStatus = mode === "collection" ? "コレクション表紙用" : "通常投稿用";
  if (status) status.textContent = warnings.length ? `${baseStatus}・画像要確認` : baseStatus;
  renderRoomImagePhotoPreview();
  if (!quiet) showToast(boardReady ? "ROOM画像プロンプトを作りました" : "プロンプトを作りました。参照画像を確認してください");
  return prompt;
}

function buildCurrentRoomImagePrompt(product = getSelectedRoomProduct(), mode = document.querySelector("#roomImageType")?.value || "normal", personPhotoUrl = "") {
  if (!product) return "";
  return adaptPromptToSelectedAi(buildRoomImagePrompt({
    product,
    personPhotoUrl,
    mode,
    pose: document.querySelector("#roomImagePose")?.value || "全身が見える自然な立ち姿",
    hairStyle: document.querySelector("#roomImageHairStyle")?.value || "元写真の髪型を保つ",
    mood: document.querySelector("#roomImageMood")?.value || "ブランド広告のような洗練",
    location: document.querySelector("#roomImageLocation")?.value || (mode === "collection" ? "my-room" : "overseas"),
    city: document.querySelector("#roomImageCity")?.value || "パリ",
  }));
}

function extractRoomProductColorChoices(product) {
  const details = product?.details || {};
  const text = [
    product?.name,
    product?.category,
    product?.hook,
    details.color,
    details.colors,
    details.variation,
    details.variations,
    details.description,
    details.caption,
    details.itemCaption,
    details.catchcopy,
  ].filter(Boolean).join(" ");
  const colorDefinitions = [
    { label: "アイボリー", pattern: /アイボリー|オフホワイト|オフ白|生成り|エクリュ|クリーム|ivory|ecru|cream/i, score: 96 },
    { label: "ベージュ", pattern: /ベージュ|グレージュ|モカ|ライトベージュ|beige|greige|mocha/i, score: 94 },
    { label: "ピンク", pattern: /ピンク|ローズ|サクラ|桜|コーラル|pink|rose|coral/i, score: 93 },
    { label: "ラベンダー", pattern: /ラベンダー|ライラック|パープル|紫|lavender|lilac|purple/i, score: 92 },
    { label: "ミント", pattern: /ミント|ライトグリーン|グリーン|緑|カーキ|mint|green|khaki/i, score: 89 },
    { label: "ブルー", pattern: /ブルー|水色|サックス|ライトブルー|青|blue|sax/i, score: 88 },
    { label: "ホワイト", pattern: /ホワイト|白|white/i, score: 86 },
    { label: "ブラウン", pattern: /ブラウン|茶|キャメル|camel|brown/i, score: 82 },
    { label: "レッド", pattern: /レッド|赤|ボルドー|ワイン|red|bordeaux|wine/i, score: 80 },
    { label: "イエロー", pattern: /イエロー|黄色|マスタード|yellow|mustard/i, score: 78 },
    { label: "グレー", pattern: /グレー|ライトグレー|灰|gray|grey/i, score: 72 },
    { label: "ネイビー", pattern: /ネイビー|紺|navy/i, score: 66 },
    { label: "ブラック", pattern: /ブラック|黒|black/i, score: 58 },
  ];
  const found = colorDefinitions
    .filter((color) => color.pattern.test(text))
    .map((color) => ({ ...color }));
  const unique = [];
  for (const color of found) {
    if (!unique.some((item) => item.label === color.label)) unique.push(color);
  }
  if (unique.length <= 1) return unique;
  const category = String(product?.category || "");
  return unique
    .map((color) => {
      let score = color.score;
      if (/トップス|ワンピース|アウター|フォーマル|浴衣/.test(category) && /アイボリー|ベージュ|ピンク|ラベンダー|ブルー|ホワイト/.test(color.label)) score += 8;
      if (/バッグ|シューズ|アクセサリー|帽子|ファッション小物/.test(category) && /ピンク|ベージュ|ブラウン|ホワイト|アイボリー/.test(color.label)) score += 7;
      if (/水着|水際|リゾート/.test(category) && /ホワイト|ブルー|ミント|アイボリー/.test(color.label)) score += 9;
      if (color.label === "ブラック") score -= 18;
      if (color.label === "ネイビー") score -= 8;
      return { ...color, score };
    })
    .sort((a, b) => b.score - a.score);
}

function buildRoomProductColorInstruction(product) {
  const choices = extractRoomProductColorChoices(product);
  if (!choices.length) {
    return `【商品の色選び】
・商品画像から確認できる主役商品の色をそのまま使う
・参照画像内に複数の色サンプル、色違い、カラーチップ、色名が見える場合は、その中から一番写真映えする色を選ぶ
・複数カラー展開が見える場合は、黒や暗色へ自動で寄せず、顔映り、写真映え、ブランド広告としての見え方が一番よい色を選ぶ
・ブラック、ネイビー、濃いグレーなどの暗色は、商品がその色しか確認できない場合、または暗色が明らかに一番映える場合だけ使う
・商品ページや参照画像に存在しない色を新しく作らない`;
  }
  const selected = choices[0].label;
  const labels = choices.map((color) => color.label).join(" / ");
  const blackRule = choices.length >= 2 && choices.some((color) => color.label === "ブラック")
    ? "・ブラックは候補色の一つにあっても、今回の推奨色ではない限り選ばない。黒しか確認できない場合だけブラックを使う"
    : "・商品に黒以外の映える色がある場合は、その色を優先する";
  return `【商品の色選び・最優先】
・商品に複数カラーがある場合、黒へ自動で寄せない
・確認できた候補色: ${labels}
・今回の画像で主役商品に使う推奨カラー: ${selected}
・主役商品は必ず「${selected}」系の色で作る。別カラー、黒、濃色へ勝手に変更しない
${blackRule}
・参照画像内の色サンプルや色違い一覧に、上の候補色以外の映える色が明確に写っている場合は、商品に存在する色の範囲で最も写真映えする色を選び、黒や暗色を安易に選ばない
・推奨カラーは、顔映り、写真映え、ハナコらしい大人ガーリー感、背景との相性を優先して選んだ色として扱う
・商品ページや参照画像に存在しない色は作らない。候補色が読み取れない場合だけ、PRODUCT欄の商品画像の色をそのまま使う`;
}

function prepareRoomHanakoTeacher(product, mode = "normal") {
  if (mode === "collection") {
    currentRoomHanakoComment = "";
    return null;
  }
  const candidates = hanakoTeacherGuides.filter((guide) => guide.id !== currentRoomHanakoTeacher?.id);
  currentRoomHanakoTeacher = candidates[Math.floor(Math.random() * candidates.length)] || hanakoTeacherGuides[0];
  currentRoomHanakoComment = chooseRoomHanakoComment(product, true);
  return currentRoomHanakoTeacher;
}

function chooseRoomHanakoComment(product, force = false) {
  if (!force && currentRoomHanakoComment) return currentRoomHanakoComment;
  const text = `${product?.name || ""} ${product?.hook || ""} ${product?.category || ""} ${product?.details?.color || ""} ${product?.details?.material || ""}`;
  const categoryComments = {
    トップス: [
      "袖と首元、ここを見れば失敗しにくいわ。",
      "上半身が主役。下は静かに支えなさい。",
      "顔まわりが沈む色なら、可愛くても惜しいわ。",
      "甘いトップスほど、ボトムは大人に戻して。",
      "丈が長すぎると全部ぼやける。重心を見て。",
      "一枚で盛れるなら、小物は欲張らないで。",
    ],
    ワンピース: [
      "ワンピは楽だけど、丈と靴で差が出るわ。",
      "一枚で決まる服ほど、小物は静かに。",
      "甘さが強い日は、バッグで大人に戻して。",
      "ウエスト位置を見て。可愛いだけでは惜しいの。",
      "羽織りまで考えたら、出番がちゃんと増えるわ。",
      "柄が主役なら、色を増やさないで。",
    ],
    アウター: [
      "羽織りは隠す服じゃない。縦線づくりよ。",
      "肩の落ち方を見て。高見えはそこに出るわ。",
      "中まで盛ると重い。主役は一つで十分。",
      "脱いだ後のコーデまで考えて選びなさい。",
      "長め丈なら、小物は小さく締めて。",
      "防寒だけで終わる服は、少しもったいないわ。",
    ],
    スカート: [
      "揺れ感が主役。トップスはすっきりさせて。",
      "柄スカートなら、上は休ませるのが正解。",
      "腰位置がぼやけると、全部惜しく見えるわ。",
      "甘いスカートほど、靴は大人に。",
      "丈の終わりを見て。靴とのつながりが命よ。",
      "ふんわりは一か所。盛りすぎると幼くなるわ。",
    ],
    パンツ: [
      "直線が入ると、甘さはちゃんと整うわ。",
      "落ち感を隠さないで。そこが高見えポイントよ。",
      "丈が合わないパンツは、どんな可愛さも負けるわ。",
      "足もとまで色をつなぐと、すらっと見える。",
      "太めなら上は軽く。上下ゆるゆるは危険よ。",
      "楽なのにきれい、この両立を見なさい。",
    ],
    バッグ: [
      "バッグは穴埋めじゃない。配色の仕上げよ。",
      "持ち手まで見て。高見えは細部に出るわ。",
      "服が甘い日は、バッグで少し締めなさい。",
      "差し色は一つ。バッグなら失敗しにくいわ。",
      "大きさで全身の重心が変わるの、忘れないで。",
      "主役服を邪魔しない形なら勝ちよ。",
    ],
    シューズ: [
      "靴でコーデの性格は決まるわ。",
      "歩けない可愛さは、結局出番が減るのよ。",
      "つま先の形を見て。大人っぽさはそこで変わる。",
      "靴だけ重いと、全身まで沈むわ。",
      "バッグと色をつなぐと、急にまとまる。",
      "足もとを甘くするなら、服は少し引いて。",
    ],
    アクセサリー: [
      "きらめきは一か所。全部光らせないで。",
      "顔まわりへ視線を上げる、小さな仕事役よ。",
      "主役服の日は、アクセは囁くくらいでいいわ。",
      "大ぶりを選ぶなら、ほかは静かに。",
      "金具の色をそろえるだけで高見えするわ。",
      "足し算じゃなく、視線の案内役として選んで。",
    ],
    ルームウェア: [
      "部屋着こそ清潔感。だらしなさは可愛さの敵よ。",
      "楽さだけで選ぶと、写真で一気に生活感が出るわ。",
      "柔らか素材なら、色は整えて上品に。",
    ],
    "水着・水際": [
      "露出よりバランス。羽織りまで考えて正解よ。",
      "水際は色が命。顔映りまで見て選びなさい。",
      "リゾート感は盛っていい。でも小物は整理して。",
    ],
  };
  const contextual = [];
  if (/シアー|透け|レース|チュール/.test(text)) contextual.push("透け感は味方。でもインナー確認を忘れないで。");
  if (/リボン|フリル|パール/.test(text)) contextual.push("甘い飾りがある日は、ほかを静かに。");
  if (/黒|ブラック|ネイビー/.test(text)) contextual.push("濃色は重くしない。どこかに抜けを作って。");
  if (/白|アイボリー|ベージュ|淡色/.test(text)) contextual.push("淡色は輪郭が大事。小物で少し締めて。");
  if (/セール|OFF|クーポン|割引/.test(text)) contextual.push("安さより出番。三回着る絵が浮かべば買いよ。");
  if (/洗える|ウォッシャブル|接触冷感|撥水/.test(text)) contextual.push("機能がある服は強い。見た目まで妥協しないで。");
  const common = [
    "かわいいは足し算じゃない。見せ場を一つに。",
    "主役を決めて。全部目立つと全部ぼやけるわ。",
    "買う前に、手持ち服との相性を一つ想像して。",
    "写真映えだけでなく、出番の多さまで見なさい。",
    "高見えは色数とサイズ感。値段より先にそこよ。",
    "迷ったら、顔映りと丈感。この二つを確認して。",
  ];
  const options = [...new Set([...contextual, ...(categoryComments[product?.category] || []), ...common])];
  const candidates = options.filter((comment) => !recentRoomHanakoComments.includes(comment));
  currentRoomHanakoComment = candidates[Math.floor(Math.random() * candidates.length)] || options[0];
  recentRoomHanakoComments = [currentRoomHanakoComment, ...recentRoomHanakoComments].slice(0, 16);
  return currentRoomHanakoComment;
}

function buildRoomHanakoTeacherInstruction(mode) {
  if (mode === "collection") return `【ハナコ先生】
・コレクション表紙にはハナコ先生のアイコン、吹き出し、ハナコ先生のひとこと、先生コメント、辛口コメントを入れない
・表紙は本人、商品、コレクション名、ブランド感だけで見せる。解説キャラクターやコメント欄を足さない`;
  const teacher = currentRoomHanakoTeacher || hanakoTeacherGuides[0];
  const comment = currentRoomHanakoComment || "主役を決めて。全部目立つと全部ぼやけるわ。";
  return `【ハナコ先生の辛口ひとこと・通常投稿だけ必須】
・参照画像ボードのTEACHER欄にある「${teacher.name}」を、完成画像へ小さな丸い先生アイコンとして入れる
・先生は商品や本人とは別の解説キャラクター。実写人物をもう一人追加しない
・先生アイコンは画像の左下の安全な余白へ、画像幅の12〜16%程度の小さめサイズで置く。右下や中央には置かない
・先生アイコンの上に、白地または半透明アイボリー地、くすみピンク線の小さな吹き出しを1個だけ付ける。横並びにせず、上が吹き出し、下が先生アイコンの縦配置にする
・吹き出しの見出しは必ず「ハナコ先生のひとこと」
・吹き出し本文は必ず「${comment}」をそのまま使う。言い換え、追加、要約、語尾変更をしない
・本文は商品に合わせた愛のある辛口コメントとして扱う。購入前に見るべきポイントが短く伝わるようにする
・先生アイコンと吹き出しは画面左下にまとめ、主役商品、本人の顔、手書き一言、署名ロゴ、ロケーション表記に重ねない。左下に商品がある場合は、左下の端から少し内側または少し上へ逃がして邪魔にならないようにする
・吹き出しは最大2行、文字は濃いブラウンで読みやすく。文字切れ、造語、意味不明な語、三点リーダー省略は禁止
・全体の世界観はブランド広告のように上品に保つ。派手な漫画吹き出し、大きな装飾、強い影、原色、巨大な先生は禁止
・商品を売るためのメインコピーは別にあるので、先生コメントは小さく効く補足に留める`;
}

function getRoomBuyReasonCategory(product) {
  const categoryAliases = {
    ニット: "トップス",
    カーディガン: "アウター",
    オールインワン: "ワンピース",
    セットアップ: "ワンピース",
    デニム: "パンツ",
    ヘアアクセサリー: "アクセサリー",
    腕時計: "アクセサリー",
    "ストール・マフラー": "ファッション小物",
    ベルト: "ファッション小物",
    サングラス: "ファッション小物",
    財布: "ファッション小物",
    傘: "ファッション小物",
    レッグウェア: "ファッション小物",
    レインウェア: "アウター",
  };
  return categoryAliases[product?.category] || product?.category || "ファッション";
}

function buildRoomBuyReasonKit(product) {
  const text = `${product?.name || ""} ${product?.hook || ""} ${product?.category || ""} ${product?.details?.material || ""} ${product?.details?.color || ""}`;
  const category = getRoomBuyReasonCategory(product);
  const tagByCategory = {
    トップス: ["華奢見え", "顔まわり明るく", "着回しOK", "二の腕すっきり"],
    ワンピース: ["1枚で完成", "写真映え", "上品見え", "朝ラク"],
    アウター: ["気温差OK", "縦ライン", "着回しOK", "軽やか"],
    スカート: ["揺れ感", "腰高見え", "甘さ調整", "大人可愛い"],
    パンツ: ["脚すっきり", "動きやすい", "大人見え", "甘さ引き算"],
    バッグ: ["高見え", "差し色", "収納力", "抜け感"],
    靴: ["歩きやすい", "脚長見え", "きれいめ", "軽い足もと"],
    アクセサリー: ["顔まわり華やか", "上品な光", "盛りすぎない", "小さく効く"],
    ファッション小物: ["小物で高見え", "抜け感", "差し色", "使い回し"],
  };
  const contextualTags = [];
  if (/二の腕|袖|半袖|ノースリーブ|フレンチスリーブ/.test(text)) contextualTags.push("二の腕すっきり");
  if (/シアー|透け|レース|チュール/.test(text)) contextualTags.push("抜け感");
  if (/洗える|ウォッシャブル|手洗い/.test(text)) contextualTags.push("洗える");
  if (/接触冷感|冷感|涼|クール/.test(text)) contextualTags.push("涼しげ");
  if (/撥水|雨|レイン/.test(text)) contextualTags.push("雨の日OK");
  if (/リボン|フリル|パール|ハート/.test(text)) contextualTags.push("大人可愛い");
  if (/SALE|セール|OFF|クーポン|値下げ|%/.test(text)) contextualTags.push("お得感");
  if (/UV|紫外線/.test(text)) contextualTags.push("UV対策");
  if (/ストレッチ|伸縮/.test(text)) contextualTags.push("動きやすい");
  const tags = [...new Set([...contextualTags, ...(tagByCategory[category] || []), "高見え", "写真映え", "着回しOK"])].slice(0, 3);
  const beforeAfterByCategory = {
    トップス: ["上半身がぼんやり", "顔まわりすっきり"],
    ワンピース: ["朝コーデに迷う", "1枚で完成"],
    アウター: ["気温差で迷う", "羽織りで解決"],
    スカート: ["甘さが散らかる", "揺れ感を主役に"],
    パンツ: ["甘さが残りすぎる", "直線で大人見え"],
    バッグ: ["全身が締まらない", "小物で高見え"],
    靴: ["足もとが重い", "軽くきれいめ"],
    アクセサリー: ["顔まわりが寂しい", "小さな光で上品"],
    ファッション小物: ["いつもの服が普通", "小物で印象アップ"],
  };
  let beforeAfter = beforeAfterByCategory[category] || ["何を足すか迷う", "可愛く整う"];
  if (/SALE|セール|OFF|クーポン|値下げ|%/.test(text)) beforeAfter = ["迷って後回し", "今チェック"];
  if (/接触冷感|冷感|涼|クール/.test(text)) beforeAfter = ["暑さで迷う", "涼しげに整う"];
  if (/撥水|雨|レイン/.test(text)) beforeAfter = ["雨の日に困る", "天気も味方に"];
  if (/二の腕|袖|半袖|ノースリーブ|フレンチスリーブ/.test(text)) beforeAfter = ["腕まわりが気になる", "袖でさりげなく"];
  return { tags, before: beforeAfter[0], after: beforeAfter[1] };
}

function buildRoomBuyReasonInstruction(product, mode) {
  if (mode === "collection") return `【買う理由ミニタグ＋Before→After】
・コレクション表紙には売れるミニタグ、買う理由ミニタグ、Before→After解決メモ、EDITOR'S NOTEを入れない
・タグ、チップ、比較メモ、課題解決シール、購入理由メモは作らない。表紙はコレクション名とブランド感だけで見せる`;
  const kit = buildRoomBuyReasonKit(product);
  return `【買う理由ミニタグ＋Before→After解決・通常投稿だけ必須】
・参照画像ボード右上のEDITOR'S NOTE欄を、完成画像でも右上の余白へ一回り小さめの編集メモとして入れる
・EDITOR'S NOTE欄のデザインを参考に、枠の中がほとんど透明な薄い紙カード、細いピンクベージュ罫線、小さな英字見出し、3つの短いタグ、Before→Afterの1行メモでまとめる
・配置は右上を基本にする。画面右上の空気感に沿わせ、中央や左下へ置かない。顔、主役商品、手書き一言に重なる場合だけ右上から少し内側へ逃がす
・タグやBefore→Afterを別々のシールとして散らばらせない。必ず1つの小さな編集メモ群に収める
・タグ文言は必ず「${kit.tags.join("」「")}」を使う。別タグ、誇大表現、価格、数字、ランキングは足さない
・タグは丸いステッカーではなく、細い下線付きの小さなテキストチップにする。低彩度ピンク、アイボリー、モカブラウンで、ブランド広告の編集メモのように控えめにする
・参照画像ボードのBEFORE → AFTER行を、完成画像へ小さな課題解決メモとして入れる
・文言は必ず「${kit.before} → ${kit.after}」。言い換え、造語、長文化、三点リーダー省略は禁止
・Before→Afterは押し売りではなく、買う理由が一瞬で伝わるファッション解決メモとして扱う
・EDITOR'S NOTE全体は、手書き一言より小さく、ハナコ先生の吹き出しよりさらに控えめにする
・カードの背景は白ベタではなく、写真の色が透けるアイボリーまたは淡いローズグレー。枠の中はほとんど透明で、透明度10〜20%くらいにする。文字だけ近くで読めて、遠目では写真になじむ程度にする
・文字は読める濃さを保つが、太字の広告見出しにしない。強い影、太枠、蛍光色、バナー風、セール札風、白い大きな箱は禁止
・主役商品、本人の顔、手書き一言、署名ロゴ、ロケーション表記、ハナコ先生の顔、ハナコ先生の吹き出し本文を隠さない
・商品と無関係な効果、体型変化の断定、医療的表現、未確認の使用体験は入れない
・全体の雰囲気は洗練されたファッション誌の小さな注釈。主張しない半透明の編集メモにする。派手なシール、強い影、原色、巨大ラベル、アプリUI風のボタンは禁止`;
}

function buildRoomEditorialSellingInstruction(product, mode) {
  if (mode === "collection") return "";
  const category = getRoomBuyReasonCategory(product);
  const productFocus = {
    トップス: "顔まわり、袖、肩線、素材感が一目で分かる上半身の見せ場",
    ワンピース: "全身の縦ライン、丈感、1枚で決まる雰囲気",
    アウター: "羽織った時の軽さ、横から見た落ち感、温度調整できる感じ",
    スカート: "揺れ感、腰位置、裾の広がり、トップスとの甘さ調整",
    パンツ: "脚のライン、落ち感、足もとの抜け、動きやすさ",
    バッグ: "バッグの形、持ち手、サイズ感、コーデ全体を締める役割",
    靴: "つま先、甲、ヒールやソール、足もとが軽く見えるバランス",
    アクセサリー: "顔まわりに効く小さな光、盛りすぎない上品さ",
    ファッション小物: "いつもの服に足した時の印象変化と使いやすさ",
  };
  return `【売れる雑誌広告レイアウト・通常投稿だけ必須】
・完成画像は「商品が欲しくなる1枚のファッション広告」として設計する。情報を足すより、視線の流れをきれいに作る
・視線の順番は必ず「主役商品 → メイン手書き一言 → 右上の小さなEDITOR'S NOTE → ハナコ先生 → 小さな署名ロゴ」にする
・主役商品と本人の着用イメージを画像の70%以上の主役にする。文字や装飾を合計20%以内に抑え、残りは余白と空気感に使う
・${category}なので、特に「${productFocus[category] || "商品らしい形、色、素材感"}」が伝わる構図にする
・買う理由ミニタグとBefore→AfterはEDITOR'S NOTEの中にまとめ、散らばらせない。シールを何枚も貼ったように見せない
・ハナコ先生のひとことは、商品を買う前に背中を押す小さな専門家コメントとして扱う。メインコピーより大きくしない
・署名ロゴは左上の余白へ小さく、ロケーション表記は右下へ小さく。どちらもブランド広告のクレジットのように静かに入れる
・背景はブランド広告のような自然光、浅い奥行き、やわらかい影、低彩度の上品な色で整える
・可愛さは、原色や大きなハートではなく、余白、素材感、薄ピンクの細線、手書き下線、少量のきらめきで出す
・安っぽく見えるので、セールチラシ風、太い縁取り文字、巨大ステッカー、過剰な吹き出し、ネオン色、広告バナー、過密な説明文、同じ装飾の連打は禁止
・画像を遠目で見た時に主役商品が先に目に入り、近くで見た時に「買う理由」が読める密度にする
・保存したくなる1枚にするため、商品説明ではなく「この商品で何が解決するか」が直感的に伝わるようにする`;
}

function buildRoomKawaiiPoint(product) {
  const text = `${product?.name || ""} ${product?.category || ""} ${product?.hook || ""} ${product?.details?.brand || ""} ${product?.details?.material || ""} ${product?.details?.color || ""}`;
  let score = 78 + (hashText(text) % 9);
  const bonuses = [
    [/リボン|フリル|レース|パール|ビジュー|花柄|刺繍|チュール|シフォン/, 6],
    [/サテン|光沢|シアー|透け|ラメ|キラ|ふわふわ|もちもち/, 5],
    [/ピンク|ローズ|ラベンダー|アイボリー|ホワイト|ベージュ|ミント|ブルー/, 4],
    [/高見え|きれいめ|大人可愛い|ガーリー|フェミニン|上品/, 5],
    [/ワンピース|スカート|ブラウス|カーディガン|バッグ|アクセサリー|浴衣/, 3],
    [/通勤|デート|旅行|カフェ|お呼ばれ|フォーマル/, 2],
    [/SALE|セール|OFF|クーポン|値下げ|限定/i, 1],
  ];
  bonuses.forEach(([pattern, value]) => {
    if (pattern.test(text)) score += value;
  });
  if (/ブラック|黒|ネイビー|チャコール/.test(text)) score -= 2;
  score = Math.max(78, Math.min(99, score));
  const label = score >= 94 ? "ときめき強め" : score >= 89 ? "写真映え" : score >= 84 ? "毎日可愛い" : "さりげなく可愛い";
  return { score, label };
}

function buildRoomKawaiiPointInstruction(kawaiiPoint, mode, location) {
  if (mode === "collection") return `【可愛さポイント】
・コレクション表紙には可愛さポイント、ファッションポイント、点数、pt表示、スコア表示を入れない
・右下や端にもポイント表示を置かない。表紙の余白はブランド感とコレクション名を引き立てるために使う`;
  const position = location === "overseas"
    ? "右下のロケーション表記のすぐ上"
    : "右下の安全な余白";
  return `【可愛さポイント・通常投稿だけ必須】
・画像の${position}へ、商品の可愛さを最高100ptの小さなポイント表示として入れる
・表示文は必ず「可愛さポイント ${kawaiiPoint.score}pt」。補足を入れる場合だけ小さく「${kawaiiPoint.label}」を添える
・これは人気、売上、レビュー、ランキングではなく、ファッションハナコの主観的な可愛さ自己判定として扱う。未確認の実績数字に見せない
・デザインは主張しない。周りの背景、紙ラベル、白い箱、枠は完全に透明にする。薄いピンクベージュの短い下線と、濃すぎないモカブラウン文字だけで、ブランド広告の端にある小さな編集メモのようにする
・サイズはロケーション表記より少しだけ大きい程度。メイン手書き一言、商品、本人、ハナコ先生、EDITOR'S NOTEより目立たせない
・右下でロケーション表記と縦に整列させ、可愛さポイントを上、ロケーション表記を下にする。重ねたり、中央へ移動したり、大きなスコアカード、背景カード、囲み枠にしない
・ハートや小さなきらめきは1個まで。ゲージ、メーター、ランキング風、価格札風、レビュー評価風、派手な星評価は禁止`;
}

function buildRoomImagePrompt({ product, personPhotoUrl, mode, pose, hairStyle, mood, location, city }) {
  const details = product.details || {};
  const brand = details.brand || "HANAKO SELECT";
  const oneLiner = buildRoomImageOneLiner(product);
  const kawaiiPoint = buildRoomKawaiiPoint(product);
  const collectionCopy = buildRoomCollectionCoverCopy(product, brand, oneLiner);
  const sameBrandProducts = state.products
    .filter((item) => item.id !== product.id && item.image && details.brand && item.details?.brand === details.brand)
    .slice(0, 4);
  const collectionItems = [product, ...sameBrandProducts]
    .map((item, index) => `${index + 1}. ${item.name} / ${item.category}\n   商品画像URL: ${item.image}\n   商品ページURL: ${item.url || "なし"}`)
    .join("\n");
  const overseasCities = getRoomOverseasCities();
  const cityOption = overseasCities.find(([name]) => name === city) || overseasCities[0];
  const poseHairInstruction = buildRoomPoseHairNaturalInstruction(pose, hairStyle);
  const productColorInstruction = buildRoomProductColorInstruction(product);
  const roomHanakoTeacherInstruction = buildRoomHanakoTeacherInstruction(mode);
  const roomBuyReasonInstruction = buildRoomBuyReasonInstruction(product, mode);
  const roomEditorialSellingInstruction = buildRoomEditorialSellingInstruction(product, mode);
  const roomKawaiiPointInstruction = buildRoomKawaiiPointInstruction(kawaiiPoint, mode, location);
  const signatureLogoInstruction = mode !== "collection"
    ? `【透明ミニロゴ画像・通常投稿だけ必須】
・参照画像ボードの「SIGNATURE LOGO」欄にあるロゴ画像を、完成画像の左上へとても小さく上品に入れる
・ロゴを新しくデザインし直さない。SIGNATURE LOGO欄を透明背景の画像素材として扱い、その見た目、配色、文字をできるだけそのまま小さく写す
・ロゴは余白なし、背景なし、検索窓なし、虫眼鏡なし。「検索」の文字は絶対に入れない
・文字は「ファッションハナコ」「可愛さラボ」を中心に、濃すぎないモカブラウン、こげ茶、ミルクベージュでさりげなく読める濃さにする
・画像幅の8〜12%くらいの小さめサイズで、透け感のある署名ロゴとして左上へ自然に置く
・派手なハート、大きな装飾、太い縁取り、濃いピンク、強い影、巨大なロゴ、白い囲み、ポップすぎる配色は禁止
・商品、人物、顔、手書き一言、海外都市の場所表記に重ねない。主役にならない
・文字化け、誤字、似た文字、別名は禁止。正確に書けない場合は、SIGNATURE LOGO欄の見た目をそのまま小さく写す
・コレクション表紙ではないので、この通常投稿画像には透明ミニロゴを入れる`
    : `【署名ロゴ】
・コレクション表紙には「ファッションハナコ 可愛さラボ」の署名ロゴを入れない`;
  const locationStampInstruction = location === "overseas" && mode !== "collection"
    ? `【右下ロケーション表記】
・画像の右下へ、場所の情報をさりげなく小さく入れる
・表記は必ず「${cityOption[0]} / ${cityOption[1]}」に統一する。「mood」という文字は入れない
・濃いブラウンまたはくすみピンクの小さな文字で、ブランド広告の撮影地クレジットのように上品にする
・商品、人物、顔、手書き一言、表紙コピーに重ねない。読めるけれど主役にならないサイズにする
・場所表記以外の住所、国名の長文、観光案内、地図風の文字は入れない`
    : "";
  const outfitStylingInstruction = mode !== "collection"
    ? `【通常投稿の全身着せ替え・重要】
・選んだ商品を主役として必ず身につける。色、形、丈、柄、素材感、ロゴ、特徴はPRODUCT欄から変えない
・選んだ商品以外に本人が身につけている服、靴、バッグ、アクセサリーも、元写真のまま残さず、主役商品に合う全身コーデへ自然に着せ替える
・主役商品がスカートなら、トップスはできれば同じブランド「${brand}」または同ブランド風の色・素材・世界観に合うものを合わせる
・主役商品がトップスなら、ボトム、靴、バッグを同じブランド感または同系統のきれいめアイテムで統一する
・主役商品がバッグや靴やアクセサリーなら、服全体をその小物が引き立つ色数少なめのコーデに整える
・選んだ商品以外の補助アイテムは、実在商品だと断定できるロゴ、商品名、価格、ランキング、ブランド名を新しく入れない。あくまで統一感を出すための自然なスタイリングとして描く
・補助アイテムは主役商品より目立たせない。主役商品の可愛さと素材感が一番伝わる全身バランスにする
・本人の顔、髪色、体型、マスクはPERSON欄を保つが、服装全体は主役商品に合わせて上品に着せ替える
・全身で見た時に、色数は3色以内を目安にし、ブランド広告のように洗練された統一感を出す`
    : `【コレクション表紙の商品ルール】
・コレクション表紙では、下の使用できる商品一覧を中心に見せる。商品を水増しせず、ブランドの空気感を表紙デザインで表現する`;
  const locationInstruction = location === "overseas"
    ? `【場所・海外都市】
・舞台は${cityOption[0]}。背景に「${cityOption[1]}」を、その都市だと自然に分かる大きさで少しだけ入れる
・ランドマークは背景全体の15〜25%を目安にし、人物と商品より目立たせない。観光ポスターのように巨大化しない
・${cityOption[0]}の実際の街並み、建築、光、季節感と矛盾しない構図にする。別都市の名所を混ぜない
・人物は旅行中に自然に撮った上品なファッションスナップとして見せ、合成写真のような不自然さを避ける`
    : location === "my-room"
      ? `【場所・自分のへや】
・舞台は本人が暮らすような、明るく清潔でかわいい自分のへや
・白を基調に、木の家具、小さな鏡、花や本を控えめに置き、生活感は整える
・高級ホテルや巨大な邸宅にはせず、親しみやすく真似したくなる部屋にする`
      : location === "stylish-cafe"
        ? `【場所・おしゃれなカフェ】
・舞台は自然光の入る上品なカフェ。木、白、ガラスを使った落ち着く内装にする
・店名、企業ロゴ、メニュー価格、読めない看板文字は入れない`
        : `【場所・おしゃれな屋外】
・舞台は緑と洗練された建物が調和する、おしゃれな屋外の小道やテラス
・場所を特定する看板や海外ランドマークは入れず、日常のお出かけスナップとして自然にする`;
  const formatInstruction = mode === "collection"
    ? `【コレクション表紙】
・正方形1:1、1536×1536px以上。ブランドの空気感を生かした上質なファッション雑誌の表紙にする
・本人を大胆で自然な雑誌ポーズで見せ、商品はURLで確認できた同一商品だけを使う
・表紙の主テキストは次の6つだけ。一字一句固定し、言い換えや追加をしない
  1. 「ファッションハナコ」
  2. 「${collectionCopy.collectionTitle}」
  3. 「${oneLiner}」
  4. 「${collectionCopy.moodLine}」
  5. 「${collectionCopy.editLine}」
  6. 「${collectionCopy.categoryLabel}」
・2の「${collectionCopy.collectionTitle}」を表紙で一番大きく、最も目立つ主役見出しにする
・1の「ファッションハナコ」は小さな雑誌名・署名のように扱い、コレクション名より絶対に大きくしない
・3を主役コピー、4と5を小さな編集コピー、6を端正なカテゴリラベルとして強弱をつける
・${collectionCopy.designDirection}
・上記のブランド/商品イメージ判定を最優先し、ブランドの空気感と合わない配色、フォント、装飾、背景にしない
・たとえばミニマル系なら余白と直線、ロマンティック系なら低彩度ピンクと曲線、ラグジュアリー系なら光沢と余白、カジュアル系ならZINE風コラージュ、ナチュラル系なら紙質感と自然光を使う
・毎回、既視感のない新しい表紙にする。前回と同じテンプレート、同じ文字位置、同じ飾り、同じ余白比率、同じ写真配置にしない
・今回は必ず「大胆なデザインの見せ場」を1つ作る。例: 超大きなタイトルの一部を画面端で切る、商品写真を斜めに大きく置く、余白を片側へ極端に寄せる、縦書きタイトルを画面いっぱいに走らせる、商品を編集部のスクラップのように重ねる
・ただし大胆さは雑にしない。高級ファッション誌、海外ブランド広告、セレクトショップのルックブック、ファッションZINEのどれかを本気で編集したように、完成度の高い文字組みにする
・商品とブランドの雰囲気に合わせ、非対称レイアウト、縦書きアクセント、斜めの小見出し、細い罫線、余白多め、商品コラージュ、全面タイポグラフィ、切り抜き写真、紙面の重なりから自然に選んで変化を出す
・平凡な中央寄せ、同じ大きさの文字をただ並べる、淡い背景に小さな商品を置くだけ、テンプレート風のカード並べは禁止
・1枚の中で「大・中・小」の文字サイズ差をはっきり作り、コレクション名は遠目でも読めるくらい強く見せる
・文字は商品や顔へ重ねず、外周8%以上の安全余白へ置く。文字を均等に並べず、雑誌らしいリズムと余白を作る
・日本語は読みやすい明朝体または端正なゴシック体、英字は細身のセリフ体を基本にする
・売上数、レビュー数、価格、割引、効能などの数字は入れない
・コレクション表紙には、海外都市名、ランドマーク名、場所表記、撮影地クレジットを入れない
・コレクション表紙には、ハナコ先生のアイコン、ハナコ先生のひとこと、先生コメント、吹き出し、売れるミニタグ、買う理由ミニタグ、Before→After、EDITOR'S NOTE、可愛さポイント、ファッションポイント、点数、pt表示、スコア、右下ポイント表示を絶対に入れない
・同ブランド候補が1点だけなら商品を水増しせず、その1点を主役にした表紙へ仕上げる`
    : `【通常投稿画像】
・正方形1:1、1536×1536px以上。明るく自然で、商品と着用イメージが一目で分かる1枚にする
・本人が商品を自然に身につけ、商品の色、形、丈、柄、素材感をURL画像と一致させる
・画像内の文字は、読みやすい場所へ「${oneLiner}」を一字一句そのまま1回だけ入れる。言い換え、追記、造語は禁止
・メインの手書き一言、海外都市の小さな場所表記、右下上の可愛さポイント、左上の署名ロゴ、ハナコ先生の小さな吹き出し、EDITOR'S NOTEの小さな買う理由メモ以外の見出し、価格、説明、ランキング、数字、追加ロゴを増やさない
・一言は画像幅の28〜38%くらいの存在感で、スマホの一覧でも読める大きさにする
・一言は黒または濃いモカブラウンの太め手書きペンで丁寧に書いたような、自然でかわいい日本語にする
・手書き文字は崩しすぎず、一文字ずつはっきり読める太さにする。文字を薄く、細く、かすれさせない
・背景が明るい場合は、文字の下に半透明の白いにじみ、薄いベージュのマーカー、または淡いピンクの下線を敷き、文字を目立たせる
・背景が暗い場合は、文字のまわりに白のごく細い光彩または薄い紙ラベルを使い、読みやすくする
・文字の近くに、太めの手書き下線、小さなきらめき、短い曲線を1〜2個だけ添えてよい。ただし別の文字や吹き出しは足さない
・ファッションノートへ大事な結論を書き込んだような、上品だけど目に留まる手書き感にする。子どもっぽい丸文字や派手な縁取り文字にはしない
・一言は商品や顔に重ねず、背景との明暗差が十分にある余白へ配置する
・一言は「悩みが解決しそう」「選んでよかった」と思える課題解決型コピーとして見せる。控えめすぎる小さな添え書きにしない`;
  const referenceBoardInstruction = mode === "collection"
    ? `・PERSON欄は本人、PRODUCT欄は使用できる商品の基準画像
・コレクション表紙では、TEACHER、TEACHER COMMENT、ハナコ先生のひとこと、先生吹き出し、KAWAII POINT、EDITOR'S NOTE、SIGNATURE LOGOは使わない
・表紙に必要な文字は下の「コレクション表紙」にある固定テキストだけ。売れるミニタグ、ファッションポイント、点数、メモ欄は足さない`
    : `・PERSON欄は本人、PRODUCT欄は使用できる商品の基準画像、TEACHER欄はハナコ先生の基準画像、TEACHER COMMENT欄は画像へ入れる先生のひとこと、KAWAII POINT欄は右下ロケーション表記の上へ入れる可愛さポイント
・EDITOR'S NOTE欄は通常投稿へ入れる買う理由ミニタグとBefore→After解決メモの完成デザイン見本`;
  const qualityModeInstruction = mode === "collection"
    ? `・コレクション表紙では、ハナコ先生のアイコン、ハナコ先生のひとこと、先生コメント、吹き出し、売れるミニタグ、買う理由ミニタグ、Before→After、EDITOR'S NOTE、可愛さポイント、ファッションポイント、点数、pt表示、スコアを入れていない
・コレクション表紙では、表紙テキスト6つ以外の購入理由メモ、タグ、シール、右下ポイント表示、先生コメント欄を追加していない`
    : `・未確認の人気、効果、使用体験、価格、数字を作っていない。ただし指定された可愛さポイント「${kawaiiPoint.score}pt」だけは入っている
・通常投稿では、TEACHER欄と同じハナコ先生の丸いアイコンが左下にあり、その上にTEACHER COMMENT欄と同じ「ハナコ先生のひとこと」吹き出しが小さく入っている
・通常投稿では、EDITOR'S NOTE欄と同じ買う理由ミニタグ、Before→After解決メモ、枠内ほぼ透明の薄い紙カード、細い罫線が右上に小さく上品に入っている
・通常投稿では、右下のロケーション表記の上に「可愛さポイント ${kawaiiPoint.score}pt」が小さく上品に入り、周りは完全透明で主張しすぎていない
・ハナコ先生と吹き出しが画面左下にまとまり、主役商品、本人の顔、手書き一言、署名ロゴ、ロケーション表記を隠していない
・EDITOR'S NOTEが、主役商品、本人の顔、手書き一言、署名ロゴ、ロケーション表記、ハナコ先生を隠していない
・通常投稿では、主役商品が一番目立ち、メイン手書き一言が二番目、EDITOR'S NOTEとハナコ先生は小さな補足になっている`;
  const teacherReferenceLine = mode === "collection"
    ? "・コレクション表紙ではTEACHER欄、先生アイコン、ハナコ先生のひとこと、先生吹き出しを使わず、人物と商品と表紙文字だけで構成する"
    : "・通常投稿ではTEACHER欄の先生アイコンとTEACHER COMMENT欄のひとことも、完成画像へ小さく反映する";
  return `画像を生成してください。楽天ROOM投稿用ですが、画像内に「楽天ROOM」「ROOM」の文字は入れません。添付した参照画像ボード1枚を使い、完成画像を1枚だけ作ってください。

【添付した参照画像ボード・最優先】
${referenceBoardInstruction}
・本人はPERSON欄と同じ顔、髪色、体型、肌の雰囲気を保ち、別人にしない
・髪型は下の「髪型」設定に自然に合わせる。ただし顔、髪色、本人らしい雰囲気は変えない
・髪型が「元写真の髪型を保つ」の場合は、長さ、前髪、分け目、髪の流れを変えない
・ポーズと髪型の組み合わせが不自然に見える場合は、顔と髪色を保ったまま、髪の流れ、手の位置、首の角度だけを自然に調整する
・AIで作ったような不自然な髪の固まり、浮いた毛束、手と髪の融合、顔に食い込む髪、左右で長さが破綻した髪を出さない
・PERSON欄でマスクを着けている場合は、色、形、柄、ひもを変えず必ず同じマスクを残す
・選んだ主役商品はPRODUCT欄の色、輪郭、丈、袖、襟、柄、装飾、バッグの持ち手、靴の形を変えない
${teacherReferenceLine}
・商品ページURLや画像URLへアクセスしない。添付した参照画像ボードだけを画像の基準にする
・参照画像ボードが届いていない場合は「参照画像を1枚添付してください」とだけ返す

【今回の設定】
商品名: ${product.name}
カテゴリ: ${product.category}
ブランド: ${brand}
色: ${details.color || "商品画像から確認"}
素材: ${details.material || "商品画像から確認"}
ポーズ: ${pose}
髪型: ${hairStyle}
雰囲気: ${mood}

${poseHairInstruction}

${productColorInstruction}

${locationInstruction}

${locationStampInstruction}

${roomKawaiiPointInstruction}

${signatureLogoInstruction}

${roomHanakoTeacherInstruction}

${roomBuyReasonInstruction}

${roomEditorialSellingInstruction}

${outfitStylingInstruction}

${formatInstruction}

【使用できる商品】
${collectionItems}

【品質確認】
・本人、商品、マスクが各URLと一致している
・手、指、足、服の重なりが自然
・日本語に誤字、造語、文字切れがない
・画像内の文字は薄くせず、背景と十分な明暗差がある濃い色で読みやすい
・「STYLE EDIT」の文字を画像内のどこにも入れていない
${qualityModeInstruction}
・全体がセールチラシ、広告バナー、情報過多の解説画像に見えず、ファッション誌・ブランド広告のような余白と統一感がある
・買う理由が一瞬で伝わるが、誇大表現、未確認の実績、価格、割引率、ランキング、レビュー数を勝手に入れていない
・外周の白い安全余白や白い額縁は不要。写真は端まで広げてよい
・ただし統一感のため、画像の最外周に薄ピンクの上品なラインフレームを必ず入れる
・ラインフレームは2〜3px相当の主線＋内側に1px相当のごく淡い補助線で、前より少しだけ目立つ程度にする。低彩度の薄ピンクを使い、白枠、太枠、強いピンク、派手な角装飾は禁止
・これは余白を作る額縁ではなく、写真の上に重ねる繊細な縁取り。ブランド広告の紙面をさりげなく締めるイメージにする
・ただし顔、主役商品、手書き文字、左上の署名ロゴは切らず、読める位置に置く

条件を満たす完成画像だけを返し、説明文や別案は出さないでください。`;
}

async function drawRoomReferenceBoard(product, mode, selectedPersonSource = "") {
  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 1000;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fffafb";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#2f2529";
  ctx.font = "700 34px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("AI REFERENCE BOARD", 56, 62);
  ctx.fillStyle = "#9b4665";
  ctx.font = "700 22px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText(mode === "collection" ? "COLLECTION COVER" : "ROOM POST", 56, 98);

  const photo = getSelectedCoordinatePhoto();
  const personSource = photo
    ? selectedPersonSource || coordinatePhotoPreviewCache.get(photo.id) || photo.signedUrl || ""
    : "";
  const personImage = personSource ? await loadImage(personSource).catch(() => null) : null;
  roomReferenceBoardHasPerson = Boolean(personImage);
  ctx.fillStyle = "#fff";
  roundRect(ctx, 48, 130, 470, 790, 18);
  ctx.fill();
  if (personImage) drawCoverImage(ctx, personImage, 66, 184, 434, 708, 12);
  else drawPlaceholder(ctx, "PERSON", 66, 184, 434, 708);
  ctx.fillStyle = "#a43d64";
  ctx.font = "700 20px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("PERSON / 本人の顔・髪・体型・マスク", 66, 166);

  const brand = product.details?.brand || "";
  const products = mode === "collection"
    ? [product, ...state.products.filter((item) => item.id !== product.id && item.image && brand && item.details?.brand === brand).slice(0, 3)]
    : [product];
  const columns = products.length === 1 ? 1 : 2;
  const cardWidth = products.length === 1 ? 760 : 372;
  const cardHeight = products.length === 1 ? 720 : 350;
  for (let index = 0; index < products.length; index += 1) {
    const item = products[index];
    const col = index % columns;
    const row = Math.floor(index / columns);
    const x = 566 + col * 388;
    const y = 130 + row * 382;
    ctx.fillStyle = "#fff";
    roundRect(ctx, x, y, cardWidth, cardHeight, 18);
    ctx.fill();
    const productImage = await loadCoordinateProductImage(item.image);
    const imageHeight = cardHeight - 92;
    if (productImage) drawCoverImage(ctx, productImage, x + 14, y + 42, cardWidth - 28, imageHeight - 12, 10);
    else drawPlaceholder(ctx, item.category, x + 14, y + 42, cardWidth - 28, imageHeight - 12);
    ctx.fillStyle = "#a43d64";
    ctx.font = "700 18px Yu Gothic UI, Meiryo, sans-serif";
    ctx.fillText(`PRODUCT ${index + 1} / ${item.category}`, x + 16, y + 29);
    ctx.fillStyle = "#392f33";
    ctx.font = "700 17px Yu Gothic UI, Meiryo, sans-serif";
    wrapCanvasText(ctx, trimText(item.name, 34), x + 16, y + cardHeight - 28, cardWidth - 32, 22, 2);
  }
  if (mode !== "collection") {
    await drawRoomSignatureLogoReference(ctx);
    await drawRoomHanakoTeacherReference(ctx, product);
    drawRoomBuyReasonKitReference(ctx, product);
    drawRoomKawaiiPointReference(ctx, product);
  }
  ctx.fillStyle = "#6d5b62";
  ctx.font = "700 18px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText(mode === "collection"
    ? "この1枚に写る本人と商品だけを使う / 想像で別商品を足さない"
    : "主役商品は固定 / 他の服や小物は統一感ある全身コーデへ着せ替えOK", 566, 952);
  roomReferenceBoardDataUrl = canvas.toDataURL("image/jpeg", 0.92);
  return roomReferenceBoardDataUrl;
}

async function drawRoomHanakoTeacherReference(ctx, product) {
  if (!currentRoomHanakoTeacher) prepareRoomHanakoTeacher(product, "normal");
  const teacher = currentRoomHanakoTeacher || hanakoTeacherGuides[0];
  const comment = currentRoomHanakoComment || chooseRoomHanakoComment(product, true);
  const avatar = await loadImage(teacher.avatar).catch(() => null);
  const avatarX = 84;
  const avatarY = 758;
  const avatarSize = 104;
  const bubbleX = 56;
  const bubbleY = 632;
  const bubbleWidth = 426;
  const bubbleHeight = 86;
  ctx.save();
  ctx.fillStyle = "#6b584b";
  ctx.font = "700 16px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("TEACHER / 左下・アイコン上に吹き出し", bubbleX, bubbleY - 12);
  ctx.fillStyle = "rgba(255, 255, 255, 0.86)";
  roundRect(ctx, bubbleX, bubbleY, bubbleWidth, bubbleHeight, 18);
  ctx.fill();
  ctx.strokeStyle = "#e1b6c7";
  ctx.lineWidth = 2;
  roundRect(ctx, bubbleX, bubbleY, bubbleWidth, bubbleHeight, 18);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(avatarX + avatarSize / 2 - 16, bubbleY + bubbleHeight);
  ctx.lineTo(avatarX + avatarSize / 2, bubbleY + bubbleHeight + 22);
  ctx.lineTo(avatarX + avatarSize / 2 + 16, bubbleY + bubbleHeight);
  ctx.closePath();
  ctx.fillStyle = "rgba(255, 255, 255, 0.86)";
  ctx.fill();
  ctx.strokeStyle = "#e1b6c7";
  ctx.stroke();
  ctx.fillStyle = "#a43d64";
  ctx.font = "800 17px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("TEACHER COMMENT", bubbleX + 18, bubbleY + 25);
  ctx.fillStyle = "#3d3035";
  ctx.font = "800 18px Yu Gothic UI, Meiryo, sans-serif";
  wrapCanvasText(ctx, `「${comment}」`, bubbleX + 18, bubbleY + 52, bubbleWidth - 36, 22, 2);
  ctx.fillStyle = "#f4cad7";
  ctx.beginPath();
  ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2 + 5, 0, Math.PI * 2);
  ctx.fill();
  if (avatar) drawCoverImage(ctx, avatar, avatarX, avatarY, avatarSize, avatarSize, avatarSize / 2);
  else drawPlaceholder(ctx, "先生", avatarX, avatarY, avatarSize, avatarSize);
  ctx.restore();
}

function drawRoomBuyReasonKitReference(ctx, product) {
  const kit = buildRoomBuyReasonKit(product);
  ctx.save();
  const panelX = 972;
  const panelY = 42;
  const panelW = 348;
  const panelH = 96;
  ctx.shadowColor = "rgba(89, 52, 61, 0.012)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 1;
  ctx.fillStyle = "rgba(255, 250, 248, 0.12)";
  roundRect(ctx, panelX, panelY, panelW, panelH, 18);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(224, 174, 191, 0.22)";
  ctx.lineWidth = 0.9;
  roundRect(ctx, panelX, panelY, panelW, panelH, 18);
  ctx.stroke();
  ctx.strokeStyle = "rgba(216, 156, 176, 0.09)";
  ctx.lineWidth = 0.6;
  roundRect(ctx, panelX + 7, panelY + 7, panelW - 14, panelH - 14, 13);
  ctx.stroke();

  ctx.fillStyle = "rgba(117, 83, 73, 0.48)";
  ctx.font = "800 11px Georgia, 'Times New Roman', serif";
  ctx.fillText("EDITOR'S NOTE", panelX + 18, panelY + 25);
  ctx.strokeStyle = "rgba(139, 103, 88, 0.08)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(panelX + 112, panelY + 21);
  ctx.lineTo(panelX + panelW - 18, panelY + 21);
  ctx.stroke();

  let x = panelX + 18;
  const tagY = panelY + 42;
  kit.tags.forEach((tag, index) => {
    ctx.font = "800 13px Yu Gothic UI, Meiryo, sans-serif";
    const width = Math.min(96, Math.max(58, ctx.measureText(tag).width + 14));
    ctx.fillStyle = index === 0 ? "rgba(143, 54, 91, 0.54)" : "rgba(88, 68, 75, 0.46)";
    ctx.fillText(tag, x + 6, tagY);
    ctx.strokeStyle = index === 0 ? "rgba(217, 137, 164, 0.24)" : "rgba(199, 154, 167, 0.14)";
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x + 5, tagY + 7);
    ctx.lineTo(x + width - 8, tagY + 7);
    ctx.stroke();
    x += width + 12;
  });

  const baX = panelX + 18;
  const baY = panelY + 62;
  const baW = panelW - 36;
  ctx.fillStyle = "rgba(250, 239, 242, 0.08)";
  roundRect(ctx, baX, baY, baW, 22, 11);
  ctx.fill();
  ctx.fillStyle = "rgba(123, 91, 101, 0.44)";
  ctx.font = "800 9px Georgia, 'Times New Roman', serif";
  ctx.fillText("BEFORE", baX + 12, baY + 15);
  ctx.fillStyle = "rgba(61, 48, 53, 0.54)";
  ctx.font = "800 12px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText(trimText(kit.before, 7), baX + 62, baY + 16);
  ctx.strokeStyle = "rgba(217, 137, 164, 0.22)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(baX + 154, baY + 11);
  ctx.lineTo(baX + 178, baY + 11);
  ctx.lineTo(baX + 171, baY + 7);
  ctx.moveTo(baX + 178, baY + 11);
  ctx.lineTo(baX + 171, baY + 15);
  ctx.stroke();
  ctx.fillStyle = "rgba(123, 91, 101, 0.44)";
  ctx.font = "800 9px Georgia, 'Times New Roman', serif";
  ctx.fillText("AFTER", baX + 194, baY + 15);
  ctx.fillStyle = "rgba(61, 48, 53, 0.54)";
  ctx.font = "800 12px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText(trimText(kit.after, 7), baX + 236, baY + 16);
  ctx.restore();
}

function drawRoomKawaiiPointReference(ctx, product) {
  const kawaiiPoint = buildRoomKawaiiPoint(product);
  const x = 1088;
  const y = 866;
  const width = 242;
  const height = 54;
  ctx.save();
  ctx.fillStyle = "#6b584b";
  ctx.font = "700 14px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("KAWAII POINT / 場所表記の上", x, y - 12);
  ctx.fillStyle = "rgba(143, 54, 91, 0.62)";
  ctx.font = "800 14px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("可愛さポイント", x + 16, y + 22);
  ctx.fillStyle = "rgba(61, 48, 53, 0.72)";
  ctx.font = "900 22px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText(`${kawaiiPoint.score}pt`, x + 142, y + 24);
  ctx.strokeStyle = "rgba(224, 174, 191, 0.32)";
  ctx.lineWidth = 1.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 16, y + 30);
  ctx.lineTo(x + 210, y + 30);
  ctx.stroke();
  ctx.fillStyle = "rgba(117, 83, 73, 0.52)";
  ctx.font = "700 13px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText(kawaiiPoint.label, x + 18, y + 42);
  ctx.fillStyle = "rgba(205, 106, 139, 0.34)";
  ctx.font = "900 15px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("♡", x + width - 26, y + 43);
  ctx.restore();
}

async function drawRoomSignatureLogoReference(ctx) {
  const logoX = 566;
  const logoY = 850;
  const logoWidth = 250;
  const logoHeight = 58;
  ctx.save();
  ctx.fillStyle = "#6b584b";
  ctx.font = "700 16px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("SIGNATURE LOGO / 透明・小さく左上へ", logoX, logoY - 10);
  const logo = await loadImage(ROOM_SIGNATURE_LOGO_PATH).catch(() => null);
  if (logo) {
    drawContainImage(ctx, logo, logoX, logoY, logoWidth, logoHeight);
  } else {
    drawFashionHanakoLogoText(ctx, logoX, logoY + 2, logoWidth, logoHeight);
  }
  ctx.restore();
}

function buildRoomImageOneLiner(product) {
  const text = `${product.name || ""} ${product.hook || ""} ${product.details?.material || ""} ${product.details?.color || ""}`;
  const categoryAliases = {
    ニット: "トップス", カーディガン: "アウター", オールインワン: "ワンピース", セットアップ: "ワンピース",
    デニム: "パンツ", "スーツ・フォーマル": "フォーマル", ブライダル: "フォーマル", マタニティ: "ワンピース",
    ヘアアクセサリー: "アクセサリー", 腕時計: "アクセサリー", "ストール・マフラー": "ファッション小物",
    ベルト: "ファッション小物", サングラス: "ファッション小物", 財布: "ファッション小物", 傘: "ファッション小物",
    レッグウェア: "ファッション小物", レインウェア: "アウター", スポーツウェア: "ルームウェア",
  };
  const category = categoryAliases[product.category] || product.category;
  const solutionByCategory = {
    トップス: [
      "これ買って正解トップス。",
      "二の腕すっきり見えトップス。",
      "顔まわり盛れる神トップス。",
      "朝の迷いを消す一枚。",
      "着るだけで上半身きれい見え。",
      "甘めなのに着ぶくれしにくい。",
      "首元すっきり、写真も盛れる。",
      "袖がかわいいって最強。",
      "一枚で高見え解決。",
      "上半身の間延び、これで解決。",
    ],
    ワンピース: [
      "これ一枚で正解コーデ。",
      "朝の服決まらない問題、解決。",
      "着るだけでちゃんと可愛い。",
      "忙しい日の神ワンピ。",
      "体型カバーも可愛さも両方。",
      "一枚で高見えする優秀ワンピ。",
      "予定前の迷い、これで終わり。",
      "小物だけで雰囲気変わる。",
      "楽なのに手抜きに見えない。",
      "写真の日に頼れる一枚。",
    ],
    スカート: [
      "腰まわりすっきり見えスカート。",
      "揺れ感で可愛さ更新。",
      "下半身の重さ、ふわっと解決。",
      "トップス迷子を救う一枚。",
      "脚まわりを可愛くぼかす。",
      "着るだけで甘めきれいめ。",
      "いつものトップスが見違える。",
      "歩くたび可愛いって強い。",
      "華やか不足、これで解決。",
      "大人可愛い主役スカート。",
    ],
    パンツ: [
      "脚まわりすっきり見えパンツ。",
      "楽なのにきちんと見え。",
      "通勤も休日もこれで正解。",
      "甘め服を大人に整える。",
      "腰まわりの安心感が強い。",
      "歩く日の可愛い問題、解決。",
      "脚長っぽく見える頼れる一本。",
      "スニーカーでも高見え。",
      "着回し迷子を救うパンツ。",
      "ラクしてきれいが一番強い。",
    ],
    バッグ: [
      "持つだけでコーデ完成。",
      "荷物も可愛いもこれで解決。",
      "いつもの服が高見えするバッグ。",
      "小物迷子はこれで終わり。",
      "甘め服の締め役バッグ。",
      "軽く持ててちゃんと映える。",
      "必要なもの、可愛くまとまる。",
      "差し色にちょうどいい。",
      "これ持つ日、服が整う。",
      "写真でちゃんと可愛いバッグ。",
    ],
    シューズ: [
      "歩ける可愛い、これで解決。",
      "足もと迷子を救う一足。",
      "甘め服が大人にまとまる。",
      "玄関で迷わない神シューズ。",
      "きれい見えするのに歩きやすい。",
      "足元までちゃんと可愛い。",
      "いつもの服が新鮮に見える。",
      "歩く予定の日も安心。",
      "コーデの締めはこの一足。",
      "写真の下半分まで盛れる。",
    ],
    アクセサリー: [
      "顔まわり盛れる小さな味方。",
      "シンプル服が一気に華やぐ。",
      "あと少し可愛い問題、解決。",
      "つけるだけで上品見え。",
      "写真映えする控えめきらめき。",
      "主役服を邪魔しない華やぎ。",
      "近くで見てもちゃんと可愛い。",
      "小さく盛れるって助かる。",
      "地味見え回避のひと足し。",
      "毎日使える上品アクセ。",
    ],
    アウター: [
      "羽織るだけで全身整う。",
      "寒暖差も可愛く解決。",
      "着ぶくれしにくい頼れる羽織り。",
      "脱いでも着てもちゃんと可愛い。",
      "甘め服を大人にまとめる。",
      "季節の変わり目はこれ正解。",
      "後ろ姿まで高見え。",
      "朝晩の肌寒さに神羽織り。",
      "一枚足すだけでこなれる。",
      "外出前の不安、これで解決。",
    ],
    フォーマル: [
      "お呼ばれ迷子を救う一枚。",
      "写真に残る日も上品見え。",
      "きちんと可愛い、これで正解。",
      "華やかだけど浮かない。",
      "特別な日の安心ワンピ。",
      "大人可愛いフォーマル解決。",
    ],
    ルームウェア: [
      "おうちでも可愛いって正義。",
      "楽ちん可愛い、これで解決。",
      "だらしなく見えない部屋着。",
      "くつろぐ日も気分上がる。",
      "ゆるいのにちゃんと可愛い。",
      "おうち時間の正解服。",
    ],
    "水着・水際": [
      "水辺の体型カバー、可愛く解決。",
      "隠したい所もおしゃれにカバー。",
      "リゾート写真が盛れる一枚。",
      "夏の不安、これで軽くなる。",
      "甘すぎない水際コーデ。",
      "水着選びの正解候補。",
    ],
    浴衣: [
      "花火の日、これで優勝。",
      "後ろ姿まで可愛い浴衣。",
      "夏の夜の正解コーデ。",
      "涼しげなのに華やか。",
      "帯まで可愛いって強い。",
      "写真に残したい夏の一枚。",
    ],
    インナー: [
      "透け対策、これで安心。",
      "薄手服の不安を解決。",
      "見えない所からきれい見え。",
      "響きにくさが助かる。",
      "毎日の服を支える名品。",
      "着る日の安心を足す一枚。",
    ],
    ランジェリー: [
      "服のラインを内側から整える。",
      "響きにくくて気分も上がる。",
      "自分のための可愛い正解。",
      "心地よさときれい見え両方。",
      "無理せず整うインナー。",
      "毎日頼れるやさしい一枚。",
    ],
    帽子: [
      "髪型迷子を救う帽子。",
      "日差し対策も可愛く解決。",
      "かぶるだけでこなれ見え。",
      "顔まわりに可愛い余白。",
      "休日コーデが一気に整う。",
      "写真映えするひと足し。",
    ],
    ファッション小物: [
      "小物迷子はこれで解決。",
      "毎日使えてちゃんと可愛い。",
      "実用的なのに高見え。",
      "持つだけで気分が上がる。",
      "最後のひと足しに正解。",
      "いつもの服が見違える小物。",
    ],
  };
  const byCategory = {
    トップス: ["顔まわりが、ふわっと華やぐ。", "この一枚で、甘さが整う。", "袖の表情まで、ちゃんとかわいい。", "上半身に、ちょうどいい華やぎ。", "いつものボトムが、少し新鮮。", "着回せるのに、ちゃんと主役。", "鏡を見るたび、顔色まで明るい。", "甘さを足しても、きれいに着られる。", "デニムの日まで、ちゃんと可愛い。", "一枚で、朝の迷いを減らしてくれる。", "首元の抜け感まで、計算済み。", "シンプルなのに、印象はちゃんと残る。"],
    ワンピース: ["一枚で、今日のかわいいが決まる。", "揺れるたび、気分まで軽やか。", "迷う朝こそ、頼れる一枚。", "着るだけで、支度がきれいに整う。", "小物を替えて、何度でも新鮮。", "頑張りすぎず、ちゃんと華やか。", "予定がある日に、迷わず手が伸びる。", "一枚なのに、きちんと絵になる。", "甘さと大人っぽさのちょうど真ん中。", "写真の日にも、歩く日にも頼れる。", "さらっと着て、ちゃんと褒められそう。", "着替え時間まで、かわいく短縮。"],
    スカート: ["揺れ感ひとつで、いつもの服が新鮮。", "甘さは、きれいな丈感で楽しむ。", "歩くたび、かわいさが動き出す。", "トップスを選ばない、頼れる華やぎ。", "腰まわりはすっきり、気分は軽く。", "座っても歩いても、きれいが続く。", "ふわっと感で、気分まで上向き。", "主役にしても、甘すぎない。", "足もとを替えて、印象まで変わる。", "揺れるラインが、写真でもかわいい。", "淡色トップスと合わせたくなる。", "一枚で、いつもの服に物語が出る。"],
    パンツ: ["きれいめも、動きやすさも。", "甘いトップスを、大人っぽく。", "すっきり見えて、気負わない。", "脚のラインを、きれいに味方につける。", "楽なのに、きちんと見える。", "朝から夜まで、頼れる一本。", "通勤にも休日にも、ちゃんと使える。", "甘め服の日の、きれいな引き算。", "歩く予定の日こそ、可愛く頼れる。", "腰まわりが整うと、全身が変わる。", "きちんと見えして、気分は軽い。", "スニーカーでも、品よくまとまる。"],
    バッグ: ["持つだけで、コーデがきゅっと整う。", "小さなバッグが、今日の主役。", "甘めコーデの、きれいな締め役。", "必要なものと、かわいいをひとまとめ。", "服がシンプルな日ほど、出番です。", "持ち方ひとつで、印象を更新。", "色をつなぐだけで、全身がまとまる。", "小物で可愛いを足すなら、これ。", "荷物の日も、気分は軽く。", "コーデの最後に、ちゃんと効く。", "主張しすぎず、写真では映える。", "いつもの服が、少しよそ行き顔に。"],
    シューズ: ["足もとから、かわいさを更新。", "歩けるかわいいが、いちばん頼れる。", "最後に選ぶ靴で、全部が整う。", "いつもの服を、足もとで新しく。", "きれい見えと歩きやすさを両立。", "玄関で迷わない、頼れる一足。", "足もとが決まると、一日が軽い。", "甘め服を、ちゃんと大人に寄せる。", "歩く予定の日も、可愛さは置いていかない。", "全身の重心まで、きれいに整う。", "写真の下半分まで、ちゃんと可愛い。", "履くだけで、コーデが締まる。"],
    アクセサリー: ["小さなきらめきが、顔まわりの味方。", "ひとつ足すだけで、ちゃんと華やぐ。", "主役服を邪魔しない、上品な光。", "さりげないのに、印象に残る。", "シンプル服に、ひとさじの可愛さ。", "今日の気分を、小物で仕上げる。", "顔まわりに、ちいさな自信を。", "写真で分かる、上品なきらめき。", "甘め服にも、きれいめ服にも合う。", "最後のひと足しが、いちばん効く。", "派手すぎないのに、ちゃんと華やか。", "近くで見た時まで、ぬかりなく。"],
    アウター: ["羽織るだけで、全身がすっと整う。", "かわいさを残して、きちんと見せる。", "脱いだあとまで、ちゃんとかわいい。", "気温差の日も、おしゃれは軽やか。", "重ねても、すっきり見える。", "外に出たくなる、頼れる羽織り。", "一枚足すだけで、雰囲気が変わる。", "朝晩の肌寒さまで、かわいく対応。", "甘め服を、大人っぽくまとめてくれる。", "後ろ姿まで、ちゃんと整う。", "季節の変わり目に、まず頼りたい。", "羽織った瞬間、きちんと感が出る。"],
    フォーマル: ["特別な日に、上品な華やぎを。", "写真に残る日こそ、きれいに。", "きちんと感に、私らしい可愛さを。", "大切な一日を、服から整える。", "華やかだけど、品よく。", "迷わず選べる、お呼ばれの味方。"],
    ルームウェア: ["おうち時間にも、かわいいを。", "くつろぐ日こそ、気分よく。", "楽ちんと可愛いを、どちらも。", "眠る前まで、私らしく。", "おうちの自分にも、ときめきを。", "ゆるっと着て、きれいに見える。"],
    "水着・水際": ["水辺でも、私らしいかわいさを。", "隠したいところは、可愛くカバー。", "夏の一枚を、もっとお気に入りに。", "リゾート気分を、上品にまとう。", "水際コーデも、甘すぎずきれいに。", "写真に残したい、夏の主役。"],
    浴衣: ["夏の夜に、やさしい華やぎを。", "後ろ姿まで、ちゃんとかわいい。", "帯を結んで、夏の気分が完成。", "涼やかに、大人かわいく。", "花火の日を、もっと特別に。", "和の色で、いつもと違う私へ。"],
    インナー: ["見えないところから、きれいを支える。", "透け対策も、心地よさも。", "毎日の服を、内側から整える。", "薄手の服にも、頼れる一枚。", "肌になじんで、コーデを邪魔しない。", "着る日の安心を、ひとつ足す。"],
    ランジェリー: ["心地よさから、きれいを整える。", "服のシルエットを、内側から味方に。", "毎日に寄り添う、やさしい一枚。", "自分のために選ぶ、かわいい。", "響きにくく、気分は華やか。", "無理せず整う、私の定番。"],
    帽子: ["かぶるだけで、今日の顔が決まる。", "日差し対策も、かわいく。", "いつもの服に、こなれ感を。", "顔まわりへ、軽やかなアクセント。", "髪型に迷う日の、頼れる味方。", "お出かけ気分を、ひとつ足す。"],
    ファッション小物: ["小物ひとつで、いつもの服が変わる。", "実用的なのに、ちゃんとかわいい。", "さりげなく、今日の気分を足す。", "毎日使うものこそ、お気に入りを。", "コーデの最後に、きれいな答えを。", "持つたび、少しうれしくなる。"],
  };
  const options = [
    ...(solutionByCategory[category] || ["これ買って正解アイテム。", "迷った日の可愛い解決。", "いつもの服が見違える。", "買ってよかったと思える可愛さ。"]),
    ...(byCategory[category] || ["今日のかわいいに、ちょうどいい。", "いつもの私を、少しだけ更新。", "迷った日に、頼れるかわいさ。", "着るたび、好きが増えていく。"]),
  ];
  if (/二の腕|袖|フレンチスリーブ|ノースリーブ|半袖|パフスリーブ/.test(text)) options.push("二の腕すっきり見えが神。", "袖で華奢見え、これ正解。", "腕まわりの不安を可愛くカバー。", "袖の形で写真映えする。");
  if (/体型|着痩せ|着やせ|細見え|華奢|カバー|ゆったり|オーバーサイズ/.test(text)) options.push("体型カバーなのにちゃんと可愛い。", "気になる所を可愛くぼかす。", "ゆるっと着て細見え狙える。", "隠すじゃなく、きれいに見せる。");
  if (/サテン|光沢/.test(text)) options.push("この光沢感、買って正解。", "光沢で高見え問題解決。", "光を味方に、写真まで盛れる。");
  if (/シアー|透け/.test(text)) options.push("透け感で重たさ消える。", "重ねるだけで今っぽい。", "抜け感不足、これで解決。");
  if (/リボン|フリル|レース/.test(text)) options.push("甘いのに大人見えする。", "可愛い不足、これで解決。", "細部まで可愛いって強い。");
  if (/撥水|防水|雨/.test(text)) options.push("雨の日のおしゃれ問題、解決。", "天気に負けない可愛さ。", "雨の日もこれなら安心。");
  if (/洗える|ウォッシャブル/.test(text)) options.push("洗える可愛い、正直助かる。", "たくさん着たい日の正解。", "お手入れラクで高見え。");
  if (/通勤|オフィス|仕事/.test(text)) options.push("通勤服の可愛い不足、解決。", "きちんと見えして可愛い。", "仕事の日もテンション上がる。");
  if (/旅行|トラベル|リゾート/.test(text)) options.push("旅先写真、これで盛れる。", "旅行コーデの正解候補。", "荷物少なめでも可愛く決まる。");
  if (/クーポン|OFF|オフ|セール|値下げ|限定|SALE/i.test(text)) options.push("この可愛さ、今なら狙い目。", "お得なうちに可愛い確保。", "見つけた今が買い時かも。", "可愛い上にお得は強い。", "迷ってる間になくなる前に。");
  if (/綿|コットン|リネン|麻/.test(text)) options.push("肌ざわりまで買って正解。", "ナチュラルに高見えする。", "毎日着たい素材感。");
  if (/ニット|リブ|もちもち|ふわふわ/.test(text)) options.push("ふわっと可愛い、これは正解。", "やわらか素材で優勝。", "着心地まで可愛いって強い。");
  if (/パール|ビジュー|ラメ|キラ|ゴールド|シルバー/.test(text)) options.push("小さなきらめきで即華やぐ。", "地味見え回避の救世主。", "写真でちゃんと光る可愛さ。");
  if (/白|ホワイト|アイボリー|オフホワイト|ベージュ|エクリュ/.test(text)) options.push("淡色なのにぼやけない。", "白っぽコーデの正解。", "顔まわりまで明るく見える。");
  if (/黒|ブラック|ネイビー|チャコール|グレー/.test(text)) options.push("甘め服を一気に締める。", "黒で大人可愛いが完成。", "可愛いだけじゃない高見え感。");
  if (/ピンク|ローズ|ラベンダー|ミント|ブルー|グリーン|イエロー/.test(text)) options.push("差し色で可愛いが復活。", "色で気分が上がるやつ。", "いつもの服が一気に新鮮。");
  if (/レビュー|高評価|ランキング|人気/.test(text)) options.push("選ばれる理由、ちゃんとある。", "可愛いだけじゃない安心感。", "気になる理由が分かる可愛さ。");
  const universal = [
    "これ買って正解かも。",
    "迷ったら、可愛いほうへ。",
    "朝のコーデ迷子を救う。",
    "買ってよかった感が強い。",
    "可愛い不足、これで解決。",
    "着た瞬間に気分上がる。",
    "手持ち服まで可愛くなる。",
    "写真映えも普段使いもいける。",
    "今日は、この可愛さに頼りたい。",
    "迷った日ほど、これが助けてくれる。",
    "大人っぽくて、ちゃんと甘い。",
    "可愛いのに、やりすぎない。",
    "写真に残したくなる、ちょうどよさ。",
    "手持ち服まで、少し新鮮に見える。",
    "派手じゃないのに、目に留まる。",
    "さりげなく盛れるって、こういうこと。",
    "きれいめの日の、頼れる可愛さ。",
    "明日の私が、また着たくなる。",
    "一目で好き、着てもっと好き。",
    "甘さも品も、ちゃんと両方。",
  ];
  options.push(...universal);
  const uniqueOptions = [...new Set(options.map((item) => item.trim()))];
  roomGenerationVariant += 1;
  return uniqueOptions[hashText(`${product.id || product.name} ${roomGenerationVariant}`) % uniqueOptions.length];
}

function buildRoomCollectionCoverCopy(product, brand, oneLiner) {
  const text = `${product.name || ""} ${product.hook || ""} ${product.category || ""} ${product.details?.material || ""} ${product.details?.color || ""}`;
  const brandDesign = buildRoomCollectionBrandDesign(product, brand, text);
  const themes = /黒|ブラック|ネイビー|モノトーン|シルバー/.test(text)
    ? [
      ["凛とした甘さを、ひとさじ。", "色数をしぼって、品よく。", "白・黒・余白を生かしたモード誌の文字組み"],
      ["静かな華やかさが、今の気分。", "シンプルな日ほど、形を味方に。", "黒と白を基調に、細い罫線と端正なセリフ体で構成"],
      ["可愛いを、少し辛口に。", "余裕は、引き算で作る。", "左寄せの大きなコレクション名、右側に商品写真、細い黒罫線でモードな表紙にする"],
      ["甘さを締める、黒の魔法。", "品よく目立つ、今日の主役。", "上下に大胆な余白を取り、中央に商品を一点強く置く高級ブランド広告風にする"],
      ["黒で整う、可愛いの輪郭。", "甘さを削って、印象を残す。", "巨大な黒文字を画面端まで走らせ、商品写真を斜めに重ねるモード広告風にする"],
      ["静かな強さを、クローゼットへ。", "余白まで、凛とさせる。", "白地に極太タイトルを縦横ミックスし、商品だけをスポットライトのように浮かせる"],
    ]
    : /ピンク|リボン|フリル|レース|ガーリー|花柄/.test(text)
      ? [
        ["やさしい甘さを、大人っぽく。", "ときめきは、細部に宿る。", "淡いピンク、白、細いリボンモチーフで上品なロマンティック誌にする"],
        ["可愛いを、きれいに着こなす。", "余白まで、私らしく。", "くすみピンクとアイボリーを使い、小さな花やリボンを控えめに添える"],
        ["今日の私に、少しの華やぎ。", "甘さは軽く、印象は上品に。", "ミルキーカラーと繊細な明朝体で、透明感のある表紙にする"],
        ["甘いだけじゃ、終わらない。", "大人っぽさを、ひとさじ。", "コレクション名を斜め気味に大きく置き、小さな手書き風リボン線を添えるZINE風にする"],
        ["可愛い余韻を、まとって。", "ふんわり見えて、ちゃんと上品。", "商品写真を丸みのある切り抜きで重ね、縦書きの小コピーを一点だけ添える"],
        ["甘さを主役に、紙面を踊らせる。", "ときめきは、大きく見せていい。", "コレクション名を大きなリボン帯のように横断させ、商品をコラージュで立体的に重ねる"],
        ["大人ガーリーを、表紙級に。", "可愛いの温度を、上品に上げる。", "淡い背景に大きな明朝タイトルを重ね、余白の一角だけ花びらのように大胆に使う"],
      ]
      : /サテン|光沢|パール|ゴールド|ジュエル/.test(text)
        ? [
          ["光をまとって、品よく華やぐ。", "特別感は、さりげなく。", "パールホワイトと淡いゴールド、細いセリフ体でラグジュアリーにする"],
          ["きらめきは、余白と楽しむ。", "上質さを、ひと目で。", "光沢のある白とシャンパンカラーで、ハイファッション誌のように構成"],
          ["光が似合う、きれいめ服。", "主張は静かに、印象は強く。", "中央に大きな商品、周囲に小さな光の余白を作るジュエリー広告風にする"],
          ["上品なきらめきだけ、残す。", "写真で伝わる、特別感。", "コレクション名を極太の明朝体で大きく置き、英字は細く小さく添える"],
          ["光沢で、視線を奪う。", "静かな高級感を、強く。", "商品写真を大きくクロップし、タイトルを細長く縦配置する海外ラグジュアリー広告風にする"],
          ["余白に、きらめきを置く。", "派手より、忘れられない一枚。", "白とシャンパンの面を大胆に分割し、商品を片側へ寄せたアートディレクションにする"],
        ]
        : /水着|水際|リゾート|マリン|ブルー|水色|白/.test(text)
          ? [
            ["風まで軽くなる、夏の装い。", "涼やかに、私らしく。", "白とアクアブルー、広い余白で爽やかなリゾート誌にする"],
            ["光と風をまとう、休日。", "夏の可愛いを、軽やかに。", "明るい空色と白を基調に、細い英字と抜け感のある文字組みにする"],
            ["夏の透明感を、味方に。", "軽く、涼しく、ちゃんと可愛い。", "白背景に水彩ブルーの細い帯を入れ、コレクション名を大きく横断させる"],
            ["リゾート気分を、上品に。", "肌見せより、バランス重視。", "写真を大きくトリミングし、余白に小さな波線とミニコピーを置く広告風にする"],
            ["夏を、表紙ごと着替える。", "光の余白で、可愛さを引き上げる。", "アクアブルーの大きな余白面と白いタイトルを大胆に重ねるリゾート広告風にする"],
            ["水際のかわいいを、品よく強く。", "涼しげなのに、印象は残る。", "商品写真を大きく斜めに置き、波線と細い英字を最小限に効かせる"],
          ]
          : /リネン|麻|コットン|綿|ベージュ|生成り|ナチュラル/.test(text)
            ? [
              ["自然体のまま、きれいに。", "素材の表情を、楽しむ。", "生成り、淡いグリーン、紙の質感を生かしたナチュラル誌にする"],
              ["頑張らない日の、上品服。", "心地よさまで、スタイルに。", "アイボリーと植物色を使い、静かで温かい文字組みにする"],
              ["やさしい素材で、整える。", "毎日に似合う、きれいめ感。", "クラフト紙のような背景に、商品写真を余白多めで置くセレクトショップ風にする"],
              ["静かな可愛さが、長く続く。", "素材感まで、私らしく。", "縦長のコレクション名を大きく入れ、植物線画を端にだけ添える"],
              ["素材感を、主役にする表紙。", "やさしいのに、ちゃんと印象的。", "紙面を大きく左右に分割し、片側に巨大タイトル、片側に商品を静かに置く"],
              ["日常服を、編集部っぽく。", "自然光まで、コレクションに。", "クラフト紙、白余白、切り抜き商品を大胆に重ねるセレクトショップZINE風にする"],
            ]
            : [
              ["今着たいを、ひとつに。", "毎日に寄り添う、きれいめ服。", "商品の色を主役に、白い余白と端正な文字組みで仕上げる"],
              ["私らしい可愛いを、更新。", "着る日が楽しみになる一着。", "商品色から2色だけを選び、雑誌らしい強弱のある文字組みにする"],
              ["いつもの日を、少し素敵に。", "選ぶ時間まで、ときめきに。", "明るい背景と繊細な罫線で、清潔感のあるファッション誌にする"],
              ["今日の主役を、きれいに選ぶ。", "可愛い理由が、ひと目で伝わる。", "大きなタイトルを中央に置き、商品写真を左右どちらかへ大胆に寄せる"],
              ["好きな服だけ、きちんと集める。", "見返すたび、気分が上がる。", "セレクトショップのカタログ風に、商品と余白をリズムよく配置する"],
              ["小さなときめきを、集めて。", "毎日使える、私の可愛い。", "タイトルを大きく縦横ミックスし、細い飾り罫で上品なZINE風にする"],
              ["可愛いを、編集する。", "選ぶ楽しさまで、表紙に。", "商品写真を大胆にクロップし、コレクション名を画面いっぱいに配置する雑誌特集風にする"],
              ["お気に入りだけで、強い一枚。", "甘さも品も、ひと目で伝える。", "大きな余白面、斜めの小見出し、重ねた商品写真でセレクトショップ広告風にする"],
            ];
  const selected = themes[hashText(`${product.id || product.name} collection ${roomGenerationVariant}`) % themes.length];
  return {
    collectionTitle: `${brand} Collection`,
    moodLine: selected[0],
    editLine: selected[1],
    categoryLabel: `${product.category || "FASHION"} COLLECTION`,
    designDirection: `${selected[2]}\n・ブランド/商品イメージ判定: ${brandDesign.profile}\n・表紙のデザイン方針: ${brandDesign.direction}\n・配色: ${brandDesign.palette}\n・文字組み: ${brandDesign.typography}\n・装飾: ${brandDesign.decoration}`,
    oneLiner,
  };
}

function buildRoomCollectionBrandDesign(product, brand, sourceText = "") {
  const text = `${brand || ""} ${sourceText || ""}`.toLocaleLowerCase("ja-JP");
  const category = product.category || "ファッション";
  const has = (pattern) => pattern.test(text);
  const profiles = [
    {
      match: has(/snidel|fray|mila owen|celford|lily brown|リリーブラウン|スナイデル|フレイ|セルフォード|リボン|フリル|レース|花柄|ガーリー/),
      profile: "大人ロマンティック / 甘めきれいめ",
      direction: "柔らかな余白と曲線的な写真トリミングを使い、コレクション名は大きく大胆に置いて女性誌の特集表紙のように見せる",
      palette: "くすみピンク、アイボリー、ローズブラウンを中心に、甘すぎない低彩度でまとめる",
      typography: "コレクション名は大きな明朝体で画面の主役にし、サブコピーは細いゴシック体で余白に流す",
      decoration: "小さなリボン、花びら、細い点線を少量だけ使い、子どもっぽい装飾は避ける",
    },
    {
      match: has(/uniqlo|gu|無印|muji|zara|hm|h&m|global work|グローバルワーク|シンプル|ベーシック|無地|白|黒|ネイビー|グレー/),
      profile: "ミニマル / ベーシック高見え",
      direction: "余白を広く取り、商品を端正に非対称配置し、巨大なタイトルと細い罫線でルックブック表紙にする",
      palette: "白、黒、グレー、ベージュを軸に、商品色を差し色として一点だけ使う",
      typography: "太すぎないゴシック体でコレクション名を大きく、英字は小さく整える",
      decoration: "装飾は細い罫線と小さな余白マーク程度に抑え、情報を盛りすぎない",
    },
    {
      match: has(/chanel|dior|celine|miumiu|miu miu|prada|loewe|hermes|fendi|gucci|パール|ゴールド|サテン|光沢|ビジュー|ジュエル/),
      profile: "ラグジュアリー / 上質モード",
      direction: "強い主役写真を大胆にクロップし、余白と細い文字だけで高級ブランド広告のように見せる",
      palette: "パールホワイト、シャンパン、黒、深いブラウンを使い、光沢感を上品に出す",
      typography: "大きな明朝体または細身セリフ体で、文字間をゆったり取る",
      decoration: "装飾は極小の光、細線、紙面の余白だけ。派手な星や大量のハートは禁止",
    },
    {
      match: has(/shein|wego|grl|韓国|ストリート|デニム|カーゴ|スニーカー|キャップ|スポーティ|カジュアル/),
      profile: "カジュアル / ストリートMIX",
      direction: "商品写真をコラージュ風に重ね、タイトルを大胆にずらし、紙面に動きのあるファッションZINE風にする",
      palette: "白、黒、デニムブルー、淡いピンクを使い、抜け感のある明るさにする",
      typography: "太めゴシックと手書き風の小文字を少し混ぜ、動きのある紙面にする",
      decoration: "マスキングテープ風、細い矢印、手書き線を少量使う。雑に見える切り貼りは禁止",
    },
    {
      match: has(/リネン|麻|コットン|綿|生成り|ナチュラル|カゴ|かご|麦わら|ベージュ|ブラウン|木|カフェ/),
      profile: "ナチュラル / やさしい日常服",
      direction: "紙の質感と自然光を感じる背景に、商品と大きなタイトルを大胆に余白配置したセレクトショップのカタログ表紙にする",
      palette: "アイボリー、生成り、淡いグリーン、木のブラウンを中心にする",
      typography: "やさしい明朝体と細いゴシック体を組み合わせ、読みやすく落ち着かせる",
      decoration: "植物線画、細い囲み線、余白を活かし、花や小物を増やしすぎない",
    },
    {
      match: has(/水着|水際|リゾート|マリン|サンダル|ブルー|水色|アクア|uv|紫外線/),
      profile: "リゾート / 透明感サマー",
      direction: "光と風を感じるリゾート誌の表紙にし、大きな余白面と大胆な写真配置で商品をきれいに見せる",
      palette: "白、アクアブルー、淡い砂色、透明感のある影色を使う",
      typography: "大きなタイトルは軽やかに、サブコピーは細く涼しげに配置する",
      decoration: "波線、光の粒、薄い布のような形を控えめに使い、海っぽさを上品に留める",
    },
  ];
  const selected = profiles.find((profile) => profile.match) || {
    profile: `${category}に合わせた上品なブランド広告風`,
    direction: "商品の色、素材、形を主役にして、表紙ごとに写真配置、文字位置、余白比率を大胆に変える",
    palette: "商品画像から主色を2色だけ拾い、白または淡い背景でまとめる",
    typography: "コレクション名を最も大きく、サブコピーは小さく端正に配置する",
    decoration: "細い罫線、余白、控えめな手書きアクセントだけを使い、既視感のあるテンプレ装飾を避ける",
  };
  return selected;
}

function markRoomCollectionStale() {
  const status = document.querySelector("#roomCollectionStatus");
  if (status) status.textContent = "再作成待ち";
}

function generateRoomCollectionSet() {
  const product = getSelectedRoomProduct();
  if (!product) return showToast("先に商品を選んでください");
  const draft = buildRoomCollectionSet(product);
  document.querySelector("#roomCollectionTitle").value = draft.title;
  document.querySelector("#roomCollectionBody").value = draft.body;
  document.querySelector("#roomCollectionCoverPrompt").value = draft.coverPrompt;
  document.querySelector("#roomCollectionAiPrompt").value = draft.aiPrompt;
  state.roomCollectionDrafts ||= [];
  state.roomCollectionDrafts.unshift(draft);
  state.roomCollectionDrafts = state.roomCollectionDrafts.slice(0, 50);
  const status = document.querySelector("#roomCollectionStatus");
  if (status) status.textContent = "作成済み";
  saveUserDecision("RoomCollectionDraft", draft.id, "generated", null, { title: draft.title, theme: draft.theme }, "new collection set");
  saveState();
  showToast("新規コレクション案を作りました");
  return draft;
}

function buildRoomCollectionSet(product) {
  const details = product.details || {};
  const brand = details.brand || "Hanako Select";
  const theme = document.querySelector("#roomCollectionTheme")?.value || "auto";
  const tone = document.querySelector("#roomCollectionTone")?.value || "editor";
  const themeInfo = resolveRoomCollectionTheme(product, theme);
  const oneLiner = buildRoomImageOneLiner(product);
  const coverCopy = buildRoomCollectionCoverCopy(product, brand, oneLiner);
  const relatedProducts = getRoomCollectionRelatedProducts(product, themeInfo);
  const title = buildRoomCollectionTitle(product, brand, themeInfo);
  const body = buildRoomCollectionBody(product, brand, title, themeInfo, tone, relatedProducts);
  const coverPrompt = buildRoomCollectionStandaloneCoverPrompt(product, brand, title, body, coverCopy, themeInfo, relatedProducts);
  const aiPrompt = buildRoomCollectionAiMasterPrompt(product, brand, title, body, coverPrompt, themeInfo, tone, relatedProducts);
  return {
    id: createId(),
    productId: product.id,
    productName: product.name,
    theme: themeInfo.id,
    tone,
    title,
    body,
    coverPrompt,
    aiPrompt,
    relatedProductIds: relatedProducts.map((item) => item.id),
    createdAt: new Date().toISOString(),
  };
}

function resolveRoomCollectionTheme(product, selectedTheme = "auto") {
  const text = `${product.name || ""} ${product.category || ""} ${product.hook || ""} ${product.details?.material || ""} ${product.details?.color || ""}`;
  const auto = /カーディガン|羽織|冷房|UV|シアー|薄手/.test(text)
    ? "cooling"
    : /旅行|トラベル|リゾート|水着|サンダル|軽い|洗える/.test(text)
      ? "travel"
      : /通勤|オフィス|ブラウス|パンツ|ジャケット|きれいめ/.test(text)
        ? "office"
        : /デート|女子会|ワンピース|レース|リボン|フリル/.test(text)
          ? "date"
          : Number(product.price) > 0 && Number(product.price) <= 3000
            ? "under3000"
            : "sameBrand";
  const id = selectedTheme === "auto" ? auto : selectedTheme;
  const map = {
    travel: { id, label: "旅行・お出かけ", titleSeed: "旅先でも可愛い", promise: "写真映えと着回しやすさを両立", audience: "週末のお出かけや旅行で失敗したくない人" },
    office: { id, label: "通勤・きれいめ", titleSeed: "きれいめ通勤", promise: "きちんと感を残しながら甘さを整える", audience: "大学・通勤・きれいめ予定をラクに整えたい人" },
    date: { id, label: "デート・女子会", titleSeed: "褒められガーリー", promise: "甘さを上品に見せて写真にも残しやすい", audience: "デートや女子会で可愛く見せたい人" },
    wave: { id, label: "骨格ウェーブ", titleSeed: "骨格ウェーブ優勝", promise: "重心を上げて、華奢見えとバランスを作る", audience: "上半身や腰位置の見え方を整えたい人" },
    cooling: { id, label: "冷房対策・気温差", titleSeed: "気温差に負けない", promise: "脱ぎ着しやすく、温度調整も可愛く見せる", audience: "朝晩や冷房の気温差に悩む人" },
    under3000: { id, label: "3000円以下", titleSeed: "プチプラ高見え", promise: "価格は軽く、見た目はきれいめに整える", audience: "失敗しにくいプチプラ服を探す人" },
    sameBrand: { id, label: "同ブランドまとめ", titleSeed: "ブランド買い足し候補", promise: "同じ世界観でコーデを組みやすくする", audience: "好きなブランドでまとめて選びたい人" },
  };
  return map[id] || map.sameBrand;
}

function getRoomCollectionRelatedProducts(product, themeInfo) {
  const brand = product.details?.brand || "";
  const category = product.category || "";
  const price = Number(product.price) || 0;
  const scored = (state.products || [])
    .filter((item) => item.id !== product.id)
    .map((item) => {
      let score = 0;
      if (brand && item.details?.brand === brand) score += 42;
      if (item.category === category) score += 18;
      if (themeInfo.id === "under3000" && Number(item.price) > 0 && Number(item.price) <= 3000) score += 25;
      if (themeInfo.id === "cooling" && /カーディガン|羽織|シアー|薄手|UV|冷房/.test(`${item.name} ${item.hook}`)) score += 25;
      if (themeInfo.id === "travel" && /旅行|洗える|軽い|サンダル|バッグ|ワンピ|リネン/.test(`${item.name} ${item.hook} ${item.category}`)) score += 22;
      if (themeInfo.id === "office" && /通勤|ブラウス|パンツ|ジャケット|きれいめ|バッグ/.test(`${item.name} ${item.hook} ${item.category}`)) score += 22;
      if (themeInfo.id === "date" && /ワンピ|レース|リボン|フリル|スカート|パール/.test(`${item.name} ${item.hook} ${item.category}`)) score += 22;
      if (themeInfo.id === "wave" && /ショート|ハイウエスト|リボン|フリル|カーデ|スカート/.test(`${item.name} ${item.hook} ${item.category}`)) score += 22;
      if (price && Number(item.price)) score += Math.max(0, 10 - Math.abs(Number(item.price) - price) / 1000);
      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((entry) => entry.item);
  return [product, ...scored].slice(0, 6);
}

function buildRoomCollectionTitle(product, brand, themeInfo) {
  const category = product.category || "ファッション";
  const titleOptions = [
    `${themeInfo.titleSeed} Collection`,
    `${themeInfo.titleSeed} ${category}`,
    `${brand} ${themeInfo.label}`,
    `${themeInfo.label} 可愛さラボ`,
    `${themeInfo.titleSeed} まとめ`,
  ];
  return titleOptions[hashText(`${product.id || product.name}:${themeInfo.id}:title`) % titleOptions.length].replace(/\s+/g, " ").trim();
}

function buildRoomCollectionBody(product, brand, title, themeInfo, tone, relatedProducts) {
  const countLine = relatedProducts.length >= 4 ? `まずは${relatedProducts.length}点から、雰囲気が近いものだけを厳選。` : "最初は少数精鋭で、似合う理由が伝わるものだけを追加。";
  const toneLine = {
    editor: "雑誌の小さな特集みたいに、見返すだけで次のコーデが決まる場所にします。",
    friendly: "礼儀正しく、でもちゃんと本音で、毎日の可愛い選びを少しラクにします。",
    sharp: "可愛いだけで盛りすぎず、着回しやすさと高見えをズバッと見ます。",
    luxury: "ブランド広告のように、余白と統一感まで大事にして選びます。",
  }[tone] || "見返すだけで、今日の可愛いが決まる場所にします。";
  return cleanRoomMultilineText(`${title}

${themeInfo.audience}へ。
${themeInfo.promise}アイテムを集めるコレクションです。

${countLine}
${toneLine}

PR/広告を含みます。気になる商品は、在庫・カラー・サイズ・クーポンを確認してから選んでください。`);
}

function buildRoomCollectionStandaloneCoverPrompt(product, brand, title, body, coverCopy, themeInfo, relatedProducts) {
  const products = relatedProducts.map((item, index) => `${index + 1}. ${item.name}
カテゴリ: ${item.category || "ファッション"}
ブランド: ${item.details?.brand || brand}
価格: ${item.price || "未取得"}
画像URL: ${item.image || "未登録"}
商品URL: ${item.url || "未登録"}`).join("\n\n");
  return adaptPromptToSelectedAi(`楽天ROOMの新規コレクション表紙画像を1枚作ってください。

【目的】
このコレクションへ入りたくなる、センスが良くて保存したくなる表紙にする。

【コレクション件名】
${title}

【本文の方向性】
${body}

【表紙に入れるテキスト】
・一番大きく: 「${title}」
・小さく: 「${coverCopy.moodLine}」
・小さく: 「${coverCopy.editLine}」
・カテゴリ: 「${coverCopy.categoryLabel}」
・「楽天ROOM」「ROOM」「STYLE EDIT」は入れない

【デザイン方針】
・正方形1:1、1536×1536px以上
・ブランドや商品の雰囲気に合わせた、毎回違うファッション雑誌の表紙風
・コレクション名を一番大きく、遠目でも読める主役見出しにする
・商品画像をコラージュ、切り抜き、雑誌紙面、ブランド広告風のどれかで大胆に使う
・商品が少ない場合は水増しせず、1〜2点を大きく見せる
・価格、レビュー数、ランキング、売上数、効能の数字は入れない
・外周の白い安全余白や額縁は不要。画面端までデザインしてよい
・文字は切らず、日本語の誤字、意味不明な言葉、造語、文字化けを絶対に入れない
・淡すぎる文字は禁止。読める濃さで上品にする

【使ってよい商品】
${products}

【禁止】
・未登録の商品を勝手に足さない
・商品URLや画像URLが読めない場合、読めない商品は想像で補完せず、読み取れる商品と上記の商品名だけで構成する
・ブランドロゴを勝手に作らない
・サービス名、広告っぽい過剰な売り文句、ウォーターマークを入れない

完成画像だけを返してください。説明文や別案は不要です。`);
}

function buildRoomCollectionAiMasterPrompt(product, brand, title, body, coverPrompt, themeInfo, tone, relatedProducts) {
  const products = relatedProducts.map((item, index) => `${index + 1}. ${item.name} / ${item.category || ""} / ${item.price || ""}円
商品URL: ${item.url || "未登録"}
画像URL: ${item.image || "未登録"}`).join("\n");
  return adaptPromptToSelectedAi(`あなたは楽天ROOMでレディースファッションを売るための編集者です。
以下の商品情報をもとに、新規コレクションを作るための3点を完成させてください。

1. コレクション件名
2. コレクション本文
3. コレクション表紙画像プロンプト

【今回の方向性】
${themeInfo.label}

【本文トーン】
${tone}

【初期案】
件名:
${title}

本文:
${body}

表紙画像プロンプト:
${coverPrompt}

【商品情報】
メイン商品: ${product.name}
ブランド: ${brand}
カテゴリ: ${product.category || ""}
${products}

【仕上げ条件】
・件名は短く、楽天ROOMのコレクション名として使いやすくする
・本文は150〜260文字程度。読みやすく、可愛く、でも売るための理由が伝わるようにする
・PR/広告を含むことが自然に伝わる表現にする
・表紙画像プロンプトは、生成AIへそのまま貼れる完成形にする
・商品を水増ししない。選んだ商品と同系統の商品だけで見せる
・表紙に「楽天ROOM」「ROOM」「STYLE EDIT」は入れない
・意味不明な日本語、造語、文字化け、切れた文字を入れない
・価格、割引、レビュー数は、取得できていない場合は書かない

出力は次の形式だけ:
【件名】
...

【本文】
...

【表紙画像プロンプト】
...`);
}

async function copyRoomCollectionAll() {
  const title = document.querySelector("#roomCollectionTitle")?.value || "";
  const body = document.querySelector("#roomCollectionBody")?.value || "";
  const coverPrompt = document.querySelector("#roomCollectionCoverPrompt")?.value || "";
  const aiPrompt = document.querySelector("#roomCollectionAiPrompt")?.value || "";
  const text = `【件名】\n${title}\n\n【本文】\n${body}\n\n【表紙画像プロンプト】\n${coverPrompt}\n\n【AIへ渡すまとめプロンプト】\n${aiPrompt}`.trim();
  if (!title && !body && !coverPrompt && !aiPrompt) return showToast("先に新規コレクション案を作ってください");
  await copyText(text);
}

async function openRoomCollectionAi() {
  let prompt = document.querySelector("#roomCollectionAiPrompt")?.value?.trim() || "";
  if (!prompt) {
    const draft = generateRoomCollectionSet();
    prompt = draft?.aiPrompt || "";
  }
  if (!prompt) return;
  await copyText(prompt, document.querySelector("#roomCollectionAiPrompt"));
  openGeminiDestination();
  showToast(`${getSelectedAiName()}へ貼り付けるプロンプトをコピーしました`);
}

async function copyRoomImagePrompt() {
  const output = document.querySelector("#roomImagePrompt");
  const product = getSelectedRoomProduct();
  if (!product) return showToast("先に商品を選んでください");
  const prompt = buildCurrentRoomImagePrompt(product);
  if (output) output.value = prompt;
  const copied = await copyText(prompt, output);
  if (copied) {
    const status = document.querySelector("#roomImagePromptStatus");
    if (status) status.textContent = "コピー済み";
  }
}

async function openRoomImageGemini() {
  const prompt = document.querySelector("#roomImagePrompt")?.value.trim();
  const selectedPhoto = getSelectedCoordinatePhoto();
  if (!prompt || !roomReferenceBoardDataUrl || (selectedPhoto && !roomReferenceBoardHasPerson)) {
    const prepared = await generateRoomImagePrompt(true);
    if (selectedPhoto && !roomReferenceBoardHasPerson) {
      showToast("本人写真を参照画像へ入れられませんでした。ホームで写真を選び直してください");
      return;
    }
    if (prepared && roomReferenceBoardDataUrl) {
      showToast("参照画像を準備しました。もう一度このボタンを押してください");
    }
    return;
  }
  const boardFile = dataUrlToFile(roomReferenceBoardDataUrl, "hanako-room-reference.jpg");
  const files = [boardFile];
  if (navigator.share && navigator.canShare?.({ files })) {
    try {
      void copyText(prompt);
      await navigator.share({
        title: "Hanako Style Studio・ROOM画像",
        text: prompt,
        files,
      });
      showToast(`${getSelectedAiName()}でコピー済みプロンプトを貼ってください`);
      return;
    } catch (error) {
      if (error?.name === "AbortError") return;
    }
  }
  await copyText(prompt);
  downloadReferenceFile(boardFile, "hanako-room-reference.jpg");
  openGeminiDestination();
  showToast(`参照画像を保存し、プロンプトをコピーしました。${getSelectedAiName()}へ画像1枚を添付してください`);
}

function generateRoomPost() {
  const product = getSelectedRoomProduct();
  if (!product) return showToast("先に商品を登録してください");
  const text = buildRoomPostText(product);
  if (!text) return;
  roomPostOutput.value = text;
  updateRoomCharacterCount();
  showToast("ROOM投稿文を作りました");
}

function buildRoomPostText(product) {
  if (!window.RoomReviewGenerator?.generateFromInfo) return showToast("ROOM生成エンジンを読み込めませんでした");
  const details = product.details || {};
  const descriptionParts = [
    product.hook,
    product.price,
    product.category,
    product.shopName,
    details.brand,
    details.shopName,
    details.genreName,
    details.category,
    details.color,
    details.size,
    details.material,
    details.description,
    details.caption,
    details.itemCaption,
    details.catchcopy,
    details.coupon,
    details.sale,
    details.rating ? `評価 ${details.rating}` : "",
    details.reviewCount ? `レビュー ${details.reviewCount}件` : "",
    details.itemPrice ? `価格 ${details.itemPrice}円` : "",
  ];
  const info = {
    title: product.name,
    description: descriptionParts
      .map((value) => String(value || "").trim())
      .filter(Boolean)
      .filter((value, index, values) => values.indexOf(value) === index)
      .join("。"),
    shopName: details.shopName || product.shopName || details.brand || "",
    brand: details.brand || product.shopName || "",
    category: product.category || details.category || "",
    genreName: details.genreName || product.category || "",
    variationSeed: ++roomGenerationVariant,
  };
  return cleanRoomMultilineText(window.RoomReviewGenerator.generateFromInfo(info));
}

function cleanRoomMultilineText(text) {
  return String(text || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]{2,}/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function formatRoomClipboard(text) {
  return cleanRoomMultilineText(text)
    .split("\n")
    .map((line) => line.trim() === "" ? "\u200B" : line)
    .join("\r\n");
}

async function copyRoomText(text) {
  if (!String(text || "").trim()) return showToast("先にROOM投稿文を作ってください");
  await copyText(formatRoomClipboard(text));
}

async function copyAndOpenRoomProduct() {
  const product = getSelectedRoomProduct();
  if (!product) return showToast("商品を選んでください");
  if (!roomPostOutput.value.trim()) generateRoomPost();
  if (!roomPostOutput.value.trim()) return;
  const copyPromise = copyRoomText(roomPostOutput.value);
  openRoomHelperAutoPost(product, product.url || product.sourceUrl || "");
  await copyPromise;
}

async function copyProductRoomPostAndOpen(productId) {
  const product = state.products.find((item) => item.id === productId);
  if (!product) return showToast("商品を選んでください");
  const text = buildRoomPostText(product);
  if (!text) return;
  const copyPromise = copyRoomText(text);
  openRoomHelperAutoPost(product, product.url || product.sourceUrl || "");
  await copyPromise;
  showToast("ROOM投稿文をコピーして投稿画面を開きました");
}

function downloadRoomExtension() {
  const link = document.createElement("a");
  link.href = "room-helper-extension-v1.zip";
  link.download = "hanako-room-helper-extension.zip";
  link.click();
  showToast("PC用ROOMヘルパーをダウンロードします");
}

function addCurrentRoomPostToQueue() {
  const product = getSelectedRoomProduct();
  if (!product) return showToast("商品を選んでください");
  if (!roomPostOutput.value.trim()) generateRoomPost();
  if (!roomPostOutput.value.trim()) return;
  const existing = state.roomQueue.find((item) => item.productId === product.id && !item.done);
  if (existing) {
    existing.text = cleanRoomMultilineText(roomPostOutput.value);
    existing.updatedAt = new Date().toISOString();
  } else {
    state.roomQueue.unshift({
      id: createId(),
      productId: product.id,
      productName: product.name,
      productUrl: product.url || "",
      image: product.image || "",
      text: cleanRoomMultilineText(roomPostOutput.value),
      done: false,
      createdAt: new Date().toISOString(),
    });
  }
  saveState();
  renderRoomQueue();
  showToast(existing ? "投稿待ちを更新しました" : "ROOM投稿待ちに追加しました");
}

function updateRoomCharacterCount() {
  const target = document.querySelector("#roomCharacterCount");
  if (target) target.textContent = `${Array.from(roomPostOutput?.value || "").length}文字`;
}

function renderRoomQueue() {
  if (!roomQueue) return;
  state.roomQueue ||= [];
  const pending = state.roomQueue.filter((item) => !item.done);
  document.querySelector("#roomQueueCount").textContent = `${pending.length}件`;
  if (!state.roomQueue.length) {
    roomQueue.innerHTML = `<p class="muted">投稿待ちはありません。商品を選んでROOM文を作成してください。</p>`;
    return;
  }
  roomQueue.innerHTML = state.roomQueue.map((item) => `
    <article class="room-queue-item ${item.done ? "done" : ""}">
      ${item.image ? `<img src="${escapeHtml(item.image)}" alt="">` : `<div class="room-queue-placeholder">R</div>`}
      <div class="room-queue-copy">
        <div class="room-queue-title"><strong>${escapeHtml(item.productName)}</strong><span>${item.done ? "投稿済み" : "投稿待ち"}</span></div>
        <p>${escapeHtml(trimText(item.text || item.copy || "", 150))}</p>
      </div>
      <div class="room-queue-actions">
        <button data-room-copy="${escapeHtml(item.id)}">コピー</button>
        <button data-room-open="${escapeHtml(item.id)}">ROOM投稿画面</button>
        <button data-room-done="${escapeHtml(item.id)}">${item.done ? "未投稿へ戻す" : "投稿済みにする"}</button>
        <button data-room-delete="${escapeHtml(item.id)}" aria-label="削除">×</button>
      </div>
    </article>
  `).join("");
  roomQueue.querySelectorAll("[data-room-copy]").forEach((button) => button.addEventListener("click", () => {
    const item = state.roomQueue.find((entry) => entry.id === button.dataset.roomCopy);
    if (item) copyRoomText(item.text || item.copy || "");
  }));
  roomQueue.querySelectorAll("[data-room-open]").forEach((button) => button.addEventListener("click", () => {
    const item = state.roomQueue.find((entry) => entry.id === button.dataset.roomOpen);
    const product = state.products.find((entry) => entry.id === item?.productId);
    openRakutenRoomPostScreen(product, item?.productUrl || product?.url || "");
  }));
  roomQueue.querySelectorAll("[data-room-done]").forEach((button) => button.addEventListener("click", () => {
    const item = state.roomQueue.find((entry) => entry.id === button.dataset.roomDone);
    if (!item) return;
    item.done = !item.done;
    item.postedAt = item.done ? new Date().toISOString() : "";
    const product = state.products.find((entry) => entry.id === item.productId);
    if (item.productId) sendProductToPipeline(item.productId, item.done ? "投稿済み" : "文章完成", false);
    if (item.done) {
      if (product) {
        product.opsDecision = "posted";
        rememberOwnRoomPostedProduct(product, "room-helper-posted");
      } else {
        importOwnRoomPostedItems(item.productUrl || item.productName || "");
      }
    } else if (product) {
      forgetOwnRoomPostedProduct(product);
      if (product.opsDecision === "posted") product.opsDecision = "pending";
    }
    saveState();
    renderRoomQueue();
    renderOpsPipeline();
    renderDailySelection();
    renderProducts();
    renderOwnRoomPostedPanel();
  }));
  roomQueue.querySelectorAll("[data-room-delete]").forEach((button) => button.addEventListener("click", () => {
    state.roomQueue = state.roomQueue.filter((entry) => entry.id !== button.dataset.roomDelete);
    saveState();
    renderRoomQueue();
  }));
}

function renderAngleOptions() {
  const angleSelect = document.querySelector("#angleSelect");
  angleSelect.innerHTML = "";
  const product = state.products.find((item) => item.id === selectedProduct.value) || state.products[0];
  const isTravel = product?.category === "ホテル・旅行";
  const presets = isTravel ? travelAnglePresets[activePlatform] : anglePresets[activePlatform];
  presets.forEach((angle) => {
    const option = document.createElement("option");
    option.value = angle;
    option.textContent = angle;
    angleSelect.appendChild(option);
  });
  renderTravelSettings(product, isTravel);
}

function parseProductDetails(value) {
  try {
    return JSON.parse(String(value || "{}"));
  } catch {
    return {};
  }
}

function renderTravelSettings(product, isTravel) {
  const settings = document.querySelector("#travelSettings");
  const fashionSettings = document.querySelector("#fashionSettings");
  if (!settings) return;
  settings.hidden = !isTravel;
  if (fashionSettings) fashionSettings.hidden = isTravel;
  if (!isTravel) renderFashionFacts(product);
  if (!isTravel) return;
  const details = product?.details || {};
  const facts = [
    details.location,
    details.rating ? `評価 ${details.rating}${details.reviewCount ? `（${details.reviewCount}件）` : ""}` : "",
    details.checkin ? `チェックイン ${details.checkin}` : "",
    details.checkout ? `チェックアウト ${details.checkout}` : "",
    ...(details.amenities || []).slice(0, 3),
  ].filter(Boolean);
  document.querySelector("#travelFacts").textContent = facts.length
    ? facts.join(" / ")
    : "料金・アクセス・客室条件は予約画面で確認してください。";
}

function renderFashionFacts(product) {
  const target = document.querySelector("#fashionFacts");
  if (!target) return;
  const details = product?.details || {};
  const facts = [
    details.brand,
    details.color,
    details.material,
    details.rating ? `評価 ${details.rating}${details.reviewCount ? `（${details.reviewCount}件）` : ""}` : "",
  ].filter(Boolean);
  target.textContent = facts.length ? facts.join(" / ") : "素材・サイズ・色は商品ページで確認してください。";
}

function generateEditorialPost(isVariation) {
  const product = getSocialPrimarySubject();
  if (!product) return showToast("先に商品を登録してください");
  generationVariant = isVariation ? generationVariant + 1 : 0;
  if (!getSocialCreativeProfile().hanakoMode) applySocialLotterySelections(product, true);
  const context = buildEditorialContext(product);
  lastGenerationContext = context;
  lastGenerated = context.isHanakoMode ? generateHanakoLifestyleCopy(context, generationVariant) : generatePremiumCopy(context);
  postOutput.value = lastGenerated;
  markSocialGeminiPromptStale();
  generateBothSocialGeminiPrompts(true, false);
  const learnedLabel = context.learnedPattern.sampleSize >= 2 ? "実績から最適化" : "新規テスト";
  document.querySelector("#outputMeta").textContent = `${activePlatform} / 18構成から自動選抜 / ${viralPatternLabels[context.viralPattern]} / ${learnedLabel} / ${context.ownershipVoice.status}`;
  renderChecks(lastGenerated);
  rememberGeneration(lastGenerated);
  const teacherIncluded = document.querySelector("#snsIncludeHanakoTeacher")?.checked;
  showToast(isVariation
    ? `切り口を変えて別案と${teacherIncluded ? "先生入り" : ""}画像指示を作りました`
    : `投稿文と${teacherIncluded ? "先生入り" : ""}画像指示を作りました`);
}

function generateThreeEditorialPosts() {
  const product = getSocialPrimarySubject();
  if (!product) return showToast("先に商品を登録してください");
  const versions = [];
  if (!getSocialCreativeProfile().hanakoMode) applySocialLotterySelections(product, true);
  const experimentPatterns = getExperimentPatterns(activePlatform, document.querySelector("#goalSelect").value);
  for (let index = 0; index < 3; index += 1) {
    generationVariant += 1;
    const context = buildEditorialContext(product);
    context.hookType = ["scene", "confession", "question"][index];
    context.viralPattern = experimentPatterns[index];
    context.products = buildSocialProductSet(product, {
      angle: context.angle,
      viralPattern: context.viralPattern,
      priority: context.fashionPriority,
      concern: context.fashionConcern,
      travelPriority: context.travelPriority,
    });
    versions.push(`━━━━━━━━━━\n案${index + 1}｜${hookTypeLabels[context.hookType]}・${viralPatternLabels[context.viralPattern]}\n━━━━━━━━━━\n${context.isHanakoMode ? generateHanakoLifestyleCopy(context, index) : generatePremiumCopy(context)}`);
    lastGenerationContext = context;
  }
  lastGenerated = versions.join("\n\n");
  postOutput.value = lastGenerated;
  markSocialGeminiPromptStale();
  generateBothSocialGeminiPrompts(true, false);
  document.querySelector("#outputMeta").textContent = `${activePlatform} / 3つの共感アプローチを比較 / 購入状況に合う表現`;
  renderChecks(lastGenerated);
  const teacherIncluded = document.querySelector("#snsIncludeHanakoTeacher")?.checked;
  showToast(`3案と${teacherIncluded ? "先生入り" : ""}画像の指示をまとめて作りました`);
}

function getExperimentPatterns(platform, goal) {
  const learned = getPerformanceInsight(platform, document.querySelector("#optimizationSelect")?.value || "balanced");
  const byGoal = {
    save: ["checklist", "comparison", "beforeafter"],
    room: ["comparison", "costperwear", "mistake"],
    reply: ["microstory", "commentreply", "unpopular"],
    follow: ["microstory", "beforeafter", "ranking"],
  };
  const candidates = learned.sampleSize >= 2
    ? [learned.pattern, ...(byGoal[goal] || byGoal.save)]
    : byGoal[goal] || byGoal.save;
  return [...new Set(candidates)].concat(["comparison", "checklist", "microstory"]).slice(0, 3);
}

function getSocialPatternCandidates(goal, platform, learned = null) {
  const byGoal = {
    save: ["minilesson", "observation", "checklist", "trendbrief", "beforeafter", "ranking"],
    room: ["editorpick", "scenestory", "costperwear", "mistake", "mythbuster"],
    reply: ["observation", "commentreply", "scenestory", "mythbuster", "unpopular"],
    follow: ["trendbrief", "scenestory", "observation", "editorpick", "microstory"],
  };
  const platformPatterns = platformSafe(platform) === "threads"
    ? ["observation", "scenestory", "commentreply", "mythbuster", "microstory"]
    : platformSafe(platform) === "instagram"
      ? ["minilesson", "editorpick", "trendbrief", "checklist", "beforeafter"]
      : ["trendbrief", "mythbuster", "observation", "minilesson", "checklist"];
  const learnedList = learned?.sampleSize >= 2 ? [learned.pattern] : [];
  return [...new Set([...learnedList, ...(byGoal[goal] || byGoal.save), ...platformPatterns])]
    .filter((pattern) => viralPatternLabels[pattern]);
}

function chooseSocialLotteryValue(kind, platform, candidates, salt = "") {
  const cleanCandidates = [...new Set((candidates || []).filter(Boolean))];
  if (!cleanCandidates.length) return "";
  state.socialLotteryHistory ||= { angle: {}, pattern: {} };
  state.socialLotteryHistory[kind] ||= {};
  const key = platform || "all";
  const history = Array.isArray(state.socialLotteryHistory[kind][key])
    ? state.socialLotteryHistory[kind][key].filter((value) => cleanCandidates.includes(value))
    : [];
  const avoidCount = Math.min(Math.max(2, Math.floor(cleanCandidates.length / 2)), 5);
  const recent = new Set(history.slice(0, avoidCount));
  let pool = cleanCandidates.filter((value) => !recent.has(value));
  if (!pool.length) pool = cleanCandidates;
  const counts = new Map(cleanCandidates.map((value) => [value, history.filter((item) => item === value).length]));
  const minCount = Math.min(...pool.map((value) => counts.get(value) || 0));
  pool = pool.filter((value) => (counts.get(value) || 0) === minCount);
  const index = hashText(`${kind}-${key}-${salt}-${Date.now().toString().slice(0, -3)}-${history.join("|")}`) % pool.length;
  const selected = pool[index];
  state.socialLotteryHistory[kind][key] = [selected, ...history.filter((value) => value !== selected)].slice(0, SOCIAL_LOTTERY_HISTORY_LIMIT);
  return selected;
}

function applySocialLotterySelections(product, quiet = false) {
  if (!product) return;
  const angleSelect = document.querySelector("#angleSelect");
  const audienceSelect = document.querySelector("#audienceSelect");
  const patternSelect = document.querySelector("#viralPatternSelect");
  const goal = document.querySelector("#goalSelect")?.value || "save";
  const optimization = document.querySelector("#optimizationSelect")?.value || "balanced";
  const learned = getPerformanceInsight(activePlatform, optimization);
  if (angleSelect) {
    const angleCandidates = [...angleSelect.options].map((option) => option.value).filter(Boolean);
    const selectedAngle = chooseSocialLotteryValue("angle", activePlatform, angleCandidates, `${product.id}-${goal}`);
    if (selectedAngle && [...angleSelect.options].some((option) => option.value === selectedAngle)) angleSelect.value = selectedAngle;
  }
  if (audienceSelect && (audienceSelect.value === "auto" || !audienceSelect.value || audienceSelect.dataset.socialAutoAudience === "true")) {
    const audienceCandidates = getSocialAudienceCandidates(product, {
      platform: activePlatform,
      angle: angleSelect?.value || "",
      goal,
      optimization,
    });
    const selectedAudience = chooseSocialLotteryValue("audience", activePlatform, audienceCandidates, `${product.id}-${goal}-${angleSelect?.value || ""}`);
    if (selectedAudience && [...audienceSelect.options].some((option) => option.value === selectedAudience)) {
      audienceSelect.dataset.socialAutoAudience = "true";
      audienceSelect.dataset.socialAutoAudienceValue = selectedAudience;
      audienceSelect.value = "auto";
    }
  }
  if (patternSelect) {
    const patternCandidates = getSocialPatternCandidates(goal, activePlatform, learned);
    const selectedPattern = chooseSocialLotteryValue("pattern", activePlatform, patternCandidates, `${product.id}-${goal}-${angleSelect?.value || ""}`);
    if (selectedPattern && [...patternSelect.options].some((option) => option.value === selectedPattern)) patternSelect.value = selectedPattern;
  }
  saveGeneratorPreferences();
  if (!quiet) showToast("切り口と投稿型を偏りにくいクジで選びました");
}

function productTextForTheme(product) {
  const details = product?.details || {};
  return [
    product?.name,
    product?.category,
    product?.price,
    product?.hook,
    details.brand,
    details.color,
    details.material,
    details.description,
  ].filter(Boolean).join(" ");
}

function socialComplementCategories(category) {
  const map = {
    トップス: ["スカート", "パンツ", "バッグ", "シューズ", "アクセサリー"],
    ワンピース: ["バッグ", "シューズ", "アクセサリー", "アウター"],
    アウター: ["トップス", "ワンピース", "パンツ", "バッグ"],
    スカート: ["トップス", "バッグ", "シューズ", "アクセサリー"],
    パンツ: ["トップス", "バッグ", "シューズ", "アクセサリー"],
    バッグ: ["トップス", "ワンピース", "スカート", "シューズ"],
    シューズ: ["ワンピース", "スカート", "パンツ", "バッグ"],
    アクセサリー: ["トップス", "ワンピース", "バッグ"],
  };
  return map[category] || ["トップス", "スカート", "パンツ", "バッグ", "シューズ", "アクセサリー"];
}

function scoreSocialSupportingProduct(main, candidate, meta) {
  if (!candidate || candidate.id === main.id) return -999;
  const mainText = productTextForTheme(main);
  const candidateText = productTextForTheme(candidate);
  const sameTravelType = (candidate.category === "ホテル・旅行") === (main.category === "ホテル・旅行");
  if (!sameTravelType) return -999;
  const sameCategory = candidate.category === main.category;
  const complementary = socialComplementCategories(main.category).includes(candidate.category);
  const mainBrand = main.details?.brand || "";
  const candidateBrand = candidate.details?.brand || "";
  const pattern = meta.viralPattern;
  const angle = `${meta.angle || ""} ${meta.priority || ""} ${meta.concern || ""}`;
  let score = 0;
  if (["comparison", "ranking", "checklist", "costperwear"].includes(pattern)) score += sameCategory ? 34 : complementary ? 10 : 0;
  if (["microstory", "beforeafter", "mistake", "commentreply"].includes(pattern)) score += complementary ? 28 : sameCategory ? 12 : 4;
  if (/着回し|コーデ|組み合わせ|デート|通勤|大学|カフェ|旅行/.test(angle)) score += complementary ? 20 : 0;
  if (/比較|ランキング|セール|予算|チェック/.test(angle)) score += sameCategory ? 18 : 0;
  if (mainBrand && candidateBrand && mainBrand === candidateBrand) score += 14;
  if (main.details?.color && candidate.details?.color && main.details.color === candidate.details.color) score += 5;
  if (/SALE|セール|OFF|クーポン|値下げ/i.test(mainText) && /SALE|セール|OFF|クーポン|値下げ/i.test(candidateText)) score += 8;
  if (/高見え|きれいめ|大人|上品/.test(mainText) && /高見え|きれいめ|大人|上品/.test(candidateText)) score += 8;
  if (/骨格|ウェーブ|細見え|華奢|体型|ウエスト|脚長/.test(mainText) && /骨格|ウェーブ|細見え|華奢|体型|ウエスト|脚長/.test(candidateText)) score += 7;
  if (candidate.image) score += 4;
  else score -= 6;
  if (candidate.url) score += 3;
  score += hashText(`${main.id}-${candidate.id}-${meta.viralPattern}-${meta.angle}`) % 5;
  return score;
}

function describeSocialProductRelation(main, product, meta) {
  if (product.id === main.id) return "主役商品。投稿の結論と画像の中心にする";
  if (product.category === main.category) {
    if (meta.viralPattern === "comparison") return "同カテゴリ比較候補。違いが分かる軸だけに使う";
    if (meta.viralPattern === "ranking") return "目的別候補。順位や順番を作る時だけ使う";
    return "同カテゴリ候補。買う前チェックや選び方の比較に使う";
  }
  if (socialComplementCategories(main.category).includes(product.category)) return "主役商品に合わせる補完アイテム。コーデ全体のテーマを作る時に使う";
  return "関連候補。テーマに合う場合だけ控えめに使う";
}

function buildSocialProductSet(main, meta) {
  const ranked = state.products
    .filter((item) => item?.id && item.id !== main.id)
    .map((item) => ({ item, score: scoreSocialSupportingProduct(main, item, meta) }))
    .filter((entry) => entry.score > -100)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((entry) => ({ ...entry.item, socialRelation: describeSocialProductRelation(main, entry.item, meta), socialFitScore: entry.score }));
  return [{ ...main, socialRelation: describeSocialProductRelation(main, main, meta), socialFitScore: 100 }, ...ranked];
}

function buildEditorialContext(product) {
  const isHanakoMode = getSocialCreativeProfile().hanakoMode;
  const seasonValue = document.querySelector("#seasonSelect").value;
  const season = seasonValue === "auto" ? currentSeason() : seasonValue;
  const goal = document.querySelector("#goalSelect").value;
  const optimization = document.querySelector("#optimizationSelect").value;
  const tone = document.querySelector("#toneSelect").value;
  const brief = document.querySelector("#postBrief").value.trim();
  const emotionValue = document.querySelector("#emotionSelect").value;
  const hookValue = document.querySelector("#hookSelect").value;
  const hookType = hookValue === "auto" ? pick(["scene", "confession", "question", "contrarian", "specific", "whisper"], generationVariant + product.name.length) : hookValue;
  const ownership = document.querySelector("#ownershipSelect").value;
  const isTravel = product.category === "ホテル・旅行";
  const travelCompanion = document.querySelector("#travelCompanionSelect")?.value || "girls";
  const travelPriority = document.querySelector("#travelPrioritySelect")?.value || "access";
  const fashionOccasion = document.querySelector("#fashionOccasionSelect")?.value || "campus";
  const fashionPriority = document.querySelector("#fashionPrioritySelect")?.value || "versatility";
  const fashionConcern = document.querySelector("#fashionConcernSelect")?.value || "upper";
  const angle = document.querySelector("#angleSelect").value;
  const audienceValue = document.querySelector("#audienceSelect").value;
  const audience = audienceValue === "auto" || !audienceValue
    ? document.querySelector("#audienceSelect").dataset.socialAutoAudienceValue || pickSocialAudience(product, { platform: activePlatform, angle, goal, optimization })
    : audienceValue;
  const emotion = emotionValue === "auto" ? inferEmotion(audience, product.category, generationVariant) : emotionValue;
  const viralValue = document.querySelector("#viralPatternSelect").value;
  const learnedPattern = getPerformanceInsight(activePlatform, optimization);
  const viralPattern = viralValue === "auto"
    ? learnedPattern.sampleSize >= 2
      ? learnedPattern.pattern
      : inferViralPattern(goal, platformSafe(activePlatform), generationVariant)
    : viralValue;
  const products = isHanakoMode ? [product] : buildSocialProductSet(product, {
    angle,
    viralPattern,
    priority: fashionPriority,
    concern: fashionConcern,
    travelPriority,
  });
  const seed = hashText(`${product.id}-${activePlatform}-${generationVariant}-${Date.now().toString().slice(0, -4)}`);
  return {
    product,
    products,
    isHanakoMode,
    platform: activePlatform,
    angle,
    audience,
    audienceLabel: audienceLabels[audience],
    goal,
    optimization,
    learnedPattern,
    tone,
    emotion,
    hookType,
    ownership,
    isTravel,
    travelCompanion,
    travelPriority,
    travelCompanionLabel: travelCompanionLabels[travelCompanion],
    travelPriorityLabel: travelPriorityLabels[travelPriority],
    fashionOccasion,
    fashionPriority,
    fashionConcern,
    fashionOccasionLabel: fashionOccasionLabels[fashionOccasion],
    fashionPriorityLabel: fashionPriorityLabels[fashionPriority],
    fashionConcernLabel: fashionConcernLabels[fashionConcern],
    viralPattern,
    brief,
    season,
    seasonLabel: seasonLabels[season],
    seed,
    style: categoryStyles[resolveCategoryStyleKey(product.category)] || categoryStyles.トップス,
    roomLine: isHanakoMode ? "" : product.url
      ? product.category === "ホテル・旅行"
        ? `楽天トラベルでプランを確認\nPR ${product.url}`
        : `ROOMはこちら\nPR ${product.url}`
      : ["owned", "favorite"].includes(ownership)
        ? "愛用品はプロフィールの楽天ROOMにまとめています"
        : "気になる候補はプロフィールの楽天ROOMにまとめています",
    disclosure: isHanakoMode ? "" : "※アフィリエイトを含みます",
    empathy: empathyLibrary[emotion],
    ownershipVoice: product.category === "ホテル・旅行" ? travelOwnershipVoices[ownership] : ownershipVoices[ownership],
  };
}

function generateHanakoLifestyleCopy(context, variant = 0) {
  const idea = hanakoIdeaCatalog.find((item) => item.id === getSocialCreativeProfile().hanakoIdea) || hanakoIdeaCatalog[0];
  const copies = {
    vegetable: ["今日の色、なんだか元気が出る🥬\n旬って見ているだけでも楽しいね。", "形も色も、ひとつずつ違うのが好き。\n今日いちばん気になる野菜はどれ？", "朝の野菜って、少しだけ光って見える。\n今日もゆっくり始めよう☺️"],
    piano: ["弾く前の静かな時間が、けっこう好き🎹\n今夜はどんな音が似合うかな。", "一日の終わりに、鍵盤へ触れる時間。\n少しだけ気持ちが整う。", "この音を出す前から、もう好き。\nおつかれさまの夜です🌙"],
    tsukemen: ["ひと口目で、今日ちょっと幸せ🍜\n濃いめとあっさり、どっち派？", "つけ麺の日は朝から少しごきげん。\n今日はどんな味が食べたい？", "麺を持ち上げた瞬間がいちばんわくわくする。\nいただきます☺️"],
    fashion: ["鏡の前で最後まで迷ったのは、この色。\n今日は甘めときれいめ、どっち寄り？", "小物ひとつで、いつもの服が少し違って見える👜", "頑張りすぎない日の服が、いちばん自分らしいかも。"],
    citywalk: ["夕方の風がちょうどよくて、少しだけ遠回り。", "街の光が変わる時間、なんとなく歩きたくなる。\n今日はどんな一日だった？", "知らない角を曲がるだけで、ちょっと旅みたい☺️"],
    travel: ["いつかこの景色の中を歩いてみたい。\n旅ならどんな服で行く？", "次の旅で見たい色を、ひとつ見つけた。", "知らない街の朝を想像する時間も、旅の一部かも✈️"],
    reset: ["少し立ち止まるだけで、気分が戻ってくる。\n今日は何でひと休みする？", "あたたかい飲み物と、静かな時間。\nそれだけで今日は充分☺️", "急がない時間を、ちゃんと作る日。"],
    bar: ["間接照明の下だと、一日が少しやさしく見える。", "夜の静けさに、グラスの音がひとつ。\n今日もおつかれさま。", "一日の終わりに似合う音を探してる🌙"],
    afterdate: [
      "今夜は帰りたくないって言ったら、困りますか？",
      "あと少しだけ一緒にいたい、は欲張りかな。",
      "帰る方向は分かってるのに、まだ歩き出せない🌙",
      "もう少しだけ話したいって言ったら、付き合ってくれる？",
      "楽しい夜ほど、さよならが下手になる。",
      "次の角まで遠回りしない？ まだ帰りたくない気分。",
    ],
    lasttrain: ["終電、もう一本だけ見送ったら困る？", "時計を見たのに、まだ帰るって言えない。", "次の電車でもいいなら、もう少し話したい🌙"],
    umbrella: ["もう少しだけ、雨が止まなくてもいいかも☔", "傘ってこんなに近かったっけ。", "駅までゆっくり歩いてもいい？"],
    sleeve: ["寒いからって理由なら、もう少し近くてもいい？", "袖、少しだけ借りてもいいですか。", "手じゃなくて袖をつかむくらいが、今はちょうどいい。"],
    gate: ["ちゃんと帰るつもりだったのに、振り返っちゃった。", "改札の前って、急にさみしくなる。", "もう一回だけ名前を呼んでくれたら、戻るかも。"],
    handhold: ["言わなくても、手をつないでくれる？", "触れそうで触れない距離が、いちばん緊張する。", "あと少しだけ、手を近づけてもいい？"],
  };
  const selectedCopies = copies[idea.id] || copies.reset;
  return selectedCopies[variant % selectedCopies.length];
}

function getHanakoDedicatedShotCount(profile = getSocialCreativeProfile()) {
  if (profile.hanakoInstagramMode) return profile.hanakoInstagramBuzzKawaiiMode || profile.hanakoInstagramOutingBuzzMode ? 4 : 3;
  if (profile.hanakoThreadsMode) return profile.hanakoThreadsAbMode ? 2 : profile.hanakoGrocerStoryMode ? 8 : [2, 3, 4].includes(profile.threadsImageCount) ? profile.threadsImageCount : 3;
  return 0;
}

function renderHanakoShotControl(profile = getSocialCreativeProfile()) {
  const count = getHanakoDedicatedShotCount(profile);
  const control = document.querySelector("#snsHanakoShotControl");
  const select = document.querySelector("#snsHanakoShotIndex");
  if (!control || !select) return 0;
  control.hidden = !count;
  [...select.options].forEach((option, index) => { option.hidden = index >= count; option.disabled = index >= count; });
  if (Number(select.value) >= count) select.value = "0";
  const imageButton = document.querySelector("#sendSocialGeminiImage");
  if (imageButton) imageButton.innerHTML = count ? `<span>1</span>${Number(select.value) + 1}枚目の画像を1枚作る` : "<span>1</span>画像と投稿文を作る";
  return Number(select.value) || 0;
}

function generateSocialGeminiImagePrompt(quiet = false, rerollLottery = true) {
  const data = getSocialGeminiPromptData(rerollLottery);
  if (!data) return false;
  if (data.includeHanakoTeacher) {
    data.hanakoTeacher = resolveSocialHanakoTeacher(true);
    data.hanakoComment = chooseSocialHanakoComment(data, true);
    updateSocialHanakoTeacherPreview();
  }
  const shotIndex = renderHanakoShotControl(data.context.creativeProfile);
  snsGeminiPrompt.value = adaptPromptToSelectedAi(buildSocialGeminiImagePrompt(data, shotIndex));
  socialGeminiPromptNeedsRefresh = false;
  setSocialGeminiMode("image");
  setSocialGeminiStatus(`${activePlatform}画像・投稿文用`);
  if (!quiet) showToast(`${activePlatform}の画像と投稿文プロンプトを作りました`);
  renderSocialGeminiProgress();
  void prepareSocialReferenceBoard(data);
  return true;
}

function generateBothSocialGeminiPrompts(quiet = false, rerollLottery = true) {
  const data = getSocialGeminiPromptData(rerollLottery);
  if (!data) return false;
  if (data.includeHanakoTeacher) {
    data.hanakoTeacher = resolveSocialHanakoTeacher(true);
    data.hanakoComment = chooseSocialHanakoComment(data, true);
    updateSocialHanakoTeacherPreview();
  }
  const shotIndex = renderHanakoShotControl(data.context.creativeProfile);
  snsGeminiPrompt.value = adaptPromptToSelectedAi(buildSocialGeminiImagePrompt(data, shotIndex));
  snsGeminiCopyPrompt.value = adaptPromptToSelectedAi(buildSocialGeminiCopyPrompt(data));
  socialGeminiPromptNeedsRefresh = false;
  setSocialGeminiStatus(`${activePlatform}の画像・投稿文用`);
  if (!quiet) showToast(`${activePlatform}の2つのプロンプトを作りました`);
  renderSocialGeminiProgress();
  void prepareSocialReferenceBoard(data);
  return true;
}

function generateSocialGeminiCopyPrompt(quiet = false, rerollLottery = true) {
  const data = getSocialGeminiPromptData(rerollLottery);
  if (!data) return false;
  snsGeminiCopyPrompt.value = adaptPromptToSelectedAi(buildSocialGeminiCopyPrompt(data));
  socialGeminiPromptNeedsRefresh = false;
  setSocialGeminiMode("copy");
  setSocialGeminiStatus(`${activePlatform}投稿文用`);
  if (!quiet) showToast(`${activePlatform}の投稿文プロンプトを作りました`);
  renderSocialGeminiProgress();
  return true;
}

function sendSocialGeminiToGemini(mode) {
  const generated = generateBothSocialGeminiPrompts(true);
  if (generated) copyAndOpenSocialGemini(mode);
}

async function shareSocialReferenceToGemini() {
  const prompt = snsGeminiPrompt.value.trim();
  const dedicatedShot = getHanakoDedicatedShotCount() > 0;
  if (!prompt || socialGeminiPromptNeedsRefresh || !socialReferenceBoardDataUrl) {
    const generated = generateBothSocialGeminiPrompts(true);
    if (!generated) return;
    const prepared = await prepareSocialReferenceBoard();
    if (prepared) showToast("参照画像を準備しました。もう一度このボタンを押してください");
    return;
  }
  const boardFile = dataUrlToFile(socialReferenceBoardDataUrl, `hanako-${activePlatform.toLowerCase()}-reference.jpg`);
  const files = [boardFile];
  if (navigator.share && navigator.canShare?.({ files })) {
    try {
      void copyText(prompt);
      await navigator.share({
        title: `Hanako Style Studio・${activePlatform}画像`,
        text: prompt,
        files,
      });
      showToast(dedicatedShot ? `${getSelectedAiName()}で今回の画像を1枚だけ作ってください。次の画像は番号を切り替えます` : `${getSelectedAiName()}でコピー済みプロンプトを貼ると、画像と投稿文を作れます`);
      return;
    } catch (error) {
      if (error?.name === "AbortError") return;
    }
  }
  await copyText(prompt);
  downloadReferenceFile(boardFile, `hanako-${activePlatform.toLowerCase()}-reference.jpg`);
  openGeminiDestination();
  showToast(dedicatedShot ? `参照画像と今回の1カット用プロンプトを用意しました。${getSelectedAiName()}では画像1枚だけ作ってください` : `参照画像を保存し、プロンプトをコピーしました。${getSelectedAiName()}へ画像1枚を添付すると画像と投稿文を作れます`);
}

async function prepareSocialReferenceBoard(existingData = null) {
  const data = existingData || getSocialGeminiPromptData();
  if (!data) return false;
  updateSocialReferenceBoardPreview("SNS画像ボードを作成中...");
  const photo = getSelectedCoordinatePhoto();
  let photoWarning = "";
  try {
    if (photo) {
      try {
        await loadCoordinatePhotoPreview(photo);
        if (!coordinatePhotoDataUrl) {
          await ensureSelectedCoordinatePhotoUrl();
          await loadCoordinatePhotoPreview(photo);
        }
      } catch (photoError) {
        coordinatePhotoDataUrl = "";
        photoWarning = `本人写真は読み込めなかったため、PERSON欄なしで作成しました（${photoError?.message || "写真取得失敗"}）`;
      }
    }
    data.hanakoTeacher = currentSocialHanakoTeacher;
    data.hanakoComment = currentSocialHanakoComment;
    await drawSocialReferenceBoard(data);
    updateSocialReferenceBoardPreview(photoWarning || "SNS画像ボード作成済み。保存または選んだAIへ共有できます。");
    if (data.context.isHanakoMode) {
      showToast("商品なしのハナ日常投稿ボードを作りました");
    } else if (!data.context.product.image) {
      showToast("商品画像なしのURL参照ボードを作りました");
    } else if (photoWarning) {
      showToast("本人写真なしでSNS画像ボードを作りました");
    } else if (!photo) {
      showToast("本人写真なしのSNS参照画像ボードを作りました");
    }
    return true;
  } catch (error) {
    updateSocialReferenceBoardPreview(error.message || "SNS画像ボードを作れませんでした");
    showToast(error.message || "SNS参照画像を作れませんでした");
    return false;
  }
}

function updateSocialReferenceBoardPreview(message = "") {
  const frame = document.querySelector("#snsReferenceBoardCanvas");
  const status = document.querySelector("#snsReferenceBoardStatus");
  const downloadButton = document.querySelector("#snsDownloadReferenceBoard");
  if (!frame) return;
  if (socialReferenceBoardDataUrl) {
    frame.innerHTML = `<img src="${socialReferenceBoardDataUrl}" alt="SNS画像ボードのプレビュー">`;
    if (downloadButton) downloadButton.disabled = false;
    if (status) status.textContent = message || "SNS画像ボード作成済み。AIへ渡す前に内容を確認できます。";
    return;
  }
  frame.innerHTML = `<span>${escapeHtml(message || "まだ画像ボードは作られていません")}</span>`;
  if (downloadButton) downloadButton.disabled = true;
  if (status) status.textContent = message || "「画像と投稿文を作る」を押すと、ここにAIへ渡す画像ボードが表示されます。";
}

function downloadSocialReferenceBoard() {
  if (!socialReferenceBoardDataUrl) return showToast("先にSNS画像ボードを作ってください");
  const boardFile = dataUrlToFile(socialReferenceBoardDataUrl, `hanako-${activePlatform.toLowerCase()}-reference.jpg`);
  downloadReferenceFile(boardFile, `hanako-${activePlatform.toLowerCase()}-reference.jpg`);
  showToast("SNS画像ボードを保存しました");
}

async function drawSocialReferenceBoard(data) {
  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 1000;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fffafb";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#2f2529";
  ctx.font = "700 34px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText(`${activePlatform.toUpperCase()} REFERENCE BOARD`, 54, 60);
  ctx.fillStyle = "#9b4665";
  ctx.font = "700 20px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("この1枚に写る本人・商品・先生だけを使う", 54, 94);

  const photo = getSelectedCoordinatePhoto();
  const personSource = photo ? (coordinatePhotoPreviewCache.get(photo.id) || coordinatePhotoDataUrl) : "";
  const personImage = personSource ? await loadImage(personSource).catch(() => null) : null;
  ctx.fillStyle = "#fff";
  roundRect(ctx, 44, 122, 390, 750, 18);
  ctx.fill();
  if (personImage) drawCoverImage(ctx, personImage, 60, 172, 358, 674, 12);
  else drawPlaceholder(ctx, "PERSON", 60, 172, 358, 674);
  ctx.fillStyle = "#a43d64";
  ctx.font = "700 18px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("PERSON / 本人", 62, 154);

  const products = (data.context.isHanakoMode ? [] : [data.context.product, ...data.context.products.filter((item) => item.id !== data.context.product.id)])
    .filter((item, index, items) => item?.id && items.findIndex((other) => other.id === item.id) === index)
    .slice(0, 4);
  const cardWidth = 350;
  const cardHeight = 330;
  for (let index = 0; index < products.length; index += 1) {
    const item = products[index];
    const x = 470 + (index % 2) * 370;
    const y = 122 + Math.floor(index / 2) * 356;
    ctx.fillStyle = "#fff";
    roundRect(ctx, x, y, cardWidth, cardHeight, 16);
    ctx.fill();
    const productImage = item.image ? await loadCoordinateProductImage(item.image).catch(() => null) : null;
    if (productImage) drawCoverImage(ctx, productImage, x + 12, y + 40, cardWidth - 24, 238, 9);
    else {
      drawPlaceholder(ctx, item.category || "URL", x + 12, y + 40, cardWidth - 24, 238);
      ctx.fillStyle = "#6d5b62";
      ctx.font = "700 13px Yu Gothic UI, Meiryo, sans-serif";
      wrapCanvasText(ctx, trimText(item.url || item.sourceUrl || "商品URLから内容を参照", 62), x + 24, y + 150, cardWidth - 48, 18, 3);
    }
    ctx.fillStyle = "#a43d64";
    ctx.font = "700 17px Yu Gothic UI, Meiryo, sans-serif";
    ctx.fillText(`PRODUCT ${index + 1} / ${item.category}`, x + 14, y + 27);
    ctx.fillStyle = "#392f33";
    ctx.font = "700 15px Yu Gothic UI, Meiryo, sans-serif";
    wrapCanvasText(ctx, trimText(item.name, 34), x + 14, y + 300, cardWidth - 28, 20, 2);
    if (item.price || item.hook) {
      ctx.fillStyle = "#8f365b";
      ctx.font = "700 12px Yu Gothic UI, Meiryo, sans-serif";
      wrapCanvasText(ctx, trimText([item.price, item.hook].filter(Boolean).join(" / "), 46), x + 14, y + 322, cardWidth - 28, 16, 1);
    }
  }

  const imageHeadline = buildSocialImageHeadline(data.context, data.labels);
  const imagePoints = buildSocialImagePoints(data.context, data.labels);
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
  roundRect(ctx, 470, 824, 710, 118, 18);
  ctx.fill();
  ctx.strokeStyle = "rgba(224, 174, 191, 0.55)";
  ctx.lineWidth = 1.6;
  roundRect(ctx, 470, 824, 710, 118, 18);
  ctx.stroke();
  ctx.fillStyle = "#a43d64";
  ctx.font = "800 17px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText("IMAGE + CAPTION BRIEF", 492, 854);
  ctx.fillStyle = "#2f2529";
  ctx.font = "900 21px Yu Gothic UI, Meiryo, sans-serif";
  wrapCanvasText(ctx, `見出し: ${imageHeadline}`, 492, 883, 666, 25, 1);
  ctx.fillStyle = "#6d5b62";
  ctx.font = "700 15px Yu Gothic UI, Meiryo, sans-serif";
  wrapCanvasText(ctx, `投稿文も同時作成 / ${data.context.platform} / ${data.labels.viralPattern}`, 492, 914, 666, 20, 1);
  ctx.fillStyle = "#8f365b";
  ctx.font = "800 13px Yu Gothic UI, Meiryo, sans-serif";
  wrapCanvasText(ctx, imagePoints.map((point) => `・${point}`).join("  "), 492, 936, 666, 18, 1);
  ctx.restore();

  if (data.includeHanakoTeacher !== false) {
    const teacher = data.hanakoTeacher || currentSocialHanakoTeacher;
    const teacherImage = await loadImage(teacher.avatar).catch(() => null);
    ctx.fillStyle = "#fff";
    roundRect(ctx, 1210, 122, 150, 210, 16);
    ctx.fill();
    if (teacherImage) drawCoverImage(ctx, teacherImage, 1224, 160, 122, 122, 61);
    else drawPlaceholder(ctx, "先生", 1224, 160, 122, 122);
    ctx.fillStyle = "#a43d64";
    ctx.font = "700 16px Yu Gothic UI, Meiryo, sans-serif";
    ctx.fillText("TEACHER", 1244, 148);
    ctx.fillStyle = "#392f33";
    ctx.font = "700 13px Yu Gothic UI, Meiryo, sans-serif";
    wrapCanvasText(ctx, data.hanakoComment || "ハナコ先生", 1222, 306, 126, 17, 2);
  }
  ctx.fillStyle = "#6d5b62";
  ctx.font = "700 18px Yu Gothic UI, Meiryo, sans-serif";
  ctx.fillText(data.context.isHanakoMode ? "PERSONの本人らしさと選択した世界観を保つ" : "PERSON・PRODUCT・TEACHERを別人・別商品へ置き換えない", 470, 974);
  socialReferenceBoardDataUrl = canvas.toDataURL("image/jpeg", 0.92);
  return socialReferenceBoardDataUrl;
}

function getSocialGeminiPromptData(rerollLottery = true) {
  const product = getSocialPrimarySubject();
  if (!product) {
    showToast("先に商品を登録してください");
    return null;
  }
  if (rerollLottery && !getSocialCreativeProfile().hanakoMode) applySocialLotterySelections(product, true);
  const context = buildEditorialContext(product);
  const socialCity = chooseBalancedOverseasCity("social");
  const socialCityOption = getRoomOverseasCities().find(([name]) => name === socialCity) || getRoomOverseasCities()[0];
  context.socialCity = socialCityOption?.[0] || "パリ";
  context.socialLandmark = socialCityOption?.[1] || "エッフェル塔";
  context.socialLocationStamp = `${context.socialCity} / ${context.socialLandmark}`;
  context.creativeProfile = getSocialCreativeProfile();
  context.patternAnalysis = state.socialPatternAnalysis || {};
  const selectedLabel = (selector) => {
    const select = document.querySelector(selector);
    return select?.selectedOptions?.[0]?.textContent?.trim() || "自動";
  };
  return {
    context,
    currentDraft: postOutput.value.trim().slice(0, 6000),
    labels: {
      audience: context.audienceLabel || selectedLabel("#audienceSelect"),
      goal: selectedLabel("#goalSelect"),
      optimization: selectedLabel("#optimizationSelect"),
      emotion: selectedLabel("#emotionSelect"),
      hook: hookTypeLabels[context.hookType] || selectedLabel("#hookSelect"),
      ownership: context.ownershipVoice.status || selectedLabel("#ownershipSelect"),
      viralPattern: viralPatternLabels[context.viralPattern] || selectedLabel("#viralPatternSelect"),
      season: selectedLabel("#seasonSelect"),
      tone: selectedLabel("#toneSelect"),
      fashionOccasion: selectedLabel("#fashionOccasionSelect"),
      fashionPriority: selectedLabel("#fashionPrioritySelect"),
      fashionConcern: selectedLabel("#fashionConcernSelect"),
      travelCompanion: selectedLabel("#travelCompanionSelect"),
      travelPriority: selectedLabel("#travelPrioritySelect"),
    },
    includeHanakoTeacher: document.querySelector("#snsIncludeHanakoTeacher")?.checked !== false,
    hanakoTeacher: currentSocialHanakoTeacher,
    hanakoComment: currentSocialHanakoComment,
  };
}

function buildHanakoLifestyleImagePrompt(c, currentDraft, requestedShotIndex = 0) {
  if (c.creativeProfile?.outfitPreset === "cosKindergarten") {
    const count = getHanakoDedicatedShotCount(c.creativeProfile);
    const shot = Math.max(0, Math.min(count - 1, Number(requestedShotIndex) || 0));
    const outfit = hanakoExtraOutfits.flatMap((group) => group.items).find((item) => item.id === "cosKindergarten").prompt;
    const expression = hanakoExtraExpressions.flatMap((group) => group.items).find((item) => ["costumeWarmSmile", "costumeCuriousSmile"].includes(item.id) && item.id === c.creativeProfile.hanakoExpression)?.prompt || "成人女性の自然で明るい笑顔";
    const pose = hanakoExtraPoses.flatMap((group) => group.items).find((item) => ["poseCostumeWave", "poseCostumeBag"].includes(item.id) && item.id === c.creativeProfile.posePreset)?.prompt || "成人モデルが背筋を伸ばして自然に立つ";
    return `成人女性の非性的なイベント仮装の写真を縦4:5で1枚だけ作成してください。全${count}枚のうち第${shot + 1}カットです。ほかのカットや投稿文は作らないでください。
衣装: ${outfit}
場所: 明るい無地の撮影スタジオ。園児、子ども、実在の園や学校は描かない。
表情: ${expression}
ポーズ: ${pose}。衣装の全体が見えるようにし、カットごとに視線や手の位置を少し変える。
本人の参照画像がある場合は成人の顔立ちと体格を維持する。衣装の丈と形を全カットで固定する。
色気、恋人目線、ハプニング、身体部位の強調、性的な演出を加えない。選択中の別モードにそれらの指定があっても、この衣装では適用しない。
画像内に文字を入れず、1枚の完成写真だけを返してください。`;
  }
  const creative = buildSocialCreativeDirective(c);
  const instagramMode = Boolean(c.creativeProfile?.hanakoInstagramMode);
  const instagramBuzzKawaiiMode = instagramMode && Boolean(c.creativeProfile?.hanakoInstagramBuzzKawaiiMode);
  const instagramOutingBuzzMode = instagramMode && Boolean(c.creativeProfile?.hanakoInstagramOutingBuzzMode);
  const instagramFourShotMode = instagramBuzzKawaiiMode || instagramOutingBuzzMode;
  const threadsMode = !instagramMode && Boolean(c.creativeProfile?.hanakoThreadsMode);
  const threadsAbMode = threadsMode && Boolean(c.creativeProfile?.hanakoThreadsAbMode);
  const photobookMode = !instagramMode && !threadsMode && Boolean(c.creativeProfile?.hanakoPhotobookMode);
  const photobookCount = Math.max(8, Math.min(30, Number(c.creativeProfile?.hanakoPhotobookCount || 12)));
  const photobookThemes = {
    softMorning: "朝の光と素顔。目覚めから身支度までを、白く柔らかな自然光と静かな生活感でつなぐ",
    fashionEditorial: "大人可愛いファッション誌。服のシルエット、素材、表情を主役にした洗練されたエディトリアル",
    cityNight: "夜の街と余韻。夕暮れから夜景まで、都会の光と成熟した表情で映画的につなぐ",
    roomStory: "部屋で過ごす一日。窓辺、鏡、ソファ、ベッドなどで自然な時間の流れを描く",
    travelCinema: "旅先の映画的ストーリー。場所の空気、移動、発見、余韻を一人の旅物語として構成する",
    pianoNoir: "夜のピアノと静かな色気。鍵盤、間接照明、演奏前後の表情をノワール調で上品に描く",
    custom: "自由指定を最優先し、そこから一貫した視覚テーマと物語を設計する",
  };
  const photobookTheme = photobookThemes[c.creativeProfile?.hanakoPhotobookTheme] || photobookThemes.softMorning;
  const photobookBrief = String(c.creativeProfile?.hanakoPhotobookBrief || "指定なし").trim().slice(0, 1200) || "指定なし";
  const photobookDirective = photobookMode ? `【写真集モード｜Note販売向け】
・テーマ: ${photobookTheme}
・自由指定: ${photobookBrief}
・選択済みの髪型、服装、場所、光／時間帯を作品全体の基準として固定し、勝手に別衣装、別の髪型、別の場所へ変更しない
・単なる似た写真の連続ではなく、「導入→親近感→変化→見せ場→静かな余韻」の編集ストーリーを作る
・表紙候補1枚、導入、全身、表情アップ、動作、ディテール、環境、転換、クライマックス、余韻を枚数に合わせて配分する
・カメラ距離、レンズ感、人物の向き、目線、重心、前景と背景を計画的に変え、同じ構図やポーズを繰り返さない
・色調、肌色、粒状感、コントラストを全編で統一し、商業ポートレートとして自然なレタッチに留める
・画像内へ題名、ページ番号、本文、ロゴ、透かしを入れない。表紙も文字なしの完成写真として作る
・一度に品質を保てる最大7枚ずつ、全${photobookCount}枚を複数バッチに分けて制作する。各バッチの前に人物、衣装、髪型、場所、色調の連続性を再確認する
・各バッチの生成後に顔、指、関節、衣装、背景、縦4:5を検品し、不良カットのみ差し替えてから次のバッチへ進む
・Noteで有料販売する作品を想定し、無料SNS投稿の量産画像ではなく、選定と編集を経た完成度の高い写真集として仕上げる` : "";
  const sensualLevel = instagramMode ? "mishap" : threadsMode ? "off" : c.creativeProfile?.hanakoSensualLevel || (c.creativeProfile?.hanakoSensualMode ? "standard" : "off");
  const sensualDirective = sensualLevel === "mishap" ? `【ハプニングモード｜露出なし】
・被写体は成人女性。相手を意識した合意あるファッション撮影として、男性にも好印象な親密さ、守ってあげたくなる隙、少し照れた反応を最大限に引き出す
・近い距離でふいに目が合う、風で髪と服の表面が揺れて慌てて押さえる、持ち物を落としてこちらを振り返る、バランスを崩して壁やベッドへ手をつく、階段で急に立ち止まる、クッションや上着を抱え直す瞬間を映画的に切り取る
・長めのアイコンタクト、振り返り際の驚き、はにかみ、少し開いた口元、髪に触れる指先、布の揺れ、近めのカメラ距離、浅い被写界深度を組み合わせ、露出に頼らず『あと一瞬見ていたい』緊張感を作る
・1〜2枚は恋人目線に近い自然な距離、1枚は動きの直後、1枚は照れて体勢を整える瞬間にし、同じ演出を繰り返さない
・衣服は身体へ適切に留まり、下着と胸元を完全に隠す。ドキッと感は視線、表情、距離、動き、光だけで作る
・スカートやワンピースはインナーパンツまたはタイツを合わせ、裾が風で揺れても下着や脚の付け根が見えない。トップスの襟やボタンも開かない
・盗撮、覗き込み、下着が見えそうな構図、胸元を上から見る構図、着替え、衣服のずれ、性的な事故、羞恥を強いる場面にはしない
・あくまで上品なファッション誌の『不意の可愛い瞬間』として、本人が安心して楽しみ、カメラとの関係が伝わる表情にする` : sensualLevel === "intense" ? `【大人の色気モード｜強め】
・被写体は成人女性。上品で成熟したファッションポートレートとして、長めのアイコンタクト、伏し目からの視線、髪や首元へ触れる自然な仕草、肩越しの振り返り、近めのカメラ距離を使う
・身体の自然なライン、布のドレープ、深い陰影、暖かな間接光、余裕のある表情で色気を一段強く表現する。選択した表情と場面構成は維持する
・服装は不透明で身体を適切に覆う。裸、下着、透け、露骨な性的ポーズ、性的行為やフェティッシュ表現は含めない
・ベッド上では座る、横向きにくつろぐ、読書する、朝の光を浴びるなど、親密だが品のある成人の日常場面にする` : sensualLevel === "standard" ? `【大人の色気モード｜ON】
・被写体は成人女性。上品なファッションポートレートの範囲で、視線、首の傾き、髪へ触れる自然な仕草、姿勢、柔らかな陰影によって落ち着いた色気を表現する
・服装は不透明で身体を適切に覆い、選択済みの服装と全画像の一貫性を保つ
・裸、下着、水着への置換、透け、胸や臀部の誇張、脚を過度に開くポーズ、性的行為を連想させるポーズ、フェティッシュ表現は不可
・寝室やベッド上でも日常のくつろぎと洗練を保ち、性的な場面にはしない` : `【大人の色気モード｜OFF】
・通常の親しみやすいライフスタイル写真にする。身体の部位や性的な魅力を強調しない`;
  const requestedLocation = c.creativeProfile?.locationPreset || "world";
  const allowedLocations = threadsMode ? hanakoThreadsLocations : null;
  const locationPreset = allowedLocations && !allowedLocations.includes(requestedLocation) ? "studioDaylight" : requestedLocation;
  const locationSelect = document.querySelector("#snsLocationPreset");
  const explicitLocation = String(c.creativeProfile?.location || "").trim();
  const extraLocation = extractSocialExtraLocation(c.creativeProfile?.extra);
  const customLocation = explicitLocation || extraLocation;
  const locationLabel = customLocation || [...(locationSelect?.options || [])].find((option) => option.value === locationPreset)?.textContent?.trim() || (instagramMode || threadsMode ? "撮影スタジオ" : "選択した場所");
  const studioScenes = {
    studioDaylight: "白い塗り壁と大きな拡散窓光、淡い木床を使う明るい撮影スタジオ。窓外に実在の街並みを作らず、選択した時間帯に合う光の色へ調整する",
    studioPastel: "淡いピンクとアイボリーのシームレス背景、柔らかな布と控えめな花を使う撮影スタジオ。装飾を少数に絞り、服と表情を主役にする",
    studioNoir: "黒または深いチャコールの背景に、柔らかなキーライトと弱い輪郭光を当てるシネマ風撮影スタジオ。顔と衣装の質感がつぶれない階調を保つ",
    ...Object.fromEntries(hanakoExtraLocations[0].items.map((item) => [item.id, item.prompt])),
  };
  const studioDirective = !customLocation && studioScenes[locationPreset] ? `【撮影スタジオの設計】
・${studioScenes[locationPreset]}
・撮影機材、スタンド、電源コード、背景紙の端は画面に入れず、完成したポートレートとして見せる
・全カットで背景色と小物の連続性を保ち、別のスタジオや屋外へ勝手に移動しない` : "";
  const privateIndoorPresets = new Set(["homeLiving", "homeSofa", "homeBedroom", "homeBed", "homeKitchen", "homeWindow", "homeDesk", "homeVanity", "room"]);
  const privateIndoorLocation = privateIndoorPresets.has(locationPreset)
    || /自宅|部屋|室内|リビング|寝室|ベッド|ソファ|キッチン|窓辺|デスク|ドレッサー|ホテル客室/.test(locationLabel);
  const footwearDirective = privateIndoorLocation ? `【室内の足元｜最優先】
・自宅や個室の中では、外履きの靴、スニーカー、パンプス、ブーツ、厚底靴を履かない
・裸足、清潔な室内用ソックス、または自然なルームスリッパのいずれかにする。ベッド、ソファ、ラグの上ではルームスリッパも脱ぐ
・服装指定に靴やロングブーツが含まれていても、この室内ルールを優先し、靴だけを外して衣装本体は維持する
・玄関のたたきではなく生活空間として描き、靴底を家具、床、ベッド、ソファへ載せない
・全カットで足元を統一し、途中の画像だけ靴を履いた状態へ変えない` : "";
  const world = locationPreset === "world" && !customLocation ? `【世界都市背景・くじ選択済み】
・今回の背景は「${c.socialCity || "パリ"}」。ROOM投稿と同じ世界都市候補から、直前の使用場所と重なりにくいくじ方式で選択済み
・背景に「${c.socialLandmark || "エッフェル塔"}」の景観を、その場所だと自然に分かる大きさで入れる
・実際の地形、建築、自然、光と矛盾しない写真的な背景にし、別都市の名所を混ぜない
・都市名、国名、ランドマーク名、撮影地、位置情報などの文字は画像内に一切表示しない` : `【選択した場所】
・背景は「${locationLabel}」。場所の雰囲気を具体的に写し、別の場所や世界都市の名所を混ぜない
・住所、店名、看板、窓外の特徴、郵便物、家族写真など、個人や正確な場所を特定できる情報を写さない
・「${locationLabel}」を含む場所の文字情報は画像内に表示しない`;
  const customLocationPriority = customLocation ? `【最優先・自由指定の撮影場所】
・撮影場所は「${locationLabel}」。場所プリセット「${[...(locationSelect?.options || [])].find((option) => option.value === locationPreset)?.textContent?.trim() || locationPreset}」より、この自由指定を優先する
・全画像を「${locationLabel}」で統一し、スタジオ、世界都市、選択済みプリセット、別の屋内外へ変更しない
・自由指定に含まれない看板、地名、ランドマークを勝手に追加しない` : "";
  const abLayout = getHanakoThreadsAbLayout(c.creativeProfile?.hanakoThreadsAbAxis || "outfit", c.creativeProfile?.hanakoThreadsAbLayout || "auto");
  const abSideBySide = threadsAbMode && abLayout === "sideBySide";
  const buzzKawaiiMode = threadsMode && !threadsAbMode && Boolean(c.creativeProfile?.hanakoBuzzKawaiiMode);
  const grocerStoryMode = threadsMode && !threadsAbMode && Boolean(c.creativeProfile?.hanakoGrocerStoryMode);
  const count = threadsAbMode ? 2 : instagramMode ? (instagramFourShotMode ? 4 : 3) : threadsMode ? (grocerStoryMode ? 8 : [2, 3, 4].includes(Number(c.creativeProfile?.threadsImageCount)) ? Number(c.creativeProfile.threadsImageCount) : 3) : photobookMode ? photobookCount : Math.max(1, Math.min(8, Number(c.creativeProfile?.threadsImageCount || 4)));
  const oneImagePerRequest = instagramMode || threadsMode;
  const shotIndex = Math.max(0, Math.min(count - 1, Number(requestedShotIndex) || 0));
  const selected = c.creativeProfile || {};
  const fourShotPlan = getHanakoFourShotPlan(selected);
  const instagramLook = hanakoInstagramLooks.find((look) => look.id === state.hanakoInstagramLook) || hanakoInstagramLooks[0];
  const instagramPosePool = locationPreset === "park"
    ? hanakoInstagramPoses.filter((pose) => ["fingerHeartNearFace", "jacketOnShoulder", "stepTowardCamera", "handsBackLean", "lookback", "hairTouch"].includes(pose))
    : instagramLook.poses;
  const chooseOther = (pool, first, offset) => {
    const alternatives = pool.filter((value) => value !== first);
    return alternatives[(Math.max(0, pool.indexOf(first)) + offset - 1) % alternatives.length];
  };
  const optionLabel = (id, value) => [...(document.querySelector(`#${id}`)?.options || [])].find((option) => option.value === value)?.textContent?.trim() || value;
  const instagramBuzzStory = hanakoInstagramBuzzStories.find((story) => story.id === selected.hanakoInstagramBuzzStory) || hanakoInstagramBuzzStories[0];
  const instagramOutingStory = hanakoInstagramOutingStories.find((story) => story.id === selected.hanakoInstagramOutingBuzzStory) || hanakoInstagramOutingStories[0];
  const instagramStory = instagramOutingBuzzMode ? instagramOutingStory : instagramBuzzStory;
  const instagramBuzzRoles = instagramStory.shots;
  const instagramShots = instagramMode ? Array.from({ length: count }, (_, index) => {
    const pose = index ? chooseOther(instagramPosePool, selected.posePreset, index) : selected.posePreset;
    const expression = index ? chooseOther(instagramLook.expressions, selected.hanakoExpression, index) : selected.hanakoExpression;
    const composition = index ? chooseOther(instagramLook.compositions, selected.compositionPreset, index) : selected.compositionPreset;
    return instagramFourShotMode
      ? `${index + 1}枚目｜${fourShotPlan ? formatHanakoFourShotFrame(fourShotPlan, index) : instagramBuzzRoles[index]}。選択した表情「${hanakoExpressionOptions[expression]?.label || expression}」の温度感を生かし、前の写真とカメラ距離・視線・身体の向きを重複させない`
      : `${index + 1}枚目｜1枚カットの独立写真。ポーズ: ${optionLabel("snsPosePreset", pose)}。表情: ${hanakoExpressionOptions[expression]?.label || expression}。構図: ${optionLabel("snsCompositionPreset", composition)}。${index === 0 ? "上部の手動選択をそのまま採用" : "前の写真と明確に異なる視線・身体の向き・カメラ距離にする"}`;
  }) : [];
  const instagramShotPlan = instagramShots[shotIndex] || "";
  const instagramDirective = instagramMode ? `【インスタモード｜${count}枚組${instagramOutingBuzzMode ? "・お出かけバズかわ" : instagramBuzzKawaiiMode ? "・室内バズかわハプニング" : ""}】
・Instagramフィード用の全${count}枚のうち、今回は${shotIndex + 1}枚目だけを独立した1画像ファイルとして作る。3分割、4分割、コラージュ、コンタクトシートにしない
・今回の撮影テーマは「${instagramFourShotMode ? instagramStory.label : instagramLook.label}」。${instagramOutingBuzzMode ? `${instagramOutingStory.direction}。成人女性のミニ丈お出かけコーデを、恋人とデート中のような親密さとファッション広告の洗練で4枚につなぐ` : instagramBuzzKawaiiMode ? `${instagramBuzzStory.direction}。成人女性の自然な生活感と、恋人と同じ時間を過ごしているような親密さを主役にし、ベッド・ラグ・ソファのいずれか同じ室内で4枚をつなぐ` : `${instagramLook.direction}。男性フォロワーにも魅力的に映る、大人可愛い表情と品のある色気を優先する。全身の服の魅力、目が合う瞬間、思わず微笑む仕草の3つに見どころを分ける`}
・${instagramFourShotMode ? `${fourShotPlan ? getHanakoFourShotDirection(selected) : "各カットを単なるポーズ違いにせず、導入→距離が縮まる→ふたりだけの見せ場→また見たくなる余韻へ感情を進める。"}${instagramOutingBuzzMode ? "色気は脚線、歩き姿、視線、振り返り、距離感で上品に表現し、ミニ丈の裾と衣服は全カットで自然に整える" : "ハプニングモードは大人の色気設定として適用し、物語の内容は下記の選択済みテーマを優先する"}` : "1枚目はスクロール中に目を止める主役カット、2枚目は少し近い距離の親しみやすさ、3枚目は振り返りや余韻でまた見たくなるカットにする"}。具体指定は下記を優先する
・${count}枚とも同じ成人女性、同じ場所「${locationLabel}」、同じ服装、同じ髪型、同じ時間帯と光、背景小物の配置を固定する。場所を移動したように見せない
・撮影場所は上部で選択した「${locationLabel}」をそのまま使う。インスタモードでも世界都市、街角、カフェ、自然、室内など選んだ場所を優先し、別の場所へ勝手に変更しない
・花、花束、ブーケを持つポーズは自動採用しない。上部で本人が明示的に「小さな花束を両手で抱える」を選んだ場合だけ使用してよい
・${instagramOutingBuzzMode ? "ミニ丈コーデは選択したトップス、ボトム、靴、バッグまで全画像で正確に維持する。ローアングルも使ってよい。下着が見えそうな構図や脚の付け根・胸部の誇張は避け、脚が長くきれいに見える自然な立ち姿と歩き姿にする" : instagramBuzzKawaiiMode ? "ベッドやラグでは外履きを脱ぎ、脚を自然にそろえる。服の裾、襟、ボタンは全カットで整ったまま固定し、安心して楽しめる自然な室内撮影にする" : "選択した服装を全画像で正確に維持する"}
・今回の1画像には次の指定だけを使う。ほかのカットは後続の別リクエストで作る:
${instagramShotPlan}
・ハプニングモードのドキッとする親密さは視線、仕草、布の揺れ、距離で表現し、衣服を整えたまま本人が楽しんでいる自然な撮影にする
・生成した画像の中へキャプションや文字を入れない` : "";
  const threadsComposition = optionLabel("snsCompositionPreset", selected.compositionPreset || "face");
  const buzzTheme = buzzKawaiiMode ? (hanakoBuzzKawaiiThemes.find((item) => item.id === selected.hanakoBuzzKawaiiTheme) || hanakoBuzzKawaiiThemes[0]) : null;
  const grocerStory = grocerStoryMode ? (hanakoGrocerStories.find((item) => item.id === selected.hanakoGrocerStory) || hanakoGrocerStories[0]) : null;
  const threadsExpressions = buzzKawaiiMode
    ? [selected.hanakoExpression || buzzTheme.expressions[0], ...buzzTheme.expressions.filter((expression) => expression !== selected.hanakoExpression)].slice(0, 4)
    : [selected.hanakoExpression || "bashful", ...hanakoThreadsExpressions.filter((expression) => expression !== selected.hanakoExpression).slice(0, 3)];
  const buzzThemeStories = {
    protect: ["少し心細そうに見上げた直後、安心して微笑む", "袖やバッグを両手で持つ自然な全身", "温かい飲み物や空席をこちらへ勧める", "帰りかけてから名残惜しそうに振り返る"],
    surprise: ["ふいに目が合い、一瞬驚いてから照れ笑いする", "振り向いた動きとコーデ全体を見せる", "髪を整える途中で再び目が合う", "歩き出したあと肩越しにもう一度見る"],
    girlfriend: ["待ち合わせで相手を見つけた瞬間の嬉しい笑顔", "隣を歩きたくなる自然なデートコーデの全身", "飲み物や片方のイヤホンをこちらへ差し出す", "会話の途中で横を向き、また目を合わせて笑う"],
    littleDevil: ["何か知っているように口角だけで小さく笑う", "清楚な服と余裕ある立ち姿を全身で見せる", "内緒話の直前で少しだけ距離を縮める", "先に歩きながら、ついて来るか確かめるように振り返る"],
    walkHome: ["帰り道でまだ話したそうに静かに見つめる", "夜の光と帰り道コーデを安全な全身構図で見せる", "袖口や手元を近づけてもう少し一緒にいたい気持ちを示す", "改札や曲がり角の手前で立ち止まって振り返る"],
    compliment: ["褒められた瞬間、嬉しさを隠しきれず目元で笑う", "褒めたくなる服の形と配色を全身で明瞭に見せる", "襟や髪を整えながら反応を待つ", "少し照れて視線を外し、最後に小さく目を戻す"],
    conversation: ["答えたくなる好奇心のある表情でまっすぐ見る", "日常の場所になじむ親近感ある全身", "隣の空席や手元の小物を示して会話へ誘う", "答えを待ちながら頬を少し緩める自然な余韻"],
    cinema: ["映画の冒頭のように光の中で静かに目が合う", "場所の奥行きと衣装を見せる物語的な全身", "雨、窓、手元の小物を介して距離が近づく", "光の方向へ歩き出し、横顔か肩越しの視線を残す"],
  };
  const buzzStory = buzzThemeStories[buzzTheme?.id] || buzzThemeStories.girlfriend;
  const buzzShotRoles = fourShotPlan ? fourShotPlan.shots.map((_, index) => formatHanakoFourShotFrame(fourShotPlan, index)) : [
    `最初の1秒で止まる表情アップ。${buzzStory[0]}。瞳へ正確にピントを合わせ、顔を画面いっぱいにしすぎず髪と肩も残す`,
    `保存したくなる全身・コーデ。${buzzStory[1]}。服のシルエット、靴、場所の空気を一度に読み取れる自然な立ち姿にする`,
    `自分に向けられたと感じる親密な中距離。${buzzStory[2]}。カメラを信頼する相手の目線として扱い、合意ある自然な距離感を作る`,
    `もう一度見返したくなる余韻。${buzzStory[3]}。視線を一度外してから戻す途中を捉え、続きを想像したくなる静かな一枚として進行方向へ空間を残す`,
  ];
  const threadsShotPlan = threadsMode ? `${shotIndex + 1}枚目｜${grocerStoryMode ? grocerStory.shots[shotIndex] : buzzKawaiiMode ? buzzShotRoles[shotIndex] : shotIndex === 0 ? "上部で選んだポーズと表情を主役にする" : shotIndex === 1 ? "同じ位置・同じ画角のまま、少し照れた笑顔や手元の仕草を変える" : "同じ位置・同じ画角のまま、目線をカメラへ戻して余韻を作る"}。表情: ${hanakoExpressionOptions[threadsExpressions[shotIndex % threadsExpressions.length]]?.label || "自然な笑顔"}。${grocerStoryMode ? "このカット固有の出来事を優先し、前後のカットと視線・手元・カメラ距離を変える。野菜の種類、服、髪、作業台の配置は連続させる。" : buzzKawaiiMode ? "このカットでは上部のポーズ・構図を参考にしつつ、この枚数固有の役割を優先する。4枚のカメラ距離と角度は重複させない。" : `構図は全画像で「${threadsComposition}」に固定。`}` : "";
  const abAxis = hanakoThreadsAbFields[selected.hanakoThreadsAbAxis] ? selected.hanakoThreadsAbAxis : "outfit";
  const abField = hanakoThreadsAbFields[abAxis];
  const abAKey = document.querySelector(`#${abField.source}`)?.value || "";
  const abBKey = getHanakoThreadsAbOptions(abAxis).some((option) => option.value === selected.hanakoThreadsAbB && option.value !== abAKey)
    ? selected.hanakoThreadsAbB : getHanakoThreadsAbOptions(abAxis).find((option) => option.value !== abAKey)?.value || "";
  const abALabel = optionLabel(abField.source, abAKey);
  const abBLabel = optionLabel(abField.source, abBKey);
  const abLookPair = abAxis === "outfit" ? hanakoThreadsAbLooks.find((look) => look.a === abAKey && look.b === abBKey && look.aHair === selected.hairPreset) : null;
  const abShotPlan = threadsAbMode ? shotIndex === 0
    ? `A・1枚目: ${abField.label}は「${abALabel}」${abLookPair ? `、髪型は「${optionLabel("snsHairPreset", abLookPair.aHair)}」` : ""}${abLookPair?.aVisual ? `。服の具体像は${abLookPair.aVisual}` : ""}。`
    : `B・2枚目: ${abField.label}は「${abBLabel}」${abLookPair ? `、髪型は「${optionLabel("snsHairPreset", abLookPair.bHair)}」` : ""}${abLookPair?.bVisual ? `。服の具体像は${abLookPair.bVisual}` : ""}。` : "";
  const threadsAbDirective = threadsAbMode ? `【スレッズ A/B比較モード】
・成人女性の可愛らしいThreads投稿。AとBは別々の独立画像2枚。今回は${shotIndex === 0 ? "A" : "B"}の写真1枚のみ生成し、もう一方は別リクエストで作る。比較用のコラージュや合成画像にしない
・${abLookPair?.scene ? `A/Bとも背景は「${abLookPair.scene}」で統一し、雨粒・家具・小物の位置を一致させる` : "A/Bを同じ撮影セッションの対になる写真として見せる"}
・比較するのは「${abField.label}」だけ。${abShotPlan}
・本人の顔立ち、場所「${locationLabel}」、時間帯、光、背景、カメラ位置、構図「${threadsComposition}」、表情の温度感を同じにし、比較項目以外は変えない。${abAxis === "expression" ? "表情だけを比較し、ポーズ・髪型・服装は完全に同一" : abAxis === "pose" ? "ポーズだけを比較し、表情・髪型・服装は完全に同一" : abAxis === "hair" ? "髪型だけを比較し、服装・ポーズ・表情は完全に同一" : abLookPair ? "コーデ全体の違いとして服装と、それに合う髪型を変更。座る位置・画角・背景を揃えたまま、手元と目線には自然な小さな差を許す" : "服装だけを比較し、髪型・ポーズ・表情は完全に同一"}
・服装やコーデの比較では違いが分かるよう、膝上まで入るファッションポートレートを基本にする。手動で構図を変えた場合もA/Bで同一構図を守り、衣装の違いが見える範囲を確保する。顔や胸部を不自然に誇張しない
・可愛さと親しみやすさを優先し、色気や露出を比較軸にしない。海外都市や世界都市くじへ移動しない
・${abSideBySide ? "左パネルの左下に小さな『A』、右パネルの左下に小さな『B』の丸い印だけを入れる。ほかの文字、本文、見出し、ロゴは入れない" : "A/Bの文字は画像内に入れず、投稿順とキャプションの『A』『B』で区別する"}` : "";
  const threadsDirective = threadsMode && !threadsAbMode ? `【スレッズモード｜可愛さ重視の${count}枚組】
・Threads投稿用の全${count}枚のうち、今回は${shotIndex + 1}枚目の独立写真1枚だけを作る。共通キャプションは別依頼で作る。男性にも女性にも親しみやすい、自然な可愛さと清潔感を最優先する
・全画像で同じ成人女性、同じ場所「${locationLabel}」、同じ服装、同じ髪型、同じ光・時間帯を固定する。海外都市や世界都市くじには切り替えない
・${grocerStoryMode ? `今回の八百屋ストーリーは「${grocerStory.label}」。${grocerStory.hook}。8枚を一つの連続した出来事として進め、各写真だけでも可愛く、順番に見ると感情が深まる構成にする` : buzzKawaiiMode ? `今回の感情テーマは「${buzzTheme.label}」。${fourShotPlan ? getHanakoFourShotDirection(selected) : "4枚を「目が合う→一緒に歩きたい→自分に向けた仕草→別れ際の余韻」という感情の流れでつなぎ、"}男性視聴者が自分と同じ場面にいるように感じる自然な恋人目線を作る` : `全画像で構図「${threadsComposition}」を厳密に固定する。カメラの高さ、角度、レンズ感、人物までの距離、顔と肩の大きさ、余白、縦4:5の切り取りを揃える`}
・${grocerStoryMode ? "清潔な八百屋の作業場、実在店を特定できない背景、瑞々しく自然な野菜、衛生的なエプロン姿を守る。店名、値札の文字、ブランド、客の顔は出さない" : buzzKawaiiMode ? "魅力は露出や身体の強調ではなく、清潔感、目線、照れ、反応を待つ間、日常の親近感で作る。35〜85mm相当の自然なポートレート域で、アップ・全身・中距離・斜めの余韻を使い分ける" : "変化をつけるのは表情、視線、手元、首の傾きなどの小さな仕草だけ。別人や別の撮影に見せない"}
・${grocerStoryMode ? "表情アップ、作業の全身、野菜のディテール、恋人目線の中距離、横顔、差し出す仕草、振り返りを使い分ける。同じ笑顔、同じ野菜の持ち方、同じ画角を繰り返さない" : buzzKawaiiMode ? (fourShotPlan ? getHanakoFourShotDirection(selected) : "4枚を並べた時に、1枚目と3枚目はカメラ目線、2枚目は自然な視線外し、4枚目は肩越しまたは横顔から目線を戻す途中にする。同じ笑顔、同じ手の位置、同じ身体の向きを繰り返さない") : "顔アップまたはバストアップを選択した回は、顔立ちと自然な笑顔を主役にして、胸部ではなく表情へ視線を導く"}
・${grocerStoryMode ? "野菜を顔や身体の不自然な位置へ置かない。食材を丁寧に扱い、転倒、破損、汚れ、過剰な演技を避け、本人の自然な愛嬌と反応を主役にする" : buzzKawaiiMode ? "本人画像の魅力と選択した服を忠実に保ち、花束、意味のない装飾、過剰なハート、文字、作り物めいたピンク一色の背景を勝手に加えない" : "選択した場所、衣装、髪型、表情を自然な一場面としてまとめる"}
・顔アップまたはバストアップを選択した回は、顔立ちと自然な笑顔を主役にして、胸部ではなく表情へ視線を導く
${threadsShotPlan}
・画像内に文字やキャプションは入れない` : "";
  const roleCycle = [
    "全身カット: 服装、靴、ポーズ、場所の関係を見せ、前後のカットと距離を大きく変える",
    "表情アップ: 選択した表情と本人らしい目線を、自然な肌の質感とともに見せる",
    "ミディアムカット: 腰上または膝上で、自然な仕草と服のシルエットを見せる",
    "ディテールカット: 手元、髪、布の質感、テーマを象徴する小物のいずれかへ寄る",
    "動きのカット: 歩く、振り返る、笑う、作業するなど、作り込みすぎない瞬間を切り取る",
    "環境カット: 人物を少し小さくして、選択した場所の光、奥行き、空気感を見せる",
    "横顔・肩越しカット: 視線を外し、前後のカットをつなぐ映画的な間を作る",
    "静物・気配カット: 本人の手や足元を一部だけ入れ、場所と時間の気配を残す",
  ];
  const imageRoles = threadsAbMode ? abShotPlan : instagramMode ? instagramShotPlan : threadsMode ? threadsShotPlan : Array.from({ length: count }, (_, index) => {
    const number = index + 1;
    if (index === 0) return `${number}枚目｜表紙カット: 選択した表情と視線が伝わる主役ポートレート。文字なしでも作品のテーマが伝わる余白と強さを持たせる`;
    if (index === count - 1) return `${number}枚目｜最終・余韻カット: 横顔、肩越し、後ろ姿、静かな表情のいずれかで物語を閉じ、もう一度見返したくなる余韻を残す`;
    return `${number}枚目｜${roleCycle[(index - 1) % roleCycle.length]}`;
  }).join("\n");
  const purpose = oneImagePerRequest ? `【最重要・出力枚数の制御】このリクエストでは画像生成ツールを1回だけ呼び出し、${count}枚組の第${shotIndex + 1}カットを画像ファイル1個だけ出力してください。n=1。1枚のキャンバス内に複数の写真・人物・枠・場面・時間差を配置しない。2枚目以降は別々のリクエストで生成します。画像内の分割、二連、三連、コラージュ、コンタクトシート、漫画のコマ割りを全面禁止。\n` : "";
  const requestPurpose = oneImagePerRequest ? `今回の完成画像は1枚だけ。全${count}枚を1回で生成しない。` : photobookMode
    ? `Noteで販売するハナの完成写真集画像を${count}枚生成してください。`
    : `SNS投稿用の完成画像を${count}枚生成してください。`;
  return `${purpose}${requestPurpose}すべて例外なく縦4:5、1080×1350pxで作成してください。キャンバスは幅1080px・高さ1350pxで、高さが幅より長い縦位置に固定します。横長、横向き、正方形、16:9、9:16、複数画像を横に並べたシートへ変更してはいけません。これは楽天商品紹介ではなく、ハナの日常と世界観を伝える${instagramMode ? "Instagram投稿" : photobookMode ? "デジタル写真集" : "Threads投稿"}です。商品画像、価格、楽天ROOM、購入導線、アフィリエイト表記、比較表は入れません。

${creative}

${photobookDirective}

${instagramDirective}

${threadsDirective}

${threadsAbDirective}

${sensualDirective}

${world}

${customLocationPriority}

${studioDirective}

${footwearDirective}

【画像構成】
${imageRoles}
・${oneImagePerRequest ? "今回の出力は単一場面の写真1枚だけ。残りは別リクエストで作る" : "コラージュではなく、個別保存できる独立画像を指定枚数作る"}
・${oneImagePerRequest ? "この1枚は必ず幅1080×高さ1350pxの縦4:5" : `全${count}枚を1枚ずつ独立した縦画像として作る。各画像は必ず幅1080×高さ1350px、縦4:5。1枚でも横型や寸法違いにしない`}
・顔、手、靴、小物を四辺から十分に離し、頭頂、指先、足先を不自然に切らない
・${threadsAbMode ? "A/Bの2枚は構図とカメラ位置を固定し、比較項目だけを変える" : grocerStoryMode ? "8枚は導入→発見→迷い→問いかけ→決定→作業→交流→余韻へ進め、寄り・引き・手元・横顔・恋人目線を重複なく使う" : buzzKawaiiMode ? (fourShotPlan ? getHanakoFourShotDirection(selected) : "4枚は表情アップ→全身→親密な仕草→余韻の順で、カメラ距離・角度・視線を明確に変え、同じ構図を複製しない") : threadsMode ? `${count}枚とも構図とカメラ位置を固定し、表情・視線・小さな仕草だけを変える` : "アップ→引き→中距離→寄り→動き→環境→余韻とカメラ距離・角度・視線を変え、同じ構図を複製しない"}
・${abSideBySide ? "左右のパネルで色温度・光・背景の余白をそろえる。A/B以外のコラージュや追加パネルは作らない" : "誌面のように色、光、人物の位置、背景の余白にリズムを作る。ただし複数枚を1枚へレイアウトしない"}
・${threadsAbMode ? "同じ成人女性、同じ場所、同じ色調を保ち、A/Bで指定した比較項目以外を変えない" : "同じ成人女性、同じ服装、同じ場所、同じ色調を保つ"}
・${abSideBySide ? "画像内の文字は左右パネル下隅の小さなA/B印だけ。それ以外の場所名、本文、見出し、キャプション、ハッシュタグ、商品名、価格、ロゴ、透かし、宣伝文句を描かない" : "画像内には文字を一切入れない。場所名、都市名、ランドマーク名、投稿本文、見出し、キャプション、ハッシュタグ、商品名、価格、ロゴ、透かし、宣伝文句を描かない"}
・店名、住所、勤務日、家族情報が特定できる文字や背景は入れない

【写実品質・破綻防止】
・本人画像の顔立ち、輪郭、目鼻、髪色、体型、肌の特徴を全カットで同一人物として保つ。別人化、若返りすぎ、顔の左右非対称を避ける
・手足は左右各1本、手指は自然な5本。指の増減、融合、欠損、逆向きの関節、ねじれた手首や足首、二重の顔や身体を作らない
・ポーズは重心と接地を自然にし、階段、椅子、ベッド、床へ身体が沈む・浮く・貫通する表現を避ける
・${threadsAbMode && abAxis === "outfit" ? "A/Bの各写真の中で服の襟、袖、ボタン、柄、靴、アクセサリーを破綻なく描き、指定した2種類のコーデを明確に区別する" : "服の襟、袖、ボタン、ファスナー、柄、裾、靴、アクセサリーを全カットで連続させ、途中で別衣装や別色へ変えない"}
・肌は自然な毛穴と柔らかな陰影を残し、プラスチック肌、蝋人形、過度な美肌、強すぎるHDR、輪郭の過剰シャープ、偽の発光を避ける
・背景の直線、階段、家具、鍵盤、食器、建物を歪ませず、物体の重複、溶解、浮遊、意味不明な模様を作らない
・出力前に全カットを検品し、${abSideBySide ? "左右パネルの不均等、A/Bの逆転、" : "横型、"}人物違い、顔崩れ、手指崩れ、関節崩れ、意図しない衣装不一致、背景歪み、AI風の不自然な質感が1つでもある画像は完成品に含めず、そのカットだけ作り直す

【対応する投稿文】
${oneImagePerRequest ? "この画像生成リクエストでは投稿文を生成しない。投稿文はアプリの別ボタンから1つだけ作る" : currentDraft || generateHanakoLifestyleCopy(c, 0)}

${oneImagePerRequest ? `第${shotIndex + 1}カットの画像ファイル1個だけを返してください。1枚の中には1カットだけ。ほかの画像や投稿文はこのリクエストでは返さないでください。` : photobookMode ? `完成画像${count}枚に加え、Note販売ページ用の「写真集タイトル1案」「80〜140字の紹介文」「各画像の短い管理用カット名」を通常テキストで返してください。販売文は画像へ重ねないでください。` : `完成画像${count}枚と、上の世界観に合う短いThreads本文1案を別々に返してください。Threads本文は画像の外に通常テキストとして出力し、画像へ重ねないでください。`}`;
}

function buildHanakoLifestyleCopyPrompt(c, currentDraft) {
  if (c.creativeProfile?.outfitPreset === "cosKindergarten") {
    return `成人女性による園児風イベント仮装の写真に添える、日本語の短いSNSキャプションを1つ作ってください。衣装の色や小物について明るく自然に触れ、子ども本人を演じた表現は避けます。色気、恋人目線、性的な含みは入れず、未確認の体験を事実として書かないでください。完成文だけを返してください。`;
  }
  if (c.creativeProfile?.hanakoThreadsMode && c.creativeProfile?.hanakoThreadsAbMode) {
    const axis = hanakoThreadsAbFields[c.creativeProfile.hanakoThreadsAbAxis] ? c.creativeProfile.hanakoThreadsAbAxis : "outfit";
    const source = hanakoThreadsAbFields[axis].source;
    const aKey = document.querySelector(`#${source}`)?.value || "";
    const bKey = c.creativeProfile.hanakoThreadsAbB;
    const sideBySide = getHanakoThreadsAbLayout(axis, c.creativeProfile.hanakoThreadsAbLayout) === "sideBySide";
    const a = document.querySelector(`#${source}`)?.selectedOptions?.[0]?.textContent?.trim() || "A案";
    const b = getHanakoThreadsAbOptions(axis).find((option) => option.value === bKey)?.textContent?.trim() || "B案";
    const pair = axis === "outfit" ? hanakoThreadsAbLooks.find((look) => look.a === aKey && look.b === bKey && look.aHair === c.creativeProfile.hairPreset) : null;
    const expressionPair = axis === "expression" ? hanakoThreadsAbExpressions.find((item) => item.a === aKey && item.b === bKey) : null;
    return `ハナのThreads A/B比較投稿のキャプションを日本語で1つだけ作ってください。${sideBySide ? "比較画像の左がA、右がBです。" : "画像は1枚目がA、2枚目がBです。"}楽天商品紹介や購入誘導はしません。

${buildSocialCreativeDirective(c)}

【比較条件】
・比較軸は「${hanakoThreadsAbFields[axis].label}」だけ。Aは「${a}」、Bは「${b}」。同じ人物・場所・光・構図で、比較軸以外の違いを作らない
・冒頭にA/Bどちらが好みか気軽に聞く短い1行、次に「A：…」「B：…」の雰囲気紹介を各1行、最後に直感でAかBを答えたくなる1行。計4〜5行程度で読みやすくする
・${pair?.scene ? "今回は雨の日の室内コーデ対決。冒頭に雨の日らしい気分を短く添え、実際に雨の日に撮影したと断定しない" : "冒頭のテーマは二つの雰囲気の違いが伝わる自然な言葉にする"}
・${pair || expressionPair ? `Aの雰囲気は「${(pair || expressionPair).aCopy}」、Bの雰囲気は「${(pair || expressionPair).bCopy}」を参考に、言葉は毎回新しくする` : "A/Bの違いを見た目の特徴や雰囲気で短く説明し、商品スペックの比較にしない"}
・「A」「B」は本文で明確に対応させる。${sideBySide ? "左A→右Bの順" : "画像A→画像Bの順"}。決めつけや過剰な煽り、投票を強制する言い方、毎回同じ定型文は避ける。参考投稿の文言はコピーしない
・服や見た目を評価させるのではなく、どちらの雰囲気が好きかを気楽に聞く。男性にも女性にも返信しやすい、可愛く自然なハナの語り口にする
・絵文字は0〜2個。未確認の出来事・場所・購入体験を事実として書かない。ハッシュタグ、商品名、ROOM誘導、購入CTAは入れない

完成キャプション1つだけを出力してください。解説、別案、画像ごとの本文は不要です。`;
  }
  if (c.creativeProfile?.hanakoThreadsMode && c.creativeProfile?.hanakoGrocerStoryMode) {
    const story = hanakoGrocerStories.find((item) => item.id === c.creativeProfile.hanakoGrocerStory) || hanakoGrocerStories[0];
    return `ハナのThreads投稿用に、八百屋での写真8枚を一つの可愛い物語としてまとめるキャプションを日本語で1つだけ作ってください。楽天商品紹介や購入誘導ではありません。

${buildSocialCreativeDirective(c)}

【八百屋8枚ストーリー】
・今回のテーマは「${story.label}」。${story.hook}
・8枚を順番に説明する文章にはせず、その場に一緒にいたように感じる短い出来事としてまとめる
・冒頭は野菜、色、形、朝の空気、小さなハプニングのいずれかで一瞬で場面が浮かぶフックにする
・本文は可愛く自然なハナの一人称で45〜90文字、2〜4行。野菜や仕事を雑に扱わず、八百屋らしい親近感を出す
・最後は「${story.question}」の意味を生かし、知識自慢でなくても一言で答えられる自然な問いかけにする。文言は毎回そのままコピーせず言い換える
・二択だけに偏らず、好きな野菜、色、食べ方、手伝うか、思い出などテーマに合うコメントの入口を一つだけ作る
・絵文字は0〜2個。店名、住所、価格、未確認の来店体験、商品名、ROOM誘導、購入CTA、ハッシュタグは入れない

完成キャプション1つだけを出力してください。解説、別案、画像ごとの本文は不要です。`;
  }
  if (c.creativeProfile?.hanakoThreadsMode) return `ハナのThreads投稿用に、写真${getHanakoDedicatedShotCount(c.creativeProfile)}枚に共通するキャプションを日本語で1つだけ作ってください。楽天商品紹介ではありません。商品名、価格、ROOM誘導、購入CTA、アフィリエイト表記は入れません。

${buildSocialCreativeDirective(c)}

【文章条件】
・可愛く親しみやすいハナの一人称。露骨な性的な誘い、過度な自撮り自慢、露出への言及はしない。夜の別れ際テーマでは、名残惜しさや「もう少し一緒にいたい」気持ちを上品な問いかけにしてよい
・23〜60文字程度、1〜3行。最初の1行に誰でも共感しやすい日常の気分、小さな発見、季節感のいずれかを置く
・返信しやすい入口を一つ作る。軽い問いかけ、共感できる一言、気楽な感想の募集を交互に使い、毎回同じ二択や「コメントして」を繰り返さない
・画像${getHanakoDedicatedShotCount(c.creativeProfile)}枚の表情の変化と同じ場所の空気感に自然につながる文章にする。写真ごとの別文や長い説明は不要
・絵文字は0〜2個。未確認の来店、旅行、出来事を事実として作らない。個人情報や場所を特定できる情報は書かない
・既存の投稿文をコピーせず、短く読みやすい独自の言葉にする

完成キャプション1つだけを出力してください。解説、別案、ハッシュタグは不要です。`;
  if (c.creativeProfile?.hanakoInstagramMode) {
    const instagramBuzzStory = hanakoInstagramBuzzStories.find((story) => story.id === c.creativeProfile.hanakoInstagramBuzzStory) || hanakoInstagramBuzzStories[0];
    const instagramOutingStory = hanakoInstagramOutingStories.find((story) => story.id === c.creativeProfile.hanakoInstagramOutingBuzzStory) || hanakoInstagramOutingStories[0];
    const outingMode = Boolean(c.creativeProfile.hanakoInstagramOutingBuzzMode);
    const fourShotMode = Boolean(c.creativeProfile.hanakoInstagramBuzzKawaiiMode || outingMode);
    const selectedStory = outingMode ? instagramOutingStory : instagramBuzzStory;
    return `ハナのInstagramフィード投稿用に、${fourShotMode ? 4 : 3}枚の写真全体をまとめるキャプションを日本語で1つだけ作ってください。楽天商品紹介ではありません。商品名、価格、ROOM誘導、購入CTA、アフィリエイト表記は入れません。

${buildSocialCreativeDirective(c)}

【キャプション条件】
・今回の撮影テーマは「${fourShotMode ? selectedStory.label : hanakoInstagramLooks.find((look) => look.id === state.hanakoInstagramLook)?.label || "大人可愛いポートレート"}」。男性フォロワーが親しみを感じ、また写真を見たくなるような可愛さと余韻を文章でも作る。自分を過度に売り込まず、自然な一人称の言葉にする
・写真${fourShotMode ? 4 : 3}枚に共通する同じ場所、服装、髪型、時間帯の空気感を伝え、各画像に別々の本文を作らない
・${fourShotMode ? `${selectedStory.direction}。4枚の物語を説明しすぎず、見る人が一緒に${outingMode ? "お出かけしている" : "同じ室内にいる"}ように感じる短い一言へまとめる` : "写真の表情変化を自然な一つの場面としてまとめる"}
・1行目は感情や小さな場面で引き込み、次に少し照れた本音や軽い遊び心を加える。親しみやすい大人の余裕と、ふいに目が合ったようなドキッと感を上品に表現する。露出や性的な事故を言葉で煽らない
・自然な1〜3文、改行は読みやすく。絵文字は0〜2個。必要なら最後に軽い問いかけを1つだけ置く
・実際に訪れた、撮影した等の未確認の体験を断定しない。住所・店名・個人情報は書かない
・画像内に文字は入れず、このキャプションは投稿欄にのみ掲載する

今回のテーマは選択済みの場所・服装・髪型・${fourShotMode ? 4 : 3}枚の表情変化。過去のThreads本文を流用しない。

完成キャプション1つだけを出力してください。解説、別案、画像ごとの本文、ハッシュタグは不要です。`;
  }
  return `ハナのThreads投稿文を1案作ってください。楽天商品紹介ではありません。商品名、価格、ROOM誘導、購入CTA、アフィリエイト表記は一切入れません。

${buildSocialCreativeDirective(c)}

【文章条件】
・23〜43文字を目安に1〜3行
・絵文字は0〜2個、基本は1個
・短い感情、近況、小さな発見から始める
・余韻、軽いユーモア、答えやすい質問のいずれかで締める
・質問や二択は毎回使わない
・未確認の来店、旅行、購入、勤務予定を事実として作らない
・既存投稿の固有表現をコピーしない

現在の下書き:
${currentDraft || generateHanakoLifestyleCopy(c, 0)}

完成本文だけを出力してください。解説、別案、ハッシュタグは不要です。`;
}

function buildSocialGeminiImagePrompt({ context: c, labels, currentDraft, includeHanakoTeacher, hanakoTeacher, hanakoComment }, shotIndex = 0) {
  if (c.isHanakoMode) return buildHanakoLifestyleImagePrompt(c, currentDraft, shotIndex);
  const product = c.product;
  const details = product.details || {};
  const imageHeadline = buildSocialImageHeadline(c, labels);
  const imagePoints = buildSocialImagePoints(c, labels);
  const viralBlueprint = buildSocialViralBlueprint(c, labels);
  const angleBlueprint = buildSocialAngleBlueprint(c, labels);
  const platformBlueprint = buildSocialPlatformBlueprint(c);
  const strategyDirective = buildSocialPromptStrategy(c, labels);
  const imageLayoutDirective = buildSocialImageLayoutDirective(c, labels);
  const copyStructureDirective = buildSocialCopyStructureDirective(c, labels);
  const productUseDirective = buildSocialProductUseDirective(c, labels);
  const productCountDirective = buildSocialProductCountDirective(c, labels);
  const readabilityDirective = buildSocialReadabilityEmojiDirective(c, labels);
  const creativeDirective = buildSocialCreativeDirective(c);
  const performanceDirective = buildSocialPerformanceDirective(c);
  const worldLocationDirective = buildSocialWorldLocationDirective(c);
  const imageCount = c.platform === "Threads" ? Math.max(1, Math.min(7, Number(c.creativeProfile?.threadsImageCount || 4))) : 1;
  const threadImageRoles = [
    "1枚目: 投稿の感情と主役商品が一目で伝わるメイン画像",
    "2枚目: 主役商品を身につけた全身コーデまたは全景",
    "3枚目: 素材、手元、小物、商品の特徴が分かる寄り",
    "4枚目: 選ばれた世界都市の空気と人物または商品がつながる情景",
    "5枚目: 投稿の余韻を残す別アングル。新しい商品や別人は追加しない",
    "6枚目: 人物と選ばれた場所の奥行きを見せるファッション誌風の環境カット",
    "7枚目: 横顔、肩越し、後ろ姿のいずれかで締める映画的な余韻カット",
  ].slice(0, imageCount).join("\n");
  const supportingProducts = c.products
    .slice(1)
    .filter((item) => (item.category === "ホテル・旅行") === c.isTravel)
    .slice(0, 3)
    .map((item, index) => `候補${index + 1}: ${item.name} / ${item.category} / ${item.price || "価格未設定"}
  テーマ適合: ${item.socialRelation || describeSocialProductRelation(product, item, c)}
  適合スコア: ${item.socialFitScore ?? "未評価"}
  画像URL: ${item.image || "なし"}`)
    .join("\n") || "なし";
  const visualByPlatform = {
    Instagram: `縦4:5（1080×1350px）の保存したくなる投稿画像を1枚作る。主役商品を大きく見せ、指定済みの表紙見出し、短いポイント3つ、手書き風の矢印や囲みを上品に配置する。`,
    Threads: `幅1080px・高さ1350px、縦4:5の自然なライフスタイル画像を${imageCount}枚作る。全画像の高さを幅より長く固定し、横長、横向き、正方形、一覧シートへ変更しない。すべて同じ人物、商品、服装、都市、色調を保つ。コラージュやコンタクトシートではなく、投稿へ順番に添付できる${imageCount}個の独立した完成画像として連続生成する。\n${threadImageRoles}`,
    X: `横16:9（1600×900px）の一目で内容が分かる情報画像を1枚作る。比較・ランキング・速報・チェック項目が3秒で読める構成にし、見出しは短く強くする。`,
  }[c.platform];
  const topicInstruction = c.isTravel
    ? `参照画像ボードのPRODUCT欄にある宿泊施設の写真を主役にし、確認できる魅力だけを整理する。写真にない設備や景色を作らない。`
    : `参照画像ボードのPRODUCT欄にある商品を主役にし、色・形・素材感を変えず、${labels.fashionOccasion}で使うイメージが自然に伝わるようにする。`;
  const tryOnInstruction = c.isTravel ? "" : `【本人が出る画像の着せ替え・必須】
・完成画像にPERSON欄の本人を出す場合は、本人が主役商品「${product.name}」を自然に身につけた着用イメージにする
・主役商品がトップス、ワンピース、スカート、パンツ、アウターなら、PRODUCT欄の商品を本人に着せる。元写真の服をそのまま残さない
・主役商品がバッグなら、本人がそのバッグを手持ち、肩掛け、斜め掛けのいずれかで自然に持つ。バッグの形、色、持ち手、金具を変えない
・主役商品がシューズなら、本人がその靴を履く。靴の形、色、ヒール、つま先、素材感を変えない
・主役商品がアクセサリーなら、本人が顔まわり、手元、首元など自然な位置に身につける。大きさ、色、金具、モチーフを変えない
・主役商品以外の服や小物は、主役商品に合う上品な全身コーデへ整えてよい。ただし主役商品の邪魔をせず、同じカテゴリの商品を勝手に追加しない
・本人の顔、髪色、体型、肌の雰囲気、マスクはPERSON欄を保ち、別人にしない
・本人を出さない商品単体の情報画像にする場合だけ、着せ替えは不要。ただし人物を出すなら必ず上の着せ替えルールを守る`;
  const hanakoInstruction = includeHanakoTeacher ? `【ハナコ先生の吹き出し・必須】
・参照画像ボードのTEACHER欄にある「${hanakoTeacher.name}」を、丸いアイコンとして完成画像へ入れる
・TEACHER欄の顔、髪型、髪色、服、目の色、表情を変えず、別人に描き直さない
・先生は商品やモデルとは別の解説キャラクター。画像の左下に、外周から6%以上離して全体の18〜22%の大きさで置く
・先生の真上に、白地とくすみピンク線の吹き出しを1個だけ置き、下向きのしっぽで先生へつなぐ
・吹き出しの見出しは必ず「ハナコ先生のズバッとひとこと」
・吹き出し本文は必ずこの1文だけ: 「${hanakoComment}」
・見出しと本文を一字一句変えない。助詞、語尾、句読点も変えない
・意味不明な日本語、造語、誤字、文字化け、英字混じり、余計な掛け声を絶対に作らない
・吹き出し本文が入らない場合は文章を変えず、文字サイズを下げるか吹き出し幅を少し広げて必ず全文を収める
・吹き出しと先生を商品、人物、重要な文字へ重ねず、本文の最後まで枠内へ収める
・${c.platform === "X" ? "横長画像でも先生と吹き出しを左下の安全域へまとめ、比較情報を隠さない" : "縦長画像の下端から8%以上離し、先生と吹き出しを縦に並べる"}` : `【ハナコ先生】
・今回は先生アイコンと吹き出しを入れない`;
  return `これは${c.platform}投稿用の「画像＋投稿文」作成依頼です。文章だけで回答して終わらせず、添付した参照画像ボード1枚を使って、必ず完成画像${imageCount}枚と完成投稿文1案の両方を作ってください。

【必ず作るもの】
1. ${c.platform}用の完成画像を${imageCount}枚生成する
2. その画像と同じ切り口で使える${c.platform}投稿文を1案作る
・画像生成が先、投稿文が後。画像を作れないという回答だけで終わらない
・画像が2枚以上の時は、1枚のコラージュ、分割画面、一覧、コンタクトシートにまとめず、個別の完成画像を${imageCount}枚返す
・指定枚数を減らさない。各画像は単独保存できる解像度で、順番が分かるよう回答内で並べる
・投稿文は画像内の見出しや3ポイントと矛盾させない
・画像生成後の説明、制作意図、プロンプト解説は不要。完成画像と完成投稿文だけを返す

【参照画像ボード・最優先】
・PERSON欄は本人、PRODUCT欄は使用できる商品、TEACHER欄はハナコ先生の基準画像
・IMAGE + CAPTION BRIEF欄は、画像の見出し、3ポイント、投稿文の方向性をそろえるための設計メモ
・PRODUCT欄に商品写真がある場合は、その写真を最優先の基準にする
・PRODUCT欄がプレースホルダーで商品URLだけの場合は、ボードに書かれた商品名、カテゴリ、価格、URL、説明文を基準にする。URLを参照できるAIなら商品URLも補助確認に使う
・先生画像URLへアクセスしない。TEACHER欄の添付画像だけを基準にする
・PERSON、PRODUCT、TEACHERを別人、別商品、別キャラクターへ置き換えない
・PERSON欄の本人がマスクを着けている場合、完成画像でも必ず同じ雰囲気のマスクを着けたままにする。マスクを外した顔、口元、別の素顔を作らない
・参照画像が届いていない場合は「参照画像を1枚添付してください」とだけ返し、画像を生成しない
・商品写真がない場合でも、文章だけで終わらせず、商品名・URL・カテゴリ・投稿型に合うSNS用の情報画像または旅行/商品紹介ビジュアルを1枚作る

【投稿先】
${c.platform}

【今回だけのSNS戦略】
${strategyDirective}

【画像の構成】
${visualByPlatform}
${imageLayoutDirective}
${topicInstruction}
${tryOnInstruction}

【画像品質の検品】
・顔、目、手指、腕、脚、関節、歯、髪、生地、商品形状を写実的に整え、増殖、融合、欠損、ねじれ、左右の不整合を作らない
・同一人物の顔立ち、体型、髪、同一商品の色・形・柄・金具を全画像で維持する
・プラスチック肌、蝋人形のような顔、過度な美肌、強すぎるHDR、偽の発光、溶けた背景、曲がった直線、重複物体を避ける
・完成前に全画像を検品し、人物違い、顔崩れ、手指崩れ、関節崩れ、商品変形、衣装不一致、背景歪み、AI生成特有の不自然さがあるカットは返さず、そのカットだけ作り直す

${worldLocationDirective}

${creativeDirective}

${performanceDirective}

【複数商品を使う場合のルール】
${productUseDirective}
${productCountDirective}
・主役商品は必ず「${product.name}」。画像と投稿文の中心を他の商品へ変えない
・下の候補は「使ってもよい候補」であり、「必ず出す商品」ではない
・複数商品OKの投稿型でない限り、完成画像と投稿文に出す商品名は主役商品1点だけにする
・複数商品OKの場合だけ、下の候補の「テーマ適合」に合う商品を最大3点まで使う
・比較、ランキング、予算別では同カテゴリ候補を使い、比較軸を2〜3個に絞る
・着回し、コーデ、デート、通勤、大学、カフェ、旅行の投稿では補完アイテムだけを小さく使い、同じカテゴリを重ねない
・候補がテーマに合わない、画像が読めない、数が足りない場合は必ず主役商品1点の投稿に戻す
・Web検索を利用できるAIは、複数商品が企画成立に不可欠な場合だけ、商品名・カテゴリ・ブランド・価格帯を手掛かりに補助候補を探してよい。公式商品ページまたは楽天の商品ページで実在と仕様を確認できた候補だけを使う
・Web検索で十分な候補を確認できない場合は比較やランキングを続行せず、主役商品1点の観察メモ、ミニ講座、場面ストーリー、編集部推し、思い込み外し、トレンド解説のいずれかへ戻す
・商品名、カテゴリ、価格、色、形、素材感、画像URLから確認できる範囲だけで作る

${platformBlueprint}

${viralBlueprint}

【切り口の作り込み】
${angleBlueprint}

${hanakoInstruction}

【画像内へ書く日本語・一字一句固定】
一番上の見出し: 「${imageHeadline}」
ポイント1: 「${imagePoints[0]}」
ポイント2: 「${imagePoints[1]}」
ポイント3: 「${imagePoints[2]}」
右下の場所表記: 「${c.socialLocationStamp}」
・上の5文は意味と文法を確認済みの完成文。言い換え、要約、語順変更、単語追加、数字追加をしない
・投稿文や企画名から別の見出しを新しく作らない。「予定別」「4パターン」「ランキング」など、上の固定文にない言葉や数字を追加しない
・実際に複数の着回し画像を見せていないのに「○パターン」「○選」と書かない
・見出しと3ポイントと右下の場所表記以外の説明文を勝手に増やさない。ハナコ先生を入れる場合だけ、指定された先生見出しと本文を追加してよい
・生成後に画像内の日本語を一文字ずつ読み直し、意味不明、文法誤り、文字欠け、造語があれば固定文へ修正してから出力する

【投稿文も同時に作る】
・画像を生成したあと、同じ回答内に${c.platform}の完成投稿文を1案だけ付ける
${copyStructureDirective}
${readabilityDirective}
・投稿文の冒頭は、画像の見出しと同じ悩み・結論から自然につなげる
・冒頭1〜2行は「商品名＋かわいい」ではなく、読者が止まる悩み、違和感、結論、比較軸のどれかから始める
・投稿文には「保存する理由」「返信する理由」「ROOMで確認する理由」のうち、投稿目的に合うものを1つだけ強く入れる
・投稿文は上の「投稿型の設計図」と「切り口の作り込み」を必ず反映し、どの投稿型でも同じ文章構成にしない
・投稿文は商品情報にない使用感、効果、人気、順位、価格変動を作らない
・投稿文には商用投稿として「${c.disclosure}」を自然に入れる
・リンク導線は次を使う: ${c.roomLine}
・URLを書く場合は、URLの直前に必ず「PR」を付ける。例: 「PR https://...」。URLだけの行を作らない
・Instagramは保存したくなる本文とハッシュタグ5〜8個、Threadsは80〜180文字程度で自然な短文、Xは120〜240文字以内で結論先出しにする
・投稿文の前に「投稿文:」のような短いラベルを付けてもよいが、解説や別案は付けない

【今回の企画】
切り口: ${c.angle}
反応を生む構成: ${labels.viralPattern}
届けたい相手: ${labels.audience}
投稿の目的: ${labels.goal}
成果の最適化: ${labels.optimization}
寄り添う気持ち: ${labels.emotion}
冒頭のつかみ: ${labels.hook}
季節: ${c.seasonLabel}
今回だけの情報: ${c.brief || "なし"}

【画像とそろえる投稿内容】
${currentDraft ? currentDraft.slice(0, 1200) : "投稿文はまだ未作成。上の企画から画像を作る"}

【主役】
商品・施設名: ${product.name}
カテゴリ: ${product.category}
価格メモ: ${product.price || "未設定"}
ブランド: ${details.brand || "未設定"}
色: ${details.color || "未設定"}
素材: ${details.material || "未設定"}
推しポイント: ${product.hook || "商品情報から自然に整理"}
画像URL: ${product.image || "なし"}
商品ページURL: ${product.url || "なし"}

【テーマに合わせて使える候補】
${supportingProducts}
企画に合わない場合は無理に使わない。画像が添付されていない候補を実物そっくりに描かない。

【デザイン】
・おしゃれ研究家ハナコらしい、大人ガーリーで甘めきれいめな世界観
・明るく清潔感があり、商品が見やすい。ピンク一色にせず白、黒、淡いピンクをバランスよく使う
・文字は読みやすい自然な日本語。誤字、文字化け、意味のない文字を出さない
・商品名を長く載せず、見出しは上で指定した完成文だけを使い、説明は指定した3ポイントだけにする
・商品や人物の大切な部分へ文字を重ねない
・右下の場所表記は必ず残し、商品、人物、ポイント、先生の吹き出しと重ねない
・文字を薄くしない。見出しと3ポイント、先生の吹き出しは濃く、背景と十分なコントラストを付ける
・「STYLE EDIT」という文字は、見出し、ラベル、装飾、透かしのどこにも入れない
・サービス名、URL、値段、ブランドロゴを新しく画像内へ追加しない
・確認できない効果、使用感、売上、人気、順位を作らない
・実物の商品や施設を別物へ変えない

完成画像${imageCount}枚と完成投稿文1案だけを出力してください。説明文、制作意図、プロンプト、別案、採点は返さないでください。`;
}

function buildSocialWorldLocationDirective(context) {
  const city = context.socialCity || "パリ";
  const landmark = context.socialLandmark || "エッフェル塔";
  const stamp = context.socialLocationStamp || `${city} / ${landmark}`;
  const travelSafety = context.isTravel
    ? "・主役が宿泊施設の場合、背景都市はSNS画像の編集上の世界観として使い、その施設がこの都市に実在するとは書かない。施設写真にない設備や眺望も作らない"
    : "・人物を出す場合は、現地の安全な歩道、広場、展望場所などに自然に立たせ、危険な崖、車道、立入禁止区域、水上へ配置しない";
  return `【世界都市背景・くじ選択済み】
・今回の背景は「${city}」。ROOM投稿と同じ世界都市候補から、直前の使用場所と重なりにくいくじ方式で選択済み
・背景に「${landmark}」の景観を、その場所だと自然に分かる大きさで入れる
・${city}の実際の地形、建築、自然、光と矛盾しない写真的な背景にし、別都市の名所を混ぜない
・商品と人物が主役。絶景は判別できるが主役を飲み込まない奥行きと情報量にする
${travelSafety}
・画像の右下、安全域の内側へ「${stamp}」と一字一句そのまま小さく上品に入れる
・場所表記は濃いブラウンまたは白で十分なコントラストを確保し、背景帯や大きなカードを付けない
・場所表記に「mood」「イメージ」「撮影地」などを足さず、別の都市名、英語だけの表記、略称へ変えない`;
}

function extractSocialExtraLocation(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  const labeled = text.match(/(?:撮影場所|ロケーション|場所|背景|舞台)\s*(?:は|を|に|：|:|＝|=)?\s*([^。\n、,;；]{2,100})/i);
  if (labeled?.[1]) return labeled[1].trim();
  const shooting = text.match(/([^。\n、,;；]{2,100}?)(?:で|にて)\s*(?:撮影|撮る|写す)/);
  return shooting?.[1]?.trim() || "";
}

function getHanakoFourShotMode(profile) {
  return profile.hanakoInstagramMode ? profile.hanakoInstagramOutingBuzzMode ? "instagramOuting" : profile.hanakoInstagramBuzzKawaiiMode ? "instagramIndoor" : "" : profile.hanakoThreadsMode && profile.hanakoBuzzKawaiiMode && !profile.hanakoThreadsAbMode && !profile.hanakoGrocerStoryMode ? "threads" : "";
}

function getHanakoFourShotPlan(profile) {
  const mode = getHanakoFourShotMode(profile);
  return typeof HanakoFourShotPlans === "undefined" ? null : HanakoFourShotPlans.get(profile.hanakoFourShotPlans?.[mode]?.id, mode);
}

function chooseHanakoFourShotPlan(mode) {
  if (typeof HanakoFourShotPlans === "undefined") return null;
  const saved = getSocialCreativeProfile().hanakoFourShotPlans || {};
  const deck = HanakoFourShotPlans.choose(mode, saved[mode]);
  state.socialCreativeProfile = { ...getSocialCreativeProfile(), hanakoFourShotPlans: { ...saved, [mode]: deck } };
  return HanakoFourShotPlans.get(deck.id, mode);
}

function formatHanakoFourShotFrame(plan, index) {
  const shot = plan.shots[index];
  return `選択カット「${shot.label}」。カメラ: ${shot.camera}。仕草・視線: ${shot.pose}。このカット固有の指定を共通のポーズ・構図プリセットより優先する`;
}

function getHanakoFourShotDirection(profile) {
  const plan = getHanakoFourShotPlan(profile);
  return plan ? `今回の4枚構成は「${plan.label}」。${plan.shots.map((shot, index) => `${index + 1}:${shot.label}`).join(" → ")}。固定のアップ・全身・近距離・振り返りの順へ戻さず、選択カットのカメラ距離・身体の向き・手の位置・視線を優先する。4枚は同じ人物・衣装・髪型・場所・光を維持し、室内の歩行は安全な半歩や重心移動に置き換える。ベッドや家具の上には立たず、新しい家具・小物・別の人物は追加しない。4枚を1枚へ合成しない` : "";
}

function buildSocialCreativeDirective(context) {
  const profile = { ...socialCreativeDefaults, ...(context.creativeProfile || {}) };
  const labels = {
    scene: { auto: "選択した投稿案から自動", vegetableMorning: "瑞々しい野菜と一日の始まり", pianoNight: "演奏前後の夜のピアノ", nightAfterDate: "デート帰り、別れ際にもう少し一緒にいたい夜", lastTrain: "終電をもう一本見送る夜", sharedUmbrella: "雨の帰り道で相合い傘", coldSleeve: "寒い夜に相手の袖をそっとつかむ", ticketGateLookback: "改札へ向かってから名残惜しく振り返る", beforeHoldingHands: "夜の散歩で手をつなぐ直前", tsukemenMoment: "つけ麺を楽しむひととき", cityDusk: "夕方の色と都会の街歩き", travelScenic: "海外旅行・秘境の絶景", quietReset: "静かに気分を整える時間", morning: "朝の支度", campus: "キャンパス・通学", office: "オフィス・通勤", cafe: "カフェ・街歩き", date: "デート・おでかけ", rain: "雨の日", travel: "旅先・秘境", season: "季節の変わり目", trend: "トレンド観察", room: "部屋で過ごす時間" },
    outfit: { auto: "テーマから自動", homeKnit: "自宅の柔らかなニットとロングスカート", homeCardigan: "白T、カーディガン、リラックスパンツ", homeShirt: "オーバーサイズシャツと濃色レギンス", homeOnepiece: "生成りの上品なルームワンピース", pajamaSatin: "光沢を抑えた上品なサテン風の長袖・長ズボンパジャマ", pajamaCotton: "白いパイピングが映える大人可愛いコットンパジャマ", pajamaKnit: "ふわもこカーディガン、同系色のトップス、露出を抑えたルームショートパンツ", pajamaOnepiece: "身体のラインを拾いすぎない淡色の上品なパジャマワンピース", cosplayMaid: "成人向けイベント衣装として、膝丈スカート、長袖、エプロンを合わせたクラシカルな大人メイド風コスプレ", cosplayCat: "成人向けイベント衣装として、黒猫の耳モチーフと黒を基調にした大人可愛いコーデ。人物を幼く見せない", cosplayWitch: "深いネイビーと黒を基調にした、都会的で洗練された大人の魔女風コスプレ", cosplayFantasy: "露出を抑えたドレス、ケープ、装飾小物を合わせた上品なファンタジーヒロイン風衣装", adultSchoolCosplay: "成人女性による制服風コスプレ。白シャツ、ネイビーのブレザー、膝丈のプリーツスカート、落ち着いたリボン。実在校の校章を使わず、人物を未成年に見せず、性的に演出しない", adultIdol: "成人女性向けの大人可愛いアイドルステージ衣装。上品なフリル、ジャケット、適切な丈のスカート、控えめな光沢", recruitSuit: "清潔感のある黒またはネイビーのリクルートスーツ、白ブラウス、膝丈スカートまたはテーパードパンツ", ryousan: "ピンクと黒を基調に、リボン、レース、厚底靴を上品にまとめた量産系コーデ", jirai: "黒とくすみピンクを基調に、レース、ベルト、小ぶりなリボンを合わせた洗練された地雷系コーデ", seiso: "白、ネイビー、淡いブルーを中心に、上品なブラウスとミモレ丈スカートを合わせた清楚系コーデ", cropDenim: "お腹を少し見せるクロップド丈ニットとハイウエストデニムの都会的コーデ", cropSkirt: "お腹を少し見せるクロップドカーディガンと上品なロングスカート", cropJacket: "クロップドトップス、テーラードジャケット、ハイウエストのワイドパンツ", cropSporty: "お腹を少し見せるスポーティなクロップドトップスとハイウエストボトムの清潔感あるコーデ", miniPleats: "きれいめプリーツミニスカート、薄手ニット、必要に応じてタイツ", miniTweed: "上品なツイードミニスカートと清潔感のあるブラウス", miniKnit: "落ち着いた色のニットミニスカート、長袖トップス、ロングブーツ", miniDenim: "濃色デニムミニスカートと柔らかなカーディガン", grocer: "白シャツ、無地のデニムエプロン、濃色パンツ", piano: "ネイビーまたは黒の上品なピアノ衣装", tsukemen: "気取らないきれいめカジュアル", city: "都会的な甘めきれいめコーデ", travel: "歩きやすい洗練された旅コーデ", hero: "主役を引き立てる", sweetclean: "甘めきれいめ", adultgirly: "大人ガーリー", office: "上品オフィス", campus: "きれいめ通学", monochrome: "淡色・ワントーン", trend: "トレンドを一点", resort: "旅・リゾート", layered: "温度調整レイヤード" },
    hair: { keep: "本人らしさを保つ", center: "センターパートのストレート", headband: "黒または深緑の細いヘアバンド", straight: "ストレート", wave: "やわらかな巻き髪", lowpony: "ローポニー", halfup: "ハーフアップ", bun: "まとめ髪", wind: "風になびく自然な髪" },
    pose: { auto: "場面から自動", fashionCrouch: "成人女性が背筋を保ち、膝と足元を自然にそろえたファッション誌風のしゃがみ座り", lowCrouch: "成人女性が両足を安定させて低くしゃがむ、ストリートファッション風の力強いポーズ。下着や胸元は見せない", skirtHem: "スカートの裾端を片手で軽くつまみ、丈を上げずに布の広がりとシルエットを見せる上品なポーズ。下着や脚の付け根を露出しない", vegetable: "旬の野菜を自然に手に取る", piano: "鍵盤へ手を添えて演奏する", eating: "料理を幸せそうに頬張る", straw: "飲み物のストローを自然にくわえる", bag: "片手でバッグを持ち、もう片方の手は力を抜く", walk: "自然に歩く", hold: "小物を手に持つ", mirror: "鏡越し", seated: "自然に座る", lookback: "振り返る", detail: "手元・ディテール" },
    composition: { auto: "媒体と枚数から自動", face: "顔と表情が伝わるアップ", editorial: "背景を簡潔にした編集的ポートレート", full: "全身", waist: "ウエストアップ", detail: "手元・テーマのディテール", wide: "絶景を含む引き", eye: "自然な目線", low: "少しローアングル", sequence: "複数枚で順番に見せる" },
    lighting: { auto: "場面から自動", produce: "野菜の色が自然に見える昼の柔らかな光", bar: "バーの落ち着いた間接照明", morning: "朝の窓辺", cloudy: "曇天の柔らかい光", golden: "夕暮れ・ゴールデンアワー", blue: "青い時間", cafe: "カフェの窓光", warm: "室内の暖色光", neon: "夜景・ネオン" },
    location: { grocer: "店名を見せない八百屋の作業場", pianoBar: "場所を特定しないバーのピアノ", noodle: "店名を見せないつけ麺カウンター", street: "街角", cafe: "カフェ", campus: "キャンパス", office: "オフィス", hotel: "ホテル", museum: "美術館", seaside: "海辺", station: "駅・空港", room: "部屋" },
    carousel: { story: "場面ストーリー（導入→発見→詳細→余韻）", lesson: "ミニ講座（結論→理由→実例→保存メモ）", styling: "コーデ展開（全身→上半身→小物→別角度）", review: "観察レビュー（主役→良い点→注意点→まとめ）", trend: "トレンド解説（兆し→特徴→取り入れ方→結論）" },
  };
  Object.assign(labels.outfit, {
    homeHoodie: "柔らかなグレーの長袖パーカーと濃色のゆったりした室内パンツ。透けや過度な露出のない自然な部屋着にする",
    sweetIvoryKnitMini: "アイボリーの柔らかな長袖ニットと落ち着いたチェック柄の台形ミニスカート。丈とフィットを上品に整え、親しみやすい大人可愛さを出す",
    softBlueShirtDress: "淡いブルーの襟付きシャツワンピース。膝丈、細いベルト、袖の自然なまくり方で清潔感のあるデート服にする",
    pinkTweedDress: "淡いピンクのツイードワンピース。小ぶりな飾りボタンと端正なAラインで華やかさを出し、装飾を盛りすぎない",
    blackRibbonKnit: "小ぶりな黒いリボンの付いた長袖ニットと白い膝丈フレアスカート。モノトーンに甘さを一つ添える",
    whiteLaceDenim: "透けを抑えた白いレースブラウスと濃色ストレートデニム。素材の細部と自然なウエストラインを見せる",
    offShoulderWidePants: "鎖骨が少し見える上品なオフショルダーニットとハイウエストの落ち感あるワイドパンツ。肩がずり落ちない着こなしにする",
    satinBowBlouse: "光沢を抑えたサテンのボウタイブラウスと身体のラインを拾いすぎないマーメイドスカート。大人っぽい柔らかな配色にする",
    cardiganFloralDress: "小花柄の膝下ワンピースにふんわりした短めカーディガン。花柄は細かく自然に、袖と裾の形を全カットで一致させる",
    navyPoloMini: "ネイビーの半袖ポロニットと端正なプリーツミニスカート。清潔感のあるスポーティな大人可愛さに整える",
    creamWrapSkirt: "クリーム色のカシュクール風ニットとずれにくい膝丈ラップスカート。淡色の重なりと柔らかな布の質感を見せる",
    maidFrench: "成人女性向けのフレンチメイド風ワンピース。黒の膝丈フレア、白いエプロン、控えめなレース、長袖で清潔感を保つ",
    maidCafe: "成人女性向けのカフェ店員風メイド服。ネイビーまたはブラウンの膝丈ワンピース、白い襟とエプロン、小さなリボン",
    maidGothic: "成人女性向けの黒と白のゴシックメイド服。長袖、膝丈スカート、上品なフリル、黒いリボンを合わせる",
    maidPastel: "成人女性向けの淡いピンクまたはサックスブルーのメイド服。膝丈フレアと白いエプロンで大人可愛くまとめる",
    ryousanTweed: "淡いピンクまたはアイボリーのツイードジャケットとミニ丈ボトムを合わせた上品な量産系セットアップ",
    ryousanRibbon: "顔まわりに映える大きめリボンのブラウスと、揺れるフレアスカートを合わせた好印象な量産系",
    ryousanDate: "白と淡いピンクを基調に、ふんわりニットと膝丈フレアを合わせた親しみやすい量産系デート服",
    ryousanMonotone: "白と黒を基調に、小ぶりなリボン、レース、きれいなAラインを使った大人っぽい量産系",
    jiraiOnepiece: "黒を基調に、くすみピンクのリボンと繊細なレースを使った膝丈の地雷系ワンピース",
    jiraiSetup: "黒のショートジャケット、ハイウエストボトム、控えめなベルトを合わせた洗練された地雷系セットアップ",
    jiraiCasual: "黒またはチャコールのコンパクトパーカー、台形ミニ、厚底スニーカーを合わせた親しみやすいカジュアル地雷系",
    jiraiMonotone: "黒とグレーを基調に、シルバー小物と細いリボンを合わせた大人っぽいモノトーン地雷系",
    miniCardigan: "柔らかなふんわりカーディガン、シンプルなトップス、脚がきれいに見える台形ミニスカート",
    miniJacket: "コンパクトなショートジャケットときれいめミニスカート。ロングブーツで大人っぽく整える",
    miniSweat: "身体のラインを拾いすぎない大人可愛いスウェットと台形ミニ。白ソックスとスニーカーで親しみやすくする",
    miniLace: "透けを抑えた上品なレースブラウスと、揺れ感のあるフレアミニスカート。必要に応じてタイツを合わせる",
    miniLolita: "成人女性向けのミニスカロリータファッション。白いブラウス、繊細なレースとリボン、淡色のボリュームあるフレアミニスカート、上品なヘッドドレスを合わせる。過度に幼く見せず、パニエで裾の形を整える",
    miniBandGal: "成人女性向けのミニスカバンドギャルファッション。黒のバンドTシャツまたはコンパクトなジャケット、チェック柄のプリーツミニスカート、シルバー小物を合わせたライブハウス風コーデ。実在バンドのロゴは使わない",
    dateKnitDress: "身体のラインを拾いすぎない柔らかなニットワンピース。膝下丈、淡いベージュまたはくすみピンク",
    dateOffShoulder: "鎖骨が少し見える上品なオフショルダーニットと、揺れ感のある膝下フレアスカート",
    dateWrapDress: "胸元が開きすぎない淡色の上品なラップワンピース。ウエストを自然に整える",
    dateCamiCardigan: "不透明なキャミソールに、肩からずれないふんわりカーディガンとハイウエストボトム",
    dateRibFlare: "細かなリブの長袖ニットと、歩くと柔らかく揺れるフレアスカート",
    dateShirtDress: "清潔感のある襟付きシャツワンピースと細いベルト。膝下丈で上品にまとめる",
    dateMermaid: "柔らかなブラウスと、身体のラインを強調しすぎないマーメイドスカート",
    dateLace: "透けを抑えた繊細なレースブラウスと上品な膝下スカート。小ぶりなアクセサリーを合わせる",
    fittedRecruitSuit: "成人女性向けの身体に沿う細身のリクルートスーツ。黒またはネイビーのコンパクトなジャケット、白ブラウス、膝丈タイトスカート。生地が食い込むほど過度に小さくしない",
    cosplayCabin: "成人女性向けの架空のレトロ客室乗務員風コスプレ。膝丈ワンピース、スカーフ、小ぶりな帽子。実在企業の制服やロゴは使わない",
    cosplayRacing: "成人女性向けのモータースポーツイベント衣装。長袖ジャケット、ハイウエストのショートパンツ、ロングブーツ。実在チームのロゴは使わない",
    cosplayDetective: "クラシカルな女性探偵風コスプレ。トレンチ、ベスト、シャツ、チェック柄ボトム、小さな手帳を合わせる",
    cosplayCyber: "黒とネイビーに控えめなネオン差し色を使った、露出を抑えたサイバーヒロイン風衣装",
    miniBalloon: "立体感のあるバルーンミニスカートとコンパクトカーディガン。必要に応じてタイツを合わせる",
    miniWrap: "丈がずれにくいラップ風ミニスカート、長袖ニット、ロングブーツ",
    miniAline: "上品なAラインミニスカートとボウタイブラウス。清潔感ある配色でまとめる",
    miniSporty: "台形のスポーティミニスカート、ショートブルゾン、厚底スニーカー",
    influencerJacket: "淡色のオーバージャケット、不透明なキャミソール、美脚に見えるハイウエストデニムの人気インフルエンサー風コーデ",
    influencerMermaid: "清潔感のある白ニットと、写真で揺れ感が映える淡色マーメイドスカート",
    influencerMonotone: "黒、白、グレーを使った洗練モノトーンのセットアップと小ぶりなバッグ",
    influencerOversized: "オーバーサイズジャケット、ミニ丈ボトム、ロングブーツの都会的なバランス",
    influencerSatin: "短丈ニットと光沢を抑えたサテンスカート。淡色ワントーンで高見えさせる",
    influencerDenim: "少しゆったりした白シャツと脚のラインがきれいに見える濃色デニム",
    influencerCafe: "ベージュ、アイボリー、ブラウンを重ねた、自然光に映えるカフェ向けコーデ",
    influencerEvening: "身体のラインを拾いすぎない上品な黒の夜カフェワンピースと華奢なアクセサリー",
    lastTrainCoat: "深いネイビーの膝下コート、淡色の上品なニットワンピース、小ぶりなバッグ。終電前の駅で清潔感と名残惜しい夜の雰囲気が出る装い",
    umbrellaTrench: "淡いベージュまたはくすみピンクの撥水トレンチ、透けないきれいめトップス、揺れすぎないスカート、雨の日でも歩きやすい靴",
    warmSleeveKnit: "手の甲へ少しかかる柔らかな長袖ニットと上品な膝下フレアスカート。防寒コートを合わせ、袖口をつかむ仕草が自然に見える装い",
    gateDateJacket: "コンパクトなショートジャケットと大人可愛い膝丈ワンピース、小ぶりなバッグ。改札前で振り返った時にシルエットが整う装い",
    handholdCardigan: "ふんわりしたカーディガン、清潔感のあるトップス、歩くと静かに揺れる膝下スカート。手元を隠しすぎない袖丈にする",
    miniRibbonCardigan: "成人女性向け。小さなリボン付きカーディガンと上品な台形ミニ、ロングブーツ。丈と胸元を安全に整える",
    miniTurtleneckBoots: "成人女性向け。細身のタートルニット、チェック柄ミニ、ロングブーツを合わせた冬の好印象コーデ",
    miniTweedSet: "成人女性向け。淡色ツイードの短丈ジャケットと台形ミニのセットアップ。装飾を控えめにして高見えさせる",
    miniShirtKnit: "成人女性向け。白シャツにコンパクトなニットを重ね、端正なプリーツミニとローファーを合わせる",
    miniMonotone: "成人女性向け。黒ニット、グレーのAラインミニ、タイツで作る洗練されたモノトーンコーデ",
    miniDenimJacket: "成人女性向け。短丈デニムジャケット、白トップス、揺れ感のあるミニ、スニーカーで親しみやすくする",
    miniPoloSocks: "成人女性向け。清潔感のあるポロニット、端正なミニ、白ソックスとローファーの大人プレッピー",
    miniOffShoulder: "成人女性向け。鎖骨が少し見える上品なニット、ハイウエストミニ、ロングブーツ。肩や胸元を露出しすぎない",
    miniSweaterDress: "成人女性向け。身体の線を拾いすぎない膝上のニットワンピース、タイツ、ロングブーツで柔らかくまとめる",
    miniBlazer: "成人女性向け。コンパクトなブレザー、ボウタイブラウス、チェック柄ミニを都会的に整える。実在校の制服にしない",
    animeMagicHeroine: "成人女性向けの完全オリジナル魔法ヒロイン衣装。淡色ケープ、星の装飾、膝丈フレア。既存作品やキャラクターを再現しない",
    animeFantasySwordswoman: "成人女性向けの完全オリジナル幻想剣士衣装。露出を抑えたチュニック、軽装甲、ロングブーツ。既存作品を再現しない",
    animeCyberIdol: "成人女性向けの完全オリジナル近未来アイドル衣装。ネオン差し色のジャケットと上品なステージスカート。既存作品を再現しない",
    animeShrineGuardian: "成人女性向けの完全オリジナル和風守護者衣装。白と朱の重ね着、長い袖、上品な袴風ボトム。既存作品を再現しない",
    animeAcademyMage: "成人女性向けの完全オリジナル学院魔法使い衣装。ローブ、ベスト、膝丈スカート、架空の紋章。未成年に見せず既存作品を再現しない",
    cosplayCafeMaid: "成人女性向けのクラシカルなカフェメイド衣装。膝丈ワンピース、白エプロン、小さなリボンで清潔感を保つ",
    cosplayNurse: "成人女性向けの架空のナース風イベント衣装。膝丈ワンピースとカーディガン。実在医療機関の制服やロゴを使わず性的に演出しない",
    cosplaySecretary: "成人女性向けの秘書風コーデ。上品なブラウス、細身ジャケット、膝丈スカート、手帳を合わせる",
    cosplayTeacher: "成人女性向けの先生風コーデ。落ち着いたカーディガン、襟付きブラウス、膝丈スカート、眼鏡を上品に合わせる",
    cosplayPolice: "成人女性向けの架空の警察官風イベント衣装。長袖シャツ、膝丈ボトム、架空の帽子。実在組織の徽章や制服を再現しない",
    cosplayChef: "成人女性向けのパティシエ風衣装。清潔なコックコート、エプロン、架空店舗の小さな帽子を合わせる",
    cosplayBunny: "成人女性向けの上品なバニー風イベント衣装。うさ耳モチーフ、長袖トップス、ハイウエストショートパンツ、黒タイツ。胸元や臀部を強調しない",
    cosplayHotel: "成人女性向けの架空ホテルスタッフ風衣装。端正なジャケット、膝丈スカート、スカーフ。実在企業のロゴを使わない",
    cosplayGamer: "成人女性向けのゲーム配信者風コーデ。オーバーサイズパーカー、プリーツミニ、ヘッドセット、カラー照明を合わせる",
    cosplayOfficeLady: "成人女性向けのきれいめオフィスコーデ。柔らかなブラウス、細身ジャケット、膝丈スカート、社員証風の無地カードを合わせる",
    cosplaySailorMoon: "成人女性によるセーラームーン風コスプレ。白いセーラー襟トップス、青いプリーツスカート、赤い胸元リボン、赤いロングブーツ、金髪のツインテールとお団子。健全なヒロイン衣装として全身を端正に見せる",
    cosplayFrieren: "成人女性による『葬送のフリーレン』のフリーレン風コスプレ。白銀の長いツインテール、長い尖り耳、白と金のローブ、黒いタイツ、赤いイヤリング、木製の魔法杖。露出を抑えた旅装にする",
    cosplayMitsuri: "成人女性による『鬼滅の刃』の甘露寺蜜璃風コスプレ。桜色から黄緑へ変わる長い三つ編み、白い羽織、隊服風の上着、プリーツスカート、縞柄ソックス。胸元を閉じて健全に再構成する",
    cosplayShinobu: "成人女性による『鬼滅の刃』の胡蝶しのぶ風コスプレ。紫がかったまとめ髪と蝶の髪飾り、濃色の隊服風衣装、蝶の羽模様を思わせる白い羽織。刀は小道具として安全に扱う",
    cosplayKiki: "成人女性による『魔女の宅急便』のキキ風コスプレ。大きな赤いリボン、紺色の半袖ワンピース、赤いフラットシューズ、革の肩掛けバッグ、素朴なほうき。日常的で健康的な雰囲気にする",
    cosplayFujiko: "成人女性による『ルパン三世』の峰不二子風コスプレ。艶のある長いダークヘア、赤または黒の上品なタートルネック、細身パンツまたは膝丈スカート、ロングブーツ。成熟した洗練を出し、過度な露出を避ける",
    cosplayChisato: "成人女性による『リコリス・リコイル』の錦木千束風コスプレ。明るい金髪のボブ、赤いリボン、赤系の制服風ワンピース、濃紺のハイソックス、茶色のローファー。武器は持たず明るく活動的に見せる",
    cosplayTakina: "成人女性による『リコリス・リコイル』の井ノ上たきな風コスプレ。長い黒髪、青いリボン、青系の制服風ワンピース、濃紺のハイソックス、茶色のローファー。武器は持たず端正で落ち着いた雰囲気にする",
    cosplayKana: "成人女性による『【推しの子】』の有馬かな風コスプレ。赤いボブヘア、上品なベレー帽、アイドルステージ風の赤を基調にした衣装、小さな星モチーフ。未成年に見せず健全なステージ衣装にする",
    cosplayRuby: "成人女性による『【推しの子】』の星野ルビー風コスプレ。金髪のロングヘア、星型の髪飾り、白とピンクを基調にした明るいアイドルステージ衣装。未成年に見せず健全で華やかにする",
  });
  Object.assign(labels.hair, {
    seeThroughBangBob: "シースルーバングの艶感ボブ", sidePonyRibbon: "小さなリボンを添えたサイドポニー", highPonyLoose: "後れ毛を少し残した高めポニー", lowTwinAdult: "幼く見えない低めツインテール", halfTwinRibbon: "細いリボンを添えた大人ハーフツイン", princessHalfUp: "上品な編み込み入りハーフアップ", oneSideBraid: "片側へ流すゆるい三つ編み", fluffyBob: "空気感のあるふんわりボブ", wetLookLong: "清潔感のあるウェット質感のロング", straightBangLong: "薄め前髪の艶ストレートロング", curtainBangWave: "カーテンバングの柔らかなウェーブ", lowBunLoose: "顔まわりに後れ毛を残した低めシニヨン", braidPony: "編み込みを混ぜたローポニー", ribbonLowPony: "ベルベットリボンの低めポニー", earTuckBob: "片耳かけの端正なボブ", softWolf: "毛先を軽く動かしたソフトウルフ", headbandWave: "細いカチューシャと艶ウェーブ", sidePartCurl: "深めサイドパートの大きなカール", tuckedLong: "両耳を軽く出した清楚なロング", messyPony: "計算された後れ毛のラフポニー", hanLinxinLongBraid: "艶のある黒髪を頭頂から一本にきっちり編み、腰より下まで届く非常に長い三つ編み。前髪と顔まわりは端正にまとめ、編み目を太く均一に保つ",
    cuteTwinBunsLoose: "成人女性らしい低い位置の小さなツインお団子。顔まわりへ細い後れ毛を残し、左右を完全対称に固めず柔らかな空気感を出す",
    cuteRibbonBraids: "細い淡色リボンを自然に編み込んだ低めのツイン三つ編み。幼く見せず、リボン、髪、耳の境界を明瞭にする",
    cuteBubblePony: "高すぎないポニーテールを細いゴムで数か所まとめた軽やかなバブルポニー。小さなリボンを一つだけ添え、毛束の数を自然に保つ",
    cuteMiniBraids: "ゆるく巻いたダウンヘアの顔まわりへ左右一本ずつ細いミニ三つ編みを加える。編み目を繊細にし、顔を隠さない",
    cuteSideBun: "片耳の後ろへ寄せた小さなふんわりサイドお団子。反対側へ柔らかな後れ毛を残し、首元をすっきり見せる",
    cuteLayeredBob: "あご下から肩上の丸みあるレイヤーボブ。薄め前髪と内外へ自然に動く毛先で、作り込みすぎない可愛さを出す",
    cuteHeartHalfUp: "左右の細い毛束を後頭部でねじって小さなハート形に見せる上品なハーフアップ。飾りを増やさず髪だけで形を作る",
    cuteScarfPony: "低めのポニーテールへ細い淡色スカーフを一度だけ結ぶ。スカーフの端を短めにして髪と布が融合しないようにする",
    cuteBraidedCrown: "頭頂を一周させず、前髪の後ろへ細い編み込みをカチューシャ状に添える。残りの髪は柔らかく下ろし、上品で軽い印象にする",
    cuteFlippedLob: "肩に触れる長さのロブを毛先だけ軽く外ハネにし、薄い前髪と艶を保つ。左右の毛先へ自然なばらつきを出す",
    longRibbonHalfUp: "胸下までの長い髪をゆるく巻き、上半分を細いリボンで結ぶ。リボンは小さく、毛先の長さをそろえる",
    longSwanWave: "胸下まで続く艶のあるロングヘアに、頬より下から大きなS字ウェーブをつける。カールの向きを自然にそろえる",
    longSideTwist: "長いストレートヘアの片側だけを耳の後ろで細くねじって留める。反対側は肩へ自然に流す",
    longAiryBang: "薄い前髪と顔まわりの軽いレイヤーを入れた胸下ロング。毛先には柔らかな空気感を残す",
    longPearlBraid: "胸下のロングヘアの片側へ細い編み込みを一本入れ、小粒のパールピンを一つだけ添える",
    longSoftHime: "顔まわりを頬下で自然に切りそろえたソフト姫カット。長い後ろ髪と段差をなじませ、幼く見せない",
    longLowTwin: "胸下までの長い髪を低い位置で二つに結び、毛先だけゆるく巻く。左右の束を自然にそろえ、大人っぽく仕上げる",
    longScarfHalfUp: "長い髪の上半分へ細い編み込みを加え、淡色スカーフを短く結んだハーフアップ。布と髪の境界を明瞭にする",
    longFeatherEnds: "肩から胸下までのストレートロングで、毛先だけ外へ軽く流す。羽根のような動きと艶を出す",
    longSideSweep: "胸下の艶ストレートを片肩へ自然に流し、顔の輪郭と両目を隠さない。髪の長さを全画像で維持する",
    twinLongVelvet: "胸下の長い髪を低い位置で左右二つに結び、細い黒ベルベットリボンを一つずつ添える。成人らしい落ち着いた印象で左右の長さをそろえる",
    twinLongWave: "長い髪を耳より少し下で左右二つに結び、結び目より下だけ大きくゆる巻きにする。前髪と毛束の数を自然に保つ",
    twinLongBraid: "長い髪を耳下から左右一本ずつ細めに三つ編みし、胸下まで長さを残す。編み目を均等にし、大人っぽい服と合わせる",
    twinLongHalf: "長い髪の顔まわりだけを左右の小さなハーフツインにまとめ、残りの髪を背中へ下ろす。小さな結び目と艶を保つ",
    twinLongBubble: "長いツインテールの左右それぞれに細いゴムを二か所だけ加え、控えめなバブル状の毛束を作る。飾りを増やしすぎない",
    twinLongSide: "低い位置の長いツインテールを片側だけ肩の前へ、反対側を背中へ流す。左右の結び位置は同じにし、髪の動きだけを非対称にする",
  });
  Object.assign(labels.pose, {
    fingerHeartNearFace: "成人女性が顔の横で片手の親指と人差し指を使って小さな指ハートを作り、自然に微笑む。指は5本で関節と重なりを写実的にする",
    ribbonAdjust: "成人女性が衣装のリボンまたは襟元を片手でさりげなく整え、ふとカメラと目を合わせる。襟を開いたり衣装をずらしたりしない",
    jacketOnShoulder: "成人女性が着用中の上着を肩へ軽くかけ直し、肩越しに自然に振り向く。腕と袖の位置、上着の重力を正しく描く",
    chairSideTurn: "成人女性が安定した椅子に横向きで座り、背筋を軽く伸ばして上半身だけ自然に振り返る。椅子と身体の接地を正確にする",
    bouquetHug: "成人女性が小さな花束を両手で胸元の少し下へ抱え、顔が隠れない位置で微笑む。花びら、茎、指の境界を自然にする",
    curtainPeek: "成人女性がスタジオの薄いカーテンの端へ片手を添え、顔を少しのぞかせて微笑む。布が顔や指へ融合しないようにする",
    mirrorHalfTurn: "成人女性が鏡の前で半身に立ち、肩越しに振り返って微笑む。鏡像の顔、髪、衣装、手足の向きを一致させる",
    stepTowardCamera: "成人女性がカメラへ自然に一歩近づき、目を合わせて微笑む。踏み出す足と残す足の重心、髪と服の揺れを自然にする",
    handsBackLean: "成人女性が両手を背中の後ろで軽く組み、背筋を保ったまま上体を少し前へ傾けて微笑む。胸元を覗かせない正面寄りの視点にする",
    seatedSideLegs: "成人女性が椅子か床に座り、両脚を横へ自然にそろえてカメラを見る。膝、足首、椅子や床との接地を無理なく描く",
    nightCornerGaze: "成人女性が夜の安全な街角で歩みを止め、身体は帰る方向へ向けたまま上半身だけを少し振り返り、カメラを見上げる。名残惜しい帰り際の距離感を作り、道路へ出ない",
    oneStepCloser: "成人女性が夜の別れ際にカメラの相手へ半歩だけ近づき、両手は身体の前で自然にそろえ、あごを少し引いて見つめる。近すぎる誇張や胸元の強調を避け、返事を待つ親密な距離感にする",
    bagStrapShy: "成人女性が小さなバッグの持ち手またはストラップを両手で身体の前へ軽く持ち、肩を少しすぼめてはにかみながら見上げる。手指、バッグ、ストラップの接続を自然に描く",
    wallSoftLean: "成人女性が明るく安全な夜の建物壁面へ片方の肩だけを軽く預け、帰り道を振り返るようにカメラを見る。壁への接地と姿勢を自然にし、追い詰められた印象にしない",
    watchLastTrain: "成人女性が終電前の安全な駅ホームで時計表示へ一度視線を向けたあと、身体を相手側へ少し戻してカメラを見上げる。線路際から十分離れ、時計、顔、手足を自然に描く",
    shareUmbrellaLean: "成人女性が大きめの傘を相手と共有し、濡れないよう肩を少しだけ相手側へ寄せて照れ笑いする。相手は腕か肩だけを画面端に入れ、傘の柄と手指を自然にする",
    gentleSleeveHold: "成人女性が信頼する相手のコートの袖口を片手の指先でそっとつまみ、寒そうに肩を少しすぼめて見上げる。強く引っ張らず、相手は腕だけを自然に画面端へ入れる",
    gateTurnBack: "成人女性が明るい駅改札前を数歩進んだところで足を止め、肩越しに自然に振り返る。ICカードまたは小さなバッグを片手に持ち、通行を妨げない位置に立つ",
    handAlmostTouch: "成人女性が夜の安全な遊歩道で相手へ片手をそっと近づけ、指先が触れる直前でカメラを見上げる。接触を強制せず、差し出す手を大きく誇張しない",
    leanForward: "成人女性が背筋を自然に保ちながら上体を少し前へ傾け、両手を膝または太ももの上へ軽く添えてカメラを見る。胸元を覗かせず、首・肩・腰の角度を自然にする",
    wideStanceCrouch: "成人女性が足を肩幅より少し広めに置き、つま先と膝を外向きにそろえて低くしゃがむストリートファッション風ポーズ。重心と接地を安定させ、下着や胸元を見せない",
    gettingDressed: "成人女性が自宅の鏡の前で、服をきちんと着た状態からジャケットやカーディガンへ片腕ずつ袖を通している自然なお着換え中の瞬間。脱衣、下着、裸、透け、胸元の露出は描かず、手指と袖の位置を自然にする",
    highKick: "成人女性の全身を収めた、バランスの良いダイナミックなハイキック。軸足と関節を自然にし、スカートの場合はインナーパンツまたはタイツで下着が見えない構成にする",
    spiderHero: "成人女性が片膝を深く曲げ、片手を床へ添え、もう片腕を後方へ伸ばすスパイダーマン風の低いヒーロー着地ポーズ。手足を自然な数と形に保つ",
    supineRelax: "成人女性がベッドやラグの上へ仰向けに寝転がり、髪を自然に広げて穏やかにカメラを見る。脚を閉じ、日常のリラックス場面として真上または斜め上から撮る",
    supineSleeping: "成人女性がベッドやラグの上へ仰向けになり、目を閉じて自然に眠っている。頭を枕へ自然に預け、腕は身体の横またはお腹の上へ力を抜いて置き、寝具への沈み込みと髪の広がりを写実的にする",
    playfulCrawl: "成人女性が服を適切に着たまま、ベッドやラグの上で遊び心のあるハイハイをする。正面または斜め前から撮り、胸元や下着、臀部を強調しない",
    cuddleCushionGaze: "成人女性がクッションを胸元で優しく抱え、肩を少しすぼめながら甘えるようにカメラを見上げる。親しみやすい柔らかな表情にし、腕、指、クッションの重なりを自然にする",
    sleeveCling: "成人女性が信頼する相手の隣へ自然に寄り添い、画面端に少しだけ見える相手の服の袖を片手で軽くつまんで甘えるポーズ。相手の顔や身体を主役にせず、手指を自然な5本に保つ",
    handsTogetherGaze: "成人女性が両手を胸元の少し下で柔らかく合わせ、肩の力を抜き、あごを少し引いて甘えるようにカメラを見上げる。指を絡ませず、左右の手と各5本の指を自然に見せる",
    shoulderLean: "成人女性が信頼する相手の隣へ座り、相手の肩へ頭をそっと預けて安心した表情を見せる。相手は肩と上腕だけを画面端へ自然に入れ、顔や余分な手足を描かない",
    blanketCheek: "成人女性がソファやベッドで柔らかなブランケットの端を両手で軽く抱え、頬をそっと寄せながらカメラを見つめる。布、頬、指が融合しないよう境界と陰影を自然にする",
    reachForHand: "成人女性が少し照れた表情でカメラへ片手を優しく差し出し、手をつなぎたそうに誘う親しみやすいポーズ。手のひらを極端に大きくせず、指を自然な5本に保ち、もう片方の手も自然な位置へ置く",
    heartHands: "胸元の前で両手を使って小さなハートを作り、親しみやすく微笑む",
    cheekHands: "両手を頬へ軽く添え、首を少し傾けた大人可愛いポーズ",
    nyanNyan: "成人女性が両手を頬の横に上げ、指を軽く曲げて猫の前足をまねるニャンニャンポーズ。首を少し傾けて可愛く微笑み、手は左右に1つずつ、指は各5本で自然に描く。猫耳や本物の動物は追加しない",
    wanWan: "成人女性が両手を胸の前に上げ、手首を軽く曲げて犬の前足をまねるワンワンポーズ。明るく無邪気に微笑み、手は左右に1つずつ、指は各5本で自然に描く。本物の動物は追加しない",
    doublePeace: "顔の横で控えめなダブルピースを作り、自然に笑う",
    sleeveCover: "長めの袖口で口元を少しだけ隠し、目元で柔らかく笑う萌え袖ポーズ",
    toeIn: "つま先を少し内向きにそろえ、首を傾けてカメラを見る親しみやすい全身ポーズ",
    hugCushion: "クッションを胸元で自然に抱え、安心した表情で微笑む",
    stairs: "安全な階段を上りながら、片手を手すりに添えて自然に振り返る",
    stairsSitSide: "幅の広い安全な階段に横向きで座り、膝と足元を自然にそろえてカメラを見る",
    stairsPause: "階段の踊り場で立ち止まり、片手を手すりへ軽く添えて余裕のある表情を見せる",
    stairsLookUp: "安全な階段の一段上に立ち、身体をひねりすぎず自然に振り返ってカメラを見る",
    stairsLookBack: "階段をゆっくり下りながら、肩越しに柔らかく振り返る。足元と手すりを安全に保つ",
    stairsShoes: "階段に片足ずつ自然に置き、靴と脚のラインがきれいに見えるファッション誌風ポーズ",
    subwayPoleGlance: "成人女性が地下鉄車内で手すりを軽く持ち、ふとカメラへ視線を向ける。車内マナーを守り、手指を自然にする",
    hairTieMoment: "成人女性が両手で髪をまとめる途中にカメラと目が合う自然な瞬間。脇や胸元を強調しない",
    coatPocketLean: "成人女性がコートのポケットへ片手を入れ、壁へ軽く寄りながら柔らかく見上げる",
    scarfAdjustGaze: "成人女性がマフラーを両手で整えながら、少し照れた目線をカメラへ向ける",
    bagBehindBack: "成人女性が小さなバッグを背中側で両手に持ち、上体を少しだけ傾けて微笑む",
    seatNextTap: "成人女性が隣の空席を手のひらで軽く示し、座ってほしそうに微笑む。公共空間を占有しない",
    shareEarphone: "成人女性が片方のイヤホンをカメラ側へ差し出し、一緒に聴こうと誘う。コードと指を自然に描く",
    drinkOffer: "成人女性が未開封または蓋付きの飲み物をカメラ側へそっと差し出し、気遣うように微笑む",
    doorHoldLookback: "成人女性がドアを安全に押さえ、先にどうぞと肩越しに振り返る。扉と腕の接触を正確にする",
    tiptoeWhisper: "成人女性が背伸びをして内緒話をする直前の距離まで近づく。接触せず、胸元を強調しない上品な構図にする",
  });
  Object.assign(labels.outfit, ...hanakoExtraOutfits.map((group) => Object.fromEntries(group.items.map((item) => [item.id, item.prompt]))));
  Object.assign(labels.pose, ...hanakoExtraPoses.map((group) => Object.fromEntries(group.items.map((item) => [item.id, item.prompt]))));
  Object.assign(labels.location, ...hanakoExtraLocations.map((group) => Object.fromEntries(group.items.map((item) => [item.id, item.prompt]))));
  Object.assign(labels.composition, {
    extremeLow: "地面近くから見上げる強いローアングル。脚を不自然に誇張せず、スカートやワンピースでは下着が見えない正面寄りの安全な角度にする",
    platformStory: "3枚構成。1枚目は駅の時計と横顔、2枚目はホームで迷う全身、3枚目はカメラを見上げる近い表情。終電前の時間の進行を見せる",
    umbrellaClose: "傘の縁と雨粒を入れた二人称視点。1枚目は傘を含む膝上、2枚目は肩が近づく上半身、3枚目は照れた表情。相手は画面端だけにする",
    sleeveDetail: "1枚目は袖口をつまむ手元、2枚目は二人の距離が分かる膝上、3枚目は見上げる表情。手指と袖の接触を正確にする",
    gateLookback: "改札を背景に奥行きを作り、進行方向と振り返る視線を対比する。全身、肩越し、表情アップの順で別れ際の感情を進める",
    handReach: "差し出しかけた手を画面下の手前へ控えめに置き、人物の目線まで自然に導く。手元、二人称距離、表情の3枚で直前の緊張を見せる",
    influencerThreeQuarter: "カメラを人物の正面から約45度ずらした3/4視点。顔の両目を自然に見せながら肩と服の立体感を出し、35〜50mm相当で歪みを抑える",
    influencerHighDiagonal: "人物の目線より少し高い斜め前から撮る。頭頂を見下ろしすぎず、瞳と頬が柔らかく見える角度で上半身または膝上まで収める",
    influencerLowDiagonal: "腰より下へカメラを置かない控えめな斜めローアングル。脚を過度に長くせず、顔、胴体、足の比率を自然に保って堂々と見せる",
    influencerShoulderBack: "人物の斜め後方から肩越しに振り返る瞬間を撮る。顔を隠さず、首をひねりすぎず、背中と背景の奥行きを上品に見せる",
    influencerForegroundBlur: "花、カップ、柱など安全な前景を画面端へ薄くぼかし、その奥の人物の瞳へ正確にピントを合わせる。前景で顔や手を隠さない",
    influencerDoorFrame: "ドア枠やアーチを画面周囲の自然な額縁として使い、人物を少し中央からずらす。枠が身体を切らず、垂直線を歪ませない",
    influencerMirrorSide: "本人を斜め横から、鏡像を画面奥へ入れる。実像と鏡像の顔、髪、衣装、手足を一致させ、スマートフォンで顔を隠さない",
    influencerWindowReflection: "窓辺の横顔へ街や空の反射を薄く重ねる。反射を二重の顔にせず、目と輪郭を明瞭に残した映画的な構図",
    influencerWalkTracking: "歩く人物の斜め前を同じ速度で追う自然なスナップ。前足と後ろ足の重心、服と髪の揺れを自然にし、背景だけへ軽い動きを出す",
    influencerCafeTable: "テーブル越しの会話距離から、カップや手元を画面下へ少し入れて顔へ視線を導く。テーブルで胴体を不自然に切らず、50mm相当の自然な遠近感にする",
    influencerSeatedAisle: "列車やカフェの通路側から、座る人物を斜め45度で撮る。膝、足首、座面の接地を自然にし、通路や他人の動線を塞がない",
    influencerLeadingLines: "廊下、手すり、街路の線が人物へ収束する位置を選ぶ。人物の頭から線が生えないよう少し位置をずらし、背景の奥行きを強調する",
    influencerNegativeSpace: "人物を画面の左右どちらか約3分の1へ置き、視線の先に広い余白を残す雑誌風全身構図。余白へ文字や不要な小物を生成しない",
    influencerTeleCompression: "85mm相当の望遠で背景を引き寄せ、人物と背景を柔らかく分離する。顔を平板にせず、瞳へピントを合わせて玉ぼけを控えめにする",
    influencerFloorHigh: "床や低いベンチへ安全に座る人物を、斜め上から膝上または全身で収める。頭を大きく脚を小さくしすぎず、胸元を覗き込まない",
    influencerProfileRim: "人物の真横から横顔を撮り、逆光で髪と肩へ細い縁取りを作る。鼻やあごの輪郭を自然に保ち、背景へ十分な明暗差を置く",
    influencerCenteredSymmetry: "アーチ、窓、廊下などの建築中心線へ人物を置く左右対称構図。水平と垂直を正し、静かな存在感を出す",
    influencerHandDetailLead: "バッグ、カップ、襟元などの手元を手前へ置き、斜め奥の顔まで視線が流れる構図。手を大きく誇張せず、指を自然な5本にする",
    influencerEnvironmentalWide: "人物を画面の3分の1程度に収め、場所の光、奥行き、空気感を広く見せる斜め引き構図。人物の顔は判別できる大きさを保つ",
    influencerCandidTilt: "カメラの水平を1〜3度だけ外した手持ちスナップ風。建物が倒れて見えるほど傾けず、人物の自然な笑顔や動作の一瞬を捉える",
    creativeThroughShelf: "棚や仕切りの安全なすき間を前景に使い、その奥の人物の瞳へピントを合わせる。棚板で顔を分断せず、前景・人物・背景の奥行きを作る",
    creativeReflectionPuddle: "浅い水たまりの反射を画面下半分へ入れ、上半分には安全な歩道上の本人を配置する。上下を完全対称にせず、顔は本人側で明瞭に見せる",
    creativeCeilingCorner: "壁と天井が交わる斜線を対角線として使い、人物を画面下側の三分割点へ置く。広角歪みを抑え、建築線と姿勢をまっすぐ保つ",
    creativeHalfHiddenDoor: "開いたドアや壁の端を前景にし、人物が上半身を半分だけ覗かせる瞬間を撮る。片目や顔全体を隠さず、手と扉の接触を自然にする",
    creativeShadowDouble: "夕方または人工照明で生まれる本人の長い影を画面の反対側へ伸ばし、本人と影を二つの主役として配置する。影に余分な手足を作らない",
    creativeEscalatorLayers: "停止中または安全に利用中のエスカレーターの平行線を背景に使い、人物を中央から少しずらす。段差と足の接地を正しくし、他の利用者を写さない",
    creativeForegroundHands: "バッグ、カップ、服の袖へ触れる本人の手元を画面手前へ控えめに置き、奥の表情へ視線を導く。手を巨大化せず、各手の指を自然な5本にする",
    creativeGlassRefraction: "透明なガラスの端やプリズム越しに色の屈折を画面端だけへ重ねる。顔を二重化せず、両目と輪郭を明瞭に残す",
    creativeTopDownSpiral: "安全な床や広いベンチに座る人物を真上寄りから撮り、スカート裾、バッグ、床模様で緩い渦状の流れを作る。胸元を覗き込まず身体比率を自然にする",
    creativeSplitDepth: "ぼけた小物の前景、鮮明な人物の中景、生活感のある背景を三層に分ける。各層を重ねすぎず、顔と服の主要部分を隠さない",
    silhouetteThreeQuarter: "斜め前約35度から全身を撮り、顔・肩・腰・靴の位置関係を自然に見せる。服の縦の線を主役にする",
    silhouetteSideLight: "人物の真横寄りから柔らかなサイド光で全身を撮る。顔と服の輪郭を残し、暗い影で体形を不自然に削らない",
    silhouetteLowDiagonal: "膝より少し上の高さから斜めに全身を撮る。自然なローアングルで脚と服のラインを見せ、下着が見える角度にはしない",
    silhouetteOverShoulder: "斜め後方から肩越しに振り返る全身を撮る。顔を見せ、背中から足元までの服の形を自然に収める",
    silhouetteLongLens: "中望遠相当で人物の正面寄りの全身を撮り、背景を柔らかく整理する。圧縮しすぎず身体比率を保つ",
    silhouetteWalkingSpace: "歩く人物を横から少し前方に置き、進む方向へ余白を残す。服と脚の動きが一目で分かる全身構図",
    silhouetteMirrorWide: "鏡の実像と反射像を広めに収め、衣装の前後の形を見せる。顔、手足、裾の位置は鏡像と一致させる",
    silhouetteStairLanding: "広い階段の踊り場で斜めの手すりを背景線にし、安全に立つ人物を全身で撮る。段差で脚を不自然に長くしない",
    silhouetteWindowFrame: "縦長の窓枠の内側へ人物の全身を置き、窓の線と服の縦のシルエットを重ねる。逆光で顔をつぶさない",
    silhouetteSeatedProfile: "安定した椅子に横向きで座る人物を少し離れた位置から全身で撮る。上半身と脚の比率、椅子との接地を自然にする",
    videoOpenTurn: "縦9:16の動画冒頭。背中を見せた膝上の人物が最初の一拍で肩越しに振り向き、視線が合う。顔を見せる余白を残し、次の動きへつなぐ",
    videoOpenStep: "縦9:16の動画冒頭。人物を画面奥の三分割点へ置き、自然な一歩で中景へ近づく。進行方向の空間を確保し、手足を切らない",
    videoOpenForeground: "縦9:16の動画冒頭。画面端のぼけた葉や柱が一拍で抜け、奥の人物の瞳へ視線が移る。顔を隠したままにせず、盗撮風にしない",
    videoOpenDetail: "縦9:16の動画冒頭。バッグの持ち手や襟の小さなディテールを画面下に置き、斜め奥の表情へ目が流れる。一枚目から商品や人物が判別できる",
    videoOpenReflection: "縦9:16の動画冒頭。窓の淡い反射を手前に置き、反射の奥の本人へピントが移る想定。顔を二重にせず、服と表情を明瞭にする",
    videoOpenDoor: "縦9:16の動画冒頭。開いたドア枠の向こうから人物が一歩現れる。頭上と進行方向へ余白を残し、扉と手の接触を自然にする",
  });
  Object.assign(labels.location, {
    stationPlatformNight: "終電前でも照明が明るく人目のある安全な駅ホーム。架空の駅で、実在駅名や路線ロゴを出さず、黄色い線から十分離れる",
    stationCanopyRain: "駅前の屋根がある明るい歩道。細かな雨粒と濡れた路面の反射を入れ、車道や危険な水たまりを避ける",
    winterStreetLights: "暖色の街灯と店舗の明かりがある冬の歩道。人通りは控えめに残し、場所を特定できる看板や住所を出さない",
    ticketGateNight: "人通りと照明がある架空の駅改札前。実在する鉄道会社名、駅名、広告を描かず、通行スペースを確保する",
    riversideNightWalk: "足元照明と手すりがある安全な夜の川沿い遊歩道。人物は水際から離れ、遠景の街明かりを柔らかくぼかす",
    subwayPlatform: "照明が明るい架空の地下鉄ホーム。実在駅名や路線ロゴを出さず、黄色い線から十分離れる",
    stationStairs: "人通りを妨げない駅構内の広い階段と踊り場。架空の案内表示にする",
    convenienceNight: "夜のコンビニ前の明るい歩道。実在チェーンの看板やロゴを描かない",
    vendingCorner: "住宅街の明るい自動販売機コーナー。架空の商品表示と柔らかな光にする",
    busStopEvening: "夕方の屋根付きバス停。実在路線名を出さず、車道から安全な距離を取る",
    pedestrianBridge: "街明かりを見渡せる安全な歩道橋。手すりの内側で自然な日常スナップにする",
    shoppingArcade: "生活感のある屋根付き商店街。店名と人物の顔を特定できない背景にする",
    laundromat: "清潔で明るいコインランドリー。架空店舗で、洗濯機の丸窓と柔らかな光を生かす",
    bookstoreAisle: "静かな書店の広い通路。実在書名や表紙を判読できないようにする",
    supermarketAisle: "明るいスーパーマーケットの通路。実在ブランドや値札を判読できないようにする",
  });
  Object.assign(labels.lighting, {
    subwayFluorescent: "地下鉄の白い照明を肌が青白くならないよう柔らかく整える", rainReflection: "雨上がりの路面反射と店明かりを使った艶のある夜光", vendingGlow: "自動販売機の白い光と街灯を混ぜた自然な夜の光", lastTrainAmber: "終電前の暖かな駅照明と遠景の青い夜", convenienceSoft: "コンビニの明るさを拡散した清潔な夜光", sunsetBacklight: "夕焼けの縁取りが髪へ入る柔らかな逆光", streetLampWarm: "暖色の街灯が頬へ薄く当たる落ち着いた夜光", trainWindowBlue: "電車窓の青い反射と車内の暖色を混ぜた光", morningPlatform: "朝のホームへ斜めに差す透明感のある自然光", cityBokeh: "遠景の街明かりを細かな玉ぼけにした上品な夜光",
  });
  for (const [kind, entries] of Object.entries(museReelSnsPresets)) Object.assign(labels[kind], Object.fromEntries(entries.map(([id, , prompt]) => [id, prompt])));
  for (const kind of ["hair", "composition"]) Object.assign(labels[kind], Object.fromEntries(hanakoInfluencerDailyCatalog[kind].map((item) => [item.id, item.prompt])));
  const presetSelectIds = { scene: "snsScenePreset", outfit: "snsOutfitPreset", hair: "snsHairPreset", pose: "snsPosePreset", composition: "snsCompositionPreset", lighting: "snsLightingPreset", location: "snsLocationPreset", carousel: "snsCarouselPreset" };
  const preset = (group, key, fallback) => {
    if (labels[group]?.[key]) return labels[group][key];
    const select = document.querySelector(`#${presetSelectIds[group] || ""}`);
    return [...(select?.options || [])].find((option) => option.value === key)?.textContent?.trim() || fallback;
  };
  const extraLocation = extractSocialExtraLocation(profile.extra);
  const location = profile.location || extraLocation || (profile.locationPreset === "world" ? `${context.socialCity}・${context.socialLandmark}` : preset("location", profile.locationPreset, `${context.socialCity}・${context.socialLandmark}`));
  const extraPriority = profile.extra ? `【最優先・追加の自由指定】
・次の指定は、投稿案、各プリセット、おまかせ設定、都市くじより優先する: ${profile.extra}
・追加指定とほかの設定が矛盾する場合は、追加指定を採用し、矛盾するプリセットを画像へ混ぜない
・追加指定に場所・背景・撮影地があれば、その場所だけを全画像で使用し、選択済みの場所や世界都市へ戻さない
${extraLocation ? `・追加指定から読み取った撮影場所は「${extraLocation}」。別の場所へ置換・補完しない` : "・場所の指定がない部分だけ、選択済み設定で補う"}` : "";
  const concept = socialConceptCatalog.find((item) => item.id === profile.selectedConcept);
  const hanakoExpression = hanakoExpressionOptions[profile.hanakoExpression] || hanakoExpressionOptions.bashful;
  const hanakoIdea = hanakoIdeaCatalog.find((item) => item.id === profile.hanakoIdea) || hanakoIdeaCatalog[0];
  const abLookPair = profile.hanakoThreadsAbMode && profile.hanakoThreadsAbAxis === "outfit"
    ? hanakoThreadsAbLooks.find((look) => look.a === profile.outfitPreset && look.b === profile.hanakoThreadsAbB && look.aHair === profile.hairPreset)
    : null;
  const hanakoDirective = profile.hanakoMode ? `
【ハナ投稿モード｜${hanakoThreadsProfile.handle}】
・アカウントの核: 日常の小さな発見と好きなもの。${hanakoThreadsProfile.themes}
・届けたい相手: ${hanakoThreadsProfile.audience}
・選択した投稿案: ${hanakoIdea.title}。${hanakoIdea.brief}
・${profile.hanakoInstagramMode ? `Instagramでは${profile.hanakoInstagramBuzzKawaiiMode || profile.hanakoInstagramOutingBuzzMode ? 4 : 3}枚共通のキャプション1つを作る` : profile.hanakoThreadsAbMode ? "Threads A/B比較ではA・Bの2枚に共通する短いキャプション1つを作る" : profile.hanakoThreadsMode ? `Threadsでは${getHanakoDedicatedShotCount(profile)}枚共通の短いキャプション1つを作る` : `本文は${hanakoThreadsProfile.targetLength}を目安に1〜3行`}。${hanakoThreadsProfile.voice}
・最初の1行に、その瞬間の気分・音・季節・小さな出来事のどれかを置く
・絵文字は平均1個を目安に0〜2個。ハッシュタグ、長い前置き、説明過多、広告調のCTAは避ける
・返信を増やす時は「今日は何して過ごす？」「どっちが好き？」のように、1秒で答えられる質問を最後に一つだけ置く。毎投稿を二択にはしない
・${profile.hanakoInstagramMode || profile.hanakoThreadsMode ? "この専用モードでは商品名、ROOM誘導、購入案内を入れない" : "商品名やROOM誘導は本文の主役にせず、必要な時だけ最後に「愛用品はROOMにそっと」の距離感で添える"}
・${profile.hanakoThreadsAbMode ? "A/B比較では同じ構図で2枚。比較項目だけ変え、ほかの条件を揃える" : profile.hanakoGrocerStoryMode ? "八百屋8枚ストーリーでは、導入→発見→迷い→問いかけ→決定→作業→交流→余韻へ進め、野菜・人物・手元・場所の見せ方を変える" : profile.hanakoBuzzKawaiiMode ? (getHanakoFourShotDirection(profile) || "バズかわ4枚では、表情アップ→全身→親密な仕草→余韻の順で、同じ人物・服・場所を保ちながら構図と感情を進める") : profile.hanakoThreadsMode ? `画像は自然なスナップ写真の空気。${getHanakoDedicatedShotCount(profile)}枚は同じ構図を保ち、表情と小さな仕草だけ変える` : "画像は自然なスナップ写真の空気。本人・コーデ・手元・風景の順で変化をつけ、同じ構図を複製しない"}
・ビジュアル方針: ${hanakoThreadsProfile.visualStyle}
・選択した表情: ${hanakoExpression.label}。${hanakoExpression.prompt}
・${profile.hanakoThreadsAbMode ? (profile.hanakoThreadsAbAxis === "expression" ? "A/Bで指定した表情だけを変え、顔立ち・構図・光を揃える" : "A/Bでは表情と視線を揃え、比較項目以外に差を作らない") : "選択した表情は人物が主役のカットで最も明確に見せる。全画像を同じ顔に固定せず、ほかのカットはその感情につながる自然な表情変化にする"}
・甘めきれいめ、柔らかい自然光、生活の途中を切り取った表情。過度な広告バナー、情報カード、派手な比較レイアウトは使わない
・${profile.hanakoInstagramMode ? profile.hanakoInstagramOutingBuzzMode ? "Instagramお出かけバズかわでは独立した写真4枚だけ。同じ場所・ミニ丈コーデ・髪型・光を固定し、待ち合わせから余韻まで彼女感のある物語を進める" : profile.hanakoInstagramBuzzKawaiiMode ? "Instagram室内バズかわでは独立した写真4枚だけ。同じ室内・衣装・髪型・光を固定し、毎回選ばれる彼女感ストーリーに沿って感情を進める" : "Instagramでは独立した写真を3枚だけ。同じ場所・衣装・髪型で、ポーズ・表情・構図を変える" : profile.hanakoThreadsAbMode ? "Threads A/B比較では写真2枚だけ。1枚目A、2枚目B。比較項目以外を固定する" : profile.hanakoGrocerStoryMode ? "八百屋ストーリーでは独立した写真8枚だけ。同じ八百屋・衣装・髪型・光を保ち、小さな出来事と感情を連続させる" : profile.hanakoBuzzKawaiiMode ? (getHanakoFourShotDirection(profile) || "バズかわでは独立した写真4枚だけ。同じ場所・衣装・髪型・光を固定し、アップ、全身、中距離、余韻の4構図を使い分ける") : profile.hanakoThreadsMode ? `Threads専用モードでは独立した写真${getHanakoDedicatedShotCount(profile)}枚だけ。同じ場所・衣装・髪型・構図で、可愛さと返信しやすさを優先する` : "Threadsは4枚を基本に、1枚目は感情が伝わる主役写真、2枚目は全身または場面、3枚目は小物や手元、4枚目は余韻のある風景にする"}
・スプレッドシートの分析${hanakoThreadsProfile.sheetSampleSize}件と、最新20件CSVを取り込んだ場合はその新しい統計を優先する。既存投稿の文章をコピーせず、世界観と構造だけを再現する` : "";
  return `${extraPriority ? `${extraPriority}\n\n` : ""}【発信キャラクターと制作設計】
・公開上の役割: ${profile.characterRole}
・人柄・話し方: ${profile.characterVoice}
・公開・安全境界: ${profile.safetyBoundary}
・選択した投稿案: ${concept ? `${concept.type}「${concept.title}」` : "自動提案"}
・投稿シーン・テーマ: ${profile.sceneTheme || context.brief || preset("scene", profile.scenePreset, "選択した商品と切り口から自然に設計")}
・服装: ${profile.outfit || preset("outfit", profile.outfitPreset, "主役商品を中心に大人ガーリーで甘めきれいめに整える")}
・髪型: ${String(profile.outfitPreset || "").startsWith("cosQuint") && !profile.outfit ? "選択した五等分の花嫁の衣装に記載されたウィッグと髪飾りを使う。本人の顔立ちを保ち、髪色と長さは衣装用ウィッグの指定を優先する" : abLookPair ? `Aは${preset("hair", abLookPair.aHair, "選択した髪型")}、Bは${preset("hair", abLookPair.bHair, "別の髪型")}` : profile.hairStyle || preset("hair", profile.hairPreset, "PERSON欄の本人らしさを保つ")}
・ポーズ: ${profile.pose || preset("pose", profile.posePreset, "商品と場面が自然に伝わる無理のない動作")}
・構図・視点: ${profile.composition || preset("composition", profile.compositionPreset, "人物と商品が見やすく、背景にも奥行きがある構図")}
・光・時間帯: ${profile.lighting || preset("lighting", profile.lightingPreset, "選択された都市と場面に合う自然な光")}
・場所: ${location}
・複数枚の見せ方: ${preset("carousel", profile.carouselPreset, "場面ストーリー")}
・追加指定（最優先）: ${profile.extra || "なし"}
・未確認の実体験や個人情報は補完せず、創作の情景は投稿文で事実として断定しない${hanakoDirective}`;
}

function buildSocialPerformanceDirective(context) {
  const analysis = context.patternAnalysis || {};
  if (!analysis.sampleSize) return "【過去投稿分析】\n・分析データ未登録。媒体の標準構成と今回の条件を優先する";
  const list = (items) => (items || []).map(([name, count]) => `${name}(${count})`).join("、") || "未分類";
  const topPosts = (analysis.topPosts || []).slice(0, 3).map((post, index) => `${index + 1}. ${post.platform} / ${post.theme} / 反応${post.reactions} / 本文${post.body.length}字`).join("\n");
  return `【過去投稿分析・構造だけを利用】
・分析件数: ${analysis.sampleSize}件
・媒体構成: ${list(analysis.platforms)}
・頻出テーマ: ${list(analysis.themes)}
・メディア構成: ${list(analysis.media)}
・平均本文: ${analysis.averageLength}字 / 平均絵文字: ${analysis.averageEmoji}個 / 平均可視反応: ${analysis.averageReactions}件
・反応上位の構造:
${topPosts || "なし"}
・元投稿の本文、固有フレーズ、人物設定、店名、出来事をコピー・言い換え・補完しない。文量、テーマ、媒体適合、反応シグナルだけを成功仮説として使う
・分析対象にない媒体の実績があるように断定しない`;
}

function resolvePublicTeacherReference(teacher) {
  const fallback = hanakoTeacherGuides[0];
  const selected = teacher?.avatar && !/^(?:data:|blob:)/i.test(teacher.avatar) ? teacher : fallback;
  const publicBase = "https://hdwatana-commits.github.io/hanako-ops/";
  const url = /^https?:\/\//i.test(selected.avatar)
    ? selected.avatar
    : new URL(String(selected.avatar || fallback.avatar).replace(/^\.\//, ""), publicBase).href;
  return { teacher: selected, url };
}

function buildSocialImageHeadline(context, labels) {
  if (context.isTravel) {
    const companion = labels.travelCompanion && !/自動|選択/.test(labels.travelCompanion) ? labels.travelCompanion : "旅の日";
    return trimText(`${companion}に合う宿選び`, 18);
  }
  const category = context.product.category || "アイテム";
  const angleText = `${context.angle || ""} ${labels.viralPattern || ""}`;
  const audienceText = labels.audience || context.audienceLabel || "";
  const angleHeadlineGroups = [
    [/12秒|リール|動画/i, [`3秒で惹かれる${category}`, `動きで見せる${category}`, `一瞬で伝わる可愛さ`]],
    [/本音|レビュー/i, [`${category}の正直メモ`, `可愛いけどここ確認`, `買う前の本音チェック`]],
    [/あるある|小話|朝|支度|失敗談/i, [`朝の服迷子あるある`, `鏡前で止まる朝`, `可愛い日の小さな事件`]],
    [/二択|相談|比較|比べ|VS|2商品/i, [`どっちで可愛く見せる？`, `${category}の迷いどころ`, `予定で印象チェンジ`]],
    [/ランキング|3選|5選|予算別|ベスト/i, [`目的別に見る${category}`, `比べて選ぶ大人可愛い`, `候補を並べて冷静に`]],
    [/セール|SALE|クーポン|OFF|速報|値下げ/i, [`セール前にここ確認`, `安さで焦らない${category}`, `お得でも見る順番`]],
    [/着回し|着まわし|1週間|コーデ/i, [`予定別に着回す${category}`, `同じ服を違って見せる`, `平日も休日も頼れる`]],
    [/骨格|ウェーブ|体型|二の腕|腰|脚|着痩せ/i, [`重心で可愛く整える`, `隠すより整える${category}`, `見え方を味方にする`]],
    [/可愛い発掘|ROOM更新|発掘/i, [`今日の可愛い発掘`, `ふと見つけた可愛い`, `ROOMに残したい候補`]],
  ];
  const audienceHeadlines = [];
  if (/女子大生|大学|通学|授業/.test(audienceText)) audienceHeadlines.push(`通学前に頼れる${category}`, `大学の日のきれいめ`);
  if (/通勤|オフィス|仕事/.test(audienceText)) audienceHeadlines.push(`きちんと可愛い通勤服`, `仕事の日も甘さ少し`);
  if (/推し|イベント|写真/.test(audienceText)) audienceHeadlines.push(`写真に残る日の可愛い`, `イベント前の高見え支度`);
  if (/低身長|高身長|骨格|丈感|バランス/.test(audienceText)) audienceHeadlines.push(`丈感で印象を整える`, `重心で変わる可愛さ`);
  const angleCandidates = angleHeadlineGroups.find(([pattern]) => pattern.test(angleText))?.[1] || [];
  if (angleCandidates.length || audienceHeadlines.length) {
    return trimText(pickFresh([...angleCandidates, ...audienceHeadlines], context.seed + generationVariant), 20);
  }
  const priority = labels.fashionPriority || "";
  const headlineByPriority = [
    [/着回し/, [`着回しやすい${category}の選び方`, `${category}を3倍着回すコツ`, `予定が変わっても頼れる${category}`]],
    [/高見え/, [`高見えする${category}の選び方`, `${category}を上品に見せるコツ`, `大人っぽく整う${category}選び`]],
    [/スタイル|バランス/, [`すっきり見える${category}選び`, `重心が整う${category}の選び方`, `${category}で全身バランスを整える`]],
    [/動きやすさ/, [`一日頼れる${category}の選び方`, `動けて可愛い${category}選び`, `長い一日も頼れる${category}`]],
    [/写真映え/, [`写真に映える${category}の選び方`, `写真で埋もれない${category}選び`, `顔まわりまで整う${category}`]],
  ];
  const candidates = headlineByPriority.find(([pattern]) => pattern.test(priority))?.[1] || [
    `大人かわいい${category}の選び方`,
    `${category}で甘さを上品に整える`,
    `手持ち服になじむ${category}選び`,
  ];
  return trimText(pickFresh(candidates, context.seed + generationVariant), 20);
}

function buildSocialImagePoints(context, labels) {
  if (context.isTravel) return [
    "立地と移動時間を確認",
    "部屋タイプと条件を確認",
    "料金と空室は予約前に確認",
  ];
  const category = context.product.category || "商品";
  const angleText = `${context.angle || ""} ${labels.viralPattern || ""}`;
  const anglePointGroups = [
    [/12秒|リール|動画/i, ["動きで質感を見せる", "寄りで可愛い所を出す", "最後に保存ポイント"]],
    [/本音|レビュー/i, ["惹かれた理由を先に", "正直ここは確認", "向く人を短く整理"]],
    [/あるある|小話|朝|支度|失敗談/i, ["朝の迷いに寄り添う", "盛りすぎず整える", "小物で気分を変える"]],
    [/二択|相談|比較|比べ|VS|2商品/i, ["Aはきれいめ寄り", "Bは抜け感寄り", "予定で選ぶと失敗しにくい"]],
    [/ランキング|3選|5選|予算別|ベスト/i, ["目的ごとに見る", "価格だけで決めない", "使う予定まで想像"]],
    [/セール|SALE|クーポン|OFF|速報|値下げ/i, ["安さだけで焦らない", "色とサイズを先に確認", "在庫は最新ページで確認"]],
    [/着回し|着まわし|1週間|コーデ/i, ["予定を3つ想像", "甘さを一か所に", "小物で印象チェンジ"]],
    [/骨格|ウェーブ|体型|二の腕|腰|脚|着痩せ/i, ["丈で重心を調整", "袖と首もとを見る", "隠すより流れを作る"]],
    [/可愛い発掘|ROOM更新|発掘/i, ["第一印象の可愛さ", "手持ち服とのなじみ", "買う前の確認メモ"]],
  ];
  const anglePoints = anglePointGroups.find(([pattern]) => pattern.test(angleText))?.[1];
  if (anglePoints) return [...anglePoints];
  const categoryPoints = {
    バッグ: ["手持ち服との色相性を確認", "大きさと持ち手を確認", "素材と収納力を確認"],
    トップス: ["顔まわりの色を確認", "袖と首もとの形を確認", "手持ちボトムとの相性を確認"],
    ワンピース: ["丈とウエスト位置を確認", "透け感と裏地を確認", "手持ちの靴との相性を確認"],
    アウター: ["肩幅と着丈を確認", "重ね着できる余裕を確認", "手持ち服との色相性を確認"],
    スカート: ["丈と広がり方を確認", "ウエスト位置を確認", "手持ちトップスとの相性を確認"],
    パンツ: ["股下と腰まわりを確認", "生地の落ち感を確認", "手持ちの靴との相性を確認"],
    シューズ: ["足幅とヒール高を確認", "歩きやすさを確認", "バッグとの色相性を確認"],
    アクセサリー: ["大きさと重さを確認", "金具の色をそろえる", "主役服とのバランスを確認"],
  };
  const basePoints = categoryPoints[category] || ["色と形を確認", "サイズと素材を確認", "手持ち服との相性を確認"];
  const alternatePoints = {
    バッグ: ["服から一色拾って合わせる", "荷物を入れた時の形を見る", "肩掛けした時の長さを見る"],
    トップス: ["首もとの抜けを確かめる", "インとアウトを比べる", "袖のボリュームを一か所に"],
    ワンピース: ["重心が上がる位置を探す", "羽織りを重ねても形を保つ", "靴まで含めて丈を見る"],
    スカート: ["トップスとの面積差を作る", "歩いた時の広がりを見る", "靴と裾の間を重くしない"],
    パンツ: ["腰位置をぼかさない", "裾と靴のつながりを見る", "上半身に小さな抜けを作る"],
    シューズ: ["服の甘さを足もとで整える", "長く歩く日の幅を確認", "ボトムと色をつなげる"],
  };
  const points = (context.seed + generationVariant) % 2 && alternatePoints[category]
    ? [...alternatePoints[category]]
    : [...basePoints];
  if (/写真/.test(labels.fashionPriority || "")) {
    points[2] = category === "アクセサリー" ? "写真で見える位置を確認" : "光の下で色味を確認";
  }
  if (/動き/.test(labels.fashionPriority || "")) {
    points[2] = category === "シューズ"
      ? "一日歩ける履き心地を確認"
      : category === "バッグ"
        ? "一日持てる重さを確認"
        : "動きやすいゆとりを確認";
  }
  return points;
}

function buildSocialViralBlueprint(context, labels) {
  const product = context.product || {};
  const category = product.category || "商品";
  const concern = context.isTravel ? "旅先選び" : labels.fashionConcern;
  const scene = context.isTravel ? labels.travelCompanion : labels.fashionOccasion;
  const priority = context.isTravel ? labels.travelPriority : labels.fashionPriority;
  const blueprints = {
    microstory: {
      title: "小さな実話型",
      copy: `冒頭は、${scene}の前に起きる小さな迷いを1場面で描く。次に「だから${category}を見るならここ」と自然に商品へつなぐ。最後は保存やROOM確認へ静かに誘導する。`,
      image: "写真の中に日常の一瞬を感じる余白を作り、見出しは会話のように短くする。説明は3ポイント以下で、生活感と上品さを両立する。",
      avoid: "作り話の体験談、買った断定、長い日記、オチのない独り言",
    },
    beforeafter: {
      title: "Before→After型",
      copy: `最初に「前は何で困っていたか」を短く置き、次に${category}でどう整うかを具体化する。変化は体型や効果の断定ではなく、色・丈・重心・素材など見た目の整理として書く。`,
      image: "画像内はBefore/Afterを大きな比較表にせず、悩みから解決への矢印や短い手書きメモで上品に見せる。",
      avoid: "痩せる、消えるなどの強すぎる断定。商品と関係ない悩み解決",
    },
    mistake: {
      title: "失敗からの学び型",
      copy: `冒頭で服選びのありがちな失敗を1つだけ出す。すぐに責めず、「ここを見ると失敗しにくい」と${category}の確認点へ落とす。`,
      image: "失敗例を煽らず、NG風の赤バツではなく、上品なチェックメモとして見せる。",
      avoid: "読者を責める言い方、強いダメ出し、商品情報にない失敗談",
    },
    comparison: {
      title: "比較型",
      copy: `比較軸を1つに絞る。例: ${priority}重視なら何を見るか、${concern}ならどこを確認するか。A/Bの違いが読者の判断に使えるように書く。`,
      image: "画像はA/Bや左右比較にしてよいが、比較対象が実際に見えていない場合は「見るポイント」比較にする。",
      avoid: "根拠のない優劣、複数商品がないのにランキング化、比較軸の増やしすぎ",
    },
    ranking: {
      title: "目的別ランキング型",
      copy: "順位を作る場合は、実際に候補数と本文内の項目数を一致させる。候補が少ない場合はランキングではなく「目的別の見る順番」に変える。",
      image: "数字を出す時は実際の項目数と一致させる。候補が1商品ならランキング画像にせず、選び方の順番画像にする。",
      avoid: "根拠のない1位、見えていない商品への順位付け、過剰な数字",
    },
    checklist: {
      title: "保存用チェック型",
      copy: `${category}を見る時の確認点を3つに絞る。各チェックは読者が商品ページで実際に確認できる内容にする。`,
      image: "画像はチェックリスト風にしてよいが、文字を詰めすぎず3項目まで。手書き下線や小さなチェックでかわいく整理する。",
      avoid: "一般論だけのリスト、確認できない効果、項目数の増やしすぎ",
    },
    costperwear: {
      title: "コスパ納得型",
      copy: "価格の安さだけで押さず、出番・着回し・手入れ・合わせやすさのどれで元が取れそうかを書く。未確認の着用回数や実績数字は作らない。",
      image: "「何回着られるか」の数字ではなく、使える場面の小さなタグで納得感を出す。",
      avoid: "勝手な回数計算、最安値断定、値引きの断定",
    },
    unpopular: {
      title: "やさしい逆張り型",
      copy: "冒頭で意外な見方を1つだけ置く。例: 盛るより引く、可愛いより整える、主役を増やさない。すぐ理由を説明し、読者を否定しない。",
      image: "強い煽りではなく、余白と短い見出しで「ちょっと気になる」違和感を作る。",
      avoid: "上から目線、過激な断定、流行や読者を下げる言い方",
    },
    commentreply: {
      title: "コメント回答型",
      copy: "読者から来そうな相談を1つ想定し、丁寧に短く答える。質問、結論、理由、確認点の順にする。",
      image: "吹き出しやQ&A風にしてよいが、読みにくい会話劇にせず、回答は1つの結論へまとめる。",
      avoid: "架空コメントの作り込みすぎ、質問が曖昧、答えが長い",
    },
    observation: {
      title: "観察メモ型",
      copy: `商品ページや写真から確認できる小さな特徴を1つ観察し、「見えた事実 → そこから考えたこと → ${scene}で確認したい点」の順で書く。評価や勝敗にしない。`,
      image: "余白のある観察ノート風。主役1点の寄りと全体を見せ、矢印や短い欄外メモで視線を案内する。左右比較にしない。",
      avoid: "未確認の使用感、他商品との優劣、観察できない効果",
    },
    minilesson: {
      title: "ミニ講座型",
      copy: `${category}を選ぶ時に使える知識を1テーマだけ教える。「結論 → 理由 → この商品で見る箇所 → 自分で確認する方法」の順にする。`,
      image: "図解カード風。主役商品を教材にし、注目箇所を最大3つの番号や矢印で示す。商品一覧や順位表にしない。",
      avoid: "一般論の詰め込み、専門家を装う断定、商品と結び付かない知識",
    },
    scenestory: {
      title: "場面ストーリー型",
      copy: `${scene}の一場面を時間の流れで描き、そこで生まれる迷いと${category}を見る理由をつなぐ。主役商品は1点、出来事は1場面に絞る。`,
      image: "場面写真のような一枚絵。人物の動作、場所、時間帯が伝わる構図にし、文字は短い情景見出しとメモだけにする。",
      avoid: "購入・使用していない体験の捏造、複数場面の詰め込み、ドラマの作りすぎ",
    },
    editorpick: {
      title: "編集部推し型",
      copy: "編集メモのように「今回注目した理由 → 推したい1点 → 向く場面 → 正直な確認点」でまとめる。主役商品への選定理由を具体化する。",
      image: "雑誌のEDITOR'S PICK風。主役1点を大きく置き、選定理由・向く人・確認点を小さなカードで整理する。ランキングにしない。",
      avoid: "根拠のない人気表現、受賞や売上の捏造、何でも推す広告口調",
    },
    mythbuster: {
      title: "思い込み外し型",
      copy: `${category}についてありがちな思い込みを1つだけ取り上げ、「実は一律ではない → 条件で変わる理由 → 今回見る箇所」の順でやさしく解く。`,
      image: "大きな思い込みの一文から、矢印で新しい見方へ導く構成。対決や赤いバツではなく、余白と注釈で知的に見せる。",
      avoid: "読者を否定する言葉、根拠のない逆張り、医療・体型効果の断定",
    },
    trendbrief: {
      title: "トレンド解説型",
      copy: `トレンド名だけで煽らず、「今見かける要素 → 取り入れやすい理由 → ${category}での見方 → 長く使うための確認点」の順に解説する。`,
      image: "小さなトレンドレポート風。主役商品を中心に、色・形・素材など確認できる要素を3つ以内で注釈する。複数商品の流行ランキングにしない。",
      avoid: "最新・大流行の未確認断定、出典のない数字、流行だけを理由にした購入煽り",
    },
  };
  const selected = blueprints[context.viralPattern] || blueprints.checklist;
  return `【投稿型の設計図: ${selected.title}】
・文章構成: ${selected.copy}
・画像連動: ${selected.image}
・バズらせる工夫: 冒頭1行は「読者の悩み」「意外な気づき」「比較したくなる軸」のどれかで止める。本文では保存・返信・クリックの理由を1つに絞り、最後の行で自然に行動へつなげる。
・避けること: ${selected.avoid}`;
}

function buildSocialAngleBlueprint(context, labels) {
  const angleText = String(context.angle || labels.hook || "");
  const category = context.product?.category || "商品";
  const rules = [
    [/比較|比べ|どっち|VS/i, `切り口が比較寄りなので、${category}の良し悪しを断定せず「迷った時に見る順番」を作る。比較軸は1つに絞る。`],
    [/ランキング|順位|ベスト|TOP/i, "切り口がランキング寄りなので、実際の候補数と本文内の項目数を一致させる。根拠のない順位は作らず、足りない場合は「目的別の見る順番」に変換する。"],
    [/セール|SALE|クーポン|OFF|速報|値下げ/i, "切り口がセール寄りなので、お得感は具体的に見せる。ただし未確認の割引率、在庫、期限は作らない。買う前の確認点を必ず添える。"],
    [/着回し|着まわし|使い回し/i, "切り口が着回し寄りなので、場面を2〜3つだけ出し、同じ服をどう見え方を変えるかに集中する。"],
    [/骨格|ウェーブ|ストレート|ナチュラル|体型|二の腕|腰|脚|着痩せ/i, "切り口が悩み解決寄りなので、体型変化の断定を避け、丈・重心・袖・素材・色数で「見え方を整える」説明にする。"],
    [/旅行|海外|ホテル|旅|カフェ|通勤|大学|デート/i, "切り口がシーン寄りなので、使う場面を最初に見せ、移動・写真・座る/歩くなど具体的な行動へ落とす。"],
  ];
  return rules.find(([pattern]) => pattern.test(angleText))?.[1]
    || `切り口は「${angleText || labels.viralPattern}」。${category}の見た目、使う場面、買う前チェックのうち一番強い1点を主役にする。`;
}

function buildSocialPlatformBlueprint(context) {
  const byPlatform = {
    Instagram: "Instagramでは、1枚目で保存理由が伝わることを最優先にする。画像見出しと投稿文冒頭2行を同じ結論でそろえ、本文は「共感 → 解決 → 選び方 → 正直な確認点 → 保存CTA」。1投稿1テーマに絞り、あとで見返す価値を必ず作る。",
    Threads: "Threadsでは、作り込みすぎた広告感を避ける。短い生活の観察から始め、礼儀正しい女子大生の本音と小さな学びで、返信しやすい自然な余白を残す。最後は広すぎる質問ではなく、A/Bや具体的な体験を聞く。",
    X: "Xでは、冒頭1行で結論を出す。比較軸、チェック点、速報性のどれか1つに絞り、改行で読みやすくし、URL前に情報価値を置く。読み終えた瞬間に保存・比較・返信のどれをすればいいか分かる形にする。",
  };
  return byPlatform[context.platform] || byPlatform.Instagram;
}

function buildSocialPromptStrategy(context, labels) {
  const platform = context.platform || "Instagram";
  const angle = context.angle || labels.hook || "商品紹介";
  const pattern = labels.viralPattern || viralPatternLabels[context.viralPattern] || "保存用チェック";
  const goal = labels.goal || "保存・クリック";
  const category = context.product?.category || (context.isTravel ? "ホテル・旅行" : "商品");
  const platformRole = {
    Instagram: "保存される1枚目と、あとで見返したくなる整理力を最優先にする。画像は表紙として強く、文章はカルーセルを読んだ後の納得感を作る。",
    Threads: "広告感より会話感を優先する。画像は生活の一場面、文章は礼儀正しい女子大生の自然な気づきとして、返信しやすい余白を残す。",
    X: "3秒で意味が伝わる情報価値を最優先にする。画像は比較・速報・チェックの整理表、文章は結論先出しで拡散されても単体で意味が通る形にする。",
  }[platform] || "投稿先に合わせ、画像と文章の役割を明確に分ける。";
  const goalRole = /返信|コメント/.test(goal)
    ? "目的は返信。最後は広い質問ではなく、A/Bや具体的な体験を聞いて会話を起こす。"
    : /クリック|ROOM|購入/.test(goal)
      ? "目的はROOM確認。先に選ぶ理由と確認ポイントを渡し、最後に自然にROOMへ送る。"
      : /フォロー|継続/.test(goal)
        ? "目的は継続接触。今回だけで完結させつつ、次も読みたくなるシリーズ感を残す。"
        : "目的は保存。あとで見返す理由を画像と文章の両方に入れる。";
  return `・投稿先の役割: ${platformRole}
・切り口の役割: 「${angle}」を主役にし、${category}の説明を一般論ではなく今回の悩み・場面・判断軸へ寄せる
・投稿型の役割: 「${pattern}」として見える構成にする。画像も文章も同じ型へ合わせ、別の投稿型へ勝手に変えない
・投稿目的: ${goalRole}
・出力差分: Instagramなら保存表紙、Threadsなら共感会話、Xなら情報カードに寄せ、同じ商品でも見出し、文字量、CTA、画像の余白を変える`;
}

function socialAllowsMultipleProducts(context, labels) {
  const text = `${context.angle || ""} ${context.viralPattern || ""} ${labels.viralPattern || ""} ${labels.hook || ""}`;
  if (/比較|比べ|どっち|VS|ランキング|順位|ベスト|TOP|[235]選|予算別|まとめ|複数|1週間|着回し|着まわし|コーデ/i.test(text)) return true;
  if (["comparison", "ranking"].includes(context.viralPattern)) return true;
  return false;
}

function buildSocialProductUseDirective(context, labels) {
  const product = context.product || {};
  const category = product.category || (context.isTravel ? "ホテル・旅行" : "商品");
  const allowMulti = socialAllowsMultipleProducts(context, labels);
  if (!allowMulti) {
    return `・今回の投稿型は主役1点型。完成画像と投稿文では「${product.name || category}」だけを紹介する
・参照ボードに候補商品が複数あっても、比較表、ランキング、複数商品紹介、○選、セット紹介にしない
・背景小物や合わせる服が必要な場合も、商品名や価格を出して紹介するのは主役1点だけにする
・見出しに「3選」「比較」「ランキング」「4パターン」など、複数商品を想像させる言葉を追加しない`;
  }
  return `・今回の投稿型は複数商品を使ってよい。ただし主役は必ず「${product.name || category}」
・使う商品数は投稿型と本文の数字に合わせる。候補が足りない場合は、複数商品紹介ではなく主役1点の投稿へ戻す
・同じカテゴリの商品を並べるのは比較、ランキング、予算別だけ。コーデ型ではトップス同士、バッグ同士などを重ねない
・複数商品を使う時は、それぞれを出す理由を1行で説明し、商品数と画像内の番号を一致させる`;
}

function buildSocialProductCountDirective(context, labels) {
  const available = (context.products || []).filter((item) => item?.id).length;
  const requestedMulti = socialAllowsMultipleProducts(context, labels);
  if (!requestedMulti || available <= 1) {
    return `【商品数別構成: 1商品】
・主役商品の寄り、使用場面、確認ポイントの3層で見せる。画面を左右に割らず、A/B、VS、順位、○選を使わない
・文章は「気づきまたは場面 → 主役の理由 → 正直な確認点 → CTA」。比較相手を想像で補わない
・元の切り口が比較・ランキングでも候補不足なら、単品主役の観察メモ、ミニ講座、場面ストーリー、編集部推し、思い込み外し、トレンド解説へ変換する`;
  }
  if (available === 2) {
    return `【商品数別構成: 2商品】
・比較企画の時だけ左右2分割を使い、共通の比較軸を1〜2個に限定する。それ以外の投稿型では主役を大きく、補助商品を小さく置く
・文章は「選ぶ場面 → A/Bそれぞれが向く条件 → 主役を選ぶ理由 → CTA」。勝敗や総合順位は作らない`;
  }
  return `【商品数別構成: ${Math.min(available, 4)}商品候補】
・ランキング・まとめ・着回しで必要な数だけ使う。商品数と画像の番号、本文の項目数を一致させる
・比較なら同一軸のカード、コーデなら主役＋補完アイテム、講座や観察なら主役1点へ絞る
・文章は商品列挙ではなく、企画の結論 → 各商品の役割 → 主役の理由 → CTAの順にする`;
}

function buildSocialImageLayoutDirective(context, labels) {
  const platform = context.platform || "Instagram";
  const angleText = `${context.angle || ""} ${labels.hook || ""}`;
  const patternText = `${context.viralPattern || ""} ${labels.viralPattern || ""}`;
  const category = context.product?.category || (context.isTravel ? "ホテル・旅行" : "商品");
  const platformLayouts = {
    Instagram: "Instagram画像: 1枚目の保存表紙として作る。上部に短い強見出し、中央に商品、下部に保存したくなる3ポイント。カルーセル化しやすい余白と番号感を少し残す。",
    Threads: "Threads画像: 日常の投稿に添える自然な1枚として作る。大きな宣伝文字を避け、生活感のある写真に短い本音メモと小さな吹き出しを入れる。",
    X: "X画像: タイムラインで一瞬で読める情報カードとして作る。横長前提で、見出し、比較軸、チェック項目を左から右へ流れるように配置する。",
  };
  const angleLayouts = [
    [/本音|レビュー/i, "切り口別画像: EDITOR REVIEW風。主役商品を大きく置き、『惹かれた理由』『正直ここは確認』『向く人』を小さなレビューカードで見せる。"],
    [/12秒|リール|動画/i, "切り口別画像: リールの表紙風。動きのあるポーズ、寄りカット風の小枠、保存したくなる一言で、動画前のワクワクを作る。"],
    [/比較|比べ|どっち|VS/i, "切り口別画像: A/B比較は実際に比較商品がある時だけ。1商品なら『きれいめ寄り』『抜け感寄り』など印象の二択で見せる。"],
    [/ランキング|順位|ベスト|TOP|3選|5選/i, "切り口別画像: 実際に使う商品数だけ番号を付ける。1商品だけなら順位を作らず、目的別のミニガイド風にする。"],
    [/セール|SALE|クーポン|OFF|速報|値下げ/i, "切り口別画像: 速報ラベルは小さく上品に。安さより『焦らず見る順番』と『買う前の確認』を主役にする。"],
    [/着回し|着まわし|使い回し|1週間/i, "切り口別画像: 予定タグを2〜3個並べ、同じ商品が大学、カフェ、通勤など別予定でどう見えるかを整理する。"],
    [/骨格|ウェーブ|ストレート|ナチュラル|体型|二の腕|腰|脚|着痩せ/i, "切り口別画像: シルエット解説風。体型効果を断定せず、丈、袖、重心、色数、素材で『見え方を整える』注釈にする。"],
    [/女子大生|あるある|朝|支度|小話|失敗談/i, "切り口別画像: 日記の1ページ風。朝の鏡前、大学前、カフェ前など生活の一場面を主役にし、会話調のメモを短く入れる。"],
    [/旅行|海外|ホテル|旅|カフェ|通勤|大学|デート/i, "切り口別画像: 場面訴求のライフスタイル写真風。歩く、座る、移動、写真を撮るなど行動に合う注釈にする。"],
  ];
  const patternLayouts = {
    microstory: "投稿型別画像: 物語の始まりが見える余白を作り、手書きメモは1〜2個に絞る。",
    beforeafter: "投稿型別画像: Before→Afterは大きな表ではなく、悩みから解決への細い矢印と短いタグで上品に見せる。",
    mistake: "投稿型別画像: NG演出や赤バツを使わず、『ここだけ見て』のやさしい確認メモにする。",
    comparison: "投稿型別画像: 比較軸を1つに絞り、A/Bまたは左右の違いが直感で分かる構成にする。",
    ranking: "投稿型別画像: 数字を出すなら項目数と一致させ、根拠のない順位ではなく目的別の整理にする。",
    checklist: "投稿型別画像: チェックは最大3個。読者が商品ページで確認できる項目だけにする。",
    costperwear: "投稿型別画像: 安さではなく、出番、手入れ、合わせやすさのタグで納得感を作る。",
    unpopular: "投稿型別画像: 余白を多めにして、少し意外な一言を上品に見せる。",
    commentreply: "投稿型別画像: Q&A風の吹き出しを1つだけ使い、回答は短い結論へまとめる。",
    observation: "投稿型別画像: 主役1点を観察ノート風に見せ、寄り・全体・短い欄外メモで構成する。",
    minilesson: "投稿型別画像: 主役1点を教材にしたミニ図解。番号や矢印は最大3つにする。",
    scenestory: "投稿型別画像: 一つの場所と時間帯が伝わる場面写真風。文字より動作と空気感を主役にする。",
    editorpick: "投稿型別画像: EDITOR'S PICK風に、主役・選定理由・正直な確認点の3ブロックで見せる。",
    mythbuster: "投稿型別画像: 思い込みから新しい見方へ、一本の矢印で導く。対決構図にはしない。",
    trendbrief: "投稿型別画像: トレンドレポート風に、主役商品の確認できる要素を最大3つ注釈する。",
  };
  const angleLayout = angleLayouts.find(([pattern]) => pattern.test(angleText))?.[1]
    || `切り口別画像: 「${context.angle || labels.viralPattern}」が一目で伝わるように、${category}の見どころを1テーマへ絞る。`;
  const patternLayout = patternLayouts[context.viralPattern] || "投稿型別画像: 画像内の情報量を増やしすぎず、投稿型の特徴が分かる見せ方にする。";
  return `${platformLayouts[platform] || platformLayouts.Instagram}
${angleLayout}
${patternLayout}
・画像内テキストは固定見出しと3ポイントを優先する。投稿型に合わない余計な見出し、根拠のない数字、意味不明な造語を追加しない。`;
}

function buildSocialCopyStructureDirective(context, labels) {
  const platform = context.platform || "Instagram";
  const angleText = `${context.angle || ""} ${labels.hook || ""}`;
  const patternText = `${context.viralPattern || ""} ${labels.viralPattern || ""}`;
  const category = context.product?.category || (context.isTravel ? "ホテル・旅行" : "商品");
  const platformCopies = {
    Instagram: "Instagram文章: 冒頭2行で悩みと結論。本文は短い段落で、共感、選び方、正直な確認点、保存理由、ROOM導線の順。ハッシュタグは5〜8個。",
    Threads: "Threads文章: 80〜180文字を目安に、生活の一瞬、本音、気づき、具体的な質問の順。売り込みは最後に小さく置く。ハッシュタグは0〜2個。",
    X: "X文章: 120〜240文字を目安に、1行目で結論。改行で比較軸やチェック点を整理し、最後にROOM確認へつなげる。ハッシュタグは0〜2個。",
  };
  const angleCopies = [
    [/比較|比べ|どっち|VS/i, `切り口別文章: ${category}を比べる軸を1つだけ決め、「迷ったらどこを見るか」を先に言う。`],
    [/ランキング|順位|ベスト|TOP|3選|5選/i, "切り口別文章: 実際に扱う商品数と数字を合わせる。根拠のない順位ではなく、目的別に見る順番として書く。"],
    [/セール|SALE|クーポン|OFF|速報|値下げ/i, "切り口別文章: お得感は最新確認前提で書く。価格、期限、在庫は作らず、商品ページで確認する一文を入れる。"],
    [/着回し|着まわし|使い回し|1週間/i, "切り口別文章: 予定を2〜3個出し、同じ商品がどう使えるかを短く整理する。"],
    [/骨格|ウェーブ|ストレート|ナチュラル|体型|二の腕|腰|脚|着痩せ/i, "切り口別文章: 体型が変わる断定ではなく、袖、丈、重心、色で見え方が整う理由を書く。"],
    [/女子大生|あるある|朝|支度|小話|失敗談/i, "切り口別文章: 礼儀正しい女子大生の自然な観察として書く。大げさな流行語より、毎日の服選びの小さな迷いを使う。"],
    [/旅行|海外|ホテル|旅|カフェ|通勤|大学|デート/i, "切り口別文章: 場面を最初に置き、読者が自分の予定に当てはめられるようにする。"],
  ];
  const patternCopies = {
    microstory: "投稿型別文章: 小さな場面から始め、最後に商品を見る理由へ落とす。",
    beforeafter: "投稿型別文章: Beforeの悩みとAfterの整い方を短く対比する。",
    mistake: "投稿型別文章: ありがちな失敗を責めず、次に見るポイントへ変換する。",
    comparison: "投稿型別文章: A/Bまたは見る順番を明確にして、返信しやすい一問を置く。",
    ranking: "投稿型別文章: 数字と項目数を一致させ、順位の根拠を商品情報の範囲へ限定する。",
    checklist: "投稿型別文章: 保存用の確認点を3つ以内にする。",
    costperwear: "投稿型別文章: 価格だけでなく出番と合わせやすさで納得感を作る。",
    unpopular: "投稿型別文章: やさしい逆張りを一つだけ置き、読者を否定しない。",
    commentreply: "投稿型別文章: 読者の相談に答える形で、質問、結論、理由、確認点の順にする。",
    observation: "投稿型別文章: 見えた事実、気づき、使う場面、確認したい点の順。評価や二択にしない。",
    minilesson: "投稿型別文章: 結論、理由、商品で見る箇所、自分で確認する方法の順に教える。",
    scenestory: "投稿型別文章: 一場面の始まり、迷い、商品を見る理由、余韻の順に描く。",
    editorpick: "投稿型別文章: 注目した理由、推す一点、向く場面、正直な確認点の順にする。",
    mythbuster: "投稿型別文章: 思い込み、条件で変わる理由、新しい見方、確認点の順にする。",
    trendbrief: "投稿型別文章: 見かける要素、背景、取り入れ方、長く使うための確認点の順にする。",
  };
  const angleCopy = angleCopies.find(([pattern]) => pattern.test(angleText))?.[1]
    || `切り口別文章: 「${context.angle || labels.viralPattern}」を本文の骨組みにし、${category}の説明を一般論で終わらせない。`;
  const patternCopy = patternCopies[context.viralPattern] || "投稿型別文章: 選んだ投稿型が読んで分かる構成にする。";
  const goalCopy = /返信|コメント/.test(labels.goal || "")
    ? "CTA: 最後は『どっち派？』『この予定なら何色？』のように答えやすい質問にする。"
    : /クリック|ROOM|購入/.test(`${labels.goal || ""} ${labels.optimization || ""}`)
      ? "CTA: 先に選ぶ理由を伝え、最後に『サイズ・色・在庫はROOMから確認』へ自然につなぐ。"
      : "CTA: あとで見返す理由を作り、保存を自然に促す。";
  return `${platformCopies[platform] || platformCopies.Instagram}
${angleCopy}
${patternCopy}
${goalCopy}
・同じ商品でも、投稿先・切り口・投稿型が変わったら冒頭、文量、CTA、絵文字の数を必ず変える。`;
}

function buildSocialReadabilityEmojiDirective(context, labels) {
  const platform = context.platform || "Instagram";
  const categoryEmoji = socialProductEmoji(context.product);
  const platformRules = {
    Instagram: `・Instagramは、冒頭2行を短く強くする。本文は1段落1〜2文、空行で区切り、スマホで流し読みできる形にする
・絵文字は6〜10個。見出し、チェック、保存CTA、気持ちの切り替えにだけ使う。例: 🌸 ${categoryEmoji} 🪞 🛍️ 📌 ✨
・キャプションは「共感 → 具体的に見る点 → 正直な確認点 → 保存/ROOM導線」の順で、長い説明を1段落に詰めない`,
    Threads: `・Threadsは、友だちに話すような短い文を3〜6行で作る。1行は長くしすぎず、会話の余白を残す
・絵文字は2〜4個。かわいさ、迷い、質問の目印にだけ置く。例: 🌸 ${categoryEmoji} 🪞 💭
・最後は答えやすい一問にする。「同じ人いますか？」だけで終わらず、A/Bや色、予定、確認点を聞く`,
    X: `・Xは、1行目だけで意味が通る結論にする。箇条書きは最大3つ、1行は短く、余白で読ませる
・絵文字は2〜5個。冒頭、A/B、チェック、CTAの視線誘導に使う。例: ${categoryEmoji} 🔍 📌 🛍️
・URLやPR表記の行には絵文字を付けず、本文の情報価値を先に置く`,
  };
  const hookRules = [
    "・冒頭候補は内部で最低5案考え、商品名から始まる案を避ける",
    "・一番強い冒頭は、悩み、違和感、結論、二択、買う前チェックのどれかにする",
    "・『かわいい』『高見え』だけで終わらせず、直後に色、形、丈、素材、予定のどれかを添える",
    "・女子大生風にするが、幼すぎる言葉、過剰な語尾、絵文字の連打、内輪ノリは避ける",
    "・読後に、保存する理由、返信する理由、ROOMを見る理由のどれか一つがはっきり残るようにする",
  ].join("\n");
  return `【読みやすさ・バズりやすさ・絵文字】
${platformRules[platform] || platformRules.Instagram}
${hookRules}
・絵文字は文章の意味を助けるために使う。飾りだけの連続、同じ絵文字の連発、1行に3個以上は避ける
・完成後に、スマホ画面で上から読んだ時に「冒頭で止まる」「理由が分かる」「次の行動が分かる」かを確認してから出力する`;
}

function bindSocialHanakoTeacher() {
  const select = document.querySelector("#snsHanakoTeacher");
  const coverflow = document.querySelector("#snsTeacherCoverflow");
  if (!select || !coverflow) return;
  select.innerHTML = "";
  const options = getSocialHanakoTeacherItems();
  options.forEach((item) => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.name;
    select.appendChild(option);
  });
  select.value = socialHanakoTeacherMode;
  select.addEventListener("change", () => {
    socialHanakoTeacherMode = select.value;
    resolveSocialHanakoTeacher(true);
    currentSocialHanakoComment = "";
    updateSocialHanakoTeacherPreview();
    markSocialGeminiPromptStale();
  });
  coverflow.innerHTML = options.map((item) => `
    <button class="teacher-coverflow-card" type="button" role="option" aria-selected="false" data-sns-teacher-mode="${item.id}" title="${item.name}">
      <span class="teacher-coverflow-image-wrap">
        <img src="${item.avatar}" alt="">
        ${item.badge ? `<small>${item.badge}</small>` : ""}
      </span>
      <strong>${item.shortName}</strong>
    </button>`).join("");
  coverflow.addEventListener("click", (event) => {
    const card = event.target.closest("[data-sns-teacher-mode]");
    if (card) activateSocialHanakoTeacher(card.dataset.snsTeacherMode, true, card.dataset.snsTeacherMode === "random");
  });
  coverflow.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    stepSocialHanakoTeacher(event.key === "ArrowRight" ? 1 : -1);
  });
  coverflow.addEventListener("scroll", () => {
    window.requestAnimationFrame(paintSocialHanakoTeacherCoverflow);
    window.clearTimeout(socialHanakoCoverflowScrollTimer);
    socialHanakoCoverflowScrollTimer = window.setTimeout(selectCenteredSocialHanakoTeacher, 140);
  }, { passive: true });
  document.querySelector("#snsTeacherCoverflowPrev")?.addEventListener("click", () => stepSocialHanakoTeacher(-1));
  document.querySelector("#snsTeacherCoverflowNext")?.addEventListener("click", () => stepSocialHanakoTeacher(1));
  window.addEventListener("resize", paintSocialHanakoTeacherCoverflow, { passive: true });
  document.querySelector("#rerollSnsHanakoTeacher")?.addEventListener("click", () => {
    activateSocialHanakoTeacher("random", true, true);
  });
  document.querySelector("#snsIncludeHanakoTeacher")?.addEventListener("change", () => {
    updateSocialHanakoTeacherPreview();
    markSocialGeminiPromptStale();
  });
  resolveSocialHanakoTeacher(false);
  updateSocialHanakoTeacherPreview();
  syncSocialHanakoTeacherCoverflow(true);
}

function getSocialHanakoTeacherItems() {
  return getHanakoTeacherCoverflowItems().map((item) => item.id === "random"
    ? { ...item, avatar: currentSocialHanakoTeacher.avatar }
    : item);
}

function activateSocialHanakoTeacher(mode, scrollSelected = true, forceRandom = false) {
  const validModes = new Set(getSocialHanakoTeacherItems().map((item) => item.id));
  socialHanakoTeacherMode = validModes.has(mode) ? mode : "random";
  const select = document.querySelector("#snsHanakoTeacher");
  if (select) select.value = socialHanakoTeacherMode;
  resolveSocialHanakoTeacher(forceRandom);
  currentSocialHanakoComment = "";
  updateSocialHanakoTeacherPreview();
  syncSocialHanakoTeacherCoverflow(scrollSelected);
  markSocialGeminiPromptStale();
}

function stepSocialHanakoTeacher(direction) {
  const items = getSocialHanakoTeacherItems();
  const currentIndex = Math.max(0, items.findIndex((item) => item.id === socialHanakoTeacherMode));
  const nextIndex = Math.min(items.length - 1, Math.max(0, currentIndex + direction));
  activateSocialHanakoTeacher(items[nextIndex].id, true, items[nextIndex].id === "random");
}

function selectCenteredSocialHanakoTeacher() {
  if (Date.now() < socialHanakoCoverflowIgnoreUntil) return;
  const coverflow = document.querySelector("#snsTeacherCoverflow");
  if (!coverflow) return;
  const center = coverflow.getBoundingClientRect().left + coverflow.clientWidth / 2;
  const cards = [...coverflow.querySelectorAll("[data-sns-teacher-mode]")];
  const nearest = cards.reduce((best, card) => {
    const rect = card.getBoundingClientRect();
    const distance = Math.abs(rect.left + rect.width / 2 - center);
    return !best || distance < best.distance ? { card, distance } : best;
  }, null);
  const mode = nearest?.card.dataset.snsTeacherMode;
  if (mode && mode !== socialHanakoTeacherMode) activateSocialHanakoTeacher(mode, false, mode === "random");
}

function syncSocialHanakoTeacherCoverflow(scrollSelected = false) {
  const coverflow = document.querySelector("#snsTeacherCoverflow");
  if (!coverflow) return;
  const randomImage = coverflow.querySelector('[data-sns-teacher-mode="random"] img');
  const appearanceImage = coverflow.querySelector('[data-sns-teacher-mode="appearance"] img');
  const appearanceItem = getSocialHanakoTeacherItems().find((item) => item.id === "appearance");
  if (randomImage) randomImage.src = currentSocialHanakoTeacher.avatar;
  if (appearanceImage && appearanceItem) appearanceImage.src = appearanceItem.avatar;
  coverflow.querySelectorAll("[data-sns-teacher-mode]").forEach((card) => {
    const selected = card.dataset.snsTeacherMode === socialHanakoTeacherMode;
    card.classList.toggle("selected", selected);
    card.setAttribute("aria-selected", String(selected));
  });
  if (scrollSelected) {
    const selectedCard = coverflow.querySelector(`[data-sns-teacher-mode="${socialHanakoTeacherMode}"]`);
    if (selectedCard) {
      socialHanakoCoverflowIgnoreUntil = Date.now() + 550;
      selectedCard.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }
  window.requestAnimationFrame(paintSocialHanakoTeacherCoverflow);
}

function paintSocialHanakoTeacherCoverflow() {
  const coverflow = document.querySelector("#snsTeacherCoverflow");
  if (!coverflow) return;
  const bounds = coverflow.getBoundingClientRect();
  const center = bounds.left + bounds.width / 2;
  coverflow.querySelectorAll("[data-sns-teacher-mode]").forEach((card) => {
    const rect = card.getBoundingClientRect();
    const offset = Math.max(-2.2, Math.min(2.2, (rect.left + rect.width / 2 - center) / Math.max(82, rect.width)));
    const distance = Math.abs(offset);
    card.style.setProperty("--cover-rotate", `${offset * -24}deg`);
    card.style.setProperty("--cover-scale", String(Math.max(0.72, 1 - distance * 0.16)));
    card.style.setProperty("--cover-opacity", String(Math.max(0.48, 1 - distance * 0.22)));
    card.style.setProperty("--cover-z", String(Math.round(20 - distance * 5)));
  });
}

function resolveSocialHanakoTeacher(forceRandom = false) {
  if (socialHanakoTeacherMode === "appearance") {
    const appearanceItem = getHanakoTeacherCoverflowItems().find((item) => item.id === "appearance");
    currentSocialHanakoTeacher = {
      id: "appearance",
      name: "アプリと同じハナコ先生",
      avatar: appearanceItem?.avatar || hanakoTeacherGuides[0].avatar,
      tone: "選んだアプリアイコンでSNS投稿を解説",
    };
  } else if (socialHanakoTeacherMode === "random") {
    if (forceRandom || !currentSocialHanakoTeacher) {
      const candidates = hanakoTeacherGuides.filter((guide) => guide.id !== currentSocialHanakoTeacher?.id);
      currentSocialHanakoTeacher = candidates[Math.floor(Math.random() * candidates.length)] || hanakoTeacherGuides[0];
    }
  } else {
    currentSocialHanakoTeacher = hanakoTeacherGuides.find((guide) => guide.id === socialHanakoTeacherMode) || hanakoTeacherGuides[0];
  }
  return currentSocialHanakoTeacher;
}

function chooseSocialHanakoComment(data, force = false) {
  if (!force && currentSocialHanakoComment) return currentSocialHanakoComment;
  const product = data.context.product;
  const labels = data.labels || {};
  const productText = `${product.name || ""} ${product.hook || ""} ${product.details?.color || ""} ${product.details?.material || ""}`;
  const categoryComments = {
    トップス: ["主役トップスの日は、小物を静かに。", "顔まわりの見せ場は、一つで十分よ。", "トップスが華やかなら、色数はしぼって。", "裾の入れ方で、重心はちゃんと変わるわ。", "甘いトップスには、直線を一つ足して。", "首もとを見せると、全身まで軽くなる。", "袖が主役なら、アクセは少し休ませて。", "ボトムは競わせず、きれいに支えて。"],
    ワンピース: ["一枚で決まる日は、小物で欲張らない。", "ワンピが主役。あとは軽く整えれば十分。", "丈と靴のつながりまで見て、完成よ。", "甘いワンピほど、バッグは端正に。", "ウエスト位置が、全身の印象を決めるわ。", "柄ワンピの日は、色を増やしすぎない。", "羽織りは隠すためじゃなく、縦線づくり。", "一枚の強さを、小物で邪魔しないで。"],
    アウター: ["羽織りは、前を開けると縦長になるわ。", "アウターが主役なら、中は静かに。", "重ね着の日ほど、色数は少なくして。", "肩の位置が合うだけで、高見えするわ。", "長い羽織りには、小さなバッグが効く。", "防寒だけで終わらせない。輪郭も整えて。", "中の甘さを、羽織りでほどよく締めて。", "脱いだ後まで考えて、コーデは完成よ。"],
    スカート: ["揺れ感を生かして、上半身はすっきり。", "甘いスカートほど、足もとは大人に。", "腰位置をぼかさない。それだけで整うわ。", "広がる形なら、トップスは短めが正解。", "丈の終わりと靴の色を、きれいにつないで。", "柄スカートの日は、上を無地で休ませて。", "ふんわり感は一か所。それで十分かわいい。", "スカートの動きを、バッグで止めないで。"],
    パンツ: ["直線を一本入れると、甘さが整うわ。", "パンツの落ち感を、トップスで隠さないで。", "足もとまで色をつなぐと、すらっと見える。", "腰位置を上げれば、脚の印象は変わるわ。", "太めパンツには、上半身の抜けが必要。", "甘いトップスを、大人に戻す名脇役よ。", "丈が合わないと全部惜しい。靴まで確認して。", "きれいな縦線は、アクセより効くわ。"],
    バッグ: ["バッグは穴埋めじゃない。配色の仕上げよ。", "主役服を邪魔しないサイズ感が正解。", "小物の色は、全身から一色拾いなさい。", "丸いバッグなら、服に直線を残して。", "かっちりバッグで、甘さを大人に戻して。", "バッグの大きさで、全身の重心は変わる。", "差し色は一つ。バッグなら失敗しにくい。", "持ち手まで見て。そこに高見えが出るわ。"],
    シューズ: ["コーデの性格は、最後に靴が決めるわ。", "足もとが軽いと、全身までこなれて見える。", "歩けない靴では、かわいさも続かないわ。", "靴の色をつなげると、脚がすっきり見える。", "甘い服には、少し端正な靴を合わせて。", "重い足もとは、コーデまで沈ませるわ。", "つま先の形で、大人っぽさを調整して。", "迷ったらバッグより、先に靴を決めて。"],
    アクセサリー: ["きらめきは一か所。全部盛りはお休み。", "顔まわりに光を足して、視線を上へ。", "主役服の日は、アクセは名脇役でいて。", "大ぶりを選ぶなら、ほかは静かに。", "首もとが華やかなら、耳元は引き算。", "小さな光ほど、上品に効くのよ。", "アクセは足し算じゃなく、視線の案内役。", "服の金具と色をそろえると、まとまるわ。"],
    "ホテル・旅行": ["映えより先に、移動と立地を確認して。", "旅は予定を詰めすぎないほうが、おしゃれよ。", "写真の印象だけで決めず、条件も見てね。", "朝食より先に、キャンセル条件も確認して。", "駅近の価値は、帰り道に分かるものよ。", "安さだけで選ぶと、移動で疲れるわ。", "眺望は部屋タイプまで見て、初めて確実。", "旅のかわいさは、無理のない予定から。"],
  };
  const common = ["かわいいは足し算じゃない。主役を決めて。", "見せ場は一つ。余白までがおしゃれよ。", "迷ったら色を減らす。それが近道。", "全部を語らない。ひとつ伝われば強いわ。", "似合う理由を一つ言えたら、もう十分。", "主役と脇役、両方を目立たせないで。"];
  const contextual = [];
  if (data.context.platform === "Instagram") contextual.push("保存したくなるのは、まねできる一工夫よ。", "表紙は欲張らない。答えを一つ見せて。");
  if (data.context.platform === "Threads") contextual.push("うまい話より、朝の本音がいちばん届くわ。", "完璧より共感。小さな失敗も味方よ。");
  if (data.context.platform === "X") contextual.push("結論は先に。役立つ理由を一つ添えて。", "三秒で伝わらないなら、情報を減らして。");
  if (/保存/.test(labels.goal || "")) contextual.push("保存されるのは、明日まねできる投稿よ。");
  if (/返信|コメント/.test(labels.goal || "")) contextual.push("答えやすい二択なら、会話が始まるわ。");
  if (/クリック|ROOM|購入/.test(`${labels.goal || ""} ${labels.optimization || ""}`)) contextual.push("売る前に、選ぶ理由を一つ渡しなさい。");
  if (/体型|バランス/.test(labels.fashionConcern || "")) contextual.push("隠すより重心。視線を上へ運んで。");
  if (/甘すぎ|子ども/.test(labels.fashionConcern || "")) contextual.push("甘さは一か所。直線を一つ足して。");
  if (/気温|雨|汗/.test(labels.fashionConcern || "")) contextual.push("我慢はおしゃれじゃない。天気も味方に。");
  if (/着回し/.test(labels.fashionPriority || "")) contextual.push("三通り浮かぶ服なら、出番は増えるわ。");
  if (/高見え/.test(labels.fashionPriority || "")) contextual.push("高見えは値段より、色数とサイズ感よ。");
  if (/写真/.test(labels.fashionPriority || "")) contextual.push("写真では、見せ場を一つに絞りなさい。");
  if (/黒|ブラック|ネイビー/.test(productText)) contextual.push("濃色は重くしない。どこかに白を残して。");
  if (/白|アイボリー|ベージュ|淡色/.test(productText)) contextual.push("淡色の日こそ、輪郭を一つ締めて。");
  if (/リボン|フリル|レース/.test(productText)) contextual.push("甘い要素は主役だけ。小物は静かに。");
  const options = [...new Set([...contextual, ...(categoryComments[product.category] || common), ...common])];
  const cleanOptions = options
    .map(normalizeSocialHanakoComment)
    .filter(isNaturalSocialHanakoComment);
  const fallback = getSafeSocialHanakoComments(product.category);
  const safeOptions = [...new Set([...cleanOptions, ...fallback])];
  const candidates = safeOptions.filter((comment) => !recentSocialHanakoComments.includes(comment));
  currentSocialHanakoComment = candidates[Math.floor(Math.random() * candidates.length)] || safeOptions[0] || "見せ場は一つで十分よ。";
  recentSocialHanakoComments = [currentSocialHanakoComment, ...recentSocialHanakoComments].slice(0, 12);
  return currentSocialHanakoComment;
}

function normalizeSocialHanakoComment(value) {
  return String(value || "")
    .replace(/[「」『』]/g, "")
    .replace(/[♡❤︎♥]/g, "")
    .replace(/\s+/g, "")
    .replace(/。{2,}/g, "。")
    .trim();
}

function isNaturalSocialHanakoComment(value) {
  const text = normalizeSocialHanakoComment(value);
  if (!text) return false;
  if (text.length < 8 || text.length > 24) return false;
  if (!/[ぁ-んァ-ヶ一-龠]/.test(text)) return false;
  if (/[A-Za-z]{3,}|\d{2,}|[?？!！]{2,}|[^\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}\p{Number}。、ー・]/u.test(text)) return false;
  if (/なるん|バー|謎|undefined|null|NaN|ラベンダーの|ピーコ|あんた/.test(text)) return false;
  if (!/[。よわねで]$/.test(text)) return false;
  return true;
}

function getSafeSocialHanakoComments(category) {
  const base = [
    "見せ場は一つで十分よ。",
    "迷ったら色数を減らして。",
    "主役を決めると整うわ。",
    "小物は静かに効かせて。",
    "甘さは一か所で十分よ。",
    "余白まで含めておしゃれよ。",
    "買う前に着回しを想像して。",
    "高見えは色数で決まるわ。",
  ];
  const byCategory = {
    トップス: ["顔まわりは一つだけ盛って。", "袖が主役なら小物は控えて。", "首もとを見せると軽いわ。"],
    ワンピース: ["一枚の強さを邪魔しないで。", "小物は端正にまとめて。", "丈と靴まで見て完成よ。"],
    アウター: ["羽織りは縦線を作るものよ。", "中は静かに整えて。", "脱いだ後まで考えて。"],
    スカート: ["揺れ感を主役にして。", "上半身はすっきりまとめて。", "甘さは足もとで整えて。"],
    パンツ: ["縦線を味方につけて。", "腰位置で印象は変わるわ。", "丈と靴は必ず確認して。"],
    バッグ: ["バッグは配色の仕上げよ。", "差し色は一つで十分よ。", "持ち手まで見て選んで。"],
    シューズ: ["靴でコーデの性格が決まるわ。", "歩ける可愛さを選んで。", "足もとは軽く整えて。"],
    アクセサリー: ["光は一か所で上品よ。", "耳元は引き算で整えて。", "小さな光ほど効くわ。"],
    "ホテル・旅行": ["写真より先に立地を見て。", "旅は余白があるほど素敵よ。", "料金は日程まで確認して。"],
  };
  return [...(byCategory[category] || []), ...base];
}

function updateSocialHanakoTeacherPreview() {
  const enabled = document.querySelector("#snsIncludeHanakoTeacher")?.checked !== false;
  const preview = document.querySelector("#snsHanakoTeacherPreview");
  if (preview) preview.classList.toggle("disabled", !enabled);
  const avatar = document.querySelector("#snsHanakoTeacherAvatar");
  const name = document.querySelector("#snsHanakoTeacherName");
  const comment = document.querySelector("#snsHanakoTeacherComment");
  if (avatar) avatar.src = currentSocialHanakoTeacher.avatar;
  if (name) name.textContent = currentSocialHanakoTeacher.name;
  if (comment) comment.textContent = enabled ? (currentSocialHanakoComment || "商品に合うひとことを自動で作ります") : "今回は画像へ表示しません";
}

function downloadSocialHanakoTeacher() {
  const link = document.createElement("a");
  link.href = currentSocialHanakoTeacher.avatar;
  link.download = `${currentSocialHanakoTeacher.id || "hanako-teacher"}.png`;
  link.click();
}

function buildSocialGeminiCopyPrompt({ context: c, labels, currentDraft }) {
  if (c.isHanakoMode) return buildHanakoLifestyleCopyPrompt(c, currentDraft);
  const product = c.product;
  const details = product.details || {};
  const viralBlueprint = buildSocialViralBlueprint(c, labels);
  const angleBlueprint = buildSocialAngleBlueprint(c, labels);
  const platformBlueprint = buildSocialPlatformBlueprint(c);
  const strategyDirective = buildSocialPromptStrategy(c, labels);
  const copyStructureDirective = buildSocialCopyStructureDirective(c, labels);
  const productUseDirective = buildSocialProductUseDirective(c, labels);
  const productCountDirective = buildSocialProductCountDirective(c, labels);
  const readabilityDirective = buildSocialReadabilityEmojiDirective(c, labels);
  const creativeDirective = buildSocialCreativeDirective(c);
  const performanceDirective = buildSocialPerformanceDirective(c);
  const supportingProducts = c.products
    .slice(1)
    .filter((item) => (item.category === "ホテル・旅行") === c.isTravel)
    .slice(0, 3)
    .map((item, index) => `候補${index + 1}: ${item.name} / ${item.category} / ${item.price || "価格未設定"}
  テーマ適合: ${item.socialRelation || describeSocialProductRelation(product, item, c)}
  適合スコア: ${item.socialFitScore ?? "未評価"}`)
    .join("\n") || "なし";
  const platformInstruction = {
    Instagram: `保存したくなるInstagram投稿にする。12〜18文字の表紙見出し、7枚以内のスライド構成、完成キャプションを作る。1枚目は「悩みが自分ごと化する言葉」か「買う前に知りたい結論」で止める。キャプション冒頭2行で悩みと読む理由を示し、共感、解決、具体的な選び方、正直な確認点、保存CTAの順にする。1段落は1〜3文、ハッシュタグは関連性の高いものを5〜8個。絵文字は表紙・各見出し・保存CTAの目印として6〜12個使い、本文の全行には付けない。`,
    Threads: `自然なThreads投稿にする。礼儀正しい女子大生の具体的な朝・大学・カフェなどの一場面から入り、観察、本音、小さな気づきをつなぐ。80〜180文字程度、短い段落、売り込みは最後の1行だけ。冒頭は「わかる」「それ私も」と思える小さな違和感にする。誰でも答えられる曖昧な質問ではなく、A/Bや具体的な経験を聞く。絵文字は感情・問い・保存の目印として2〜4個、ハッシュタグは0〜2個。`,
    X: `役に立つX投稿を1本作る。120〜240文字以内で結論を先に置き、比較、ランキング、速報、着回し、買う前チェックのどれか一つに絞る。冒頭1行は単体で拡散されても意味が通る強い結論にする。数字またはA/B、具体的な確認点を入れ、1行を短くする。絵文字は冒頭・比較軸・CTAの視線誘導として2〜5個、URLや導線より本文の情報価値を優先し、ハッシュタグは0〜2個。`,
  }[c.platform];
  return `あなたは「おしゃれ研究家ハナコ」。礼儀正しく、ファッションが大好きな女子大生です。次の選択内容をすべて参考に、${c.platform}で共感され、保存・返信・クリックにつながりやすい完成投稿文を1案作ってください。

【${c.platform}の書き方】
${platformInstruction}

【今回だけのSNS戦略】
${strategyDirective}

【文章構成の指定】
${copyStructureDirective}

${readabilityDirective}

${creativeDirective}

${performanceDirective}

${platformBlueprint}

${viralBlueprint}

【切り口の作り込み】
${angleBlueprint}

【企画】
切り口: ${c.angle}
届けたい相手: ${labels.audience}
目的: ${labels.goal}
最適化: ${labels.optimization}
寄り添う悩み: ${labels.emotion}
冒頭のつかみ: ${labels.hook}
反応を生む構成: ${labels.viralPattern}
季節: ${c.seasonLabel}
文体: ${labels.tone}
商品との関係: ${labels.ownership}
今回だけ入れたい情報: ${c.brief || "なし"}

【商品・施設情報】
名前: ${product.name}
カテゴリ: ${product.category}
価格メモ: ${product.price || "未設定"}
ブランド: ${details.brand || "未設定"}
色: ${details.color || "未設定"}
素材: ${details.material || "未設定"}
推しポイント: ${product.hook || "未設定"}
着ていく場面: ${c.isTravel ? labels.travelCompanion : labels.fashionOccasion}
重視すること: ${c.isTravel ? labels.travelPriority : labels.fashionPriority}
気になるポイント: ${c.isTravel ? "料金・空室・条件は最新情報を確認" : labels.fashionConcern}

テーマに合わせて使える候補:
${supportingProducts}

【複数商品を文章で使う条件】
${productUseDirective}
${productCountDirective}
・主役商品は必ず「${product.name}」。投稿の結論を他の商品へ移さない
・上の候補は「使ってもよい候補」であり、「必ず出す商品」ではない
・複数商品OKの投稿型でない限り、本文に出す商品名は主役商品1点だけにする
・比較、ランキング、予算別では同カテゴリ候補だけを使い、比較軸を2〜3個に絞る
・着回し、コーデ、デート、通勤、大学、カフェ、旅行の投稿では補完アイテムだけを使い、同カテゴリを重ねない
・候補が投稿型に合わない場合は無理に使わず、必ず主役商品1点の投稿にする
・Web検索を利用できるAIは、比較・ランキングの成立に必要な時だけ公式商品ページまたは楽天の商品ページから補助候補を探してよい。実在、カテゴリ、仕様、価格帯を確認できない候補は使わない
・検索しても必要数がそろわない場合は比較やランキングにせず、主役商品1点の観察メモ、ミニ講座、場面ストーリー、編集部推し、思い込み外し、トレンド解説へ戻す
・候補を使う時は「なぜ並べるか」が読者に分かる一文を入れる

【アプリで作った下書き】
${currentDraft || "下書きなし。上の情報から新しく作る"}

【作成方法】
・内部で冒頭フックを30案、構成を12案考え、媒体と目的に最も合う1案を選ぶ
・さらに内部で「思わず止まる冒頭」「保存する理由」「返信したくなる余白」「クリック前の納得感」を各10案ずつ考え、最も自然な組み合わせにする
・冒頭は、商品名始まり、広告始まり、説明始まりを避ける。まず読者の朝・予定・迷い・違和感・結論のどれかで止める
・絵文字は女子大生らしい可愛さを少し足す。🌸👗🪞🎀🛍️📌✨💭🔍などを、意味の区切りにだけ適度に使う
・構成12案は、必ず「投稿型の設計図」と「切り口の作り込み」を起点に作る。投稿型が比較なら比較軸、ランキングなら項目数、チェック型なら保存性、逆張りなら意外な気づきを主役にする
・選んだ理由や検討過程、別案は出力しない
・第1校正で、商品情報にない使用感・効果・数字・人気・体験をすべて削る
・第2校正で、意味の通らない言葉、AIらしい総括、同じ語尾、抽象的なほめ言葉、場面と商品の不一致を直す
・第3校正で、媒体の文字量、冒頭の停止力、具体性、共感、信頼、CTA、広告表記、過去によくある表現との重複を確認する
・第4校正で、冒頭1〜2行だけを読み返し、読者が「自分のことかも」と止まらない場合は書き直す
・第5校正で、最後の行だけを読み返し、保存・返信・ROOM確認のどれをすればよいか曖昧なら書き直す
・各校正で弱い場合は内部で書き直し、自然に声に出して読める完成稿だけを返す

【文章の絶対条件】
・下書きの良い部分は生かすが、そのまま言い換えるだけにしない
・広告文から始めず、読者が実際に経験する朝、鏡、玄関、移動、授業、仕事、カフェなど、今回の条件に合う具体的な一瞬から始める。ただし無関係な場面は作らない
・短い文、理由を説明する中くらいの文、余韻を残す一文を混ぜ、全文を同じ長さにしない
・同じ語尾を3文以上続けない。「おすすめです」「ぴったりです」「要チェック」を便利な結論として使わない
・「〜をご紹介します」「いかがでしたか」「ぜひチェックしてみてください」「魅力が満載」「間違いなし」など、AIや広告に見えやすい定型文を使わない
・読者の気持ちを勝手に断定せず、「私はこう見た」「ここは確認したい」のように観察と判断を分ける
・商品カテゴリと説明対象を一致させる。バッグへ顔まわり、靴へ収納力など、別カテゴリの説明を結びつけない
・同じ商品でも前回と違う場面、比較軸、言葉のリズムを選び、同じ冒頭やCTAを繰り返さない
・抽象的な「かわいい」「高見え」を使う場合は、直後に色、形、丈、素材、小物、サイズなど確認できる理由を添える
・一投稿に見せ場は一つ。悩み、商品情報、CTAを全部同じ強さで叫ばず、読む順番に強弱をつける
・選択された投稿型と違う型へ勝手に変えない。比較型なのに日記だけ、チェック型なのに感想だけ、ランキング型なのに項目数が合わない文章にしない
・最初の1〜2行で「自分のことかも」と思える具体的な場面か悩みを示す
・商品名より先に、読者が止まる情景・違和感・結論のどれかを置く
・冒頭は「商品名＋かわいい」から始めない。商品名を出す前に、読者の悩み・迷い・判断軸を置く
・悩み → 気づき → この商品が候補になる理由 → 次の行動、の流れにする
・くすっとする面白さと愛のある鋭いひと言を少しだけ入れる
・面白さは大げさな比喩や流行語ではなく、服選びで本当に起こる小さな迷いや観察から作る
・商品ページで確認できた事実と、話し手の感想・予想を混同しない
・同じ意味の言葉、同じCTA、同じ商品名を何度も繰り返さない
・絵文字には「感情」「情報の区切り」「次の行動」の役割を持たせ、飾りとして連続させない
・同じ絵文字を繰り返さず、1行に絵文字を2個以上並べない
・広告表記、URL、ハッシュタグの行には絵文字を付けない
・上から目線、乱暴な呼びかけ、煽り、誇大表現、不自然な若者言葉を使わない
・購入や使用を確認できない場合は、使ったように断定しない
・価格、在庫、サイズ、効果、人気、順位を作らない
・根拠のない数字、「○選」「○パターン」、意味の曖昧な見出しを作らない。数を書く場合は、実際に本文で同じ数の項目を示す
・完成後に声に出して読んだつもりで、助詞抜け、語順の不自然さ、意味不明語、同じ意味の反復を直す
・「バズる」「AIが作成」「プロンプト」という言葉を投稿文に書かない
・商用投稿として「${c.disclosure}」を自然に入れる
・URLを書く場合は、URLの直前に必ず「PR」を付ける。例: 「PR https://...」。URLだけの行を作らない
・リンク導線は次を使う:
${c.roomLine}

前置き、解説、採点を付けず、完成した${c.platform}投稿文だけを出力してください。`;
}

function setSocialGeminiStatus(message) {
  const target = document.querySelector("#snsGeminiStatus");
  if (target) target.textContent = message;
}

function setSocialGeminiMode() {}

function copyAndOpenSocialGemini(mode = "image") {
  const prompt = (mode === "copy" ? snsGeminiCopyPrompt : snsGeminiPrompt)?.value.trim();
  if (!prompt) return showToast("先にプロンプトを作ってください");
  socialGeminiAwaitingReturn = true;
  copyText(prompt);
  openGeminiDestination();
  renderSocialGeminiProgress();
}

function handleSocialGeminiReturn() {
  if (!socialGeminiAwaitingReturn) return;
  socialGeminiAwaitingReturn = false;
  const details = document.querySelector("#snsGeminiResultDetails");
  if (details) details.open = true;
  setSocialGeminiStatus("結果を貼り付け");
  renderSocialGeminiProgress();
}

async function previewSocialGeminiImage(event) {
  const files = [...(event.target.files || [])].slice(0, 5);
  const preview = document.querySelector("#snsGeneratedImagePreview");
  const downloadButton = document.querySelector("#downloadSocialGeminiImage");
  if (!files.length) {
    socialGeminiGeneratedImageDataUrl = "";
    socialGeminiGeneratedImages = [];
    preview.hidden = true;
    preview.innerHTML = "";
    downloadButton.disabled = true;
    return;
  }
  socialGeminiGeneratedImages = await Promise.all(files.map(async (file, index) => ({
    dataUrl: await readOriginalFileAsDataUrl(file),
    extension: file.type.includes("png") ? "png" : file.type.includes("webp") ? "webp" : "jpg",
    index: index + 1,
  })));
  socialGeminiGeneratedImageDataUrl = socialGeminiGeneratedImages[0].dataUrl;
  socialGeminiGeneratedImageExtension = socialGeminiGeneratedImages[0].extension;
  preview.hidden = false;
  preview.innerHTML = socialGeminiGeneratedImages.map((image) => `<figure><img src="${image.dataUrl}" alt="AIで作った${escapeHtml(activePlatform)}投稿画像 ${image.index}枚目"><figcaption>${image.index}枚目</figcaption></figure>`).join("");
  downloadButton.disabled = false;
  document.querySelector("#snsGeminiResultDetails").open = true;
  setSocialGeminiStatus(`完成画像${socialGeminiGeneratedImages.length}枚`);
  renderSocialGeminiProgress();
  showToast(`完成画像${socialGeminiGeneratedImages.length}枚を読み込みました`);
}

function applySocialGeminiCopy() {
  const result = document.querySelector("#snsGeminiResult")?.value.trim();
  if (!result) return showToast("AIの完成投稿文を貼り付けてください");
  postOutput.value = result;
  lastGenerated = result;
  document.querySelector("#outputMeta").textContent = `${activePlatform} / ${getSelectedAiName()}仕上げを反映`;
  renderChecks(result);
  rememberGeneration(result);
  setSocialGeminiStatus("完成文を反映済み");
  renderSocialGeminiProgress();
  postOutput.scrollIntoView({ behavior: "smooth", block: "center" });
  showToast("完成投稿文へ反映しました");
}

function downloadSocialGeminiImage() {
  const images = socialGeminiGeneratedImages.length
    ? socialGeminiGeneratedImages
    : socialGeminiGeneratedImageDataUrl
      ? [{ dataUrl: socialGeminiGeneratedImageDataUrl, extension: socialGeminiGeneratedImageExtension, index: 1 }]
      : [];
  if (!images.length) return showToast("先に完成画像を添付してください");
  const date = new Date().toISOString().slice(0, 10);
  images.forEach((image) => {
    const link = document.createElement("a");
    link.href = image.dataUrl;
    link.download = `hanako-${activePlatform.toLowerCase()}-${date}-${String(image.index).padStart(2, "0")}.${image.extension}`;
    link.click();
  });
  showToast(`${images.length}枚の画像を保存しました`);
}

function markSocialGeminiPromptStale(event) {
  if (event?.target?.closest?.(".sns-gemini-tools")) return;
  socialReferenceBoardDataUrl = "";
  updateSocialReferenceBoardPreview("条件が変わったため、SNS画像ボードを再作成してください。");
  if (snsGeminiPrompt?.value.trim() || snsGeminiCopyPrompt?.value.trim()) {
    socialGeminiPromptNeedsRefresh = true;
    setSocialGeminiStatus("条件変更あり");
    renderSocialGeminiProgress();
  }
}

function renderSocialGeminiProgress() {
  const product = state.products.find((item) => item.id === selectedProduct?.value) || state.products[0];
  const hasProduct = Boolean(product);
  const hasPrompt = Boolean(snsGeminiPrompt?.value.trim() && snsGeminiCopyPrompt?.value.trim()) && !socialGeminiPromptNeedsRefresh;
  const hasReturnedResult = Boolean(socialGeminiGeneratedImages.length || socialGeminiGeneratedImageDataUrl || document.querySelector("#snsGeminiResult")?.value.trim());
  const steps = {
    product: hasProduct,
    create: hasPrompt,
    return: hasReturnedResult,
  };
  document.querySelectorAll("[data-sns-step]").forEach((step) => {
    const key = step.dataset.snsStep;
    step.classList.toggle("complete", steps[key]);
    step.classList.remove("current");
  });
  const currentKey = !hasProduct ? "product" : !hasPrompt ? "create" : !hasReturnedResult ? "return" : "return";
  document.querySelector(`[data-sns-step="${currentKey}"]`)?.classList.add("current");
  const next = document.querySelector("#snsGeminiNextAction");
  if (!next) return;
  next.textContent = !hasProduct
    ? "先に紹介する商品を選んでください"
    : socialGeminiPromptNeedsRefresh
      ? "条件が変わりました。画像か投稿文をもう一度作ってください"
      : !hasPrompt
        ? `画像か投稿文を選ぶと、コピーして${getSelectedAiName()}が開きます`
        : !hasReturnedResult
          ? `${getSelectedAiName()}で作成後、この画面へ戻って結果を貼り付けます`
          : "結果を確認して、完成稿への反映または画像保存を進めてください";
}

const travelOwnershipVoices = {
  considering: {
    status: "予約を検討中",
    truth: "まだ宿泊前なので、公式情報と宿泊者レビューを見ながら候補を整理しています",
    verb: "旅の候補に入れています",
    caution: "宿泊日やプランによって料金・食事・客室条件が変わるため、予約画面で確認したいです",
  },
  ordered: {
    status: "予約済み・宿泊前",
    truth: "予約済みで、今は当日の過ごし方を楽しみに考えています",
    verb: "予約しました",
    caution: "宿泊後に客室、食事、アクセスの実感を正直に追記します",
  },
  tried: {
    status: "現地確認済み",
    truth: "現地で確認できた雰囲気と、予約前に知りたい条件をまとめています",
    verb: "現地で確認しました",
    caution: "実際の宿泊体験ではないため、滞在中のサービスは宿泊者レビューも確認してください",
  },
  owned: {
    status: "宿泊済み",
    truth: "実際に宿泊して感じた良い点と、予約前に知りたかった点をまとめています",
    verb: "実際に宿泊しました",
    caution: "宿泊時点での感想です。最新のプラン内容や館内情報は予約画面で確認してください",
  },
  favorite: {
    status: "再訪したい宿",
    truth: "宿泊したうえで、また訪れたいと感じた理由をまとめています",
    verb: "また泊まりたい宿です",
    caution: "季節や客室、宿泊プランで印象が変わるため、条件を比較して選んでください",
  },
};

const travelCompanionLabels = {
  girls: "女子旅",
  solo: "ひとり旅",
  couple: "カップル・記念日旅行",
  family: "家族旅行",
  oshi: "推し活・ライブ遠征",
};

const travelPriorityLabels = {
  access: "アクセスの良さ",
  room: "客室と眺望",
  food: "食事と朝食",
  spa: "温泉と大浴場",
  cost: "料金とコスパ",
};

const fashionOccasionLabels = {
  campus: "大学・通学",
  office: "通勤・きちんとした日",
  date: "デート・カフェ",
  oshi: "推し活・イベント",
  weekend: "休日・近所のお出かけ",
  seminar: "ゼミ・授業発表",
  library: "図書館・自習日",
  presentation: "プレゼン・面談",
  internship: "インターン・説明会",
  afterWork: "仕事帰りの予定",
  dinner: "夜ごはん・レストラン",
  museum: "美術館・展示会",
  brunch: "ブランチ・ホテルカフェ",
  shopping: "ショッピング",
  movie: "映画館・室内デート",
  picnic: "公園・ピクニック",
  travel: "国内旅行・街歩き",
  airport: "空港・移動日",
  resort: "海辺・リゾート",
  hotelLunch: "ホテルランチ",
  weddingGuest: "結婚式二次会・お呼ばれ",
  familyMeet: "家族・親戚に会う日",
  girlsNight: "女子会・夜カフェ",
  themePark: "テーマパーク",
  concert: "ライブ・推し活遠征",
  photoDay: "写真を撮る日",
  rainyCommute: "雨の日のおでかけ",
  hotDay: "暑い日の外出",
  coldOffice: "冷房が強い室内",
  oneMile: "ワンマイル・近所カフェ",
};

const fashionPriorityLabels = {
  versatility: "着回しやすさ",
  premium: "高見え",
  balance: "体型バランス",
  material: "素材と着心地",
  cost: "価格とコスパ",
};

const fashionConcernLabels = {
  upper: "顔まわりと上半身",
  waist: "腰まわりとウエスト",
  length: "丈と身長バランス",
  comfort: "動きやすさと締め付け",
  weather: "透け・汗・気温対応",
};

const ownershipVoices = {
  considering: {
    status: "購入前の検討候補",
    truth: "まだ購入前なので、商品ページとレビューから気になる点を整理しています",
    verb: "候補に入れています",
    caution: "実際の着用感は購入後に改めて確認したいです",
  },
  ordered: {
    status: "注文済み・到着待ち",
    truth: "注文済みで、今は届くのを待っています",
    verb: "注文しました",
    caution: "届いたら素材感とサイズ感を正直に追記します",
  },
  tried: {
    status: "実物を確認済み",
    truth: "実物を確認した範囲で感じたことをまとめています",
    verb: "実物を見てきました",
    caution: "長時間の着用感はまだ分からないため、見た印象を中心にしています",
  },
  owned: {
    status: "購入して使用中",
    truth: "実際に使って感じた良い点と気になる点をまとめています",
    verb: "購入して使っています",
    caution: "体型や使い方によって感じ方は変わると思います",
  },
  favorite: {
    status: "何度も使う愛用品",
    truth: "何度も使ったうえで、出番が多い理由をまとめています",
    verb: "気づくと何度も手に取っています",
    caution: "私の使い方での感想なので、サイズ表や商品情報も確認してください",
  },
};

const viralPatternLabels = {
  microstory: "小さな実話",
  beforeafter: "変化",
  mistake: "失敗からの学び",
  comparison: "比較",
  ranking: "目的別ランキング",
  checklist: "保存用チェック",
  costperwear: "コスパ",
  unpopular: "やさしい逆張り",
  commentreply: "コメント回答",
  observation: "観察メモ",
  minilesson: "ミニ講座",
  scenestory: "場面ストーリー",
  editorpick: "編集部推し",
  mythbuster: "思い込み外し",
  trendbrief: "トレンド解説",
};

function platformSafe(platform) {
  return String(platform || "").toLowerCase();
}

function inferViralPattern(goal, platform, variant) {
  const byGoal = {
    save: ["minilesson", "observation", "trendbrief", "checklist", "beforeafter"],
    room: ["editorpick", "scenestory", "costperwear", "mistake", "mythbuster"],
    reply: ["observation", "commentreply", "scenestory", "mythbuster", "microstory"],
    follow: ["trendbrief", "scenestory", "editorpick", "observation", "microstory"],
  };
  const platformPatterns = platform === "threads"
    ? ["observation", "scenestory", "commentreply", "mythbuster"]
    : platform === "instagram"
      ? ["minilesson", "editorpick", "trendbrief", "checklist"]
      : ["trendbrief", "mythbuster", "observation", "minilesson"];
  return pick([...(byGoal[goal] || byGoal.save), ...platformPatterns], variant + goal.length);
}

const hookTypeLabels = {
  scene: "情景から入る",
  confession: "本音から入る",
  question: "問いかけから入る",
  contrarian: "意外な気づきから入る",
  specific: "具体性から入る",
  whisper: "そっと話しかける",
};

const empathyLibrary = {
  morning: {
    feeling: "朝、鏡の前で何度も着替えてしまう",
    reassurance: "迷うのはセンスがないからではなく、今日の自分に似合う着地点を丁寧に探しているから",
    wish: "考えすぎなくても自然に手が伸びる服がほしい",
  },
  overdress: {
    feeling: "可愛くしたいのに、頑張りすぎて見えるのは少し恥ずかしい",
    reassurance: "控えめにしたい気持ちと、ときめきを大切にしたい気持ちは両立していい",
    wish: "きちんとしているのに、自分らしい可愛さが残る服がほしい",
  },
  body: {
    feeling: "好きな服と、自分が安心して着られる服が同じとは限らない",
    reassurance: "体を隠すことより、落ち着いて過ごせるバランスを見つける方が大切",
    wish: "鏡を見るたび直したくならない、安心できるコーデにしたい",
  },
  budget: {
    feeling: "可愛いと思った瞬間と、値段を見た瞬間の間で気持ちが揺れる",
    reassurance: "慎重になるのは我慢ではなく、本当に使うものを選びたいから",
    wish: "買った後までうれしくいられる、出番の多い一着を選びたい",
  },
  weather: {
    feeling: "天気に合わせると可愛さが減り、可愛さを優先すると一日が少し大変になる",
    reassurance: "実用性を考えることも、おしゃれを楽しむための大事な工夫",
    wish: "気温や雨を気にしすぎず、帰宅まで気分よく過ごしたい",
  },
  repeat: {
    feeling: "新しい服はあるのに、気づくといつも同じ組み合わせを選んでいる",
    reassurance: "定番があるのは悪いことではなく、少しの変化で十分新鮮になれる",
    wish: "手持ち服を活かしながら、昨日とは少し違う自分になりたい",
  },
  confidence: {
    feeling: "服が決まらない日は、人に会う前から少しだけ自信がなくなる",
    reassurance: "完璧でなくても、自分が落ち着ける一か所があれば大丈夫",
    wish: "玄関を出る時に、今日はこれでいいと思えるコーデにしたい",
  },
};

const audienceLabels = {
  auto: "商品と切り口からランダム",
  university: "きれいめ好きの女子大生",
  office: "20代の通勤・オフィス服",
  date: "デート服を探している人",
  budget: "高見え・予算重視の人",
  wave: "骨格ウェーブを意識する人",
  campusCasual: "大学にきれいめで行きたい人",
  commutingBeginner: "初めての通勤服に迷う人",
  sweetClean: "甘めきれいめが好きな人",
  otonaGirly: "大人ガーリーを上品に着たい人",
  cafeGirls: "友達とカフェへ行く人",
  weekendTrip: "週末のおでかけ服を探す人",
  petite: "低身長でもバランスよく見せたい人",
  tall: "高身長で丈感を大事にする人",
  oshi: "推し活・イベント服を探す人",
  photoGenic: "写真映えを大事にする人",
  minimal: "少ない服で着回したい人",
  trendWatcher: "トレンドをほどよく入れたい人",
  saleHunter: "セールで失敗したくない人",
  rainy: "雨の日も可愛くいたい人",
  hotWeather: "暑い日もきちんと見せたい人",
  coldOffice: "冷房対策をしたい人",
  roomBeginner: "ROOMで買う前に見比べたい人",
};

function getSocialAudienceCandidates(product, meta = {}) {
  const text = productTextForTheme(product);
  const category = product?.category || "";
  const angle = `${meta.angle || ""} ${meta.goal || ""} ${meta.optimization || ""}`;
  const pool = [
    "university", "office", "date", "budget", "wave", "campusCasual", "commutingBeginner",
    "sweetClean", "otonaGirly", "cafeGirls", "weekendTrip", "petite", "tall", "oshi",
    "photoGenic", "minimal", "trendWatcher", "saleHunter", "rainy", "hotWeather",
    "coldOffice", "roomBeginner",
  ];
  const weighted = [...pool];
  const pushMany = (...values) => values.forEach((value) => weighted.push(value));
  if (/通勤|オフィス|仕事|ジャケット|シャツ|ブラウス|パンツ/.test(text + angle)) {
    pushMany("office", "commutingBeginner", "coldOffice");
  }
  if (/大学|授業|キャンパス|女子大生|朝|支度|あるある/.test(text + angle)) {
    pushMany("university", "campusCasual", "cafeGirls");
  }
  if (/デート|カフェ|お呼ばれ|女子会|友達/.test(text + angle)) {
    pushMany("date", "cafeGirls", "sweetClean", "photoGenic");
  }
  if (/旅行|週末|おでかけ|ホテル|海外|リゾート/.test(text + angle)) {
    pushMany("weekendTrip", "photoGenic", "minimal");
  }
  if (/骨格|ウェーブ|細見え|華奢|二の腕|ウエスト|脚長|丈|重心/.test(text + angle)) {
    pushMany("wave", "petite", "tall");
  }
  if (/高見え|プチプラ|価格|コスパ|セール|SALE|クーポン|OFF|予算/.test(text + angle)) {
    pushMany("budget", "saleHunter", "roomBeginner");
  }
  if (/推し|ライブ|イベント|写真|映え|リール|12秒/.test(text + angle)) {
    pushMany("oshi", "photoGenic", "trendWatcher");
  }
  if (/雨|撥水|濡れ|梅雨/.test(text + angle)) pushMany("rainy", "office", "weekendTrip");
  if (/暑|汗|接触冷感|UV|ノースリーブ|半袖/.test(text + angle)) pushMany("hotWeather", "campusCasual", "office");
  if (/冷房|羽織|カーデ|アウター/.test(text + angle)) pushMany("coldOffice", "office", "weekendTrip");
  if (["バッグ", "シューズ", "アクセサリー"].includes(category)) pushMany("photoGenic", "cafeGirls", "roomBeginner");
  return [...new Set(weighted)].filter((value) => audienceLabels[value]);
}

function pickSocialAudience(product, meta = {}) {
  const candidates = getSocialAudienceCandidates(product, meta);
  return chooseSocialLotteryValue("audience", meta.platform || activePlatform, candidates, `${product?.id || "product"}-${meta.angle || ""}-${meta.goal || ""}-${generationVariant}`);
}

const seasonLabels = { spring: "春", summer: "夏", autumn: "秋", winter: "冬" };

const categoryStyles = {
  トップス: {
    focus: "顔まわりの印象と上半身のバランス",
    pairings: ["マーメイドスカート", "センタープレスパンツ", "濃色デニム"],
    checks: ["透け感とインナー", "袖のボリューム", "裾をインした時の収まり"],
    shots: ["顔まわりの寄り", "袖や襟のディテール", "ボトムを替えた全身"],
  },
  アウター: {
    focus: "羽織った時の肩・着丈と、前を開けても閉じても整うシルエット",
    pairings: ["淡色ワンピース", "きれいめパンツ", "マーメイドスカート"],
    checks: ["肩幅と袖のゆとり", "前を閉じた時のシルエット", "重さ・裏地・季節対応"],
    shots: ["前開きと前閉じの比較", "横から見た着丈", "袖口と裏地の寄り"],
  },
  ワンピース: {
    focus: "一枚で決まるシルエットと小物で変わる印象",
    pairings: ["小さめの黒バッグ", "短丈カーディガン", "華奢なパンプス"],
    checks: ["着丈", "ウエスト位置", "裏地と透け感"],
    shots: ["正面の全身", "横からのシルエット", "バッグを替えた比較"],
  },
  スカート: {
    focus: "腰まわりの見え方とトップスを替えた着回し力",
    pairings: ["コンパクトなニット", "きれいめブラウス", "ロゴTシャツ"],
    checks: ["ウエスト仕様", "座った時の丈", "生地の落ち感"],
    shots: ["腰まわりの寄り", "歩いた時の揺れ", "トップス3パターン"],
  },
  パンツ: {
    focus: "腰まわり・脚のラインと、座った時にも崩れにくいシルエット",
    pairings: ["甘めブラウス", "コンパクトなニット", "短丈ジャケット"],
    checks: ["股上とウエスト仕様", "太もも・ヒップのゆとり", "丈と靴のバランス"],
    shots: ["正面と横のシルエット", "座った時の腰まわり", "靴を替えた丈比較"],
  },
  バッグ: {
    focus: "収納力とコーデ全体を整える色・形",
    pairings: ["淡色ワンピース", "ジャケットコーデ", "デニムスタイル"],
    checks: ["A4や長財布の収納", "肩掛けできるか", "金具の色"],
    shots: ["手持ちした全身", "中身と収納量", "斜め掛けと肩掛けの比較"],
  },
  シューズ: {
    focus: "足元の抜け感と長時間歩ける実用性",
    pairings: ["ロングスカート", "きれいめパンツ", "ワンピース"],
    checks: ["ヒール高", "足幅", "雨の日に使える素材か"],
    shots: ["足元の寄り", "全身バランス", "歩いているカット"],
  },
  アクセサリー: {
    focus: "顔まわりの華やかさと毎日使える合わせやすさ",
    pairings: ["白ブラウス", "黒のワンピース", "淡色ニット"],
    checks: ["サイズ感", "金属の色", "重さと留め具"],
    shots: ["着用した顔まわり", "手のひらでサイズ比較", "服の色を替えた比較"],
  },
  "ホテル・旅行": {
    focus: "立地・客室・食事と、旅行全体の過ごしやすさ",
    pairings: ["女子旅", "記念日・推し活旅行", "ひとり旅・週末旅行"],
    checks: ["駅や観光地からのアクセス", "客室タイプと食事条件", "キャンセル条件と追加料金"],
    shots: ["客室全体と窓からの景色", "朝食・夕食と館内設備", "駅や観光地からの道順"],
  },
};

function resolveCategoryStyleKey(category) {
  if (["ニット"].includes(category)) return "トップス";
  if (["カーディガン", "レインウェア"].includes(category)) return "アウター";
  if (["オールインワン", "セットアップ", "スーツ・フォーマル", "ブライダル", "ルームウェア", "水着・水際", "浴衣", "マタニティ", "スポーツウェア"].includes(category)) return "ワンピース";
  if (["デニム"].includes(category)) return "パンツ";
  if (["ヘアアクセサリー", "帽子", "腕時計", "ストール・マフラー", "ベルト", "サングラス", "レッグウェア", "傘", "財布", "ファッション小物"].includes(category)) return "アクセサリー";
  if (["インナー", "ランジェリー"].includes(category)) return "トップス";
  return category;
}

function generatePremiumCopy(context) {
  const candidates = buildEditorialCandidateContexts(context)
    .map((candidateContext) => ({
      context: candidateContext,
      text: generatePremiumCopyCandidate(candidateContext),
    }));
  const uniqueCandidates = [...new Map(candidates.map((candidate) => [candidate.text, candidate])).values()];
  return uniqueCandidates
    .map(({ text, context: candidateContext }, index) => ({
      text,
      score: scorePlatformCopy(text, candidateContext) + index * 0.001,
    }))
    .sort((a, b) => b.score - a.score)[0].text;
}

function buildEditorialCandidateContexts(context) {
  const hookTypes = ["scene", "confession", "specific", "contrarian", "question", "whisper"];
  const platformPatterns = {
    X: ["comparison", "checklist", "mistake", "ranking", "costperwear", "beforeafter"],
    Threads: ["microstory", "commentreply", "unpopular", "beforeafter", "mistake", "comparison"],
    Instagram: ["checklist", "beforeafter", "ranking", "comparison", "mistake", "costperwear"],
  };
  const goalPatterns = {
    save: ["checklist", "comparison", "ranking", "beforeafter"],
    room: ["comparison", "costperwear", "mistake", "checklist"],
    reply: ["microstory", "commentreply", "unpopular", "comparison"],
    follow: ["microstory", "beforeafter", "ranking", "checklist"],
  };
  const learned = context.learnedPattern?.sampleSize >= 2 ? [context.learnedPattern.pattern] : [];
  const patterns = [...new Set([
    context.viralPattern,
    ...learned,
    ...(goalPatterns[context.goal] || []),
    ...(platformPatterns[context.platform] || platformPatterns.X),
  ])];
  return Array.from({ length: 72 }, (_, index) => ({
    ...context,
    hookType: hookTypes[index % hookTypes.length],
    viralPattern: patterns[index % patterns.length],
    seed: context.seed + index * 7919,
    candidateIndex: index,
  }));
}

function generatePremiumCopyCandidate(context) {
  let result;
  const isThreadsSet = context.platform === "Threads" && ["1日5本セット", "骨格ウェーブ目線"].includes(context.angle);
  if (context.product.category === "ホテル・旅行") result = generateTravelCopy(context);
  else if (context.platform === "Instagram") result = generatePremiumInstagram(context);
  else if (context.platform === "Threads") result = generatePremiumThreads(context);
  else result = generatePremiumX(context);
  if (!context.isTravel && !isThreadsSet) result = enrichFashionCopy(result, context);
  if (!isThreadsSet) result = applyViralPattern(result, context);
  if (!isThreadsSet) result = weaveEmpathy(result, context);
  if (!isThreadsSet) result = applyBuzzLift(result, context);
  if (context.platform === "Instagram") result += originalContentDirections(context);
  if (context.platform === "X" && result.length > 240) result = buildCompactXCopy(context);
  if (context.platform === "Threads" && result.length > 320 && !["1日5本セット", "骨格ウェーブ目線"].includes(context.angle)) result = buildCompactThreadsCopy(context);
  result = decorateSocialCopy(result, context);
  if (context.platform === "X" && result.length > 240) result = decorateSocialCopy(buildCompactXCopy(context), context);
  return polishHumanCopy(cleanGeneratedCopy(result), context);
}

function applyBuzzLift(text, c) {
  const opening = createBuzzOpening(c);
  const action = createBuzzActionLine(c);
  let result = String(text || "").trim();

  if (c.platform === "Instagram") {
    if (result.includes("【キャプション】")) {
      result = result.replace("【キャプション】", `【キャプション】\n${opening}`);
    }
    if (!/保存|見返|比較/.test(result)) {
      result = result.replace(/(\n#|\n※|\nROOMはこちら|\n楽天トラベル)/, `\n${action}\n$1`);
    }
    return result;
  }

  if (c.platform === "Threads") {
    const lines = result.split("\n").filter(Boolean);
    const first = lines[0] || "";
    if (!characterSimilarity(first, opening) || characterSimilarity(first, opening) < 0.35) {
      result = `${opening}\n\n${result}`;
    }
    if (!/どちら|教えて|迷いますか|ありますか|いますか/.test(result)) {
      result = `${result}\n\n${createReplyQuestion(c)}`;
    }
    return result;
  }

  const compactOpening = trimText(opening.replace(/[。！？!?]$/, ""), 34);
  if (!result.startsWith(compactOpening) && result.length + compactOpening.length + 2 <= 240) {
    result = `${compactOpening}\n\n${result}`;
  }
  if (!/保存|比較|確認|どちら|ROOM/.test(result) && result.length + action.length + 2 <= 240) {
    result = `${result}\n\n${trimText(action, 46)}`;
  }
  return result;
}

function createBuzzOpening(c) {
  if (c.isTravel) {
    const travelHooks = [
      `ホテル選び、写真の可愛さだけで決めると当日ちょっと困ることがあります。`,
      `${c.travelCompanionLabel}なら、まず見るべきは${c.travelPriorityLabel}かもしれません。`,
      `旅先で疲れない宿は、予約前の確認がもう半分勝負です。`,
      `可愛い宿ほど、アクセスと条件まで見てから候補に残したいです。`,
    ];
    return pickFresh(travelHooks, c.seed + 17);
  }
  const category = c.product.category || "服";
  const hooks = [
    `可愛いのに出番が少ない服、だいたい買う前の確認が一つ足りません。`,
    `${c.fashionOccasionLabel}の服選びは、盛るより「迷わない理由」を作る方が強いです。`,
    `朝の着替えを短くしたい日は、${category}の見せ場を一つに決めます。`,
    `高見えは値段より、色・形・素材のまとまりでかなり変わります。`,
    `${c.fashionConcernLabel}が気になる日は、可愛さより先に重心を見ます。`,
    `買ってから着ない服を減らすなら、先に3コーデ浮かぶかが大事です。`,
  ];
  return pickFresh(hooks, c.seed + 23);
}

function createBuzzActionLine(c) {
  if (c.isTravel) {
    if (c.goal === "reply") return "立地・客室・食事なら、どれを先に見ますか？";
    if (c.goal === "room") return "最新料金と空室は、日程を入れて楽天トラベルで確認してください。";
    return "あとで宿を比べる時のために、保存しておくと見返しやすいです。";
  }
  if (c.goal === "reply") return createReplyQuestion(c);
  if (c.goal === "room") return "サイズ・色・在庫は、プロフィールの楽天ROOMから確認できます。";
  if (c.goal === "follow") return "毎日、買う前に迷いにくい可愛い候補を研究しています。";
  return "買う前に見返せるよう、保存して比較用に使ってください。";
}

function createReplyQuestion(c) {
  if (c.isTravel) return `宿選びは、${c.travelPriorityLabel}と写真の可愛さならどちらを先に見ますか？`;
  if (c.viralPattern === "comparison" || /二択|比較/.test(c.angle || "")) {
    return `${c.style.pairings[0]}と${c.style.pairings[2]}なら、どちらに合わせたいですか？`;
  }
  if (c.fashionConcern === "upper") return "顔まわりの服選び、襟・袖・色ならどこを一番見ますか？";
  if (c.fashionConcern === "waist") return "腰まわりは、丈と素材感ならどちらを先に確認しますか？";
  return "買う前に、サイズ・素材・手持ち服との相性ならどれを一番確認しますか？";
}

function scorePlatformCopy(text, context) {
  let score = 0;
  const firstLine = text.trim().split("\n").find(Boolean) || "";
  const hashtags = (text.match(/#[^\s#]+/g) || []).length;
  const ctas = (text.match(/保存|ROOM|楽天トラベル|教えて|どちら|コメント|フォロー|見返/g) || []).length;
  const emojiCount = countSocialEmoji(text);
  const readableLines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  const longLines = readableLines.filter((line) => line.length > 70).length;
  if (firstLine.length >= 8 && firstLine.length <= 34) score += 14;
  if (firstLine.length > 0 && firstLine.length <= 24) score += 5;
  if (/サイズ|素材|着丈|ウエスト|価格|レビュー|アクセス|客室|食事|コーデ|比較|チェック/.test(text)) score += 13;
  if (/迷|不安|正直|気持ち|安心|自信|悩|あるある|わかる/.test(text)) score += 11;
  if (/確認|個人差|変わる|購入前|最新|気になる/.test(text)) score += 9;
  if (/通学|大学|通勤|デート|カフェ|休日|旅行|推し活|イベント/.test(text)) score += 9;
  if (/保存|ROOM|教えて|どちら|コメント|フォロー|見返/.test(text)) score += 10;
  if (/可愛いのに|買う前|朝の着替え|写真の可愛さだけ|迷わない理由|出番が少ない|一つ足りません/.test(firstLine)) score += 14;
  if (/先に|まず|結論|見るべき|減らすなら|決めると/.test(firstLine)) score += 7;
  if (/悩み|気づき|理由|確認|保存|比較/.test(text) && /ROOM|プロフィール|楽天/.test(text)) score += 8;
  if (/A｜|B｜|どちら|教えて|選びますか|見ますか/.test(text) && context.goal === "reply") score += 10;
  if (/保存して|見返せる|比較用|買う前/.test(text) && context.goal === "save") score += 10;
  if (!/絶対|100%|最安|誰でも|優勝|爆売れ|買わないと損/.test(text)) score += 10;
  const cannedPhrases = (text.match(/ご紹介します|魅力が満載|いかがでしたか|ぜひチェック|間違いなし|要チェック/g) || []).length;
  score -= cannedPhrases * 11;
  const categoryMismatch = {
    バッグ: /顔まわり|着丈|袖丈|足幅/,
    シューズ: /収納力|持ち手|顔まわり|袖/,
    アクセサリー: /着丈|股下|収納力|歩きやすさ/,
    トップス: /収納力|持ち手|足幅/,
  }[context.product.category];
  if (categoryMismatch?.test(text)) score -= 18;
  if (/PR|広告|アフィリエイト/.test(text)) score += 6;
  if (text.includes(shortName(context.product.name).slice(0, 10))) score += 7;
  if (/正直|ただし|気になる点|確認したい/.test(text) && /サイズ|素材|着丈|価格|レビュー|アクセス|客室/.test(text)) score += 7;
  if (ctas === 1 || ctas === 2) score += 6;
  if (ctas >= 5) score -= 8;
  if (longLines === 0) score += 8;
  else score -= longLines * 4;
  if (context.goal === "save" && /保存|見返|チェック|比較/.test(text)) score += 8;
  if (context.goal === "reply" && /ですか|ますか|どちら|教えて|A｜|B｜/.test(text)) score += 8;
  if (context.goal === "room" && /ROOM|楽天トラベル/.test(text)) score += 8;
  if (context.goal === "follow" && /また見|フォロー|研究/.test(text)) score += 8;
  if (context.platform === "Instagram") {
    if (/【表紙】/.test(text) && /【キャプション】/.test(text)) score += 16;
    if ((text.match(/【\d+枚目/g) || []).length >= 4 || /リール設計/.test(text)) score += 8;
    if (/保存/.test(text) && /選び方|チェック|比較|まとめ/.test(text)) score += 8;
    if ((text.match(/【\d+枚目/g) || []).length > 7) score -= 8;
    if (emojiCount >= 5 && emojiCount <= 12) score += 10;
    if (emojiCount > 16) score -= (emojiCount - 16) * 3;
  }
  if (context.platform === "Threads") {
    if (/ですか|ますか|よね|かも|気がします/.test(text)) score += 10;
    if (/今日|朝|帰り|授業|カフェ|鏡|クローゼット|電車/.test(text)) score += 9;
    if (/私は|私も|つい|ふと|最近/.test(text)) score += 7;
    if (!/おすすめです。おすすめ|今すぐチェック/.test(text)) score += 6;
    if (/同じ人いますか[？?]?$/.test(text.trim())) score -= 7;
    if (text.length >= 100 && text.length <= 260) score += 15;
    if (text.length > 360) score -= 20;
    if (emojiCount >= 2 && emojiCount <= 4) score += 10;
    if (!["1日5本セット", "骨格ウェーブ目線"].includes(context.angle) && emojiCount > 6) score -= (emojiCount - 6) * 4;
  }
  if (context.platform === "X") {
    if (text.length >= 45 && text.length <= 180) score += 28;
    else if (text.length <= 240) score += 22;
    else if (text.length <= 280) score -= 5;
    else score -= 40;
    if (/\n・|\n1\.|A｜|B｜/.test(text)) score += 8;
    if (hashtags <= 2) score += 6;
    else score -= (hashtags - 2) * 5;
    if (/保存|比較|確認|どちら/.test(text)) score += 5;
    if (emojiCount >= 2 && emojiCount <= 5) score += 10;
    if (emojiCount > 6) score -= (emojiCount - 6) * 5;
  }
  score -= repeatedLinePenalty(text);
  score += scoreHumanLanguage(text, context);
  return score;
}

function scoreHumanLanguage(text, context) {
  let score = 0;
  const lines = String(text || "").split("\n").map((line) => line.trim()).filter(Boolean);
  const prose = lines.filter((line) => !/^(?:【|#|※|https?:|[・●✓]|\d+[.．])/.test(line));
  const sentenceLengths = prose.flatMap((line) => line.split(/[。！？!?]/).map((part) => part.trim()).filter(Boolean).map((part) => part.length));
  const hasShort = sentenceLengths.some((length) => length >= 4 && length <= 16);
  const hasMedium = sentenceLengths.some((length) => length >= 17 && length <= 38);
  const hasLong = sentenceLengths.some((length) => length >= 39 && length <= 62);
  if (hasShort && hasMedium) score += 10;
  if (hasMedium && hasLong) score += 5;
  if (sentenceLengths.length >= 3 && new Set(sentenceLengths).size >= Math.min(4, sentenceLengths.length)) score += 6;

  const concreteSignals = (text.match(/朝|鏡|玄関|電車|授業|講義|通学|通勤|帰り|カフェ|雨|気温|丈|袖|襟|素材|色|重さ|収納|サイズ|足幅|立地|駅|客室|朝食|キャンセル/g) || []).length;
  score += Math.min(14, concreteSignals * 2);
  if (/私は|正直|迷|気にな|つい|でも|ただ|だから|実は/.test(text)) score += 8;
  if (/理由|なぜ|ので|から|ため/.test(text)) score += 5;
  if (/一方で|ただし|とはいえ|気になる点|確認したい/.test(text)) score += 6;

  const genericPhrases = (text.match(/おすすめです|ぴったりです|魅力的です|素敵です|要チェック|チェックしてみて|間違いなし|大活躍|マストバイ/g) || []).length;
  score -= genericPhrases * 7;
  const hype = (text.match(/絶対|神アイテム|優勝|爆売れ|買わないと損|人生変わる|最強|完璧/g) || []).length;
  score -= hype * 12;

  const endings = prose
    .flatMap((line) => line.split(/(?<=[。！？!?])/))
    .map((sentence) => sentence.trim().match(/(です|ます|でした|ました|かも|よね|だと思う|ください|しよう)[。！？!?]?$/)?.[1])
    .filter(Boolean);
  const endingCounts = endings.reduce((counts, ending) => ({ ...counts, [ending]: (counts[ending] || 0) + 1 }), {});
  const repeatedEnding = Math.max(0, ...Object.values(endingCounts)) - 2;
  score -= Math.max(0, repeatedEnding) * 4;

  const recent = (state.generatorHistory || []).filter((item) => !item.platform || item.platform === context.platform).slice(0, 12);
  const currentOpening = prose[0] || lines[0] || "";
  const maxOpeningSimilarity = recent.reduce((max, item) => Math.max(max, characterSimilarity(currentOpening, item.opening || "")), 0);
  score -= Math.round(maxOpeningSimilarity * 24);
  const currentExcerpt = String(text || "").slice(0, 500);
  const maxBodySimilarity = recent.reduce((max, item) => Math.max(max, characterSimilarity(currentExcerpt, item.excerpt || item.opening || "")), 0);
  score -= Math.round(maxBodySimilarity * 18);
  return score;
}

function characterSimilarity(left, right) {
  const grams = (value) => {
    const normalized = String(value || "").replace(/[\s。、！？!?「」『』（）()【】#]/g, "");
    const result = new Set();
    for (let index = 0; index <= normalized.length - 3; index += 1) result.add(normalized.slice(index, index + 3));
    return result;
  };
  const a = grams(left);
  const b = grams(right);
  if (!a.size || !b.size) return 0;
  let shared = 0;
  a.forEach((value) => { if (b.has(value)) shared += 1; });
  return shared / Math.max(a.size, b.size);
}

function repeatedLinePenalty(text) {
  const lines = text.split("\n").map((line) => line.trim()).filter((line) => line.length >= 12 && !line.startsWith("【"));
  const seen = new Set();
  let repeats = 0;
  lines.forEach((line) => {
    const key = line.replace(/[。、！？!?]/g, "").slice(0, 32);
    if (seen.has(key)) repeats += 1;
    seen.add(key);
  });
  return repeats * 7;
}

function cleanGeneratedCopy(text) {
  const lines = String(text || "").replace(/\r\n/g, "\n").split("\n");
  const result = [];
  let previous = "";
  let disclosureSeen = false;
  lines.forEach((line) => {
    const trimmed = line.trim();
    const isDisclosure = /^※.*(?:アフィリエイト|広告|PR)/i.test(trimmed);
    if (isDisclosure && disclosureSeen) return;
    if (isDisclosure) disclosureSeen = true;
    if (trimmed && trimmed === previous && !trimmed.startsWith("【")) return;
    result.push(line.replace(/[ \t]+$/g, ""));
    if (trimmed) previous = trimmed;
  });
  return result.join("\n").replace(/\n{4,}/g, "\n\n\n").trim();
}

function polishHumanCopy(text, context) {
  let result = String(text || "")
    .replace(/おすすめです。おすすめです。/g, "候補に入れたいです。")
    .replace(/ぴったりです。ぴったりです。/g, "合わせやすそうです。")
    .replace(/ぜひぜひ/g, "よかったら")
    .replace(/絶対に間違いない/g, "選ぶ理由が分かりやすい")
    .replace(/誰でも似合う/g, "合わせ方を選びにくい")
    .replace(/これ一択/g, "有力候補")
    .replace(/([。！？])\1+/g, "$1")
    .replace(/([^\n]{4,18})。\n\1。/g, "$1。")
    .replace(/[ \t]+\n/g, "\n");
  result = ensurePrBeforeUrls(result);

  const unsupportedExperience = /(買ってよかった|着てみた|使ってみた|愛用中|リピートした|届きました)/;
  if (context.ownershipVoice?.status !== "購入済み") {
    result = result
      .replace(unsupportedExperience, "商品情報を見て気になった")
      .replace(/実際に着ると/g, "着用写真を見ると")
      .replace(/使ってみると/g, "商品情報では");
  }
  return cleanGeneratedCopy(ensurePrBeforeUrls(result));
}

function ensurePrBeforeUrls(text) {
  return String(text || "").replace(/(^|\n)(?!PR\s)(https?:\/\/\S+)/g, "$1PR $2");
}

function countSocialEmoji(text) {
  return (String(text || "").match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu) || []).length;
}

function socialProductEmoji(product) {
  if (product?.category === "ホテル・旅行") return "🏨";
  const value = `${product?.category || ""} ${product?.name || ""}`;
  if (/バッグ|鞄|ポーチ/.test(value)) return "👜";
  if (/靴|パンプス|サンダル|スニーカー/.test(value)) return "👠";
  if (/ブラウス|トップス|ニット|シャツ/.test(value)) return "👚";
  return "👗";
}

function decorateSocialCopy(text, context) {
  const lines = String(text || "").split("\n");
  const productEmoji = socialProductEmoji(context.product);
  let firstContentDecorated = false;
  let questionDecorated = false;
  let actionDecorated = false;
  const isThreadsSet = context.platform === "Threads" && ["1日5本セット", "骨格ウェーブ目線"].includes(context.angle);

  return lines.map((line) => {
    const trimmed = line.trim();
    if (!trimmed || /^※|^#|^(?:PR\s+)?https?:\/\//i.test(trimmed)) return line;

    if (context.platform === "Instagram") {
      if (/^【表紙】/.test(trimmed)) return line.replace("【表紙】", "【表紙】🎀");
      if (/^【(?:2枚目｜)?選定基準】/.test(trimmed)) return `${line} 🔍`;
      if (/^【3枚目｜1位】/.test(trimmed)) return line.replace("】", "】🥇");
      if (/^【4枚目｜2位】/.test(trimmed)) return line.replace("】", "】🥈");
      if (/^【5枚目｜3位】/.test(trimmed)) return line.replace("】", "】🥉");
      if (/^【\d+枚目｜.*(?:気になる|確認|選び方)/.test(trimmed)) return line.replace("】", "】🔎");
      if (/^【\d+枚目｜CTA】/.test(trimmed) || /^【7枚目】/.test(trimmed)) return line.replace("】", "】📌");
      const slideMatch = trimmed.match(/^【(\d+)枚目/);
      if (slideMatch) {
        const slideEmoji = ["✨", productEmoji, "🔍", "📝", "🎀", "📌"][Math.max(0, Number(slideMatch[1]) - 2) % 6];
        return line.replace("】", `】${slideEmoji}`);
      }
      if (/^【キャプション】/.test(trimmed)) return line.replace("】", "】🌸");
      if (/^【今回の選び方】/.test(trimmed)) return line.replace("】", "】📝");
      if (/^【商品ページで確認できた情報】/.test(trimmed)) return line.replace("】", "】🔍");
      if (/^【オリジナル素材メモ】/.test(trimmed)) return line.replace("】", "】📷");
      return line;
    }

    if (context.platform === "Threads" && /^【朝/.test(trimmed)) return `${line} ☀️`;
    if (context.platform === "Threads" && /^【昼/.test(trimmed)) return `${line} ${productEmoji}`;
    if (context.platform === "Threads" && /^【夕方/.test(trimmed)) return `${line} 🔍`;
    if (context.platform === "Threads" && /^【夜/.test(trimmed)) return `${line} 💭`;
    if (context.platform === "Threads" && /^【ROOM/.test(trimmed)) return `${line} 🛍️`;
    if (isThreadsSet) return line;

    if (!firstContentDecorated) {
      firstContentDecorated = true;
      return `${productEmoji} ${line}`;
    }
    if (!questionDecorated && /[？?]$/.test(trimmed)) {
      questionDecorated = true;
      return `💭 ${line}`;
    }
    if (!actionDecorated && /保存|ROOM|楽天トラベル|プロフィール/.test(trimmed)) {
      actionDecorated = true;
      return `${/保存/.test(trimmed) ? "📌" : "🛍️"} ${line}`;
    }
    if (context.platform === "X" && /^A｜/.test(trimmed)) return `🩷 ${line}`;
    if (context.platform === "X" && /^B｜/.test(trimmed)) return `🤍 ${line}`;
    if (context.platform === "X" && /^1[.．]/.test(trimmed)) return `🥇 ${line}`;
    if (context.platform === "X" && /^2[.．]/.test(trimmed)) return `🥈 ${line}`;
    if (context.platform === "X" && /^3[.．]/.test(trimmed)) return `🥉 ${line}`;
    return line;
  }).join("\n");
}

function buildCompactXCopy(c) {
  const p = c.product;
  const disclosure = c.disclosure;
  const roomCta = c.product.category === "ホテル・旅行"
    ? "最新料金・空室はプロフィールの楽天トラベル候補から確認。"
    : "サイズ・在庫はプロフィールの楽天ROOMから確認。";
  if (c.angle === "2商品比較") {
    const second = c.products[1] || p;
    if (!c.products[1] || second.id === p.id) {
      return `${c.fashionOccasionLabel}で使うなら、買う前にここだけ確認。\n\n${shortName(p.name)}\n・${trimText(naturalHook(p.hook), 38)}\n・${trimText(c.style.checks[0], 34)}\n・${trimText(c.style.checks[1], 34)}\n\n比較候補が少ない時ほど、まずは手持ち服で3コーデ浮かぶか。\n${disclosure}\n${roomCta}`;
    }
    return `迷ったら、この2つを比較。\n\nA｜${trimText(shortName(p.name), 24)}\n${trimText(naturalHook(p.hook), 34)}\n\nB｜${trimText(shortName(second.name), 24)}\n${trimText(naturalHook(second.hook), 34)}\n\n華やかさならA、着回しならB。どちらが好みですか？\n${disclosure}\n${roomCta}`;
  }
  if (["ランキング", "予算別3選"].includes(c.angle)) {
    const items = c.products.slice(0, 3);
    if (items.length < 2) {
      return `${c.seasonLabel}の買う前チェック。\n\n${shortName(p.name)}\n1. ${trimText(c.style.checks[0], 32)}\n2. ${trimText(c.style.checks[1], 32)}\n3. 手持ち服で3コーデ作れるか\n\n可愛い気持ちは残しつつ、届いた後に迷わない選び方を。\n${disclosure}\n${roomCta}`;
    }
    return `${c.seasonLabel}の大人可愛い候補3選。\n\n${items.map((item, index) => `${index + 1}. ${trimText(shortName(item.name), 22)}`).join("\n")}\n\n基準は着回し・確認しやすさ・手持ち服との相性。保存して比較用に。\n${disclosure}\n${roomCta}`;
  }
  const title = c.angle === "セール速報"
    ? `セールでも、可愛いだけで決めない。`
    : c.angle === "買う前チェック"
      ? `${p.category}を買う前の3確認。`
      : c.isTravel
        ? `${c.travelCompanionLabel}の宿選び、この3点。`
        : `${c.fashionOccasionLabel}で使うなら、この3点。`;
  return `${title}\n\n${trimText(shortName(p.name), 30)}\n・${trimText(naturalHook(p.hook), 38)}\n・${trimText(c.style.checks[0], 34)}\n・手持ち服で3コーデ作れるか\n\n${trimText(goalCta(c, "X"), 48)}\n${disclosure}\n${roomCta}`;
}

function buildCompactThreadsCopy(c) {
  const p = c.product;
  const scenes = c.isTravel
    ? [
        "旅行の予定を立てる夜、写真より先に駅からの道を見てしまいます。",
        "旅先では、可愛い部屋と移動のラクさの間でいつも迷います。",
        "予約ボタンの前で、朝食とキャンセル条件だけはもう一度確認。",
      ]
    : [
        "朝、鏡の前で『可愛いけれど大学には頑張りすぎ？』と一度止まります。",
        "授業だけの日ほど、きちんと見えて気負わない服が難しいです。",
        "帰りにカフェへ寄る日は、朝から少しだけ可愛いを足したくなります。",
      ];
  const scene = scenes[c.candidateIndex % scenes.length];
  const fact = c.isTravel
    ? `${shortName(p.name)}は、${trimText(naturalHook(p.hook), 48)}`
    : `${shortName(p.name)}は、${trimText(naturalHook(p.hook), 48)}`;
  const check = c.isTravel
    ? `私は${trimText(c.style.checks[0], 34)}を確認してから候補に残します。`
    : `私は${trimText(c.style.checks[0], 34)}と、手持ち服で3コーデ作れるかを確認します。`;
  const question = c.isTravel
    ? "宿選びは、アクセスと部屋の可愛さならどちらを先に見ますか？"
    : `${c.style.pairings[0]}と${c.style.pairings[1]}なら、どちらに合わせたいですか？`;
  const goalLine = c.goal === "room"
    ? c.roomLine
    : c.goal === "save"
      ? "あとで比べたい方は、そっと保存しておいてください。"
      : "皆さんの選び方も聞いてみたいです。";
  return `${scene}\n\n${fact}\n${check}\n\n${question}\n${goalLine}\n${c.disclosure}`;
}

function enrichFashionCopy(text, c) {
  const details = c.product.details || {};
  const facts = [
    details.brand ? `ブランド｜${details.brand}` : "",
    details.color ? `色｜${details.color}` : "",
    details.material ? `素材｜${details.material}` : "",
    details.rating ? `評価｜${details.rating}${details.reviewCount ? `（${details.reviewCount}件）` : ""}` : "",
  ].filter(Boolean);
  const fitNote = fashionConcernNote(c);
  const priorityNote = fashionPriorityNote(c, details);

  if (c.platform === "Instagram") {
    return `${text}\n\n【今回の選び方】\n場面｜${c.fashionOccasionLabel}\n重視｜${c.fashionPriorityLabel}\n確認｜${fitNote}\n${priorityNote}${facts.length ? `\n\n【商品ページで確認できた情報】\n${facts.join("\n")}` : ""}`;
  }
  if (c.platform === "Threads") {
    return `${text}\n\n${c.fashionOccasionLabel}で着るなら、${c.fashionPriorityLabel}を優先。${fitNote}`;
  }
  const line = `${c.fashionOccasionLabel}向け。${c.fashionPriorityLabel}重視で、${trimText(fitNote, 42)}`;
  return `${line}\n\n${text}`.length <= 280 ? `${line}\n\n${text}` : text;
}

function fashionConcernNote(c) {
  const notes = {
    upper: `襟・肩・袖のボリュームが、顔まわりと上半身を重く見せないか確認します。`,
    waist: `ウエスト位置と腰まわりの落ち方を、正面だけでなく横からも確認します。`,
    length: `商品丈だけでなく、モデル身長との差と手持ちの靴での見え方を確認します。`,
    comfort: `座る・歩く・腕を上げる動作で、締め付けやずれがないかを確認します。`,
    weather: `透け感、裏地、汗の目立ち方、羽織りとの相性を確認します。`,
  };
  return notes[c.fashionConcern] || notes.upper;
}

function fashionPriorityNote(c, details) {
  const material = details.material ? `素材表記は「${details.material}」` : "素材表記は商品ページで確認";
  const notes = {
    versatility: `手持ち服で最低3コーデ作れて、違う予定にも使えるかを見ます。`,
    premium: `縫い目、金具、生地の落ち感、裏地まで見て、価格だけで高見えと決めません。`,
    balance: `細見えと断定せず、自分が落ち着ける重心とシルエットかで判断します。`,
    material: `${material}。肌触り、洗濯表示、しわ、毛玉も確認します。`,
    cost: `価格を着用予定回数で割り、安さより本当に手が伸びるかで考えます。`,
  };
  return notes[c.fashionPriority] || notes.versatility;
}

function applyViralPattern(text, c) {
  const block = createViralPatternBlock(c);
  if (!block) return text;

  if (c.platform === "Instagram") {
    if (text.includes("【キャプション】")) {
      return text.replace("【キャプション】", `【キャプション】\n${block}`);
    }
    return `${text}\n\n【反応を生む補足】\n${block}`;
  }

  if (c.platform === "Threads") {
    return `${block}\n\n${text}\n\n${threadsTopicSuggestion(c)}`;
  }

  const combined = `${block}\n\n${text}`;
  return combined.length <= 280 ? combined : text;
}

function createViralPatternBlock(c) {
  if (c.product.category === "ホテル・旅行") return createTravelViralPatternBlock(c);
  const p = c.product;
  const name = shortName(p.name);
  const truth = c.ownershipVoice.truth;
  const alternatives = c.products.filter((item) => item.id !== p.id);
  const comparison = alternatives[0] ? shortName(alternatives[0].name) : c.style.pairings[0];
  const price = productPriceNumber(p.price);
  const perWear = price ? Math.max(1, Math.round(price / 20)) : null;
  const ranked = c.products.slice(0, 3);
  const blocks = {
    microstory: `今日気になったのは、${name}。${c.empathy.feeling}日に思い出せそうな一着です。`,
    beforeafter: `選ぶ前｜「可愛いけれど、${c.fashionOccasionLabel}で本当に使えるかな」\n選んだ後に目指したいこと｜${c.style.pairings[0]}とすぐ組めて、朝の迷いを一つ減らす。`,
    mistake: `${c.ownership === "considering" ? "通販での失敗を減らすため" : "次に同じ失敗をしないため"}、可愛さだけで決めずに確認したいこと。\n・${c.style.checks[0]}\n・${c.style.checks[1]}\n・手持ちで3コーデ作れるか`,
    comparison: `迷ったのは「${name}」と「${comparison}」。\n今回は${c.fashionOccasionLabel}での${c.fashionPriorityLabel}を軸に比較。私は${c.style.focus}まで想像して選びます。`,
    ranking: `目的別に3候補を並べるなら。\n${ranked.map((item, index) => `${index + 1}｜${shortName(item.name)}｜${index === 0 ? c.fashionPriorityLabel : index === 1 ? c.fashionOccasionLabel : "手持ち服との相性"}`).join("\n")}\n順位より、自分が一番大切にしたい軸で選びます。`,
    checklist: `保存用｜買う前の3チェック\n□ ${c.style.checks[0]}\n□ ${c.style.checks[1]}\n□ 手持ちの靴・バッグと3通り合わせられる`,
    costperwear: perWear
      ? `${p.price}でも、20回着るなら1回あたり約${perWear.toLocaleString("ja-JP")}円。安さだけでなく「本当に20回手が伸びるか」で考えます。`
      : `価格を見る前に「20回着る場面が浮かぶか」を確認。通学・きちんとした日・休日の3場面で使えそうなら候補に残します。`,
    unpopular: `少しだけ逆のことを言うと、可愛いだけでは選びません。${c.style.focus}まで想像できるものの方が、結局たくさん使えます。`,
    commentreply: `「${name}、どう合わせる？」と聞かれたら。\nまずは${c.style.pairings[0]}、甘さを抑えたい日は${c.style.pairings[2]}を合わせます。`,
  };
  return blocks[c.viralPattern] ? `${truth}\n${blocks[c.viralPattern]}` : truth;
}

function createTravelViralPatternBlock(c) {
  const name = shortName(c.product.name);
  const truth = c.ownershipVoice.truth;
  const alternatives = c.products.filter((item) => item.id !== c.product.id && item.category === "ホテル・旅行");
  const comparison = alternatives[0] ? shortName(alternatives[0].name) : "駅近の別ホテル";
  const blocks = {
    microstory: `次の休日、少しだけ日常を離れたくて見つけたのが「${name}」でした。`,
    beforeafter: `予約前｜写真の可愛さだけで決めそうになる\n予約後に目指したいこと｜アクセス・客室・食事まで確認して、現地で迷わず楽しむ。`,
    mistake: `ホテル選びで後悔を減らす3確認。\n・${c.style.checks[0]}\n・${c.style.checks[1]}\n・${c.style.checks[2]}`,
    comparison: `迷ったのは「${name}」と「${comparison}」。\n非日常感を優先するなら前者、移動の楽さを優先するなら後者で考えます。`,
    ranking: `女子旅の宿候補を選ぶ基準。\n1｜アクセス\n2｜客室と水まわり\n3｜食事・館内設備\n知名度より、今回の旅で大切にしたい順に比べます。`,
    checklist: `保存用｜予約前の3チェック\n□ ${c.style.checks[0]}\n□ ${c.style.checks[1]}\n□ ${c.style.checks[2]}`,
    costperwear: `宿泊料金だけでなく、朝食・温泉・送迎・観光地への移動費まで含めて比較。合計で考えると、納得できるプランが見つけやすいです。`,
    unpopular: `少しだけ逆のことを言うと、ホテルは最安だけでは選びません。移動時間と現地で過ごせる時間まで含めて、旅全体の満足度で考えます。`,
    commentreply: `「${name}、予約前にどこを見る？」と聞かれたら。\n私はまずアクセス、次に客室タイプ、最後に食事とキャンセル条件を確認します。`,
  };
  return `${truth}\n${blocks[c.viralPattern] || blocks.checklist}`;
}

function productPriceNumber(value) {
  const digits = String(value || "").replace(/[^0-9]/g, "");
  const price = Number(digits);
  return Number.isFinite(price) && price > 0 ? price : null;
}

function threadsTopicSuggestion(c) {
  if (c.product.category === "ホテル・旅行") {
    const travelTopics = {
      girls: "話題候補：女子旅",
      solo: "話題候補：ひとり旅",
      couple: "話題候補：記念日旅行",
      family: "話題候補：家族旅行",
      oshi: "話題候補：ライブ遠征",
    };
    return travelTopics[c.travelCompanion] || "話題候補：ホテルステイ";
  }
  const topics = {
    university: "話題候補：大学生コーデ",
    office: "話題候補：通勤コーデ",
    date: "話題候補：デートコーデ",
    budget: "話題候補：プチプラファッション",
    wave: "話題候補：骨格ウェーブ",
  };
  return topics[c.audience] || "話題候補：大人ガーリー";
}

function originalContentDirections(c) {
  if (c.product.category === "ホテル・旅行") {
    const firstVisual = ["owned", "favorite"].includes(c.ownership)
      ? "自分で撮影した客室または旅先の象徴的な一枚"
      : c.ownership === "tried"
        ? "現地で自分が撮影した外観・周辺写真"
        : "自作したアクセス地図・旅程メモ・3条件比較表";
    return `\n\n【オリジナル素材メモ】\n・1枚目：${firstVisual}\n・比較：客室・食事・アクセスの3点\n・正直メモ：予約前は宿泊日、プラン、キャンセル条件を確認\n・公式画像を使う場合は、転載・加工の可否を必ず確認`;
  }
  const ownedShot = ["owned", "favorite"].includes(c.ownership)
    ? "自分で着た全身写真と、素材感が分かる寄り写真"
    : c.ownership === "tried"
      ? "試着時の全身写真と、許可を確認したディテール写真"
      : "手持ち服3点を並べた『合わせるなら』の自分撮り写真";
  return `\n\n【オリジナル素材メモ】\n・1枚目：${ownedShot}\n・比較：${c.style.pairings[0]}と${c.style.pairings[2]}の2通り\n・正直メモ：${c.ownershipVoice.caution}\n・商品画像を使う場合は、転載・加工の可否を必ず確認`;
}

function generateTravelCopy(c) {
  const p = c.product;
  const details = p.details || {};
  const name = shortName(p.name);
  const price = p.price || "料金は宿泊日・プランで変動";
  const disclosure = c.disclosure;
  const location = details.location || "アクセスは予約画面で確認";
  const rating = details.rating ? `評価 ${details.rating}${details.reviewCount ? `・口コミ${details.reviewCount}件` : ""}` : "口コミは宿泊日の新しい順でも確認";
  const hours = [details.checkin ? `IN ${details.checkin}` : "", details.checkout ? `OUT ${details.checkout}` : ""].filter(Boolean).join(" / ") || "チェックイン・アウト時間を確認";
  const priorityNote = travelPriorityNote(c, details);
  const amenityLine = details.amenities?.length ? details.amenities.slice(0, 4).join("・") : "館内設備とアメニティはプラン詳細で確認";

  if (c.platform === "Instagram") {
    return `【表紙】\n${c.travelCompanionLabel}の宿候補\n${name}\n\n【2枚目｜気になった理由】\n${naturalHook(p.hook)}\n今回は「${c.travelPriorityLabel}」を重視して見ています。\n\n【3枚目｜場所と時間】\n${location}\n${hours}\n送迎、最終チェックイン時刻、観光地までの移動も確認。\n\n【4枚目｜客室と設備】\n${amenityLine}\n写真では分かりにくい水まわり、ベッド幅、眺望は口コミでも比較。\n\n【5枚目｜料金と口コミ】\n${price}\n${rating}\n食事・入湯税・追加料金を含む合計で考えます。\n\n【6枚目｜今回の注目点】\n${priorityNote}\n・${c.style.checks[2]}\n・宿泊日と同じ季節の新しい口コミ\n\n【7枚目】\n旅の候補を比べる時に見返せるよう保存\n\n【キャプション】\n${c.ownershipVoice.truth}。\n\n写真の可愛さだけで決めず、${c.travelCompanionLabel}で心地よく過ごせるかまで考えて選びたい宿です。${briefSentence(c)}\n\n${goalCta(c, "Instagram")}\n${disclosure}\n#楽天トラベル #${c.travelCompanionLabel.replace(/[・]/g, "")} #ホテルステイ #週末旅行\n${c.roomLine}`;
  }

  if (c.platform === "Threads") {
    return `${c.ownershipVoice.truth}。\n\n次の${c.travelCompanionLabel}で気になっている「${name}」。\n${naturalHook(p.hook)}ところに惹かれました。\n\n${location}\n${rating}\n\n今回は${c.travelPriorityLabel}を重視。\n${priorityNote}\n\n皆さんは宿を選ぶ時、立地・客室・食事のどれを先に見ますか？\n\n${disclosure}\n${c.roomLine}`;
  }

  return `${c.travelCompanionLabel}の宿候補｜${name}\n\n${location}\n${price}\n${rating}\n\n${c.travelPriorityLabel}重視で確認\n・${priorityNote}\n・${hours}\n・キャンセル条件\n\n料金・空室は日程で変わるため最新プランを確認。\n${disclosure}\n${c.roomLine}`;
}

function travelPriorityNote(c, details) {
  const notes = {
    access: details.location ? `${details.location}から観光・会場への移動時間を確認` : "最寄り駅、送迎、観光地までの移動時間を確認",
    room: "客室の広さ、ベッド、水まわり、眺望をプラン写真と口コミで確認",
    food: "食事の有無、提供時間、朝食会場、アレルギー対応を確認",
    spa: "大浴場・温泉の利用時間、男女入替、客室からの動線を確認",
    cost: "税・食事・交通費まで含む旅行全体の合計で比較",
  };
  return notes[c.travelPriority] || notes.access;
}

function generatePremiumInstagram(c) {
  if (c.angle === "女子大生あるある") return generateRelatableCarousel(c);
  if (c.angle === "12秒リール") return generateReel(c);
  if (c.angle === "季節の3選カルーセル") return generateThreePickCarousel(c);
  if (c.angle === "着回し保存版") return generateStylingCarousel(c);
  if (c.angle === "失敗しない選び方") return generateBuyingGuide(c);
  if (c.angle === "本音レビュー") return generateHonestReview(c);
  if (c.angle === "1週間コーデ") return generateWeekCarousel(c);
  if (c.angle === "予算別比較") return generateBudgetCarousel(c);
  return generateDeepDiveCarousel(c);
}

function generateHonestReview(c) {
  const p = c.product;
  return `${c.disclosure}

【表紙】
可愛いだけで決めない
${shortName(p.name)}を本音で検討

【2枚目｜最初に惹かれた点】
${naturalHook(p.hook)}ところ。
${c.style.focus}を整えやすそうです。

【3枚目｜良さそうなところ】
・${c.style.pairings[0]}と合わせやすい
・${itemUseCase(p.category, c.audience)}
・${p.price ? `${p.price}の候補として見やすい` : "価格を比べて検討しやすい"}

【4枚目｜少し気になるところ】
・${c.style.checks[0]}
・${c.style.checks[1]}
・写真と実物の色差

【5枚目｜向いていそうな人】
${c.empathy.wish}人。
手持ちの${c.style.pairings[1]}をよく使う人。

【6枚目｜見送ってもよい人】
似た役割の服をすでに持っている人。
サイズ表やレビューに不安が残る人。

【7枚目｜結論】
一目惚れだけで急がず、手持ち3コーデを作れたら候補に。
${goalCta(c, "Instagram")}

【キャプション】
気になるところも含めて、買う前の検討メモをまとめました。
「可愛いから欲しい」と「本当に着るかな」の間で迷う時に、一緒に考えるような投稿になればうれしいです。

${c.disclosure}
${instagramHashtags(c)}
${c.roomLine}`;
}

function generateWeekCarousel(c) {
  const p = c.product;
  const days = [
    ["月", "少しきちんと始めたい日", c.style.pairings[1]],
    ["火", "授業や仕事に集中したい日", c.style.pairings[2]],
    ["水", "気分を立て直したい日", c.style.pairings[0]],
    ["木", "予定が読めない日", "黒小物とシンプルな靴"],
    ["金", "少しだけ華やかにしたい日", "華奢なアクセサリーと小さめバッグ"],
  ];
  return `【表紙】
${shortName(p.name)}を主役に
平日5日コーデ

${days.map(([day, mood, pairing], index) => `【${index + 2}枚目｜${day}曜日】
${mood}
合わせ方: ${pairing}
ポイント: 甘さを一か所に絞って、朝迷いにくく。`).join("\n\n")}

【7枚目】
服を増やす前に、5日分使えるか考える。
${goalCta(c, "Instagram")}

【キャプション】
新しい服を選ぶ時、「特別な日に着たい」だけでなく、普通の平日に何回頼れそうかを考えます。
${shortName(p.name)}なら、${naturalHook(p.hook)}ので曜日ごとに雰囲気を変えやすそうです。

${c.disclosure}
${instagramHashtags(c)}
${c.roomLine}`;
}

function generateBudgetCarousel(c) {
  const items = c.products.slice(0, 3);
  return `【表紙】
予算だけで決めない
楽天ROOM候補3つを比較

${items.map((item, index) => `【${index + 2}枚目｜候補${index + 1}】
${shortName(item.name)}
価格: ${item.price || "商品ページで確認"}
魅力: ${naturalHook(item.hook)}
確認: ${(categoryStyles[item.category] || categoryStyles.トップス).checks[0]}`).join("\n\n")}

【5枚目｜安さ以外の基準】
・手持ち服と3コーデ作れるか
・来月も着たいと思えるか
・お手入れの負担が大きくないか

【6枚目｜私なら】
一番安いものではなく、1回あたりの出番が多そうなものを選びます。

【7枚目】
迷っている間に見返せるように保存

【キャプション】
予算は大切。でも、安かったのに着なかった服がいちばんもったいない気がしています。
価格と一緒に「何回着られそうか」まで見て比べました。

${c.disclosure}
${instagramHashtags(c)}
${c.roomLine}`;
}

function generateThreePickCarousel(c) {
  const items = c.products.slice(0, 3);
  const title = pick([
    `${c.seasonLabel}の甘めきれいめ 失敗しない3選`,
    `大学にもお出かけにも使える ${c.seasonLabel}服3選`,
    `楽天で見つけた 大人可愛い高見え3選`,
  ], c.seed);
  return `${c.disclosure}

【表紙】
${title}
小さく: ${c.audienceLabel}向け

【2枚目｜選定基準】
可愛いだけでなく、手持ち服に3通り以上合わせやすいものを選びました。
見るポイントは「${c.style.focus}」です。

${items.map((item, index) => `【${index + 3}枚目｜${index + 1}位】
${item.name}
${naturalHook(item.hook)}
価格: ${item.price || "商品ページで確認"}
向いている日: ${itemUseCase(item.category, c.audience)}`).join("\n\n")}

【6枚目｜迷った時の選び方】
・華やかさ重視 → ${items[0]?.name || c.product.name}
・着回し重視 → ${items[1]?.name || c.product.name}
・コーデの変化重視 → ${items[2]?.name || c.product.name}

【7枚目｜CTA】
${goalCta(c, "Instagram")}
紹介したものはプロフィールの楽天ROOMへ

【キャプション】
${c.seasonLabel}のお買い物候補を、${c.audienceLabel}目線で3つに絞りました。
今回は「可愛いけれど、頑張りすぎて見えないこと」と「普段の服に合わせやすいこと」を重視しています。${briefSentence(c)}

皆さんなら1・2・3のどれを選びますか？

${c.disclosure}
${instagramHashtags(c)}
${c.roomLine}`;
}

function generateDeepDiveCarousel(c) {
  const p = c.product;
  return `${c.disclosure}

【表紙】
${pick(["楽天で見つけた、ちゃんと高見えする候補", "大人ガーリー派が気になる一着", "可愛いだけで終わらない楽天服"], c.seed)}
${shortName(p.name)}

【2枚目｜ひとことで】
${naturalHook(p.hook)}
${p.price ? `${p.price}で探している方の候補に。` : "価格は商品ページで確認できます。"}

【3枚目｜ここが良い】
・${c.style.focus}
・${c.style.pairings[0]}と合わせやすい
・甘さを残しつつ、きちんと見せやすい

【4枚目｜買う前に見る】
・${c.style.checks[0]}
・${c.style.checks[1]}
・${c.style.checks[2]}

【5枚目｜着るなら】
大学・通勤: ${c.style.pairings[1]}で端正に
休日: ${c.style.pairings[2]}で力を抜く
デート: 小物を華奢にして可愛さを残す

【6枚目｜正直メモ】
オンライン購入なので、サイズ表とレビュー確認は必須。
「手持ちの3コーデに合うか」を考えてから選ぶのがおすすめです。

【7枚目｜CTA】
${goalCta(c, "Instagram")}
商品はプロフィールの楽天ROOMにまとめています

【キャプション】
${shortName(p.name)}を、見た目だけでなく着回しやすさまで考えてチェックしました。
${toneSentence(c, `${naturalHook(p.hook)}ので、${c.audienceLabel}の更新候補に入れやすそうです。`)}${briefSentence(c)}

買う前に確認したい点も載せたので、あとで見返せるように保存していただけたらうれしいです。

${c.disclosure}
${instagramHashtags(c)}
${c.roomLine}`;
}

function generateReel(c) {
  const p = c.product;
  return `${c.disclosure}

【12秒リール設計】
0.0–1.5秒｜完成コーデを先に見せる
テロップ: ${pick(["楽天で見つけた大人可愛い服", "この高見え候補、見てほしい", `${c.seasonLabel}コーデを1点で更新`], c.seed)}

1.5–4.0秒｜${c.style.shots[0]}
テロップ: ${shortName(p.name)}

4.0–6.5秒｜${c.style.shots[1]}
テロップ: ${trimText(naturalHook(p.hook), 28)}

6.5–9.5秒｜${c.style.shots[2]}
テロップ: ${c.style.pairings[0]}なら上品 / ${c.style.pairings[2]}なら休日向け

9.5–12.0秒｜完成コーデ + ROOM画面
テロップ: ${trimText(goalCta(c, "Instagram"), 24)}

【撮影メモ】
・最初の1秒は静止せず、服かカメラを動かす
・全身 → 寄り → 全身の順で変化を作る
・商品名は長いので画面では短く表示

【キャプション】
今日の可愛い研究は、${shortName(p.name)}。
${naturalHook(p.hook)}ところに惹かれました。${briefSentence(c)}

合わせるなら、きれいめの日は${c.style.pairings[0]}、少し力を抜くなら${c.style.pairings[2]}が良さそう。
気になる方は保存して、プロフィールの楽天ROOMから見てみてください。

${c.disclosure}
${instagramHashtags(c)}
${c.roomLine}`;
}

function generateStylingCarousel(c) {
  const p = c.product;
  return `${c.disclosure}

【表紙】
${shortName(p.name)}
予定別・着回し4パターン

【2枚目｜授業・通学】
${c.style.pairings[2]} + 大きめバッグ
座って過ごす時間と荷物量まで考えた、頑張りすぎない組み合わせ。

【3枚目｜きちんとした日】
${c.style.pairings[1]} + 直線的な小物
先生や先輩に会う日にも使いやすい、甘さ控えめのまとめ方。

【4枚目｜友達とカフェ】
${c.style.pairings[0]} + 淡色小物
写真に残った時もやわらかく見える大人ガーリー。

【5枚目｜デート】
華奢なアクセサリー + 小さめバッグ
可愛さは足しすぎず、ひとつのディテールを主役に。

【6枚目｜買う前チェック】
${c.style.checks.map((item) => `・${item}`).join("\n")}

【7枚目】
${goalCta(c, "Instagram")}
商品はプロフィールの楽天ROOMへ

【キャプション】
一目惚れした服ほど、「どこへ着ていくか」を4つ考えてから選ぶようにしています。
${shortName(p.name)}は、${naturalHook(p.hook)}ので予定に合わせて雰囲気を変えやすそうです。${briefSentence(c)}

${c.disclosure}
${instagramHashtags(c)}
${c.roomLine}`;
}

function generateBuyingGuide(c) {
  return `【表紙】
楽天服で失敗を減らす
${c.product.category}の確認ポイント5つ

【2枚目】サイズ表は「いつものM」だけで決めない
手持ちの似た服を平置きで測り、数字で比べます。

【3枚目】商品写真よりレビュー写真を見る
色、厚み、シルエットの現実に近い情報を確認。

【4枚目】${c.style.checks[0]}を確認
可愛さだけでなく、実際に一日使う場面を想像します。

【5枚目】手持ち服との3コーデを作る
候補: ${c.style.pairings.join(" / ")}

【6枚目】今回の候補
${c.product.name}
${naturalHook(c.product.hook)}

【7枚目】
${goalCta(c, "Instagram")}

【キャプション】
通販で服を選ぶ時に、私が必ず見るポイントをまとめました。
可愛い気持ちは大事にしつつ、届いてから困らないように一呼吸置くためのチェックリストです。${briefSentence(c)}

#楽天購入品候補 #通販コーデ #大人ガーリー #甘めきれいめ #ファッション研究`;
}

function generateRelatableCarousel(c) {
  const situations = relatableSituations(c.season, c.seed);
  return `【表紙】
礼儀正しくいたい女子大生の
${c.seasonLabel}ファッションあるある

${situations.map((text, index) => `【${index + 2}枚目】\n${text}`).join("\n\n")}

【7枚目】
ひとつでも共感したら保存
皆さんの「あるある」もコメントで教えてください

【キャプション】
きちんと見せたい。でも、自分の可愛いも忘れたくない。
毎朝その間で少しだけ悩んでいる人へ。${briefSentence(c)}

同じ気持ちの方がいたら、そっと教えていただけたらうれしいです。

#女子大生コーデ #ファッションあるある #通学コーデ #大人ガーリー #甘めきれいめ`;
}

function generatePremiumThreads(c) {
  const p = c.product;
  if (c.angle === "小さな失敗談") {
    return `この前、可愛いだけで選んだ服が、手持ちのバッグにも靴にも合わなくて少し反省しました。

それからは、買う前に最低3コーデ考えるようにしています。
${shortName(p.name)}なら、${c.style.pairings[0]}と${c.style.pairings[2]}までは浮かぶ。

完璧な買い物は難しいけれど、失敗を少しずつ減らせたら十分ですよね。`;
  }
  if (c.angle === "朝の支度") {
    return `朝、服が決まらない時って、服が足りないというより「今日どう見られたいか」が決まっていない時なのかもしれません。

今日は、きちんと見せたいけれど少し可愛くいたい日。
そんな日に${shortName(p.name)}と${c.style.pairings[1]}を合わせたいです。

皆さんは、朝のコーデを何から決めますか？`;
  }
  if (c.angle === "二択で相談") {
    return `${shortName(p.name)}に合わせるなら、どちらが好きですか？

A｜${c.style.pairings[0]}で大人ガーリー
B｜${c.style.pairings[2]}で少し力を抜く

私は今日は${pick(["A", "B"], c.seed)}寄り。でも予定によって迷います。
よかったらAかBで教えてください。`;
  }
  if (c.angle === "本音レビュー") {
    return `正直に言うと、${shortName(p.name)}は可愛いだけで即決せず、${c.style.checks[0]}を確認してから選びたいです。

惹かれたのは、${naturalHook(p.hook)}ところ。
少し気になるのは、写真だけではサイズ感が分かりにくいこと。

「欲しい」と「ちゃんと着る」の間で、一緒に考えられる投稿を増やしたいです。

${c.disclosure}
${c.roomLine}`;
  }
  if (c.angle === "女子大生あるある" || c.angle === "ファッション小話") {
    return relatableSituations(c.season, c.seed).map((text, index) => `${index + 1}. ${toneSentence(c, text)}`).join("\n\n");
  }
  if (c.angle === "1日5本セット") {
    return `【朝 8:10｜気分】
${pick(["朝、服が決まると一日の機嫌が少し整う。", "大学へ行くだけの日ほど、頑張りすぎない可愛さが難しい。", `${c.seasonLabel}の朝は、気温より服の正解が読めない。`], c.seed)}

【昼 12:20｜発見】
今日気になったのは${shortName(p.name)}。
${naturalHook(p.hook)}ところが、普段使いしやすそうです。

【夕方 17:30｜役立ち】
${p.category}を通販で見る時は、${c.style.checks[0]}と${c.style.checks[1]}を先に確認しています。
可愛い気持ちで押し切る前の、小さな冷静タイム。

【夜 20:30｜会話】
${c.style.pairings[0]}と${c.style.pairings[2]}、合わせるならどちらが好きですか？
私は今日は${pick(c.style.pairings, c.seed + 2)}の気分です。

【ROOM 22:00｜導線】
今日見つけた大人可愛い候補を楽天ROOMにまとめました。
${c.disclosure}
${c.roomLine}`;
  }
  if (c.angle === "骨格ウェーブ目線") {
    return `【Threads短文 4本】

1. ${shortName(p.name)}、骨格ウェーブを意識するなら「上半身の重心」と「ウエスト位置」を見て選びたいです。

2. ${naturalHook(p.hook)}ところは魅力。ただ、体型の見え方には個人差があるので、サイズ表と着用写真はしっかり確認。

3. 合わせるなら${c.style.pairings[0]}。甘さを足すより、全体の重心を整える感覚がよさそうです。

4. ${c.disclosure}\n${c.roomLine}`;
  }
  if (c.angle === "ROOM更新メモ") {
    return `ROOM更新しました。

今日の主役は${shortName(p.name)}。
選んだ理由は、${naturalHook(p.hook)}から。

一緒に見たい候補
・${c.products[1]?.name || c.style.pairings[0]}
・${c.products[2]?.name || c.style.pairings[1]}

ただ可愛いだけでなく、${c.style.checks[0]}も確認してから選びたいです。

${c.disclosure}
${c.roomLine}`;
  }
  return `今日の可愛い発掘は、${shortName(p.name)}。

${naturalHook(p.hook)}ところに目が止まりました。
合わせるなら${c.style.pairings[0]}で上品に、${c.style.pairings[2]}で少し力を抜きたいです。${briefSentence(c)}

${goalCta(c, "Threads")}
${c.disclosure}
${c.roomLine}`;
}

function generatePremiumX(c) {
  const p = c.product;
  if (c.angle === "女子大生あるある") {
    return `${pick(relatableSituations(c.season, c.seed), c.seed)}\n\n同じ人いますか？\n\n#女子大生コーデ #ファッションあるある`;
  }
  if (c.angle === "2商品比較") {
    const second = c.products[1] || p;
    if (!c.products[1] || second.id === p.id) {
      return `${shortName(p.name)}を買う前の3確認。

1. ${c.style.checks[0]}
2. ${c.style.checks[1]}
3. 手持ち服と3コーデ作れるか

比較候補が少ない時ほど、主役商品の使い道を先に決めたい。

${c.disclosure}
${c.roomLine}`;
    }
    return `楽天ROOM候補を比較。

A｜${shortName(p.name)}
${naturalHook(p.hook)}。${p.price || "価格は商品ページで確認"}。

B｜${shortName(second.name)}
${naturalHook(second.hook)}。${second.price || "価格は商品ページで確認"}。

華やかさならA、着回しならB。私は${pick(["A", "B"], c.seed)}が気になります。

${c.disclosure}
${c.roomLine}`;
  }
  if (c.angle === "ランキング") {
    if (c.products.length < 2) {
      return `${shortName(p.name)}、ランキングにするより買う前チェック向き。

・${naturalHook(p.hook)}
・${c.style.checks[0]}
・${c.style.checks[1]}

候補が少ない時は、順位より「本当に着る場面」が大事。

${c.disclosure}
${c.roomLine}`;
    }
    return `今週の大人ガーリー候補3選

1. ${shortName(c.products[0]?.name)}
2. ${shortName(c.products[1]?.name || p.name)}
3. ${shortName(c.products[2]?.name || p.name)}

基準は「普段着に混ぜやすい」「${c.style.checks[0]}を確認しやすい」「甘すぎない」。

詳細は楽天ROOMへ。
${c.disclosure}
${c.roomLine}`;
  }
  if (c.angle === "セール速報") {
    return `セールで見るなら、${shortName(p.name)}。

・${naturalHook(p.hook)}
・${p.price || "価格は商品ページで確認"}
・買う前に${c.style.checks[0]}を確認

価格と在庫は変わるので、気になる方は商品ページで最新情報を見てください。

${c.disclosure}
${c.roomLine}`;
  }
  if (c.angle === "買う前チェック") {
    return `${shortName(p.name)}を買う前の3確認。

1. ${c.style.checks[0]}
2. ${c.style.checks[1]}
3. 手持ち服と3コーデ作れるか

可愛い気持ちを大切にしつつ、届いた後も喜べる選び方をしたい。

${c.disclosure}
${c.roomLine}`;
  }
  if (c.angle === "予算別3選") {
    return `予算と着回しで選ぶROOM候補。

${c.products.slice(0, 3).map((item, index) => `${index + 1}. ${shortName(item.name)}｜${item.price || "価格確認"}`).join("\n")}

安さより「何回使えそうか」で比べたいです。

${c.disclosure}
${c.roomLine}`;
  }
  if (c.angle === "二択で相談") {
    return `${shortName(p.name)}、合わせるならどちら？

A ${c.style.pairings[0]}で甘めに
B ${c.style.pairings[2]}で力を抜く

私は${pick(["A", "B"], c.seed)}が気になる。皆さんは？

${c.disclosure}`;
  }
  return `${shortName(p.name)}の着回し案。

通学｜${c.style.pairings[2]}
きちんとした日｜${c.style.pairings[1]}
休日｜${c.style.pairings[0]}

買う前に3コーデ作れたら、出番は多そうです。${briefSentence(c)}

${c.disclosure}
${c.roomLine}`;
}

function weaveEmpathy(text, c) {
  const lead = createEmpathyLead(c);
  const bridge = createEmpathyBridge(c);
  if (c.platform === "Instagram") {
    if (text.includes("【キャプション】")) {
      return text.replace("【キャプション】", `【キャプション】\n${lead}\n\n${bridge}`);
    }
    return `${text}\n\n【投稿文の冒頭候補】\n${lead}\n${bridge}`;
  }
  if (c.platform === "Threads") {
    if (/^【/.test(text)) return text;
    return `${lead}\n\n${bridge}\n\n${text}`;
  }
  const combined = `${lead}\n\n${text}`;
  return combined.length <= 280 ? combined : text;
}

function createEmpathyLead(c) {
  if (c.isTravel) return createTravelEmpathyLead(c);
  return createFashionEmpathyLead(c);
}

function createFashionEmpathyLead(c) {
  const feeling = c.empathy.feeling;
  const occasionThoughts = {
    campus: "大学へ行くだけの日ほど、頑張りすぎずちゃんと可愛い服が難しいです。",
    office: "きちんと見せたい日ほど、自分らしい可愛さをどこまで残すか迷います。",
    date: "可愛くしたい日ほど、服が気になって落ち着かないのは避けたいです。",
    oshi: "写真には可愛く残したい。でも長時間でも疲れない服でいたいです。",
    weekend: "近所のお出かけでも、少しだけ気分が上がる服を選びたいです。",
    seminar: "発表の日は、目立ちすぎず、でもちゃんと印象に残る服でいたいです。",
    library: "自習の日ほど楽ちんに寄せたいけれど、だらしなく見えるのは避けたいです。",
    presentation: "面談やプレゼンの日は、可愛さより先に信頼感を整えたくなります。",
    internship: "説明会やインターンの日は、浮かないきちんと感と自分らしさの境目で迷います。",
    afterWork: "仕事帰りに予定がある日は、朝から夜まで崩れない可愛さが欲しいです。",
    dinner: "夜ごはんの日は、座った時まできれいに見える服を選びたくなります。",
    museum: "美術館の日は、静かな場所になじむ上品さと写真に残る可愛さを両方欲しくなります。",
    brunch: "ホテルカフェやブランチの日は、朝から頑張りすぎない華やかさがちょうどいいです。",
    shopping: "ショッピングの日は、歩けることと試着しやすさまで考えて服を選びます。",
    movie: "映画館の日は、座りっぱなしでも苦しくなくて、隣で見ても可愛い服がいいです。",
    picnic: "公園の日は、動きやすさに寄せすぎると可愛さが消えがちで迷います。",
    travel: "旅行の街歩きは、写真に残る可愛さと一日歩ける安心感を両方見たいです。",
    airport: "移動日は楽ちんにしたいけれど、到着してすぐ写真を撮れる服だと嬉しいです。",
    resort: "リゾートの日は、抜け感を出したいのにラフすぎると不安になります。",
    hotelLunch: "ホテルランチの日は、甘さを残しながらきちんと見える服が頼れます。",
    weddingGuest: "お呼ばれの日は、華やかさと品のよさのちょうどいい場所を探したくなります。",
    familyMeet: "家族や親戚に会う日は、可愛いけれど清潔感もある服が一番落ち着きます。",
    girlsNight: "女子会の日は、少しだけ盛りたいけれど頑張りすぎには見せたくないです。",
    themePark: "テーマパークの日は、写真も歩きやすさも妥協したくないです。",
    concert: "ライブや遠征の日は、可愛さ、動きやすさ、荷物の持ちやすさまで大事です。",
    photoDay: "写真を撮る日は、近くで見ても全身で見ても可愛いバランスにしたいです。",
    rainyCommute: "雨の日は気分が下がりやすいから、濡れても崩れにくい可愛さが助かります。",
    hotDay: "暑い日の外出は、涼しさだけでなく、きちんと見える一枚があると安心です。",
    coldOffice: "冷房が強い日は、羽織っても脱いでも可愛いバランスが欲しくなります。",
    oneMile: "近所カフェの日ほど、手抜きに見えない楽ちん服がうれしいです。",
  };
  const hooks = {
    scene: [
      occasionThoughts[c.fashionOccasion],
      `${c.fashionOccasionLabel}の予定まであと少しなのに、まだ鏡の前で迷っている朝。`,
      `${c.seasonLabel}の朝、可愛さと過ごしやすさの間で手が止まります。`,
    ],
    confession: [
      `正直、${feeling}ことがあります。`,
      `可愛い服は好き。でも、選ぶ時はいつも少し慎重になります。`,
      `私も「これで大丈夫かな」と鏡を何度も見てしまう側です。`,
    ],
    question: [
      `「ちゃんと可愛い」のちょうどいいところ、難しくないですか？`,
      `好きな服なのに、着て出かける直前に不安になることはありませんか？`,
      `買う時は可愛かったのに、合わせ方で迷った経験はありませんか？`,
    ],
    contrarian: [
      `服が足りないのではなく、安心して頼れる組み合わせが足りないのかもしれません。`,
      `高見えするかどうかは、値段より「無理なく着られるか」で決まる気がします。`,
      `可愛く見せたい日ほど、足し算より一つ引く方がうまくいくことがあります。`,
    ],
    specific: [
      `${c.fashionOccasionLabel}を含む3コーデが浮かぶか、買う前に確認します。`,
      `朝の着替えを1回減らしたくて、合わせ方を先に3つ考えます。`,
      `${c.fashionConcernLabel}を見ると、通販でも少し落ち着いて選べます。`,
    ],
    whisper: [
      `同じように迷う方へ、そっと共有したい候補です。`,
      `今日は、無理に背伸びしなくても可愛くいられそうなものを。`,
      `頑張る日の服ではなく、自然に頼れる服を探している方へ。`,
    ],
  };
  return pickFresh(hooks[c.hookType], c.seed + generationVariant);
}

function createTravelEmpathyLead(c) {
  const priority = c.travelPriorityLabel;
  const hooks = {
    scene: [
      `旅行の日程は決まったのに、ホテルだけがまだ決まらない夜。`,
      `写真を見ているだけで、もう少し旅が始まったような気持ちになります。`,
      `帰りの電車を気にせず、旅先でゆっくり過ごしたい日に。`,
    ],
    confession: [
      `正直、ホテルは写真の可愛さだけで選びそうになります。`,
      `宿選びでは、口コミを読みすぎて余計に迷うことがあります。`,
      `せっかくの${c.travelCompanionLabel}だから、失敗したくない気持ちがあります。`,
    ],
    question: [
      `ホテル選び、立地と客室ならどちらを優先しますか？`,
      `宿泊料金だけで決めて、現地の移動で疲れた経験はありませんか？`,
      `${c.travelCompanionLabel}の宿選びで、一番大切にしていることは何ですか？`,
    ],
    contrarian: [
      `最安の宿より、旅先で自由に使える時間が増える宿を選びたいです。`,
      `豪華さより、今回の旅にちょうどいいことの方が大切かもしれません。`,
      `口コミ点数だけでは、私たちの旅に合うかまでは分かりません。`,
    ],
    specific: [
      `予約前に3つだけ、アクセス・客室・キャンセル条件を確認します。`,
      `${priority}を最初に見ると、宿の候補をかなり絞りやすくなります。`,
      `宿泊料金に朝食と移動費を足すと、本当のコスパが見えやすくなります。`,
    ],
    whisper: [
      `同じように旅の宿で迷っている方へ、そっと共有したい候補です。`,
      `忙しい毎日から少し離れたい時に、思い出してほしい宿です。`,
      `次の休日を楽しみに変えてくれそうな場所を見つけました。`,
    ],
  };
  return pickFresh(hooks[c.hookType], c.seed + generationVariant);
}

function pickFresh(candidates, seed) {
  const recentOpenings = (state.generatorHistory || []).map((item) => item.opening);
  const fresh = candidates.filter((candidate) => !recentOpenings.some((opening) => opening.includes(candidate.slice(0, 24))));
  return pick(fresh.length ? fresh : candidates, seed);
}

function createEmpathyBridge(c) {
  if (c.isTravel) {
    return `今回は${c.travelCompanionLabel}を想定して、${c.travelPriorityLabel}を中心に、予約前に知りたいことを整理しました。`;
  }
  return `今回は${c.fashionOccasionLabel}を想定して、${c.fashionPriorityLabel}と${c.fashionConcernLabel}を中心に見ました。`;
}

function inferEmotion(audience, category, variant) {
  const candidates = {
    auto: ["morning", "confidence", "repeat"],
    university: ["morning", "overdress", "budget", "weather"],
    office: ["morning", "overdress", "repeat", "confidence"],
    date: ["confidence", "body", "overdress"],
    budget: ["budget", "repeat", "morning"],
    wave: ["body", "confidence", "overdress"],
    campusCasual: ["morning", "overdress", "weather"],
    commutingBeginner: ["confidence", "morning", "repeat"],
    sweetClean: ["confidence", "overdress", "repeat"],
    otonaGirly: ["confidence", "overdress", "body"],
    cafeGirls: ["overdress", "confidence", "morning"],
    weekendTrip: ["weather", "repeat", "confidence"],
    petite: ["body", "confidence", "overdress"],
    tall: ["body", "repeat", "confidence"],
    oshi: ["confidence", "overdress", "weather"],
    photoGenic: ["confidence", "body", "overdress"],
    minimal: ["repeat", "budget", "morning"],
    trendWatcher: ["confidence", "repeat", "overdress"],
    saleHunter: ["budget", "repeat", "confidence"],
    rainy: ["weather", "confidence", "morning"],
    hotWeather: ["weather", "overdress", "confidence"],
    coldOffice: ["weather", "repeat", "confidence"],
    roomBeginner: ["budget", "confidence", "repeat"],
  }[audience] || ["morning"];
  if (category === "シューズ") candidates.push("weather");
  if (category === "バッグ") candidates.push("repeat");
  return candidates[Math.abs(variant) % candidates.length];
}

function rememberGeneration(text) {
  state.generatorHistory ||= [];
  state.generatorHistory.unshift({
    at: new Date().toISOString(),
    platform: activePlatform,
    opening: text.split("\n").find(Boolean)?.slice(0, 80) || "",
    excerpt: String(text || "").replace(/\s+/g, " ").slice(0, 500),
  });
  state.generatorHistory = state.generatorHistory.slice(0, 30);
  persistAppStateSafely();
}

function currentSeason() {
  const month = new Date().getMonth() + 1;
  if ([3, 4, 5].includes(month)) return "spring";
  if ([6, 7, 8].includes(month)) return "summer";
  if ([9, 10, 11].includes(month)) return "autumn";
  return "winter";
}

function relatableSituations(season, seed) {
  const common = [
    "友達に会うだけの日ほど、頑張りすぎずちゃんと可愛い服がいちばん難しいです。",
    "可愛いバッグを選んだ日に限って、授業の資料が多いです。",
    "朝は完璧だと思ったコーデも、大学に着く頃には少しだけ不安になります。",
    "シンプルにしようと思ったのに、最後にリボンか華奢なアクセサリーを足したくなります。",
    "先生や先輩に会う日は、いつもの可愛いに少しだけきちんと感を足します。",
  ];
  const seasonal = {
    spring: "春は朝晩の寒暖差のせいで、可愛いより羽織れるかが最終判断になりがちです。",
    summer: "夏は可愛さと涼しさと汗対策を同時に満たす服を探しています。",
    autumn: "秋服が一番可愛いと思うのに、着られる期間はいつも想像より短いです。",
    winter: "冬はコートで全部隠れるのに、コートの中までちゃんと考えてしまいます。",
  };
  return shuffle([...common, seasonal[season]], seed).slice(0, 5);
}

function itemUseCase(category, audience) {
  const map = {
    university: "授業から友達とのカフェまで",
    office: "通勤から仕事後の予定まで",
    date: "昼のカフェから夜の食事まで",
    budget: "少ない買い足しで印象を変えたい日",
    wave: "重心とシルエットを意識したい日",
    campusCasual: "授業の日もきちんと見せたい朝",
    commutingBeginner: "初めての通勤服を整えたい日",
    sweetClean: "甘さを清潔感でまとめたい日",
    otonaGirly: "大人っぽさと可愛さを両立したい日",
    cafeGirls: "友達とのカフェで写真も残したい日",
    weekendTrip: "週末のおでかけで歩きやすさも欲しい日",
    petite: "丈感と重心をすっきり見せたい日",
    tall: "長め丈をきれいに活かしたい日",
    oshi: "推し活やイベントで気分を上げたい日",
    photoGenic: "写真に残る予定がある日",
    minimal: "少ない服で印象を変えたい日",
    trendWatcher: "トレンドを少しだけ足したい日",
    saleHunter: "お得でも失敗したくない日",
    rainy: "雨の日も服で気分を落としたくない日",
    hotWeather: "暑くてもきちんと感を残したい日",
    coldOffice: "冷房対策をしながら可愛くいたい日",
    roomBeginner: "ROOMで買う前に冷静に比べたい日",
  };
  return `${map[audience]}使いやすい${category}`;
}

function naturalHook(hook) {
  return String(hook || "手持ち服に合わせやすそう")
    .replace(/[。．]+$/, "")
    .replace(/ところ$/, "")
    .trim();
}

function toneSentence(c, sentence) {
  if (c.tone === "natural") return sentence.replace(/です。/g, "かも。").replace(/ます。/g, "そう。");
  if (c.tone === "expert") return `研究メモとして見ると、${sentence}`;
  return sentence;
}

function briefSentence(c) {
  return c.brief ? `\n今回は「${c.brief.replace(/[。．]+$/, "")}」も意識しています。` : "";
}

function goalCta(c, platform) {
  if (c.product.category === "ホテル・旅行") {
    const optimizedTravel = {
      reach: "旅の候補を探している方へ、そっと共有してもらえたらうれしいです。",
      save: "宿泊日が決まった時に比較できるよう、保存しておいてください。",
      click: "空室・最新料金・宿泊プランは楽天トラベルのリンクから確認できます。",
      sale: "日程、人数、食事条件を入れて、楽天トラベルで合計料金を確認してください。",
    };
    if (c.optimization !== "balanced") return optimizedTravel[c.optimization];
    const travelMap = {
      save: "次の旅行で比較できるように保存しておいてください。",
      room: "宿泊プランと最新料金は楽天トラベルのリンクから確認できます。",
      reply: "宿選びでは、立地・客室・食事のどれを一番大切にしますか？",
      follow: "女子旅や週末旅行の候補を研究しているので、また見に来てください。",
    };
    return travelMap[c.goal];
  }
  const optimized = {
    reach: platform === "Threads" ? "同じことで迷った方の考えも、丁寧に聞いてみたいです。" : "似た場面で迷う方へ、そっと共有してもらえたらうれしいです。",
    save: platform === "Threads" ? "次の買い物で迷った時に、見返せるよう保存しておいてください。" : "買う前の比較に使えるよう、保存しておいてください。",
    click: "サイズ・価格・在庫は、プロフィールの楽天ROOMから確認できます。",
    sale: "買う前にサイズ表とレビューも確認できるよう、楽天ROOMに商品ページをまとめています。",
  };
  if (c.optimization !== "balanced") return optimized[c.optimization];
  const map = {
    save: platform === "Threads" ? "あとで見返したい方は、この投稿を保存しておいてください。" : "買い物前に見返せるように保存がおすすめです。",
    room: "商品はプロフィールの楽天ROOMにまとめています。",
    reply: "皆さんなら、どんなふうに合わせますか？",
    follow: "大人可愛い候補を毎日研究しているので、また見に来てください。",
  };
  return map[c.goal];
}

function instagramHashtags(c) {
  if (c.product.category === "ホテル・旅行") return "#楽天トラベル #女子旅 #ホテルステイ #週末旅行 #旅行計画";
  const audienceTag = { university: "#大学生コーデ", office: "#通勤コーデ", date: "#デートコーデ", budget: "#高見えコーデ", wave: "#骨格ウェーブコーデ" }[c.audience];
  return `${audienceTag} #大人ガーリー #甘めきれいめ #楽天ROOM #${c.product.category}`;
}

function shortName(value) {
  return trimText(String(value || "商品候補").replace(/【[^】]*】/g, "").trim(), 34);
}

function trimText(value, max) {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

function pick(values, seed) {
  return values[Math.abs(seed) % values.length];
}

function shuffle(values, seed) {
  return [...values].sort((a, b) => hashText(`${a}-${seed}`) - hashText(`${b}-${seed}`));
}

function hashText(value) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) hash = (hash * 31 + value.charCodeAt(index)) | 0;
  return Math.abs(hash);
}

function generateCopy(product, platform, angle) {
  const roomLine = product.url ? `\n\nROOMはこちら\n${product.url}` : "\n\n愛用品はプロフィールのROOMから見られます";
  const disclosure = "※アフィリエイトを含みます";
  const hashtags = "#大人ガーリー #甘めきれいめ #楽天ROOM #高見えコーデ";

  if (platform === "Threads") {
    return generateThreadsCopy(product, angle, disclosure, roomLine);
  }

  if (platform === "X") {
    return generateXCopy(product, angle, disclosure, hashtags, roomLine);
  }

  return generateInstagramCopy(product, angle, disclosure, hashtags, roomLine);
}

function generateThreadsCopy(product, angle, disclosure, roomLine) {
  const products = [product, ...state.products.filter((item) => item.id !== product.id)].slice(0, 3);
  const second = products[1] || product;
  const third = products[2] || product;
  const roomNote = product.url ? `ROOM: ${product.url}` : "詳しくはプロフィールのROOMにまとめます";

  if (angle === "女子大生あるある") {
    return `【Threads短文 5本】

1.
大学に着ていく服、ちゃんと可愛くしたい日ほど電車で座ることまで考えて選びがちです。

2.
「今日はシンプルで行こう」と思ったのに、結局どこかにリボンかフリルを足したくなります。

3.
友達に会うだけの日の服が、いちばん悩みます。
頑張りすぎず、でもちゃんと可愛い、の加減がむずかしいです。

4.
授業の日のバッグ、可愛さだけで選ぶと資料が入らなくて静かに反省します。

5.
雨の日はおしゃれの難易度が急に上がります。
でも、傘と靴まで合った日は少しだけ誇らしいです。`;
  }

  if (angle === "今日の可愛い発掘") {
    return `${disclosure}

【Threads短文 3本】

1.
今日の可愛い発掘。
${product.name}、${product.hook}ところが好き。
甘めきれいめ派の更新候補に入れたい。

2.
この雰囲気で${product.price || "価格帯未設定"}なら、かなり見に行きたい。
可愛い服って、見つけた瞬間にちょっと元気出る。

3.
${roomNote}`;
  }

  if (angle === "骨格ウェーブ寄せ") {
    return `${disclosure}

【Threads短文 4本】

1.
${product.name}、骨格ウェーブ寄せコーデに使いやすそう。
上半身かウエストまわりに可愛いポイントがある服、やっぱり強い。

2.
甘め服を大人っぽく着るなら、黒小物かかっちりバッグを足すのが一番早い。

3.
${product.hook}なら、デート服にも通勤寄せにも振れそう。
こういう服がクローゼットにあると朝ちょっと助かる。

4.
${roomNote}`;
  }

  if (angle === "軽い雑談") {
    return `${disclosure}

【Threads短文 5本】

1.
可愛い服を見てる時間、普通に回復タイム。
今日は${product.name}が気になってる。

2.
大人ガーリーって、甘くするより「甘さをどこで止めるか」が大事な気がする。

3.
渋谷でランチして、そのまま淡色コーデで歩く日を想像して服を選びがち。

4.
${product.hook}って、地味に使いやすいポイント。
買う前にここ見ちゃう。

5.
今日のROOM候補、あとでまとめます。`;
  }

  if (angle === "ROOM更新メモ") {
    return `${disclosure}

【Threads短文 3本】

1.
ROOM更新メモ。
今日は${product.name}を候補に追加。
${product.hook}

2.
一緒に見たい候補
・${second.name}
・${third.name}
甘めきれいめで並べるとかなり可愛い。

3.
${roomNote}`;
  }

  return `${disclosure}

【Threads 1日5本セット】

朝 8:00
今日の可愛い発掘。
${product.name}、${product.hook}ところがかなり好き。

昼 12:30
甘めきれいめって、服単体より「小物で締められるか」が大事。
${product.name}は黒小物と合わせてみたい。

夕方 17:30
このブラウス、骨格ウェーブ寄せコーデに良さそう。
上品だけどちゃんと可愛い、みたいな空気がある。

夜 20:30
今日の候補3つ
1. ${product.name}
2. ${second.name}
3. ${third.name}
どれも大人ガーリー更新枠。

ROOM 22:00
今日見つけた可愛いもの、ROOMにまとめます。
${roomNote}`;
}

function generateInstagramCopy(product, angle, disclosure, hashtags, roomLine) {
  const products = [product, ...state.products.filter((item) => item.id !== product.id)].slice(0, 4);
  const second = products[1] || product;
  const third = products[2] || product;

  if (angle === "女子大生あるある") {
    return `【カルーセル構成】

1枚目 表紙
礼儀正しくいたい女子大生の
ファッションあるある

2枚目
「きちんと感」は欲しいけど
可愛さも少しだけ残したい

3枚目
友達と会う日ほど
頑張りすぎて見えない服を選びたい

4枚目
授業の日はバッグ問題が大きい
可愛いバッグほど資料が入らない

5枚目
雨の日は靴で悩みがち
でも足元まで合うと一日うれしい

6枚目
大人っぽくしたい日ほど
小物で甘さを調整する

7枚目
共感したら保存してね
同じ気持ちの人に届きますように

【キャプション】
毎日ちゃんとしたいけど、可愛いも諦めたくない。
礼儀正しく見える服と、自分の気分が上がる服のあいだで、いつも少し悩んでいます。

同じように感じる方、いますか？

#女子大生コーデ #ファッションあるある #大人ガーリー #甘めきれいめ #通学コーデ`;
  }

  if (angle === "カルーセル3選") {
    return `${disclosure}

【カルーセル構成】

1枚目 表紙
春の甘めきれいめ3選
楽天ROOMで見つけた高見え候補

2枚目
1. ${product.name}
${product.hook}
価格帯: ${product.price || "未設定"}

3枚目
2. ${second.name}
${second.hook}
価格帯: ${second.price || "未設定"}

4枚目
3. ${third.name}
${third.hook}
価格帯: ${third.price || "未設定"}

5枚目
選ぶコツ
・甘め服は黒小物で締める
・淡色は素材感で高見えを狙う
・通勤にも使うなら装飾は控えめに

6枚目
あとで見返せるように保存してね
愛用品はプロフィールのROOMにまとめています

【キャプション】
春に着たい甘めきれいめアイテムを3つ選びました。
可愛いだけで終わらず、普段のコーデに混ぜやすいものを中心にしています。

${hashtags}${roomLine}`;
  }

  if (angle === "楽天で買える高見え") {
    return `${disclosure}

【カルーセル構成】

1枚目 表紙
楽天で買える高見えブラウス
大人ガーリー派が見るべき1枚

2枚目
${product.name}
${product.price || "価格帯未設定"}

3枚目
推しポイント
${product.hook}

4枚目
高見えする理由
・甘さが強すぎない
・きれいめ小物と合わせやすい
・写真映えしやすいディテール

5枚目
合わせ方
・マーメイドスカートで上品に
・デニムで甘さを抜く
・ジャケットで通勤寄せ

6枚目
気になる人は保存
ROOMに載せたらプロフィールから見られます

【キャプション】
楽天で探していたら、甘めきれいめに使いやすそうな高見え候補を発見。
大人ガーリーに寄せたい日にちょうどいい雰囲気です。

${hashtags}${roomLine}`;
  }

  if (angle === "リール台本") {
    return `${disclosure}

【リール台本 12秒】

0-2秒
画面テキスト: 楽天で見つけた高見え服
映像: 商品の全体感を見せる

2-5秒
画面テキスト: ${product.name}
映像: 素材感、袖、シルエットなど寄り

5-8秒
画面テキスト: ${product.hook}
映像: 手持ち服との組み合わせ

8-10秒
画面テキスト: 甘めだけど大人っぽい
映像: 黒小物や淡色バッグと合わせる

10-12秒
画面テキスト: 保存してROOMで見返してね
映像: コーデ完成カット

【キャプション】
今日の可愛い発掘は、${product.name}。
${product.hook}ところが推しです。

${hashtags}${roomLine}`;
  }

  if (angle === "着回し保存版") {
    return `${disclosure}

【カルーセル構成】

1枚目 表紙
${product.name}
着回し保存版

2枚目
通勤コーデ
ジャケット + きれいめバッグで甘さを調整

3枚目
週末コーデ
淡色バッグ + フレア系ボトムで大人ガーリーに

4枚目
カフェコーデ
白、ベージュ、ピンク系でやわらかく

5枚目
甘すぎ防止
黒小物、シンプル靴、直線的なバッグを足す

6枚目
保存ポイント
買う前に「手持ち3コーデ」に合わせられるか確認

【キャプション】
${product.name}を買うなら、可愛いだけじゃなく着回せるかも大事。
${product.hook}ので、甘めきれいめ派の更新候補に入れたいです。

${hashtags}${roomLine}`;
  }

  return `${disclosure}

【カルーセル構成】

1枚目 表紙
楽天服で失敗しない選び方
甘めきれいめ編

2枚目
1. 写真だけで決めない
レビュー、素材、サイズ表を見る

3枚目
2. 甘さは1点まで
フリル、リボン、レースを重ねすぎない

4枚目
3. 小物で大人っぽくする
黒、シルバー、かっちりバッグが便利

5枚目
4. 今回の候補
${product.name}
${product.hook}

6枚目
保存して買い物前に見返してね
候補はプロフィールのROOMにまとめます

【キャプション】
楽天で服を探すとき、可愛いだけで選ぶと着回しに迷いがち。
甘めきれいめ派は「甘さを足す場所」と「締める場所」を決めると失敗しにくいです。

${hashtags}${roomLine}`;
}

function generateXCopy(product, angle, disclosure, hashtags, roomLine) {
  const products = [product, ...state.products.filter((item) => item.id !== product.id)].slice(0, 4);
  const second = products[1] || product;
  const third = products[2] || product;

  if (angle === "女子大生あるある") {
    return `礼儀正しく見えたい女子大生のファッションあるある。

ちゃんとして見せたい日は、結局「甘さ控えめの可愛い」に落ち着きがち。
派手すぎず、でも地味すぎず、友達に会っても少し気分が上がる服がちょうどいい。

#ファッションあるある #女子大生コーデ #大人ガーリー`;
  }

  if (angle === "比較") {
    return `${disclosure}

甘めきれいめで迷うなら、この2つ。

A. ${product.name}
→ ${product.hook}

B. ${second.name}
→ ${second.hook}

可愛さ重視ならA、着回し重視ならBが使いやすそう。
価格帯はAが${product.price || "未設定"}、Bが${second.price || "未設定"}。

${hashtags}${roomLine}`;
  }

  if (angle === "ランキング") {
    return `${disclosure}

今週のROOM候補ランキング

1位 ${product.name}
${product.hook}

2位 ${second.name}
${second.hook}

3位 ${third.name}
${third.hook}

大人ガーリーを更新したい人は、まず1位から見るのがよさそう。

${hashtags}${roomLine}`;
  }

  if (angle === "セール速報") {
    return `${disclosure}

セールで見るならこれ。
${product.name}

推しポイント
・${product.hook}
・${product.price || "価格帯未設定"}で狙いやすい
・甘めだけど普段コーデに混ぜやすい

在庫と価格は変わりやすいので、気になる人は早めにチェック。

${hashtags}${roomLine}`;
  }

  return `${disclosure}

${product.name}の着回し案

月: 黒小物で甘さを締める
水: 白、ベージュ系でやわらかく
金: ジャケット合わせできれいめに
週末: 淡色バッグで大人ガーリー全開

${product.hook}から、1点投入でも雰囲気を変えやすい。

${hashtags}${roomLine}`;
}

function renderChecks(text) {
  const commercial = /ROOM|楽天|商品|価格|セール|アフィリエイト/.test(text);
  const platformLengthOk = activePlatform === "X"
    ? text.length <= 280
    : activePlatform === "Instagram"
      ? text.length <= 2200
      : text.split(/\n\n+/).every((block) => block.length <= 500);
  const hasSpecificity = /価格|料金|アクセス|客室|食事|キャンセル|チェックイン|サイズ|素材|着丈|ウエスト|インナー|バッグ|パンツ|スカート|レビュー|[0-9]枚目/.test(text);
  const hasCta = /保存|コメント|教えて|ROOM|見返|フォロー|どちら|どれ/.test(text);
  const hasHook = text.trim().split("\n").filter(Boolean)[0]?.length <= 34;
  const hasEmpathy = /迷|不安|気持ち|うれしい|恥ずかしい|安心|自信|悩|わか|同じ|一緒/.test(text);
  const hasConversationSpace = /ですか|ますか|教えて|どちら|どれ|皆さん|同じ人|一緒に/.test(text);
  const hasHumanVoice = !/おすすめです。おすすめ|かなり優秀|絶対買い|優勝です。優勝/.test(text);
  const ownership = document.querySelector("#ownershipSelect")?.value || "considering";
  const claimsExperience = /愛用品|愛用して|何度も着ています|何度も着ました|何度も使っています|何度も使いました|買ってよかった|着てみたら|使ってみたら|実際に宿泊|泊まってよかった|宿泊して感じ/.test(text);
  const ownershipHonest = ownership !== "considering" || !claimsExperience;
  const hasSaveableStructure = /チェック|比較|選ぶ前|選んだ後|着回し|3コーデ|1回あたり|保存用|アクセス|客室|キャンセル/.test(text);
  const hasOriginalityPlan = activePlatform !== "Instagram" || /オリジナル素材メモ|自分で着た|手持ち服3点|試着時/.test(text);
  const hasHonestCaveat = /気になる|確認|注意|迷|正直|変わる|個人差|購入前/.test(text);
  const genericBaitOnly = /同じ人いますか[？?]?\s*$/.test(text.trim()) && !/合わせ|サイズ|素材|コーデ|A｜|B｜|どちら/.test(text);
  const selectedProductData = state.products.find((item) => item.id === selectedProduct.value);
  const isFashionPost = selectedProductData?.category !== "ホテル・旅行";
  const hasWearScene = !isFashionPost || /通学|大学|通勤|オフィス|デート|カフェ|推し活|イベント|休日|お出かけ/.test(text);
  const avoidsBodyPromise = !/絶対細見え|着るだけで痩せ|骨格ウェーブ優勝|誰でも華奢見え/.test(text);
  const hasFitCheck = !isFashionPost || /サイズ|着丈|ウエスト|肩|袖|腰|丈|締め付け|透け|素材|レビュー/.test(text);
  const checks = [
    {
      ok: !commercial || /PR|広告|アフィリエイト/.test(text),
      okText: commercial ? "広告・アフィリエイト表記あり" : "広告表記が不要な共感投稿です",
      warnText: "商品導線があるため、広告・アフィリエイト表記を入れてください",
    },
    {
      ok: !/絶対|必ず痩せる|誰でも|100%|最安/.test(text),
      okText: "誇大表現は見当たりません",
      warnText: "絶対・100%・最安などの断定表現を確認してください",
    },
    {
      ok: text.length === 0 || platformLengthOk,
      okText: `${activePlatform}に適した文字量です`,
      warnText: `${activePlatform}向けとして長めです。公開部分を分けてください`,
    },
    {
      ok: text.length === 0 || !/無断転載|公式画像加工/.test(text),
      okText: "権利リスクの高い文言は見当たりません",
      warnText: "画像や素材の権利表記を確認してください",
    },
    {
      ok: text.length === 0 || hasSpecificity,
      okText: "具体的な選び方・合わせ方があります",
      warnText: "具体的な素材、サイズ、合わせ方を1つ加えると強くなります",
    },
    {
      ok: text.length === 0 || hasCta,
      okText: "読者の次の行動が明確です",
      warnText: "保存・返信・ROOMなど次の行動を入れてください",
    },
    {
      ok: text.length === 0 || hasHook,
      okText: "冒頭が短く、内容をつかみやすいです",
      warnText: "最初の一文を34文字以内のフックにすると読みやすくなります",
    },
    {
      ok: text.length === 0 || hasEmpathy,
      okText: "読者の迷いや気持ちに触れています",
      warnText: "読者が感じている迷いを、具体的な一文で受け止めてください",
    },
    {
      ok: text.length === 0 || hasConversationSpace,
      okText: "読者が参加できる余白があります",
      warnText: "答えたくなる問いや、意見を言える余白を加えてください",
    },
    {
      ok: text.length === 0 || hasHumanVoice,
      okText: "定型的な売り文句に寄りすぎていません",
      warnText: "よくある売り文句を減らし、本人の観察や本音へ置き換えてください",
    },
    {
      ok: text.length === 0 || ownershipHonest,
      okText: "購入状況と体験表現が一致しています",
      warnText: "未購入の商品を愛用品・使用体験のように書いていないか確認してください",
    },
    {
      ok: text.length === 0 || hasSaveableStructure,
      okText: "比較・確認項目など保存する理由があります",
      warnText: "比較、3項目、着回しなど後で見返す情報を加えてください",
    },
    {
      ok: text.length === 0 || hasOriginalityPlan,
      okText: activePlatform === "Instagram" ? "自分の写真・観察を入れる設計です" : "媒体に合う独自の視点があります",
      warnText: "Instagramでは、自分で撮った写真や自分だけの観察を入れてください",
    },
    {
      ok: text.length === 0 || hasHonestCaveat,
      okText: "良い点だけでなく、確認点も伝えています",
      warnText: "一つだけ正直な注意点・確認点を添えると信頼されやすくなります",
    },
    {
      ok: text.length === 0 || !genericBaitOnly,
      okText: "会話のきっかけが内容と結びついています",
      warnText: "『同じ人いますか？』だけで終わらず、答えやすい具体的な問いにしてください",
    },
    {
      ok: text.length === 0 || hasWearScene,
      okText: "実際に着る場面が想像できます",
      warnText: "通学・通勤・デートなど、着ていく場面を一つ加えてください",
    },
    {
      ok: text.length === 0 || avoidsBodyPromise,
      okText: "体型効果を断定していません",
      warnText: "『絶対細見え』『骨格優勝』ではなく、確認したシルエットを具体的に書いてください",
    },
    {
      ok: text.length === 0 || hasFitCheck,
      okText: "サイズ・素材・着用感の確認点があります",
      warnText: "通販で失敗しないためのサイズ・素材・着用感を加えてください",
    },
  ];

  checklist.innerHTML = checks
    .map((check) => `<li class="${check.ok ? "ok" : "warn"}">${check.ok ? check.okText : check.warnText}</li>`)
    .join("");
  const passed = checks.filter((check) => check.ok).length;
  const score = text.length ? Math.round((passed / checks.length) * 100) : 0;
  document.querySelector("#qualityScore").textContent = text.length ? `${score}` : "--";
}

function renderCalendar() {
  if (!state.calendar.length) {
    calendarList.innerHTML = `<p class="muted">まだ予定がありません。投稿メーカーから追加できます。</p>`;
    return;
  }

  calendarList.innerHTML = "";
  state.calendar.forEach((item) => {
    const row = document.createElement("div");
    row.className = "calendar-item";
    row.innerHTML = `
      <strong>${escapeHtml(item.date)}${item.time ? `<small>${escapeHtml(item.time)}</small>` : ""}</strong>
      <span class="tag">${escapeHtml(item.platform)}</span>
      <div class="calendar-copy">${escapeHtml(item.copy)}</div>
      <button data-done="${item.id}">${item.done ? "戻す" : "完了"}</button>
    `;
    calendarList.appendChild(row);
  });

  calendarList.querySelectorAll("[data-done]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = state.calendar.find((entry) => entry.id === button.dataset.done);
      item.done = !item.done;
      saveState();
      renderCalendar();
    });
  });
}

function renderMetrics() {
  state.metrics ||= [];
  const views = state.metrics.reduce((sum, item) => sum + Number(item.views || 0), 0);
  const saves = state.metrics.reduce((sum, item) => sum + Number(item.saves || 0), 0);
  const replies = state.metrics.reduce((sum, item) => sum + Number(item.replies || 0), 0);
  const clicks = state.metrics.reduce((sum, item) => sum + Number(item.clicks || 0), 0);
  const sales = state.metrics.reduce((sum, item) => sum + Number(item.sales || 0), 0);
  const conversion = clicks ? `${((sales / clicks) * 100).toFixed(1)}%` : "0%";
  const winner = getPerformanceInsight("all", "balanced");

  metricSummary.innerHTML = `
    <div class="summary-card"><strong>${views.toLocaleString("ja-JP")}</strong><span>表示</span></div>
    <div class="summary-card"><strong>${saves.toLocaleString("ja-JP")}</strong><span>保存・シェア</span></div>
    <div class="summary-card"><strong>${replies.toLocaleString("ja-JP")}</strong><span>返信</span></div>
    <div class="summary-card"><strong>${clicks}</strong><span>ROOMクリック</span></div>
    <div class="summary-card"><strong>${sales}</strong><span>売上 / CVR ${conversion}</span></div>
    <div class="summary-card winner-card"><strong>${winner.sampleSize ? viralPatternLabels[winner.pattern] : "学習中"}</strong><span>現在の総合勝ち型</span></div>
  `;

  if (!state.metrics.length) {
    metricList.innerHTML = `<p class="muted">投稿後のクリックや売上を記録すると、伸びる型が見えます。</p>`;
    return;
  }

  metricList.innerHTML = state.metrics
    .map(
      (item) => `
        <div class="metric-item">
          <strong>${escapeHtml(item.date)}</strong>
          <span class="tag">${escapeHtml(item.platform)}</span>
          <span>${escapeHtml(item.post)}</span>
          <span>${item.pattern ? escapeHtml(viralPatternLabels[item.pattern] || item.pattern) : "型未設定"}</span>
          <span>${Number(item.views || 0).toLocaleString("ja-JP")}表示 / ${Number(item.saves || 0)}保存 / ${Number(item.replies || 0)}返信 / ${Number(item.clicks || 0)}クリック / ${Number(item.sales || 0)}件</span>
          <button data-delete-metric="${item.id}" aria-label="成果記録を削除">×</button>
        </div>
      `,
    )
    .join("");

  metricList.querySelectorAll("[data-delete-metric]").forEach((button) => {
    button.addEventListener("click", () => {
      state.metrics = state.metrics.filter((item) => item.id !== button.dataset.deleteMetric);
      saveState();
      renderMetrics();
      renderLearningHint();
    });
  });
}

function getPerformanceInsight(platform, mode = "balanced") {
  const eligible = (state.metrics || []).filter((item) => {
    const samePlatform = platform === "all" || String(item.platform).toLowerCase() === String(platform).toLowerCase();
    return samePlatform && item.pattern && viralPatternLabels[item.pattern];
  });
  const groups = new Map();
  eligible.forEach((item) => {
    const group = groups.get(item.pattern) || { pattern: item.pattern, sampleSize: 0, score: 0 };
    group.sampleSize += 1;
    group.score += performanceScore(item, mode);
    groups.set(item.pattern, group);
  });
  const ranked = [...groups.values()]
    .map((group) => ({ ...group, score: (group.score / group.sampleSize) * Math.min(1, group.sampleSize / 3) }))
    .sort((a, b) => b.score - a.score);
  return ranked[0] || { pattern: "comparison", sampleSize: 0, score: 0 };
}

function performanceScore(item, mode) {
  const views = Number(item.views || 0);
  const saves = Number(item.saves || 0);
  const replies = Number(item.replies || 0);
  const clicks = Number(item.clicks || 0);
  const sales = Number(item.sales || 0);
  const rates = {
    save: views ? (saves / views) * 1000 : saves,
    click: views ? (clicks / views) * 1000 : clicks,
    sale: clicks ? (sales / clicks) * 100 : sales,
  };
  if (mode === "reach") return views;
  if (mode === "save") return saves * 8 + rates.save;
  if (mode === "click") return clicks * 12 + rates.click;
  if (mode === "sale") return sales * 100 + clicks * 4 + rates.sale;
  return views * 0.01 + saves * 6 + replies * 4 + clicks * 10 + sales * 80;
}

function renderLearningHint() {
  const target = document.querySelector("#learningHint");
  if (!target) return;
  const mode = document.querySelector("#optimizationSelect")?.value || "balanced";
  const insight = getPerformanceInsight(activePlatform, mode);
  if (insight.sampleSize < 2) {
    target.textContent = `${activePlatform}の投稿型を2件以上記録すると、成果が高い構成を自動で優先します。現在${insight.sampleSize}件です。`;
    return;
  }
  target.textContent = `${activePlatform}では「${viralPatternLabels[insight.pattern]}」が現在の勝ち型です。次の自動生成で優先します。`;
}

function openView(viewName) {
  document.querySelector(`.nav-tab[data-view="${viewName}"]`).click();
}

async function copyText(text, visibleFallback = null) {
  const value = String(text || "");
  if (!value.trim()) return showToast("コピーする内容がありません");
  let copied = false;
  if (visibleFallback && typeof visibleFallback.select === "function") {
    try {
      visibleFallback.focus({ preventScroll: true });
      visibleFallback.select();
      visibleFallback.setSelectionRange?.(0, value.length);
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
  }
  if (!copied && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(value);
      copied = true;
    } catch {
      copied = false;
    }
  }
  if (!copied) {
    const helper = document.createElement("textarea");
    helper.value = value;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.left = "-9999px";
    helper.style.top = "0";
    helper.style.fontSize = "16px";
    document.body.appendChild(helper);
    helper.focus({ preventScroll: true });
    helper.select();
    helper.setSelectionRange(0, value.length);
    copied = document.execCommand("copy");
    helper.remove();
  }
  showToast(copied ? "コピーしました" : "コピーできませんでした。文章を長押ししてコピーしてください");
  return copied;
}

function exportData() {
  saveState();
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `hanako-room-ops-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function importData(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    try {
      const imported = normalizeState(JSON.parse(reader.result));
      Object.keys(state).forEach((key) => delete state[key]);
      Object.assign(state, imported);
      saveState();
      location.reload();
    } catch {
      showToast("JSONを読み込めませんでした");
    }
  });
  reader.readAsText(file);
}

function registerPwa() {
  if (!("serviceWorker" in navigator)) return;

  let reloadingForUpdate = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (reloadingForUpdate) return;
    reloadingForUpdate = true;
    window.location.reload();
  });

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js", { updateViaCache: "none" })
      .then((registration) => {
        registration.update();
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") registration.update();
        });
        window.setInterval(() => registration.update(), 5 * 60 * 1000);
      })
      .catch(() => {
        // PWA登録はHTTPS配信時だけ成功すればよいので、ローカル表示では静かに無視する。
      });
  });
}

async function checkPublishedAppVersion() {
  if (APP_VERSION === "開発版") return;
  try {
    const response = await fetch(`./version.json?t=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) return;
    const latest = String((await response.json()).version || "");
    const button = document.querySelector("#forceAppUpdate");
    if (button && latest && latest !== APP_VERSION) {
      button.textContent = `v${latest}へ更新`;
      button.dataset.latestVersion = latest;
    }
    if (latest && latest !== APP_VERSION) {
      const attemptKey = `hanako-update-attempt-${latest}`;
      if (!sessionStorage.getItem(attemptKey)) {
        sessionStorage.setItem(attemptKey, "1");
        forceAppUpdate(latest);
      }
    }
  } catch {
    // オフライン時は現在の版をそのまま使う。
  }
}

function forceAppUpdate(targetVersion = "") {
  const updateUrl = new URL("./update.html", location.href);
  updateUrl.searchParams.set("v", targetVersion || (APP_VERSION === "開発版" ? Date.now() : APP_VERSION));
  updateUrl.searchParams.set("t", Date.now());
  location.replace(updateUrl.href);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 1800);
}

function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// Read-only handoff; images stay in memory and are never included in prompt text here.
window.HanakoMuseSnsBridge = {
  getSnapshot() {
    const field = (id) => document.querySelector('#' + id)?.value?.trim() || '';
    const selected = (kind, selectId, customId) => {
      const custom = field(customId);
      if (custom) return custom;
      const select = document.querySelector('#' + selectId);
      const key = select?.value || '';
      return museReelSnsPresets[kind]?.find(([id]) => id === key)?.[2]
        || select?.selectedOptions?.[0]?.textContent?.trim() || '';
    };
    const photo = getSelectedCoordinatePhoto();
    const src = photo ? getCoordinatePhotoDisplaySrc(photo) : '';
    return {
      hair: selected('hair', 'snsHairPreset', 'snsHairStyle'),
      outfit: selected('outfit', 'snsOutfitPreset', 'snsOutfit'),
      location: field('snsVisualLocation') || extractSocialExtraLocation(field('snsCreativeExtra')) || selected('location', 'snsLocationPreset', 'snsVisualLocation'),
      composition: selected('composition', 'snsCompositionPreset', 'snsComposition'),
      lighting: selected('lighting', 'snsLightingPreset', 'snsLighting'),
      extra: field('snsCreativeExtra'),
      identity: photo ? { name: photo.name || 'SNSで選択中の本人写真', src } : null,
    };
  },
};

// Metadata-only store: inherits OPS backup, authentication and cloud sync. Never accepts audio/files.
window.HanakoMuseSongLibraryBridge={
 read(){return JSON.parse(JSON.stringify(state.museSongLibrary||{}));},
 write(value){const serialized=JSON.stringify(value);if(serialized.length>1500000)throw Error('楽曲の解析情報が保存上限に達しました。不要なバージョンを削除してください。');state.museSongLibrary=JSON.parse(serialized);saveState();}
};
