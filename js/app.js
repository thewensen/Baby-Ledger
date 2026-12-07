// Baby Ledger — one-tap baby tracker. Static ES module, no build.
// Storage: same Supabase project/table as Iron Ledger (public.docs, RLS per user).
// One row per event (path "baby/e/<id>") so two phones on the same account never overwrite each other.
const { createClient } = window.supabase;
const sb = createClient("https://ovdxieptkljrixettwtl.supabase.co", "sb_publishable_T0jauEV64eaNkIHNIjCTOg_i4-pT72q",
  { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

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
    export: "Export CSV", h: "h", m: "m", min: "min", unit: "Bottle amounts", quick: "Tap = log now. Hold any button to log with details.", addPast: "Add past entry",
    breastS: "Breast", bottle: "Bottle", by: "by",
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
    export: "导出 CSV", h: "小时", m: "分", min: "分钟", unit: "奶瓶量", quick: "点一下 = 立即记录。长按任意按钮可填写详情。", addPast: "补记一条",
    breastS: "亲喂", bottle: "奶瓶", by: "",
  },
};
const P = JSON.parse(localStorage.getItem("bl-prefs") || "{}");
P.lang ||= (navigator.language || "").startsWith("zh") ? "zh" : "en";
const savePrefs = () => localStorage.setItem("bl-prefs", JSON.stringify(P));
const t = k => I[P.lang][k] ?? I.en[k] ?? k;

/* ---------------- store ---------------- */
const S = { uid: null, ev: {}, dirty: new Set(), status: "idle", timer: null };
const ck = () => "bl-cache-" + S.uid;
const saveCache = () => { try { localStorage.setItem(ck(), JSON.stringify({ ev: S.ev, dirty: [...S.dirty] })); } catch { } };
const setStatus = s => { S.status = s; const el = document.getElementById("sync"); if (el) el.textContent = statusText(); };
const statusText = () => ({ synced: "✓ " + t("synced"), syncing: t("syncing"), pending: t("syncing"), offline: t("offline"), "offline-pending": t("offline"), error: t("errorS") })[S.status] || "";
async function pull() {
  if (!navigator.onLine) return setStatus("offline");
  try {
    setStatus("syncing"); let from = 0, changed = false;
    for (;;) {
      const { data, error } = await sb.from("docs").select("path,data,u").like("path", "baby/%").range(from, from + 999);
      if (error) throw error;
      for (const r of data) {
        if (r.path === "baby/settings") { if ((+r.u || 0) > (P.su || 0) && !S.dirty.has("settings")) { P.name = r.data.name; P.amt = r.data.amt; P.su = +r.u; savePrefs(); changed = true; } continue; }
        const id = r.path.slice(7), l = S.ev[id];
        if (!l || (+r.u || 0) > (l.u || 0)) { S.ev[id] = { ...r.data, u: +r.u }; changed = true; }
      }
      if (data.length < 1000) break; from += 1000;
    }
    if (changed) { saveCache(); render(); }
    setStatus(S.dirty.size ? "pending" : "synced");
  } catch (e) { console.error(e); setStatus("error"); }
}
const schedule = (ms = 800) => { clearTimeout(S.timer); S.timer = setTimeout(push, ms); };
async function push() {
  if (!S.dirty.size) return;
  if (!navigator.onLine) return setStatus("offline-pending");
  setStatus("syncing");
  const ids = [...S.dirty];
  const rows = ids.map(id => id === "settings"
    ? { user_id: S.uid, path: "baby/settings", data: { name: P.name || "", amt: P.amt || {} }, u: P.su }
    : { user_id: S.uid, path: "baby/e/" + id, data: strip(S.ev[id]), u: S.ev[id].u });
  try {
    const { error } = await sb.from("docs").upsert(rows, { onConflict: "user_id,path" }); if (error) throw error;
    ids.forEach(i => S.dirty.delete(i)); saveCache(); setStatus(S.dirty.size ? "pending" : "synced");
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
  return p.join(" · ");
}
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* ---------------- actions ---------------- */
function quick(k) {
  const now = Date.now(), snap = e => ({ ...e }), restore = list => () => list.forEach(x => x.prev ? put(x.prev) : put({ ...S.ev[x.id], del: 1 }));
  if (k === "L" || k === "R") {
    const a = active("breast");
    if (a && a.side === k) { const p = snap(a); a.e = now; put(a); return toast(t("logged") + " · " + hm(a.e - a.s), a, restore([{ id: a.id, prev: p }])); }
    const ch = [];
    if (a) { ch.push({ id: a.id, prev: snap(a) }); a.e = now; put(a); } // switching sides closes the current side
    const n = put({ id: uid(), t: "breast", side: k, s: now }); ch.push({ id: n.id });
    return toast(t("feedingNow") + " · " + sideTxt(k), n, restore(ch));
  }
  if (k === "sleep") {
    const a = active("sleep");
    if (a) { const p = snap(a); a.e = now; put(a); return toast(t("wake") + " · " + hm(a.e - a.s), a, restore([{ id: a.id, prev: p }])); }
    const n = put({ id: uid(), t: "sleep", s: now }); return toast(t("sleepNow"), n, restore([{ id: n.id }]));
  }
  const e = { id: uid(), t: k, s: now };
  if (["pumped", "formula", "pump"].includes(k)) e.ml = defAmt(k);
  put(e); toast(t("logged") + " · " + label(e) + (e.ml ? " " + e.ml + t("ml") : ""), e, restore([{ id: e.id }]));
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
function editor(e, isNew) {
  const sh = document.getElementById("sheet");
  const d = { ...e };
  const draw = () => {
    const hasEnd = d.t === "breast" || d.t === "sleep" || d.t === "tummy";
    const hasMl = ["pumped", "formula", "pump"].includes(d.t);
    const hasSide = d.t === "breast" || d.t === "pump";
    const types = ["breast", "pumped", "formula", "pump", "wet", "dirty", "mixed", "sleep", "clothes", "bath", "med", "tummy", "note"];
    sh.innerHTML = `<h2>${T[d.t].ic} ${esc(label(d))}</h2>
      ${isNew ? `<div class="field"><label>${t("kind")}</label><div class="seg">${types.map(k => `<button data-t="${k}" class="${d.t === k ? "on" : ""}">${T[k].ic}</button>`).join("")}</div></div>` : ""}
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
      if (!d.e) delete d.e; put(d); closeSheet();
    };
    const del = sh.querySelector("[data-d]"); if (del) del.onclick = () => { d.del = 1; put(d); closeSheet(); };
    const x = sh.querySelector("[data-x]"); if (x) x.onclick = closeSheet;
  };
  draw(); document.body.classList.add("sheet-open");
}
const closeSheet = () => document.body.classList.remove("sheet-open");
document.getElementById("sheetBg").onclick = closeSheet;

/* ---------------- views ---------------- */
let tab = "home";
const app = document.getElementById("app");
function render() {
  document.documentElement.lang = P.lang === "zh" ? "zh-Hans" : "en";
  document.title = t("app");
  if (!S.uid) return;
  const tabs = document.getElementById("tabs");
  tabs.innerHTML = ["home", "timeline", "settings"].map(k => `<button data-tab="${k}" class="${tab === k ? "on" : ""}">${t(k)}</button>`).join("");
  tabs.querySelectorAll("button").forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); scrollTo(0, 0); });
  app.innerHTML = tab === "home" ? home() : tab === "timeline" ? timeline() : settings();
  bind();
}
function header(title) {
  return `<div class="hdr"><div><div class="sub">${esc(P.name || t("app"))}</div><h1>${title}</h1></div><div class="sync" id="sync">${statusText()}</div></div>`;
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
  const all = events().filter(e => e.s > Date.now() - 14 * 864e5);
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
function settings() {
  return header(t("settings")) + `<div class="set"><div class="glass">
    <div class="item"><span>${t("language")}</span><div class="seg" style="width:180px"><button data-lang="en" class="${P.lang === "en" ? "on" : ""}">English</button><button data-lang="zh" class="${P.lang === "zh" ? "on" : ""}">中文</button></div></div>
    <div class="item"><span>${t("babyName")}</span><input id="bn" style="width:170px" value="${esc(P.name || "")}"></div>
    <div class="item"><span>${t("syncNow")}</span><button class="pill" data-sync>↻</button></div>
    <div class="item"><span>${t("export")}</span><button class="pill" data-csv>⤓</button></div>
    <div class="item"><span>${t("signout")}</span><button class="pill" data-out>⎋</button></div>
  </div></div>`;
}
function bind() {
  app.querySelectorAll("[data-q]").forEach(b => {
    let hold, held = false;
    const start = () => { held = false; hold = setTimeout(() => { held = true; const k = b.dataset.q; const ty = k === "L" || k === "R" ? "breast" : k; const e = { id: uid(), t: ty, s: Date.now() }; if (ty === "breast") e.side = k; if (["pumped", "formula", "pump"].includes(ty)) e.ml = defAmt(ty); editor(e, true); if (navigator.vibrate) navigator.vibrate(25); }, 550); };
    const cancel = () => clearTimeout(hold);
    b.addEventListener("pointerdown", start); b.addEventListener("pointerup", cancel); b.addEventListener("pointerleave", cancel); b.addEventListener("pointercancel", cancel);
    b.addEventListener("contextmenu", ev => ev.preventDefault());
    b.onclick = () => { if (!held) quick(b.dataset.q); };
  });
  app.querySelectorAll("[data-ed]").forEach(b => b.onclick = () => editor(S.ev[b.dataset.ed]));
  const add = app.querySelector("[data-add]"); if (add) add.onclick = () => editor({ id: uid(), t: "breast", side: "L", s: Date.now() }, true);
  app.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => { P.lang = b.dataset.lang; savePrefs(); render(); });
  const bn = app.querySelector("#bn"); if (bn) bn.onchange = () => { P.name = bn.value.trim(); P.su = Date.now(); savePrefs(); S.dirty.add("settings"); schedule(); };
  const sy = app.querySelector("[data-sync]"); if (sy) sy.onclick = async () => { await push(); await pull(); };
  const csv = app.querySelector("[data-csv]"); if (csv) csv.onclick = exportCsv;
  const out = app.querySelector("[data-out]"); if (out) out.onclick = async () => { await sb.auth.signOut(); location.reload(); };
}
function exportCsv() {
  const rows = [["type", "start", "end", "side", "ml", "note"], ...events().reverse().map(e => [e.t, new Date(e.s).toISOString(), e.e ? new Date(e.e).toISOString() : "", e.side || "", e.ml || "", (e.n || "").replace(/"/g, "'")])];
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(c => `"${c}"`).join(",")).join("\n")], { type: "text/csv" }));
  a.download = "baby-ledger.csv"; a.click();
}
setInterval(() => {
  document.querySelectorAll("[data-tick]").forEach(el => el.textContent = clock(Date.now() - +el.dataset.tick));
}, 1000);
setInterval(() => { if (tab === "home" && !document.body.classList.contains("sheet-open")) render(); }, 30000);

/* ---------------- auth ---------------- */
function signIn() {
  document.getElementById("tabs").innerHTML = "";
  app.innerHTML = `<div class="auth"><img src="logo.svg" alt=""><h1>${t("app")}</h1><p class="sub">${t("signinHint")}</p>
    <form class="glass" id="f"><div class="field"><label>${t("email")}</label><input id="em" type="email" autocomplete="username" required></div>
    <div class="field"><label>${t("password")}</label><input id="pw" type="password" autocomplete="current-password" required></div>
    <button class="big pri" style="width:100%">${t("signin")}</button><div class="err" id="er"></div>
    <div class="seg" style="margin-top:14px"><button type="button" data-lang="en" class="${P.lang === "en" ? "on" : ""}">English</button><button type="button" data-lang="zh" class="${P.lang === "zh" ? "on" : ""}">中文</button></div></form></div>`;
  app.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => { P.lang = b.dataset.lang; savePrefs(); signIn(); });
  app.querySelector("#f").onsubmit = async ev => {
    ev.preventDefault();
    const { data, error } = await sb.auth.signInWithPassword({ email: app.querySelector("#em").value.trim(), password: app.querySelector("#pw").value });
    if (error) return app.querySelector("#er").textContent = error.message;
    boot(data.session);
  };
}
async function boot(session) {
  if (!session) return signIn();
  S.uid = session.user.id;
  try { const c = JSON.parse(localStorage.getItem(ck()) || "null"); if (c) { S.ev = c.ev || {}; S.dirty = new Set(c.dirty || []); } } catch { }
  render(); await pull(); if (S.dirty.size) schedule(10);
  addEventListener("online", () => { pull(); schedule(10); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") pull(); });
  setInterval(() => { if (document.visibilityState === "visible") pull(); }, 15000);
}
sb.auth.getSession().then(({ data }) => boot(data.session));
