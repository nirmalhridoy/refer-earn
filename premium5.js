/* Premium part 5 — sequential numbering, menu, frames, withdraw-condition text. */
const $ = (id) => document.getElementById(id);
const safe = (n, fn) => { try { fn(); } catch (e) { console.error("premium5:", n, e); } };

try {
  const weak = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  if (weak) document.documentElement.classList.add("pm5-lite");
  // "calm" mode = no endless decorative animations (they keep the CPU busy even when nothing happens).
  // Used on weaker phones, when data-saver is on, or when this phone measured slow before.
  const savedCalm = Number(localStorage.getItem("pm5-calm") || 0);
  const saver = navigator.connection && navigator.connection.saveData;
  if (weak || saver || (savedCalm && Date.now() - savedCalm < 7 * 864e5) || (navigator.deviceMemory && navigator.deviceMemory <= 4)) document.documentElement.classList.add("pm5-calm");
} catch (e) { /* ignore */ }

/* premium5.css is linked in index.html <head> */

const EMO = {
  quickActionsSection: "⚡", dashboard: "🏠", statisticsSection: "📊", dailySpin: "🎁",
  accountStatusSection: "📄", profile: "👤", referral: "🔗", referralTeam: "🌳",
  referralHistorySection: "📜", referralContest: "🏆", leaderboard: "🥇", rankSection: "📈",
  activityListSection: "🕒", taskHub: "📋", taskHistorySection: "✅", rejectedTaskSection: "❌",
  activation: "🔐", withdraw: "💸", withdrawHistorySection: "📜", transactionSection: "🧾",
  walletActivitySection: "👛", broadcast: "📢", notifications: "🔔", support: "🆘",
  contact: "📞", faq: "❓"
};
const NUM_RE = /^\s*\d+(?:\s*[-–]\s*\d+)?\s*[.)]\s*/;
const EMOJI_START = /^\p{Extended_Pictographic}/u;
const H3_WANTED = [/RANK\s*&\s*BONUS/i, /REFERRAL COMMISSION/i, /Telegram\s+official\s+site/i, /সমস্যার ধরন/, /^\W*Support Team/i, /প্রিমিয়াম সুবিধা|Premium Benefits/i];

function baseText(el) {
  if (el.querySelector(":scope > .pm5-no") && el.dataset.pm5t) return el.dataset.pm5t;
  return el.textContent.replace(NUM_RE, "").trim();
}
const ICON_RE = /^(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*\uFE0F?)\s*/u;
const H3_EMO = [[/সমস্যার ধরন/, "🧩"], [/Support Team/i, "👥"], [/Telegram\s+official\s+site/i, "📱"]];

function collect() {
  const out = [];
  document.querySelectorAll("#app h2.section-title, #app .rank-info-card > h3, #app #commission > h3, #app .benefits-card > h3, #app #support h3, #app #withdraw h3").forEach((el) => {
    if (el.id === "contestTitle" || el.closest(".modal, .hidden-modal")) return;
    const base = baseText(el);
    if (el.tagName === "H3" && !H3_WANTED.some((r) => r.test(base))) return;
    out.push({ el, base });
  });
  return out;
}

function numberAndMenu() {
  const items = collect();
  const links = [];
  items.forEach((it, i) => {
    const n = String(i + 1).padStart(2, "0");
    let label = it.base;
    if (it.el.closest("#broadcast")) label = label.replace(/^\W*Broadcast/i, "📢 Notice");
    let icon = "", rest = label;
    const m = label.match(ICON_RE);
    if (m) { icon = m[1]; rest = label.slice(m[0].length); }
    else {
      const host0 = it.el.tagName === "H2" ? it.el.closest("section") : it.el.closest(".card");
      icon = (host0 && EMO[host0.id]) || ((H3_EMO.find((x) => x[0].test(label)) || [])[1]) || "⭐";
    }
    const key = n + "|" + icon + "|" + rest;
    if (!it.el.querySelector(":scope > .pm5-no") || it.el.dataset.pm5Key !== key) {
      it.el.textContent = "";
      const b = document.createElement("span");
      b.className = "pm5-no"; b.textContent = n;
      const ic = document.createElement("span");
      ic.className = "pm5-ico"; ic.textContent = icon;
      it.el.append(b, ic, document.createTextNode(rest));
      it.el.dataset.pm5t = it.base;
      it.el.dataset.pm5Key = key;
    }
    it.el.classList.add(it.el.tagName === "H2" ? "pm5-h2" : "pm5-h3");

    const host = it.el.tagName === "H2" ? it.el.closest("section") : it.el.closest(".card");
    if (host && !host.id) host.id = "pm5-c" + n;
    const target = host ? host.id : "";
    const text = icon + " " + rest;
    if (target) links.push({ n, text, target });
  });

  let fi = 0;
  document.querySelectorAll("#app section > .container").forEach((c) => {
    if (c.querySelector(":scope > h2.section-title")) {
      c.classList.add("pm5-frame");
      fi++;
    }
  });

  const list = document.querySelector("#quickNavOverlay .quick-nav-list");
  if (list) {
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const html = zoomRowHtml() + links.map((l) => `<a href="#${l.target}" class="quick-nav-link" data-target="${l.target}"><b class="pm5-menu-no">${l.n}</b><span>${esc(l.text)}</span></a>`).join("");
    if (list.dataset.pm5 !== html) { list.innerHTML = html; list.dataset.pm5 = html; }
  }
}

document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest("#quickNavOverlay .quick-nav-link");
  if (!a) return;
  e.preventDefault();
  const t = document.getElementById(a.dataset.target);
  const ov = $("quickNavOverlay");
  if (ov) ov.classList.add("hidden");
  if (t) setTimeout(() => t.scrollIntoView({ behavior: "smooth", block: "start" }), 200);
}, true);

/* Withdraw: "+ 3 New Active Referral" is shown only after balance and tasks are met. */
function wdCondition() {
  const box = document.querySelector(".withdraw-condition-box span");
  const item = $("eligReferralItem");
  if (!box || !item) return;
  if (!box.querySelector(".pm5-refreq")) {
    box.innerHTML = 'প্রয়োজন: 10টি New Task <span class="pm5-refreq">+ 3টি New Active Referral</span>';
  }
  const sync = () => box.querySelector(".pm5-refreq").classList.toggle("show", item.style.visibility === "visible");
  if (!item.dataset.pm5) {
    item.dataset.pm5 = "1";
    new MutationObserver(sync).observe(item, { attributes: true, attributeFilter: ["style"] });
  }
  sync();
}

function tagProgress() {
  const bar = $("referralProgress");
  const card = bar && bar.closest(".card");
  if (card) card.classList.add("pm5-refprog");
}


/* Header title: 35px, shrinks only if it would be cut off by the buttons */
function fitHeader() {
  const h = document.querySelector(".logo-area h2");
  const p = document.querySelector(".logo-area p");
  const fit = (el, start, min) => {
    if (!el) return;
    let s = start, g = 0;
    el.style.setProperty("font-size", s + "px", "important");
    while (el.scrollWidth > el.clientWidth + 1 && s > min && g++ < 30) { s -= 1; el.style.setProperty("font-size", s + "px", "important"); }
  };
  fit(h, 33, 13);
  fit(p, 24, 11);
}

/* Nav rows: every row stays on ONE line - the font only shrinks (never grows past 24px / 25px) when a screen is too narrow */
function fitNav() {
  const rows = [...document.querySelectorAll(".nav .nav-row")];
  rows.forEach((row, i) => {
    const links = [...row.querySelectorAll("a")];
    if (!links.length || !row.clientWidth) return;
    const key = Math.round(row.clientWidth) + "|" + links.length + "|" + (document.fonts ? document.fonts.status : "");
    if (row.dataset.fitKey === key) return;
    let s = i === rows.length - 1 && rows.length > 1 ? 28 : 27, g = 0;
    links.forEach((a) => a.style.setProperty("font-size", s + "px", "important"));
    while (row.scrollWidth > row.clientWidth + 1 && s > 11 && g++ < 30) {
      s -= 0.5;
      links.forEach((a) => a.style.setProperty("font-size", s + "px", "important"));
    }
    row.dataset.fitKey = key;
  });
}

/* 00. Zoom: user can make the whole website smaller / bigger (saved on this phone) */
let pm5Zoom = 1;
try { pm5Zoom = parseFloat(localStorage.getItem("pm5-zoom")) || 1; } catch (e) { /* ignore */ }
function applyZoom(z) {
  pm5Zoom = Math.min(1.6, Math.max(0.6, Math.round(z * 100) / 100));
  if (pm5Zoom === 1) document.documentElement.style.removeProperty("zoom");
  else document.documentElement.style.zoom = String(pm5Zoom);
  try { localStorage.setItem("pm5-zoom", String(pm5Zoom)); } catch (e) { /* ignore */ }
  document.querySelectorAll(".pm5-zoomval").forEach((o) => { o.textContent = Math.round(pm5Zoom * 100) + "%"; });
  document.querySelectorAll(".nav .nav-row").forEach((r) => { delete r.dataset.fitKey; });
  setTimeout(() => { safe("fitnav", fitNav); safe("fit", fitHeader); safe("fithome", fitHomeTexts); }, 60);
}
function zoomRowHtml() {
  return '<div class="pm5-zoom-row"><b class="pm5-menu-no">00</b><span class="pm5-zoom-t">🔍 Zoom</span>' +
    '<button type="button" class="pm5-zbtn" data-z="-" aria-label="Zoom out">−</button>' +
    '<output class="pm5-zoomval">' + Math.round(pm5Zoom * 100) + '%</output>' +
    '<button type="button" class="pm5-zbtn" data-z="+" aria-label="Zoom in">+</button>' +
    '<button type="button" class="pm5-zbtn" data-z="0">⟳</button></div>';
}
function isStandalone() {
  return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
}
function refreshInstallBtn() {
  const b = document.querySelector(".pm5-install");
  if (!b) return;
  const done = isStandalone();
  b.classList.toggle("pm5-done", done);
  b.disabled = done;
  b.querySelector(".pm5-ii").textContent = done ? "✅" : "📲";
  b.querySelector(".pm5-it").textContent = done ? "App Installed" : "Install App Now";
}
function installHelp() {
  let m = document.getElementById("pm5InstallModal");
  if (!m) {
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    m = document.createElement("div");
    m.id = "pm5InstallModal";
    m.className = "pm5-modal";
    m.hidden = true;
    m.innerHTML = '<div class="pm5-mbox"><button type="button" class="pm5-mx" aria-label="Close">✕</button>' +
      '<div class="pm5-micon">📲</div><h4>Install Refer Earn &amp; Microjob</h4>' +
      (ios
        ? '<ol><li>Safari-এর নিচের <b>Share ⬆️</b> বাটনে চাপুন।</li><li><b>Add to Home Screen</b> বেছে নিন।</li><li><b>Add</b> চাপলেই অ্যাপ হোম স্ক্রিনে চলে আসবে।</li></ol>'
        : '<ol><li>ব্রাউজারের উপরের <b>⋮ (তিন ডট)</b> মেনুতে চাপুন।</li><li><b>Install app</b> অথবা <b>Add to Home screen</b> বেছে নিন।</li><li><b>Install</b> চাপলেই অ্যাপ ফোনে বসে যাবে।</li></ol>') +
      '<button type="button" class="pm5-mok">OK</button></div>';
    document.body.appendChild(m);
    const close = () => { m.hidden = true; };
    m.querySelector(".pm5-mx").addEventListener("click", close);
    m.querySelector(".pm5-mok").addEventListener("click", close);
    m.addEventListener("click", (e) => { if (e.target === m) close(); });
  }
  m.hidden = false;
}
async function installApp() {
  const ev = window.__pm5Prompt;
  if (!ev) { installHelp(); return; }
  try {
    ev.prompt();
    const r = await ev.userChoice;
    window.__pm5Prompt = null;
    if (r && r.outcome === "accepted") setTimeout(refreshInstallBtn, 800);
  } catch (e) { installHelp(); }
}
window.addEventListener("pm5-installed", refreshInstallBtn);

function initHomeZoom() {
  const box = document.querySelector("#home .lamp-container");
  if (!box || box.querySelector(".pm5-homebar")) return;
  const bar = document.createElement("div");
  bar.className = "pm5-homebar";
  bar.innerHTML =
    '<button type="button" class="pm5-install" aria-label="Install app"><span class="pm5-ii">📲</span><span class="pm5-it">Install App Now</span></button>' +
    '<div class="pm5-homezoom"><span class="pm5-zoom-t">🔍 Zoom</span>' +
    '<button type="button" class="pm5-zbtn" data-z="-" aria-label="Zoom out">−</button>' +
    '<output class="pm5-zoomval">' + Math.round(pm5Zoom * 100) + '%</output>' +
    '<button type="button" class="pm5-zbtn" data-z="+" aria-label="Zoom in">+</button>' +
    '<button type="button" class="pm5-zbtn" data-z="0" aria-label="Reset zoom">⟳</button></div>';
  box.appendChild(bar);
  bar.querySelector(".pm5-install").addEventListener("click", installApp);
  refreshInstallBtn();
}
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest(".pm5-zbtn");
  if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const z = b.dataset.z;
  applyZoom(z === "0" ? 1 : pm5Zoom + (z === "+" ? 0.05 : -0.05));
}, true);
if (pm5Zoom !== 1) applyZoom(pm5Zoom);

/* Logged-out page: header buttons are visible, but ask the visitor to log in first */
function toast(msg) {
  let t = document.querySelector(".pm5-toast");
  if (!t) { t = document.createElement("div"); t.className = "pm5-toast"; document.body.appendChild(t); }
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2800);
}
function guestGate() {
  const g = $("pmHeaderBtns");
  if (!g || g.dataset.pm5) return;
  g.dataset.pm5 = "1";
  g.addEventListener("click", (e) => {
    if (!document.body.classList.contains("pm5-guest")) return;
    const b = e.target.closest && e.target.closest(".pm-hbtn");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (b.id === "pmRefreshBtn") { location.reload(); return; }
    toast("🔐 আগে Login/Sign Up করুন — ল্যাম্পের সুইচ বক্সে ক্লিক করুন");
    const l = document.querySelector(".lamp-scene") || $("home");
    if (l) l.scrollIntoView({ behavior: "smooth", block: "center" });
  }, true);
}

/* Nav links: land with the target just below the sticky header (Bonus -> RANK & BONUS, Commission -> REFERRAL COMMISSION) */
function headerOffset() {
  const h = document.querySelector(".header");
  if (!h) return 0;
  const p = getComputedStyle(h).position;
  return p === "sticky" || p === "fixed" ? h.getBoundingClientRect().height : 0;
}
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest(".nav a[href^='#']");
  if (!a) return;
  const target = document.querySelector(a.getAttribute("href"));
  if (!target || target.offsetParent === null) return;
  // For whole sections land on the bordered box itself (not on the empty padding above it)
  const t = target.tagName === "SECTION" ? (target.querySelector(":scope > .pm5-frame, :scope > .container") || target) : target;
  e.preventDefault();
  const y = t.getBoundingClientRect().top + window.scrollY - headerOffset() - 6;
  window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
}, true);

/* Text two sizes bigger (+4px) inside the listed sections; titles/rank cards/task cards have their own CSS sizes */
const BUMP_ROOTS = ["#profile", "#referral", "#referralTeam", "#referralHistorySection", "#referralContest", "#rankSection", "#taskHub", ".support-categories-card", ".pm5-ben-card"];
const BUMP_SKIP = ".section-title,.pm5-h3,.pm5-no,.pm5-ico,.rb-section,.task-card,.premium-welcome-banner,svg,script,style";
function bumpText() {
  const todo = [];
  BUMP_ROOTS.forEach((sel) => document.querySelectorAll(sel).forEach((root) => {
    root.querySelectorAll("*:not([data-pm5fs])").forEach((el) => {
      if (el.closest(BUMP_SKIP)) return;
      let hasText = false;
      for (const n of el.childNodes) { if (n.nodeType === 3 && n.nodeValue.trim()) { hasText = true; break; } }
      if (hasText) todo.push(el);
      else if (el.children.length) el.setAttribute("data-pm5fs", "0");
    });
  }));
  if (!todo.length) return;
  const sizes = todo.map((el) => parseFloat(getComputedStyle(el).fontSize) || 0);
  todo.forEach((el, i) => {
    if (!sizes[i]) return;
    el.style.setProperty("font-size", (sizes[i] + (el.id === "pmUid" ? 1 : el.closest("#profile") ? 7 : 4)) + "px", "important");
    el.setAttribute("data-pm5fs", "1");
  });
}

/* Dashboard card text = Statistics card text (same sizes) */
function syncDashFonts() {
  const h3 = document.querySelector("#statisticsSection .stat-card h3");
  const h2 = document.querySelector("#statisticsSection .stat-card h2");
  if (!h3 || !h2) return;
  const a = getComputedStyle(h3), b = getComputedStyle(h2), r = document.documentElement.style;
  r.setProperty("--pm5-sh3", a.fontSize); r.setProperty("--pm5-sh3w", a.fontWeight);
  r.setProperty("--pm5-sh2", b.fontSize); r.setProperty("--pm5-sh2w", b.fontWeight);
}

/* Rank names (e.g. Grandmaster) always on one line: shrink the font only when needed */
function fitRankNames() {
  const hs = [...document.querySelectorAll("#rankSection .rb-card h4")];
  if (!hs.length || !hs[0].clientWidth) return;
  const key = Math.round(hs[0].clientWidth) + "|" + hs.length + "|" + (document.fonts ? document.fonts.status : "");
  if (hs[0].dataset.fitKey === key) return;
  hs.forEach((h) => { h.style.removeProperty("font-size"); h.style.whiteSpace = "nowrap"; });
  hs.forEach((h) => {
    let s = (parseFloat(getComputedStyle(h).fontSize) || 24) + 3, g = 0;
    h.style.setProperty("font-size", s + "px", "important");
    while (h.scrollWidth > h.clientWidth + 1 && s > 12 && g++ < 20) { s -= 1; h.style.setProperty("font-size", s + "px", "important"); }
  });
  hs[0].dataset.fitKey = key;
}

/* My Profile: Active / Passive income cards show the same numbers as the Dashboard cards */
function syncProfileIncome() {
  [["pmActiveIncome", "pmProfActive"], ["pmPassiveIncome", "pmProfPassive"]].forEach(([from, to]) => {
    const a = $(from), b = $(to);
    if (!a || !b) return;
    if (b.textContent !== a.textContent) b.textContent = a.textContent;
    if (!a.dataset.pm5Sync) {
      a.dataset.pm5Sync = "1";
      new MutationObserver(() => { const t = $(to); if (t && t.textContent !== a.textContent) t.textContent = a.textContent; })
        .observe(a, { childList: true, characterData: true, subtree: true });
    }
  });
}

/* Notification filter tabs -> premium cards (same look as RANK & BONUS cards) */
const NF = {
  all:         { ico: "🔔", name: "All",         sub: "সব নোটিফিকেশন", unit: "Total",  c1: "#F3DA9E", c2: "#D4AF37" },
  unread:      { ico: "📩", name: "Unread",      sub: "এখনো দেখেননি",  unit: "Unread", c1: "#FDA4AF", c2: "#E11D48" },
  earnings:    { ico: "💰", name: "Earnings",    sub: "Income", unit: "Total",  c1: "#FFE27A", c2: "#C9961A" },
  tasks:       { ico: "📋", name: "Tasks",       sub: "Task Update",    unit: "Total",  c1: "#93C5FD", c2: "#2563EB" },
  withdrawals: { ico: "💸", name: "Withdrawals", sub: "Payment", unit: "Total",  c1: "#86EFAC", c2: "#16A34A" },
  rank:        { ico: "🏆", name: "Rank",        sub: "Rank Update",    unit: "Total",  c1: "#D8B4FE", c2: "#7E22CE" },
  system:      { ico: "⚙️", name: "System",      sub: "Notices", unit: "Total", c1: "#7DF0FF", c2: "#0891B2" },
  withdrawhistory: { ico: "📜", name: "Withdraw History", sub: "Request Log", unit: "Requests", c1: "#FDBA74", c2: "#EA580C", newLabel: "Pending" }
};
function notifCards() {
  const tabs = document.querySelector("#notifications .notif-filter-tabs");
  if (tabs && !tabs.querySelector('[data-filter="withdrawhistory"]')) {
    const nb = document.createElement("button");
    nb.type = "button"; nb.className = "notif-filter-btn"; nb.dataset.filter = "withdrawhistory"; nb.textContent = "Withdraw History";
    tabs.appendChild(nb);
  }
  const btns = document.querySelectorAll("#notifications .notif-filter-btn");
  if (!btns.length) return;
  btns.forEach((b) => {
    const m = NF[b.dataset.filter];
    if (!m || b.classList.contains("pm-nf")) return;
    b.classList.add("pm-nf");
    b.style.setProperty("--c1", m.c1);
    b.style.setProperty("--c2", m.c2);
    b.innerHTML = `<span class="pm-nf-tag pm-nf-tag-sel">✓ Selected</span><span class="pm-nf-tag pm-nf-tag-new"><i></i><b class="pm-nf-newn">0</b> ${m.newLabel || "New"}</span><span class="pm-nf-logo" aria-hidden="true">${m.ico}</span><span class="pm-nf-name">${m.name}</span><span class="pm-nf-sub">${m.sub}</span><span class="pm-nf-box"><small>${m.unit}</small><b class="pm-nf-num">0</b></span>`;
  });
  const c = window.__pmNotifCounts;
  if (!c) return;
  btns.forEach((b) => {
    const f = b.dataset.filter;
    const n = b.querySelector(".pm-nf-num");
    if (!n) return;
    const v = Number(c[f]) || 0;
    const fresh = f === "all" ? (Number(c.unread) || 0) : f === "unread" ? 0 : (c.newBy && Number(c.newBy[f])) || 0;
    if (n.textContent !== String(v)) n.textContent = String(v);
    const nn = b.querySelector(".pm-nf-newn");
    if (nn && nn.textContent !== String(fresh)) nn.textContent = String(fresh);
    b.dataset.new = fresh > 0 ? "1" : "0";
    b.dataset.zero = v === 0 ? "1" : "0";
    b.setAttribute("aria-label", `${NF[f].name}: ${v}${fresh ? `, ${fresh} new` : ""}`);
  });
}
document.addEventListener("pm-notif-counts", () => safe("notifcards", notifCards));

/* Activation: "50 taka welcome bonus" banner right under the fee card */
function actBonus() {
  const fee = document.querySelector("#activation .activation-fee-card");
  if (!fee || document.getElementById("pmActBonus")) return;
  const d = document.createElement("div");
  d.id = "pmActBonus";
  d.className = "pm-act-bonus";
  d.innerHTML = '<span class="pm-ab-gift" aria-hidden="true">🎁</span><div class="pm-ab-body"><span class="pm-ab-tag">✦ WELCOME BONUS</span><p>অ্যাকাউন্ট অ্যাক্টিভ হওয়ার সাথে সাথে আপনার <b>Wallet Balance</b>-এ <b class="pm-ab-amt">৫০ টাকা</b> যোগ হবে।</p></div><span class="pm-ab-coin"><small>পাবেন</small><b>৳50</b></span>';
  fee.insertAdjacentElement("afterend", d);
}

/* Activation / Withdraw text tweaks (idempotent) */
function textFixes() {
  // gold "না"
  document.querySelectorAll("#activation .warning-text").forEach((el) => {
    if (el.querySelector(".pm-na") || !el.textContent.includes("ব্যবহার করবেন না")) return;
    el.innerHTML = el.innerHTML.replace("ব্যবহার করবেন না", 'ব্যবহার করবেন <span class="pm-na">না</span>');
  });
  // remove the two lines that are no longer wanted
  document.querySelectorAll("#activation .warning-notice-list li").forEach((li) => {
    if (li.textContent.includes("ভুল তথ্য দিলে রিকোয়েস্ট বাতিল")) li.remove();
  });
  document.querySelectorAll("#activation .info-notice-list li").forEach((li) => {
    if (li.textContent.includes("Wallet Balance-এ") && li.textContent.includes("যোগ হবে")) li.remove();
  });
  // RANK & BONUS: remove "— Admin-এর কোনো ভূমিকা নেই"
  document.querySelectorAll(".rank-info-subtitle").forEach((el) => {
    if (el.textContent.includes("Admin-এর কোনো ভূমিকা নেই")) el.textContent = el.textContent.replace(/\s*—\s*Admin-এর কোনো ভূমিকা নেই,?/, ",").replace(/\s+,/, ",");
  });
  // Referral Contest -> Live Leaderboard (title), old notice and contest history removed
  const rc = document.querySelector("#referralContest .section-title");
  if (rc && rc.textContent.includes("Referral Contest")) {
    const tw = document.createTreeWalker(rc, NodeFilter.SHOW_TEXT);
    let n; while ((n = tw.nextNode())) { if (n.nodeValue.includes("Referral Contest")) { n.nodeValue = n.nodeValue.replace("Referral Contest", "Live Leaderboard"); break; } }
  }
  const hist = document.getElementById("contestHistoryContainer");
  if (hist) { const c = hist.closest(".card"); if (c) c.style.setProperty("display", "none", "important"); }
  const lbBox = document.getElementById("pmLiveLb");
  if (lbBox) { const t = lbBox.closest(".card"); const tt = t && t.querySelector(".leaderboard-card-title"); if (tt) tt.style.setProperty("display", "none", "important"); }
  // Help & Support: only the one sentence stays
  document.querySelectorAll("#support .card > p").forEach((el) => {
    if (el.textContent.includes("অথবা অন্য কোনো সমস্যার জন্য")) el.textContent = "যেকোনো সমস্যার জন্য আমাদের Support Team-এর সাথে সরাসরি যোগাযোগ করুন।";
  });
  // "Telegram Official Channel" -> "Telegram Channel" (link unchanged)
  document.querySelectorAll("#support .action-grid a").forEach((el) => {
    if (el.textContent.includes("Telegram Official Channel")) el.textContent = el.textContent.replace("Telegram Official Channel", "Telegram Channel");
  });
  // Statistics: last card note keeps only the bonus part
  const nn = document.getElementById("pmStatNextNote");
  if (nn && /^আরও\s*\d+\s*টি\s*Active Referral\s*•\s*/.test(nn.textContent)) nn.textContent = nn.textContent.replace(/^আরও\s*\d+\s*টি\s*Active Referral\s*•\s*/, "");
  // "Payment Method" -> "Payment Method (সিলেক্ট করুন)"
  document.querySelectorAll("#activation .pay-label, #withdraw .pay-label").forEach((el) => {
    if (el.querySelector(".pay-sel") || el.textContent.trim() !== "Payment Method") return;
    el.innerHTML = 'Payment Method <span class="pay-sel">(সিলেক্ট করুন)</span>';
  });
}
/* ---- Whole site: words one size bigger (+3px); numbers / values keep their size; words that would not fit are shrunk a little ---- */
const ALL_SKIP = "script,style,noscript,svg,canvas,img,input,textarea,select,option,.tl-logo,#home,#welcomePanel,.pm5-no,.pm5-ico,.logo-area h2,.logo-area p,.nav a,#rankSection .rb-card h4";
const VAL_CLS = ".profile-info-value,.profile-referral-code,.pm-pinfo b,.pf-tile-t b,.pf-stat b,.cm-amt,.commission-chain-gain,.lb-score b,.lb-score-sm b,.tl-count b,.pm-wh-sum b,.withdraw-overview-item strong,.dashboard-grid .card h1,.dashboard-grid .card h2,.pm-nf-num,.pm-nf-newn,.pm-ab-coin b,.pm-ab-amt";
const FIT_BOX = ".card,button,a,.pm5-tile,.lb-top,.lb-row,.rk-chip,.task-category-card,.rb-card,.cm-level,.cm-node,.cm-recv,.pm-nf,.pm-pinfo,.profile-info-item,.withdraw-overview-item,.eligibility-item,.pay-method,.pf-tile,.pf-stat,td,th,li";
const BUMP_ALL = 3;
function ownText(el) { let s = ""; for (const n of el.childNodes) if (n.nodeType === 3) s += n.nodeValue; return s.trim(); }
function isValueText(t) {
  const d = (t.match(/[0-9০-৯]/g) || []).length;
  const l = (t.match(/\p{L}/gu) || []).length;
  return d > 0 && d >= l;
}
let fitCtx = null;
function fitWords(list) {
  fitCtx = fitCtx || document.createElement("canvas").getContext("2d");
  list.forEach((o) => {
    const el = o.el;
    for (let g = 0; g < 10; g++) {
      const cs = getComputedStyle(el);
      const size = parseFloat(cs.fontSize);
      if (!size || size <= o.base) break;
      let box = el;
      while (box && getComputedStyle(box).display === "inline") box = box.parentElement;
      if (!box) break;
      const bcs = getComputedStyle(box);
      const avail = box.clientWidth - parseFloat(bcs.paddingLeft) - parseFloat(bcs.paddingRight);
      if (avail <= 20) break;
      fitCtx.font = cs.fontStyle + " " + cs.fontWeight + " " + size + "px " + cs.fontFamily;
      const txt = (el.textContent || "").trim();
      let w = 0;
      if (cs.whiteSpace.indexOf("nowrap") === 0) w = fitCtx.measureText(txt).width;
      else txt.split(/\s+/).forEach((x) => { w = Math.max(w, fitCtx.measureText(x).width); });
      let over = w > avail + 1;
      if (!over) {
        const host = el.closest(FIT_BOX);
        if (host && host !== el) {
          const r = el.getBoundingClientRect(), h = host.getBoundingClientRect();
          if (h.width && (r.right > h.right + 1 || r.left < h.left - 1)) over = true;
        }
      }
      if (!over) break;
      el.style.setProperty("font-size", (size - 1) + "px", "important");
    }
  });
}
function bumpAll() {
  const work = [];
  document.body.querySelectorAll("*").forEach((el) => {
    const t = ownText(el);
    if (!t || el._pm5k === t) return;
    if (el.closest(ALL_SKIP)) return;
    work.push({ el, t });
  });
  if (!work.length) return;
  const sizes = work.map((w) => parseFloat(getComputedStyle(w.el).fontSize) || 0);
  const fits = [];
  work.forEach((w, i) => {
    const el = w.el, t = w.t, s = sizes[i];
    el._pm5k = t;
    if (!s) return;
    const hasLetters = /\p{L}/u.test(t);
    const value = el.matches(VAL_CLS) || isValueText(t);
    if (value) {
      if (el._pm5b !== undefined) { el.style.setProperty("font-size", el._pm5b + "px", "important"); delete el._pm5b; }
      else if (!el._pm5f) { el.style.setProperty("font-size", s + "px", "important"); el._pm5f = 1; }
      return;
    }
    if (!hasLetters) return;
    if (el._pm5b !== undefined) { fits.push({ el, base: el._pm5b }); return; }
    el._pm5b = s;
    let add = BUMP_ALL;
    if (el.closest("#activation .activation-fee-card p")) add = 0;                     // one size smaller than now
    else if (el.closest(".lb-hint")) add = 0;                                            // one size smaller than now
    else if (el.closest("#referralHistorySection")) add = 0;                              // one size smaller than the global bump
    else if (el.closest("#dashboard .premium-welcome-banner p")) add = -BUMP_ALL;      // two sizes smaller than the global bump
    else if (el.closest("#dashboard")) add = BUMP_ALL * 2;                            // one more size
    el.style.setProperty("font-size", (s + add) + "px", "important");
    fits.push({ el, base: s });
  });
  fitWords(fits);
}

/* Home: the two badges (Referral & Earning Platform / Live Platform) sit above the lamp, left side - visible also when logged out */
let homeResizeBound = false;
function homeLampSpacing() {
  const box = document.querySelector("#home .lamp-container");
  const wrap = box && box.querySelector(":scope > .pm-home-tags");
  const stage = box && box.querySelector(".lamp-stage-outer");
  const svg = stage && stage.querySelector("svg.lamp-svg");
  if (!wrap || !stage || !wrap.offsetHeight) return false;
  const k = wrap.getBoundingClientRect().height / wrap.offsetHeight || 1;
  const sr = stage.getBoundingClientRect();
  let visTop = sr.top, visBottom = sr.bottom;
  try {                                     // where the lamp is really drawn (the svg has empty space above and below)
    const bb = svg.getBBox(), vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect();
    const s = Math.min(r.width / vb.width, r.height / vb.height);
    const offY = (r.height - vb.height * s) / 2;
    visTop = r.top + offY + (bb.y - vb.y) * s;
    visBottom = r.top + offY + (bb.y + bb.height - vb.y) * s;
  } catch (e) { /* use the stage box */ }
  // 1) the lamp touches "Live Platform"
  const d1 = visTop - wrap.getBoundingClientRect().bottom;
  if (Math.abs(d1) >= 1.5) {
    const cur = parseFloat(getComputedStyle(box).paddingTop) || 0;
    const want = cur - d1 / k;
    if (want >= 20) box.style.setProperty("padding-top", want + "px", "important");
    else {
      box.style.setProperty("padding-top", "20px", "important");
      stage.style.position = "relative";
      stage.style.top = ((parseFloat(stage.style.top) || 0) - (d1 - (cur - 20) * k) / k) + "px";
    }
    return true;
  }
  // 2) the caption box sits right under the lamp
  const cap = box.querySelector(".lamp-caption");
  if (cap) {
    const d2 = cap.getBoundingClientRect().top - visBottom - 3 * k;
    if (Math.abs(d2) >= 1.5) {
      const m = parseFloat(cap.style.marginTop);
      const base = isNaN(m) ? (parseFloat(getComputedStyle(cap).marginTop) || 0) : m;
      cap.style.setProperty("margin-top", (base - d2 / k) + "px", "important");
      return true;
    }
  }
  // 3) the right-hand box (Welcome To / registration form) starts level with the two badges
  for (const id of ["welcomePanel", "authCard"]) {
    const panel = document.getElementById(id);
    if (!panel || panel.hidden || !panel.offsetHeight) continue;
    const d3 = panel.getBoundingClientRect().top - wrap.getBoundingClientRect().top;
    if (Math.abs(d3) >= 1.5) {
      const m = parseFloat(panel.style.marginTop) || 0;
      panel.style.setProperty("margin-top", (m - d3 / k) + "px", "important");
      return true;
    }
  }
  return false;
}
/* zoomed / narrow: Home words never leave their box */
function fitHomeTexts() {
  const sel = "#authCard .lamp-brand-title span, #authCard .lamp-brand-tagline, #authCard .wt-chip, #authCard label, #authCard button, #authCard .auth-tab, #welcomePanel .pm-wt, #welcomePanel h1 span, #welcomePanel p, #welcomePanel .wtb-txt, #home .pm-home-tags .hero-badge";
  const els = [...document.querySelectorAll(sel)].filter((e) => e.offsetParent !== null);
  els.forEach((e) => e.style.removeProperty("font-size"));
  fitWords(els.map((e) => ({ el: e, base: 13 })));
}
let homeSpaceN = 0;
function homeSpaceLoop() { if (homeSpaceN++ < 8 && homeLampSpacing()) setTimeout(homeSpaceLoop, 120); else homeSpaceN = 0; }
function homeTag() {
  const box = document.querySelector("#home .lamp-container");
  if (!box) return;
  let wrap = box.querySelector(":scope > .pm-home-tags");
  if (!wrap) { wrap = document.createElement("div"); wrap.className = "pm-home-tags"; box.appendChild(wrap); }
  ["#home .hero-badge-accent", "#home .hero-badge-live"].forEach((sel) => {
    const b = document.querySelector(sel);
    if (b && b.parentElement !== wrap) wrap.appendChild(b);
  });
  const h1 = document.querySelector("#welcomePanel h1");
  if (h1 && !h1.querySelector(".pm-wt")) {
    for (const n of h1.childNodes) {
      if (n.nodeType === 3 && /welcome/i.test(n.nodeValue)) {
        const s = document.createElement("span");
        s.className = "pm-wt"; s.textContent = n.nodeValue.trim();
        n.replaceWith(s);
        break;
      }
    }
  }
  const tg = document.querySelector("#authCard .lamp-brand-tagline");
  if (tg && !tg.dataset.pmChips) {
    tg.dataset.pmChips = "1";
    tg.innerHTML = '<span class="wt-chip wt-blue">💼 Work</span><span class="wt-chip wt-gold">💰 Earn</span><span class="wt-chip wt-green">💸 Withdraw</span>';
  }
  const ttl = document.querySelector("#welcomePanel h1 > span:not(.pm-wt)");
  if (ttl && !ttl.parentElement.classList.contains("pm-title-card")) {
    const card = document.createElement("div"); card.className = "pm-title-card";
    ttl.replaceWith(card); card.appendChild(ttl);
  }
  fitHomeTexts();
  homeSpaceLoop();
  if (!homeResizeBound) { homeResizeBound = true; window.addEventListener("resize", () => setTimeout(() => { fitHomeTexts(); homeSpaceLoop(); }, 120)); window.addEventListener("load", () => setTimeout(() => { fitHomeTexts(); homeSpaceLoop(); }, 300)); }
}

let t = null;
let runN = 0, heavyDirty = true, lastRun = 0, hiddenPending = false;
const HEAVY_ZONES = "#rankSection,#dashboard,#statisticsSection,#home,.nav,.header";

/* pause the endless animations of everything that is off screen */
function offscreenPause() {
  if (!("IntersectionObserver" in window)) return;
  if (!offscreenPause.io) offscreenPause.io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("pm-off", !e.isIntersecting)), { rootMargin: "200px 0px" });
  document.querySelectorAll("#home, main#app > section, footer").forEach((el) => { if (!el._pmIo) { el._pmIo = 1; offscreenPause.io.observe(el); } });
}
/* measure the real speed once: a slow phone switches the decorative animations off for the next 7 days */
function speedProbe() {
  if (document.documentElement.classList.contains("pm5-calm") || document.hidden) return;
  let n = 0, t0 = 0, last = 0, worst = 0;
  const tick = (t) => {
    if (document.hidden) return;
    if (!t0) { t0 = t; last = t; }
    worst = Math.max(worst, t - last); last = t;
    if (++n < 45) return requestAnimationFrame(tick);
    const avg = (t - t0) / (n - 1);
    if (avg > 26) { document.documentElement.classList.add("pm5-calm"); try { localStorage.setItem("pm5-calm", String(Date.now())); } catch (e) { /* ignore */ } }
  };
  requestAnimationFrame(tick);
}

function run() {
  lastRun = Date.now(); runN++;
  const heavy = runN <= 4 || heavyDirty;      // layout-heavy fitting only at start and when something relevant changed
  heavyDirty = false;
  const ap = $("app");
  document.body.classList.toggle("pm5-guest", !!(ap && ap.hasAttribute("hidden")));
  safe("number", numberAndMenu);
  safe("wd", wdCondition);
  safe("prog", tagProgress);
  safe("gate", guestGate);
  if (heavy) { safe("fit", fitHeader); safe("fitnav", fitNav); }
  safe("homezoom", initHomeZoom);
  safe("profincome", syncProfileIncome);
  safe("bump", bumpText);
  if (heavy) { safe("dashfonts", syncDashFonts); safe("ranknames", fitRankNames); }
  safe("notifcards", notifCards);
  safe("actbonus", actBonus);
  safe("textfixes", textFixes);
  if (heavy) safe("hometag", homeTag);
  safe("bumpall", bumpAll);
  safe("offscreen", offscreenPause);
}
function schedule() {
  clearTimeout(t);
  if (document.hidden) { hiddenPending = true; return; }          // nothing to do while the tab is in the background
  const wait = Math.max(500, 1500 - (Date.now() - lastRun));        // at most about once per 1.5 s
  t = setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(run, { timeout: 2000 }) : run()), wait);
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && hiddenPending) { hiddenPending = false; schedule(); } });

run();
const obsRoot = $("app") || document.body;
new MutationObserver((recs) => {
  for (let i = 0; i < recs.length && i < 40; i++) { const tg = recs[i].target; if (tg.closest && tg.closest(HEAVY_ZONES)) { heavyDirty = true; break; } }
  schedule();
}).observe(obsRoot, { childList: true, subtree: true });
const heavyNow = () => { heavyDirty = true; safe("fit", fitHeader); safe("fitnav", fitNav); safe("ranknames", fitRankNames); };
addEventListener("resize", heavyNow);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(heavyNow);
new MutationObserver(schedule).observe(document.body, { childList: true });
const appEl = $("app");
if (appEl) new MutationObserver(() => { heavyDirty = true; run(); }).observe(appEl, { attributes: true, attributeFilter: ["hidden"] });
[800, 2500].forEach((ms) => setTimeout(run, ms));
setTimeout(speedProbe, 4500);

/* First screen = final design: index.html keeps the page invisible until the fonts are in and the first layout pass is done */
(function reveal() {
  const fonts = document.fonts && document.fonts.load
    ? Promise.race([Promise.all([document.fonts.load("500 20px Poppins"), document.fonts.load("700 20px Poppins")]), new Promise((r) => setTimeout(r, 1800))])
    : Promise.resolve();
  fonts.catch(() => {}).then(() => {
    safe("fonts-fit", () => { heavyDirty = true; run(); });
    requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add("pm-ready")));
  });
})();
