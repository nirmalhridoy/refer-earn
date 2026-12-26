import {
  auth, db, provider,
  onAuthStateChanged, signInWithPopup, signOut,
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  updatePassword, reauthenticateWithCredential, EmailAuthProvider,
  doc, setDoc, getDoc, updateDoc,
  collection, getDocs,
  query, where, orderBy, limit,
  serverTimestamp, increment, onSnapshot, runTransaction,
  USERS, WITHDRAWS, ACTIVATIONS, TRANSACTIONS, BROADCAST, NOTIFICATIONS,
  TASKS, TASK_SUBMISSIONS, CONTESTS,
  RANK_LEVELS, LEVEL_COMMISSIONS, PHONE_AUTH_DOMAIN,
  TASK_PLATFORMS, WITHDRAW_REQUIRED_APPROVED_TASKS
} from "./firebase.js";

const $ = (id) => document.getElementById(id);

const authCard = $("authCard");
const welcomePanel = $("welcomePanel");
const authTabLogin = $("authTabLogin");
const authTabSignup = $("authTabSignup");
const loginPanel = $("loginPanel");
const signupPanel = $("signupPanel");
const loginBtn = $("loginBtn");
const signupGoogleBtn = $("signupGoogleBtn");
const loginIdentifierInput = $("loginIdentifierInput");
const loginPasswordInput = $("loginPasswordInput");
const phoneLoginBtn = $("phoneLoginBtn");
const signupPhoneInput = $("signupPhoneInput");
const signupPasswordInput = $("signupPasswordInput");
const phoneSignupBtn = $("phoneSignupBtn");
const logoutBtn = $("logoutBtn");
const appEl = $("app");

const dashAvailableBalance = $("dashAvailableBalance");
const dashLifetimeIncome = $("dashLifetimeIncome");
const dashTodayEarnings = $("dashTodayEarnings");
const dashWeekEarnings = $("dashWeekEarnings");
const dashMonthEarnings = $("dashMonthEarnings");
const dashReferralEarnings = $("dashReferralEarnings");
const dashTaskEarnings = $("dashTaskEarnings");
const dashBonusEarnings = $("dashBonusEarnings");
const dashTotalWithdraw = $("dashTotalWithdraw");
const dashPendingWithdrawAmount = $("dashPendingWithdrawAmount");

const totalReferralsEl = $("totalReferrals");
const statActiveReferralsEl = $("statActiveReferrals");
const statPendingReferralsEl = $("statPendingReferrals");
const statWithdrawAvailableReferralsEl = $("statWithdrawAvailableReferrals");
const approvedTaskStatEl = $("approvedTaskStat");
const statAvailableTasksEl = $("statAvailableTasks");

const copyReferralBtn = $("copyReferralBtn");
const shareBtn = $("shareBtn");
const refreshBtn = $("refreshBtn");
const leaderboardBtn = $("leaderboardBtn");

const accountStatusEl = $("accountStatus");
const joinDateEl = $("joinDate");
const referralCodeEl = $("referralCode");

const profilePhotoEl = $("profilePhoto");
const profileNameEl = $("profileName");
const profileEmailEl = $("profileEmail");
const profilePhoneEl = $("profilePhone");
const profileDistrictEl = $("profileDistrict");
const profileStatusBadgeEl = $("profileStatusBadge");
const profileMembershipTagEl = $("profileMembershipTag");
const profileJoinDateEl = $("profileJoinDate");
const profileReferralCodeEl = $("profileReferralCode");
const editProfileBtn = $("editProfileBtn");
const changePasswordBtn = $("changePasswordBtn");

const changePasswordModal = $("changePasswordModal");
const closeChangePasswordModal = $("closeChangePasswordModal");
const currentPasswordInput = $("currentPasswordInput");
const newPasswordInput = $("newPasswordInput");
const confirmPasswordInput = $("confirmPasswordInput");
const submitChangePasswordBtn = $("submitChangePasswordBtn");

const referralLinkEl = $("referralLink");
const copyLinkBtn = $("copyLinkBtn");
const referralProgressEl = $("referralProgress");
const progressReferralEl = $("progressReferral");

const leaderboardTableEl = $("leaderboardTable");

const currentRankEl = $("currentRank");
const rankProgressBarEl = $("rankProgressBar");
const nextRankEl = $("nextRank");

const activityListEl = $("activityList");

const paymentMethodEl = $("paymentMethod");
const senderNumberEl = $("senderNumber");
const transactionIdEl = $("transactionId");
const activationBtn = $("activationBtn");
const activationActiveCardEl = $("activationActiveCard");
const activationFormWrapperEl = $("activationFormWrapper");

const withdrawMethodEl = $("withdrawMethod");
const withdrawNumberEl = $("withdrawNumber");
const withdrawBtn = $("withdrawBtn");
const withdrawWalletBalanceEl = $("withdrawWalletBalance");
const withdrawApprovedTasksEl = $("withdrawApprovedTasks");
const withdrawFormCard = $("withdrawFormCard");

const withdrawTimelineCard = $("withdrawTimelineCard");
const timelineStatusText = $("timelineStatusText");

const totalWithdrawnAmountEl = $("totalWithdrawnAmount");
const totalPendingAmountEl = $("totalPendingAmount");

const withdrawHistoryEl = $("withdrawHistory");
const transactionHistoryEl = $("transactionHistory");
const walletHistoryEl = $("walletHistory");
const broadcastBoxEl = $("broadcastBox");
const notificationListEl = $("notificationList");

const editProfileModal = $("editProfileModal");
const closeProfileModal = $("closeProfileModal");
const editNameEl = $("editName");
const editPhoneEl = $("editPhone");
const editDistrictEl = $("editDistrict");
const editPhotoEl = $("editPhoto");
const editPhotoPreviewEl = $("editPhotoPreview");
const saveProfileBtn = $("saveProfileBtn");

const copyModal = $("copyModal");
const copyReferralInputEl = $("copyReferralInput");
const copyNowBtn = $("copyNowBtn");
const closeCopyModal = $("closeCopyModal");

const userInfoModal = $("userInfoModal");
const modalUIDEl = $("modalUID");
const modalEmailEl = $("modalEmail");
const modalStatusEl = $("modalStatus");
const modalRankEl = $("modalRank");
const modalBalanceEl = $("modalBalance");
const closeUserInfo = $("closeUserInfo");

const imagePreviewModal = $("imagePreviewModal");
const previewImageEl = $("previewImage");
const closePreview = $("closePreview");

const taskSubmitModal = $("taskSubmitModal");
const taskSubmitTitleEl = $("taskSubmitTitle");
const taskSubmitInstructionEl = $("taskSubmitInstruction");
const taskSubmitRejectReasonBox = $("taskSubmitRejectReasonBox");
const taskScreenshotInput = $("taskScreenshotInput");
const taskScreenshotPreviewEl = $("taskScreenshotPreview");
const taskProfileLinkLabelEl = $("taskProfileLinkLabel");
const taskProfileLinkInput = $("taskProfileLinkInput");
const taskSubmitTaskIdEl = $("taskSubmitTaskId");
const taskSubmitPlatformEl = $("taskSubmitPlatform");
const taskSubmitBtn = $("taskSubmitBtn");
const closeTaskSubmitModal = $("closeTaskSubmitModal");

const taskCategoryGrid = $("taskCategoryGrid");
const taskListArea = $("taskListArea");
const taskListContainer = $("taskListContainer");
const activeTaskCategoryTitle = $("activeTaskCategoryTitle");
const taskCategoryCounter = $("taskCategoryCounter");
const taskHistoryContainer = $("taskHistoryContainer");
const rejectedTaskContainer = $("rejectedTaskContainer");

const referralTreeSearchInput = $("referralTreeSearch");
const referralTreeLevelFilter = $("referralTreeLevelFilter");
const treeViewListBtn = $("treeViewListBtn");
const treeViewTreeBtn = $("treeViewTreeBtn");
const loadReferralTreeBtn = $("loadReferralTreeBtn");
const referralTreeContainer = $("referralTreeContainer");
const referralHistoryTableEl = $("referralHistoryTable");

const contestActiveCard = $("contestActiveCard");
const contestNoneCard = $("contestNoneCard");
const contestTitleEl = $("contestTitle");
const contestStatusBadgeEl = $("contestStatusBadge");
const contestDescriptionEl = $("contestDescription");
const contestStartDateEl = $("contestStartDate");
const contestEndDateEl = $("contestEndDate");
const contestProgressBarEl = $("contestProgressBar");
const contestPrizeListEl = $("contestPrizeList");
const contestMyRankEl = $("contestMyRank");
const contestLeaderboardTableEl = $("contestLeaderboardTable");
const contestHistoryContainerEl = $("contestHistoryContainer");

const confirmDialog = $("confirmDialog");
const confirmTitleEl = $("confirmTitle");
const confirmMessageEl = $("confirmMessage");
const confirmYesBtn = $("confirmYesBtn");
const confirmNoBtn = $("confirmNoBtn");

const successDialog = $("successDialog");
const successMessageEl = $("successMessage");
const successOkBtn = $("successOkBtn");

const errorDialog = $("errorDialog");
const errorMessageEl = $("errorMessage");
const errorOkBtn = $("errorOkBtn");

const warningDialog = $("warningDialog");
const warningMessageEl = $("warningMessage");
const warningOkBtn = $("warningOkBtn");

const loadingDialog = $("loadingDialog");

const toastEl = $("toast");
const toastTitleEl = $("toastTitle");
const toastMessageEl = $("toastMessage");
const toastCloseBtn = $("toastCloseBtn");

const globalLoadingEl = $("globalLoading");

const networkStatusEl = $("networkStatus");
const networkDotEl = $("networkDot");
const networkTextEl = $("networkText");

const scrollTopBtn = $("scrollTopBtn");
const sessionStatusEl = $("sessionStatus");
const sessionUserEl = $("sessionUser");

const dailyBonusStatusEl = $("dailyBonusStatus");
const dailyBonusBtn = $("dailyBonusBtn");
const spinBtn = $("spinBtn");
const spinWheelEl = $("spinWheel");
const spinResultEl = $("spinResult");
const spinStatusEl = $("spinStatus");
const giftRevealOverlayEl = $("giftRevealOverlay");
const giftRevealBoxIconEl = $("giftRevealBoxIcon");
const giftRevealTextEl = $("giftRevealText");

const quickNavBtn = $("quickNavBtn");
const quickNavOverlay = $("quickNavOverlay");
const closeQuickNav = $("closeQuickNav");
const quickNavReferralLink = $("quickNavReferralLink");
const quickNavCopyBtn = $("quickNavCopyBtn");

const mobileBottomNav = $("mobileBottomNav");

const notifFilterBtns = document.querySelectorAll(".notif-filter-btn");

const lampStage = $("lampStage");
const lampChain = $("lampChain");
const lampChainBtn = $("lampChainBtn");

const DAILY_LOGIN_BONUS = 5;
const REGISTRATION_BONUS = 5;
// 6 fixed-amount segments + 1 hidden "mystery gift box" segment (7 total).
// The gift box's exact reward isn't decided until the box is "opened" after
// the wheel stops — it's revealed as a random amount from GIFT_REWARD_POOL.
const SPIN_SEGMENTS = [
  { type: "amount", value: 1 },   // Level 02 · Gift Box
  { type: "amount", value: 2 },   // Level 03 · Golden Trophy
  { type: "amount", value: 3 },   // Level 04 · Cash Reward
  { type: "amount", value: 4 },   // Level 05 · Royal Crown
  { type: "amount", value: 5 },   // Level 06 · Diamond Reward
  { type: "gift", value: null },  // Level 07 · Mystery Gift (৳?)
  { type: "amount", value: 0 }    // Level 01 · Gold Coins
];
const GIFT_REWARD_POOL = [1, 2, 3, 4, 5];
const SPIN_SEGMENT_ANGLE = 360 / SPIN_SEGMENTS.length;

const WITHDRAW_AMOUNT = 350;
const REQUIRED_NEW_REFERRAL = 3;
const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const BONUS_TYPES = ["daily_login_bonus", "lucky_spin", "registration_bonus", "activation_bonus", "rank_bonus", "admin_credit"];
const REFERRAL_TYPES = ["referral_bonus"];
const TASK_TYPES = ["task_reward"];

let currentUser = null;
let currentUserData = null;
let subscriptions = [];
let toastTimer = null;
let pendingActivationCount = 0;
let pendingWithdrawCount = 0;
let isSpinning = false;

/* ---- Lucky Spin: one spin per hour for every user ---- */
const SPIN_COOLDOWN_MS = 3 * 60 * 60 * 1000;   // one spin every 3 hours
let spinRotation = 0;
let spinTimer = null;

function spinReadyAt(data) {
  const t = data && data.lastSpinAt;
  const ms = t && typeof t.toMillis === "function" ? t.toMillis() : 0;
  return ms ? ms + SPIN_COOLDOWN_MS : 0;
}
const SPIN_VIEW = [
  { icon: "🎁", label: "GIFT BOX" },
  { icon: "🏆", label: "GOLDEN TROPHY" },
  { icon: "💰", label: "CASH REWARD" },
  { icon: "👑", label: "ROYAL CROWN" },
  { icon: "💎", label: "DIAMOND REWARD" },
  { icon: "🎁", label: "MYSTERY GIFT" },
  { icon: "🪙", label: "GOLD COINS" }
];

function formatCountdown(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const p = (n) => String(n).padStart(2, "0");
  return p(Math.floor(s / 3600)) + ":" + p(Math.floor((s % 3600) / 60)) + ":" + p(s % 60);
}

function refreshSpinUI(data) {
  data = data || currentUserData;
  clearTimeout(spinTimer);
  const left = spinReadyAt(data) - Date.now();
  const waiting = left > 0;
  spinBtn.disabled = waiting || isSpinning;
  const hub = $("spinHub");
  if (hub) hub.disabled = waiting || isSpinning;

  const poster = $("spinPoster");
  if (poster) {
    poster.classList.toggle("pm7-wait", waiting);
    poster.classList.toggle("pm7-busy", isSpinning);
  }
  const label = $("spinBtnLabel");
  if (label) label.textContent = isSpinning ? "Spinning..." : "Spin Now";

  const badgeText = $("spinBadgeText"), badgeTime = $("spinBadgeTime"), cd = $("spinCountdown");
  if (badgeText) badgeText.textContent = waiting ? "🔒 NEXT SPIN IN" : "🟢 SPIN AVAILABLE";
  if (badgeTime) badgeTime.textContent = waiting ? formatCountdown(left) : "";
  if (cd) cd.textContent = waiting ? "⏳ Next Spin: " + formatCountdown(left) : "👆 Tap GO or Spin Now to play!";
  spinStatusEl.textContent = waiting
    ? "⏳ পরবর্তী Spin করার জন্য অপেক্ষা করুন।"
    : "🎉 আপনার Lucky Spin করার সুযোগ এখন available!";
  if (waiting) spinTimer = setTimeout(() => refreshSpinUI(currentUserData), 1000);
}

function showSpinPopup(view, reward, isGift) {
  let m = $("spinRewardModal");
  if (!m) {
    m = document.createElement("div");
    m.id = "spinRewardModal";
    m.className = "pm6-modal";
    m.hidden = true;
    m.innerHTML = '<div class="pm6-confetti" id="spinConfetti"></div><div class="pm6-mbox"><button type="button" class="pm6-x" id="spinRewardClose" aria-label="Close">✕</button><div class="pm6-micon" id="spinRewardIcon"></div><h4 class="pm6-mlabel" id="spinRewardLabel"></h4><p class="pm6-mmsg" id="spinRewardMsg"></p><div class="pm6-mamt" id="spinRewardAmt"></div><button type="button" class="pm6-ok" id="spinRewardOk">OK</button></div>';
    document.body.appendChild(m);
    const close = () => { m.hidden = true; };
    m.querySelector("#spinRewardClose").addEventListener("click", close);
    m.querySelector("#spinRewardOk").addEventListener("click", close);
    m.addEventListener("click", (e) => { if (e.target === m) close(); });
  }
  m.querySelector("#spinRewardIcon").textContent = view.icon;
  m.querySelector("#spinRewardLabel").textContent = (view.icon || "") + " " + view.label;
  m.querySelector("#spinRewardMsg").textContent = reward > 0
    ? (isGift ? "You received a special mystery reward!" : "Congratulations! You won ৳" + reward + ".")
    : "Better luck next time!";
  m.querySelector("#spinRewardAmt").textContent = "৳" + reward;
  m.hidden = false;
  const box = m.querySelector("#spinConfetti");
  if (box) box.innerHTML = "";
}
let selectedPhotoBase64 = null;
let selectedTaskScreenshotBase64 = null;
let pendingSignupPhone = null;
let lampIsOn = false;

let allActiveTasks = [];
let mySubmissions = {};
let activeCategory = "facebook";
let taskSearchText = "";
let taskRewardSort = "none";

let notifPersonal = [];
let notifBroadcastAll = [];
let currentNotifFilter = "all";

let referralTreeData = [];
let currentTreeView = "list";

// ===== PWA auto-update =====
// পুরোনো bug (যেমন এই Lamp Switch সমস্যা) যেন নতুন কোড Deploy করার পরও বারবার
// ফিরে না আসে — কোনো manual "Clear Cache" ছাড়াই, নতুন Version পাওয়া মাত্র
// Service Worker সাথে সাথে Activate হয়ে পেজ নিজে একবার Reload করে নেয়, যাতে
// সবসময় সর্বশেষ app.js/index.html/style.css-ই দেখা যায়।
if ("serviceWorker" in navigator) {
  let swRefreshing = false;
  // পেজ এই মুহূর্তে আগে থেকে কোনো Service Worker দ্বারা Control হচ্ছিল কিনা —
  // প্রথমবার কেউ সাইটে ঢুকলে (বা Cache Clear করার পর) এটা false থাকে, কারণ
  // তখনো কোনো পুরোনো Version তাকে Control করছিল না। এই অবস্থায় Reload করার
  // দরকার নেই — এটাই আসল "Bug" ছিল: প্রথমবার পেজ লোড হওয়ার পরপরই Service
  // Worker Activate হয়ে "controllerchange" Event ফায়ার করত, আর কোডে সবসময়
  // Reload হয়ে যেত — ঠিক তখনই যদি ইউজার Lamp Switch-এ ক্লিক করে ফেলত, পুরো
  // পেজ নিঃশব্দে Reload হয়ে তার ক্লিক/Lamp Glow/Form Reveal সব মুছে যেত।
  const hadExistingController = !!navigator.serviceWorker.controller;

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    // নতুন Version পেছনে Activate হলেও চলমান পেজ Reload করা হয় না —
    // ইউজার যেখানে কাজ রেখে গেছে সেখানেই থাকবে; নতুন Version পরের বার ঢোকার সময় আসবে।
    if (!hadExistingController) return;
    if (swRefreshing) return;
    swRefreshing = true;
  });

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").then((reg) => {
      // নতুন একটি Version ইতিমধ্যে Install হয়ে "waiting" অবস্থায় থাকলে তাকে
      // সাথে সাথে Activate করতে বলা হচ্ছে (ট্যাব বন্ধ করে আবার খোলার দরকার নেই)।
      if (reg.waiting) reg.waiting.postMessage("SKIP_WAITING");

      reg.addEventListener("updatefound", () => {
        const newWorker = reg.installing;
        if (!newWorker) return;
        newWorker.addEventListener("statechange", () => {
          if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
            newWorker.postMessage("SKIP_WAITING");
          }
        });
      });
    }).catch(() => {});
  });
}

(function injectPremiumStyles() {
  const style = document.createElement("style");
  style.textContent = `
    @keyframes premiumShimmer { 0% { background-position: -400px 0; } 100% { background-position: 400px 0; } }
    .skeleton-line { height: 14px; border-radius: 6px; margin-bottom: 10px;
      background: linear-gradient(90deg, rgba(255,255,255,.04) 25%, rgba(255,255,255,.09) 37%, rgba(255,255,255,.04) 63%);
      background-size: 800px 100%; animation: premiumShimmer 1.4s ease-in-out infinite; }
    .skeleton-line:last-child { margin-bottom: 0; }
    .skeleton-card { background: var(--card); border: 1px solid var(--border); border-radius: var(--radius); padding: 18px; margin-bottom: 12px; }
    .premium-welcome-banner { background: linear-gradient(135deg, rgba(37,99,235,.18), rgba(56,189,248,.10));
      border: 1px solid rgba(56,189,248,.3); border-radius: var(--radius); padding: 18px 22px; margin-bottom: 20px;
      display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; }
    .premium-welcome-banner h3 { font-size:34px; font-weight: 700; margin-bottom: 6px; }
    .premium-welcome-banner p { font-size:26px; color: var(--text-light); }
    .premium-welcome-emoji { font-size:42px; }
    .task-filter-bar { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 18px; }
    .task-filter-bar input, .task-filter-bar select { height: 50px; padding: 0 14px; background: var(--bg2);
      border: 1px solid var(--border); border-radius: var(--radius-sm); color: var(--text); font-size:22px; }
    .task-filter-bar input { flex: 2; min-width: 160px; }
    .task-filter-bar select { flex: 1; min-width: 140px; }
    .wallet-group-title { font-size:22px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: .5px; margin: 18px 0 10px; }
    .wallet-group-title:first-child { margin-top: 0; }
    .rank-remaining-text { margin-top: 10px; font-size:22px; color: var(--secondary); font-weight: 600; }
    .btn { transition: transform .15s ease, box-shadow .15s ease, opacity .15s ease; }
    .btn:active:not(:disabled) { transform: scale(.96); }
    .card { transition: transform .2s ease, box-shadow .2s ease; }
    .stat-card:hover, .task-card:hover { transform: translateY(-3px); }
    .toast { animation: toastSlideIn .3s ease; }
    @keyframes toastSlideIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    .notif-filter-btn { transition: var(--transition); }
    .welcome-trust-badges { display:flex; flex-wrap:wrap; justify-content:center; gap:10px; margin-top:4px; }
    .welcome-trust-badge { display:flex; align-items:center; gap:6px; background:rgba(255,255,255,.05);
      border:1px solid rgba(255,255,255,.1); border-radius:999px; padding:6px 12px; font-size:19px; color:var(--text-light); }
  `;
  document.head.appendChild(style);
})();

function skeletonBlock(lines) {
  let html = `<div class="skeleton-card">`;
  for (let i = 0; i < lines; i++) {
    const width = i === 0 ? "60%" : i % 2 === 0 ? "85%" : "100%";
    html += `<div class="skeleton-line" style="width:${width}"></div>`;
  }
  html += `</div>`;
  return html;
}

function skeletonRows(count) {
  let html = "";
  for (let i = 0; i < count; i++) html += skeletonBlock(3);
  return html;
}

function skeletonTableRows(cols, rows) {
  let html = "";
  for (let r = 0; r < rows; r++) {
    html += `<tr>` + Array.from({ length: cols }).map(() => `<td><div class="skeleton-line" style="width:70%"></div></td>`).join("") + `</tr>`;
  }
  return html;
}

function openModal(el) { el.classList.remove("hidden"); }
function closeModalEl(el) { el.classList.add("hidden"); }
function showGlobalLoading(show) { globalLoadingEl.classList.toggle("hidden", !show); }
function showActionLoading(show) { loadingDialog.classList.toggle("hidden", !show); }

function showToast(title, message, type) {
  const colors = { success: "#22C55E", error: "#DC2626", warning: "#FACC15", info: "#38BDF8" };
  const icons = { success: "✅", error: "❌", warning: "⚠️", info: "🔔" };
  toastTitleEl.textContent = title;
  toastMessageEl.textContent = message;
  toastEl.style.borderLeftColor = colors[type] || colors.info;
  toastEl.querySelector(".toast-icon").textContent = icons[type] || icons.info;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 4000);
}

toastCloseBtn.addEventListener("click", () => toastEl.classList.add("hidden"));

function showSuccess(message) { successMessageEl.textContent = message; openModal(successDialog); }
function showError(message) { errorMessageEl.textContent = message; openModal(errorDialog); }
function showWarning(message) { warningMessageEl.textContent = message; openModal(warningDialog); }

successOkBtn.addEventListener("click", () => closeModalEl(successDialog));
errorOkBtn.addEventListener("click", () => closeModalEl(errorDialog));
warningOkBtn.addEventListener("click", () => closeModalEl(warningDialog));

function showConfirm(title, message) {
  return new Promise((resolve) => {
    confirmTitleEl.textContent = title;
    confirmMessageEl.textContent = message;
    openModal(confirmDialog);
    function cleanup() {
      closeModalEl(confirmDialog);
      confirmYesBtn.removeEventListener("click", onYes);
      confirmNoBtn.removeEventListener("click", onNo);
    }
    function onYes() { cleanup(); resolve(true); }
    function onNo() { cleanup(); resolve(false); }
    confirmYesBtn.addEventListener("click", onYes);
    confirmNoBtn.addEventListener("click", onNo);
  });
}

function formatCurrency(amount) {
  return `${Math.round(Number(amount) || 0).toLocaleString("en-US")} ৳`;
}

function getTodayDateStr() {
  return new Date().toISOString().slice(0, 10);
}

function formatDate(timestamp) {
  if (!timestamp || !timestamp.toDate) return "--";
  const date = timestamp.toDate();
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) +
    " " + date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getRankInfo(referralCount) {
  let current = RANK_LEVELS[0];
  let next = RANK_LEVELS[RANK_LEVELS.length - 1];
  for (let i = 0; i < RANK_LEVELS.length; i++) {
    if (referralCount >= RANK_LEVELS[i].minReferrals) {
      current = RANK_LEVELS[i];
      next = RANK_LEVELS[i + 1] || RANK_LEVELS[i];
    }
  }
  const isMax = current.name === RANK_LEVELS[RANK_LEVELS.length - 1].name;
  const range = next.minReferrals - current.minReferrals;
  const progressInRange = referralCount - current.minReferrals;
  const percent = isMax ? 100 : Math.min(100, Math.round((progressInRange / range) * 100));
  return { current, next, percent, isMax };
}

function ensureWelcomeTrustBadges() {
  if (!welcomePanel || $("welcomeTrustBadges")) return;
  const box = document.createElement("div");
  box.id = "welcomeTrustBadges";
  box.className = "welcome-trust-badges";
  box.innerHTML = `
    <span class="welcome-trust-badge"><i class="wtb-ico" aria-hidden="true">💼</i><span class="wtb-txt">Work · Earn · Withdraw</span></span>
    <span class="welcome-trust-badge"><i class="wtb-ico" aria-hidden="true">⚡</i><span class="wtb-txt">Fast Withdraw Processing</span></span>
    <span class="welcome-trust-badge"><i class="wtb-ico" aria-hidden="true">👥</i><span class="wtb-txt">Growing Active Community</span></span>
  `;
  const desc = welcomePanel.querySelector("p");
  if (desc) desc.insertAdjacentElement("afterend", box);
  else welcomePanel.appendChild(box);
}

function renderWelcomeHeader(data) {
  const hour = new Date().getHours();
  let greeting = "Good Night";
  let emoji = "🌙";
  if (hour < 12) { greeting = "Good Morning"; emoji = "🌤️"; }
  else if (hour < 17) { greeting = "Good Afternoon"; emoji = "☀️"; }
  else if (hour < 20) { greeting = "Good Evening"; emoji = "🌆"; }

  const dashboardContainer = document.querySelector("#dashboard .container");
  let banner = $("premiumWelcomeHeader");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "premiumWelcomeHeader";
    banner.className = "premium-welcome-banner";
    const title = dashboardContainer.querySelector(".section-title");
    title.insertAdjacentElement("afterend", banner);
  }

  const activeCount = Number(statActiveReferralsEl.textContent) || 0;
  const rankInfo = getRankInfo(activeCount);
  const goalText = rankInfo.isMax
    ? `🏆 Congratulations! You have reached ${rankInfo.current.name} Rank.`
    : `🎯 ${rankInfo.next.name} Rank পেতে আরও ${rankInfo.next.minReferrals - activeCount}টি Active Referral প্রয়োজন।`;

  banner.innerHTML = `
    <div>
      <h3>${emoji} ${greeting}, ${data.name || "User"}!</h3>
      <p>${goalText}</p>
    </div>
    <div class="premium-welcome-emoji">👋</div>
  `;
}

// আসল অ্যাপের মতো দেখতে Brand Icon — Facebook, YouTube, Instagram, TikTok,
// Telegram-এর জন্য তাদের নিজস্ব আসল লোগো (অফিসিয়াল shape + রঙ) ব্যবহার করা
// হয়েছে, বাকি (Website/Search/Survey/Data Entry/AI) ইমোজি আইকনই থাকছে।
const BRAND_ICON_SVGS = {
  facebook: { color: "#1877F2", svg: '<svg viewBox="0 0 24 24" width="60%" height="60%"><path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>' },
  youtube: { color: "#FF0000", svg: '<svg viewBox="0 0 24 24" width="62%" height="62%"><path fill="#FF0000" d="M23.498 6.186a2.994 2.994 0 0 0-2.107-2.117C19.59 3.5 12 3.5 12 3.5s-7.59 0-9.391.569A2.994 2.994 0 0 0 .502 6.186C0 7.993 0 12 0 12s0 4.007.502 5.814a2.994 2.994 0 0 0 2.107 2.117C4.41 20.5 12 20.5 12 20.5s7.59 0 9.391-.569a2.994 2.994 0 0 0 2.107-2.117C24 16.007 24 12 24 12s0-4.007-.502-5.814zM9.75 15.568V8.432L15.818 12l-6.068 3.568z"/></svg>' },
  instagram: { color: "#E4405F", svg: '<svg viewBox="0 0 24 24" width="58%" height="58%"><defs><linearGradient id="igGrad" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="#FFDD55"/><stop offset="45%" stop-color="#E4405F"/><stop offset="100%" stop-color="#833AB4"/></linearGradient></defs><path fill="url(#igGrad)" d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>' },
  tiktok: { color: "#000000", svg: '<svg viewBox="0 0 24 24" width="54%" height="54%"><path fill="#000000" d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z"/></svg>' },
  telegram: { color: "#26A5E4", svg: '<svg viewBox="0 0 24 24" width="62%" height="62%"><path fill="#26A5E4" d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.831-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>' }
};

function brandIconKeyFor(label) {
  const l = (label || "").toLowerCase();
  return Object.keys(BRAND_ICON_SVGS).find((k) => l.includes(k)) || null;
}

function platformBadgeHTML(p, size) {
  size = size || 44;
  const key = brandIconKeyFor(p.label);
  if (key) {
    return `<span class="platform-badge" style="width:${size}px;height:${size}px">${BRAND_ICON_SVGS[key].svg}</span>`;
  }
  return `<span class="platform-badge platform-badge-emoji" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.52)}px">${p.icon}</span>`;
}

function renderTaskCategoryGrid() {
  taskCategoryGrid.innerHTML = TASK_PLATFORMS.map((p) => {
    const count = allActiveTasks.filter((t) => t.platform === p.key && (!mySubmissions[t.id] || mySubmissions[t.id].status === "rejected")).length;
    return `<div class="task-category-card ${p.key === activeCategory ? "category-active" : ""}" style="background:${p.color}" data-key="${p.key}">
      ${count > 0 ? `<span class="task-category-count">${count}</span>` : ""}
      <div class="task-category-icon">${platformBadgeHTML(p, 52)}</div>
      <div class="task-category-label">${p.label}</div>
    </div>`;
  }).join("");

  taskCategoryGrid.querySelectorAll(".task-category-card").forEach((card) => {
    card.addEventListener("click", () => {
      activeCategory = card.dataset.key;
      renderTaskCategoryGrid();
      renderActiveTaskList();
    });
  });
}

function ensureTaskFilterBar() {
  if ($("taskFilterBar")) return;
  const bar = document.createElement("div");
  bar.id = "taskFilterBar";
  bar.className = "task-filter-bar";
  bar.innerHTML = `
    <input type="text" id="taskSearchInput" placeholder="🔍 Task নাম দিয়ে খুঁজুন...">
    <select id="taskRewardSortSelect">
      <option value="none">Sort By Reward</option>
      <option value="high">💎 High to Low</option>
      <option value="low">Low to High</option>
    </select>
  `;
  const header = taskListArea.querySelector(".task-list-area-header");
  header.insertAdjacentElement("afterend", bar);

  $("taskSearchInput").addEventListener("input", (e) => {
    taskSearchText = e.target.value.trim().toLowerCase();
    renderActiveTaskList();
  });
  $("taskRewardSortSelect").addEventListener("change", (e) => {
    taskRewardSort = e.target.value;
    renderActiveTaskList();
  });
}

function renderActiveTaskList() {
  ensureTaskFilterBar();

  const platformInfo = TASK_PLATFORMS.find((p) => p.key === activeCategory);
  activeTaskCategoryTitle.textContent = `${platformInfo.icon} ${platformInfo.label} Tasks`;

  let list = allActiveTasks.filter((t) => {
    if (t.platform !== activeCategory) return false;
    const sub = mySubmissions[t.id];
    if (sub && sub.status === "completed") return false;
    return true;
  });

  if (taskSearchText) {
    list = list.filter((t) => (t.taskName || "").toLowerCase().includes(taskSearchText));
  }

  if (taskRewardSort === "high") {
    list = [...list].sort((a, b) => (b.reward || 0) - (a.reward || 0));
  } else if (taskRewardSort === "low") {
    list = [...list].sort((a, b) => (a.reward || 0) - (b.reward || 0));
  }

  let availableCount = 0;
  allActiveTasks.filter((t) => t.platform === activeCategory).forEach((t) => {
    const sub = mySubmissions[t.id];
    if (!sub || sub.status === "rejected") availableCount++;
  });

  taskListContainer.innerHTML = list.length
    ? list.map((t) => {
        const sub = mySubmissions[t.id];
        const canSubmit = !sub || sub.status === "rejected";

        return `<div class="task-card">
          <div class="task-card-top">
            <span class="task-platform-icon">${platformInfo.icon}</span>
            <div>
              <h4>${t.taskName}</h4>
              <p>${t.instruction || ""}</p>
            </div>
            ${t.required ? '<span class="badge badge-warning task-required-badge">Required</span>' : ""}
          </div>
          <div class="task-card-footer">
            <a href="${t.taskLink}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-xs">Open Link</a>
            <span class="task-reward">৳${t.reward}</span>
            ${taskStatusBadge(sub)}
            ${canSubmit ? `<button type="button" class="btn btn-primary btn-xs task-submit-open-btn" data-task-id="${t.id}">Submit</button>` : ""}
          </div>
        </div>`;
      }).join("")
    : `<div class="card">📋 No Available Tasks<br><span style="font-size:20px;color:var(--text-muted)">${taskSearchText ? "Search অনুযায়ী কোনো Task পাওয়া যায়নি।" : "New tasks will appear when available."}</span></div>`;

  taskCategoryCounter.textContent = availableCount;

  taskListContainer.querySelectorAll(".task-submit-open-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const task = allActiveTasks.find((t) => t.id === btn.dataset.taskId);
      if (task) openTaskSubmitModal(task);
    });
  });
}

function taskStatusBadge(sub) {
  if (!sub) return `<span class="badge badge-warning">Incomplete</span>`;
  if (sub.status === "pending") return `<span class="badge badge-info">Under Review</span>`;
  if (sub.status === "completed") return `<span class="badge badge-success">Completed</span>`;
  return `<span class="badge badge-danger">Rejected</span>`;
}

function renderTaskHistory() {
  const completed = Object.values(mySubmissions).filter((s) => s.status === "completed");

  taskHistoryContainer.innerHTML = TASK_PLATFORMS.map((p) => {
    const items = completed.filter((s) => s.platform === p.key);
    return `<div class="card task-history-toggle" data-key="${p.key}">
        <span>${p.icon} ${p.label} — <b>${items.length}</b> Approved</span>
        <span class="toggle-arrow" id="arrow-${p.key}">▸</span>
      </div>
      <div class="task-history-list hidden" id="list-${p.key}">
        ${items.length
          ? items.map((s) => `<div class="task-card hist-card">
              <div class="task-card-top">
                <span class="task-platform-icon">${p.icon}</span>
                <div>
                  <h4>${s.taskName}</h4>
                  <p>📅 Submitted: ${formatDate(s.submittedAt)}\n✅ Approved: ${formatDate(s.reviewedAt)}</p>
                </div>
                <span class="task-required-badge">Approved</span>
              </div>
              <div class="task-card-footer">
                <span class="task-reward">${formatCurrency(s.reward)}</span>
                <span class="badge badge-success">✅ Approved</span>
              </div>
            </div>`).join("")
          : `<div class="task-history-item">এখনো কোনো ${p.label} Task Approved হয়নি।</div>`}
      </div>`;
  }).join("");

  TASK_PLATFORMS.forEach((p) => {
    const toggle = document.querySelector(`.task-history-toggle[data-key="${p.key}"]`);
    const list = $(`list-${p.key}`);
    const arrow = $(`arrow-${p.key}`);
    if (toggle) {
      toggle.addEventListener("click", () => {
        list.classList.toggle("hidden");
        arrow.classList.toggle("arrow-open");
      });
    }
  });
}

function renderRejectedTasks() {
  const rejected = Object.values(mySubmissions).filter((s) => s.status === "rejected");

  rejectedTaskContainer.innerHTML = rejected.length
    ? rejected.map((s) => {
        const platformInfo = TASK_PLATFORMS.find((p) => p.key === s.platform) || { icon: "📋", label: s.platform };
        return `<div class="rejected-task-card">
          <h4>${platformInfo.icon} ${s.taskName}</h4>
          <p><strong>Rejected কারণ:</strong> ${s.rejectReason || "কোনো কারণ উল্লেখ করা হয়নি।"}</p>
          <p><strong>Submitted:</strong> ${formatDate(s.submittedAt)}</p>
          <button type="button" class="btn btn-primary btn-xs rejected-resubmit-btn" data-task-id="${s.taskId}">আবার Submit করুন</button>
        </div>`;
      }).join("")
    : `<div class="card">এই মুহূর্তে কোনো Rejected Task নেই।</div>`;

  rejectedTaskContainer.querySelectorAll(".rejected-resubmit-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const task = allActiveTasks.find((t) => t.id === btn.dataset.taskId);
      if (task) openTaskSubmitModal(task);
    });
  });
}

function openTaskSubmitModal(task) {
  const platformInfo = TASK_PLATFORMS.find((p) => p.key === task.platform);
  taskSubmitTitleEl.textContent = task.taskName;
  taskSubmitInstructionEl.textContent = task.instruction || "";
  taskSubmitTaskIdEl.value = task.id;
  taskSubmitPlatformEl.value = task.platform;
  taskProfileLinkLabelEl.textContent = `${platformInfo.label} Profile Link / User ID`;
  taskProfileLinkInput.value = "";
  taskScreenshotInput.value = "";
  taskScreenshotPreviewEl.classList.add("hidden");
  selectedTaskScreenshotBase64 = null;

  const sub = mySubmissions[task.id];
  if (sub && sub.status === "rejected" && sub.rejectReason) {
    taskSubmitRejectReasonBox.innerHTML = `<strong>⚠️ পূর্বে Rejected হয়েছিল</strong>কারণ: ${sub.rejectReason}`;
    taskSubmitRejectReasonBox.classList.remove("hidden");
  } else {
    taskSubmitRejectReasonBox.classList.add("hidden");
  }

  openModal(taskSubmitModal);
}

closeTaskSubmitModal.addEventListener("click", () => closeModalEl(taskSubmitModal));

taskScreenshotInput.addEventListener("change", () => {
  const file = taskScreenshotInput.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) { showWarning("সঠিক Image ফাইল Select করুন।"); return; }
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const maxSize = 500;
      let width = img.width;
      let height = img.height;
      if (width > height && width > maxSize) { height = Math.round(height * (maxSize / width)); width = maxSize; }
      else if (height > maxSize) { width = Math.round(width * (maxSize / height)); height = maxSize; }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      selectedTaskScreenshotBase64 = canvas.toDataURL("image/jpeg", 0.55);
      taskScreenshotPreviewEl.src = selectedTaskScreenshotBase64;
      taskScreenshotPreviewEl.classList.remove("hidden");
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
});

taskSubmitBtn.addEventListener("click", async () => {
  const taskId = taskSubmitTaskIdEl.value;
  const platform = taskSubmitPlatformEl.value;
  const profileLink = taskProfileLinkInput.value.trim();
  const task = allActiveTasks.find((t) => t.id === taskId);

  if (!task) { showError("Task খুঁজে পাওয়া যায়নি।"); return; }
  if (!selectedTaskScreenshotBase64) { showWarning("Screenshot Upload করা বাধ্যতামূলক।"); return; }
  if (!profileLink) { showWarning("Profile Link অথবা User ID দিন।"); return; }

  taskSubmitBtn.disabled = true;

  try {
    showActionLoading(true);
    const submissionRef = doc(db, TASK_SUBMISSIONS, `${currentUser.uid}_${taskId}`);
    await setDoc(submissionRef, {
      uid: currentUser.uid,
      name: currentUserData.name,
      email: currentUserData.email,
      taskId,
      taskName: task.taskName,
      platform,
      taskLink: task.taskLink,
      reward: task.reward,
      required: task.required,
      screenshotBase64: selectedTaskScreenshotBase64,
      profileLink,
      submittedAt: serverTimestamp(),
      status: "pending",
      reviewedAt: null,
      reviewedBy: "",
      rejectReason: ""
    });
    closeModalEl(taskSubmitModal);
    showSuccess("আপনার Task Submission জমা হয়েছে। অ্যাডমিন যাচাই করার পর Reward যোগ হবে।");
  } catch (err) {
    showError(err.message);
  } finally {
    showActionLoading(false);
    taskSubmitBtn.disabled = false;
  }
});

function attachTasksListeners(uid) {
  taskListContainer.innerHTML = skeletonRows(3);

  const tasksUnsub = onSnapshot(
    query(collection(db, TASKS), where("isActive", "==", true)),
    (snap) => {
      allActiveTasks = [];
      snap.forEach((d) => allActiveTasks.push({ id: d.id, ...d.data() }));
      renderTaskCategoryGrid();
      renderActiveTaskList();
      if (currentUserData) updateWithdrawUI();
    }
  );
  subscriptions.push(tasksUnsub);

  const submissionsUnsub = onSnapshot(
    query(collection(db, TASK_SUBMISSIONS), where("uid", "==", uid)),
    (snap) => {
      mySubmissions = {};
      snap.forEach((d) => { mySubmissions[d.data().taskId] = d.data(); });
      renderTaskCategoryGrid();
      renderActiveTaskList();
      renderTaskHistory();
      renderRejectedTasks();
      updateAvailableTaskStat();
      if (currentUserData) updateWithdrawUI();
    }
  );
  subscriptions.push(submissionsUnsub);
}

function updateAvailableTaskStat() {
  if (!currentUserData) return;
  statAvailableTasksEl.textContent = currentUserData.cycleTaskCount || 0;
}

authTabLogin.addEventListener("click", () => {
  authTabLogin.classList.add("auth-tab-active");
  authTabSignup.classList.remove("auth-tab-active");
  loginPanel.classList.remove("hidden");
  signupPanel.classList.add("hidden");
});

authTabSignup.addEventListener("click", () => {
  authTabSignup.classList.add("auth-tab-active");
  authTabLogin.classList.remove("auth-tab-active");
  signupPanel.classList.remove("hidden");
  loginPanel.classList.add("hidden");
});

function phoneToPseudoEmail(phone) {
  return `${phone}@${PHONE_AUTH_DOMAIN}`;
}

function friendlyAuthError(err) {
  const code = err.code || "";
  if (code.includes("email-already-in-use")) return "এই Phone Number দিয়ে ইতিমধ্যে একটি Account আছে। Login করুন।";
  if (code.includes("wrong-password") || code.includes("invalid-credential")) return "তথ্য সঠিক নয়। Email/Phone Number অথবা Password ভুল হয়েছে।";
  if (code.includes("user-not-found")) return "এই Email/Phone Number দিয়ে কোনো Account পাওয়া যায়নি। Sign Up করুন।";
  if (code.includes("weak-password")) return "Password কমপক্ষে ৬ অক্ষরের হতে হবে।";
  if (code.includes("popup-closed-by-user")) return "Google Login বাতিল করা হয়েছে।";
  return err.message || "একটি সমস্যা হয়েছে, আবার চেষ্টা করুন।";
}

// Messenger opens links inside its own in-app "webview" browser instead of
// the phone's real Chrome/Safari (unlike the main Facebook app or WhatsApp,
// whose in-app browsers work fine for this). Google blocks its one-tap
// account picker inside Messenger's webview specifically for security
// reasons (its "disallowed_useragent" policy) and falls back to the full
// email+password form instead — this is a restriction enforced by Google
// itself inside that webview, not something our own code can override. The
// best we can do is detect it and tell the person, before they tap the
// button, that opening the site in their regular browser will let them
// pick their Google account directly with one tap, no password needed.
function isMessengerInAppBrowser() {
  const ua = navigator.userAgent || "";
  return /Messenger|MessengerLiteForiOS/i.test(ua);
}

let messengerNoticeShown = false;
function maybeWarnMessengerBrowser() {
  if (!isMessengerInAppBrowser()) return;
  showToast(
    "ব্রাউজার টিপস",
    "Messenger-এর ভেতরের ব্রাউজারে Google Login-এ Password চাইতে পারে (এটি Messenger-এর নিজস্ব সীমাবদ্ধতা)। সবচেয়ে ভালো অভিজ্ঞতার জন্য ডান পাশের ⋮ মেনু থেকে \"Open in Browser / Chrome-এ খুলুন\" সিলেক্ট করুন — তাহলে সরাসরি ইমেইল সিলেক্ট করে Continue করা যাবে, Password লাগবে না।",
    "info"
  );
  messengerNoticeShown = true;
}

// Show it once, proactively, shortly after the page loads — not just when
// the Google button is tapped — so the person sees the tip before they try.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => setTimeout(maybeWarnMessengerBrowser, 1200));
} else {
  setTimeout(maybeWarnMessengerBrowser, 1200);
}

let googleBusy = false;
async function handleGoogleAuth() {
  if (googleBusy) return;               // extra taps while the Google window is open must not open more windows
  if (!messengerNoticeShown) maybeWarnMessengerBrowser();
  googleBusy = true;
  try {
    showGlobalLoading(true);
    await signInWithPopup(auth, provider);
  } catch (err) {
    showGlobalLoading(false);
    // closing the Google window or a second tap is not an error the person needs to see
    if (!err || (err.code !== "auth/popup-closed-by-user" && err.code !== "auth/cancelled-popup-request")) showError(friendlyAuthError(err));
  } finally {
    googleBusy = false;
  }
}

loginBtn.addEventListener("click", handleGoogleAuth);
signupGoogleBtn.addEventListener("click", handleGoogleAuth);

phoneSignupBtn.addEventListener("click", async () => {
  const phone = signupPhoneInput.value.trim();
  const password = signupPasswordInput.value;
  if (!BD_PHONE_REGEX.test(phone)) { showWarning("সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন (যেমন 01XXXXXXXXX)।"); return; }
  if (!password || password.length < 6) { showWarning("Password কমপক্ষে ৬ অক্ষরের হতে হবে।"); return; }

  phoneSignupBtn.disabled = true;
  try {
    showGlobalLoading(true);
    pendingSignupPhone = phone;
    await createUserWithEmailAndPassword(auth, phoneToPseudoEmail(phone), password);
  } catch (err) {
    pendingSignupPhone = null;
    showGlobalLoading(false);
    showError(friendlyAuthError(err));
  } finally {
    phoneSignupBtn.disabled = false;
  }
});

phoneLoginBtn.addEventListener("click", async () => {
  const identifier = loginIdentifierInput.value.trim();
  const password = loginPasswordInput.value;

  if (!identifier) {
    showWarning("Email অথবা Phone Number দিন।");
    return;
  }
  if (!password) {
    showWarning("Password দিন।");
    return;
  }

  let loginEmail;

  if (BD_PHONE_REGEX.test(identifier)) {
    loginEmail = phoneToPseudoEmail(identifier);
  } else if (EMAIL_REGEX.test(identifier)) {
    loginEmail = identifier;
  } else {
    showWarning("সঠিক Email অথবা ১১ ডিজিটের Phone Number দিন (যেমন 01XXXXXXXXX)।");
    return;
  }

  phoneLoginBtn.disabled = true;

  try {
    showGlobalLoading(true);
    await signInWithEmailAndPassword(auth, loginEmail, password);
  } catch (err) {
    showGlobalLoading(false);
    showError(friendlyAuthError(err));
  } finally {
    phoneLoginBtn.disabled = false;
  }
});

function generateReferralCode() {
  const num = Math.floor(100000 + Math.random() * 900000);
  return "RE" + num;
}

async function generateUniqueReferralCode() {
  let code;
  let exists = true;
  while (exists) {
    code = generateReferralCode();
    const q = query(collection(db, USERS), where("referralCode", "==", code));
    const snap = await getDocs(q);
    exists = !snap.empty;
  }
  return code;
}

async function claimRegistrationBonus(uid) {
  const userRef = doc(db, USERS, uid);
  try {
    await runTransaction(db, async (transaction) => {
      const snap = await transaction.get(userRef);
      const data = snap.data();
      if (!data || data.registrationBonusGiven) return;
      transaction.update(userRef, {
        walletBalance: increment(REGISTRATION_BONUS),
        totalIncome: increment(REGISTRATION_BONUS),
        registrationBonusGiven: true
      });
      const txnRef = doc(collection(db, TRANSACTIONS));
      transaction.set(txnRef, {
        uid, type: "registration_bonus", amount: REGISTRATION_BONUS,
        description: "Registration Welcome Bonus", status: "completed", createdAt: serverTimestamp()
      });
      const notifRef = doc(collection(db, NOTIFICATIONS));
      transaction.set(notifRef, {
        uid, title: "Welcome Bonus",
        message: `Registration সফল হয়েছে! স্বাগতম বোনাস হিসেবে ৳${REGISTRATION_BONUS} আপনার Wallet-এ যোগ হয়েছে।`,
        type: "success", isRead: false, createdAt: serverTimestamp()
      });
    });
    showToast("Welcome Bonus", `Registration Bonus ৳${REGISTRATION_BONUS} পেয়েছেন!`, "success");
  } catch (err) {
    console.error("Registration bonus error:", err.message);
  }
}

async function ensureUserDocument(firebaseUser) {
  const userRef = doc(db, USERS, firebaseUser.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    const referralCode = await generateUniqueReferralCode();
    const urlParams = new URLSearchParams(window.location.search);
    const refCode = urlParams.get("ref");
    let referredBy = null;

    if (refCode && refCode !== referralCode) {
      const q = query(collection(db, USERS), where("referralCode", "==", refCode), limit(1));
      const refSnap = await getDocs(q);
      if (!refSnap.empty) referredBy = refCode;
    }

    const isPhoneUser = !!pendingSignupPhone;
    const phoneNumber = pendingSignupPhone || "";
    pendingSignupPhone = null;

    await setDoc(userRef, {
      uid: firebaseUser.uid,
      name: firebaseUser.displayName || (isPhoneUser ? `User ${phoneNumber.slice(-4)}` : "Refer Earn User"),
      email: isPhoneUser ? "" : (firebaseUser.email || ""),
      photoURL: firebaseUser.photoURL || "",
      phone: phoneNumber,
      district: "",
      authProvider: isPhoneUser ? "phone" : "google",
      referralCode,
      referredBy,
      isActive: false,
      isFrozen: false,
      walletBalance: 0,
      totalIncome: 0,
      referralEarnings: 0,
      activeReferralCount: 0,
      contestReferralCount: 0,
      withdrawableReferralCount: 0,
      approvedTaskCount: 0,
      cycleTaskCount: 0,
      rank: "Starter",
      registrationBonusGiven: false,
      lastLoginBonusDate: null,
      lastSpinDate: null,
      lastSpinAt: null,
      createdAt: serverTimestamp(),
      lastActive: serverTimestamp()
    });

    claimRegistrationBonus(firebaseUser.uid);
  } else {
    updateDoc(userRef, { lastActive: serverTimestamp() });
  }

  return userRef;
}

async function claimDailyLoginBonus(uid) {
  const today = getTodayDateStr();
  const userRef = doc(db, USERS, uid);
  try {
    dailyBonusBtn.disabled = true;
    const claimed = await runTransaction(db, async (transaction) => {
      const snap = await transaction.get(userRef);
      const data = snap.data();
      if (!data || data.lastLoginBonusDate === today) return false;
      transaction.update(userRef, {
        walletBalance: increment(DAILY_LOGIN_BONUS),
        totalIncome: increment(DAILY_LOGIN_BONUS),
        lastLoginBonusDate: today
      });
      const txnRef = doc(collection(db, TRANSACTIONS));
      transaction.set(txnRef, {
        uid, type: "daily_login_bonus", amount: DAILY_LOGIN_BONUS,
        description: "Daily Login Bonus", status: "completed", createdAt: serverTimestamp()
      });
      const notifRef = doc(collection(db, NOTIFICATIONS));
      transaction.set(notifRef, {
        uid, title: "Daily Login Bonus",
        message: `আজকের Login Bonus হিসেবে ৳${DAILY_LOGIN_BONUS} আপনার Wallet-এ যোগ হয়েছে।`,
        type: "success", isRead: false, createdAt: serverTimestamp()
      });
      return true;
    });
    if (claimed) {
      showToast("Daily Bonus", `আজকের ৳${DAILY_LOGIN_BONUS} Login Bonus পেয়েছেন!`, "success");
    } else {
      showWarning("আজকের Bonus ইতিমধ্যে সংগ্রহ করা হয়েছে।");
    }
  } catch (err) {
    showError(err.message);
  } finally {
    dailyBonusBtn.disabled = currentUserData ? currentUserData.lastLoginBonusDate === today : false;
  }
}

dailyBonusBtn.addEventListener("click", () => {
  if (!currentUser) return;
  claimDailyLoginBonus(currentUser.uid);
});

function renderUserData(data) {
  currentUserData = data;

  dashAvailableBalance.textContent = formatCurrency(data.walletBalance);
  dashLifetimeIncome.textContent = formatCurrency(data.totalIncome);

  accountStatusEl.textContent = data.isFrozen ? "Frozen" : data.isActive ? "Active" : pendingActivationCount > 0 ? "Pending Activation" : "Inactive";
  joinDateEl.textContent = formatDate(data.createdAt);
  referralCodeEl.textContent = data.referralCode || "--------";

  profilePhotoEl.src = data.photoURL || "assets/user.png";
  profileNameEl.textContent = data.name || "Refer Earn User";
  profileEmailEl.textContent = data.email || data.phone || "";
  profilePhoneEl.textContent = data.phone || "Not Set";
  profileDistrictEl.textContent = data.district || "Not Set";
  profileJoinDateEl.textContent = formatDate(data.createdAt);
  profileReferralCodeEl.textContent = data.referralCode || "--------";
  if (profileStatusBadgeEl) {
    const isActiveNow = !data.isFrozen && data.isActive;
    profileStatusBadgeEl.classList.toggle("profile-status-active", isActiveNow);
    profileStatusBadgeEl.classList.toggle("profile-status-inactive", !isActiveNow);
    profileStatusBadgeEl.title = isActiveNow ? "Active" : "Inactive";
  }
  if (profileMembershipTagEl) {
    profileMembershipTagEl.textContent = data.isFrozen
      ? "⛔ Frozen Account"
      : data.isActive
        ? "✅ Verified Active Member"
        : "⭐ Standard Member";
  }

  changePasswordBtn.classList.toggle("hidden", data.authProvider !== "phone");

  const referralLink = `${(window.SITE_URL || (window.location.origin + window.location.pathname.replace(/index\.html$/, ""))).replace(/\/?$/, "/")}?ref=${data.referralCode}`;
  referralLinkEl.value = referralLink;
  quickNavReferralLink.value = referralLink;

  sessionUserEl.textContent = data.name;
  sessionStatusEl.classList.remove("hidden");

  modalUIDEl.textContent = data.uid;
  modalEmailEl.textContent = data.email || data.phone || "";
  modalStatusEl.textContent = data.isFrozen ? "Frozen" : data.isActive ? "Active" : "Inactive";
  modalBalanceEl.textContent = formatCurrency(data.walletBalance);

  activationActiveCardEl.classList.toggle("hidden", !data.isActive);
  activationFormWrapperEl.classList.toggle("hidden", data.isActive);

  const today = getTodayDateStr();
  const bonusClaimedToday = data.lastLoginBonusDate === today;
  dailyBonusStatusEl.textContent = bonusClaimedToday
    ? "✅ আজকের ৳" + DAILY_LOGIN_BONUS + " Bonus সংগ্রহ করা হয়েছে।"
    : "প্রতিদিন ১ ক্লিকে ৳" + DAILY_LOGIN_BONUS + " Bonus সংগ্রহ করুন।";
  dailyBonusBtn.disabled = bonusClaimedToday;
  dailyBonusBtn.classList.toggle("btn-claim-done", bonusClaimedToday);
  dailyBonusBtn.innerHTML = bonusClaimedToday
    ? `<span class="btn-claim-label">✅ Claimed</span>`
    : `<span class="btn-claim-label">Claim</span><span class="btn-claim-amount">৳${DAILY_LOGIN_BONUS}</span>`;

  refreshSpinUI(data);

  approvedTaskStatEl.textContent = data.approvedTaskCount || 0;
  statAvailableTasksEl.textContent = data.cycleTaskCount || 0;

  renderWelcomeHeader(data);
  updateWithdrawUI();
}

function renderRankUI(referralCount) {
  const { current, next, percent, isMax } = getRankInfo(referralCount);

  currentRankEl.textContent = current.name;
  nextRankEl.textContent = isMax ? "Max Rank" : next.name;
  rankProgressBarEl.style.width = percent + "%";
  rankProgressBarEl.textContent = percent + "%";
  referralProgressEl.style.width = percent + "%";
  referralProgressEl.textContent = percent + "%";
  modalRankEl.textContent = current.name;

  const rankBonusTable = $("rankBonusTable");
  if (rankBonusTable) {
    rankBonusTable.querySelectorAll("tbody tr").forEach((row) => {
      row.classList.toggle("current-rank-row", row.dataset.rank === current.name);
    });
  }

  let remainingEl = $("rankRemainingText");
  if (!remainingEl) {
    remainingEl = document.createElement("p");
    remainingEl.id = "rankRemainingText";
    remainingEl.className = "rank-remaining-text";
    document.querySelector("#rankSection .card").appendChild(remainingEl);
  }
  if (isMax) {
    remainingEl.textContent = "🏆 আপনি সর্বোচ্চ Rank Legend-এ পৌঁছে গেছেন!";
  } else {
    const remaining = next.minReferrals - referralCount;
    remainingEl.textContent = `🎯 আরও ${remaining}টি Active Referral লাগবে ${next.name} Rank-এ যেতে (Bonus: ৳${next.bonus})`;
  }

  if (currentUserData) renderWelcomeHeader(currentUserData);
}

function updateWithdrawUI() {
  if (!currentUserData) return;

  const balance = currentUserData.walletBalance || 0;
  const availableReferral = currentUserData.withdrawableReferralCount || 0;
  const cycleTasks = currentUserData.cycleTaskCount || 0;

  withdrawWalletBalanceEl.textContent = formatCurrency(balance);
  withdrawApprovedTasksEl.textContent = `${cycleTasks} / ${WITHDRAW_REQUIRED_APPROVED_TASKS}`;

  const balancePercent = Math.min(100, Math.round((balance / WITHDRAW_AMOUNT) * 100));
  const balanceMet = balance >= WITHDRAW_AMOUNT;
  $("eligBalanceBar").style.width = balancePercent + "%";
  $("eligBalanceBar").textContent = balancePercent + "%";
  $("eligBalanceText").textContent = `${formatCurrency(Math.min(balance, WITHDRAW_AMOUNT))}/৳${WITHDRAW_AMOUNT} ${balanceMet ? "✓" : ""}`;

  const tasksPercent = Math.min(100, Math.round((cycleTasks / WITHDRAW_REQUIRED_APPROVED_TASKS) * 100));
  const tasksMet = cycleTasks >= WITHDRAW_REQUIRED_APPROVED_TASKS;
  $("eligTasksBar").style.width = tasksPercent + "%";
  $("eligTasksBar").textContent = tasksPercent + "%";
  $("eligTasksText").textContent = `${Math.min(cycleTasks, WITHDRAW_REQUIRED_APPROVED_TASKS)}/${WITHDRAW_REQUIRED_APPROVED_TASKS} ${tasksMet ? "✓" : ""}`;

  const condition12Met = balanceMet && tasksMet;
  const eligReferralItem = $("eligReferralItem");
  eligReferralItem.style.visibility = condition12Met ? "visible" : "hidden";

  const referralPercent = Math.min(100, Math.round((availableReferral / REQUIRED_NEW_REFERRAL) * 100));
  const referralMet = availableReferral >= REQUIRED_NEW_REFERRAL;
  $("eligReferralBar").style.width = referralPercent + "%";
  $("eligReferralBar").textContent = referralPercent + "%";
  $("eligReferralText").textContent = `${Math.min(availableReferral, REQUIRED_NEW_REFERRAL)}/${REQUIRED_NEW_REFERRAL} ${referralMet ? "✓" : ""}`;

  const fullyEligible = condition12Met && referralMet;
  const finalStatusEl = $("eligibilityFinalStatus");

  if (fullyEligible) {
    finalStatusEl.className = "eligibility-final-status status-eligible";
    finalStatusEl.textContent = "🎉 You're Eligible to Withdraw";
  } else {
    const missing = [];
    if (!balanceMet) missing.push(`Wallet Balance: ${formatCurrency(balance)}/৳${WITHDRAW_AMOUNT} ✕`);
    if (!tasksMet) missing.push(`New Tasks: ${cycleTasks}/${WITHDRAW_REQUIRED_APPROVED_TASKS} ✕`);
    if (condition12Met && !referralMet) missing.push(`New Active Referrals: ${availableReferral}/${REQUIRED_NEW_REFERRAL} ✕`);
    finalStatusEl.className = "eligibility-final-status status-not-eligible";
    finalStatusEl.innerHTML = `🔒 Not Eligible Yet<br><span style="font-size:20px">${missing.join(" • ")}</span>`;
  }

  withdrawFormCard.classList.toggle("hidden", !fullyEligible);
  statWithdrawAvailableReferralsEl.textContent = availableReferral;
}

function renderWithdrawTimeline(status) {
  if (!status) { withdrawTimelineCard.classList.add("hidden"); return; }
  withdrawTimelineCard.classList.remove("hidden");

  const steps = [1, 2, 3, 4];
  let activeSteps = 1;
  let statusText = "আপনার Request Submit হয়েছে।";

  if (status === "pending") { activeSteps = 2; statusText = "⏳ আপনার Withdraw Request Admin যাচাই করছে।"; }
  else if (status === "approved") { activeSteps = 4; statusText = "✅ আপনার Withdraw সফলভাবে সম্পন্ন হয়েছে।"; }
  else if (status === "rejected") { activeSteps = 1; statusText = "❌ আপনার Withdraw Request Reject হয়েছে। Amount ফেরত দেওয়া হয়েছে।"; }

  steps.forEach((s) => {
    const stepEl = $(`timelineStep${s}`);
    if (stepEl) stepEl.classList.toggle("timeline-active", s <= activeSteps);
    if (s < 4) {
      const lineEl = $(`timelineLine${s}`);
      if (lineEl) lineEl.classList.toggle("timeline-active", s < activeSteps);
    }
  });

  timelineStatusText.textContent = statusText;
}

function listenUserDoc(uid) {
  const userRef = doc(db, USERS, uid);
  const unsub = onSnapshot(userRef, (snap) => {
    if (!snap.exists()) return;
    const data = snap.data();
    renderUserData(data);
    if (!subscriptions.referralsAttached) {
      subscriptions.referralsAttached = true;
      attachReferralListener(data.referralCode);
    }
  });
  subscriptions.push(unsub);
}

function attachReferralListener(referralCode) {
  const q = query(collection(db, USERS), where("referredBy", "==", referralCode));
  const unsub = onSnapshot(q, (snap) => {
    let activeCount = 0;
    snap.forEach((d) => { if (d.data().isActive) activeCount++; });

    totalReferralsEl.textContent = snap.size;
    statActiveReferralsEl.textContent = activeCount;
    statPendingReferralsEl.textContent = snap.size - activeCount;
    progressReferralEl.textContent = activeCount;

    renderRankUI(activeCount);
  });
  subscriptions.push(unsub);
}

function withdrawStatusLabel(status) {
  if (status === "approved") return { text: "✅ Approved / Completed", cls: "badge-success" };
  if (status === "pending") return { text: "⏳ Pending", cls: "badge-warning" };
  return { text: "❌ Rejected", cls: "badge-danger" };
}

function transactionRow(t) {
  const statusClass = t.status === "completed" ? "badge-success" : t.status === "pending" ? "badge-warning" : "badge-danger";
  const amountSign = Number(t.amount) >= 0 ? "+" : "";
  return `<tr>
    <td>${formatDate(t.createdAt)}</td>
    <td>${t.type.replace(/_/g, " ")}</td>
    <td>${amountSign}${formatCurrency(t.amount)}</td>
    <td><span class="badge ${statusClass}">${t.status}</span></td>
  </tr>`;
}

function sortByCreatedAtDesc(arr, field) {
  return [...arr].sort((a, b) => {
    const aT = a[field] && a[field].toMillis ? a[field].toMillis() : 0;
    const bT = b[field] && b[field].toMillis ? b[field].toMillis() : 0;
    return bT - aT;
  });
}

function getDateBucket(timestamp) {
  if (!timestamp || !timestamp.toDate) return "Earlier";
  const date = timestamp.toDate();
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === now.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return "Earlier";
}

function renderWalletTimeline(docs) {
  if (!docs.length) {
    walletHistoryEl.innerHTML = `<div class="card">👛 No Wallet Activity Yet<br><span style="font-size:20px;color:var(--text-muted)">আপনার Wallet Transaction এখানে দেখা যাবে।</span></div>`;
    return;
  }
  const groups = { Today: [], Yesterday: [], Earlier: [] };
  docs.slice(0, 20).forEach((t) => { groups[getDateBucket(t.createdAt)].push(t); });

  let html = "";
  ["Today", "Yesterday", "Earlier"].forEach((label) => {
    if (groups[label].length === 0) return;
    html += `<div class="wallet-group-title">${label}</div>`;
    html += groups[label].map((t) => `
      <div class="card">
        <strong>${t.type.replace(/_/g, " ")}</strong>
        <p>${t.description || ""}</p>
        <p>${Number(t.amount) >= 0 ? "+" : ""}${formatCurrency(t.amount)} • ${formatDate(t.createdAt)}</p>
      </div>`).join("");
  });
  walletHistoryEl.innerHTML = html;
}

function computeDashboardEarnings(docs) {
  const todayStr = getTodayDateStr();
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  let today = 0, week = 0, month = 0, referralSum = 0, taskSum = 0, bonusSum = 0;

  docs.forEach((t) => {
    if (!t.createdAt || !t.createdAt.toDate) return;
    const amount = Number(t.amount) || 0;
    if (amount <= 0) return;
    const date = t.createdAt.toDate();
    const dateStr = date.toISOString().slice(0, 10);

    if (dateStr === todayStr) today += amount;
    if (date >= weekStart) week += amount;
    if (date >= monthStart) month += amount;

    if (REFERRAL_TYPES.includes(t.type)) referralSum += amount;
    else if (TASK_TYPES.includes(t.type)) taskSum += amount;
    else if (BONUS_TYPES.includes(t.type)) bonusSum += amount;
  });

  return { today, week, month, referralSum, taskSum, bonusSum };
}

function activityIcon(t) {
  const icons = {
    task_reward: "✅ Task Completed",
    referral_bonus: "👥 Referral Activated",
    daily_login_bonus: "🎁 Daily Bonus Received",
    lucky_spin: "🎁 Lucky Spin Bonus Received",
    registration_bonus: "🎉 Registration Bonus Received",
    activation_bonus: "🔐 Account Activated",
    rank_bonus: "🏆 Rank Bonus Received",
    admin_credit: "💰 Balance Added",
    withdraw: "📤 Withdrawal Submitted"
  };
  return icons[t.type] || `${t.type.replace(/_/g, " ")}`;
}

function attachTransactionsListener(uid) {
  transactionHistoryEl.innerHTML = skeletonTableRows(4, 4);
  walletHistoryEl.innerHTML = skeletonRows(2);
  activityListEl.innerHTML = skeletonRows(2);

  const q = query(collection(db, TRANSACTIONS), where("uid", "==", uid), limit(200));
  const unsub = onSnapshot(q, (snap) => {
    let docs = [];
    snap.forEach((d) => docs.push(d.data()));
    docs = sortByCreatedAtDesc(docs, "createdAt");

    const earnings = computeDashboardEarnings(docs);
    dashTodayEarnings.textContent = formatCurrency(earnings.today);
    dashWeekEarnings.textContent = formatCurrency(earnings.week);
    dashMonthEarnings.textContent = formatCurrency(earnings.month);
    dashReferralEarnings.textContent = formatCurrency(earnings.referralSum);
    dashTaskEarnings.textContent = formatCurrency(earnings.taskSum);
    dashBonusEarnings.textContent = formatCurrency(earnings.bonusSum);

    transactionHistoryEl.innerHTML = docs.length
      ? docs.slice(0, 50).map(transactionRow).join("")
      : `<tr><td colspan="4">🧾 No Transactions Yet</td></tr>`;

    renderWalletTimeline(docs);

    activityListEl.innerHTML = docs.length
      ? docs.slice(0, 5).map((t) => `
        <div class="card">
          <strong>${activityIcon(t)}</strong>
          <p>${Number(t.amount) >= 0 ? "+" : ""}${formatCurrency(t.amount)} • ${formatDate(t.createdAt)}</p>
        </div>`).join("")
      : `<div class="card">📭 No Activity Found</div>`;
  });
  subscriptions.push(unsub);
}

function attachWithdrawListener(uid) {
  withdrawHistoryEl.innerHTML = skeletonTableRows(5, 3);

  const q = query(collection(db, WITHDRAWS), where("uid", "==", uid), limit(50));
  const unsub = onSnapshot(q, (snap) => {
    let docs = [];
    snap.forEach((d) => docs.push(d.data()));
    docs = sortByCreatedAtDesc(docs, "requestedAt");

    pendingWithdrawCount = docs.filter((w) => w.status === "pending").length;
    updatePendingRequests();

    let totalWithdrawn = 0;
    let totalPending = 0;
    docs.forEach((w) => {
      if (w.status === "approved") totalWithdrawn += Number(w.amount) || 0;
      if (w.status === "pending") totalPending += Number(w.amount) || 0;
    });
    totalWithdrawnAmountEl.textContent = formatCurrency(totalWithdrawn);
    totalPendingAmountEl.textContent = formatCurrency(totalPending);
    dashTotalWithdraw.textContent = formatCurrency(totalWithdrawn);
    dashPendingWithdrawAmount.textContent = formatCurrency(totalPending);
    window.__pmWithdraws = { docs, withdrawn: totalWithdrawn, pending: totalPending };
    mergeAndRenderNotifications();

    withdrawHistoryEl.innerHTML = docs.length
      ? docs.map((w) => {
          const label = withdrawStatusLabel(w.status);
          return `<tr>
            <td>${formatDate(w.requestedAt)}</td>
            <td>${formatCurrency(w.amount)}</td>
            <td>${w.method}</td>
            <td>${w.accountNumber || "--"}</td>
            <td><span class="badge ${label.cls}">${label.text}</span></td>
          </tr>`;
        }).join("")
      : `<tr><td colspan="5">💸 No Withdrawal History Yet<br><span style="font-size:19px">Your withdrawal history will appear here.</span></td></tr>`;

    renderWithdrawTimeline(docs.length > 0 ? docs[0].status : null);
  });
  subscriptions.push(unsub);
}

function attachActivationListener(uid) {
  const q = query(collection(db, ACTIVATIONS), where("uid", "==", uid));
  const unsub = onSnapshot(q, (snap) => {
    let docs = [];
    snap.forEach((d) => docs.push(d.data()));
    docs = sortByCreatedAtDesc(docs, "requestedAt");

    pendingActivationCount = docs.length > 0 && docs[0].status === "pending" ? 1 : 0;
    updatePendingRequests();

    if (currentUserData) {
      accountStatusEl.textContent = currentUserData.isFrozen ? "Frozen" : currentUserData.isActive ? "Active" : pendingActivationCount > 0 ? "Pending Activation" : "Inactive";
    }
  });
  subscriptions.push(unsub);
}

function updatePendingRequests() {}

const RANK_MEDALS = ["🥇", "🥈", "🥉"];

function leaderboardRankBadge(i) {
  if (i < 3) return `<span class="rank-medal rank-medal-${i + 1}">${RANK_MEDALS[i]}</span>`;
  return `<span class="rank-plain">#${i + 1}</span>`;
}

function attachLeaderboardListener() {
  // The old "Top Referrers by income" table is hidden by premium2.js (replaced by the new Top Referrers board),
  // so it is no longer filled: this saves one realtime listener and a hidden re-render on every change.
  if (document.getElementById("pmGenLb") || document.documentElement.dataset.pm2) return;
  leaderboardTableEl.innerHTML = skeletonTableRows(3, 5);

  const q = query(collection(db, USERS), orderBy("totalIncome", "desc"), limit(10));
  const unsub = onSnapshot(q, (snap) => {
    const docs = [];
    snap.forEach((d) => docs.push(d.data()));

    leaderboardTableEl.innerHTML = docs.length
      ? docs.map((u, i) => {
          const isMe = currentUser && u.uid === currentUser.uid;
          return `<tr class="${i < 3 ? "leaderboard-top-row" : ""} ${isMe ? "leaderboard-me-row" : ""}">
            <td>${leaderboardRankBadge(i)}</td>
            <td>${u.name}${isMe ? ' <span class="leaderboard-you-tag">আপনি</span>' : ""}</td>
            <td><span class="leaderboard-referral-count">${u.activeReferralCount || 0}</span></td>
          </tr>`;
        }).join("")
      : `<tr><td colspan="3">🏆 No Leaderboard Data Yet</td></tr>`;
  });
  subscriptions.push(unsub);
}

/* ---- Notification "read" state: stored per user in this browser (Firestore rules only let the admin edit notifications) ---- */
let notifReadSet = new Set();
let notifReadKey = "";
function loadNotifRead(uid) {
  notifReadKey = "pm_nread_" + uid;
  try { notifReadSet = new Set(JSON.parse(localStorage.getItem(notifReadKey) || "[]")); } catch (e) { notifReadSet = new Set(); }
}
function saveNotifRead() {
  try { localStorage.setItem(notifReadKey, JSON.stringify([...notifReadSet].slice(-500))); } catch (e) { /* ignore */ }
}
const isNotifRead = (n) => n.isRead === true || (!!n._id && notifReadSet.has(n._id));
const nEsc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function notificationCategory(n) {
  const t = (n.title || "").toLowerCase();
  if (t.includes("withdraw")) return "withdrawals";
  if (t.includes("rank")) return "rank";
  if (t.includes("task")) return "tasks";
  if (t.includes("bonus") || t.includes("commission") || t.includes("income") || t.includes("reward") || t.includes("welcome") || t.includes("spin") || t.includes("balance added")) return "earnings";
  return "system";
}

function categoryIcon(cat) {
  const icons = { earnings: "💰", tasks: "📋", withdrawals: "💸", rank: "🏆", system: "🔔" };
  return icons[cat] || "🔔";
}

const getWithdrawData = () => window.__pmWithdraws || { docs: [], withdrawn: 0, pending: 0 };

function updateUnreadFilterLabel() {
  const all = [...notifPersonal, ...notifBroadcastAll];
  const unreadCount = all.filter((n) => !isNotifRead(n)).length;
  // Counts for the premium Notification cards (premium5.js draws them)
  const counts = { all: all.length, unread: unreadCount, earnings: 0, tasks: 0, withdrawals: 0, rank: 0, system: 0, withdrawhistory: 0, newBy: { earnings: 0, tasks: 0, withdrawals: 0, rank: 0, system: 0, withdrawhistory: 0 } };
  all.forEach((n) => {
    const c = notificationCategory(n);
    counts[c] = (counts[c] || 0) + 1;
    if (!isNotifRead(n) && counts.newBy[c] !== undefined) counts.newBy[c]++;
  });
  const wd = getWithdrawData();
  counts.withdrawhistory = wd.docs.length;
  counts.newBy.withdrawhistory = wd.docs.filter((w) => w.status === "pending").length;
  window.__pmNotifCounts = counts;
  document.dispatchEvent(new CustomEvent("pm-notif-counts", { detail: counts }));
  const btn = document.querySelector('.notif-filter-btn[data-filter="unread"]');
  // Old plain label is kept only until the premium card is drawn
  if (btn && !btn.querySelector(".pm-nf-num")) btn.textContent = unreadCount > 0 ? `Unread (${unreadCount})` : "Unread";
}

function renderWithdrawHistoryCards() {
  const wd = getWithdrawData();
  if (!wd.docs.length) return `<div class="card">💸 No Withdrawal History Yet<br><span style="font-size:19px">Your withdrawal history will appear here.</span></div>`;
  const sum = `<div class="pm-wh-sum"><div><small>Total Withdrawn</small><b>${formatCurrency(wd.withdrawn)}</b></div><div><small>Pending</small><b>${formatCurrency(wd.pending)}</b></div><div><small>Requests</small><b>${wd.docs.length}</b></div></div>`;
  return sum + wd.docs.map((w) => {
    const label = withdrawStatusLabel(w.status);
    const st = w.status === "approved" ? "approved" : w.status === "pending" ? "pending" : "rejected";
    const ico = st === "approved" ? "✅" : st === "pending" ? "⏳" : "❌";
    return `<div class="card pm-notif pm-n-wh-${st}"><span class="pm-n-ico">${ico}</span><span class="pm-n-tag">${nEsc(label.text)}</span><div class="pm-n-body"><strong>${nEsc(formatCurrency(w.amount))} — ${nEsc(w.method)}</strong><p>${nEsc(w.accountNumber || "--")}</p><p>${formatDate(w.requestedAt)}</p></div></div>`;
  }).join("");
}

function mergeAndRenderNotifications() {
  const all = [...notifPersonal, ...notifBroadcastAll].sort((a, b) => {
    const aTime = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
    const bTime = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
    return bTime - aTime;
  });
  updateUnreadFilterLabel();

  if (currentNotifFilter === "withdrawhistory") { notificationListEl.innerHTML = renderWithdrawHistoryCards(); return; }

  let filtered = all;
  if (currentNotifFilter === "unread") filtered = all.filter((n) => !isNotifRead(n));
  else if (currentNotifFilter !== "all") filtered = all.filter((n) => notificationCategory(n) === currentNotifFilter);

  const unreadNow = all.filter((n) => !isNotifRead(n)).length;
  const bar = unreadNow > 0 && filtered.length ? `<div class="pm-nmark"><button type="button" class="pm-mark-all">✓ সব পড়া হয়েছে (${unreadNow})</button></div>` : "";

  notificationListEl.innerHTML = filtered.length
    ? bar + filtered.map((n) => {
        const cat = notificationCategory(n);
        const read = isNotifRead(n);
        return `<div class="card pm-notif pm-n-${cat}${read ? "" : " pm-n-unread"}" data-nid="${nEsc(n._id || "")}">${read ? "" : `<span class="pm-n-new">NEW</span>`}<span class="pm-n-ico">${categoryIcon(cat)}</span><span class="pm-n-tag">${String(cat).charAt(0).toUpperCase() + String(cat).slice(1)}</span><div class="pm-n-body"><strong>${n.title}</strong><p>${n.message}</p><p>${formatDate(n.createdAt)}</p></div></div>`;
      }).join("")
    : `<div class="card">🔔 You're All Caught Up</div>`;
}

const notifTabsEl = document.querySelector(".notif-filter-tabs");
if (notifTabsEl) {
  notifTabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".notif-filter-btn");
    if (!btn) return;
    notifTabsEl.querySelectorAll(".notif-filter-btn").forEach((b) => b.classList.remove("notif-filter-active"));
    btn.classList.add("notif-filter-active");
    currentNotifFilter = btn.dataset.filter;
    mergeAndRenderNotifications();
  });
}
notificationListEl.addEventListener("click", (e) => {
  if (e.target.closest(".pm-mark-all")) {
    [...notifPersonal, ...notifBroadcastAll].forEach((n) => { if (n._id) notifReadSet.add(n._id); });
    saveNotifRead();
    mergeAndRenderNotifications();
    return;
  }
  const card = e.target.closest(".pm-notif[data-nid]");
  if (card && card.dataset.nid && !notifReadSet.has(card.dataset.nid)) {
    notifReadSet.add(card.dataset.nid);
    saveNotifRead();
    mergeAndRenderNotifications();
  }
});

function attachNotificationsListener(uid) {
  loadNotifRead(uid);
  notificationListEl.innerHTML = skeletonRows(3);
  const col = collection(db, NOTIFICATIONS);
  const onP = (snap) => { notifPersonal = []; snap.forEach((d) => notifPersonal.push({ ...d.data(), _id: d.id })); mergeAndRenderNotifications(); };
  const onB = (snap) => { notifBroadcastAll = []; snap.forEach((d) => notifBroadcastAll.push({ ...d.data(), _id: d.id })); mergeAndRenderNotifications(); };
  // Newest first. If the (uid + createdAt) index does not exist yet, fall back to the plain query.
  let pUnsub = onSnapshot(query(col, where("uid", "==", uid), orderBy("createdAt", "desc"), limit(100)), onP, () => {
    pUnsub = onSnapshot(query(col, where("uid", "==", uid), limit(100)), onP);
  });
  let bUnsub = onSnapshot(query(col, where("uid", "==", "all"), orderBy("createdAt", "desc"), limit(50)), onB, () => {
    bUnsub = onSnapshot(query(col, where("uid", "==", "all"), limit(50)), onB);
  });
  subscriptions.push(() => pUnsub(), () => bUnsub());
}

function attachBroadcastListener() {
  const q = query(collection(db, BROADCAST), orderBy("createdAt", "desc"), limit(1));
  const unsub = onSnapshot(q, (snap) => {
    if (snap.empty) { broadcastBoxEl.innerHTML = "📢 No broadcast available."; return; }
    const b = snap.docs[0].data();
    broadcastBoxEl.innerHTML = `<strong>${b.title}</strong><p>${b.message}</p>`;
  });
  subscriptions.push(unsub);
}

async function loadReferralTree() {
  if (!currentUserData) return;
  loadReferralTreeBtn.disabled = true;
  loadReferralTreeBtn.textContent = "Loading...";
  referralTreeContainer.innerHTML = skeletonRows(3);

  try {
    let currentLevelCodes = [currentUserData.referralCode];
    referralTreeData = [];

    for (let level = 1; level <= 5; level++) {
      if (currentLevelCodes.length === 0) break;
      const levelUsers = [];
      for (let i = 0; i < currentLevelCodes.length; i += 10) {
        const batch = currentLevelCodes.slice(i, i + 10);
        const q = query(collection(db, USERS), where("referredBy", "in", batch));
        const snap = await getDocs(q);
        snap.forEach((d) => levelUsers.push(d.data()));
      }
      levelUsers.forEach((u) => referralTreeData.push({ ...u, level }));
      currentLevelCodes = levelUsers.map((u) => u.referralCode);
    }

    renderReferralTree();
    renderReferralHistory();

    if (referralTreeData.length === 0) {
      showToast("Team", "আপনার এখনো কোনো Referral Team Member নেই।", "info");
    }
  } catch (err) {
    showError(err.message);
    referralTreeContainer.innerHTML = `<div class="card">Team Load করতে সমস্যা হয়েছে।</div>`;
  } finally {
    loadReferralTreeBtn.disabled = false;
    loadReferralTreeBtn.textContent = "Load My Team";
  }
}

function renderReferralTree() {
  const search = referralTreeSearchInput.value.trim().toLowerCase();
  const levelFilter = referralTreeLevelFilter.value;
  const filtered = referralTreeData.filter((u) => {
    if (levelFilter !== "all" && String(u.level) !== levelFilter) return false;
    if (search && !(u.name || "").toLowerCase().includes(search)) return false;
    return true;
  });

  if (filtered.length === 0) {
    referralTreeContainer.innerHTML = `<div class="card">🌱 No Active Referral Yet<br>Share your referral link to get started.</div>`;
    return;
  }

  if (currentTreeView === "list") {
    referralTreeContainer.innerHTML = `<div class="table-responsive"><table class="table"><thead><tr><th>Level</th><th>Name</th><th>Referral Code</th><th>Status</th><th>Joined</th></tr></thead><tbody>${
      filtered.map((u) => `<tr>
        <td>Level ${u.level}</td><td>${u.name}</td><td>${u.referralCode}</td>
        <td>${u.isActive ? '<span class="badge badge-success">Active</span>' : '<span class="badge badge-warning">Inactive</span>'}</td>
        <td>${formatDate(u.createdAt)}</td>
      </tr>`).join("")
    }</tbody></table></div>`;
  } else {
    let html = "";
    for (let level = 1; level <= 5; level++) {
      const levelUsers = filtered.filter((u) => u.level === level);
      if (levelUsers.length === 0) continue;
      html += `<div class="tree-level-group" style="margin-left:${(level - 1) * 20}px">
        <h4 class="tree-level-title">Level ${level} (${levelUsers.length})</h4>
        ${levelUsers.map((u) => `<div class="tree-node">${u.isActive ? "🟢" : "⚪"} ${u.name} <span class="text-muted">(${u.referralCode})</span></div>`).join("")}
      </div>`;
    }
    referralTreeContainer.innerHTML = html || `<div class="card">কোনো ফলাফল নেই।</div>`;
  }
}

function renderReferralHistory() {
  const level1 = referralTreeData.filter((u) => u.level === 1);
  referralHistoryTableEl.innerHTML = level1.length
    ? level1.map((u) => {
        const commission = u.isActive ? LEVEL_COMMISSIONS[0] : 0;
        const statusBadge = u.isActive ? '<span class="badge badge-success">Active</span>' : '<span class="badge badge-warning">Pending</span>';
        return `<tr>
          <td>${u.name}</td><td>${u.referralCode}</td><td>${formatDate(u.createdAt)}</td>
          <td>${u.activatedAt ? formatDate(u.activatedAt) : "--"}</td>
          <td>${formatCurrency(commission)}</td><td>${statusBadge}</td>
        </tr>`;
      }).join("")
    : `<tr><td colspan="6">কোনো Referral History নেই। "Load My Team" বাটনে ক্লিক করুন।</td></tr>`;
}

loadReferralTreeBtn.addEventListener("click", loadReferralTree);
referralTreeSearchInput.addEventListener("input", renderReferralTree);
referralTreeLevelFilter.addEventListener("change", renderReferralTree);

treeViewListBtn.addEventListener("click", () => {
  currentTreeView = "list";
  treeViewListBtn.classList.add("tree-view-active");
  treeViewTreeBtn.classList.remove("tree-view-active");
  renderReferralTree();
});

treeViewTreeBtn.addEventListener("click", () => {
  currentTreeView = "tree";
  treeViewTreeBtn.classList.add("tree-view-active");
  treeViewListBtn.classList.remove("tree-view-active");
  renderReferralTree();
});

function formatDateOnly(timestamp) {
  if (!timestamp || !timestamp.toDate) return "--";
  return timestamp.toDate().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function renderContestCard(contests) {
  const activeContest = contests.find((c) => !c.isEnded);
  if (!activeContest) { contestActiveCard.classList.add("hidden"); contestNoneCard.classList.remove("hidden"); return; }
  contestActiveCard.classList.remove("hidden");
  contestNoneCard.classList.add("hidden");

  const now = Date.now();
  const start = activeContest.startDate && activeContest.startDate.toMillis ? activeContest.startDate.toMillis() : now;
  const end = activeContest.endDate && activeContest.endDate.toMillis ? activeContest.endDate.toMillis() : now;

  let percent = 0, statusText = "Upcoming", statusClass = "badge-warning";
  if (now < start) { percent = 0; statusText = "Upcoming"; statusClass = "badge-warning"; }
  else if (now > end) { percent = 100; statusText = "Ending Soon"; statusClass = "badge-danger"; }
  else { percent = Math.round(((now - start) / (end - start)) * 100); statusText = "Active"; statusClass = "badge-success"; }

  contestTitleEl.textContent = activeContest.title;
  contestDescriptionEl.textContent = activeContest.description || "";
  contestStartDateEl.textContent = formatDateOnly(activeContest.startDate);
  contestEndDateEl.textContent = formatDateOnly(activeContest.endDate);
  contestProgressBarEl.style.width = percent + "%";
  contestProgressBarEl.textContent = percent + "%";
  contestStatusBadgeEl.textContent = statusText;
  contestStatusBadgeEl.className = "badge " + statusClass;
  contestPrizeListEl.innerHTML = (activeContest.prizes || []).map((p) => `<span class="contest-prize-item">🏆 Rank ${p.rank}: ৳${p.amount}</span>`).join("");
}

function renderContestHistory(contests) {
  const ended = contests.filter((c) => c.isEnded);
  contestHistoryContainerEl.innerHTML = ended.length
    ? ended.map((c) => `
      <div class="contest-history-item">
        <h4>${c.title} <span class="text-muted">(${formatDateOnly(c.startDate)} - ${formatDateOnly(c.endDate)})</span></h4>
        ${(c.winners || []).length
          ? c.winners.map((w) => `<div class="contest-winner-row"><span>🏅 Rank ${w.rank} — ${w.name}</span><span>${w.count} Referrals • ৳${w.prize}</span></div>`).join("")
          : `<p class="text-muted">কোনো Winner নির্ধারিত হয়নি।</p>`}
      </div>`).join("")
    : `<p class="text-muted">এখনো কোনো Contest শেষ হয়নি।</p>`;
}

function attachContestListener() {
  const q = query(collection(db, CONTESTS), orderBy("startDate", "desc"), limit(10));
  const unsub = onSnapshot(q, (snap) => {
    const contests = [];
    snap.forEach((d) => contests.push({ id: d.id, ...d.data() }));
    renderContestCard(contests);
    renderContestHistory(contests);
  });
  subscriptions.push(unsub);
}

function attachContestLeaderboardListener(uid) {
  contestLeaderboardTableEl.innerHTML = skeletonTableRows(3, 4);

  const q = query(collection(db, USERS), orderBy("contestReferralCount", "desc"), limit(10));
  const unsub = onSnapshot(q, (snap) => {
    const docs = [];
    snap.forEach((d) => docs.push(d.data()));
    contestLeaderboardTableEl.innerHTML = docs.length
      ? docs.map((u, i) => {
          const isMe = u.uid === uid;
          return `<tr class="${i < 3 ? "leaderboard-top-row" : ""} ${isMe ? "leaderboard-me-row" : ""}">
            <td>${leaderboardRankBadge(i)}</td>
            <td>${u.name}${isMe ? ' <span class="leaderboard-you-tag">আপনি</span>' : ""}</td>
            <td><span class="leaderboard-referral-count">${u.contestReferralCount || 0}</span></td>
          </tr>`;
        }).join("")
      : `<tr><td colspan="3">🏆 No Contest Data Yet</td></tr>`;
    const myIndex = docs.findIndex((u) => u.uid === uid);
    contestMyRankEl.textContent = myIndex >= 0 ? `#${myIndex + 1} (${docs[myIndex].contestReferralCount || 0} Referrals)` : "Top 10-এ নেই";
  });
  subscriptions.push(unsub);
}

function attachAllListeners(uid) {
  subscriptions = [];
  subscriptions.referralsAttached = false;

  // ===== CRITICAL: Dashboard-এর মূল তথ্যের জন্য Login হওয়ার সাথে সাথেই লাগে =====
  listenUserDoc(uid);
  attachTransactionsListener(uid);
  attachWithdrawListener(uid);
  attachActivationListener(uid);

  // ===== DEFERRED: এগুলো প্রথম স্ক্রিনেই দেখা যায় না (Leaderboard, Task Hub,
  // Notifications, Broadcast, Contest) — আগে Login-এর সাথে সাথে একসাথে ১০টা
  // Firestore listener চালু হয়ে Dashboard Open হতে দেরি করাচ্ছিল। এখন এই
  // অংশগুলো ব্রাউজার একটু খালি হলেই (বা না হলে সর্বোচ্চ ৩০০ms পর) লোড হবে —
  // কোনো Feature বাদ পড়ছে না, শুধু Dashboard-এর মূল তথ্য আগে, আর এই অংশগুলো
  // প্রায় সাথে সাথেই (চোখে পড়ার মতো দেরি ছাড়া) লোড হবে।
  const loadSecondaryData = () => {
    attachLeaderboardListener();
    attachNotificationsListener(uid);
    attachBroadcastListener();
    attachTasksListeners(uid);
    attachContestListener();
    attachContestLeaderboardListener(uid);
  };
  if ("requestIdleCallback" in window) {
    requestIdleCallback(loadSecondaryData, { timeout: 1200 });
  } else {
    setTimeout(loadSecondaryData, 300);
  }
}

function detachAllListeners() {
  subscriptions.forEach((unsub) => { if (typeof unsub === "function") unsub(); });
  subscriptions = [];
}

// Firebase পেজ লোড হওয়ার পর একবার নিজে থেকেই onAuthStateChanged কল করে
// জানায় "এখনো Login করা নেই" — এটা আসতে মোবাইল নেটওয়ার্কে কিছুটা সময় লাগে।
// এই প্রথম কলটা যদি ইউজার ততক্ষণে Lamp Switch-এ ক্লিক করে ফেলার পরে আসে,
// তাহলে নিচের "else" অংশ Lamp জ্বালানো/ফর্ম খোলা অবস্থাটা মুছে ফেলে পুনরায়
// বন্ধ করে দিচ্ছিল — এই কারণেই সুইচে ক্লিক করলে ফর্ম "আসে কিন্তু দেখা যায় না"।
// এই flag দিয়ে প্রথম (automatic) চেকটাতে Lamp/ফর্ম স্পর্শ করা হচ্ছে না —
// শুধু সত্যিকারের Logout হলেই (দ্বিতীয়বার থেকে) Lamp বন্ধ ও ফর্ম লুকানো হবে।
let authStateCheckedOnce = false;

onAuthStateChanged(auth, async (user) => {
  const isFirstAuthCheck = !authStateCheckedOnce;
  authStateCheckedOnce = true;

  if (user) {
    currentUser = user;
    await ensureUserDocument(user);
    attachAllListeners(user.uid);
    // Reset the (now hidden) auth card back to its default tab — Sign Up —
    // so the next time someone sees it (e.g. after a logout), Sign Up is
    // what's selected first, not Login.
    signupPanel.classList.remove("hidden");
    loginPanel.classList.add("hidden");
    authTabSignup.classList.add("auth-tab-active");
    authTabLogin.classList.remove("auth-tab-active");
    authCard.hidden = true;
    if (welcomePanel) {
      welcomePanel.hidden = false;
      ensureWelcomeTrustBadges();
    }
    if (lampStage) lampStage.classList.add("lamp-on");
    logoutBtn.hidden = false;
    appEl.hidden = false;
    mobileBottomNav.classList.remove("hidden");
    restoreActivationDraft();
    restoreScrollPosition();
  } else {
    currentUser = null;
    currentUserData = null;
    detachAllListeners();
    authCard.hidden = false;
    if (welcomePanel) welcomePanel.hidden = true;
    if (!isFirstAuthCheck) {
      // পেজ লোডের পরের প্রথম (automatic) চেক নয় — মানে ইউজার আসলেই Logout
      // করেছে বা আগে Login করা ছিল, এখন নেই। তাই এখন Lamp বন্ধ/ফর্ম হাইড
      // করা নিরাপদ, কারণ এটা তার নিজের ক্লিকে করা Lamp অবস্থা মুছে দেবে না।
      if (lampStage) lampStage.classList.remove("lamp-on");
      if (authCard) authCard.classList.remove("panel-revealed");
      lampIsOn = false;
    }
    logoutBtn.hidden = true;
    appEl.hidden = true;
    sessionStatusEl.classList.add("hidden");
    mobileBottomNav.classList.add("hidden");
    try { localStorage.removeItem(SCROLL_MEMORY_KEY); } catch {}
  }
  showGlobalLoading(false);
});

logoutBtn.addEventListener("click", async () => {
  const confirmed = await showConfirm("Logout", "Are you sure you want to logout?");
  if (confirmed) {
    await signOut(auth);
    showToast("Logged Out", "You have been logged out successfully.", "info");
  }
});

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const temp = document.createElement("textarea");
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
    return true;
  }
}

copyReferralBtn.addEventListener("click", () => { copyReferralInputEl.value = referralLinkEl.value; openModal(copyModal); });
copyNowBtn.addEventListener("click", async () => { await copyText(copyReferralInputEl.value); showToast("Copied", "Referral link copied to clipboard.", "success"); closeModalEl(copyModal); });
closeCopyModal.addEventListener("click", () => closeModalEl(copyModal));
copyLinkBtn.addEventListener("click", async () => { await copyText(referralLinkEl.value); showToast("Copied", "Referral link copied to clipboard.", "success"); });

shareBtn.addEventListener("click", async () => {
  const link = referralLinkEl.value;
  if (navigator.share) {
    try { await navigator.share({ title: "Refer Earn & Microjob", text: "Join Refer Earn & Microjob using my referral link!", url: link }); } catch {}
  } else {
    await copyText(link);
    showToast("Copied", "Sharing not supported, link copied instead.", "info");
  }
});

refreshBtn.addEventListener("click", () => { showToast("Refreshing", "Reloading your latest data...", "info"); setTimeout(() => window.location.reload(), 600); });
leaderboardBtn.addEventListener("click", () => { $("referralContest").scrollIntoView({ behavior: "smooth" }); });

editProfileBtn.addEventListener("click", () => {
  editNameEl.value = currentUserData.name || "";
  editPhoneEl.value = currentUserData.phone || "";
  editDistrictEl.value = currentUserData.district || "";
  editPhotoEl.value = "";
  selectedPhotoBase64 = null;
  editPhotoPreviewEl.src = currentUserData.photoURL || "assets/user.png";
  openModal(editProfileModal);
});

closeProfileModal.addEventListener("click", () => closeModalEl(editProfileModal));

changePasswordBtn.addEventListener("click", () => {
  currentPasswordInput.value = "";
  newPasswordInput.value = "";
  confirmPasswordInput.value = "";
  openModal(changePasswordModal);
});

closeChangePasswordModal.addEventListener("click", () => closeModalEl(changePasswordModal));

submitChangePasswordBtn.addEventListener("click", async () => {
  const currentPassword = currentPasswordInput.value;
  const newPassword = newPasswordInput.value;
  const confirmPassword = confirmPasswordInput.value;

  if (!currentPassword) { showWarning("Current Password দিন।"); return; }
  if (!newPassword || newPassword.length < 6) { showWarning("New Password কমপক্ষে ৬ অক্ষরের হতে হবে।"); return; }
  if (newPassword !== confirmPassword) { showWarning("New Password এবং Confirm Password মিলছে না।"); return; }

  submitChangePasswordBtn.disabled = true;
  try {
    showActionLoading(true);
    const credential = EmailAuthProvider.credential(phoneToPseudoEmail(currentUserData.phone), currentPassword);
    await reauthenticateWithCredential(auth.currentUser, credential);
    await updatePassword(auth.currentUser, newPassword);
    closeModalEl(changePasswordModal);
    showSuccess("আপনার Password সফলভাবে পরিবর্তন হয়েছে।");
  } catch (err) {
    showError(friendlyAuthError(err));
  } finally {
    showActionLoading(false);
    submitChangePasswordBtn.disabled = false;
  }
});

editPhotoEl.addEventListener("change", () => {
  const file = editPhotoEl.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) { showWarning("সঠিক Image ফাইল Select করুন।"); return; }
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const maxSize = 300;
      let width = img.width;
      let height = img.height;
      if (width > height && width > maxSize) { height = Math.round(height * (maxSize / width)); width = maxSize; }
      else if (height > maxSize) { width = Math.round(width * (maxSize / height)); height = maxSize; }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      selectedPhotoBase64 = canvas.toDataURL("image/jpeg", 0.7);
      editPhotoPreviewEl.src = selectedPhotoBase64;
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
});

saveProfileBtn.addEventListener("click", async () => {
  const name = editNameEl.value.trim();
  const phone = editPhoneEl.value.trim();
  const district = editDistrictEl.value.trim();
  if (!name) { showWarning("Full name is required."); return; }

  const updateData = { name, district };
  if (currentUserData.authProvider !== "phone") updateData.phone = phone;
  if (selectedPhotoBase64) updateData.photoURL = selectedPhotoBase64;

  try {
    showActionLoading(true);
    await updateDoc(doc(db, USERS, currentUser.uid), updateData);
    closeModalEl(editProfileModal);
    showSuccess("Profile updated successfully.");
  } catch (err) {
    showError(err.message);
  } finally {
    showActionLoading(false);
  }
});

profilePhotoEl.style.cursor = "pointer";
profilePhotoEl.addEventListener("click", () => { previewImageEl.src = profilePhotoEl.src; openModal(imagePreviewModal); });
closePreview.addEventListener("click", () => closeModalEl(imagePreviewModal));

dashAvailableBalance.style.cursor = "pointer";
dashAvailableBalance.addEventListener("click", () => openModal(userInfoModal));
closeUserInfo.addEventListener("click", () => closeModalEl(userInfoModal));

document.querySelectorAll(".copy-number-btn").forEach((btn) => {
  btn.addEventListener("click", async () => { await copyText(btn.dataset.number); showToast("কপি হয়েছে", "নম্বর কপি হয়েছে", "success"); });
});

withdrawBtn.addEventListener("click", async () => {
  if (!currentUserData.isActive) { showWarning("Withdraw করার জন্য আপনার Account Active থাকতে হবে।"); return; }
  if (currentUserData.isFrozen) { showWarning("আপনার Account Frozen করা আছে, তাই Withdraw করা যাচ্ছে না।"); return; }
  if (pendingWithdrawCount > 0) { showWarning("আপনার একটি Withdraw Request ইতিমধ্যে Pending আছে। সেটি প্রসেস না হওয়া পর্যন্ত নতুন Request দেওয়া যাবে না।"); return; }

  const accountNumber = withdrawNumberEl.value.trim();
  const method = withdrawMethodEl.value;
  const balance = currentUserData.walletBalance || 0;
  const availableReferral = currentUserData.withdrawableReferralCount || 0;
  const cycleTasks = currentUserData.cycleTaskCount || 0;

  if (balance < WITHDRAW_AMOUNT) { showWarning(`Withdraw করার জন্য Wallet Balance কমপক্ষে ৳${WITHDRAW_AMOUNT} হতে হবে।`); return; }
  if (cycleTasks < WITHDRAW_REQUIRED_APPROVED_TASKS) { showWarning(`Withdraw করতে কমপক্ষে ${WITHDRAW_REQUIRED_APPROVED_TASKS}টি New Task Approved প্রয়োজন, আপনার আছে ${cycleTasks}টি।`); return; }
  if (availableReferral < REQUIRED_NEW_REFERRAL) { showWarning(`Withdraw করতে ${REQUIRED_NEW_REFERRAL}টি New Active Referral প্রয়োজন, আপনার আছে ${availableReferral}টি।`); return; }
  if (!accountNumber) { showWarning("Mobile Number দিন।"); return; }
  if (!BD_PHONE_REGEX.test(accountNumber)) { showWarning("সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন (যেমন 01XXXXXXXXX)।"); return; }

  const confirmed = await showConfirm(
    "Withdraw নিশ্চিত করুন",
    `${method} নাম্বার ${accountNumber}-এ ৳${WITHDRAW_AMOUNT} Withdraw করতে চান? Approval Time: সকাল ৬টা থেকে রাত ১২টা। Payment সম্পন্ন হতে ১-১৫ মিনিট সময় লাগতে পারে।`
  );
  if (!confirmed) return;

  withdrawBtn.disabled = true;
  try {
    showActionLoading(true);
    await runTransaction(db, async (transaction) => {
      const userRef = doc(db, USERS, currentUser.uid);
      const userSnap = await transaction.get(userRef);
      const freshData = userSnap.data();
      const freshBalance = freshData.walletBalance || 0;
      const freshAvailable = freshData.withdrawableReferralCount || 0;
      const freshCycleTasks = freshData.cycleTaskCount || 0;

      if (freshBalance < WITHDRAW_AMOUNT) throw new Error("Insufficient wallet balance.");
      if (freshCycleTasks < WITHDRAW_REQUIRED_APPROVED_TASKS) throw new Error("Task requirement not met.");
      if (freshAvailable < REQUIRED_NEW_REFERRAL) throw new Error("Referral requirement not met.");

      transaction.update(userRef, {
        walletBalance: increment(-WITHDRAW_AMOUNT),
        withdrawableReferralCount: increment(-REQUIRED_NEW_REFERRAL),
        cycleTaskCount: increment(-WITHDRAW_REQUIRED_APPROVED_TASKS)
      });

      const withdrawRef = doc(collection(db, WITHDRAWS));
      transaction.set(withdrawRef, {
        uid: currentUser.uid, name: currentUserData.name, email: currentUserData.email,
        amount: WITHDRAW_AMOUNT, method, accountNumber,
        walletBalanceAtRequest: freshBalance, referralConsumed: REQUIRED_NEW_REFERRAL,
        taskConsumed: WITHDRAW_REQUIRED_APPROVED_TASKS,
        status: "pending", requestedAt: serverTimestamp(), processedAt: null, adminNote: ""
      });

      const txnRef = doc(collection(db, TRANSACTIONS));
      transaction.set(txnRef, {
        uid: currentUser.uid, type: "withdraw", amount: -WITHDRAW_AMOUNT,
        description: `Withdraw request via ${method}`, status: "pending", createdAt: serverTimestamp()
      });

      const notifRef = doc(collection(db, NOTIFICATIONS));
      transaction.set(notifRef, {
        uid: currentUser.uid, title: "Withdraw Request Submitted",
        message: `আপনার ৳${WITHDRAW_AMOUNT} Withdraw Request জমা হয়েছে। Status: ⏳ Pending। Admin যাচাই করে Approve করবেন।`,
        type: "info", isRead: false, createdAt: serverTimestamp()
      });
    });

    withdrawNumberEl.value = "";
    showSuccess("আপনার Withdraw Request সফলভাবে জমা হয়েছে। বর্তমান Status: ⏳ Pending।");
  } catch (err) {
    showError(err.message);
  } finally {
    showActionLoading(false);
    withdrawBtn.disabled = false;
  }
});

function openGiftReveal(reward) {
  return new Promise((resolve) => {
    giftRevealBoxIconEl.textContent = "🎁";
    giftRevealBoxIconEl.classList.remove("gift-opened");
    giftRevealTextEl.textContent = "গিফট বক্স খুলছে...";
    giftRevealOverlayEl.classList.remove("hidden");

    setTimeout(() => {
      giftRevealBoxIconEl.textContent = "🎉";
      giftRevealBoxIconEl.classList.add("gift-opened");
      giftRevealTextEl.textContent = `আপনি জিতেছেন ৳${reward}!`;
      setTimeout(() => {
        giftRevealOverlayEl.classList.add("hidden");
        resolve();
      }, 1400);
    }, 1100);
  });
}

spinBtn.addEventListener("click", async () => {
  if (isSpinning) return;
  const waitLeft = spinReadyAt(currentUserData) - Date.now();
  if (waitLeft > 0) { showWarning("পরের Lucky Spin পাওয়া যাবে " + formatCountdown(waitLeft) + " পরে।"); refreshSpinUI(currentUserData); return; }

  isSpinning = true;
  spinBtn.disabled = true;
  spinResultEl.textContent = "";
  const spinLabel = $("spinBtnLabel");
  if (spinLabel) spinLabel.textContent = "Spinning...";
  const area = spinWheelEl.parentElement;
  if (area) area.classList.remove("pm6-win");

  const segmentIndex = Math.floor(Math.random() * SPIN_SEGMENTS.length);
  const segment = SPIN_SEGMENTS[segmentIndex];
  const isGift = segment.type === "gift";
  const reward = isGift
    ? GIFT_REWARD_POOL[Math.floor(Math.random() * GIFT_REWARD_POOL.length)]
    : segment.value;

  // Segment i is centred at i * angle (clockwise from the fixed top pointer).
  const wanted = (360 - segmentIndex * SPIN_SEGMENT_ANGLE) % 360;
  const current = ((spinRotation % 360) + 360) % 360;
  spinRotation += 6 * 360 + (((wanted - current) % 360) + 360) % 360;

  spinWheelEl.style.transition = "transform 5s cubic-bezier(0.38, 0.02, 0.1, 1)";
  spinWheelEl.style.transform = `rotate(${spinRotation}deg)`;

  setTimeout(async () => {
    let granted = false;
    try {
      if (area) area.classList.add("pm6-win");
      if (isGift) await openGiftReveal(reward);

      const userRef = doc(db, USERS, currentUser.uid);
      granted = await runTransaction(db, async (transaction) => {
        const snap = await transaction.get(userRef);
        const data = snap.data();
        const ready = spinReadyAt(data);
        if (ready && Date.now() < ready) return false;
        transaction.update(userRef, { walletBalance: increment(reward), totalIncome: increment(reward), lastSpinAt: serverTimestamp() });
        const txnRef = doc(collection(db, TRANSACTIONS));
        transaction.set(txnRef, {
          uid: currentUser.uid, type: "lucky_spin", amount: reward,
          description: isGift ? "Lucky Spin — Mystery Gift Box Reward" : "Lucky Spin Reward",
          status: "completed", createdAt: serverTimestamp()
        });
        const notifRef = doc(collection(db, NOTIFICATIONS));
        transaction.set(notifRef, {
          uid: currentUser.uid, title: "Lucky Spin",
          message: reward > 0 ? `Lucky Spin থেকে আপনি ৳${reward} জিতেছেন!` : "এবার Lucky Spin-এ কোনো Reward আসেনি, ৩ ঘণ্টা পর আবার চেষ্টা করুন।",
          type: reward > 0 ? "success" : "info", isRead: false, createdAt: serverTimestamp()
        });
        return true;
      });

      if (granted) {
        spinResultEl.textContent = reward > 0
          ? (isGift ? `🎁 Mystery Gift থেকে আপনি ৳${reward} জিতেছেন!` : `🎉 আপনি ৳${reward} জিতেছেন!`)
          : "😔 এবার কোনো Reward আসেনি। ৩ ঘণ্টা পর আবার চেষ্টা করুন।";
        showSpinPopup(SPIN_VIEW[segmentIndex], reward, isGift);
      } else {
        showWarning("আপনি এইমাত্র Lucky Spin করেছেন। ৩ ঘণ্টা পর আবার চেষ্টা করুন।");
      }
    } catch (err) {
      showError(err.message);
    } finally {
      isSpinning = false;
      if (granted && currentUserData) currentUserData.lastSpinAt = { toMillis: () => Date.now() };
      refreshSpinUI(currentUserData);
    }
  }, 5200);
});

// Centre GO button works like Spin Now; reward overlays live on <body> so no section can clip them.
const spinHubEl = $("spinHub");
if (spinHubEl) spinHubEl.addEventListener("click", () => spinBtn.click());
{
  const giftOv = $("giftRevealOverlay");
  if (giftOv && giftOv.parentElement !== document.body) document.body.appendChild(giftOv);
}

document.querySelectorAll(".password-toggle-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = document.getElementById(btn.dataset.target);
    if (input.type === "password") { input.type = "text"; btn.textContent = "🙈"; }
    else { input.type = "password"; btn.textContent = "👁"; }
  });
});

quickNavBtn.addEventListener("click", () => { quickNavReferralLink.value = referralLinkEl.value; quickNavOverlay.classList.remove("hidden"); });
closeQuickNav.addEventListener("click", () => quickNavOverlay.classList.add("hidden"));
quickNavOverlay.addEventListener("click", (e) => { if (e.target === quickNavOverlay) quickNavOverlay.classList.add("hidden"); });
quickNavCopyBtn.addEventListener("click", async () => { await copyText(quickNavReferralLink.value); showToast("Copied", "Referral link copied to clipboard.", "success"); });

document.querySelectorAll(".quick-nav-link").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const target = document.getElementById(link.dataset.target);
    quickNavOverlay.classList.add("hidden");
    if (target) setTimeout(() => target.scrollIntoView({ behavior: "smooth" }), 200);
  });
});

document.querySelectorAll(".bottom-nav-item").forEach((item) => {
  item.addEventListener("click", (e) => {
    e.preventDefault();
    document.querySelectorAll(".bottom-nav-item").forEach((i) => i.classList.remove("bottom-nav-active"));
    item.classList.add("bottom-nav-active");
    const target = document.getElementById(item.dataset.target);
    if (target) target.scrollIntoView({ behavior: "smooth" });
  });
});

window.addEventListener("online", () => {
  networkStatusEl.classList.remove("offline");
  networkStatusEl.classList.add("online");
  networkDotEl.textContent = "🟢";
  networkTextEl.textContent = "Online";
});

window.addEventListener("offline", () => {
  networkStatusEl.classList.remove("online");
  networkStatusEl.classList.add("offline");
  networkDotEl.textContent = "🔴";
  networkTextEl.textContent = "Offline";
});

window.addEventListener("scroll", () => { scrollTopBtn.hidden = window.scrollY < 400; });
scrollTopBtn.addEventListener("click", () => { window.scrollTo({ top: 0, behavior: "smooth" }); });

// ল্যাম্প সুইচ (চেইন টানা / lamp-on / panel-revealed) এখন আর এখানে হ্যান্ডেল
// করা হয় না — index.html এর নিচের দিকে একটা আলাদা, সাধারণ (non-module)
// inline script এটা হ্যান্ডেল করে, যাতে Firebase/app.js লোড হতে দেরি হলে বা
// কোনো কারণে এই module script না চললেও সুইচটা সবসময় কাজ করে। এখানে এটা
// দ্বিতীয়বার হ্যান্ডেল করলে দুটো হ্যান্ডলার একসাথে চলে একে অপরকে টগল করে
// (অন করে আবার সাথে সাথে অফ করে) "ক্লিক করলে কিছুই হয় না" সমস্যাটা তৈরি করতে
// পারে — তাই ইচ্ছাকৃতভাবে এখান থেকে সরানো হয়েছে।

/* =========================================================================
   RESUME-WHERE-YOU-LEFT-OFF
   -------------------------------------------------------------------------
   User "Recent Apps / Task Switcher" দিয়ে অন্য অ্যাপে চলে গিয়ে আবার এই
   ওয়েবসাইটে ফিরে এলে (বা মোবাইল ব্রাউজার ট্যাব রিলোড করে দিলেও) সে যেখানে
   কাজ করছিল ঠিক সেখানেই যেন ফিরে আসে — স্ক্রল পজিশন এবং অ্যাক্টিভেশন ফর্মের
   অসম্পূর্ণ তথ্য দুটোই মনে রাখা হয়। এটা শুধুই এই ব্রাউজারে/ডিভাইসে কাজ করে
   (localStorage ব্যবহার করে), কোনো সার্ভার কল লাগে না।
   ========================================================================= */
const SCROLL_MEMORY_KEY = "refer_earn_last_scroll_y";
const DRAFT_MEMORY_KEY = "refer_earn_activation_draft";

let scrollSaveRaf = null;
function saveScrollPosition() {
  if (!currentUser || appEl.hidden) return;
  try { localStorage.setItem(SCROLL_MEMORY_KEY, String(window.scrollY)); } catch {}
}
function saveScrollPositionThrottled() {
  if (scrollSaveRaf) return;
  scrollSaveRaf = requestAnimationFrame(() => {
    scrollSaveRaf = null;
    saveScrollPosition();
  });
}

let restoreSession = 0; // প্রতিবার restore শুরু হলে বাড়ে, পুরনো কোনো observer/timer যেন ভুলবশত নতুন সেশনে কাজ না করে সেটা নিশ্চিত করতে।

function restoreScrollPosition() {
  let saved = null;
  try { saved = localStorage.getItem(SCROLL_MEMORY_KEY); } catch {}
  if (saved === null) return;
  const y = parseInt(saved, 10);
  if (isNaN(y) || y <= 0) return;

  const mySession = ++restoreSession;
  let cancelled = false;

  // ইউজার নিজে স্ক্রল/টাচ/হুইল করা মাত্র restore থামিয়ে দেওয়া হয় — যাতে
  // ইউজারের নিজের স্ক্রলের সাথে জোর করে বাধা না লাগে।
  const cancelEvents = ["touchstart", "wheel", "pointerdown"];
  const cancelRestore = () => {
    cancelled = true;
    cancelEvents.forEach((ev) => window.removeEventListener(ev, cancelRestore));
  };
  cancelEvents.forEach((ev) => window.addEventListener(ev, cancelRestore, { passive: true, once: true }));

  const applyScroll = () => {
    if (cancelled || mySession !== restoreSession) return;
    try { window.scrollTo({ top: y, behavior: "auto" }); } catch {}
  };

  // পেজের Firestore ডেটা (ওয়ালেট, টাস্ক কাউন্ট, প্রোফাইল ছবি ইত্যাদি) আসতে
  // সময় লাগে বলে পেজের উচ্চতা একটু একটু করে বদলায়। তাই শুধু কয়েকটা fixed
  // delay-তে না আটকে, পুরো পেজের height change-ও পর্যবেক্ষণ করে প্রতিবার
  // height বদলালে আবার সঠিক জায়গায় স্ক্রল করে দেওয়া হচ্ছে — যতক্ষণ না পেজ
  // স্থির (stable) হয় বা ইউজার নিজে হাত দেয়।
  const immediateAttempts = [0, 60, 150, 300, 500, 800, 1200, 1800, 2500, 3500];
  immediateAttempts.forEach((delay) => setTimeout(applyScroll, delay));

  let ro = null;
  if (typeof ResizeObserver !== "undefined") {
    ro = new ResizeObserver(() => applyScroll());
    try { ro.observe(document.body); } catch {}
  }

  // সর্বোচ্চ ৫ সেকেন্ড পর্যবেক্ষণ করে observer বন্ধ করে দেওয়া হয়, যাতে
  // পরবর্তীতে ইউজারের স্বাভাবিক স্ক্রলের সাথে এটা আর হস্তক্ষেপ না করে।
  setTimeout(() => {
    if (ro) ro.disconnect();
    cancelEvents.forEach((ev) => window.removeEventListener(ev, cancelRestore));
  }, 5000);
}

// স্ক্রল করার সাথে সাথেই সর্বশেষ পজিশন সেভ হয়ে থাকে।
window.addEventListener("scroll", saveScrollPositionThrottled, { passive: true });

// ইউজার Recent Apps / Task Switcher দিয়ে অন্য অ্যাপে গেলে ট্যাব "hidden" হয়ে
// যায় — ঠিক তখনই current অবস্থান নিশ্চিতভাবে সেভ করে রাখা হচ্ছে।
document.addEventListener("visibilitychange", () => {
  if (document.hidden) saveScrollPosition();
});
window.addEventListener("pagehide", saveScrollPosition);
window.addEventListener("beforeunload", saveScrollPosition);

// অ্যাক্টিভেশন ফর্মের অসম্পূর্ণ তথ্য (Payment Method, Sender Number,
// Transaction ID) মনে রাখা — ইউজার মাঝপথে অন্য অ্যাপে চলে গেলেও যেন টাইপ করা
// তথ্য হারিয়ে না যায়।
function saveActivationDraft() {
  try {
    localStorage.setItem(DRAFT_MEMORY_KEY, JSON.stringify({
      paymentMethod: paymentMethodEl ? paymentMethodEl.value : "",
      senderNumber: senderNumberEl ? senderNumberEl.value : "",
      transactionId: transactionIdEl ? transactionIdEl.value : ""
    }));
  } catch {}
}

function restoreActivationDraft() {
  let saved = null;
  try { saved = localStorage.getItem(DRAFT_MEMORY_KEY); } catch {}
  if (!saved) return;
  try {
    const draft = JSON.parse(saved);
    if (paymentMethodEl && draft.paymentMethod) paymentMethodEl.value = draft.paymentMethod;
    if (senderNumberEl && draft.senderNumber) senderNumberEl.value = draft.senderNumber;
    if (transactionIdEl && draft.transactionId) transactionIdEl.value = draft.transactionId;
  } catch {}
}

function clearActivationDraft() {
  try { localStorage.removeItem(DRAFT_MEMORY_KEY); } catch {}
}

if (paymentMethodEl) paymentMethodEl.addEventListener("change", saveActivationDraft);
if (senderNumberEl) senderNumberEl.addEventListener("input", saveActivationDraft);
if (transactionIdEl) transactionIdEl.addEventListener("input", saveActivationDraft);