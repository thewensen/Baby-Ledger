// Baby Ledger — one-tap baby tracker. Static ES module, no build.
// Storage: same Supabase project/table as Iron Ledger (public.docs, RLS per user).
// One row per event (path "baby/e/<id>") so two phones on the same account never overwrite each other.
// Storage: local cache + data/log.json on the "data" branch of the public repo thewensen/Baby-Ledger (GitHub Contents API).
// Reading needs nothing; writing needs a GitHub token pasted once per device in Settings.

/* ---------------- i18n ---------------- */
const I = {
  en: {
    app: "Baby Ledger", signin: "Sign in", email: "Email", password: "Password", signinHint: "Use your Iron Ledger account. You and Yue sign in with the same account to share the log.",
    home: "Log", timeline: "Timeline", settings: "Settings",
    lastFeed: "Last feed", lastDiaper: "Last diaper", asleep: "Asleep", awake: "Awake", never: "—", ago: "ago",
    feeding: "Feeding", breast: "Breastfeed", left: "Left", right: "Right", both: "Both", next: "Next",
    pumped: "Pumped milk", formula: "Formula", pump: "Pump", diaper: "Diaper", wet: "Wet", dirty: "Dirty", mixed: "Wet + dirty",
    sleep: "Sleep", wake: "Woke up", sleepNow: "Fell asleep", care: "Care", clothes: "Clothes", bath: "Bath", med: "Medicine", note: "Note", tummy: "Tummy time",
    stop: "Stop", switch: "Switch", logged: "Logged", undo: "Undo", edit: "Edit", save: "Save", del: "Delete", cancel: "Cancel",
    time: "Start", end: "End", amount: "Amount (ml)", side: "Side", kind: "Type", noteL: "Note", sleeping: "Sleeping", feedingNow: "Breastfeeding",
    today: "Today", yesterday: "Yesterday", feeds: "Feeds", ml: "ml", sleepT: "Sleep", diapers: "Diapers", empty: "Nothing logged yet. Tap a button on Log.",
    language: "Language", babyName: "Baby name", signout: "Sign out", syncNow: "Sync now", synced: "Synced", syncing: "Syncing…", offline: "Offline — saved on phone", errorS: "Sync error",
    export: "Export CSV", h: "h", m: "m", min: "min", unit: "Bottle amounts", quick: "Tap a button, check the details, then Save.", addPast: "Add past entry",
    insights: "Insights", birth: "Date of birth", watch: "Worth checking", allGood: "Nothing to flag in the last 24 hours.", notEnough: "Log for at least a day to see checks.",
    avg7: "7-day averages", perDay: "per day", feedsDay: "Feeds", mlDay: "Bottle ml", wetDay: "Wet", dirtyDay: "Dirty", sleepDay: "Sleep", longest: "Longest sleep", gapAvg: "Avg gap between feeds", sides: "Breast side balance (14 days)",
    trend: "Last 7 days", ageD: "Day", ageW: "Week", setBirth: "Add the date of birth in Settings for age-based checks.",
    fLow: "Only {n} feeds in 24 h — newborns usually feed 8–12 times a day.", wLow: "{n} wet nappies in 24 h — expected at least {x} at this age.", dLow: "{n} dirty nappies in 24 h — expected at least {x} at this age.",
    gap: "No feed for {h} — young newborns usually feed every 1–3 hours.", side: "Left/right breast time is lopsided ({l}% left) — try starting on the other side.", noSleep: "No sleep logged in the last 6 hours while awake.",
    disclaimer: "These are general guidelines, not medical advice. If you're worried, call your GP, child health nurse or Healthdirect (1800 022 222). In an emergency call 000.",
    who: "Who are you?", mom: "Mum", dad: "Dad", grandma: "Grandma (maternal)", grandpa: "Grandpa (maternal)", byL: "Logged by",
    breastS: "Breast", bottle: "Bottle", by: "by", token: "GitHub token", notoken: "Not saved to GitHub — add token in Settings",
    labourTab: "Labour", ctx: "Contraction", labour: "Labour", startLabour: "Start labour", endLabour: "Baby born / end labour", labourOn: "Labour started", tapStart: "Tap: contraction starting", tapStop: "Tap: contraction ended", tapHint: "Tap when a contraction starts, tap again when it ends.",
    lastCtx: "Last contraction", every: "Every", lasting: "Lasting", inHour: "In last hour", avgGap: "Avg gap", avgLen: "Avg length", startedAgo: "started", rule: "Call rule", ruleHint: "Call when contractions are every ≤ {i} min, last ≥ {d} sec, for {h} h.", ruleMet: "Contractions have been every {i} min or less, lasting {d} sec or more, for {h} h. Call the Birthing Suite now.",
    ruleMin: "Gap (min)", ruleSec: "Length (sec)", ruleHr: "For (hours)", ctxEmpty: "No contractions yet.", sessionC: "Contractions", gapC: "Gap", addMissed: "Add missed contraction", contacts: "Who to call", suite: "Birthing Suite", teamLead: "Team Leader on duty (if no answer)", doctor: "Dr Karen Sheng (rooms)", emergency: "Emergency",
    nWaters: "Waters broke", nBleed: "Bleeding", nMove: "Less movement", nHosp: "Left for hospital", labourNote: "Quick notes", avgSoFar: "Based on the last hour. General guide only — if unsure, call.",
  },
  zh: {
    app: "宝宝日记", signin: "登录", email: "邮箱", password: "密码", signinHint: "使用 Iron Ledger 账号登录。你和 Yue 用同一个账号即可共享记录。",
    home: "记录", timeline: "时间线", settings: "设置",
    lastFeed: "上次喂奶", lastDiaper: "上次换尿布", asleep: "睡着", awake: "醒着", never: "—", ago: "前",
    feeding: "喂养", breast: "母乳亲喂", left: "左侧", right: "右侧", both: "两侧", next: "下次",
    pumped: "吸出母乳", formula: "配方奶", pump: "吸奶", diaper: "尿布", wet: "尿", dirty: "便便", mixed: "尿+便",
    sleep: "睡眠", wake: "醒了", sleepNow: "睡着了", care: "护理", clothes: "换衣服", bath: "洗澡", med: "用药", note: "备注", tummy: "趴趴时间",
    stop: "停止", switch: "换边", logged: "已记录", undo: "撤销", edit: "编辑", save: "保存", del: "删除", cancel: "取消",
    time: "开始", end: "结束", amount: "奶量（毫升）", side: "哪侧", kind: "类型", noteL: "备注", sleeping: "正在睡觉", feedingNow: "正在亲喂",
    today: "今天", yesterday: "昨天", feeds: "喂奶", ml: "毫升", sleepT: "睡眠", diapers: "尿布", empty: "还没有记录。去“记录”页点一下按钮吧。",
    language: "语言", babyName: "宝宝名字", signout: "退出登录", syncNow: "立即同步", synced: "已同步", syncing: "同步中…", offline: "离线 — 已存在手机上", errorS: "同步出错",
    export: "导出 CSV", h: "小时", m: "分", min: "分钟", unit: "奶瓶量", quick: "点按钮，确认详情后点“保存”。", addPast: "补记一条",
    insights: "洞察", birth: "出生日期", watch: "值得留意", allGood: "过去 24 小时没有需要留意的情况。", notEnough: "记录满一天后才会显示检查结果。",
    avg7: "7 天平均", perDay: "每天", feedsDay: "喂奶", mlDay: "奶瓶毫升", wetDay: "尿", dirtyDay: "便便", sleepDay: "睡眠", longest: "最长睡眠", gapAvg: "平均喂奶间隔", sides: "左右侧亲喂平衡（14 天）",
    trend: "最近 7 天", ageD: "第", ageW: "第", setBirth: "在设置中填写出生日期，即可按月龄检查。",
    fLow: "24 小时内只喂了 {n} 次 — 新生儿通常每天喂 8–12 次。", wLow: "24 小时内 {n} 片湿尿布 — 这个阶段应至少 {x} 片。", dLow: "24 小时内 {n} 次便便 — 这个阶段应至少 {x} 次。",
    gap: "已经 {h} 没有喂奶 — 小月龄新生儿通常每 1–3 小时喂一次。", side: "左右侧亲喂时间不平衡（左侧 {l}%）— 下次可从另一侧开始。", noSleep: "过去 6 小时一直醒着，没有睡眠记录。",
    disclaimer: "以上仅为一般参考，不是医疗建议。如有担心，请联系家庭医生、儿童保健护士或 Healthdirect（1800 022 222）。紧急情况请拨打 000。",
    who: "你是谁？", mom: "妈妈", dad: "爸爸", grandma: "外婆", grandpa: "外公", byL: "记录人",
    breastS: "亲喂", bottle: "奶瓶", by: "", token: "GitHub 令牌", notoken: "未保存到 GitHub — 请在设置中填写令牌",
    labourTab: "产程", ctx: "宫缩", labour: "产程", startLabour: "开始产程", endLabour: "宝宝出生 / 结束产程", labourOn: "产程开始", tapStart: "点一下：宫缩开始", tapStop: "点一下：宫缩结束", tapHint: "宫缩开始时点一下，结束时再点一下。",
    lastCtx: "上次宫缩", every: "间隔", lasting: "持续", inHour: "过去 1 小时", avgGap: "平均间隔", avgLen: "平均时长", startedAgo: "开始于", rule: "呼叫标准", ruleHint: "宫缩间隔 ≤ {i} 分钟、持续 ≥ {d} 秒、连续 {h} 小时时呼叫。", ruleMet: "宫缩间隔 ≤ {i} 分钟、持续 ≥ {d} 秒，已满 {h} 小时。请立即致电产房。",
    ruleMin: "间隔（分）", ruleSec: "持续（秒）", ruleHr: "持续（小时）", ctxEmpty: "还没有宫缩记录。", sessionC: "宫缩记录", gapC: "间隔", addMissed: "补记漏掉的宫缩", contacts: "联系电话", suite: "产房", teamLead: "值班组长（无人接听时）", doctor: "Karen Sheng 医生（诊所）", emergency: "紧急电话",
    nWaters: "破水", nBleed: "出血", nMove: "胎动减少", nHosp: "已出发去医院", labourNote: "快速备注", avgSoFar: "以过去 1 小时为准，仅供参考 — 不确定就打电话。",
  },
};
const P = JSON.parse(localStorage.getItem("bl-prefs") || "{}");
P.lang ||= (navigator.language || "").startsWith("zh") ? "zh" : "en";
const savePrefs = () => localStorage.setItem("bl-prefs", JSON.stringify(P));
const applyTheme = () => { const th = P.theme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"); document.documentElement.dataset.theme = th; document.documentElement.style.colorScheme = th; document.querySelector('meta[name="theme-color"]').content = th === "light" ? "#f4f5fa" : "#0b0d14"; return th; };
const t = k => I[P.lang][k] ?? I.en[k] ?? k;

/* ---------------- store ---------------- */
const S = { uid: null, ev: {}, dirty: new Set(), status: "idle", timer: null };
const ck = () => "bl-cache-" + S.uid;
const saveCache = () => { try { localStorage.setItem(ck(), JSON.stringify({ ev: S.ev, dirty: [...S.dirty] })); } catch { } };
const setStatus = s => { S.status = s; const el = document.getElementById("sync"); if (el) el.textContent = statusText(); };
const statusText = () => ({ synced: "✓ " + t("synced"), syncing: t("syncing"), pending: t("syncing"), offline: t("offline"), "offline-pending": t("offline"), error: t("errorS"), notoken: t("notoken") })[S.status] || "";
const GH = "https://api.github.com/repos/thewensen/Baby-Ledger/contents/log.json";
const tok = () => localStorage.getItem("bl-token") || "";
const hdrs = () => ({ Accept: "application/vnd.github+json", ...(tok() ? { Authorization: "Bearer " + tok() } : {}) });
const b64e = s => btoa(unescape(encodeURIComponent(s)));
const b64d = s => decodeURIComponent(escape(atob(s.replace(/\s/g, ""))));
let sha = null;
function merge(remote) {
  let changed = false;
  for (const [id, r] of Object.entries(remote.ev || {})) { const l = S.ev[id]; if (!l || (r.u || 0) > (l.u || 0)) { S.ev[id] = r; changed = true; } }
  const st = remote.settings; if (st && (st.su || 0) > (P.su || 0)) { P.name = st.name; P.amt = st.amt; P.birth = st.birth; P.su = st.su; savePrefs(); changed = true; }
  return changed;
}
async function pull() {
  if (!navigator.onLine) return setStatus(S.dirty.size ? "offline-pending" : "offline");
  try {
    setStatus("syncing");
    const r = await fetch(GH + "?ref=data&t=" + Date.now(), { headers: hdrs(), cache: "no-store" });
    if (r.status === 404) { sha = null; } else if (!r.ok) throw new Error(r.status);
    else { const j = await r.json(); sha = j.sha; if (merge(JSON.parse(b64d(j.content)))) { saveCache(); render(); } }
    setStatus(S.dirty.size ? (tok() ? "pending" : "notoken") : "synced");
  } catch (e) { console.error(e); setStatus("error"); }
}
const schedule = (ms = 1500) => { clearTimeout(S.timer); S.timer = setTimeout(push, ms); };
async function push(retry = 1) {
  if (!S.dirty.size) return;
  if (!tok()) return setStatus("notoken");
  if (!navigator.onLine) return setStatus("offline-pending");
  await pull();
  const sent = [...S.dirty];
  const body = { message: "log " + new Date().toISOString(), branch: "data", content: b64e(JSON.stringify({ settings: { name: P.name || "", amt: P.amt || {}, birth: P.birth || "", su: P.su || 0 }, ev: S.ev })) };
  if (sha) body.sha = sha;
  try {
    setStatus("syncing");
    const r = await fetch(GH, { method: "PUT", headers: { ...hdrs(), "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if ((r.status === 409 || r.status === 422) && retry) return push(0);
    if (!r.ok) throw new Error(r.status);
    sha = (await r.json()).content.sha;
    sent.forEach(i => S.dirty.delete(i)); saveCache(); setStatus(S.dirty.size ? "pending" : "synced");
  } catch (e) { console.error(e); setStatus("error"); schedule(20000); }
}
const strip = e => { const { u, ...d } = e; return d; };
function put(e) { e.u = Date.now(); S.ev[e.id] = e; S.dirty.add(e.id); saveCache(); schedule(); render(); return e; }
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const events = () => Object.values(S.ev).filter(e => !e.del).sort((a, b) => b.s - a.s);

/* ---------------- event types ---------------- */
const T = {
  breast: { ic: "🤱", c: "feed" }, pumped: { ic: "🍼", c: "bottle" }, formula: { ic: "🥛", c: "bottle" }, pump: { ic: "🫙", c: "pump" },
  wet: { ic: "💧", c: "diaper" }, dirty: { ic: "💩", c: "diaper" }, mixed: { ic: "🧷", c: "diaper" },
  sleep: { ic: "🌙", c: "sleep" }, clothes: { ic: "👕", c: "clothes" }, bath: { ic: "🛁", c: "misc" }, med: { ic: "💊", c: "misc" }, tummy: { ic: "🧸", c: "misc" }, note: { ic: "📝", c: "misc" },
  ctx: { ic: "🔔", c: "labour" }, labour: { ic: "🏥", c: "labour" },
};
const isFeed = e => ["breast", "pumped", "formula"].includes(e.t);
const isDiaper = e => ["wet", "dirty", "mixed"].includes(e.t);
const active = type => events().find(e => e.t === type && !e.e);
const lastOf = f => events().find(f);
const defAmt = k => (P.amt && P.amt[k]) || (lastOf(e => e.t === k && e.ml) || {}).ml || (k === "pump" ? 80 : 60);

/* ---------------- formatting ---------------- */
const hm = ms => { const m = Math.max(0, Math.round(ms / 60000)); const h = Math.floor(m / 60); return h ? `${h}${t("h")} ${m % 60}${t("m")}` : `${m}${t("m")}`; };
const clock = ms => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s % 60).padStart(2, "0"); };
const tm = ms => new Date(ms).toLocaleTimeString(P.lang === "zh" ? "zh-CN" : "en-AU", { hour: "numeric", minute: "2-digit" });
const ago = ms => P.lang === "zh" ? hm(Date.now() - ms) + t("ago") : hm(Date.now() - ms) + " " + t("ago");
const dayKey = ms => { const d = new Date(ms); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
const dayLabel = ms => { const k = dayKey(ms); if (k === dayKey(Date.now())) return t("today"); if (k === dayKey(Date.now() - 864e5)) return t("yesterday"); return new Date(ms).toLocaleDateString(P.lang === "zh" ? "zh-CN" : "en-AU", { weekday: "long", day: "numeric", month: "short" }); };
const sideTxt = s => ({ L: t("left"), R: t("right"), B: t("both") })[s] || "";
function label(e) {
  let x = t(e.t === "sleep" ? "sleep" : e.t === "breast" ? "breastS" : e.t);
  if (e.t === "breast" && e.side) x += " · " + sideTxt(e.side);
  return x;
}
function detail(e) {
  const p = [];
  if (e.e && e.s) p.push(hm(e.e - e.s));
  if (!e.e && (e.t === "breast" || e.t === "sleep")) p.push("…");
  if (e.ml) p.push(e.ml + " " + t("ml"));
  if (e.t === "pump" && e.side) p.push(sideTxt(e.side));
  if (e.n) p.push(e.n);
  if (e.by) p.push(t(e.by));
  return p.join(" · ");
}
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* ---------------- actions ---------------- */
function quick(k) {
  if (!WHO) return askWho();
  const now = Date.now();
  if (k === "L" || k === "R" || k === "sleep") {
    const ty = k === "sleep" ? "sleep" : "breast", a = active(ty);
    if (a && (ty === "sleep" || a.side === k)) return editor({ ...a, e: now }, "tap"); // stop: confirm end time
    const e = { id: uid(), t: ty, s: now }; if (ty === "breast") e.side = k;
    return editor(e, "tap");
  }
  const e = { id: uid(), t: k, s: now };
  if (["pumped", "formula", "pump"].includes(k)) e.ml = defAmt(k);
  editor(e, "tap");
}

/* ---------------- toast ---------------- */
let tt;
function toast(msg, e, undoFn) {
  const el = document.getElementById("toast");
  el.innerHTML = `<span>${esc(msg)}</span>` + (e ? `<button data-u>${t("undo")}</button><button data-e>${t("edit")}</button>` : "");
  el.classList.add("show");
  if (e) { el.querySelector("[data-u]").onclick = () => { undoFn(); hideToast(); }; el.querySelector("[data-e]").onclick = () => { hideToast(); editor(S.ev[e.id]); }; }
  clearTimeout(tt); tt = setTimeout(hideToast, 6000);
  if (navigator.vibrate) navigator.vibrate(15);
}
const hideToast = () => document.getElementById("toast").classList.remove("show");

/* ---------------- editor sheet ---------------- */
const toLocal = ms => { const d = new Date(ms - new Date(ms).getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); };
const fromLocal = v => new Date(v).getTime();
function editor(e, mode) {
  const isNew = !!mode, showTypes = mode === "add";
  const sh = document.getElementById("sheet");
  const d = { ...e };
  const draw = () => {
    const hasEnd = ["breast", "sleep", "tummy", "ctx", "labour"].includes(d.t);
    const hasMl = ["pumped", "formula", "pump"].includes(d.t);
    const hasSide = d.t === "breast" || d.t === "pump";
    const types = ["breast", "pumped", "formula", "pump", "wet", "dirty", "mixed", "sleep", "clothes", "bath", "med", "tummy", "note"];
    sh.innerHTML = `<h2>${T[d.t].ic} ${esc(label(d))}</h2>
      ${showTypes ? `<div class="field"><label>${t("kind")}</label><div class="seg">${types.map(k => `<button data-t="${k}" class="${d.t === k ? "on" : ""}">${T[k].ic}</button>`).join("")}</div></div>` : ""}
      ${hasSide ? `<div class="field"><label>${t("side")}</label><div class="seg">${["L", "R", "B"].map(s => `<button data-s="${s}" class="${d.side === s ? "on" : ""}">${sideTxt(s)}</button>`).join("")}</div></div>` : ""}
      ${hasMl ? `<div class="field"><label>${t("amount")}</label><div class="seg">${[30, 60, 90, 120, 150, 180].map(v => `<button data-m="${v}" class="${d.ml === v ? "on" : ""}">${v}</button>`).join("")}</div><input id="ml" type="number" inputmode="numeric" value="${d.ml || ""}" style="margin-top:8px"></div>` : ""}
      <div class="field"><label>${t("time")}</label><input id="s" type="datetime-local" value="${toLocal(d.s)}"></div>
      ${hasEnd ? `<div class="field"><label>${t("end")}</label><input id="e" type="datetime-local" value="${d.e ? toLocal(d.e) : ""}"></div>` : ""}
      <div class="field"><label>${t("noteL")}</label><input id="n" value="${esc(d.n || "")}"></div>
      <div class="row">${isNew ? `<button class="big" data-x>${t("cancel")}</button>` : `<button class="big del" data-d>${t("del")}</button>`}<button class="big pri" data-ok>${t("save")}</button></div>`;
    const read = () => { d.s = fromLocal(sh.querySelector("#s").value) || d.s; const ee = sh.querySelector("#e"); if (ee) d.e = ee.value ? fromLocal(ee.value) : undefined; const m = sh.querySelector("#ml"); if (m) d.ml = +m.value || undefined; d.n = sh.querySelector("#n").value.trim() || undefined; };
    sh.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { read(); d.t = b.dataset.t; if (["pumped", "formula", "pump"].includes(d.t) && !d.ml) d.ml = defAmt(d.t); draw(); });
    sh.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { read(); d.side = b.dataset.s; draw(); });
    sh.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { read(); d.ml = +b.dataset.m; draw(); });
    sh.querySelector("[data-ok]").onclick = () => {
      read();
      if (d.ml && ["pumped", "formula", "pump"].includes(d.t)) { P.amt = { ...(P.amt || {}), [d.t]: d.ml }; P.su = Date.now(); savePrefs(); S.dirty.add("settings"); }
      if (!d.e) delete d.e;
      if (!d.e && (d.t === "breast" || d.t === "sleep")) { const a = active(d.t); if (a && a.id !== d.id) { a.e = d.s; put(a); } } // starting a new timer closes the running one
      const fresh = !S.ev[d.id]; if (fresh) d.by = WHO; else d.eby = WHO; put(d); closeSheet(); if (fresh) toast(t("logged") + " · " + label(d), d, () => put({ ...S.ev[d.id], del: 1 }));
    };
    const del = sh.querySelector("[data-d]"); if (del) del.onclick = () => { d.del = 1; put(d); closeSheet(); };
    const x = sh.querySelector("[data-x]"); if (x) x.onclick = closeSheet;
  };
  draw(); document.body.classList.add("sheet-open");
}
const closeSheet = () => document.body.classList.remove("sheet-open");
document.getElementById("sheetBg").onclick = () => { if (!document.body.classList.contains("must")) closeSheet(); };

/* ---------------- views ---------------- */
let tab = "home";
const app = document.getElementById("app");
let WHO = null, hiddenAt = 0;
function askWho() {
  const sh = document.getElementById("sheet");
  sh.innerHTML = `<h2>👋 ${t("who")}</h2><div class="who">${["mom", "dad", "grandma", "grandpa"].map(k => `<button class="big" data-w="${k}">${{ mom: "👩", dad: "👨", grandma: "👵", grandpa: "👴" }[k]} ${t(k)}</button>`).join("")}</div>`;
  sh.querySelectorAll("[data-w]").forEach(b => b.onclick = () => { WHO = b.dataset.w; document.body.classList.remove("sheet-open", "must"); render(); });
  document.body.classList.add("sheet-open", "must");
}
document.addEventListener("visibilitychange", () => { if (document.hidden) hiddenAt = Date.now(); else if (hiddenAt && Date.now() - hiddenAt > 30 * 6e4) { WHO = null; askWho(); } });
function render() {
  document.documentElement.lang = P.lang === "zh" ? "zh-Hans" : "en";
  document.title = t("app");
  if (!S.uid) return;
  const tabs = document.getElementById("tabs");
  const TAB_ICONS = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    timeline: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    labour: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
    insights: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'
  };
  tabs.innerHTML = ["home", "timeline", "labour", "insights", "settings"].map(k => { const l = k === "labour" ? t("labourTab") : t(k); return `<button data-tab="${k}" class="${tab === k ? "on" : ""}" aria-label="${l}" title="${l}"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TAB_ICONS[k]}</svg></button>`; }).join("");
  tabs.querySelectorAll("button").forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); scrollTo(0, 0); });
  app.innerHTML = tab === "home" ? home() : tab === "timeline" ? timeline() : tab === "labour" ? labourView() : tab === "insights" ? insights() : settings();
  bind();
}
function header(title) {
  return `<div class="hdr"><div><div class="sub">${esc(P.name || t("app"))}${WHO ? ` · <button class="me" data-who>${t(WHO)}</button>` : ""}</div><h1>${title}</h1></div><div class="hr"><div style="display:flex;gap:6px"><button class="lang" data-th>${applyTheme() === "light" ? "🌙" : "☀️"}</button><button class="lang" data-lt>${P.lang === "zh" ? "EN" : "中文"}</button></div><div class="sync" id="sync">${statusText()}</div></div></div>`;
}
function btn(k, ic, txt, meta = "", cls = "", on = false, tag = "") {
  return `<button class="btn c-${cls} ${on ? "on" : ""}" data-q="${k}">${tag ? `<span class="tag">${tag}</span>` : ""}<span class="ic">${ic}</span><span class="t">${txt}</span>${meta ? `<span class="m">${meta}</span>` : ""}</button>`;
}
function home() {
  const lf = lastOf(isFeed), ld = lastOf(isDiaper), sl = active("sleep"), lsl = lastOf(e => e.t === "sleep" && e.e);
  const bf = active("breast");
  const lastSide = (lastOf(e => e.t === "breast" && e.side && e.side !== "B") || {}).side;
  const nextSide = lastSide === "L" ? "R" : lastSide === "R" ? "L" : null;
  let live = "";
  if (bf) live += `<div class="glass live c-feed"><span class="dot"></span><div class="grow"><small class="sub">${t("feedingNow")} · ${sideTxt(bf.side)}</small><br><b data-tick="${bf.s}">${clock(Date.now() - bf.s)}</b></div><button class="pill" data-q="${bf.side === "L" ? "R" : "L"}">${t("switch")}</button><button class="pill pri" data-q="${bf.side}">${t("stop")}</button></div>`;
  if (sl) live += `<div class="glass live c-sleep"><span class="dot"></span><div class="grow"><small class="sub">${t("sleeping")}</small><br><b data-tick="${sl.s}">${clock(Date.now() - sl.s)}</b></div><button class="pill pri" data-q="sleep">${t("wake")}</button></div>`;
  return header(t("home")) + `
  <div class="since">
    <div class="glass"><div class="lab c-feed">${t("lastFeed")}</div><b>${lf ? hm(Date.now() - lf.s) : t("never")}</b><small>${lf ? esc(label(lf)) + " · " + tm(lf.s) : ""}</small></div>
    <div class="glass"><div class="lab" style="color:var(--dia)">${t("lastDiaper")}</div><b>${ld ? hm(Date.now() - ld.s) : t("never")}</b><small>${ld ? esc(label(ld)) + " · " + tm(ld.s) : ""}</small></div>
    <div class="glass"><div class="lab c-sleep">${sl ? t("asleep") : t("awake")}</div><b>${sl ? hm(Date.now() - sl.s) : lsl ? hm(Date.now() - lsl.e) : t("never")}</b><small>${sl ? tm(sl.s) : lsl ? t("wake") + " " + tm(lsl.e) : ""}</small></div>
  </div>
  ${live}
  <div class="sec">${t("feeding")}</div>
  <div class="grid two">
    ${btn("L", "🤱", t("breast") + " · " + t("left"), "", "feed", bf && bf.side === "L", nextSide === "L" ? t("next") : "")}
    ${btn("R", "🤱", t("breast") + " · " + t("right"), "", "feed", bf && bf.side === "R", nextSide === "R" ? t("next") : "")}
  </div>
  <div class="grid" style="margin-top:10px">
    ${btn("pumped", "🍼", t("pumped"), defAmt("pumped") + " " + t("ml"), "bottle")}
    ${btn("formula", "🥛", t("formula"), defAmt("formula") + " " + t("ml"), "bottle")}
    ${btn("pump", "🫙", t("pump"), defAmt("pump") + " " + t("ml"), "pump")}
  </div>
  <div class="sec">${t("diaper")}</div>
  <div class="grid">${btn("wet", "💧", t("wet"), "", "diaper")}${btn("dirty", "💩", t("dirty"), "", "diaper")}${btn("mixed", "🧷", t("mixed"), "", "diaper")}</div>
  <div class="sec">${t("sleep")} & ${t("care")}</div>
  <div class="grid">
    ${btn("sleep", sl ? "☀️" : "🌙", sl ? t("wake") : t("sleepNow"), "", "sleep", !!sl)}
    ${btn("clothes", "👕", t("clothes"), "", "clothes")}
    ${btn("bath", "🛁", t("bath"), "", "misc")}
    ${btn("med", "💊", t("med"), "", "misc")}
    ${btn("tummy", "🧸", t("tummy"), "", "misc")}
    ${btn("note", "📝", t("note"), "", "misc")}
  </div>
  <p class="sub" style="text-align:center;margin-top:16px">${t("quick")}</p>`;
}
function summary(list) {
  const f = list.filter(isFeed), ml = list.reduce((a, e) => a + (isFeed(e) && e.ml ? e.ml : 0), 0);
  const sleep = list.filter(e => e.t === "sleep").reduce((a, e) => a + ((e.e || Date.now()) - e.s), 0);
  return `<div class="glass stats"><div><b>${f.length}</b><small>${t("feeds")}</small></div><div><b>${ml}</b><small>${t("ml")}</small></div><div><b>${list.filter(isDiaper).length}</b><small>${t("diapers")}</small></div><div><b>${hm(sleep)}</b><small>${t("sleepT")}</small></div></div>`;
}
function timeline() {
  const all = events().filter(e => e.s > Date.now() - 14 * 864e5 && e.t !== "ctx");
  let html = header(t("timeline")) + `<button class="big" style="width:100%" data-add>＋ ${t("addPast")}</button>`;
  if (!all.length) return html + `<div class="empty">${t("empty")}</div>`;
  const days = {}; all.forEach(e => (days[dayKey(e.s)] ||= []).push(e));
  for (const k in days) {
    const l = days[k];
    html += `<div class="day">${dayLabel(l[0].s)}</div>${summary(l)}<div class="glass list">` +
      l.map(e => `<button class="ev c-${T[e.t].c}" data-ed="${e.id}"><span class="ic">${T[e.t].ic}</span><span class="grow">${esc(label(e))}<small>${esc(detail(e))}</small></span><time>${tm(e.s)}</time></button>`).join("") + `</div>`;
  }
  return html;
}

const fill = (k, o) => t(k).replace(/\{(\w+)\}/g, (_, x) => o[x]);
function insights() {
  const now = Date.now(), all = events(), last24 = all.filter(e => e.s > now - 864e5);
  const first = all.length ? all[all.length - 1].s : now;
  const ageDays = P.birth ? Math.floor((now - new Date(P.birth + "T00:00").getTime()) / 864e5) + 1 : null;
  const flags = [];
  if (now - first >= 864e5 * 0.95) {
    const feeds = last24.filter(isFeed).length, wet = last24.filter(e => e.t === "wet" || e.t === "mixed").length, dirty = last24.filter(e => e.t === "dirty" || e.t === "mixed").length;
    const young = ageDays === null || ageDays <= 56;
    if (young && feeds < 8) flags.push(fill("fLow", { n: feeds }));
    const wx = ageDays && ageDays < 5 ? ageDays : 5; if (wet < wx) flags.push(fill("wLow", { n: wet, x: wx }));
    if (ageDays === null || ageDays <= 42) { const dx = ageDays && ageDays < 3 ? ageDays : ageDays && ageDays < 5 ? 2 : 3; if (dirty < dx) flags.push(fill("dLow", { n: dirty, x: dx })); }
  }
  const lf = lastOf(isFeed);
  if (lf && (ageDays === null || ageDays <= 28) && now - lf.s > 4 * 36e5) flags.push(fill("gap", { h: hm(now - lf.s) }));
  const br = all.filter(e => e.t === "breast" && e.e && e.s > now - 14 * 864e5), lm = br.filter(e => e.side === "L").reduce((a, e) => a + e.e - e.s, 0), rm = br.filter(e => e.side === "R").reduce((a, e) => a + e.e - e.s, 0);
  const lp = lm + rm ? Math.round(lm / (lm + rm) * 100) : 50;
  if (lm + rm > 3 * 36e5 && (lp < 30 || lp > 70)) flags.push(fill("side", { l: lp }));
  // 7-day stats (complete days only, plus today)
  const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i); const a = d.getTime(), b = a + 864e5; const l = all.filter(e => e.s >= a && e.s < b);
    days.push({ a, n: l.length, f: l.filter(isFeed).length, ml: l.reduce((x, e) => x + (isFeed(e) && e.ml || 0), 0), w: l.filter(e => e.t === "wet" || e.t === "mixed").length, d: l.filter(e => e.t === "dirty" || e.t === "mixed").length, sl: l.filter(e => e.t === "sleep").reduce((x, e) => x + ((e.e || now) - e.s), 0) }); }
  const act = days.filter(d => d.n), av = k => act.length ? act.reduce((x, d) => x + d[k], 0) / act.length : 0;
  const sleeps = all.filter(e => e.t === "sleep" && e.e && e.s > now - 7 * 864e5), longest = sleeps.reduce((m, e) => Math.max(m, e.e - e.s), 0);
  const fs = all.filter(e => isFeed(e) && e.s > now - 7 * 864e5).map(e => e.s).sort(), gaps = fs.slice(1).map((x, i) => x - fs[i]).filter(g => g < 8 * 36e5);
  const gapAvg = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0;
  const maxF = Math.max(1, ...days.map(d => d.f)), maxS = Math.max(1, ...days.map(d => d.sl));
  const wd = ms => new Date(ms).toLocaleDateString(P.lang === "zh" ? "zh-CN" : "en-AU", { weekday: "narrow" });
  return header(t("insights")) + `
  ${ageDays ? `<p class="sub" style="margin:-6px 4px 10px">${P.lang === "zh" ? `${t("ageD")} ${ageDays} 天 · ${t("ageW")} ${Math.ceil(ageDays / 7)} 周` : `${t("ageD")} ${ageDays} · ${t("ageW")} ${Math.ceil(ageDays / 7)}`}</p>` : `<p class="sub" style="margin:-6px 4px 10px">${t("setBirth")}</p>`}
  <div class="sec">⚠️ ${t("watch")}</div>
  <div class="glass flags">${now - first < 864e5 * 0.95 && !flags.length ? `<p class="sub">${t("notEnough")}</p>` : flags.length ? flags.map(f => `<div class="flag">${esc(f)}</div>`).join("") : `<div class="flag ok">✓ ${t("allGood")}</div>`}</div>
  <div class="sec">${t("avg7")} · ${t("perDay")}</div>
  <div class="glass stats" style="grid-template-columns:repeat(3,1fr);row-gap:14px">
    <div><b>${av("f").toFixed(1)}</b><small>${t("feedsDay")}</small></div><div><b>${Math.round(av("ml"))}</b><small>${t("mlDay")}</small></div><div><b>${hm(av("sl"))}</b><small>${t("sleepDay")}</small></div>
    <div><b>${av("w").toFixed(1)}</b><small>${t("wetDay")}</small></div><div><b>${av("d").toFixed(1)}</b><small>${t("dirtyDay")}</small></div><div><b>${hm(gapAvg)}</b><small>${t("gapAvg")}</small></div>
  </div>
  <div class="glass stats" style="grid-template-columns:1fr 1fr"><div><b>${hm(longest)}</b><small>${t("longest")}</small></div><div><b>${lp}% · ${100 - lp}%</b><small>${t("sides")}</small></div></div>
  <div class="sec">${t("trend")}</div>
  <div class="glass chart">${days.map(d => `<div class="col"><div class="bars"><i class="bf" style="height:${d.f / maxF * 100}%"></i><i class="bs" style="height:${d.sl / maxS * 100}%"></i></div><small>${wd(d.a)}</small><small>${d.f}</small></div>`).join("")}</div>
  <p class="sub" style="text-align:center;font-size:12px"><span style="color:var(--feed)">■</span> ${t("feedsDay")} &nbsp; <span style="color:var(--sleep)">■</span> ${t("sleepDay")}</p>
  <p class="sub" style="font-size:12px;margin-top:14px">${t("disclaimer")}</p>`;
}

/* ---------------- labour / contractions ---------------- */
const CONTACTS = [
  ["suite", "Mater North Sydney", ["(02) 9900 7681", "(02) 9900 7682"]],
  ["teamLead", "", ["0436 661 907"]],
  ["doctor", "", ["(02) 8904 0677"]],
  ["emergency", "", ["000"]],
];
const tel = n => "tel:" + n.replace(/[^\d+]/g, "");
const rule = () => ({ i: +(P.rule && P.rule.i) || 5, d: +(P.rule && P.rule.d) || 60, h: +(P.rule && P.rule.h) || 1 });
const MIN = 6e4;
// Pure: stats over contractions (events with t:"ctx"), newest first not required.
function ctxStats(list, now, r) {
  const cs = list.filter(e => e.t === "ctx").sort((a, b) => a.s - b.s);
  const done = cs.filter(e => e.e);
  const win = done.filter(e => e.s >= now - r.h * 60 * MIN);
  const gaps = win.slice(1).map((e, i) => e.s - win[i].s);
  const avgGap = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0;
  const avgLen = win.length ? win.reduce((a, e) => a + (e.e - e.s), 0) / win.length : 0;
  const covered = win.length >= 2 && win[0].s <= now - (r.h * 60 - 5) * MIN;
  const met = covered && avgGap > 0 && avgGap <= (r.i + 0.5) * MIN && avgLen >= (r.d - 5) * 1000;
  return { cs, done, win, avgGap, avgLen, met };
}
function labourData() {
  const now = Date.now(), lab = active("labour");
  const from = lab ? lab.s : now - 12 * 36e5;
  const list = events().filter(e => e.t === "ctx" && e.s >= from);
  return { now, lab, list, st: ctxStats(list, now, rule()) };
}
function ctxTap() {
  if (!WHO) return askWho();
  const a = active("ctx"), now = Date.now();
  if (a) put({ ...a, e: now, eby: WHO }); else put({ id: uid(), t: "ctx", s: now, by: WHO });
  if (navigator.vibrate) navigator.vibrate(a ? [20, 40, 20] : 40);
}
function labourToggle() {
  if (!WHO) return askWho();
  const lab = active("labour"), now = Date.now(), a = active("ctx");
  if (lab) { if (a) put({ ...a, e: now }); put({ ...lab, e: now, eby: WHO }); }
  else put({ id: uid(), t: "labour", s: now, by: WHO });
}
function quickNote(k) { if (!WHO) return askWho(); put({ id: uid(), t: "note", s: Date.now(), n: t(k), by: WHO }); toast(t("logged") + " · " + t(k)); }
let wl = null;
async function keepAwake() { try { if (tab === "labour" && !document.hidden && !wl && navigator.wakeLock) { wl = await navigator.wakeLock.request("screen"); wl.addEventListener("release", () => { wl = null; }); } } catch { } }
const dur = ms => { const s = Math.round(ms / 1000); return s >= 60 ? Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") : s + "s"; };
function labourView() {
  keepAwake();
  const { now, lab, list, st } = labourData(), r = rule(), a = active("ctx"), last = st.cs.filter(e => e.e).slice(-1)[0];
  const asc = [...list].sort((x, y) => x.s - y.s);
  const callList = `<div class="glass contacts">${CONTACTS.map(([k, sub, nums]) => `<div class="crow"><span>${t(k)}${sub ? `<small>${sub}</small>` : ""}</span><span>${nums.map(n => `<a class="pill" href="${tel(n)}">📞 ${n}</a>`).join("")}</span></div>`).join("")}</div>`;
  const alert = st.met ? `<div class="alert"><b>${fill("ruleMet", { i: r.i, d: r.d, h: r.h })}</b><div class="alertbtns">${CONTACTS[0][2].map(n => `<a class="pill pri" href="${tel(n)}">📞 ${n}</a>`).join("")}</div><small>${t("emergency")}: <a href="tel:000">000</a></small></div>` : "";
  return header(t("labour")) + alert + `
  <div class="since">
    <div class="glass"><div class="lab c-labour">${t("lastCtx")}</div><b>${last ? dur(last.e - last.s) : t("never")}</b><small>${last ? t("startedAgo") + " " + hm(now - last.s) + " " + t("ago") : ""}</small></div>
    <div class="glass"><div class="lab c-labour">${t("avgGap")}</div><b>${st.win.length > 1 ? hm(st.avgGap) : t("never")}</b><small>${t("inHour")}</small></div>
    <div class="glass"><div class="lab c-labour">${t("avgLen")}</div><b>${st.win.length ? dur(st.avgLen) : t("never")}</b><small>${st.win.length} · ${t("inHour")}</small></div>
  </div>
  <button class="ctxbtn ${a ? "on" : ""}" data-ctx>${a ? `<small>${t("tapStop")}</small><b data-tick="${a.s}">${clock(now - a.s)}</b>` : `<span>🔔</span><b>${t("tapStart")}</b>`}</button>
  <p class="sub" style="text-align:center">${t("tapHint")}<br>${fill("ruleHint", { i: r.i, d: r.d, h: r.h })}</p>
  <div class="row"><button class="big" data-labour>${lab ? t("endLabour") : t("startLabour")}</button></div>
  <div class="sec">${t("labourNote")}</div>
  <div class="seg">${["nWaters", "nBleed", "nMove", "nHosp"].map(k => `<button data-note="${k}">${t(k)}</button>`).join("")}</div>
  <div class="sec">${t("contacts")}</div>${callList}
  <div class="sec">${t("sessionC")} (${list.length})</div>
  ${asc.length ? `<div class="glass list">${[...asc].reverse().map(e => { const i = asc.indexOf(e); return `<button class="ev c-labour" data-ed="${e.id}"><span class="ic">🔔</span><span class="grow">${e.e ? dur(e.e - e.s) : "…"}<small>${i ? t("gapC") + " " + hm(e.s - asc[i - 1].s) : ""}${e.by ? " · " + t(e.by) : ""}</small></span><time>${tm(e.s)}</time></button>`; }).join("")}</div>` : `<div class="empty">${t("ctxEmpty")}</div>`}
  <div class="row"><button class="big" data-addctx>＋ ${t("addMissed")}</button><button class="big" data-ctxcsv>⤓ CSV</button></div>
  <p class="sub" style="font-size:12px;margin-top:14px">${t("avgSoFar")} ${t("disclaimer")}</p>`;
}
function ctxCsv() {
  const { list } = labourData(), asc = [...list].sort((a, b) => a.s - b.s);
  const rows = [["start", "end", "duration_s", "gap_from_prev_start_s"], ...asc.map((e, i) => [new Date(e.s).toISOString(), e.e ? new Date(e.e).toISOString() : "", e.e ? Math.round((e.e - e.s) / 1000) : "", i ? Math.round((e.s - asc[i - 1].s) / 1000) : ""])];
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.map(r => r.join(",")).join("\n")], { type: "text/csv" })); a.download = "contractions.csv"; a.click();
}
function settings() {
  return header(t("settings")) + `<div class="set"><div class="glass">
    <div class="item"><span>${t("language")}</span><div class="seg" style="width:180px"><button data-lang="en" class="${P.lang === "en" ? "on" : ""}">English</button><button data-lang="zh" class="${P.lang === "zh" ? "on" : ""}">中文</button></div></div>
    <div class="item"><span>${t("babyName")}</span><input id="bn" style="width:170px" value="${esc(P.name || "")}"></div>
    <div class="item"><span>${t("birth")}</span><input id="bd" type="date" style="width:170px" value="${esc(P.birth || "")}"></div>
    <div class="item"><span>${t("rule")}</span><span class="rule"><input id="ri" type="number" inputmode="numeric" title="${t("ruleMin")}" value="${rule().i}"><input id="rd" type="number" inputmode="numeric" title="${t("ruleSec")}" value="${rule().d}"><input id="rh" type="number" inputmode="numeric" title="${t("ruleHr")}" value="${rule().h}"></span></div>
    <div class="item"><span>${t("token")}</span><input id="tk" type="password" style="width:170px" placeholder="github_pat_…" value="${esc(tok())}"></div>
    <div class="item"><span>${t("syncNow")}</span><button class="pill" data-sync>↻</button></div>
    <div class="item"><span>${t("export")}</span><button class="pill" data-csv>⤓</button></div>
  </div></div>`;
}
function bind() {
  app.querySelectorAll("[data-q]").forEach(b => {
    b.onclick = () => quick(b.dataset.q);
  });
  app.querySelectorAll("[data-ed]").forEach(b => b.onclick = () => editor(S.ev[b.dataset.ed]));
  const add = app.querySelector("[data-add]"); if (add) add.onclick = () => editor({ id: uid(), t: "breast", side: "L", s: Date.now() }, "add");
  const wb = app.querySelector("[data-who]"); if (wb) wb.onclick = askWho;
  const th = app.querySelector("[data-th]"); if (th) th.onclick = () => { P.theme = applyTheme() === "light" ? "dark" : "light"; savePrefs(); render(); };
  const lt = app.querySelector("[data-lt]"); if (lt) lt.onclick = () => { P.lang = P.lang === "zh" ? "en" : "zh"; savePrefs(); render(); };
  app.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => { P.lang = b.dataset.lang; savePrefs(); render(); });
  const bd = app.querySelector("#bd"); if (bd) bd.onchange = () => { P.birth = bd.value; P.su = Date.now(); savePrefs(); S.dirty.add("settings"); schedule(); };
  const bn = app.querySelector("#bn"); if (bn) bn.onchange = () => { P.name = bn.value.trim(); P.su = Date.now(); savePrefs(); S.dirty.add("settings"); schedule(); };
  const tk = app.querySelector("#tk"); if (tk) tk.onchange = () => { localStorage.setItem("bl-token", tk.value.trim()); schedule(10); };
  const sy = app.querySelector("[data-sync]"); if (sy) sy.onclick = async () => { await push(); await pull(); };
  const sr = () => { P.rule = { i: +app.querySelector("#ri").value || 5, d: +app.querySelector("#rd").value || 60, h: +app.querySelector("#rh").value || 1 }; savePrefs(); };
  ["#ri", "#rd", "#rh"].forEach(q => { const el = app.querySelector(q); if (el) el.onchange = sr; });
  const cb = app.querySelector("[data-ctx]"); if (cb) cb.onclick = ctxTap;
  const lb = app.querySelector("[data-labour]"); if (lb) lb.onclick = labourToggle;
  app.querySelectorAll("[data-note]").forEach(b => b.onclick = () => quickNote(b.dataset.note));
  const ac = app.querySelector("[data-addctx]"); if (ac) ac.onclick = () => editor({ id: uid(), t: "ctx", s: Date.now() - 3 * MIN, e: Date.now() - 2 * MIN }, "tap");
  const cc = app.querySelector("[data-ctxcsv]"); if (cc) cc.onclick = ctxCsv;
  const csv = app.querySelector("[data-csv]"); if (csv) csv.onclick = exportCsv;
}
function exportCsv() {
  const rows = [["type", "start", "end", "side", "ml", "note"], ...events().reverse().map(e => [e.t, new Date(e.s).toISOString(), e.e ? new Date(e.e).toISOString() : "", e.side || "", e.ml || "", (e.n || "").replace(/"/g, "'")])];
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(c => `"${c}"`).join(",")).join("\n")], { type: "text/csv" }));
  a.download = "baby-ledger.csv"; a.click();
}
setInterval(() => {
  document.querySelectorAll("[data-tick]").forEach(el => el.textContent = clock(Date.now() - +el.dataset.tick));
}, 1000);
setInterval(() => { if ((tab === "home" || tab === "labour") && !document.body.classList.contains("sheet-open")) render(); }, 30000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) keepAwake(); });

/* ---------------- start ---------------- */
S.uid = "local";
try { const c = JSON.parse(localStorage.getItem(ck()) || "null"); if (c) { S.ev = c.ev || {}; S.dirty = new Set(c.dirty || []); } } catch { }
render(); askWho(); pull().then(() => S.dirty.size && schedule(10));
addEventListener("online", () => { pull(); schedule(10); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") pull(); });
setInterval(() => { if (document.visibilityState === "visible" && tok()) pull(); }, 20000);
