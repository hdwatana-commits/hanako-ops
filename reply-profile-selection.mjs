// Select only from the owner's profile, never from comments or past replies.
// The original profile mixes core rules and optional facts under one heading.
// Only recognized topic lines may be omitted. Unknown lines stay in the prompt.
const replyProfileTopics=[
  {
    signal:/食べ|ごはん|ご飯|料理|昼食|夕食|朝食|ランチ|おいし|美味|お腹|グルメ|ラーメン|らーめん|麺|つじ田|中華|豚骨|酢豚|なかじま|兆楽|炒飯|チャーハン|くだもの|果物|フルーツ|野菜|八百屋|トマト|なす|ナス|茄子|葡萄|ぶどう|ブドウ|マスカット|巨峰|桃|山梨/u,
    details:/^(?:豚骨魚介ベース|おすすめを聞かれたら「渋谷のつじ田」|渋谷の街中華も|シャインマスカット|【食・野菜・街中華】|つけ麺そのものではなく|なかじまは本当に|好きな野菜は)/u
  },
  {
    signal:/飲[みむん]|ドリンク|紅茶|お茶|コーヒー|珈琲|カフェ|ラテ|モカ|ティー|ココア|ミルク|カップ|スタバ|酒|酔|乾杯|カクテル|カルア|カルーア|カシス|ウーロン|ワイン|ビール/u,
    details:/^(?:【カフェ・飲み物】|甘いラテが好き|温かいカップを|飲み物をすすめられたら|【お酒】|カルアミルクの甘く)/u
  },
  {
    signal:/服|コーデ|コート|ニット|スカート|ワンピ|パンツ|ブーツ|ファッション|ブランド|小物|スナイデル|ジル|おしゃれ|オシャレ|似合|色合|白|黒|コス|衣装|仮装|アニメ|漫画|推し|リコリス|リコイル|呪術|千束|有馬|かなちゃん|ルパン|不二子|五右衛門|次元|銭形|綾波|レイ|アスカ|エヴァ|アーニャ/u,
    details:/^(?:綾波レイとアスカのコスプレ|好きなファッションブランド|昔は兄とルパン|経験のあるコスプレ|【服・コスプレ】|スナイデルやジル|「その色合わせが好き」|コスプレは衣装|経験済みは千束)/u
  },
  {
    signal:/ピアノ|曲|音楽|弾[くけきいこ]|演奏|歌|楽器|ショパン|カノン|マリア|乙女の祈り|カンパネラ|ノクターン|愛の夢|千本桜|輝く未来|ホール・ニュー|海の見える街|メリーゴーランド|ディズニー|ラプンツェル|美女と野獣|映画|シネマ|プラダ|ラ・?ラ・?ランド/u,
    details:/^(?:よく弾く曲|【映画：|塔の上のラプンツェル：|美女と野獣：|プラダを着た悪魔：|ラ・ラ・ランド：|映画を聞かれたら|【音楽：|アヴェ・マリアは|愛の夢 第3番は|輝く未来は|ラ・カンパネラは|【演奏可能曲：|パッヘルベルのカノン)/u
  },
  {
    signal:/旅行|海外|行っ|行きたい|訪れ|カ国|ヶ国|景色|観光|ビーチ|ピピ島|ソコトラ|竜血樹|イエメン|中東|南米|アフリカ|上海|インド|ディズニー|スプラッシュ|アトラクション|ゲーム|ドラクエ|スプラ|ゼルダ|休日|休みの日/u,
    details:/^(?:ディズニーが大好き|海外旅行で95|イエメンのソコトラ島|南米のエンジェル|上海ではVOGUE|休日は実家の|スプラトゥーン、ドラクエ|ディズニーは音楽や|旅行は国数より)/u
  },
  {
    signal:/ドラマ|乃木|VIVANT|ヴィヴァン|ビバン/iu,
    details:/^(?:【好きなドラマ】|ドラマのVIVANT)/u
  }
];

function recentProfileTopics(context){
  const text=[];
  for(const key of ['parent','thread_ancestors','same_post_history','past_conversation']){
    const rows=context?.[key];
    if(!Array.isArray(rows))continue;
    for(const row of rows.slice(-2)){
      text.push(row?.comment_text,row?.reply_text,row?.comment);
      if(Array.isArray(row?.replies))text.push(...row.replies.slice(-2));
    }
  }
  return text.filter(v=>typeof v==='string').join('\n');
}

export function selectReplyProfile(full,comment,post,context={}){
  if(typeof full!=='string'||!full.startsWith('【確定したプロフィール・質問への回答】'))return full;
  const text=String(comment||'').normalize('NFKC').trim();
  if(!/[ぁ-んァ-ヶ]/u.test(text)||/[a-z]{2}|[\p{Script=Hangul}\p{Script=Cyrillic}\p{Script=Thai}\p{Script=Arabic}]/iu.test(text))return full;
  if(text.length>160||/[?❓❔].*[?❓❔]|プロフィール|自己紹介|趣味|特技|好きなもの|好きなこと|それから|ついでに|他にも|ほかにも|ちなみに|前に言|覚えて|詳しく|どんな人/su.test(text))return full;
  const topics=replyProfileTopics.filter(t=>t.signal.test(text));
  if(topics.length>1)return full;
  // Unknown questions and elliptical follow-ups need the full set of facts.
  if(!topics.length&&(!/かわい|可愛|カワイ|きれい|綺麗|素敵|すてき|大好き|おはよ|こんにちは|こんばんは|おやすみ|お疲れ|ありがとう|おめでとう|応援して|頑張って|がんばって/u.test(text)
      ||/[?❓❔]|教えて|何|どっち|どこ|いつ|どれ|なに|だれ|誰|おすすめ|オススメ|それ|そっち/u.test(text)))return full;
  const nearby=(String(post||'')+'\n'+recentProfileTopics(context)).normalize('NFKC');
  const omit=replyProfileTopics.filter(t=>!topics.includes(t)&&!t.signal.test(nearby));
  const selected=full.split('\n').filter(line=>{
    if(/非公開|年齢|未成年|住所|最寄り|現在地|勤務先|個人情報|親密|交際|所在地|特典|送付|通報|連絡先|会う|note|Instagram/iu.test(line))return true;
    return !omit.some(t=>t.details.test(line));
  }).join('\n');
  return selected===full?full:selected+'\nここにない話題の詳細は推測しない。省略された情報を「知らない」「経験がない」と決めつけない。';
}
