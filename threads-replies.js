import {createGifReplyPanel,createGifPreview} from './gif-reply-ui.mjs?v=11';
import { renderReplyAnalytics } from './reply-analytics.mjs?v=2';
import { renderReplyUsage } from './reply-usage-ui.mjs?v=1';
import { FAN_PROFILE_FIELDS } from './fan-profile.mjs?v=9';
import { TONES, dailyReplyMode } from './reply-rules.mjs?v=27';
const section=document.createElement('section');
section.id='threads-replies'; section.className='view';
section.innerHTML=`
<div class="panel reply-hero"><p class="eyebrow">HANA · CONVERSATION STUDIO</p><h3>Threads 返信管理</h3><p>ひとつひとつの会話を、ハナらしく。</p><p id="replyStatus" role="status" aria-live="polite">クラウド同期にログインし、「読み込む」で設定を確認してください。</p><p id="replyAiFallback" class="reply-help" role="status" hidden></p><p id="replyBillingAlert" class="reply-error" role="alert" hidden></p><p id="replyThreadsLimit" class="reply-error" role="alert" hidden></p><p id="replyTodayCount" class="reply-help" role="status">今日の自動返信：—（「読み込む」で更新）</p><p id="replyHealth" class="reply-help" role="status"></p><p id="replyTodayLegacy" class="reply-help" hidden></p><p id="replyQueueCount" class="reply-help" role="status" aria-live="polite">順番待ち：—（「読み込む」で更新）</p><div class="button-row"><button id="replyLoad">読み込む</button><button id="replyCheck" disabled>接続とAIをテスト</button><button id="replyRun" disabled>今すぐ確認</button><button id="replyThreadsQuota" disabled>Threadsの上限を確認</button></div><p id="replyCheckResult" class="reply-help"></p></div>
<section class="panel"><h3>AI使用量</h3>
<p class="reply-help">ThreadsとInstagramの返信生成を集計します。絵文字などAIを使わない返信と接続テストは対象外です。再生成は同じ処理内の作り直しを数えます。</p>
<p class="reply-help">トークン数はAIから使用量が返った分のみ。省いた文字数は変更前の入力との差で、料金や削減トークン数とは異なります。</p>
<button type="button" id="replyUsageRefresh">使用量を更新</button>
<div id="replyUsageResult" aria-live="polite"></div></section>
<section class="panel"><h3>会話の分析・PDCA</h3><p class="reply-help">保存済み履歴を集計します。追加のAI料金はかかりません。</p><button id="replyAnalyticsLoad" type="button">分析を更新</button><div id="replyAnalyticsResult"><p>ログイン後に「分析を更新」で表示します。</p></div></section><details class="panel"><summary>返信に使うハナのプロフィール</summary><p class="reply-help">質問に必要な情報を使って返信します。非公開項目の具体的な値は生成AIへ渡しません。</p><p id="replyDailyActivity" class="reply-help"></p><pre id="replyProfile" style="white-space:pre-wrap;line-height:1.8">「読み込む」で登録済みプロフィールを確認できます。</pre></details><form id="replySettings" class="panel reply-settings"><div class="panel-heading"><h3>返信の設定</h3><button class="primary" type="submit" disabled>クラウドに保存</button></div>
<fieldset disabled id="replyFields"><div class="reply-grid">
<label class="reply-check"><input type="checkbox" name="enabled"> 自動処理を有効にする</label>
<label>返信モード<select name="mode"><option value="draft">下書き作成のみ</option><option value="auto">AIで作成して自動投稿</option></select></label>
<label>返信を作るAI<select name="ai_provider"><option value="gemini">Gemini</option><option value="openai">OpenAI GPT-6 Luna</option></select></label><label>Geminiの接続先<select name="ai_connection"><option value="default">接続1（現在のアカウント）</option><option value="secondary">接続2</option><option value="third">接続3</option></select></label>
<label>開始時間（日本時間）<input name="start_time" type="time" value="09:00" required></label>
<label>終了時間（日本時間）<input name="end_time" type="time" value="23:00" required></label>
<label class="reply-check"><input type="checkbox" name="daily_mode"> 日常モード（時間帯に合わせて返信速度を自動切替）</label><p class="reply-help">日本時間で6:15〜6:40は超即返信（コメントから30秒後）、6:40〜8:00は即返信（3分後）、8:00〜13:00は通常、13:00〜18:00はゆったり、18:00〜翌6:15は通常に切り替わります。開始・終了時間と曜日の設定を優先し、稼働時間外は停止します。固定ポストは1〜2時間後の返信を維持します。</p><p id="replyDailyModeState" class="reply-help" role="status"></p><label>返信速度モード（日常モードOFF時）<select name="delay_mode"><option value="normal">通常モード（5〜45分ランダム）</option><option value="instant">即返信モード（コメントから3分後）</option><option value="relaxed">ゆったりモード（1〜2時間ランダム）</option></select></label><p class="reply-help">通常は5〜45分、ゆったりは1〜2時間のランダム、即返信はコメントから3分後に返信可能になります。切り替えて「クラウドに保存」で待機中のコメントにも適用します。稼働時間外・混雑・API制限時はさらに遅れることがあります。</p><label>自動返信NG対象者<textarea name="ng_users" rows="4" placeholder="ユーザー名を1行ずつ（@付きでも可）"></textarea></label><label>自動返信NGワード<textarea name="ng_words" rows="4" placeholder="除外するワードを1行ずつ"></textarea></label><p class="reply-help">NG対象者はユーザー名の完全一致、NGワードはコメント本文の部分一致。大文字・小文字や全角・半角の違いを同一視します。各200件まで。登録後は「クラウドに保存」を押してください。</p>
<label class="reply-check"><input name="pinned_post_enabled" type="checkbox"> 固定ポストへの自動返信を有効にする</label><label>固定ポストのURL<input name="pinned_post_url" type="url" placeholder="https://www.threads.com/@…/post/…"></label><p class="reply-help">共有リンク（/share/）も登録できます。固定ポストは常時対象です。有効化以降のコメントに1〜2時間後に返信します。稼働時間とAPIの制限により遅れる場合があります。</p><label>自動返信の対象ポスト数<select name="post_limit"><option value="1">最新1件</option><option value="2" selected>最新2件</option><option value="3">最新3件</option><option value="4">最新4件</option></select></label><label>返信の最大文字数<input name="max_chars" type="number" min="20" max="500" value="180" required></label></div>
<p class="reply-help">同じ開始・終了時間は24時間。日付をまたぐ場合は開始曜日を基準にします。時間外のコメントは次の稼働時間まで待機します。</p>
<p class="reply-help" id="replyConnectionHelp">接続先を選んで「クラウドに保存」で変更します。APIキーはSupabaseのSecretsに登録してください。Geminiの日次枠に達したらOpenAIに切り替え、毎日17:05（日本時間）以降にGeminiへ戻します。</p>
<fieldset><legend>稼働する曜日</legend><div class="reply-choices">${['日','月','火','水','木','金','土'].map((x,i)=>`<label><input type="checkbox" name="weekdays" value="${i}" checked> ${x}</label>`).join('')}</div></fieldset>
<fieldset><legend>テンション（複数選択可）</legend><div class="reply-choices">${Object.entries(TONES).map(([id,label])=>`<label><input type="checkbox" name="tones" value="${id}" ${id==='cute'?'checked':''}> ${label}</label>`).join('')}</div></fieldset>
<label class="reply-check"><input name="adapt_tone" type="checkbox" checked> 選んだテンションの中で、相手の雰囲気に合わせる</label>
<label class="reply-check"><input name="use_history" type="checkbox" checked> 過去の会話と交流の積み重ねに合わせて、親しさを少しずつ深める</label>
<label>ハナの返信カスタマイズ<textarea name="custom_prompt" rows="7" maxlength="8000" placeholder="例：絵文字は1個まで。つけ麺の話にはおすすめの味を聞く。"></textarea></label>
<p class="reply-help">短いコメントには短く返し、質問・絵文字・言い回しの繰り返しを控え、手動返信の口調も参考にします。絵文字だけのコメントはAIを使わず、複数の絵文字パターンから返信します。文字が含まれるコメントはAIで生成します。写真・イラストのリクエストや対面・DM・電話・通話の誘いにはnoteの記事購入を軽く可愛くお願いします。https://note.com/hanako47258/n/nc75ceddc6945 を直接案内します。同じ相手へのNote案内は日本時間で1日1回までです。ハナの基本設定、同じ言語での返信、会う・電話の約束をしないルールは初期設定に含まれています。自動返信の対象は選択した最新1〜4件のポストについた、設定を初めて読み込んだ時刻以降のコメント。新しいポストを投稿すると選択した件数の対象ポストも入れ替わります。過去のコメントは履歴として取り込みます。</p></fieldset></form>
<form id="replyOpenaiForm" class="panel" novalidate><h3>OpenAI GPT-6 Luna</h3><p class="reply-help">OpenAI APIは従量課金です。切り替えると公開用プロフィール・投稿内容・相手のコメント・会話履歴をOpenAI APIへ送って返信を作ります。非公開項目の具体値は除外します。キーを登録し、接続テスト後に上の「返信を作るAI」で選んで保存してください。接続テストでは個人情報なしの短い確認文を1件生成します。</p><label>OpenAI APIキー<input id="replyOpenaiKey" type="password" autocomplete="off" spellcheck="false" maxlength="512" placeholder="sk-… を貼り付け"></label><div class="button-row"><button id="replyOpenaiSave" type="submit">キーを登録・更新</button><button id="replyOpenaiTest" type="button">Lunaの接続テスト</button></div><p id="replyOpenaiState" class="reply-help" role="status">「読み込む」で登録状態を確認できます。</p><p class="reply-help">キーはSupabase Vaultへ暗号化して保存し、再表示しません。Lunaは思考なし・出力上限ありで利用します。Geminiの日次枠に達した場合は、この接続が有効ならOpenAIを一時的に使います。</p><p class="reply-help">クレジット残高不足・金額上限・一時的な制限は、APIから通知された時点で表示します。残高の金額そのものは取得していません。</p><a href="https://platform.openai.com/settings/organization/billing/overview" target="_blank" rel="noopener noreferrer">OpenAIの残高・請求画面を確認</a> · <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer">OpenAIのAPIキーを確認</a></form><form id="replyKeyForm" class="panel" novalidate><h3>Gemini APIキーの登録</h3><p class="reply-help">登録先を選び、Google AI Studioのキーを貼り付けて登録できます。保存には所有者のログインが必要です。</p><button id="replyKeyLogin" type="button">ログイン・同期設定を開く</button><p id="replyKeyMessage" class="reply-help" role="status" aria-live="polite"></p><fieldset id="replyKeyFields"><div class="reply-grid"><label>キーの登録先<select id="replyKeyProfile"><option value="default">接続1</option><option value="secondary">接続2</option><option value="third">接続3</option></select></label><label>Gemini APIキー<input id="replyApiKey" type="password" autocomplete="off" spellcheck="false" autocapitalize="none" maxlength="100" placeholder="AIza… を貼り付け" required></label></div><p id="replyKeyState" class="reply-help">登録状態は読み込み後に表示します。</p><button id="replyKeySave" type="button" class="primary">キーを登録・更新</button><button id="replyKeyRefresh" type="button">登録状態を確認</button></fieldset><p class="reply-help">登録したキーはSupabase Vaultに暗号化して保存します。ブラウザーには保存せず、保存済みのキーは再表示しません。登録後は上の「Geminiの接続先」で選んで保存してください。</p><div class="button-row"><a href="https://aistudio.google.com/api-keys" target="_blank" rel="noopener noreferrer">Google AI Studioでキーを確認</a><a href="https://supabase.com/dashboard/project/gjytyibgfeoephyykyin/functions/secrets" target="_blank" rel="noopener noreferrer">SupabaseのSecrets画面を開く</a><button id="replyCopySecretName" type="button">Secret名をコピー</button></div><p class="reply-help">Secrets画面で手動登録する場合は、選んだ接続のSecret名をNameに、キーをValueに貼り付けます。OPSからの登録先（Vault）は、このSecrets一覧とは別です。</p></form>
<div class="reply-grid reply-panels"><section class="panel"><div class="panel-heading"><h3>返信の状況</h3><select id="replyFilter" aria-label="返信状況の絞り込み"><option value="attention">要確認・処理保留</option><option value="all">すべて</option><option value="draft">下書き</option><option value="pending">待機中</option><option value="published">返信済み</option><option value="failed">生成失敗</option><option value="uncertain">結果確認が必要</option><option value="skipped">対象外・スキップ</option></select></div><p class="reply-help">最新100件。本文はコピーできます。</p><div id="replyQueue"><p>読み込み後に表示します。</p></div></section>
<section class="panel"><h3>距離感ランク・順位</h3><p class="reply-help">順位の得点＝コメント数＋交流日数×3。距離感ランクはコメント数・交流日数・返信した回数で判定。恋愛感情の判定ではありません。</p><label>ユーザー名で検索<input id="replySearch" type="search" placeholder="ユーザー名"></label><details class="reply-help"><summary>距離感ランクの目安</summary><p>はじめまして → 顔なじみ（3コメント・2日・2返答）→ 気になる存在（8コメント・3日・5返答）→ 甘えたくなる存在（20コメント・5日・12返答）→ 恋人みたいな距離（40コメント・10日・25返答）。各条件をすべて満たすと進みます。口調は相手の反応に合わせて控えめにも戻ります。</p></details><div id="replyFans"><p>読み込み後に表示します。</p></div></section></div>
<section class="panel" id="replyHistoryPanel" hidden><div class="panel-heading"><h3 id="replyHistoryTitle">会話履歴</h3><button id="replyHistoryClose">閉じる</button></div><div id="replyHistory"></div><button id="replyMore" hidden>さらに50件表示</button></section>`;
document.querySelector('#connections').after(section);
views['threads-replies']='Threads 返信管理';
const nav=document.createElement('button');nav.className='nav-tab';nav.dataset.view='threads-replies';
nav.innerHTML='<span class="nav-icon" aria-hidden="true">↩</span><span>Threads返信</span>';
document.querySelector('.nav-tab[data-view="connections"]').after(nav);
nav.addEventListener('click',()=>activateView('threads-replies'));
const $=selector=>section.querySelector(selector);
$('#replyFilter').value='all';
const form=$('#replySettings');let loaded=null, keyConnections=null, person='', offset=0, busy=false, keySaving=false;
const labels={pending:'待機中',generating:'生成中',draft:'下書き',publishing:'公開結果を確認中',published:'返信済み',failed:'生成失敗',uncertain:'結果確認が必要',skipped:'対象外・スキップ',history:'過去のコメント'};
function textNode(tag,value,className='') {const element=document.createElement(tag);element.textContent=value;element.className=className;return element;}
function status(value){$('#replyStatus').textContent=value;}
const heldAuditButton=textNode('button','要確認・保留を点検');heldAuditButton.id='replyHeldAudit';heldAuditButton.type='button';heldAuditButton.disabled=true;$('#replyThreadsQuota').after(heldAuditButton);
const heldAuditResult=document.createElement('div');heldAuditResult.id='replyHeldAuditResult';heldAuditResult.className='reply-help';heldAuditResult.setAttribute('role','status');heldAuditResult.setAttribute('aria-live','polite');heldAuditResult.hidden=true;$('#replyCheckResult').after(heldAuditResult);
heldAuditResult.before(textNode('p','保留の公開状態を点検し、本人の返信済み等を確認できたものは対象外へ整理します。この点検だけで返信を投稿・再送することはありません。','reply-help'));
const gifPanel=createGifReplyPanel({call,notify:status});form.after(gifPanel.element);
async function call(action,body={}) {
  if(!cloudSync.signedIn) throw new Error('画面上部の同期設定から、所有者アカウントでログインしてください。');
  const response=await fetch(`${cloudSync.url}/functions/v1/threads-replies`,{method:'POST',headers:{apikey:cloudSync.key,Authorization:`Bearer ${await cloudSync.getAccessToken()}`,'Content-Type':'application/json'},body:JSON.stringify({action,...body}),signal:AbortSignal.timeout(120000)});
  let data;try{data=await response.json();}catch{throw new Error('返信管理APIを確認してください。初回はサーバー設定が必要です。');}
  if(!response.ok||data.error) throw new Error(data.error||'返信管理APIを確認してください。');return data;
}
async function task(fn){if(busy)return;busy=true;section.setAttribute('aria-busy','true');try{await fn();}catch(e){status(e.message);}finally{busy=false;section.removeAttribute('aria-busy');}}
async function load(){
  status('返信設定と最新の状況を読み込んでいます…');
  const data=await call('load',{defer_fans:true});loaded={...data,replies:[...new Map([...(data.replies||[]),...(data.health?.attention_replies||[]),...(data.health?.overdue_replies||[])].map(r=>[r.comment_id,r])).values()].sort((a,b)=>Date.parse(b.commented_at)-Date.parse(a.commented_at))};keyConnections=data.connections;gifPanel.load(data.settings.gif_reply);
  const aiSelect=form.elements.namedItem('ai_provider');aiSelect.value=data.settings.ai_provider||'gemini';aiSelect.querySelector('option[value="openai"]').disabled=!data.openai?.ready&&aiSelect.value!=='openai';
  const billingMessages={balance_empty:'OpenAIのクレジット残高がなくなりました。自動返信は待機中です。残高追加後、Lunaの接続テストで再開できます。',spend_limit:'OpenAIの利用金額上限に達しました。上限・月次リセットを確認後、Lunaの接続テストを実行してください。',billing_problem:'OpenAIの残高不足または課金・利用上限の問題を検知しました。請求画面を確認してください。',rate_limited:'OpenAIの一時的な利用制限を検知しました。自動返信中なら後で再試行します。接続テスト中なら時間をおいて再確認してください。'};
  const billingMessage=billingMessages[data.settings.openai_billing_status]||'';$('#replyBillingAlert').hidden=!billingMessage;$('#replyBillingAlert').textContent=billingMessage;
  $('#replyOpenaiState').textContent=billingMessage||(data.openai?.ready?'Luna：接続テスト済み・選択可能':data.openai?.configured?'キー登録済み。Lunaの接続テストを実行してください。':'OpenAI APIキー未登録');
  $('#replyDailyActivity').textContent=data.daily_activity?('今日の共通設定（'+data.daily_activity.day_jst+'）：'+data.daily_activity.answer_ja):'';
  $('#replyProfile').textContent=data.profile||'プロフィールを読み込めませんでした。';
  $('#replyTodayCount').textContent='今日の自動返信：'+(Number.isInteger(data.daily_counts?.automatic)?data.daily_counts.automatic+'件':'取得できませんでした')+'（日本時間・投稿完了分）';
  $('#replyTodayLegacy').hidden=!data.daily_counts?.legacy;$('#replyTodayLegacy').textContent='今日の追加前の投稿履歴：'+(data.daily_counts?.legacy||0)+'件（自動・手動の区別がないため、上の件数には含めていません）';
  $('#replyQueueCount').textContent='順番待ち：'+(Number.isInteger(data.queue_count)?data.queue_count+'件':'取得できませんでした')+'（待機中＋自動再試行待ち。読み込み時点）';
  $('#replyHealth').textContent=data.health&&Number.isInteger(data.health.overdue)?`返信予定時刻を超過：${data.health.overdue}件 · 動画準備：${data.health.preparing}件 · 要確認・保留：${data.health.attention}件`:'';
  $('#replyAiFallback').hidden=!data.ai_fallback_active;
  $('#replyAiFallback').textContent=data.ai_fallback_active?'Geminiの日次枠に達したため'+(data.openai?.ready?'OpenAI GPT-6 Lunaを使用中':'OpenAIの接続・残高の回復を待機中')+'。Geminiの再確認：'+new Date(data.settings.gemini_fallback_until).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'}):'';
  const threads=data.settings.threads_publish_state||{},parts=[];
  if(Number.isFinite(threads.post_usage)&&Number.isFinite(threads.post_limit))parts.push(`動画などの投稿枠 ${threads.post_usage}/${threads.post_limit}`);
  if(Number.isFinite(threads.reply_usage)&&Number.isFinite(threads.reply_limit))parts.push(`返信枠 ${threads.reply_usage}/${threads.reply_limit}`);
  if(threads.retry_at)parts.push('次回の回復確認 '+new Date(threads.retry_at).toLocaleTimeString('ja-JP',{timeZone:'Asia/Tokyo'}));
  $('#replyThreadsLimit').hidden=threads.status!=='limited';$('#replyThreadsLimit').textContent=(threads.scope==='video'?'動画投稿枠が上限のため、文章・絵文字だけで返信しています。枠が回復したら動画付き返信へ自動で戻します。':'Metaの返信枠が上限のため、返信を保留しています。回復後、公開状態と手動返信を確認して自動再開します。')+parts.join(' · ');
  $('#replyThreadsQuota').disabled=false;
  const connectionSelect=form.elements.namedItem('ai_connection');
  for(const option of connectionSelect.options){const available=data.connections?.find(c=>c.id===option.value)?.configured;option.disabled=!available&&option.value!==(data.settings.ai_connection||'default');option.textContent=({default:'接続1（現在のアカウント）',secondary:'接続2',third:'接続3'})[option.value]+(available?' · 登録済み':' · 未登録');}
  for(const [name,value] of Object.entries(data.settings)){
    const fields=[...form.querySelectorAll(`[name="${name}"]`)];
    fields.forEach(field=>{if(field.type==='checkbox')field.checked=Array.isArray(value)?value.map(String).includes(field.value):Boolean(value);else field.value=Array.isArray(value)?value.join('\n'):name.endsWith('_time')?String(value).slice(0,5):value;});
  }
  $('#replyFields').disabled=false;form.querySelector('[type="submit"]').disabled=false;$('#replyRun').disabled=!data.connected;$('#replyCheck').disabled=false;heldAuditButton.disabled=false;
  if(!data.settings.ai_connection)connectionSelect.value='default';
  form.elements.namedItem('delay_mode').value=data.settings.delay_mode||'normal';
  form.elements.namedItem('daily_mode').checked=data.settings.daily_mode===true;updateDailyModeState();
  $('#replyConnectionHelp').textContent='下のAPIキー登録欄で登録し、接続先を選んで「クラウドに保存」で変更します。Geminiの日次枠に達すると、接続済みのOpenAIで返信します。毎日17:05（日本時間）以降にGeminiを再試行します。OpenAI利用分は従量課金です。';
  $('#replyKeyFields').disabled=false;renderKeyState();
  status(`${data.settings.enabled?'有効':'停止中'} · ${data.settings.mode==='auto'?'自動投稿':'下書きのみ'} · ${data.connected?'API設定あり（接続の動作確認は今すぐ確認から）':'Threads・AIのサーバー設定が必要です'}${data.settings.last_error?' · '+data.settings.last_error:''}`);
  if(data.settings.live_scan?.last_checked)status($('#replyStatus').textContent+' · 使用中：'+((data.effective_ai_provider||data.settings.ai_provider)==='openai'?'OpenAI GPT-6 Luna':({default:'接続1',secondary:'接続2',third:'接続3'})[data.settings.ai_connection||'default'])+' · 最新コメント確認 '+new Date(data.settings.live_scan.last_checked).toLocaleTimeString('ja-JP',{timeZone:'Asia/Tokyo'}));
  renderQueue();
  if(loaded.fans===null){
    $('#replyFans').replaceChildren();
    if($('#replyFans').closest('details')?.open)void loadFans();
  }else renderFans();
}
async function loadFans(){
  const snapshot=loaded;
  if(!snapshot||snapshot.fans!==null||snapshot.fetchingFans)return;
  snapshot.fetchingFans=true;
  const list=$('#replyFans');
  list.textContent='順位を読み込んでいます…';
  try{
    const result=await call('load_fans');
    if(snapshot!==loaded)return;
    snapshot.fans=result.fans||[];
    renderFans();
  }catch(e){
    if(snapshot===loaded)list.textContent=e.message+' 閉じて開くと再試行できます。';
  }finally{snapshot.fetchingFans=false;}
}
function card(c){const article=document.createElement('article');article.className='reply-card';
  article.append(textNode('strong',c.username),textNode('small',`${new Date(c.commented_at).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})} · ${labels[c.status]||c.status}`),textNode('p',c.comment_text||'（テキストなし）'));
  if(c.post_text) {const details=document.createElement('details');details.append(textNode('summary','元の投稿'),textNode('p',c.post_text));article.append(details);}
  if(c.reply_text){article.append(textNode('p',c.reply_text,'reply-body'));const copy=textNode('button','返信本文をコピー');copy.onclick=()=>task(async()=>{await navigator.clipboard.writeText(c.reply_text);status('返信本文をコピーしました。');});article.append(copy);}
  if(c.reply_gif){const preview=createGifPreview(c.reply_gif);if(preview)article.append(textNode('small',c.reply_gif.delivery==='video'?'GIF素材付きの返信（動画形式）':'GIF付きの返信'),preview);}
  if(!c.reply_gif&&c.reply_runtime?.media_reason)article.append(textNode('small','動画なし：'+c.reply_runtime.media_reason));
  if(c.error)article.append(textNode('p',c.error,'reply-error'));
  if(c.status==='pending'&&c.reply_due_at)article.append(textNode('small','返信可能になる時刻：'+new Date(c.reply_due_at).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})));
  if(c.status==='failed'&&c.next_attempt_at)article.append(textNode('small','次の自動再生成：'+new Date(c.next_attempt_at).toLocaleTimeString('ja-JP',{timeZone:'Asia/Tokyo'})));
  if(c.status==='draft'){const publish=textNode('button','この下書きを投稿');publish.onclick=()=>task(async()=>{await call('publish',{commentId:c.comment_id});await load();});article.append(publish);}
  if(['failed','generating','draft'].includes(c.status)&&!c.container_id&&!c.reply_id){const retry=textNode('button','再生成の待機に戻す');retry.onclick=()=>task(async()=>{const result=await call('retry',{commentId:c.comment_id});await load();if(result.status==='busy')status('処理中です。数分後に再実行してください。');});article.append(retry);}
  const history=textNode('button','この人の履歴');history.onclick=()=>task(()=>showHistory(c.username));article.append(history);return article;
}
function renderQueue(){
  const queue=$('#replyQueue'),filter=$('#replyFilter').value;
  const attention=Array.isArray(loaded?.health?.attention_replies)?new Set(loaded.health.attention_replies.map(c=>String(c.comment_id))):null;
  const values=(loaded?.replies||[]).filter(c=>filter==='all'||(filter==='attention'?(attention?attention.has(String(c.comment_id)):['failed','uncertain','draft','generating'].includes(c.status)):c.status===filter));
  const help=queue.previousElementSibling;if(help?.tagName==='P')help.textContent=filter==='attention'?'要確認・保留の返信を表示します。正常な処理中・再試行待ちは「すべて」で確認できます。':'最新100件。本文はコピーできます。';
  queue.replaceChildren();
  if(!values.length)queue.append(textNode('p',filter==='attention'?'要確認・保留の返信はありません。正常な処理中・再試行待ちは「すべて」で確認できます。':'対象の返信はありません。'));
  values.forEach(c=>queue.append(card(c)));
}
function renderFans(){const list=$('#replyFans');list.replaceChildren();const values=(loaded?.fans||[]).filter(p=>p.username.toLowerCase().includes($('#replySearch').value.toLowerCase()));if(!values.length)list.append(textNode('p','収集済みの交流はありません。'));values.forEach(p=>{const row=document.createElement('article');row.className='reply-card';row.append(textNode('strong',`${p.position}位 · ${p.username}`),textNode('p',`${p.fan_rank} · ${p.score}点`),textNode('small',`コメント ${p.comments}件 / 交流 ${p.active_days}日 / 返答したコメント ${p.replies}件（手動含む）`));const open=textNode('button','履歴を見る');open.onclick=()=>task(()=>showHistory(p.username));const profile=textNode('button','プロフィール・備考');profile.onclick=()=>task(()=>showFanProfile(p.username));row.append(open,profile);list.append(row);});}
async function showHistory(username,more=false){const result=await call('history',{username,offset:more?offset:0});if(!more){person=username;offset=0;$('#replyHistory').replaceChildren();}result.history.forEach(c=>$('#replyHistory').append(card(c)));offset+=result.history.length;$('#replyMore').hidden=result.history.length<50;$('#replyHistoryTitle').textContent=`${username} の会話履歴`;$('#replyHistoryPanel').hidden=false;openReplyMenu($('#replyHistoryPanel'));$('#replyHistoryPanel').scrollIntoView({behavior:'smooth',block:'start'});}
$('#replyLoad').onclick=()=>task(load);
async function auditHeldAndFailedReplies(){
  heldAuditButton.disabled=true;heldAuditResult.hidden=false;heldAuditResult.replaceChildren(textNode('p','Meta側の公開状態と、返信済み・生成失敗を点検しています。'));
  try{
    const held=[];let after='',pages=0;
    do{
      status(`要確認・保留を点検しています（${pages+1}/3ページ）。`);
      const page=await call('check',{audit_held:true,...(after?{after}:{})});
      held.push(...(Array.isArray(page.results)?page.results:[]));after=typeof page.next==='string'?page.next:'';pages++;
    }while(after&&pages<3);
    const failed=await call('check',{audit_failed:true});
    const count=key=>Array.isArray(failed[key])?failed[key].length:0;
    const unpublished=held.filter(c=>c.status==='unpublished').length,unresolved=held.filter(c=>c.status==='unresolved').length,skipped=held.filter(c=>c.status==='skipped').length;
    await load();$('#replyFilter').value='attention';renderQueue();openReplyMenu($('#replyQueue').closest('.panel'));
    heldAuditResult.replaceChildren(
      textNode('p',`未公開確認：${unpublished}件 · 未確定：${unresolved}件 · 返信済み等のスキップ判定：${skipped+count('already_replied')}件 · 再生成可能：${count('retryable')}件`),
      textNode('p','未確定の返信は重複を防ぐため再送しません。未公開確認もこの操作では再送しません。再生成可能な生成失敗は、下の「返信の状況」にある「再生成の待機に戻す」から操作できます。'),
      textNode('p',`保留は最大30件、生成失敗は最大100件の点検結果です。処理開始直後の公開中は点検を待ちます。${after?'保留には未点検の続きがあり、全件の合計ではありません。':''}${count('excluded')||count('unavailable')?` 生成失敗のNG対象等：${count('excluded')}件 · 元コメントを確認できないもの：${count('unavailable')}件。`:''}`)
    );
    status('要確認・保留の点検が完了しました。結果と返信の状況を確認してください。');
  }catch(e){heldAuditResult.replaceChildren(textNode('p','点検を完了できませんでした。接続状況を確認して、再度点検してください。'));throw e;}
  finally{heldAuditButton.disabled=!loaded||!cloudSync.signedIn;}
}
heldAuditButton.onclick=()=>task(auditHeldAndFailedReplies);
$('#replyThreadsQuota').onclick=()=>task(async()=>{status('Threadsの上限の回復を確認しています。');const result=await call('check',{threads_quota:true});await load();status(result.status==='limited'?(result.scope==='video'?'動画枠の上限が続いています。回復まで文章・絵文字だけで返信します。':'Metaの返信上限が続いています。返信を保留して回復を確認します。'):result.status==='available'?'Threadsの返信枠を確認できました。待機中の返信を順次再開します。':'Threadsの上限状態を取得できませんでした。');});
$('#replyCheck').onclick=()=>task(async()=>{status('ThreadsとAIの接続を確認しています。');const result=await call('check');$('#replyCheckResult').textContent=[`AI（${result.openai.provider||'openai'} / ${result.openai.model}）: ${result.openai.ok?'返信生成OK':result.openai.error||'キー未設定'}`,`Threads: ${result.threads.ok?'接続OK（'+result.threads.username+'）':result.threads.error||'認証未設定'}`,result.openai.sample?'生成例: '+result.openai.sample:''].filter(Boolean).join('\n');status(result.ready?'ThreadsとAIの接続を確認しました。': '接続結果を確認してください。');});
$('#replyRun').onclick=()=>task(async()=>{const result=await call('run');await load();status(({ai_service_wait:'AI提供元の一時障害です。返信を保留し、時間を空けて自動で再試行します。',quota_wait:'AIの利用上限です。待機中のコメントは後で再試行します。',openai_not_ready:'OpenAIの接続テストを完了してください。返信は待機中です。',busy:'処理中です。少し待って再度読み込んでください。',off:'自動処理は停止中です。',outside_window:'コメントを確認しました。返信は次の稼働時間まで待機します。',skipped:'本人の返信を確認したためスキップしました。',processed:'返信を1件処理しました。',idle:'コメントを確認しました。ページを順番に収集中です。'})[result.status]||result.status);});
function updateDailyModeState(){
 const daily=form.elements.namedItem('daily_mode').checked;
 form.elements.namedItem('delay_mode').disabled=daily;
 $('#replyDailyModeState').textContent=daily?'日常モードの現在の速度：'+({ultra_instant:'超即返信（30秒後）',instant:'即返信（3分後）',normal:'通常（5〜45分）',relaxed:'ゆったり（1〜2時間）'})[dailyReplyMode()]+'。変更後は「クラウドに保存」で反映します。':'手動で選んだ返信速度を使います。';
}
form.elements.namedItem('daily_mode').addEventListener('change',updateDailyModeState);
setInterval(updateDailyModeState,60000);
form.onsubmit=e=>{e.preventDefault();task(async()=>{
  const f=new FormData(form);
  const request={settings:{enabled:f.has('enabled'),mode:f.get('mode'),ai_connection:f.get('ai_connection'),ai_provider:f.get('ai_provider'),start_time:f.get('start_time'),end_time:f.get('end_time'),weekdays:f.getAll('weekdays').map(Number),delay_minutes:5,delay_mode:form.elements.namedItem('delay_mode').value,daily_mode:f.has('daily_mode'),ng_users:String(f.get('ng_users')||'').split(/\r?\n/),ng_words:String(f.get('ng_words')||'').split(/\r?\n/),tones:f.getAll('tones'),adapt_tone:f.has('adapt_tone'),custom_prompt:f.get('custom_prompt'),pinned_post_enabled:f.has('pinned_post_enabled'),pinned_post_url:String(f.get('pinned_post_url')||''),post_limit:Number(f.get('post_limit')),max_chars:Number(f.get('max_chars')),use_history:f.has('use_history')}};
  status('返信設定を保存しています…');
  const fields=$('#replyFields'),submit=form.querySelector('[type="submit"]');
  fields.disabled=true;submit.disabled=true;
  try{
    const result=await call('save',request);
    if(!result.saved)throw new Error('設定の保存を確認できませんでした。');
    const saved=result.settings||request.settings;
    Object.assign(loaded.settings,saved);
    for(const name of ['pinned_post_url','ng_users','ng_words']){
      const field=form.elements.namedItem(name);
      if(field&&saved[name]!=null)field.value=Array.isArray(saved[name])?saved[name].join('\n'):saved[name];
    }
    const configured=saved.ai_provider==='openai'?loaded.openai?.ready:keyConnections?.some(k=>k.id===saved.ai_connection&&k.configured);
    if(configured&&loaded.connected)$('#replyRun').disabled=false;
    if(saved.gemini_fallback_until===null)$('#replyAiFallback').hidden=true;
    status('返信設定をクラウドに保存しました。'+(saved.enabled?'有効':'停止中')+' · '+(saved.mode==='auto'?'自動投稿':'下書きのみ'));
  }finally{fields.disabled=false;submit.disabled=false;updateDailyModeState();}
});};
$('#replyFilter').onchange=renderQueue;$('#replySearch').oninput=()=>{if(loaded?.fans)renderFans();};
section.addEventListener('toggle',e=>{if(e.target.open&&e.target.contains($('#replyFans')))void loadFans();},true);
$('#replyHistoryClose').onclick=()=>$('#replyHistoryPanel').hidden=true;
$('#replyMore').onclick=()=>task(()=>showHistory(person,true));
function renderKeyState(){
  if(!keyConnections){$('#replyKeyState').textContent='「登録状態を確認」で保存先の状態を確認できます。';return;}
  const id=$('#replyKeyProfile').value;
  $('#replyKeyState').textContent=`${{default:'接続1',secondary:'接続2',third:'接続3'}[id]}：${keyConnections.find(c=>c.id===id)?.configured?'登録済み（貼り付けると更新します）':'未登録'}`;
}
$('#replyKeyProfile').onchange=()=>{$('#replyApiKey').value='';$('#replyKeyMessage').textContent='';renderKeyState();};
$('#replyCopySecretName').onclick=()=>task(async()=>{const name={default:'GEMINI_API_KEY',secondary:'GEMINI_API_KEY_SECONDARY',third:'GEMINI_API_KEY_THIRD'}[$('#replyKeyProfile').value];await navigator.clipboard.writeText(name);status(`Secret名 ${name} をコピーしました。`);});
$('#replyKeyLogin').onclick=()=>document.querySelector('#syncBtn').click();
async function saveKey(){
  const field=$('#replyApiKey'),message=$('#replyKeyMessage');
  if(keySaving){message.textContent='登録処理中です。結果が出るまでお待ちください。';return;}
  if(!cloudSync.signedIn){message.textContent='「ログイン・同期設定を開く」から所有者でログインし、もう一度登録してください。';return;}
  if(!field.value.trim()){message.textContent='Gemini APIキーを入力欄に貼り付けてください。';field.focus();return;}
  const profile=$('#replyKeyProfile').value;
  keySaving=true;$('#replyKeyFields').disabled=true;message.textContent='APIキーを登録しています。';
  try{
    const result=await call('key_save',{profile,key:field.value});
    keyConnections=result.connections;renderKeyState();
    const saved='接続'+({default:'1',secondary:'2',third:'3'})[profile]+'のAPIキーを登録しました。使用する場合は、上のGeminiの接続先を選んでクラウドに保存してください。';
    message.textContent=saved;status(saved);
    if(loaded){loaded.connections=keyConnections;const option=[...form.elements.namedItem('ai_connection').options].find(o=>o.value===profile);option.disabled=false;option.textContent=({default:'接続1（現在のアカウント）',secondary:'接続2',third:'接続3'})[profile]+' · 登録済み';}
  }catch(error){message.textContent=error.name==='TimeoutError'?'登録結果を確認できませんでした。「登録状態を確認」を押してから再試行してください。':error.message;status(message.textContent);}
  finally{field.value='';keySaving=false;$('#replyKeyFields').disabled=false;}
}
$('#replyKeySave').onclick=saveKey;
$('#replyKeyForm').onsubmit=e=>{e.preventDefault();saveKey();};
$('#replyKeyRefresh').onclick=async()=>{if(keySaving)return;try{const result=await call('key_status');keyConnections=result.connections;renderKeyState();$('#replyKeyMessage').textContent='Supabaseの登録状態を確認しました。';}catch(error){$('#replyKeyMessage').textContent=error.message;}};
renderKeyState();

$('#replyOpenaiForm').onsubmit=e=>{e.preventDefault();task(async()=>{const field=$('#replyOpenaiKey');try{await call('openai_key_save',{key:field.value});await load();status('OpenAIキーを保存しました。Lunaの接続テストを実行してください。');}finally{field.value='';}});};
$('#replyOpenaiTest').onclick=()=>task(async()=>{status('個人情報なしの確認文でLunaの接続を確認しています。');const result=await call('openai_check');await load();status('Lunaの接続を確認しました。「返信を作るAI」で選んでクラウドに保存してください。');$('#replyOpenaiState').textContent='Luna：接続テストOK。生成例：'+result.sample;});

const fanPanel=document.createElement('section');fanPanel.id='fanProfilePanel';fanPanel.className='panel';fanPanel.hidden=true;
fanPanel.innerHTML='<h3 id="fanProfileTitle"></h3><p class="reply-help">直近200件の本人コメントから、明示的な発言だけを整理します。性格・性的嗜好・年齢・住まいの推測は行いません。年齢と地域は返信AIへ渡しません。プロフィールを開いたときとAI返信生成時に更新します。</p><div id="fanAutoProfile"></div><label>あだ名（空欄なら自動候補）<input id="fanNickname" maxlength="20" placeholder="2〜20文字"></label><p id="fanNicknameCandidate" class="reply-help"></p><label class="reply-check"><input type="checkbox" id="fanNicknameEnabled"> 返信であだ名を使う</label><label>手書き備考（4000文字まで）<textarea id="fanManualNotes" rows="5" maxlength="4000" placeholder="好きな話題、苦手な話題、会話で大切にしたいことなど"></textarea></label><label class="reply-check"><input type="checkbox" id="fanUseNotes"> この備考を返信AIで使用する（選択中のAIへ送信）</label><p class="reply-help">手書き備考は自動更新で上書きしません。機微な情報や住所は記入しないでください。</p><div class="button-row"><button id="fanSaveNotes">備考を保存</button><button id="fanRefreshProfile">履歴から更新</button><button id="fanCloseProfile">閉じる</button></div><p id="fanProfileState" role="status"></p>';
section.append(fanPanel);let fanPerson='';
const fanPurchasePanel=document.createElement('section');fanPurchasePanel.className='fan-purchases';
fanPurchasePanel.append(textNode('h4','noteの記事別購入履歴'),textNode('p','Threadsからnoteの決済情報は取得できません。会話中の「買ったよ」は自己申告として記録します。実際の購入者データを照合したときだけ「購入確認済み（手動）」を選んでください。','reply-help'));
const fanPurchaseList=document.createElement('div'),fanPurchaseCount=textNode('p','','reply-help'),fanPurchaseActions=document.createElement('div');fanPurchaseActions.className='button-row';
const fanPurchaseAdd=textNode('button','購入履歴を追加'),fanPurchaseSave=textNode('button','購入履歴を保存');fanPurchaseAdd.type='button';fanPurchaseSave.type='button';
fanPurchaseActions.append(fanPurchaseAdd,fanPurchaseSave);fanPurchasePanel.append(fanPurchaseList,fanPurchaseCount,fanPurchaseActions);
fanPanel.insertBefore(fanPurchasePanel,fanPanel.querySelector('.button-row'));
let fanPurchaseRows=[];
const purchaseStatuses={self_reported:'自己申告（未照合）',confirmed:'購入確認済み（手動）',unconfirmed:'未確認',refunded:'返金・取消'};
function updateFanPurchaseCount(){fanPurchaseCount.textContent=fanPurchaseRows.length?fanPurchaseRows.length+' / 50件。記事が分からない報告は「記事未特定」のまま保存できます。':'登録済みの購入履歴はありません。購入したことを確認できる場合だけ追加してください。';fanPurchaseAdd.disabled=fanPurchaseRows.length>=50;}
function addFanPurchaseRow(entry={}){
 if(fanPurchaseRows.length>=50)return;
 entry={...entry};const row=document.createElement('article');row.className='reply-card';
 const fields={};
 function field(key,label,type,value,max){const box=document.createElement('label');box.append(textNode('span',label));const input=document.createElement(type==='textarea'?'textarea':'input');if(type!=='textarea')input.type=type;if(max)input.maxLength=max;if(type==='textarea')input.rows=2;input.value=value||'';box.append(input);row.append(box);fields[key]=input;return input;}
 field('article_title','記事名','text',entry.article_title,100).placeholder='記事未特定';
 field('article_url','購入記事のURL（分かる場合）','url',entry.article_url,500).placeholder='https://note.com/hanako47258/n/…';
 const statusLabel=document.createElement('label');statusLabel.append(textNode('span','購入状況'));const status=document.createElement('select');
 for(const [value,label] of Object.entries(purchaseStatuses)){const option=document.createElement('option');option.value=value;option.textContent=label;status.append(option);}
 status.value=entry.status in purchaseStatuses?entry.status:'unconfirmed';statusLabel.append(status);row.append(statusLabel);fields.status=status;
 field('purchased_at','購入日（分かる場合）','date',String(entry.purchased_at||'').slice(0,10));
 field('notes','購入履歴の備考','textarea',entry.notes,500);
 const source=({comment:'会話中の購入報告',manual:'手動登録・編集',import:'取込データ'})[entry.source]||'手動登録';
 row.append(textNode('small','記録元：'+source));
 if(entry.reported_at){const date=new Date(entry.reported_at);if(Number.isFinite(date.getTime()))row.append(textNode('small','報告日時：'+date.toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})));}
 if(entry.evidence_text)row.append(textNode('p','本人の報告：'+entry.evidence_text,'reply-help'));
 if(entry.evidence_comment_id)row.append(textNode('small','根拠のコメントID：'+entry.evidence_comment_id));
 const remove=textNode('button','この履歴を削除');remove.type='button';const state={entry,row,fields};
 remove.onclick=()=>{fanPurchaseRows=fanPurchaseRows.filter(item=>item!==state);row.remove();updateFanPurchaseCount();};row.append(remove);
 fanPurchaseRows.push(state);fanPurchaseList.append(row);updateFanPurchaseCount();
}
function renderFanPurchases(entries){fanPurchaseRows=[];fanPurchaseList.replaceChildren();for(const entry of (Array.isArray(entries)?entries:[]).slice(0,50))addFanPurchaseRow(entry);updateFanPurchaseCount();}
fanPurchaseAdd.onclick=()=>{addFanPurchaseRow({id:crypto.randomUUID(),article_title:'記事未特定',status:'unconfirmed',source:'manual'});fanPurchaseRows.at(-1)?.fields.article_title.focus();};
fanPurchaseSave.onclick=()=>task(async()=>{
 if(!fanPerson)return;
 const purchases=[];
 for(const {entry,fields} of fanPurchaseRows){
  if(!fields.article_url.reportValidity())return;
  const date=fields.purchased_at.value,purchased_at=date===String(entry.purchased_at||'').slice(0,10)?entry.purchased_at||null:date||null;
  const edited={article_title:fields.article_title.value.trim()||'記事未特定',article_url:fields.article_url.value.trim(),status:fields.status.value,purchased_at,notes:fields.notes.value.trim()};
  const changed=Object.entries(edited).some(([key,value])=>(entry[key]||null)!==(value||null));
  purchases.push({...entry,...edited,source:changed?'manual':entry.source||'manual'});
 }
 const username=fanPerson;await call('fan_purchases',{username,purchases});const fresh=await call('fan_profile',{username});if(fanPerson===username){renderFanPurchases(fresh.profile.note_purchases);$('#fanProfileState').textContent='記事別の購入履歴を保存しました。';}
});
async function showFanProfile(username){
 const result=await call('fan_profile',{username});fanPerson=username;const profile=result.profile;
 $('#fanProfileTitle').textContent=username+' のプロフィール';$('#fanAutoProfile').replaceChildren();
 const review=profile.auto_profile?.history_review;if(review?.comments)$('#fanAutoProfile').append(textNode('p','保存済み履歴 '+Number(review.comments).toLocaleString('ja-JP')+'件を確認済み（'+new Date(review.reviewed_at).toLocaleDateString('ja-JP',{timeZone:'Asia/Tokyo'})+'）。以降は直近200件から差分を更新します。','reply-help'));
 for(const [key,label] of Object.entries(FAN_PROFILE_FIELDS)){
  const entry=profile.auto_profile?.[key];const box=document.createElement('details');box.append(textNode('summary',label+'：'+(entry?.value||'未確認')));
  if(entry){box.append(textNode('p','根拠：'+entry.quote),textNode('small','コメントID '+entry.source_id+' · '+new Date(entry.at).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})));}
  if(Array.isArray(entry?.evidence))for(const evidence of entry.evidence){const detail=document.createElement('details');detail.append(textNode('summary',evidence.label),textNode('p',evidence.quote),textNode('small','コメントID '+evidence.source_id));box.append(detail);}
  $('#fanAutoProfile').append(box);
 }
 $('#fanNickname').value=profile.manual_nickname||'';$('#fanNicknameEnabled').checked=profile.nickname_enabled!==false;$('#fanNicknameCandidate').textContent='現在の呼び名：'+(profile.nickname||'使用しません');
 $('#fanManualNotes').value=profile.manual_notes||'';$('#fanUseNotes').checked=Boolean(profile.use_notes);renderFanPurchases(profile.note_purchases);$('#fanProfileState').textContent='本人の発言として記録しています。誤抽出・古い情報の可能性があるため根拠も確認してください。';fanPanel.hidden=false;openReplyMenu(fanPanel);fanPanel.scrollIntoView({behavior:'smooth'});
}
$('#fanSaveNotes').onclick=()=>task(async()=>{await call('fan_notes',{username:fanPerson,nickname:$('#fanNickname').value.trim(),nickname_enabled:$('#fanNicknameEnabled').checked,notes:$('#fanManualNotes').value,use_notes:$('#fanUseNotes').checked});$('#fanProfileState').textContent='備考を保存しました。';});
$('#fanRefreshProfile').onclick=()=>task(()=>showFanProfile(fanPerson));
$('#fanCloseProfile').onclick=()=>fanPanel.hidden=true;


$('#replyAnalyticsLoad').onclick=()=>task(async()=>{status('履歴を集計しています。');const result=await call('analytics');renderReplyAnalytics($('#replyAnalyticsResult'),result.analytics);status('分析を更新しました。');});



const igPanel=document.createElement('section');igPanel.className='panel';
igPanel.innerHTML='<h3>Instagram 投稿・リールのコメント返信</h3><p class="reply-help">同じ投稿では同じ利用者の最初のコメントだけに返信します。返信への再返信は行いません。初回有効化より前のコメント・本人が返信済みの人は対象外です。AI・口調・稼働時間・待ち時間・NG設定はThreadsと共通です。InstagramとThreadsの利用者の履歴は混同しません。</p><div class="button-row"><button id="igReplyLoad">Instagram設定を読み込む</button><button id="igReplyCheck">接続テスト</button><button id="igReplyRun">今すぐ確認</button></div><p id="igReplyState" role="status">所有者でログイン後、設定を読み込んでください。</p><form id="igReplySettings"><fieldset id="igReplyFields" disabled><label class="reply-check"><input id="igReplyEnabled" type="checkbox"> Instagramの自動処理を有効にする</label><label>返信モード<select id="igReplyMode"><option value="auto">自動返信する</option><option value="draft">下書き作成のみ</option></select></label><label>対象の投稿・リール<select id="igReplyPostLimit"><option value="1">最新1件</option><option value="2">最新2件</option><option value="3">最新3件</option><option value="4" selected>最新4件</option></select></label><button type="submit">Instagram設定を保存</button></fieldset></form><details><summary>Instagramの認証を登録・更新</summary><p class="reply-help">プロアカウントとコメント管理権限のあるアクセストークンが必要です。トークンはチャットに送らず、ここに貼り付けてください。本人アカウントとコメント取得を確認してからSupabase Vaultへ暗号化保存し、再表示しません。トークンの取得・更新はMeta側で行います。</p><label>認証方法<select id="igReplyHost"><option value="graph.facebook.com">Facebookログイン（Facebookページ連携）</option><option value="graph.instagram.com">Instagramログイン</option></select></label><label>InstagramユーザーID<input id="igReplyAccountId" inputmode="numeric" autocomplete="off" placeholder="数字のInstagramプロアカウントID"></label><label>アクセストークン<input id="igReplyToken" type="password" autocomplete="off" maxlength="4096" spellcheck="false"></label><label>APIバージョン<input id="igReplyVersion" value="v23.0" pattern="v[0-9]+[.][0-9]+"></label><button id="igReplyConnect" type="button">接続確認して登録</button><p><a href="https://developers.facebook.com/apps/" target="_blank" rel="noopener noreferrer">Metaのアプリ設定を開く</a></p></details><h4>Instagramの返信状況</h4><p class="reply-help">各投稿で1人1行。下書きはコピーしてInstagramから投稿できます。投稿結果が不明なものは自動再送しません。2分ごとに対象を巡回し、1回につき最大1件を処理します。</p><div id="igReplyQueue"></div>';
section.append(igPanel);
async function loadIgReplies(){const result=await call('ig_load');const cfg=result.settings;$('#igReplyFields').disabled=false;$('#igReplyEnabled').checked=cfg.enabled;$('#igReplyMode').value=cfg.mode;$('#igReplyPostLimit').value=cfg.post_limit;$('#igReplyHost').value=cfg.api_host||'graph.facebook.com';$('#igReplyAccountId').value=cfg.account_id||'';$('#igReplyVersion').value=cfg.graph_version||'v23.0';$('#igReplyState').textContent=(cfg.enabled?'有効':'停止中')+' · トークン'+(result.token_configured?'登録済み':'未登録')+(cfg.activated_at?' · 対象開始 '+new Date(cfg.started_at).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'}):' · 初回有効化以降のコメントが対象')+(cfg.last_error?' · '+cfg.last_error:'');const queue=$('#igReplyQueue');queue.replaceChildren();for(const c of result.replies||[]){const article=document.createElement('article');article.className='reply-card';article.append(textNode('strong',c.username+' · '+(labels[c.status]||c.status)),textNode('small',c.media_type+' / 投稿ID '+c.media_id),textNode('p',c.comment_text));if(c.reply_text){article.append(textNode('p',c.reply_text));const copy=textNode('button','返信をコピー');copy.onclick=()=>task(async()=>{await navigator.clipboard.writeText(c.reply_text);status('Instagram用の返信をコピーしました。');});article.append(copy);}if(c.error)article.append(textNode('p',c.error,'reply-error'));queue.append(article);}if(!result.replies?.length)queue.append(textNode('p','まだ収集済みの初回コメントはありません。'));}
$('#igReplyLoad').onclick=()=>task(loadIgReplies);
$('#igReplySettings').onsubmit=e=>{e.preventDefault();task(async()=>{await call('ig_save',{settings:{enabled:$('#igReplyEnabled').checked,mode:$('#igReplyMode').value,post_limit:Number($('#igReplyPostLimit').value)}});await loadIgReplies();status('Instagram返信の設定を保存しました。');});};
$('#igReplyCheck').onclick=()=>task(async()=>{const r=await call('ig_check');$('#igReplyState').textContent='Instagram '+r.username+' のコメント取得を確認しました。返信権限は初回投稿時にも確認します。';});
$('#igReplyRun').onclick=()=>task(async()=>{const r=await call('ig_run');await loadIgReplies();status('Instagram確認結果：'+({off:'停止中',outside_window:'稼働時間外',busy:'処理中',idle:'コメントを確認しました',published:'初回コメントに返信しました',draft:'下書きを作成しました',skipped:'返信済み等のためスキップ',quota_wait:'AI上限のため待機中'})[r.status]);});
$('#igReplyConnect').onclick=()=>task(async()=>{const token=$('#igReplyToken');try{await call('ig_connect',{connection:{account_id:$('#igReplyAccountId').value.trim(),api_host:$('#igReplyHost').value,graph_version:$('#igReplyVersion').value.trim(),token:token.value.trim().replace(/^Bearer\s+/i,'')}});await loadIgReplies();status('Instagramの接続情報を暗号化して登録しました。');}finally{token.value='';}});


// Keep the basic status visible; preserve forms, IDs and handlers inside native disclosures.
function openReplyMenu(panel){
  const menu=panel.matches('details')?panel:panel.querySelector(':scope > details.reply-menu');
  if(menu)menu.open=true;
}
function collapseReplyPanel(panel){
  panel.classList.add('reply-collapsible');
  const existing=panel.matches('details');
  const menu=existing?panel:document.createElement('details');
  menu.classList.add('reply-menu');
  let summary=existing?menu.querySelector(':scope > summary'):null;
  if(!summary){
    summary=document.createElement('summary');
    summary.textContent=panel.querySelector('h3')?.textContent.trim()||'相手のプロフィール・備考';
  }
  const content=document.createElement('div');content.className='reply-menu-content';
  for(const child of [...panel.childNodes])if(child!==summary)content.append(child);
  menu.append(summary,content);
  if(!existing)panel.append(menu);
  menu.open=false;
}
section.querySelectorAll(':scope > .panel:not(.reply-hero), :scope > .reply-panels > .panel').forEach(collapseReplyPanel);
const usageRefresh=$('#replyUsageRefresh'),usageResult=$('#replyUsageResult');
async function loadReplyUsage(){
  if(usageRefresh.disabled)return;
  usageRefresh.disabled=true;
  usageResult.textContent='使用量を集計しています…';
  try{
    const data=await call('usage');
    if(cloudSync.signedIn)renderReplyUsage(usageResult,data);
    else usageResult.replaceChildren();
  }catch(e){usageResult.textContent=e.message;}
  finally{usageRefresh.disabled=false;}
}
usageRefresh.addEventListener('click',loadReplyUsage);
usageResult.closest('details').addEventListener('toggle',event=>{
  if(event.currentTarget.open)loadReplyUsage();
});
