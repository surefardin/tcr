import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase,
  ref,
  onValue,
  push,
  set,
  update,
  get,
  runTransaction,
  increment
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyD1LAaYXqLMySp988snV_I_LHuZqWrTTLo",
  authDomain: "rangpur-tution.firebaseapp.com",
  databaseURL: "https://rangpur-tution-default-rtdb.firebaseio.com",
  projectId: "rangpur-tution",
  storageBucket: "rangpur-tution.firebasestorage.app",
  messagingSenderId: "923135533200",
  appId: "1:923135533200:web:2050af50213f9de0d97815"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Default Fallback Logo SVG
const DEFAULT_LOGO = "assets/logo.jpg";

// Comprehensive Universities/Colleges (Rangpur + All Bangladesh)
const UNIVERSITIES = [
  "Begum Rokeya University, Rangpur (BRUR)",
  "Carmichael College, Rangpur",
  "Rangpur Medical College (RpMC)",
  "Rangpur Government College",
  "Government Begum Rokeya College, Rangpur",
  "Rangpur Engineering College (REC)",
  "Rangpur Polytechnic Institute",
  "Cantonment Public School & College, Rangpur",
  "Police Lines School & College, Rangpur",
  "Collectorate School & College, Rangpur",
  "Rangpur City College",
  "Prime Medical College, Rangpur",
  "Rangpur Community Medical College",
  "Hajee Mohammad Danesh Science & Technology University (HSTU)",
  "University of Dhaka (DU)",
  "BUET - Bangladesh University of Engineering & Technology",
  "University of Rajshahi (RU)",
  "University of Chittagong (CU)",
  "Jahangirnagar University (JU)",
  "Shahjalal University of Science & Technology (SUST)",
  "Khulna University (KU)",
  "Jagannath University (JnU)",
  "RUET - Rajshahi University of Engineering & Technology",
  "KUET - Khulna University of Engineering & Technology",
  "CUET - Chittagong University of Engineering & Technology",
  "Bangladesh Agricultural University (BAU)",
  "Islamic University (IU), Kushtia",
  "Comilla University (CoU)",
  "Jatiya Kabi Kazi Nazrul Islam University (JKKNIU)",
  "University of Barishal (BU)",
  "Noakhali Science & Technology University (NSTU)",
  "Pabna University of Science & Technology (PUST)",
  "Mawlana Bhashani Science & Technology University (MBSTU)",
  "Jessore University of Science & Technology (JUST)",
  "Kurigram Agricultural University",
  "Kurigram Government College",
  "Dinajpur Government College",
  "Gaibandha Government College",
  "Nilphamari Government College",
  "Lalmonirhat Government College",
  "Thakurgaon Government College",
  "Panchagarh Government College",
  "National University (NU)",
  "North South University (NSU)",
  "BRAC University",
  "Daffodil International University (DIU)",
  "AIUB - American International University-Bangladesh",
  "East West University (EWU)",
  "Independent University, Bangladesh (IUB)",
  "United International University (UIU)",
  "Ahsanullah University of Science & Technology (AUST)",
  "Dhaka College",
  "Eden Mohila College",
  "Government Titumir College"
];

// Comprehensive Departments/Subjects
const DEPARTMENTS = [
  "Computer Science & Engineering (CSE)",
  "Electrical & Electronic Engineering (EEE)",
  "Civil Engineering (CE)",
  "Mechanical Engineering (ME)",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Statistics",
  "English",
  "Bangla",
  "Economics",
  "Accounting",
  "Finance & Banking",
  "Management",
  "Marketing",
  "BBA / MBA",
  "MBBS / Medical",
  "Pharmacy",
  "Biochemistry & Molecular Biology",
  "Microbiology",
  "Genetic Engineering & Biotechnology",
  "Botany",
  "Zoology",
  "Geography & Environmental Science",
  "Law (LLB / LLM)",
  "Political Science",
  "Sociology",
  "Public Administration",
  "International Relations (IR)",
  "History",
  "Islamic History & Culture",
  "Islamic Studies",
  "Philosophy",
  "Mass Communication & Journalism",
  "Social Work",
  "Agriculture",
  "Fisheries",
  "Veterinary Medicine (DVM)",
  "Architecture",
  "Textile Engineering",
  "Disaster Management",
  "Gender & Development Studies",
  "Science (HSC)",
  "Business Studies (HSC)",
  "Humanities (HSC)"
];

// App State
const SETTINGS_CACHE_KEY = "tc_site_settings_cache_v1";
let siteSettings = {
  siteName: "TuitionCare Rangpur",
  logoUrl: DEFAULT_LOGO,
  fbLink: "https://facebook.com",
  waNumber: "8801700000000",
  noticeText:
    "স্বাগতম! রেজিস্ট্রেশন সম্পন্ন করতে পরবর্তী পেজে নির্ধারিত ফি সেন্ড মানি করে আপনার সঠিক ট্রানজেকশন আইডি সাবমিট করুন।",
  feeAmount: 200,
  paymentInstruction:
    "নিচে দেওয়া যেকোনো একটি নম্বরে নির্ধারিত টাকা Send Money করুন এবং সঠিক Transaction ID দিয়ে সাবমিট করুন।",
  paymentMethods: {},
  autoPayment: false
};

let selectedPaymentMethod = null;
let activeRegUnsub = null;
let autoApproveTimer = null;
let formDraft = {};

// Ultra-Fast Image Preloader + Domain Preconnect + GPU Decode Cache
const preloadedImages = new Map();
const preconnectedOrigins = new Set();

function prewarmImageUrl(url) {
  if (!url || typeof url !== "string") return;
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith("data:")) return;

  // 1. Preconnect to the image host origin for instant TLS/DNS
  try {
    const origin = new URL(trimmed).origin;
    if (!preconnectedOrigins.has(origin)) {
      preconnectedOrigins.add(origin);
      const link = document.createElement("link");
      link.rel = "preconnect";
      link.href = origin;
      link.crossOrigin = "anonymous";
      document.head.appendChild(link);
    }
  } catch (e) {}

  // 2. High-priority preload & GPU decode in background
  if (!preloadedImages.has(trimmed)) {
    const img = new Image();
    img.decoding = "async";
    if ("fetchPriority" in img) img.fetchPriority = "high";
    img.src = trimmed;
    if (typeof img.decode === "function") {
      img.decode().catch(() => {});
    }
    preloadedImages.set(trimmed, img);
  }
}

// DOM Helper
const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const box = $("toastBox");
  box.textContent = msg;
  box.classList.add("show");
  clearTimeout(box._t);
  box._t = setTimeout(() => box.classList.remove("show"), 2800);
}

function copyText(text, label = "কপি হয়েছে!") {
  if (!text) return;
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard
      .writeText(text)
      .then(() => showToast(label))
      .catch(() => fallbackCopy(text, label));
  } else {
    fallbackCopy(text, label);
  }
}

function fallbackCopy(text, label) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    showToast(label);
  } catch {
    showToast("কপি করা যায়নি");
  }
  document.body.removeChild(ta);
}

// Tactile Ripple Animation on Every Button Click
document.addEventListener("pointerdown", (e) => {
  const btn = e.target.closest(".ripple-btn, .method-card");
  if (!btn) return;
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 0.85;
  const wave = document.createElement("span");
  wave.className =
    btn.dataset.ripple === "dark" || btn.classList.contains("method-card")
      ? "btn-ripple-wave dark"
      : "btn-ripple-wave";
  wave.style.width = `${size}px`;
  wave.style.height = `${size}px`;
  wave.style.left = `${e.clientX - rect.left - size / 2}px`;
  wave.style.top = `${e.clientY - rect.top - size / 2}px`;
  btn.appendChild(wave);
  setTimeout(() => wave.remove(), 580);
});

// Smooth Page-to-Page Animated Navigation
const PAGE_ORDER = {
  homeView: 0,
  step1Page: 1,
  step2Page: 2,
  step3Page: 3,
  verificationPage: 4,
  rnLookupPage: 1
};
let currentPageId = "homeView";

function clearPageAnimClasses(el) {
  el.classList.remove(
    "anim-enter-right",
    "anim-enter-left",
    "anim-enter-up",
    "anim-exit-down"
  );
}

window.openPage = function (pageId, directionHint) {
  const target = $(pageId);
  if (!target) return;

  const prevOrder = PAGE_ORDER[currentPageId] ?? 0;
  const nextOrder = PAGE_ORDER[pageId] ?? 1;

  let animClass = "anim-enter-up";
  if (directionHint === "back" || nextOrder < prevOrder) {
    animClass = "anim-enter-left";
  } else if (prevOrder > 0 && nextOrder > prevOrder) {
    animClass = "anim-enter-right";
  }

  document.querySelectorAll(".fs-page.active").forEach((p) => {
    if (p.id !== pageId) {
      p.classList.remove("active");
      clearPageAnimClasses(p);
    }
  });

  clearPageAnimClasses(target);
  target.classList.add("active");
  // Force reflow once so animation replays cleanly
  void target.offsetWidth;
  target.classList.add(animClass);
  target.scrollTop = 0;

  $("homeView").classList.add("bg-receded");
  currentPageId = pageId;
};

window.closeAllPages = function () {
  $("homeView").classList.remove("bg-receded");
  document.querySelectorAll(".fs-page.active").forEach((p) => {
    clearPageAnimClasses(p);
    p.classList.add("anim-exit-down");
    setTimeout(() => {
      p.classList.remove("active", "anim-exit-down");
    }, 220);
  });
  currentPageId = "homeView";
};

// Track Daily Visitor Analytics (once per browser session)
function trackVisit() {
  try {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const dateKey = `${yyyy}-${mm}-${dd}`;
    const sessionFlag = `tc_visited_${dateKey}`;
    if (!sessionStorage.getItem(sessionFlag)) {
      sessionStorage.setItem(sessionFlag, "1");
      update(ref(db, "analytics/daily"), {
        [dateKey]: increment(1)
      }).catch(() => {});
    }
  } catch (e) {}
}
trackVisit();

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Apply Settings Immediately to UI + Preload Images
function applySettings(data) {
  if (!data || typeof data !== "object") return;
  siteSettings = { ...siteSettings, ...data };

  // Pre-warm main logo and all payment method logos right away
  if (siteSettings.logoUrl) prewarmImageUrl(siteSettings.logoUrl);
  if (siteSettings.paymentMethods) {
    Object.values(siteSettings.paymentMethods).forEach((m) => {
      if (m && m.logoUrl) prewarmImageUrl(m.logoUrl);
    });
  }

  // Update Site Name
  const name = siteSettings.siteName || "TuitionCare Rangpur";
  document.title = name;
  document
    .querySelectorAll(".dynamic-site-name")
    .forEach((el) => (el.textContent = name));

  // Update Logo Everywhere
  const logo =
    siteSettings.logoUrl && siteSettings.logoUrl.trim()
      ? siteSettings.logoUrl.trim()
      : DEFAULT_LOGO;
  document.querySelectorAll(".dynamic-logo").forEach((img) => {
    if (img.getAttribute("src") !== logo) img.src = logo;
    img.onerror = () => {
      img.src = DEFAULT_LOGO;
    };
  });

  // Update Facebook & WhatsApp Links
  $("fbLinkBtn").href = siteSettings.fbLink || "https://facebook.com";
  const cleanWa = String(siteSettings.waNumber || "").replace(/[^0-9]/g, "");
  $("waLinkBtn").href = cleanWa ? `https://wa.me/${cleanWa}` : "https://wa.me/";

  // Update Notice Content
  $("noticeBoxContent").textContent =
    siteSettings.noticeText || "এডমিন কর্তৃক কোনো নোটিশ এখনো যোগ করা হয়নি।";

  // Update Fee & Payment Instructions
  const fee = siteSettings.feeAmount ?? 200;
  $("gatewayTopAmount").textContent = fee;
  $("pAmountInput").value = `${fee} BDT`;

  const defaultInstr = `রেজিস্ট্রেশন ফি ${fee} টাকা নিচের যেকোনো নম্বরে Send Money করুন। এরপর আপনার Transaction ID (ট্যানজেশন আইডি) নিচে দিয়ে সাবমিট করুন।`;
  $("paymentInstructionBox").textContent = siteSettings.paymentInstruction
    ? `${siteSettings.paymentInstruction}\n\nনির্ধারিত ফি: ${fee} টাকা`
    : defaultInstr;

  renderPaymentMethods();
  if (window.__onSettings) window.__onSettings(siteSettings);
}

// 1) Instant Hydrate from LocalStorage Cache (0ms startup)
try {
  const cached = localStorage.getItem(SETTINGS_CACHE_KEY);
  if (cached) applySettings(JSON.parse(cached));
} catch (e) {}

// 2) Parallel Fast REST Fetch (Faster than waiting for WebSocket handshake on InfinityFree)
fetch(`${firebaseConfig.databaseURL}/settings.json`, { cache: "no-store" })
  .then((res) => (res.ok ? res.json() : null))
  .then((data) => {
    if (data) {
      applySettings(data);
      try {
        localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(data));
      } catch (e) {}
    }
  })
  .catch(() => {});

// 3) Live Real-Time Sync via Firebase SDK
onValue(ref(db, "settings"), (snapshot) => {
  const data = snapshot.val() || {};
  applySettings(data);
  try {
    localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(data));
  } catch (e) {}
});

function renderPaymentMethods() {
  const grid = $("paymentMethodsGrid");
  const methodsObj = siteSettings.paymentMethods || {};
  const methods = Object.entries(methodsObj).map(([key, val]) => ({
    id: key,
    ...val
  }));

  if (methods.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1/-1; padding: 14px; background: #fff1f2; border: 1.5px solid #fecdd3; border-radius: 12px; color: #be123c; font-size: 0.9rem; text-align: center; font-weight: 700;">এডমিন প্যানেল থেকে এখনো কোনো পেমেন্ট মেথড যুক্ত করা হয়নি।</div>`;
    selectedPaymentMethod = null;
    $("selectedMethodBox").classList.remove("show");
    return;
  }

  grid.innerHTML = "";
  methods.forEach((m) => {
    const card = document.createElement("div");
    card.className = "method-card ripple-btn";
    card.dataset.ripple = "dark";
    if (selectedPaymentMethod && selectedPaymentMethod.id === m.id) {
      card.classList.add("selected");
    }
    const mLogo =
      m.logoUrl && m.logoUrl.trim() ? m.logoUrl.trim() : DEFAULT_LOGO;
    prewarmImageUrl(mLogo);

    card.innerHTML = `
      <img class="method-logo" decoding="async" loading="eager" fetchpriority="high" src="${escapeHtml(mLogo)}" alt="${escapeHtml(m.name)}" onerror="this.src='${DEFAULT_LOGO}'" />
      <div class="method-name">${escapeHtml(m.name || "Payment")}</div>
    `;
    card.addEventListener("click", () => {
      selectedPaymentMethod = m;
      document
        .querySelectorAll(".method-card")
        .forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
      $("selMethodName").textContent = m.name || "";
      $("selMethodNumber").textContent = m.number || "";
      $("selectedMethodBox").classList.add("show");
    });
    grid.appendChild(card);
  });
}

// LocalStorage History Auto-Suggest System
const HISTORY_KEY = "tc_tutor_field_history";
function getFieldHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || {};
  } catch {
    return {};
  }
}

function saveFieldHistory(fieldMap) {
  const history = getFieldHistory();
  Object.entries(fieldMap).forEach(([k, val]) => {
    const trimmed = String(val || "").trim();
    if (!trimmed) return;
    const arr = Array.isArray(history[k]) ? history[k] : [];
    const filtered = [trimmed, ...arr.filter((x) => x !== trimmed)].slice(
      0,
      6
    );
    history[k] = filtered;
  });
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  refreshDatalists();
}

function refreshDatalists() {
  const history = getFieldHistory();
  const container = $("historySuggestionsContainer");
  container.innerHTML = "";
  document.querySelectorAll(".suggest-field").forEach((input) => {
    const key = input.dataset.historyKey;
    const listId = `dl_${key}`;
    input.setAttribute("list", listId);
    const dl = document.createElement("datalist");
    dl.id = listId;
    (history[key] || []).forEach((val) => {
      const opt = document.createElement("option");
      opt.value = val;
      dl.appendChild(opt);
    });
    container.appendChild(dl);
  });
}
refreshDatalists();

// Custom Searchable Combobox for University & Department (with history + full list + custom typing)
function setupCombo(inputId, dropdownId, baseList, historyKey) {
  const input = $(inputId);
  const dropdown = $(dropdownId);

  function renderOptions(query = "") {
    const q = query.trim().toLowerCase();
    const history = getFieldHistory()[historyKey] || [];
    const seen = new Set();
    const items = [];

    history.forEach((h) => {
      if (!q || h.toLowerCase().includes(q)) {
        seen.add(h.toLowerCase());
        items.push({ label: h, isHistory: true });
      }
    });

    baseList.forEach((item) => {
      if (
        !seen.has(item.toLowerCase()) &&
        (!q || item.toLowerCase().includes(q))
      ) {
        seen.add(item.toLowerCase());
        items.push({ label: item, isHistory: false });
      }
    });

    dropdown.innerHTML = "";
    if (items.length === 0) {
      dropdown.innerHTML = `<div class="combo-option" style="color: var(--primary); font-weight: 700;">"${escapeHtml(query)}" — কাস্টম হিসেবে ব্যবহার হবে</div>`;
    } else {
      items.forEach((item) => {
        const div = document.createElement("div");
        div.className = "combo-option";
        div.innerHTML = `
          <span>${escapeHtml(item.label)}</span>
          ${item.isHistory ? '<span class="combo-tag history">আগে ব্যবহৃত</span>' : ""}
        `;
        div.addEventListener("mousedown", (e) => {
          e.preventDefault();
          input.value = item.label;
          dropdown.classList.remove("open");
        });
        dropdown.appendChild(div);
      });
    }
    dropdown.classList.add("open");
  }

  input.addEventListener("focus", () => renderOptions(input.value));
  input.addEventListener("input", () => renderOptions(input.value));
  input.addEventListener("blur", () => {
    setTimeout(() => dropdown.classList.remove("open"), 160);
  });
}

setupCombo("fUniversity", "comboUniversity", UNIVERSITIES, "university");
setupCombo("fDepartment", "comboDepartment", DEPARTMENTS, "department");

// Home Buttons
$("openRegistrationBtn").addEventListener("click", () => {
  openPage("step1Page", "forward");
});

$("openRnLookupBtn").addEventListener("click", () => {
  $("rnLookupResult").innerHTML = "";
  $("rnSearchQuery").value = "";
  openPage("rnLookupPage", "forward");
});

// Step 1 -> Step 2
$("tutorForm").addEventListener("submit", (e) => {
  e.preventDefault();
  formDraft = {
    tutorName: $("fTutorName").value.trim(),
    contactNumber: $("fContact").value.trim(),
    address: $("fAddress").value.trim(),
    guardianNumber: $("fGuardian").value.trim(),
    presentAddress: $("fPresentAddress").value.trim(),
    sscInfo: $("fSsc").value.trim(),
    hscInfo: $("fHsc").value.trim(),
    university: $("fUniversity").value.trim(),
    department: $("fDepartment").value.trim(),
    session: $("fSession").value.trim(),
    experience: $("fExperience").value.trim()
  };

  // Save to history immediately so next time it suggests
  saveFieldHistory({
    tutorName: formDraft.tutorName,
    contactNumber: formDraft.contactNumber,
    address: formDraft.address,
    guardianNumber: formDraft.guardianNumber,
    presentAddress: formDraft.presentAddress,
    ssc: formDraft.sscInfo,
    hsc: formDraft.hscInfo,
    university: formDraft.university,
    department: formDraft.department,
    session: formDraft.session,
    experience: formDraft.experience
  });

  openPage("step2Page", "forward");
});

// Step 2 -> Step 3
$("goToStep3Btn").addEventListener("click", () => {
  openPage("step3Page", "forward");
});

// Copy Method Number
$("copyMethodNumBtn").addEventListener("click", () => {
  if (selectedPaymentMethod && selectedPaymentMethod.number) {
    copyText(selectedPaymentMethod.number, "নম্বর কপি হয়েছে!");
  }
});

// Step 3 -> Submit Payment to Firebase
$("paymentForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!selectedPaymentMethod) {
    showToast("দয়া করে একটি পেমেন্ট মেথড সিলেক্ট করুন");
    return;
  }
  const trxId = $("pTrxId").value.trim().toUpperCase();
  if (!trxId) {
    showToast("সঠিক Transaction ID দিন");
    return;
  }

  const submitBtn = $("submitPaymentBtn");
  submitBtn.disabled = true;
  submitBtn.style.opacity = "0.7";
  submitBtn.innerHTML = `<span>সাবমিট হচ্ছে...</span>`;

  try {
    const regRef = push(ref(db, "registrations"));
    const regId = regRef.key;
    const payload = {
      ...formDraft,
      paymentMethod: selectedPaymentMethod.name || "",
      paymentMethodNumber: selectedPaymentMethod.number || "",
      amount: Number(siteSettings.feeAmount || 0),
      trxId: trxId,
      status: "pending",
      rnNumber: "",
      createdAt: Date.now(),
      approvedAt: null,
      isAutoApproved: false
    };

    await set(regRef, payload);
    localStorage.setItem("tc_active_reg_id", regId);

    // If Auto Payment is ON, schedule 5-9 seconds auto approval
    if (siteSettings.autoPayment === true) {
      const delayMs = Math.floor(Math.random() * (9000 - 5000 + 1)) + 5000;
      localStorage.setItem("tc_auto_target_time", String(Date.now() + delayMs));
    } else {
      localStorage.removeItem("tc_auto_target_time");
    }

    $("pTrxId").value = "";
    startVerificationWatcher(regId);
  } catch (err) {
    console.error(err);
    showToast("দুঃখিত! সাবমিট করা যায়নি। ইন্টারনেট বা Firebase সেটিংস দেখুন।");
  } finally {
    submitBtn.disabled = false;
    submitBtn.style.opacity = "1";
    submitBtn.innerHTML = `<span>Submit Payment</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>`;
  }
});

// Generate Sequential RN Number Safely via Firebase Transaction (Rn-1026182+)
async function approveRegistrationAuto(regId) {
  try {
    const regSnap = await get(ref(db, `registrations/${regId}`));
    if (!regSnap.exists() || regSnap.val().status !== "pending") return;

    const suffixRef = ref(db, "settings/lastRnSuffix");
    const txResult = await runTransaction(suffixRef, (currentVal) => {
      const num = Number(currentVal);
      if (!num || num < 181) return 182;
      return num + 1;
    });

    const newSuffix = txResult.snapshot.val() || 182;
    const rnCode = `Rn-1026${newSuffix}`;

    await update(ref(db, `registrations/${regId}`), {
      status: "approved",
      rnNumber: rnCode,
      approvedAt: Date.now(),
      isAutoApproved: true
    });
    localStorage.removeItem("tc_auto_target_time");
  } catch (e) {
    console.error("Auto-approval error:", e);
  }
}

// Real-time Listener for User Verification Screen
function startVerificationWatcher(regId) {
  if (activeRegUnsub) {
    activeRegUnsub();
    activeRegUnsub = null;
  }
  clearTimeout(autoApproveTimer);

  openPage("verificationPage", "forward");
  if (window.__onVerifyOpen) window.__onVerifyOpen();

  activeRegUnsub = onValue(ref(db, `registrations/${regId}`), (snap) => {
    if (!snap.exists()) {
      localStorage.removeItem("tc_active_reg_id");
      localStorage.removeItem("tc_auto_target_time");
      closeAllPages();
      return;
    }

    const data = snap.val();
    const card = $("verifyContentCard");
    const badge = $("verifyStatusBadge");
    const logo =
      siteSettings.logoUrl && siteSettings.logoUrl.trim()
        ? siteSettings.logoUrl.trim()
        : DEFAULT_LOGO;

    if (data.status === "pending") {
      badge.textContent = "যাচাই চলছে";
      badge.style.background = "#fef3c7";
      badge.style.color = "#92400e";
      badge.style.borderColor = "#fcd34d";

      card.innerHTML = `
        <div class="radar-loader">
          <div class="radar-ring"></div>
          <div class="radar-ring"></div>
          <div class="radar-core">
            <img decoding="async" loading="eager" src="${escapeHtml(logo)}" alt="Logo" onerror="this.src='${DEFAULT_LOGO}'" />
          </div>
        </div>
        <h2 style="font-size: 1.4rem; font-weight: 800; color: #0b1324; margin-bottom: 8px;">আপনার পেমেন্ট যাচাই করা হচ্ছে...</h2>
        <p style="font-size: 0.98rem; color: #334155; line-height: 1.65; max-width: 390px; margin: 0 auto 18px;">
          অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন। পেমেন্ট কনফার্ম হওয়ার সাথে সাথেই এখানে আপনার <strong>RN Number</strong> চলে আসবে।
        </p>
        <div style="background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 15px; padding: 14px; text-align: left; font-size: 0.92rem; color: #0b1324;">
          <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
            <span>নাম:</span><strong>${escapeHtml(data.tutorName)}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
            <span>পেমেন্ট মেথড:</span><strong>${escapeHtml(data.paymentMethod)} (৳${escapeHtml(data.amount)})</strong>
          </div>
          <div style="display:flex; justify-content:space-between;">
            <span>Transaction ID:</span><strong style="color:#4338ca;">${escapeHtml(data.trxId)}</strong>
          </div>
        </div>
      `;

      // Handle Auto Payment timer if enabled
      if (siteSettings.autoPayment === true) {
        const targetTimeStr = localStorage.getItem("tc_auto_target_time");
        let remaining = targetTimeStr ? Number(targetTimeStr) - Date.now() : 6500;
        if (remaining < 1000) remaining = 1200;
        clearTimeout(autoApproveTimer);
        autoApproveTimer = setTimeout(() => {
          approveRegistrationAuto(regId);
        }, remaining);
      }
    } else if (data.status === "approved") {
      clearTimeout(autoApproveTimer);
      badge.textContent = "অনুমোদিত";
      badge.style.background = "#d1fae5";
      badge.style.color = "#064e3b";
      badge.style.borderColor = "#6ee7b7";

      card.innerHTML = `
        <div style="width: 76px; height: 76px; border-radius: 50%; background: #d1fae5; color: #059669; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 16px; animation: fadeUp 0.4s ease;">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h2 style="font-size: 1.44rem; font-weight: 800; color: #064e3b; margin-bottom: 6px;">অভিনন্দন! পেমেন্ট সফল হয়েছে</h2>
        <p style="font-size: 0.96rem; color: #334155;">আপনার রেজিস্ট্রেশন কোড (RN Number) নিচে দেওয়া হলো:</p>

        <div class="rn-showcase">
          <div style="font-size: 0.86rem; font-weight: 700; color: #047857;">আপনার RN Number</div>
          <div class="rn-code-text" id="approvedRnText">${escapeHtml(data.rnNumber)}</div>
          <button type="button" class="btn-copy-big ripple-btn" id="copyApprovedRnBtn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            Copy RN Number
          </button>
        </div>

        <button type="button" class="btn-outline-muted ripple-btn" data-ripple="dark" id="startNewOrHomeBtn">হোম পেজে ফিরে যান</button>
      `;

      $("copyApprovedRnBtn").addEventListener("click", () => {
        copyText(data.rnNumber, "RN Number কপি হয়েছে!");
      });

      $("startNewOrHomeBtn").addEventListener("click", () => {
        localStorage.removeItem("tc_active_reg_id");
        if (activeRegUnsub) activeRegUnsub();
        closeAllPages();
      });
    } else if (data.status === "rejected") {
      clearTimeout(autoApproveTimer);
      badge.textContent = "রিজেক্ট";
      badge.style.background = "#ffe4e6";
      badge.style.color = "#9f1239";
      badge.style.borderColor = "#fda4af";

      card.innerHTML = `
        <div style="width: 76px; height: 76px; border-radius: 50%; background: #ffe4e6; color: #e11d48; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 16px;">
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </div>
        <h2 style="font-size: 1.44rem; font-weight: 800; color: #9f1239; margin-bottom: 8px;">দুঃখিত! আপনার রিকোয়েস্ট রিজেক্ট হয়েছে</h2>
        <p style="font-size: 0.96rem; color: #334155; line-height: 1.65; margin-bottom: 18px;">
          আপনার প্রদত্ত পেমেন্ট বা ট্রানজেকশন আইডি (<strong>${escapeHtml(data.trxId)}</strong>) যাচাইয়ে সঠিক পাওয়া যায়নি। প্রয়োজনে WhatsApp-এ যোগাযোগ করুন অথবা পুনরায় আবেদন করুন।
        </p>
        <button type="button" class="btn-next-full ripple-btn" id="retryRegBtn" style="background: linear-gradient(135deg, #e11d48, #f43f5e);">নতুন করে রেজিস্ট্রেশন করুন</button>
      `;

      $("retryRegBtn").addEventListener("click", () => {
        localStorage.removeItem("tc_active_reg_id");
        if (activeRegUnsub) activeRegUnsub();
        closeAllPages();
      });
    }
  });
}

// Resume Verification Screen Automatically if User Exited & Re-opened
const savedActiveRegId = localStorage.getItem("tc_active_reg_id");
if (savedActiveRegId) {
  startVerificationWatcher(savedActiveRegId);
}

// RN Number Lookup Handler
$("rnLookupForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const query = $("rnSearchQuery").value.trim();
  if (!query) return;

  const btn = $("rnLookupSubmitBtn");
  const resBox = $("rnLookupResult");
  btn.disabled = true;
  btn.innerHTML = `<span>খোঁজা হচ্ছে...</span>`;
  resBox.innerHTML = "";

  try {
    const snap = await get(ref(db, "registrations"));
    if (!snap.exists()) {
      resBox.innerHTML = `<div style="padding:14px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:14px; text-align:center; color:#334155; font-weight:700;">কোনো তথ্য পাওয়া যায়নি।</div>`;
      return;
    }

    const qLower = query.toLowerCase();
    const qDigits = query.replace(/[^0-9]/g, "");
    const all = Object.values(snap.val());

    // Find matching registrations (latest first)
    const matches = all
      .filter((r) => {
        const phoneMatch =
          r.contactNumber &&
          (r.contactNumber.toLowerCase() === qLower ||
            (qDigits && r.contactNumber.replace(/[^0-9]/g, "") === qDigits));
        const trxMatch = r.trxId && r.trxId.toLowerCase() === qLower;
        const suffixMatch =
          query.length === 3 &&
          ((r.trxId && r.trxId.slice(-3).toLowerCase() === qLower) ||
            (qDigits.length === 3 &&
              r.contactNumber &&
              r.contactNumber.replace(/[^0-9]/g, "").endsWith(qDigits)));
        return phoneMatch || trxMatch || suffixMatch;
      })
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    if (matches.length === 0) {
      resBox.innerHTML = `
        <div style="padding:16px; background:#fff1f2; border:1.5px solid #fecdd3; border-radius:14px; text-align:center; color:#9f1239; font-weight:700;">
          এই নম্বর বা ট্যানজেশন আইডিতে কোনো রেজিস্ট্রেশন পাওয়া যায়নি।
        </div>`;
      return;
    }

    if (query.length === 3 && matches.length > 1) {
      resBox.innerHTML = `<div style="padding:16px; background:#fffbeb; border:1.5px solid #fcd34d; border-radius:14px; text-align:center; color:#92400e; font-weight:700;">এই শেষ ৩ ডিজিটে একাধিক রেজিস্ট্রেশন পাওয়া গেছে। পুরো নম্বর বা ট্যানজেকশন আইডি দিয়ে খুঁজুন।</div>`;
      return;
    }

    // Prefer approved match if multiple, otherwise latest
    const record = matches.find((m) => m.status === "approved") || matches[0];

    if (record.status === "approved") {
      resBox.innerHTML = `
        <div class="rn-showcase" style="text-align: center; margin: 0;">
          <div style="font-size: 0.9rem; color: #064e3b; font-weight: 700;">${escapeHtml(record.tutorName)}</div>
          <div class="rn-code-text">${escapeHtml(record.rnNumber)}</div>
          <button type="button" class="btn-copy-big ripple-btn" id="lookupCopyBtn">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            Copy RN Number
          </button>
        </div>`;
      $("lookupCopyBtn").addEventListener("click", () =>
        copyText(record.rnNumber, "RN Number কপি হয়েছে!")
      );
    } else if (record.status === "rejected") {
      resBox.innerHTML = `
        <div style="padding:18px; background:#fff1f2; border:2px solid #fda4af; border-radius:16px; text-align:center;">
          <div style="font-size:1.25rem; font-weight:800; color:#9f1239; margin-bottom:4px;">রিজেক্ট</div>
          <div style="font-size:0.92rem; color:#881337;">দুঃখিত, আপনার আবেদনটি এডমিন কর্তৃক রিজেক্ট করা হয়েছে।</div>
        </div>`;
    } else {
      resBox.innerHTML = `
        <div style="padding:18px; background:#fffbeb; border:2px solid #fcd34d; border-radius:16px; text-align:center;">
          <div style="font-size:1.15rem; font-weight:800; color:#92400e; margin-bottom:4px;">যাচাই চলছে (Pending)</div>
          <div style="font-size:0.92rem; color:#78350f;">আপনার পেমেন্ট এখনো যাচাই করা হচ্ছে। অনুগ্রহ করে অপেক্ষা করুন।</div>
        </div>`;
    }
  } catch (err) {
    console.error(err);
    showToast("তথ্য খুঁজতে সমস্যা হয়েছে!");
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<span>RN নম্বর দেখুন</span>`;
  }
});

/* ===================== v2 FEATURE LAYER: voice, logo viewer, footer hooks ===================== */
const VOICE_DEFAULT_MAIN = "assets/voice1.mp3"; // main page (used when admin has no URL)
const VOICE_DEFAULT_TX = "assets/voice2.mp3"; // after transaction ID submit
const VOICE_FALLBACK_SRC = "assets/voice2.mp3"; // used if a voice file cannot be loaded
// Admin panel can set custom voice URLs (settings.mainVoiceUrl / settings.txVoiceUrl)
function mainVoiceSrc() {
  return String(siteSettings.mainVoiceUrl || "").trim() || VOICE_DEFAULT_MAIN;
}
function txVoiceSrc() {
  return String(siteSettings.txVoiceUrl || "").trim() || VOICE_DEFAULT_TX;
}
const MAIN_VOICE_DELAY_MS = 30000; // main page: auto voice after 30s

const voicePlayer = new Audio();
voicePlayer.preload = "none";
let voiceWanted = false;
let mainVoicePending = false;
let mainVoiceTimer = null;

function isHomeVisible() {
  return !$("homeView").classList.contains("bg-receded");
}
function isVerifyVisible() {
  return $("verificationPage").classList.contains("active");
}
function setVoiceState(state) {
  const fab = $("voiceFab");
  fab.dataset.state = state; // off | on | tap (blocked by browser, tap to play)
  fab.setAttribute("aria-pressed", String(state === "on"));
  document.body.classList.toggle("voice-playing", state === "on");
}
function loadVoiceSrc(src) {
  if (voicePlayer.dataset.src === src) return;
  voicePlayer.dataset.src = src;
  voicePlayer.src = src;
  voicePlayer.load();
}
function pickVoiceSrc(kind) {
  return kind === "tx" ? txVoiceSrc() : mainVoiceSrc();
}

voicePlayer.addEventListener("error", () => {
  // Voice file missing or unreachable -> try the backup voice once
  if (voicePlayer.dataset.src !== VOICE_FALLBACK_SRC) {
    loadVoiceSrc(VOICE_FALLBACK_SRC);
    if (voiceWanted) {
      voicePlayer
        .play()
        .then(() => setVoiceState("on"))
        .catch(() => setVoiceState("tap"));
    }
  } else {
    voiceWanted = false;
    setVoiceState("off");
    console.error("Voice load failed, code:", voicePlayer.error && voicePlayer.error.code);
    showToast("ভয়েস ফাইল লোড হয়নি। assets ফোল্ডার ও ফাইলের নাম চেক করুন।");
  }
});
voicePlayer.addEventListener("ended", () => {
  voiceWanted = false;
  setVoiceState("off");
});

async function playVoice(kind, fromUser = false) {
  voiceWanted = true;
  loadVoiceSrc(pickVoiceSrc(kind));
  try {
    voicePlayer.currentTime = 0;
    await voicePlayer.play();
    mainVoicePending = false;
    setVoiceState("on");
  } catch (e) {
    // Browser blocked sound (no user tap yet) -> show pulsing button, play on next tap
    setVoiceState("tap");
    if (fromUser) showToast("ভয়েস চালু হয়নি। আবার বাটনে ট্যাপ করুন।");
    console.warn("Voice play blocked/failed:", e);
  }
}
function stopVoice() {
  voiceWanted = false;
  voicePlayer.pause();
  voicePlayer.currentTime = 0;
  setVoiceState("off");
}

$("voiceFab").addEventListener("click", () => {
  if (voiceWanted && !voicePlayer.paused) {
    stopVoice(); // second tap = Off
    return;
  }
  playVoice(isVerifyVisible() ? "tx" : "main", true);
});

// Main page: auto voice after 30 seconds, only if the visitor is still on the main page
function scheduleMainVoice() {
  clearTimeout(mainVoiceTimer);
  mainVoiceTimer = setTimeout(() => {
    if (!isHomeVisible()) return;
    mainVoicePending = true;
    playVoice("main");
  }, MAIN_VOICE_DELAY_MS);
}
// If the browser blocked the auto voice, the next tap on the main page starts it
document.addEventListener(
  "pointerdown",
  () => {
    if (mainVoicePending && isHomeVisible() && !voiceWanted) playVoice("main");
  },
  { passive: true }
);

window.__onVerifyOpen = () => playVoice("tx");

window.__onSettings = (s) => {
  const txt = String(s.voiceText || "").trim();
  const box = $("voiceMsg");
  box.textContent = txt;
  box.classList.toggle("show", Boolean(txt));
};

// Voice button only where it makes sense (main page + verification page)
function updateVoiceFab() {
  $("voiceFab").classList.toggle("hidden", !(isHomeVisible() || isVerifyVisible()));
}
const _openPageBase = window.openPage;
window.openPage = function (pageId, directionHint) {
  _openPageBase(pageId, directionHint);
  updateVoiceFab();
};
const _closeAllPagesBase = window.closeAllPages;
window.closeAllPages = function () {
  _closeAllPagesBase();
  setTimeout(updateVoiceFab, 240);
};

// Full-screen logo viewer
function openLogoZoom() {
  const img = $("logoZoomBtn").querySelector("img");
  $("logoZoomImg").src = img ? img.src : DEFAULT_LOGO;
  $("logoZoom").classList.add("open");
}
$("logoZoomBtn").addEventListener("click", openLogoZoom);
$("logoZoomBtn").addEventListener("keydown", (e) => {
  if (e.key === "Enter") openLogoZoom();
});
$("logoZoom").addEventListener("click", () => $("logoZoom").classList.remove("open"));

// Start-up: sync UI, pre-load voice while idle (not during first paint), start 30s timer
updateVoiceFab();
setVoiceState("off");
scheduleMainVoice();
if (siteSettings) window.__onSettings(siteSettings);
const whenIdle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1200));
whenIdle(() => {
  voicePlayer.preload = "auto";
  loadVoiceSrc(mainVoiceSrc());
});
