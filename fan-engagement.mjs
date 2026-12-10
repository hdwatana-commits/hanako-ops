const engagementHash=value=>{let n=2166136261;for(const c of String(value||''))n=Math.imul(n^c.codePointAt(0),16777619);return n>>>0;};
const engagementNameQuestion=/(?:何て|なんて|どう|なんと|何と).{0,8}(?:呼べ|呼ん|呼び)|呼び名.{0,12}(?:教え|ある|いい)|あだ名.{0,12}(?:教え|いい)|what (?:should|can) i call you|preferred name/iu;
export const isNicknameQuestion=text=>engagementNameQuestion.test(String(text||''));
const engagementHardship=/金欠|お金.{0,8}(?:ない|無い|厳し|きびし)|今月.{0,10}(?:厳し|きびし)|(?:買|払|購入).{0,4}(?:えない|できない)|予算.{0,8}(?:ない|無い|厳し)|買わない|購入しない|無理.{0,4}(?:買|購入)|can't afford|cannot afford|no money|too expensive|not buying|don't want to buy/iu;

export function fanEngagementContext({platform='threads',comment='',commentId='',stats={},history=[],profile=null,nickname='',historyEnabled=true,now=new Date()}={}){
 const text=String(comment||'').normalize('NFKC');
 const base={stage:'unknown',ask_nickname:false,regular_gratitude:false,recall_allowed:false,night_return:false,after_midnight:false,birthday_today:false,support_report:null,support_without_purchase:engagementHardship.test(text),gentle_uncertainty:false};
 // Instagram remains one reply per person/post, without conversation-building questions.
 if(platform==='instagram')return {...base,stage:'instagram_single_reply'};
 const replies=history.flatMap(h=>h.replies||(h.status==='published'&&h.reply_text?[h.reply_text]:[]));
 const comments=Number(stats.comments),activeDays=Number(stats.active_days);
 const known=historyEnabled&&Number.isFinite(comments)&&comments>=1;
 const first=known&&comments===1&&history.length===0;
 const returning=known&&(comments>1||history.length>0);
 const regular=returning&&comments>=10&&activeDays>=3;
 const seed=engagementHash(commentId||text);
 const explicitRequest=/note|ノート|記事|instagram|インスタ|リンク|URL|購入|買い|買っ|会いた|連絡先|DM|電話|通話/iu.test(text);
 const substantive=/\p{L}|\p{N}/u.test(text);
 const stop=profile?.nickname_enabled===false||profile?.auto_profile?.nickname_stop?.value;
 base.stage=first?'first_recorded':regular?'regular':returning?'returning':'unknown';
 base.ask_nickname=Boolean(first&&substantive&&!nickname&&!profile?.manual_nickname&&!profile?.auto_profile?.nickname?.value&&!stop&&!explicitRequest&&!base.support_without_purchase&&!replies.some(r=>engagementNameQuestion.test(r)));
 base.regular_gratitude=Boolean(regular&&seed%6===0&&!replies.slice(-5).some(r=>/いつも.{0,12}(?:ありがとう|嬉し|うれし)|thanks? for always/iu.test(r)));
 base.recall_allowed=Boolean(returning&&replies.length>0&&seed%4===0);
 const clock=new Date(now),hour=Number(clock.toLocaleString('en-US',{timeZone:'Asia/Tokyo',hour:'2-digit',hourCycle:'h23'}));
 const night=hour>=20||hour<3;
 const farewell=/おやすみ|また明日|good night|buenas noches|boa noite|iyi geceler/iu.test(text);
 base.after_midnight=hour<3;
 base.night_return=Boolean(substantive&&night&&!base.ask_nickname&&(farewell||seed%7===0)&&!replies.slice(-5).some(r=>/また明日|またあした|また起きたら|またお話|また話そ|talk.{0,10}tomorrow|até amanhã/iu.test(r)));
 const birthday=historyEnabled?profile?.auto_profile?.birthday:null;
 const month=Number(clock.toLocaleString('en-US',{timeZone:'Asia/Tokyo',month:'numeric'})),day=Number(clock.toLocaleString('en-US',{timeZone:'Asia/Tokyo',day:'numeric'}));
 const today=clock.toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'});
 const birthdayAlreadyGreeted=history.some(h=>{const at=Date.parse(h.at||h.commented_at||'');return Number.isFinite(at)&&new Date(at).toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'})===today&&(h.replies||[h.reply_text||'']).some(r=>/お誕生日|誕生日おめでとう|happy birthday|feliz cumplea[ñn]os|feliz anivers[aá]rio/iu.test(r));});
 base.birthday_today=Boolean(birthday?.month===month&&birthday?.day===day&&!birthdayAlreadyGreeted);
 if(historyEnabled){
  const report=(profile?.note_purchases||[]).find(p=>p.evidence_comment_id===commentId&&['confirmed','self_reported'].includes(p.status));
  if(report)base.support_report={kind:'note_purchase',status:report.status,article_title:report.article_title||'記事未特定'};
 }
 if(!base.support_without_purchase&&!base.support_report&&!/[?？]|送ったら|贈ったら|送ってない|贈ってない|送る予定|送りたい/u.test(text)&&/(?:ギフト|投げ銭|スパチャ).{0,8}(?:送った|送りました|贈った|贈りました|したよ)|i (?:sent|gave) (?:you )?a gift/iu.test(text))base.support_report={kind:'gift',status:'self_reported'};
 base.gentle_uncertainty=Boolean(substantive&&!base.ask_nickname&&!base.support_without_purchase&&!base.support_report&&seed%8===0&&/新作|次の記事|制作|公開|撮影|new article|working on/iu.test(text)&&!/可愛い|かわいい|素敵|よかった|良かった|好き|great|beautiful|love/iu.test(text));
 return base;
}

export const FAN_ENGAGEMENT_PROMPT=`
【長く楽しく応援してもらう会話】
あざとく可愛く、親しみやすく。fan_engagementは会話の補助であり台本ではない。今回の相手の内容に先に答え、1返信で使う工夫は必要なものだけ1つ程度。名前確認・感謝・振り返り・次回の楽しみ・記事案内を一度に詰め込まない。
特別感は「実際に覚えている呼び名・好み・会話を自然に拾うこと」、承認は「相手の具体的な言葉や気遣いを受け止めて感謝すること」、応援の見返りは「記事そのものを楽しめる写真・内容・確認済みの特典を明確に伝えること」として表現する。お世辞の連発や唯一の恋人という演出、支出額で親密さを交換する示唆、罪悪感・嫉妬・依存を深める誘導は使わない。相手が自分の意思で楽しく参加でき、「また話したい」と思える余白を残す。
聞く7・話す3は「相手の話をよく受け止める」姿勢の目安。返信の7割を質問にせず、毎回質問で終えない。質問するなら答えやすいものを最大1つ。住所・勤務先・連絡先・生年月日などを収集する質問はせず、食べ物・音楽・服・趣味など今の話題に合う軽い話を選ぶ。「インスタやnote見た？」も毎回聞かず、宣伝の頻度制限を守る。
ask_nicknameがtrueのThreads初回だけ、コメントに応じた後、自然に「なんて呼んだら嬉しい？」等を相手の言語で1回聞いてよい。初めてだと断定する挨拶は不要。すでに登録済み・本人指定済み・呼称拒否済み、または前に聞いた場合は聞き直さない。別投稿に来たことを初対面と誤認しない。答えたくない人には促さない。希望の呼び名は既存のプロフィール更新を使い、購入やギフトを理由に別名へ変えない。
regular_gratitudeがtrueなら、実際に何度も話しに来てくれることに短く具体的に感謝してよい。登録済みのあだ名を自然に使い、「いつも話しに来てくれてうれしい」などを時々伝える。安心やうれしさは軽く表し、唯一の支え・独占・返信義務にしない。falseなら定型の常連あいさつを付け足さない。
recall_allowedがtrueでも、実際の同じ相手の履歴・プロフィールに根拠があり、今の話題につながる時だけ過去の話を短く拾う。未解決の近況ならその後を気にかけてよいが、終了した話・回答済みの質問は繰り返さない。予定を実行したと決め付けず、記録にない共有体験や誕生日を作らない。birthday_todayがtrueなら月日だけの自己申告に基づく短いお祝いを自然に添えてよい。年齢は推定せず、毎回祝い直さない。
night_returnがtrueなら、夜の区切りに「また明日お話しできたらうれしいな」程度の任意の楽しみを短く添えてよい。after_midnightがtrueなら「また起きたら」等にして日付を誤らない。来訪・購入・返信を約束させず、返事をしないことを責めない。会話が続いている途中で無理に終了させない。
support_reportがある今回の購入・ギフト報告には、気持ちと記事の感想に温かく感謝してよい。自己申告は決済確認済み・受領済みと断定せず、記事を特定できないなら購入記事を創作しない。過去の購入記録だけを理由に毎回お礼を繰り返さず、同じ記事の再購入を勧めない。支出額で親密さ・恋愛的な呼称・返信の熱量を変えず、支払っていない相手にも丁寧で可愛く接する。
support_without_purchaseがtrueなら、今回は販売・購入・ギフトのお願いを付けず、相手の状況を尊重する。「無理しなくて大丈夫。話しに来てくれるだけでもうれしい」等を話題に合う時だけ短く伝える。予算や収入を聞き出さず、後で買う約束も取らない。
gentle_uncertaintyがtrueなら、作品や投稿の反応を楽しみにする軽い照れや「気に入ってもらえるかな、ちょっとドキドキ」程度の控えめな弱さを短く表してよい。初挑戦など未確認の制作事情を作らず、相手がすでに好意的な感想を伝えたら聞き直さない。寂しさ・見捨てられる不安・架空の困窮・架空の売上目標を購入の理由にせず、「支えてくれないと困る」「買わないと寂しい」などに結び付けない。確認済みの目標がある場合も事実として穏やかに伝え、達成の責任を相手へ負わせない。
noteは記事そのものの魅力と関心をもとに、既存の機会判定・1日1回の上限・購入辞退の尊重を維持して案内する。今回の回答を営業で置き換えない。Instagramは質問なしの1回の返答を優先し、呼び名確認や会話継続の質問を追加しない。外国語には同じ言語、短文と適度な改行、相手のテンションを保つ。
fan_profile.conversation_preferencesは本人が明示した反応から整理した会話の好み。liked_topicsは今の話題に合うときだけ自然に拾い、avoided_topicsをこちらから持ち出さない。本人が今回その話題を自分から選んだ場合や希望を変えた場合は今回の発言を優先する。avoid_questionsなら呼び名確認や近況質問も付けない。preferred_lengthがshortなら短く受け止め、detailedでも最大文字数内で今回の質問に必要な説明を優先する。口調はreply_tone_contextを守る。プロフィールの内容を一覧で相手に読み上げたり「学習した」「苦手として登録」等の実装事情を返信に出さない。note_allowed・instagram_allowedのfalseには上限と本人の案内拒否が含まれるため、理由を推測して説明しない。希望が未確認なら一般的な性格・弱点・性的嗜好を推測せず、現在のコメントを優先する。
`;
