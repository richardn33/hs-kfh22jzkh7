// Handspeak feedback: anonymous practice data, only with permission.
// Never sends video, pictures, sound recordings or names: only numbers and short labels about how each move went.
(function () {
  // ---- Fill these in once the Google Form exists (see README) ----
  const CONFIG = {
    formUrl: "",            // e.g. https://docs.google.com/forms/d/e/XXXX/formResponse
    entry: "",              // e.g. entry.123456789  (the form's one long-answer question)
    contact: "the person running the Handspeak trial",
  };
  const VERSION = "2026-12-20";
  const KEY = "handvoice.log";

  let st = {};
  try { st = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch {}
  if (!st.id) st.id = Array.from(crypto.getRandomValues(new Uint8Array(5)), b => b.toString(36).padStart(2, "0")).join("").slice(0, 8);
  st.queue = st.queue || [];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
  save();

  const device = /Android|iPhone|iPad/i.test(navigator.userAgent) ? "phone" : "computer";
  const page = (location.pathname.split("/").pop() || "index.html").replace(".html", "");

  // ---- sending ----
  function event(ev, data) {
    if (st.consent !== "yes") return;
    const row = Object.assign({ id: st.id, t: new Date().toISOString(), page, device, v: VERSION, ev }, data || {});
    st.queue.push(row);
    if (st.queue.length > 500) st.queue.splice(0, st.queue.length - 500);
    save(); flushSoon();
  }
  let timer, flushing = false;
  function flushSoon() { clearTimeout(timer); timer = setTimeout(flush, 1500); }
  async function flush() {
    if (flushing || !CONFIG.formUrl || !CONFIG.entry || !navigator.onLine || st.consent !== "yes") return;
    flushing = true;
    while (st.queue.length) {
      const body = new URLSearchParams({ [CONFIG.entry]: JSON.stringify(st.queue[0]) });
      try { await fetch(CONFIG.formUrl, { method: "POST", mode: "no-cors", body }); } catch { break; }
      st.queue.shift(); save();
    }
    flushing = false;
  }
  addEventListener("pagehide", () => {
    if (!CONFIG.formUrl || !CONFIG.entry || st.consent !== "yes" || !navigator.sendBeacon) return;
    while (st.queue.length) {
      if (!navigator.sendBeacon(CONFIG.formUrl, new URLSearchParams({ [CONFIG.entry]: JSON.stringify(st.queue[0]) }))) break;
      st.queue.shift();
    }
    save();
  });
  addEventListener("online", flushSoon);

  // ---- look ----
  const css = document.createElement("style");
  css.textContent = `
  .hsl-veil { position:fixed; inset:0; background:rgba(8,10,13,.9); display:flex; align-items:center; justify-content:center; padding:14px; z-index:50; font:16px/1.5 system-ui, sans-serif; }
  .hsl-box { background:#181b22; color:#eef0f4; border-radius:16px; padding:20px; width:min(100%, 520px); max-height:100%; overflow:auto; }
  .hsl-box h2 { margin:0 0 8px; font-size:1.35rem; }
  .hsl-box p { margin:0 0 10px; color:#c9ced8; }
  .hsl-box ul { margin:0 0 10px; padding-left:20px; color:#c9ced8; }
  .hsl-box .small { font-size:.9rem; color:#9aa3b2; }
  .hsl-row { display:flex; gap:10px; flex-wrap:wrap; margin-top:14px; }
  .hsl-row button, .hsl-rate button { font:inherit; font-weight:600; border:0; cursor:pointer; border-radius:999px; padding:11px 18px; min-height:44px; background:#20242d; color:#eef0f4; }
  .hsl-row .yes { background:#ffb454; color:#1a1205; }
  .hsl-foot { text-align:center; padding:18px 10px 24px; font:14px system-ui, sans-serif; color:#9aa3b2; }
  .hsl-foot button { font:inherit; background:none; border:0; color:#5ccfe6; text-decoration:underline; cursor:pointer; padding:6px; }
  .hsl-rate { text-align:center; }
  .hsl-rate p { margin:0 0 8px; font-weight:600; color:#eef0f4; }
  .hsl-rate .faces { display:flex; gap:8px; justify-content:center; flex-wrap:wrap; }
  .hsl-rate button.on { background:#5ccfe6; color:#06191d; }
  .hsl-rate input { font:inherit; font-size:16px; margin-top:8px; width:min(100%, 320px); padding:9px 12px; border-radius:10px; border:1px solid #2a2f3a; background:#0f1115; color:#eef0f4; }
  .hsl-rate .thanks { color:#7ee787; font-weight:600; margin-top:6px; }`;
  document.head.appendChild(css);

  // ---- the permission screen ----
  function ask(fromSettings) {
    const veil = document.createElement("div"); veil.className = "hsl-veil";
    veil.setAttribute("role", "dialog"); veil.setAttribute("aria-modal", "true");
    veil.innerHTML = `<div class="hsl-box">
      <h2>Help make Handspeak easier</h2>
      <p>Handspeak is being tried out to find which moves are easy and which are hard, so it can be made simpler for everyone. Can it share how you get on?</p>
      <p><b>What's shared:</b></p>
      <ul>
        <li>Which moves you try, how long they take, and whether you get the tick</li>
        <li>Which tips came up, and what needed changing</li>
        <li>Your hand measurements, as numbers</li>
        <li>Your answers to "How easy was that?"</li>
      </ul>
      <p><b>Never shared:</b> video, pictures, sound recordings, your name, or anything that says who you are.</p>
      <p class="small">You get a random ID instead of a name: <b>${st.id}</b>. To have your answers deleted, give that ID to ${CONFIG.contact}. If you're under 18, ask a parent or carer before saying yes. You can change your mind any time at the bottom of each page.</p>
      <div class="hsl-row">
        <button class="yes">Yes, share</button>
        <button class="no">No thanks</button>
        ${fromSettings ? '<button class="cancel">Close</button>' : ""}
      </div></div>`;
    const done = choice => {
      if (choice) { const was = st.consent; st.consent = choice; save(); if (choice === "yes" && was !== "yes") { event("consent", { choice }); flushSoon(); } }
      veil.remove(); foot();
    };
    veil.querySelector(".yes").onclick = () => done("yes");
    veil.querySelector(".no").onclick = () => { st.queue = []; done("no"); };
    const c = veil.querySelector(".cancel"); if (c) c.onclick = () => done(null);
    document.body.appendChild(veil);
    veil.querySelector(".yes").focus();
  }

  // ---- the line at the bottom of each page ----
  let footEl;
  function foot() {
    if (!footEl) { footEl = document.createElement("div"); footEl.className = "hsl-foot"; document.body.appendChild(footEl); }
    footEl.innerHTML = `Sharing practice data: <b>${st.consent === "yes" ? "on" : "off"}</b> · your ID ${st.id} · <button>Change</button>`;
    footEl.querySelector("button").onclick = () => ask(true);
  }

  // ---- "How easy was that?" ----
  function rate(host, context) {
    host.innerHTML = "";
    if (st.consent !== "yes") return;
    const box = document.createElement("div"); box.className = "hsl-rate";
    box.innerHTML = `<p>How easy was that?</p><div class="faces"><button data-s="3">Easy</button><button data-s="2">OK</button><button data-s="1">Hard</button></div>`;
    host.appendChild(box);
    box.querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
      box.querySelectorAll("[data-s]").forEach(x => x.classList.toggle("on", x === b));
      const score = +b.dataset.s;
      event("rating", Object.assign({ score }, context));
      if (!box.querySelector("input")) {
        const inp = document.createElement("input"); inp.placeholder = "Anything to add? (optional)"; inp.maxLength = 300; inp.setAttribute("aria-label", "Anything to add?");
        const send = document.createElement("button"); send.textContent = "Send";
        const row = document.createElement("div"); row.append(inp, " ", send); box.appendChild(row);
        send.onclick = () => { const txt = inp.value.trim(); if (txt) event("comment", Object.assign({ score, text: txt }, context)); row.innerHTML = '<div class="thanks">Thank you!</div>'; };
      }
    });
  }

  window.HSLog = { event, rate, ask: () => ask(true), get id() { return st.id; }, get on() { return st.consent === "yes"; } };

  const start = () => { foot(); if (!st.consent) ask(false); else flushSoon(); };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", start); else start();
})();
