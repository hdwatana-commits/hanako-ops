// Reuse the real navigation handlers, including the dynamically added Threads view.
(() => {
  const bar = document.querySelector(".nav-tabs");
  const top = document.querySelector(".topbar");
  const mobile = matchMedia("(max-width: 820px)");
  const primary = new Set(["brief", "products", "generator", "threads-replies"]);
  if (!bar || !top || !window.HTMLDialogElement?.prototype.showModal) return;

  function button(id, text) {
    const b = document.createElement("button");
    b.type = "button";
    b.id = id;
    b.textContent = text;
    return b;
  }

  const sheet = document.createElement("dialog");
  sheet.id = "opsSheet";
  sheet.setAttribute("aria-labelledby", "opsSheetTitle");
  sheet.innerHTML = '<div class="sheet-head"><h2 id="opsSheetTitle"></h2><button type="button">閉じる</button></div><div class="sheet-items"></div>';
  const list = sheet.querySelector(".sheet-items");
  const more = button("mobileMore", "メニュー");
  more.insertAdjacentHTML("afterbegin", '<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>');
  const index = button("mobileIndex", "目次");
  for (const trigger of [more, index]) {
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-controls", sheet.id);
  }
  document.body.append(sheet);
  bar.append(more);
  top.querySelector(".top-actions").prepend(index);
  document.documentElement.classList.add("ops-navigation");
  sheet.querySelector("button").onclick = () => sheet.close();
  sheet.addEventListener("click", e => {
    if (e.target !== sheet) return;
    const {top, left, right} = sheet.getBoundingClientRect();
    if (e.clientY < top || e.clientX < left || e.clientX > right) sheet.close();
  });
  mobile.addEventListener("change", () => sheet.close());
  function openSheet(title, mode) {
    document.querySelector("#dataMenu").open = false;
    sheet.querySelector("h2").textContent = title;
    sheet.querySelector(".sheet-search")?.remove();
    list.replaceChildren();
    sheet.dataset.mode = mode;
  }
  more.addEventListener("click", () => {
    openSheet("メニュー", "views");
    for (const tab of bar.querySelectorAll(".nav-tab:not([hidden])")) {
      if (primary.has(tab.dataset.view) || tab.id === "companyDashboardLink") continue;
      const item = document.createElement(tab.matches("a") ? "a" : "button");
      if (item.tagName === "A") item.href = tab.href;
      else item.type = "button";
      const icon = tab.querySelector(".nav-icon").cloneNode(true);
      icon.setAttribute("aria-hidden", "true");
      const label = tab.id === "roomCleanerLink" ? "ROOM整理" :
        tab.dataset.view === "room" ? "ROOM投稿" : tab.lastElementChild.textContent.trim();
      item.append(icon, label);
      if (tab.matches(".active")) item.setAttribute("aria-current", "page");
      item.onclick = event => {
        event.preventDefault();
        sheet.close();
        tab.click();
      };
      list.append(item);
    }
    const contents = document.createElement("button");
    contents.type = "button";
    contents.innerHTML = '<span class="nav-icon" aria-hidden="true">☷</span>画面の目次';
    contents.onclick = () => { sheet.close(); index.click(); };
    list.append(contents);
    sheet.showModal();
    sheet.scrollTop = 0;
  });

  // Collect headings when opened, so dynamically rendered menus and collapsed forms work.
  index.addEventListener("click", () => {
    const view = document.querySelector(".view.active");
    if (!view) return;
    openSheet("この画面の目次", "contents");
    const jump = (label, target) => {
      const row = document.createElement("button");
      row.type = "button";
      row.textContent = label;
      row.onclick = () => {
        sheet.close();
        if (!target) {
          window.scrollTo({ top: 0, behavior: "instant" });
          return;
        }
        if (target.tagName === "SUMMARY") target.parentElement.open = true;
        if (!target.hasAttribute("tabindex") && target.tagName !== "SUMMARY") target.tabIndex = -1;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start", behavior: "instant" });
      };
      list.append(row);
    };
    jump("ページの先頭へ ↑", null);
    for (const target of view.querySelectorAll("h3, summary")) {
      if (!target.getClientRects().length || target.closest("dialog,.reply-card,.reply-gif-group")) continue;
      if (target.matches("h3") && target.closest("details")?.querySelector("summary")?.textContent.trim() === target.textContent.trim()) continue;
      const label = target.innerText.replace(/(クリックで開閉|開く|閉じる|[＋+−])\s*$/g, "").replace(/クリックで開閉/g, "").trim();
      if (label) jump(label, target);
    }
    if (list.childElementCount > 10) {
      const search = document.createElement("input");
      search.type = "search";
      search.className = "sheet-search";
      search.placeholder = "目次を検索";
      search.setAttribute("aria-label", search.placeholder);
      const normalize = text => text.normalize("NFKC").toLowerCase().trim();
      search.oninput = () => {
        const query = normalize(search.value);
        for (const row of list.children) row.hidden = !normalize(row.textContent).includes(query);
      };
      list.before(search);
    }
    sheet.showModal();
    sheet.scrollTop = 0;
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && document.querySelector("#dataMenu").open) {
      document.querySelector("#dataMenu").open = false;
      document.querySelector("#dataMenu summary").focus();
    }
  });
})();
