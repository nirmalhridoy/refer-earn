import { auth, db, onAuthStateChanged, doc, onSnapshot, RANK_LEVELS, collection, query, where, limit, getDocs, getCountFromServer, USERS } from "./firebase.js";
document.documentElement.dataset.pm2 = "1";   // tells app.js the new leaderboards exist (the old hidden one need not listen)

/* Premium layer. It only ADDS / adjusts things; your existing app.js logic is untouched. */

const $ = (id) => document.getElementById(id);
const safe = (name, fn) => { try { fn(); } catch (e) { console.error("premium:", name, e); } };
const money = (n) => `${Math.round(Number(n) || 0).toLocaleString("en-US")} ৳`;
let userData = null;

const style = document.createElement("style");
style.textContent = `
  .pm-hide{display:none!important}

  /* ---- header: logo, title, tiles ---- */
  .logo-area{gap:14px}
  .logo-area img.logo{width:60px;height:60px;border-radius:16px;border:3px solid #D4AF37;box-shadow:0 0 0 3px rgba(212,175,55,.18),0 8px 20px rgba(212,175,55,.35)}
  .logo-area h2{background:linear-gradient(90deg,#FFF3C4,#D4AF37 55%,#FFF3C4);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;letter-spacing:.3px}
  .logo-area p{display:inline-block;padding:1px 14px;margin-top:3px;color:#F3DA9E;font-weight:600;letter-spacing:.4px;
    border:2px solid rgba(212,175,55,.5);border-radius:999px;background:linear-gradient(135deg,rgba(212,175,55,.2),rgba(212,175,55,.04))}
  .header .container{flex-wrap:wrap}
  .header-actions{flex:1 1 100%}
  #pmHeaderBtns{display:flex;align-items:stretch;gap:7px;margin-left:auto}
  .pm-hbtn,#pmHeaderBtns .quick-nav-trigger{--hc:#D4AF37;min-width:0;box-sizing:border-box}
  .pm-hbtn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;flex:0 0 auto;
    padding:6px 9px 7px;color:#fff;cursor:pointer;position:relative;overflow:hidden;
    background:linear-gradient(165deg,rgba(255,255,255,.2),rgba(255,255,255,.04) 45%,rgba(0,0,0,.28)),linear-gradient(145deg,var(--hc),#0b1022 120%);
    border:2px solid var(--hc);border-radius:14px;
    box-shadow:0 6px 16px rgba(0,0,0,.45),0 0 14px var(--hc),inset 0 1px 0 rgba(255,255,255,.35);
    transition:transform .15s ease;-webkit-tap-highlight-color:transparent}
  .pm-hbtn:hover{transform:translateY(-2px)}
  .pm-hbtn:active{transform:scale(.94)}
  .pm-hb-ico{font-size:30px;line-height:1;filter:drop-shadow(0 2px 4px rgba(0,0,0,.5))}
  .pm-hb-lbl{font-size:19.5px;font-weight:800;white-space:nowrap;letter-spacing:.2px;text-shadow:0 1px 3px rgba(0,0,0,.6)}
  #pmProfileBtn{--hc:#3b82f6}
  #pmNoticeBtn{--hc:#D4AF37}
  #pmSearchBtn{--hc:#06b6d4}
  #pmRefreshBtn{--hc:#22c55e}
  .pm-hbtn-danger{--hc:#ef4444}
  #pmHeaderBtns .quick-nav-trigger{padding:6px 9px 7px;border-radius:14px;--hc:#a78bfa;border:2px solid var(--hc);
    background:linear-gradient(165deg,rgba(255,255,255,.2),rgba(255,255,255,.04) 45%,rgba(0,0,0,.28)),linear-gradient(145deg,var(--hc),#0b1022 120%);
    box-shadow:0 6px 16px rgba(0,0,0,.45),0 0 14px var(--hc),inset 0 1px 0 rgba(255,255,255,.35);animation:none}
  #pmHeaderBtns .quick-nav-btn{color:#fff;font-size:30px;filter:drop-shadow(0 2px 4px rgba(0,0,0,.5))}
  #pmHeaderBtns .quick-nav-btn-label{color:#fff;font-weight:800;text-shadow:0 1px 3px rgba(0,0,0,.6)}

  .header{backdrop-filter:none!important;background:rgba(8,14,30,.98)!important;border-bottom:3px solid rgba(212,175,55,.55)!important}
  .logo-area img.logo{width:60px;height:60px;border-radius:16px;border:2px solid rgba(212,175,55,.75);box-shadow:0 0 0 3px rgba(212,175,55,.14),0 6px 16px rgba(0,0,0,.5)}
  .logo-area h2{background:linear-gradient(90deg,#FFF3C4,#D4AF37 60%,#F3DA9E);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}
  .logo-area p{background:linear-gradient(90deg,#7dd3fc,#c4b5fd);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;font-weight:600;letter-spacing:.8px}
  .quick-nav-trigger{animation:none!important}
  #pmHeaderBtns{gap:6px}
  .pm-hbtn,#pmHeaderBtns .quick-nav-trigger{--ac:#D4AF37;padding:7px 5px 8px;min-width:0;
    border:2px solid var(--ac)!important;border-radius:14px!important;
    background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(255,255,255,.03) 42%,rgba(0,0,0,.3)),#10173a!important;
    box-shadow:0 6px 16px rgba(0,0,0,.5),0 0 14px var(--ac),inset 0 1px 0 rgba(255,255,255,.3)!important}
  .pm-hbtn .pm-hb-lbl,#pmHeaderBtns .quick-nav-btn-label{color:#fff!important}
  .pm-hb-ico,#pmHeaderBtns .quick-nav-btn{filter:drop-shadow(0 0 6px var(--ac));color:#fff}
  #pmProfileBtn{--ac:#60a5fa}#pmNoticeBtn{--ac:#fbbf24}#pmSearchBtn{--ac:#34d399}#pmRefreshBtn{--ac:#38bdf8}
  .pm-hbtn-danger{--ac:#ef4444}
  html.pm-lamp-off .lamp-chain-hit-area,html.pm-lamp-off .lamp-chain-hit-area::before,html.pm-lamp-off .lamp-hand-pointer,html.pm-lamp-off .live-dot{animation-play-state:paused!important}

  /* ---- search ---- */
  .pm-search-overlay{position:fixed;inset:0;z-index:99996;display:flex;justify-content:center;align-items:flex-start;
    padding:90px 16px 16px;background:rgba(3,5,14,.88)}
  .pm-search-panel{width:100%;max-width:640px;max-height:80vh;display:flex;flex-direction:column;
    padding:20px;border:3px solid var(--secondary,#D4AF37);border-radius:22px;
    background:linear-gradient(160deg,#17214a,#0b1022);box-shadow:0 20px 60px rgba(0,0,0,.6)}
  .pm-search-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}
  .pm-search-title{font-size:33px;font-weight:700;color:var(--secondary,#D4AF37)}
  #pmSearchInput{width:100%;height:56px;padding:0 16px;margin-bottom:12px;font-size:24px;color:#fff;
    background:rgba(5,8,22,.8);border:3px solid rgba(217,174,81,.5);border-radius:14px;outline:none}
  #pmSearchInput:focus{border-color:var(--secondary,#D4AF37)}
  #pmSearchList{overflow-y:auto;display:flex;flex-direction:column;gap:8px}
  .pm-search-item{display:block;width:100%;text-align:left;padding:14px 16px;font-size:28px;font-weight:700;
    color:var(--text-light,#D6DCEA);background:rgba(255,255,255,.04);border:2px solid transparent;border-radius:12px}
  .pm-search-item:hover,.pm-search-item:active{color:#fff;border-color:var(--secondary,#D4AF37);background:rgba(217,174,81,.12)}
  .pm-search-empty{padding:18px;text-align:center;font-size:26px;color:var(--text-muted,#A9B2C9)}

  /* ---- profile extras ---- */
  .pm-pinfo-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin-top:16px}
  .pm-pinfo{display:flex;align-items:center;gap:12px;min-width:0;padding:16px;border:2px solid rgba(212,175,55,.4);border-radius:18px;background:linear-gradient(145deg,var(--card2,#161F36),var(--bg2,#0C1120));box-shadow:0 8px 20px rgba(0,0,0,.35)}
  .pm-pinfo-ico{flex:0 0 auto;display:flex;align-items:center;justify-content:center;width:54px;height:54px;font-size:28px;border-radius:14px;background:rgba(212,175,55,.14);border:2px solid rgba(212,175,55,.45)}
  .pm-pinfo > div{min-width:0}
  .pm-pinfo small{display:block;font-size:22.5px;font-weight:600;color:var(--text-muted,#A9B2C9)}
  .pm-pinfo b{display:block;font-size:28px;line-height:1.3;color:#fff;word-break:break-all}
  .pm-pinfo-gold b{color:var(--secondary,#D4AF37)}
  @media (max-width:560px){.pm-pinfo-grid{grid-template-columns:1fr}}
`;
document.head.appendChild(style);

/* ===== 1. Header: Menu, Refresh, Logout, Search — in the empty space at the top right ===== */
function buildHeader() {
  const container = document.querySelector(".header .container");
  const actions = document.querySelector(".header-actions");
  const trigger = document.querySelector(".quick-nav-trigger");
  const logout = $("logoutBtn");
  const old = $("refreshBtn");
  if (!container || $("pmHeaderBtns")) return;
  if (old) old.classList.add("pm-hide"); // removed from Quick Actions (element kept for its handler)

  const mk = (id, ico, lbl) => {
    const b = document.createElement("button");
    b.type = "button"; b.id = id; b.className = "pm-hbtn";
    b.innerHTML = `<span class="pm-hb-ico">${ico}</span><span class="pm-hb-lbl">${lbl}</span>`;
    return b;
  };
  const group = document.createElement("div");
  group.id = "pmHeaderBtns";

  // order: Profile, Notice, Search, Refresh, Logout, Menu
  const profile = mk("pmProfileBtn", "👤", "Profile");
  profile.addEventListener("click", () => {
    const el = $("profile");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  const notice = mk("pmNoticeBtn", "📢", "Notice");
  notice.addEventListener("click", () => {
    const el = $("broadcast");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  const search = mk("pmSearchBtn", "🔍", "Search");
  search.addEventListener("click", openSearch);
  const refresh = mk("pmRefreshBtn", "🔄", "Refresh");
  refresh.addEventListener("click", () => { if (old) old.click(); else location.reload(); });

  group.appendChild(profile);
  group.appendChild(profile);
  group.appendChild(notice);
  group.appendChild(search);
  group.appendChild(refresh);
  if (logout) {
    logout.className = "pm-hbtn pm-hbtn-danger";
    logout.innerHTML = '<span class="pm-hb-ico">🚪</span><span class="pm-hb-lbl">Logout</span>';
    group.appendChild(logout);
  }
  if (trigger) group.appendChild(trigger);

  container.insertBefore(group, actions || null);

  const sync = () => { const h = logout ? logout.hidden : false; refresh.hidden = h; search.hidden = h; notice.hidden = h; profile.hidden = h; };
  if (logout) new MutationObserver(sync).observe(logout, { attributes: true, attributeFilter: ["hidden"] });
  sync();
}

/* ===== 2. Extra nav links: "Bonus" -> RANK & BONUS, "Board" -> Leaderboard ===== */
function navLinks() {
  const add = (href, txt, afterHref) => {
    const a0 = document.querySelector(`.nav a[href="${afterHref}"]`);
    if (!a0 || document.querySelector(`.nav a[href="${href}"]`)) return;
    const a = document.createElement("a");
    a.href = href; a.textContent = txt;
    a0.insertAdjacentElement("afterend", a);
  };
  const info = document.querySelector("#rankSection .rank-info-card");
  if (info) {
    info.id = "rankBonus";
    const h = document.querySelector(".header");
    info.style.scrollMarginTop = "0px";
  }
  add("#rankBonus", "Bonus", "#rankSection");
  add("#referralContest", "Board", "#referralTeam");
}

/* ===== Search: pick where you want to go ===== */
const KEYS = {
  dashboard: "dashboard balance income ড্যাশবোর্ড ব্যালেন্স আয়",
  profile: "profile edit প্রোফাইল",
  referral: "referral link copy রেফারেল লিংক",
  statisticsSection: "statistics stats পরিসংখ্যান",
  referralTeam: "team টিম লেভেল",
  taskHub: "task tasks কাজ টাস্ক",
  dailySpin: "bonus spin lucky daily বোনাস স্পিন",
  rankSection: "rank progress র‍্যাংক",
  rankBonus: "rank bonus র‍্যাংক বোনাস",
  referralContest: "contest কন্টেস্ট",
  walletActivitySection: "wallet activity ওয়ালেট",
  withdraw: "withdraw টাকা তোলা উইথড্র",
  withdrawHistorySection: "withdraw history উইথড্র হিস্টোরি",
  taskHistorySection: "task history approved",
  transactionSection: "transaction লেনদেন",
  notifications: "notification নোটিফিকেশন",
  leaderboard: "leaderboard board লিডারবোর্ড",
  support: "support help সাপোর্ট সাহায্য",
  rejectedTaskSection: "rejected reject বাতিল",
  activityListSection: "recent activity",
  accountStatusSection: "account status",
  activation: "activation অ্যাক্টিভেশন active",
  commission: "commission কমিশন level",
  referralHistorySection: "referral history",
  broadcast: "notice broadcast নোটিশ",
  contact: "contact যোগাযোগ",
  faq: "faq প্রশ্ন"
};
function searchItems() {
  const items = [];
  document.querySelectorAll(".quick-nav-link").forEach((a) => {
    items.push({ target: a.dataset.target, title: a.textContent.trim().replace(/^[\d-]+\.\s*/, "") });
  });
  [["commission", "💰 Referral Commission"], ["rankBonus", "🎖️ Rank & Bonus"], ["referralHistorySection", "📜 Referral History"],
   ["broadcast", "📢 Notice"], ["contact", "📞 Contact"], ["faq", "❓ FAQ"]]
    .forEach(([t, title]) => { if (!items.some((i) => i.target === t)) items.push({ target: t, title }); });
  return items;
}
function renderSearch(q) {
  const list = $("pmSearchList");
  const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
  const res = searchItems().filter((i) => {
    const hay = (i.title + " " + (KEYS[i.target] || "")).toLowerCase();
    return tokens.every((t) => hay.includes(t));
  });
  list.innerHTML = res.length
    ? res.map((i) => `<button type="button" class="pm-search-item" data-t="${i.target}">${i.title.replace(/</g, "&lt;")}</button>`).join("")
    : `<div class="pm-search-empty">কিছু পাওয়া যায়নি। অন্য শব্দ লিখুন।</div>`;
}
function closeSearch() { const o = $("pmSearchOverlay"); if (o) o.classList.add("pm-hide"); }
function openSearch() {
  let o = $("pmSearchOverlay");
  if (!o) {
    o = document.createElement("div");
    o.id = "pmSearchOverlay";
    o.className = "pm-search-overlay pm-hide";
    o.innerHTML = `<div class="pm-search-panel">
      <div class="pm-search-head"><div class="pm-search-title">🔍 Search</div><button type="button" class="close-btn" id="pmSearchClose">✕</button></div>
      <input id="pmSearchInput" type="text" placeholder="কোথায় যেতে চান? (যেমন: withdraw, task, bonus)" autocomplete="off">
      <div id="pmSearchList"></div></div>`;
    document.body.appendChild(o);
    o.addEventListener("click", (e) => { if (e.target === o) closeSearch(); });
    $("pmSearchClose").addEventListener("click", closeSearch);
    $("pmSearchInput").addEventListener("input", (e) => renderSearch(e.target.value));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSearch(); });
    $("pmSearchList").addEventListener("click", (e) => {
      const b = e.target.closest(".pm-search-item");
      if (!b) return;
      const el = document.getElementById(b.dataset.t);
      closeSearch();
      if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    });
  }
  $("pmSearchInput").value = "";
  renderSearch("");
  o.classList.remove("pm-hide");
  setTimeout(() => $("pmSearchInput").focus(), 60);
}

/* ===== 3. Lamp switch while logged in: only the light turns on/off, no form ===== */
function lampGuard() {
  const handle = (e) => {
    const b = e.target.closest && e.target.closest("#lampChainBtn");
    if (!b || !auth.currentUser) return;
    if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const chain = $("lampChain"), stage = $("lampStage"), card = $("authCard");
    if (chain && !chain.classList.contains("chain-pulling")) {
      chain.classList.add("chain-pulling");
      setTimeout(() => chain.classList.remove("chain-pulling"), 600);
    }
    if (stage) stage.classList.toggle("lamp-on");
    if (card) card.hidden = true;
  };
  document.addEventListener("click", handle, true);
  document.addEventListener("keydown", handle, true);
}

/* ===== My Profile: details that were missing (real data from your database) ===== */
function profileExtras() {
  const sec = $("profile");
  if (!sec || $("pmProfileExtras")) return;
  const box = sec.querySelector(".container") || sec;
  box.insertAdjacentHTML("beforeend", `
    <div class="pm-pinfo-grid" id="pmProfileExtras">
      <div class="pm-pinfo" id="pmUidCard" style="cursor:pointer" title="Tap to copy"><span class="pm-pinfo-ico">🔗</span><div><small id="pmUidLabel">Referral Link</small><b id="pmUid">--</b></div></div>
      <div class="pm-pinfo"><span class="pm-pinfo-ico">🎖️</span><div><small>Current Rank</small><b id="pmRank">--</b></div></div>
      <div class="pm-pinfo"><span class="pm-pinfo-ico">👤</span><div><small>Upline Name</small><b id="pmUpName">--</b></div></div>
      <div class="pm-pinfo"><span class="pm-pinfo-ico">🔑</span><div><small>Upline Referral Code</small><b id="pmUpCode">--</b></div></div>
      <div class="pm-pinfo pm-pinfo-gold"><span class="pm-pinfo-ico">🏅</span><div><small>My Position</small><b id="pmPos">--</b></div></div>
      <div class="pm-pinfo pm-pinfo-gold"><span class="pm-pinfo-ico">👥</span><div><small>Total Active Referrals</small><b id="pmTotalActive">--</b></div></div>
      <div class="pm-pinfo pm-pinfo-gold"><span class="pm-pinfo-ico">👛</span><div><small>Wallet Balance</small><b id="pmWallet">--</b></div></div>
      <div class="pm-pinfo pm-pinfo-gold"><span class="pm-pinfo-ico">📈</span><div><small>Total Earnings</small><b id="pmEarn">--</b></div></div>
      <div class="pm-pinfo pm-pinfo-gold"><span class="pm-pinfo-ico">🧑‍💻</span><div><small>Active Income</small><b id="pmProfActive">--</b></div></div>
      <div class="pm-pinfo pm-pinfo-gold"><span class="pm-pinfo-ico">🌐</span><div><small>Passive Income</small><b id="pmProfPassive">--</b></div></div>
    </div>`);
  $("pmUidCard").addEventListener("click", async () => {
    if (!userData || !userData.referralCode) return;
    const link = `${(window.SITE_URL || (window.location.origin + window.location.pathname.replace(/index\.html$/, ""))).replace(/\/?$/, "/")}?ref=${userData.referralCode}`;
    try { await navigator.clipboard.writeText(link); } catch {}
    const l = $("pmUidLabel");
    l.textContent = "Copied ✓";
    setTimeout(() => { l.textContent = "Referral Link"; }, 1300);
  });
}
function renderExtras(d) {
  if (!$("pmProfileExtras")) return;
  $("pmUid").textContent = d.referralCode ? `${(window.SITE_URL || (window.location.origin + window.location.pathname.replace(/index\.html$/, ""))).replace(/\/?$/, "/")}?ref=${d.referralCode}` : "--";
  let rk = d.rank || "Starter";
  if (typeof d.activeReferralCount === "number") {
    RANK_LEVELS.forEach((r) => { if (d.activeReferralCount >= r.minReferrals) rk = r.name; });
  }
  $("pmRank").textContent = rk;
  if ($("pmTotalActive")) $("pmTotalActive").textContent = String(Number(d.activeReferralCount) || 0);
  $("pmWallet").textContent = money(d.walletBalance);
  $("pmEarn").textContent = money(d.totalIncome);
  loadUpline(d);
  loadPosition(d);
}

/* Upline (the person whose referral code this user joined with) + my position among all users */
let uplineFor = "__none__", posFor = null;
async function loadUpline(d) {
  if (!$("pmUpName")) return;
  const code = d.referredBy || "";
  if (!code) { $("pmUpName").textContent = "No upline"; $("pmUpCode").textContent = "—"; uplineFor = ""; return; }
  $("pmUpCode").textContent = code;
  if (uplineFor === code) return;
  uplineFor = code;
  try {
    const s = await getDocs(query(collection(db, USERS), where("referralCode", "==", code), limit(1)));
    $("pmUpName").textContent = s.empty ? "--" : (s.docs[0].data().name || "--");
  } catch (e) { console.error("premium: upline", e); $("pmUpName").textContent = "--"; uplineFor = "__none__"; }
}
async function loadPosition(d) {
  if (!$("pmPos")) return;
  const n = Number(d.activeReferralCount) || 0;
  const w = Number(d.walletBalance) || 0;
  const key = n + "|" + w;
  if (posFor === key) return;
  posFor = key;
  try {
    // 1st: more Active Referrals ranks higher.  2nd (same Active Referrals): bigger wallet balance ranks higher.
    const higher = (await getCountFromServer(query(collection(db, USERS), where("activeReferralCount", ">", n)))).data().count;
    let tie = 0;
    try {
      tie = (await getCountFromServer(query(collection(db, USERS), where("activeReferralCount", "==", n), where("walletBalance", ">", w)))).data().count;
    } catch (e2) {
      const g = await getDocs(query(collection(db, USERS), where("activeReferralCount", "==", n)));
      g.forEach((x) => { if ((Number(x.data().walletBalance) || 0) > w) tie++; });
    }
    $("pmPos").textContent = "#" + (higher + tie + 1);
  } catch (e) { console.error("premium: position", e); posFor = null; }
}
setInterval(() => { if (userData && !document.hidden) { posFor = null; loadPosition(userData); } }, 120000);

/* ===== 6. Lucky Spin: inactive accounts CAN spin now; only frozen accounts are blocked ===== */
function spinGuard() {
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("#spinBtn");
    if (!b || !userData || !userData.isFrozen) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const m = $("warningMessage"), d = $("warningDialog");
    if (m && d) { m.textContent = "আপনার Account Frozen করা আছে।"; d.classList.remove("hidden"); }
  }, true);
}

/* Red debug box: only the false "app.js did not finish loading" warning is removed.
   A real "[JS Error]" box is never removed. */
let firebaseAnswered = false;
const BIG_TAGS = new Set(["MAIN", "HEADER", "FOOTER", "SECTION", "NAV", "SCRIPT", "STYLE", "LINK"]);
function dropFalseAlarm() {
  if (!firebaseAnswered) return;
  Array.from(document.body.children).forEach((el) => {
    if (BIG_TAGS.has(el.tagName) || el.id === "app" || el.children.length > 12) return;   // never read the big page containers
    const t = el.textContent || "";
    if (t.includes("সাইটে একটা Error ধরা পড়েছে") && t.includes("[সতর্কতা]") && !t.includes("[JS Error]")) el.remove();
  });
}
let alarmRaf = 0;
function watchAlarm() {
  // only direct children of <body> can be the alarm box, and only during the first 30 seconds
  const t0 = Date.now();
  const mo = new MutationObserver(() => {
    if (Date.now() - t0 > 30000) { mo.disconnect(); return; }
    if (alarmRaf) return;
    alarmRaf = requestAnimationFrame(() => { alarmRaf = 0; dropFalseAlarm(); });
  });
  mo.observe(document.body, { childList: true });
}

function scrollOffsets() {
  const hdr = document.querySelector(".header");
  const apply = () => {
    const H = hdr ? hdr.offsetHeight : 200;
    document.documentElement.style.scrollPaddingTop = (H + 6) + "px";
    document.querySelectorAll("main#app > section").forEach((s) => {
      const pt = parseFloat(getComputedStyle(s).paddingTop) || 0;
      s.style.scrollMarginTop = (-Math.max(0, pt - 12)) + "px";
    });
  };
  apply();
  window.addEventListener("resize", apply);
  window.addEventListener("load", () => { apply(); setTimeout(apply, 800); setTimeout(apply, 2500); });
  if (hdr && window.ResizeObserver) new ResizeObserver(apply).observe(hdr);
}

/* Anchors/menu/search jump so the section starts right under the sticky header */
function scrollFix() {
  const hd = document.querySelector(".header");
  if (!hd) return;
  const set = () => { document.documentElement.style.scrollPaddingTop = Math.max(0, hd.offsetHeight - 36) + "px"; };
  set();
  window.addEventListener("resize", set);
  if (window.ResizeObserver) new ResizeObserver(set).observe(hd);
  setTimeout(set, 600);
  setTimeout(set, 2000);
}

/* pause the always-running lamp animations while the lamp is off-screen (smoother scrolling) */
function pauseOffscreen() {
  const home = $("home");
  if (!home || !window.IntersectionObserver) return;
  new IntersectionObserver((en) => {
    document.documentElement.classList.toggle("pm-lamp-off", !en[0].isIntersecting);
  }).observe(home);
}

function renameNotice() {
  const t = document.querySelector("#broadcast .section-title");
  if (t) t.textContent = "📢 Notice";
}


/* ===== Section jump: every section starts right under the sticky header ===== */
function fixJump() {
  const header = document.querySelector(".header");
  if (!header) return;
  const apply = () => {
    const hh = header.offsetHeight;
    document.querySelectorAll("main > section, #home, #commission, #rankBonus").forEach((el) => {
      const pad = el.tagName === "SECTION" ? (parseFloat(getComputedStyle(el).paddingTop) || 0) : 0;
      el.style.scrollMarginTop = Math.max(0, hh + 10 - pad) + "px";
    });
  };
  apply();
  if (window.ResizeObserver) new ResizeObserver(apply).observe(header);
  window.addEventListener("resize", apply);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(apply);
  setTimeout(apply, 1500);
}

function init() {
  safe("renameNotice", renameNotice);
  safe("header", buildHeader);
  safe("scrollFix", scrollFix);
  safe("pauseOffscreen", pauseOffscreen);
  safe("navLinks", navLinks);
  safe("jump", fixJump);
  safe("scrollOffsets", scrollOffsets);
  safe("profile", profileExtras);
  safe("lamp", lampGuard);
  safe("spinGuard", spinGuard);
  safe("alarm", watchAlarm);
  onAuthStateChanged(auth, (user) => {
    firebaseAnswered = true;
    dropFalseAlarm();
    if (user) {
      onSnapshot(doc(db, "users", user.uid), (snap) => {
        if (!snap.exists()) return;
        userData = snap.data();
        renderExtras(userData);
      });
    } else {
      userData = null;
    }
  });
}
init();

/* Other parts load AFTER the page is ready, each separately. */
function bootRest() {
  Promise.all(["./premium2.js", "./premium3.js", "./premium4.js"].map((f) =>
    import(f).catch((e) => console.error(f, e)))).then(() => import("./premium5.js")).catch((e) => console.error("premium5", e));
}
bootRest();   // start straight away: the final design must be ready on the first screen, not after the "load" event
