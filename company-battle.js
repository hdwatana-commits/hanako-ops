/* Hanako Company: original, local-only RPG minigame. No business data is changed. */
(() => {
  "use strict";
  const BOSS_MAX = 3000, PARTY_MAX = 960, MAX_HEALS = 5;
  // Each intent is locked in before the player acts; changing a boss phase
  // changes the following forecast, never an already advertised attack.
  const INTENTS = Object.freeze([
    [{kind:"normal",damage:115},{kind:"heavy",damage:360},{kind:"barrier",damage:70},{kind:"normal",damage:135}],
    [{kind:"normal",damage:165},{kind:"heavy",damage:470},{kind:"barrier",damage:90},{kind:"normal",damage:185}],
    [{kind:"heavy",damage:590},{kind:"normal",damage:215},{kind:"barrier",damage:120},{kind:"normal",damage:225}]
  ]);
  function bossStage(boss) { return boss > BOSS_MAX * 2/3 ? 1 : boss > BOSS_MAX/3 ? 2 : 3; }
  function nextIntent(s) {
    const stage = bossStage(s.boss);
    return {...INTENTS[stage - 1][s.turn % 4],stage};
  }
  function describeIntent(intent, busy) {
    const heading = "第" + intent.stage + "形態｜" + (busy ? "反撃：" : "次：");
    if (intent.kind === "heavy") return heading + "大技 " + intent.damage + " → 防御！";
    if (intent.kind === "barrier") return heading + "結晶防壁 " + intent.damage + " → 回復・応援";
    return heading + "通常 " + intent.damage;
  }
  const BOSS_NAME = "星晶の番人";
  const TEAM_NAMES = {
    "社長":"きらめきの号令", "統括":"雷雲ストライク", "本部":"スターアナライズ",
    "ファッション":"リボンブレイク", "キッチン":"フライパン・スパーク",
    "子育て":"ドリームスター", "美容":"ルミナスミラー", "カレーうどん":"灼熱だしウェーブ"
  };
  const TEAM_EFFECTS = Object.freeze({
    "社長":"president", "統括":"command", "本部":"hq", "ファッション":"fashion",
    "キッチン":"kitchen", "子育て":"child", "美容":"beauty", "カレーうどん":"curry"
  });
  const UNIQUE_SKILLS = Object.freeze({
    "ハナ社長":"きらめきの号令", "トモ":"雷雲ストライク",
    "シオン":"星読みの一撃", "イロハ":"虹色アート", "アヤメ":"花晶の矢", "コハク":"きつねの光球",
    "アオイ":"リボンブレイク", "セナ":"トレンド斬り", "ユイ":"ハートショット", "リン":"ランウェイ閃光",
    "ミドリ":"スプーン旋風", "ナギ":"風のひらめき", "ツムギ":"フライパン斬り", "コト":"言霊スパーク", "マナ":"キッチン星弾",
    "コハル":"くまの星盾", "ヒナ":"ひなたの光", "ノノ":"おもちゃ星撃", "メイ":"絵本の魔法", "ニコ":"にこにこ光線",
    "スミレ":"ルミナスミラー", "レイ":"プリズム斬り", "ミオ":"パールシャワー", "サラ":"花びら幻術", "リオ":"ムーンリップ",
    "アカネ":"灼熱うどん波", "ダイチ":"スパイス地響き", "ソウ":"カレー流星"
  });
  let view = null, state = null, active = false, hintsEnabled = false, timers = new Set();
  const make = (tag, cls, label) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (label != null) n.textContent = label;
    return n;
  };
  const asText = v => typeof v === "string" ? v : "";
  const normalize = v => asText(v).trim().normalize("NFKC");
  const clearTimers = () => {
    timers.forEach(id => window.clearTimeout(id)); timers.clear();
  };
  const later = (fn, delay) => {
    if (!active || document.hidden) return;
    const id = window.setTimeout(() => { timers.delete(id); if (active && !document.hidden) fn(); }, delay);
    timers.add(id);
  };
  const reduce = () => !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function playerSkill(p) {
    if (!p) return "スターアタック";
    if (UNIQUE_SKILLS[p.key] || UNIQUE_SKILLS[p.name]) return UNIQUE_SKILLS[p.key] || UNIQUE_SKILLS[p.name];
    const role = p.role;
    if (/リサーチ/.test(role)) return "ひらめきの一撃";
    if (/品質|リーダー/.test(role)) return "完璧チェック";
    if (/コメント|返信/.test(role)) return "ハートシール";
    if (/分析|計測|調査/.test(role)) return "星読みの一撃";
    if (/制作|企画|画像|投稿/.test(role)) return "クリエイティブバースト";
    if (/カレー/.test(p.team)) return "灼熱だしウェーブ";
    return TEAM_NAMES[p.team] || "スターストライク";
  }
  function participantsOf(input) {
    const seen = new Set();
    return (Array.isArray(input) ? input : []).filter(p => {
      const n = normalize(p?.id) || normalize(p?.name);
      if (!normalize(p?.name) || !n || seen.has(n)) return false;
      seen.add(n); return true;
    }).map(p => ({
      name: asText(p.name), key: normalize(p.id) || normalize(p.name), team: asText(p.team), role: asText(p.role),
      portrait: p.portrait
    }));
  }
  function fresh(key, selection) {
    return {
      key, selected: selection || "", boss: BOSS_MAX, party: PARTY_MAX,
      turn: 0, charge: 0, buff: 0, counterBonus: 0, heals: MAX_HEALS, phase: "ready", busy: false,
      message: "星晶の番人が現れた！ 仲間を選んで戦おう。"
    };
  }
  function button(cls, label, action, handler) {
    const b = make("button", cls + " hb-action", label);
    b.type = "button"; b.dataset.action = action;
    b.addEventListener("click", handler); return b;
  }
  function meter(label, kind, max) {
    const field = make("div", "hb-hp hb-" + kind + "-hp");
    const text = make("span", kind === "party" ? "hb-hp-text hb-party-text" : "hb-hp-text");
    const track = make("div", "hb-hp-track");
    const fill = make("div", kind === "party" ? "hb-hp-fill hb-party-fill" : "hb-hp-fill");
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", label);
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", String(max));
    track.append(fill); field.append(text, track);
    return {field, text, track, fill, max, label};
  }
  function setMeter(m, value) {
    m.text.textContent = m.label + " " + value.toLocaleString("ja-JP") + "/" + m.max.toLocaleString("ja-JP");
    m.track.setAttribute("aria-valuenow", String(value));
    m.fill.style.width = (value / m.max * 100).toFixed(2) + "%";
    m.field.dataset.critical = value <= m.max * .25 ? "true" : "false";
  }
  function selected() {
    return view?.people.find(p => p.key === state?.selected) || view?.people[0];
  }
  function sfx(kind) {
    if (!active || document.hidden) return;
    try { view?.playSfx?.(kind); } catch (_) { /* audio is optional */ }
  }
  function chooseMember(key) {
    if (!view || !state || !active || document.hidden || state.busy || state.phase !== "ready" || !view.members.has(key)) return;
    state.selected = key;
    update();
  }
  function update() {
    if (!view || !state) return;
    setMeter(view.bossHp, state.boss);
    setMeter(view.partyHp, state.party);
    view.wrap.dataset.phase = state.phase;
    view.wrap.dataset.bossStage = String(bossStage(state.boss));
    const intent = state.pending?.intent || nextIntent(state);
    view.forecast.dataset.intent = state.phase === "ready" ? intent.kind : "normal";
    const showForecast = hintsEnabled && state.phase === "ready";
    view.forecast.hidden = !showForecast;
    const forecastText = showForecast ? describeIntent(intent, state.busy) : "";
    if (view.forecast.textContent !== forecastText) view.forecast.textContent = forecastText;
    if (view.hintButton) {
      view.hintButton.setAttribute("aria-pressed", String(hintsEnabled));
      view.hintButton.disabled = !active || document.hidden;
    }
    view.wrap.dataset.busy = String(state.busy);
    view.wrap.dataset.paused = String(!active || document.hidden);
    view.phase.textContent = "TURN " + String(state.turn).padStart(2, "0") + " ｜ 連携 " + "★".repeat(state.charge) + "☆".repeat(3 - state.charge) + (state.counterBonus ? " ｜ 反撃↑" : "");
    view.phase.setAttribute("aria-label", "ターン " + state.turn + "、連携ゲージ " + state.charge + "/3" + (state.counterBonus ? "、反撃強化中" : ""));
    if (view.msg.textContent !== state.message) view.msg.textContent = state.message;
    const p = selected();
    if (p) {
      view.select.value = p.key;
      view.skill.textContent = "技： " + playerSkill(p);
      view.skill.setAttribute("aria-label", p.name + "の固有技 " + playerSkill(p));
    }
    const disabled = !active || document.hidden || state.busy || state.phase !== "ready";
    for (const [key, node] of view.members) {
      const chosen = key === state.selected;
      node.classList.toggle("is-selected", chosen);
      node.setAttribute("aria-pressed", String(chosen));
      node.setAttribute("aria-disabled", String(disabled));
    }
    view.select.disabled = disabled;
    for (const control of view.actions) control.disabled = disabled;
    view.heal.disabled = disabled || state.heals <= 0;
    view.heal.textContent = "回復 " + state.heals;
    view.heal.setAttribute("aria-label", "仲間を回復、残り" + state.heals + "回");
    view.guard.title = "大技のダメージを80%軽減し、次の攻撃を強化";
    view.support.title = "次の攻撃2回を強化し、連携ゲージを2増やす";
    view.heal.title = "HPを最大420回復、残り" + state.heals + "回";
    view.team.title = "連携ゲージ3で強力な必殺技";
    view.team.textContent = state.charge >= 3 ? "連携必殺" : "総攻撃";
    view.team.setAttribute("aria-label", state.charge >= 3 ? "全員で連携必殺技" : "全員で総攻撃");
    view.result.hidden = state.phase === "ready";
    if (!view.result.hidden) {
      const win = state.phase === "victory";
      view.resultTitle.textContent = win ? "VICTORY!　大勝利！" : "ひと休みしましょう";
      view.resultText.textContent = win
        ? "ハナコカンパニーの力が星晶の番人を打ち破った！"
        : "星晶の番人に押されました。もう一度みんなで挑もう！";
      view.rematch.textContent = win ? "もう一度挑戦" : "再挑戦";
      view.rematch.disabled = !active || state.busy;
    }
  }
  function resetEffects() {
    if (!view) return;
    view.stage.classList.remove("is-hit");
    view.party.classList.remove("is-united");
    view.boss.classList.remove("is-hit");
    view.damage.textContent = "";
    view.effect.textContent = "";
    view.wrap.removeAttribute("data-effect");
    view.wrap.removeAttribute("data-skill-team");
    view.effect.hidden = true;
    for (const node of view.members.values()) node.classList.remove("is-acting");
  }
  function showEffect(kind, text, damage, actorKey, united = false) {
    if (!view || !active || document.hidden) return;
    resetEffects();
    view.wrap.dataset.effect = kind;
    if (kind === "skill" && actorKey) {
      const actor = view.people.find(p => p.key === actorKey);
      if (actor) view.wrap.dataset.skillTeam = actor.key === "ハナ社長" ? "president" : TEAM_EFFECTS[actor.team] || "other";
    }
    view.effect.textContent = text;
    view.effect.hidden = false;
    view.damage.textContent = damage;
    if (actorKey) view.members.get(actorKey)?.classList.add("is-acting");
    if (united) view.party.classList.add("is-united");
    if (["attack", "skill", "team"].includes(kind)) view.boss.classList.add("is-hit");
    if (kind === "enemy") view.stage.classList.add("is-hit");
  }
  function settle() {
    clearTimers(); resetEffects();
    if (state) state.busy = false;
    update();
  }
  function action(kind) {
    if (!active || !view || !state || state.phase !== "ready" || state.busy || document.hidden) return;
    const p = selected();
    if (!p) return;
    if (kind === "heal" && state.heals <= 0) return;
    const intent = nextIntent(state);
    state.busy = true;
    state.turn++;
    let damage = 0, heal = 0, guard = false, united = false, msg, effect = kind;
    const index = Math.max(0, view.people.findIndex(x => x.key === p.key));
    const bonus = (state.buff > 0 ? 90 : 0) + state.counterBonus;
    if (kind === "skill") {
      damage = 190 + ((index * 17 + state.turn * 13) % 69) + bonus;
      state.charge = Math.min(3, state.charge + 1);
      state.buff = Math.max(0, state.buff - 1); state.counterBonus = 0;
      msg = p.name + "の「" + playerSkill(p) + "」！ " + damage + "ダメージ！";
    } else if (kind === "team") {
      const max = state.charge >= 3;
      damage = (max ? 470 : 315) + bonus + state.charge * 22;
      state.charge = max ? 0 : Math.max(0, state.charge - 1);
      state.buff = Math.max(0, state.buff - 1); state.counterBonus = 0;
      united = true;
      msg = (max ? "みんなの連携必殺！ " : "みんなで総攻撃！ ") + damage + "ダメージ！";
    } else if (kind === "support") {
      state.buff = 2; state.charge = Math.min(3, state.charge + 2);
      effect = "support";
      msg = p.name + "がみんなを応援！ 連携ゲージと攻撃力アップ。";
    } else if (kind === "guard") {
      guard = true; state.charge = Math.min(3, state.charge + 1);
      if (intent.kind === "heavy") state.counterBonus = 140;
      msg = intent.kind === "heavy" ? "大技を防御！ 反撃の威力アップ。" : "みんなで防御！ ダメージを80%軽減。";
      united = true;
    } else if (kind === "heal") {
      heal = Math.min(PARTY_MAX - state.party, 420);
      state.party += heal; state.heals--; state.charge = Math.min(3, state.charge + 1);
      msg = "HPが" + heal + "回復！ 残り" + state.heals + "回。"; united = true;
    } else {
      state.busy = false; update(); return;
    }
    if (damage) {
      if (intent.kind === "barrier") damage = Math.round(damage * .4);
      damage = Math.min(damage, state.boss);
      msg = msg.replace(/\d+ダメージ！$/, damage + "ダメージ！") + (intent.kind === "barrier" ? " 防壁で60%軽減。" : "");
      state.boss = Math.max(0, state.boss - damage);
    }
    const win = state.boss === 0;
    const counter = win ? 0 : Math.min(state.party, guard ? Math.ceil(intent.damage * .2) : intent.damage);
    const result = win ? "victory" : state.party <= counter ? "defeat" : "ready";
    // The turn is fully accounted immediately; timers are visual only and cannot
    // leave unfinished attacks behind if the user switches screens.
    state.party = Math.max(0, state.party - counter);
    const attackText = damage ? "-" + damage : kind === "heal" ? "+" + heal + " HP" : kind === "support" ? "POWER UP!" : "GUARD!";
    const settledMessage = result === "victory"
      ? "星晶の番人を撃破！ みんなの勝利だ！"
      : result === "defeat" ? "みんなのHPがなくなった。再挑戦できます。"
      : msg + "　番人の" + (intent.kind === "heavy" ? "大技" : "反撃") + " " + counter + "。";
    state.message = msg;
    state.phase = "ready";
    state.pending = {result, message: settledMessage, intent};
    update();
    showEffect(effect, kind === "skill" ? playerSkill(p) : kind === "team" ? "オールスターアタック" : kind === "heal" ? "ヒーリングライト" : kind === "support" ? "応援の光" : "星の盾", attackText, kind === "skill" || kind === "support" ? p.key : "", united);
    sfx(kind === "support" ? "skill" : kind);
    const firstDelay = reduce() ? 45 : 680;
    const finishDelay = firstDelay + (reduce() ? 40 : 600);
    later(() => {
      if (win) return;
      state.message = settledMessage;
      update();
      showEffect("enemy", intent.kind === "heavy" ? "星晶の大技" : intent.kind === "barrier" ? "防壁からの反撃" : "星晶の反撃", "-" + counter, "", false);
      sfx("boss-hit");
    }, firstDelay);
    later(() => {
      state.phase = result; state.message = settledMessage; state.pending = null;
      settle();
      if (result !== "ready") sfx(result);
      if (result !== "ready") view?.rematch?.focus({preventScroll: true});
    }, finishDelay);
  }
  function finishPending() {
    if (state?.pending) {
      state.phase = state.pending.result;
      state.message = state.pending.message;
      state.pending = null;
    }
    if (state) state.busy = false;
  }
  function rematch() {
    if (!view || !active || document.hidden || state?.busy) return;
    const key = state.key, first = state.selected;
    settle();
    state = fresh(key, first);
    state.message = "再戦開始！ みんな、いくよー！";
    update(); sfx("retry"); view.select.focus({preventScroll: true});
  }
  function build(root, people, options, key) {
    const wrap = make("section", "hb-battle");
    wrap.setAttribute("aria-label", "ラストバトル：ハナコカンパニーのRPG");
    const top = make("div", "hb-topbar");
    const bossName = make("strong", "hb-boss-name", BOSS_NAME);
    const bossHp = meter("ボスHP", "boss", BOSS_MAX);
    const partyHp = meter("仲間HP", "party", PARTY_MAX);
    const phase = make("div", "hb-phase");
    const forecast = make("div", "hb-forecast");
    forecast.id = "battle-attack-hint"; forecast.hidden = true;
    forecast.setAttribute("role", "status"); forecast.setAttribute("aria-live", "polite");
    top.append(bossName, bossHp.field, partyHp.field, phase, forecast);
    const stage = make("div", "hb-stage");
    const boss = make("img", "hb-boss");
    boss.src = "company-battle-boss.svg"; boss.alt = BOSS_NAME; boss.draggable = false;
    const damage = make("span", "hb-damage"); damage.setAttribute("aria-hidden", "true");
    const effect = make("span", "hb-effect"); effect.setAttribute("aria-hidden", "true"); effect.hidden = true;
    const party = make("div", "hb-party");
    party.setAttribute("role", "group"); party.setAttribute("aria-label", "ハナコカンパニーの仲間：タップで技の使用者を選択");
    const members = new Map();
    people.forEach((p, index) => {
      const member = make("button", "hb-member"); member.type = "button";
      member.dataset.name = p.name; member.dataset.team = p.team;
      member.style.setProperty("--hb-i", String(index));
      member.setAttribute("aria-label", p.name + "：技を使う仲間に選択");
      const portrait = make("span", "hb-portrait"); portrait.setAttribute("aria-hidden", "true");
      if (p.portrait && p.portrait.nodeType === 1) portrait.append(p.portrait.cloneNode(true));
      const name = make("span", "hb-name", p.name);
      member.append(portrait, name);
      member.addEventListener("click", () => chooseMember(p.key));
      members.set(p.key, member); party.append(member);
    });
    const result = make("div", "hb-result"); result.hidden = true;
    result.setAttribute("role", "status");
    const resultTitle = make("h3", "hb-result-title");
    const resultText = make("p", "hb-result-text");
    const retry = button("hb-rematch", "もう一度挑戦", "retry", rematch);
    result.append(resultTitle, resultText, retry);
    stage.append(boss, damage, effect, party, result);
    const msg = make("p", "hb-message"); msg.setAttribute("role", "status"); msg.setAttribute("aria-live", "polite"); msg.setAttribute("aria-atomic", "true");
    const controls = make("div", "hb-controls");
    const selectRow = make("div", "hb-select-row");
    const label = make("label", "hb-select-label", "技を使う仲間");
    const select = make("select", "hb-select");
    select.setAttribute("aria-label", "技を使う仲間");
    people.forEach(p => { const option = make("option", "", p.name); option.value = p.key; select.append(option); });
    label.append(select); selectRow.append(label);
    select.addEventListener("change", () => chooseMember(select.value));
    const skills = make("div", "hb-skills");
    const skill = button("hb-skill", "技", "skill", () => action("skill"));
    const support = button("hb-skill", "応援", "support", () => action("support"));
    skills.append(skill, support);
    const actions = make("div", "hb-team-actions");
    const team = button("hb-team", "総攻撃", "team", () => action("team"));
    const guard = button("hb-guard", "防御", "guard", () => action("guard"));
    const heal = button("hb-heal", "回復", "heal", () => action("heal"));
    actions.append(team, guard, heal);
    controls.append(selectRow, skills, actions);
    const note = make("p", "hb-note", "※ゲーム内だけのバトルです。実際の業務・実績には影響しません。");
    wrap.append(top, stage, msg, controls, note);
    root.replaceChildren(wrap);
    const hintButton = root.parentElement?.querySelector("#battle-hint-toggle") || null;
    if (hintButton) {
      hintButton.onclick = () => {
        if (!active || document.hidden || !view || view.root !== root || !state) return;
        hintsEnabled = !hintsEnabled;
        update();
      };
    }
    view = {root, key, wrap, people, hintButton, playSfx: typeof options.playSfx === "function" ? options.playSfx : null,
      stage, boss, party, damage, effect, bossHp, partyHp, phase, forecast, msg, members, select, skill, team, heal, guard, support,
      result, resultTitle, resultText, rematch: retry, actions: [skill, support, team, guard, heal]};
  }
  function render(root, options = {}) {
    if (!(root instanceof HTMLElement)) return;
    const people = participantsOf(options.participants);
    if (!people.length) {
      clear(); root.replaceChildren(make("p", "hb-empty", "メンバー情報を読み込めませんでした。"));
      return;
    }
    const key = JSON.stringify(people.map(p => p.key));
    if (view && view.root === root && view.key === key && root.contains(view.wrap) && state) {
      view.people = people; view.playSfx = typeof options.playSfx === "function" ? options.playSfx : null;
      active = !document.hidden;
      update(); return;
    }
    clear();
    state = fresh(key, people[0].key);
    active = !document.hidden;
    build(root, people, options, key);
    update();
  }
  function stop() {
    active = false;
    clearTimers(); finishPending(); resetEffects(); update();
  }
  function clear() {
    stop();
    if (view?.hintButton) {
      view.hintButton.onclick = null;
      view.hintButton.disabled = true;
      view.hintButton.setAttribute("aria-pressed", "false");
    }
    if (view?.wrap.parentNode) view.wrap.remove();
    hintsEnabled = false;
    view = null; state = null;
  }
  const onVisibility = () => { if (document.hidden) stop(); };
  document.addEventListener("visibilitychange", onVisibility);
  window.HanakoCompanyBattle = Object.freeze({render, stop, clear});
})();
