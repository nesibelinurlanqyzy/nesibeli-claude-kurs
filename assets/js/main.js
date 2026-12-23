(function () {
  "use strict";
  var C = window.SITE_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var G = window.gsap, ST = window.ScrollTrigger;
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MO = !!(G && ST) && !still;               // қозғалыс қосулы ма
  if (MO) { document.documentElement.classList.add("mo"); G.registerPlugin(ST); ST.config({ ignoreMobileResize: true }); }

  /* =====================================================
     META PIXEL + ТӨЛЕМ (бұрынғы жүйе сақталған)
     Purchase браузерден жіберілмейді: төлемді админ растайды
     ===================================================== */
  var framed = window.top !== window.self;      // алдын ала қарау терезесінде пиксель жіберілмейді
  var local = /^(localhost|127\.|$)/.test(location.hostname);
  function track(ev, params) { if (window.fbq) window.fbq("track", ev, params || {}); }
  if (C.metaPixelId && !framed && !local) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", C.metaPixelId);
    track("PageView");
  }
  var PIX = { content_name: "Claude арқылы телефонмен видео жасау", value: C.price || 3990, currency: "KZT" };
  (function (el) {
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { track("ViewContent", PIX); el.classList.add("seen"); io.disconnect(); }
    }, { threshold: 0.3 });
    io.observe(el);
  })($("#price"));

  function payHref() {
    var u = C.payUrl || "";
    if (!u || u.indexOf("t.me/") > -1 || u.indexOf("wa.me/") > -1) return u;
    // сервер арқылы өтетін сілтеме болса — жарнама белгілерін қосып жібереміз
    var q = new URLSearchParams(); q.set("tariff", "standard"); if (window.__bonusLive) q.set("bonus", "1");
    var ck = document.cookie.match(/(?:^|; )_fbp=([^;]*)/); if (ck) q.set("fbp", ck[1]);
    var src = new URLSearchParams(location.search);
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "fbclid"].forEach(function (k) { if (src.get(k)) q.set(k, src.get(k)); });
    return u + (u.indexOf("?") > -1 ? "&" : "?") + q.toString();
  }
  var toastT;
  function toast(m) { var t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 3600); }
  $$(".js-buy").forEach(function (b) {
    if (C.payUrl) b.href = payHref();
    if (framed) { b.target = "_blank"; b.rel = "noopener"; }
    b.addEventListener("click", function (ev) {
      if (!C.payUrl) { ev.preventDefault(); toast("Төлем жақында ашылады"); return; }
      track("InitiateCheckout", PIX);
      if (window.fbq && !ev.metaKey && !ev.ctrlKey) { // пиксель оқиғасы жетуі үшін сәл күтеміз
        ev.preventDefault(); var url = payHref();
        setTimeout(function () { location.href = url; }, 350);
      }
    });
  });

  /* ---- Бонус таймері: әр келушіге бір рет жүреді ---- */
  (function () {
    var min = +C.timerMinutes || 0, T = $$("[data-timer]"), old = $("#bar s"), KEY = "ck_bonus_start", start = Date.now(), iv;
    if (!min) return;
    try { var v = +localStorage.getItem(KEY); if (v && v <= start) start = v; else localStorage.setItem(KEY, start); } catch (e) {}
    function tick() {
      var left = Math.max(0, Math.ceil((start + min * 6e4 - Date.now()) / 1000)), on = left > 0;
      window.__bonusLive = on;
      T.forEach(function (t) { t.hidden = false; $("b", t).textContent = ("0" + (left / 60 | 0)).slice(-2) + ":" + ("0" + left % 60).slice(-2); });
      old.hidden = on;
      if (!on) { clearInterval(iv); T.forEach(function (t) { if (t.classList.contains("timer")) { t.classList.add("is-done"); $("span", t).textContent = "Бонус уақыты аяқталды"; } else t.hidden = true; }); }
    }
    iv = setInterval(tick, 1000); tick();
  })();

  /* =====================================================
     ПИКСЕЛЬДІ АГЕНТ (24×18 тор)
     ===================================================== */
  var PAL = { o: "#FF5900", l: "#FF8C31", d: "#C94600", k: "#202020", w: "#FFF5E9", g: "#8b8078" };
  function drawAgent(cv, s) {
    var u = cv.width / 24, x = cv.getContext("2d");
    x.clearRect(0, 0, cv.width, cv.height);
    function r(c, a, b, w, h) { x.fillStyle = PAL[c]; x.fillRect(Math.round(a * u), Math.round(b * u), Math.round(w * u), Math.round(h * u)); }
    var b = s.bob || 0, t = s.f || 0, p = s.pose, walk = s.walk;
    // кабель-құйрық
    if (p !== "surf") { r("k", 1, 14, 5, 1); r("k", 0, 13 - (t % 2), 1, 1 + (t % 2)); r("k", 0, 11 - (t % 2), 2, 2); r("l", 0, 10 - (t % 2), 1, 1); }
    // аяқтар
    var L = walk ? (t % 2 ? [0, 1, 0, 1] : [1, 0, 1, 0]) : [0, 0, 0, 0];
    [6, 9, 13, 16].forEach(function (a, i) { r(i % 2 ? "o" : "d", a, 14, 2, 3 - L[i]); });
    // дене
    if (p !== "carry") { r("k", 15, 2 + b, 1, 3); r("l", 15 + (t % 4 === 1 ? 1 : 0), 0 + b, 1, 2); r("l", 14, 0 + b, 1, 1); }
    r("o", 6, 5 + b, 12, 10 - b); r("o", 5, 6 + b, 14, 8 - b); r("l", 6, 5 + b, 12, 1); r("d", 5, 13, 14, 1); r("d", 5, 6 + b, 1, 8 - b);
    // бет
    r("k", 7, 7 + b, 11, 5);
    var e = s.eyes || "open", ex = s.look || 0;
    if (e === "open") { r("w", 9 + ex, 8 + b, 2, 3); r("w", 14 + ex, 8 + b, 2, 3); }
    else if (e === "blink") { r("w", 9, 10 + b, 2, 1); r("w", 14, 10 + b, 2, 1); }
    else { [8, 13].forEach(function (a) { r("w", a, 9 + b, 1, 1); r("w", a + 1, 8 + b, 2, 1); r("w", a + 3, 9 + b, 1, 1); }); }
    // қолдар
    var up = t % 2;
    if (p === "wave") { r("d", 3, 9 + b, 2, 2); r("o", 19, 7 + b, 2, 2); r("o", 20 + up, 4 + b, 2, 3); }
    else if (p === "point") { r("d", 3, 9 + b, 2, 2); r("o", 19, 9 + b, 3 + up, 2); r("l", 22 + up, 9 + b, 1, 1); }
    else if (p === "push") { r("o", 19, 8 + b, 3, 2); r("o", 19, 11 + b, 3, 1); }
    else if (p === "happy") { r("o", 3, 5 + b + up, 2, 3); r("o", 19, 5 + b + up, 2, 3); }
    else if (p === "carry") { r("o", 4, 3 + b, 2, 5); r("o", 18, 3 + b, 2, 5); r("k", 3, 0 + b, 18, 4); r("w", 4, 0 + b, 5, 3); r("l", 10, 0 + b, 5, 3); r("o", 16, 0 + b, 4, 3); }
    else if (p === "surf") { r("d", 3, 8 + b, 2, 2); r("o", 19, 6 + b, 2, 2); r("w", 2, 16.500, 20, 1.500); r("l", 4, 17, 14, .5); }
    else { r("d", 3, 9 + b, 2, 2); r("d", 19, 9 + b, 2, 2); }
  }
  $$(".px-head").forEach(function (c) {
    var x = c.getContext("2d"), u = 4, r = function (k, a, b, w, h) { x.fillStyle = PAL[k]; x.fillRect(a * u, b * u, w * u, h * u); };
    r("k", 11, 1, 1, 2); r("l", 11, 0, 1, 1); r("o", 1, 3, 14, 10); r("l", 1, 3, 14, 1); r("d", 1, 12, 14, 1); r("k", 2, 5, 12, 5); r("w", 4, 6, 2, 3); r("w", 10, 6, 2, 3); r("d", 2, 13, 3, 1); r("d", 11, 13, 3, 1);
  });
  $$(".px-label").forEach(function (c) {
    var x = c.getContext("2d"), u = 8, r = function (k, a, b, w, h) { x.fillStyle = PAL[k]; x.fillRect(a * u, b * u, w * u, h * u); };
    r("w", 0, 1, 22, 17); r("w", 1, 0, 20, 19); r("k", 14, 2, 1, 2); r("o", 4, 4, 14, 10); r("k", 5, 6, 12, 5); r("w", 7, 7, 2, 3); r("w", 13, 7, 2, 3); r("d", 5, 14, 2, 2); r("d", 15, 14, 2, 2);
  });

  var A = (function () {
    var el = $("#agent"), cv = $("canvas", el), docks = $$(".dock"), cur = null, p = { x: 0, y: 0 }, flying = false, tw = null, off = 0;
    var st = { pose: "idle", f: 0, bob: 0, eyes: "open" }, nextBlink = 8, surf = $(".px-surf"), k = 0;
    drawAgent(surf, { pose: "surf" });
    function put(y) { el.style.transform = "translate3d(" + p.x.toFixed(1) + "px," + (p.y + (y || 0)).toFixed(1) + "px,0)"; }
    function at(d) { var a = $(".dock__a", d).getBoundingClientRect(); return { x: a.left + scrollX, y: a.top + scrollY }; }
    function tick() {
      k++; st.f = k;
      if (flying) { st.pose = "happy"; st.walk = 1; st.eyes = "open"; st.bob = 0; }
      else {
        st.pose = cur ? cur.dataset.pose : "idle"; st.walk = !!st.trip; st.bob = k % 4 < 2 ? 0 : 1;
        nextBlink--; st.eyes = st.pose === "happy" ? "happy" : nextBlink === 0 ? "blink" : "open"; if (nextBlink <= 0) nextBlink = 8 + Math.random() * 10 | 0;
        st.look = k % 24 > 18 ? 1 : 0;
      }
      drawAgent(cv, st);
      if (k % 2) drawAgent(surf, { pose: "surf", f: k, eyes: k % 14 === 1 ? "blink" : "open" });
    }
    function settle() { flying = false; el.classList.remove("is-fly"); cur.classList.add("is-here"); tick(); }
    function go(d) {
      if (d === cur) return;
      if (cur) cur.classList.remove("is-here");
      var first = !cur; cur = d; off = 0; st.trip = 0; var t = at(d);
      el.classList.add("is-on");
      if (tw) tw.kill();
      if (!MO) { p = t; put(); settle(); return; }
      var top = scrollY - 90, bot = scrollY + innerHeight + 10;
      if (first) { p.x = -110; p.y = t.y; } else if (p.y < top) { p.y = top; p.x = clamp(p.x, 0, innerWidth - 96); } else if (p.y > bot) p.y = bot;
      flying = true; el.classList.add("is-fly");
      var s = { x: p.x, y: p.y }, o = { t: 0 }, h = 46 + Math.abs(t.x - s.x) * .12;
      tw = G.to(o, { t: 1, duration: clamp(Math.hypot(t.x - s.x, t.y - s.y) / 900, .55, 1.05), ease: "power2.inOut", onUpdate: function () {
        t = at(d); p.x = lerp(s.x, t.x, o.t); p.y = lerp(s.y, t.y, o.t); put(-Math.sin(o.t * Math.PI) * h);
      }, onComplete: settle });
    }
    // көрініс ішінде: док бойымен px-ке секіріп барады
    function trip(d, frac) {
      if (d !== cur || flying || !MO) return;
      var t = at(d), w = d.clientWidth - 96, to = clamp(w * frac, 0, w), from = off, o = { t: 0 };
      st.trip = 1; el.style.scale = to < from ? "-1 1" : "1 1";
      if (tw) tw.kill();
      tw = G.to(o, { t: 1, duration: .5, ease: "none", onUpdate: function () { off = lerp(from, to, o.t); p.x = t.x + off; p.y = t.y; put(-Math.abs(Math.sin(o.t * Math.PI * 2)) * 9); }, onComplete: function () { st.trip = 0; el.style.scale = ""; } });
    }
    function slide(d, frac) { if (d !== cur || flying) return; var t = at(d); off = (d.clientWidth - 96) * frac; p.x = t.x + off; p.y = t.y; st.trip = 1; put(); }
    function pick() {
      var best = null, bd = 1e9, H = innerHeight;
      docks.forEach(function (d) { var r = d.getBoundingClientRect(), c = r.top + r.height / 2; if (c < H * .08 || c > H - 95) return; var q = Math.abs(c - H * .56) - (d === cur ? 90 : 0); if (q < bd) { bd = q; best = d; } });
      if (best) go(best);
    }
    function snap() { if (cur && !flying) { var t = at(cur); p.x = t.x + off; p.y = t.y; put(); } }
    var on = true; setInterval(function () { if (on && !document.hidden) tick(); }, 190);
    if (still) on = false;
    tick();
    setTimeout(pick, MO ? 700 : 60);
    var q = 0; addEventListener("scroll", function () { if (!q) q = setTimeout(function () { q = 0; pick(); }, 120); }, { passive: true });
    return { pick: pick, snap: snap, trip: trip, slide: slide };
  })();

  /* =====================================================
     3D ТЕЛЕФОНДЫҢ ЭКРАНЫ: HTML-ді рендердің перспективасына жатқызу
     ===================================================== */
  var QUAD = { 1: [[0.30847, 0.03845], [0.77814, 0.12567], [0.75097, 0.94758], [0.24665, 0.91462]], 2: [[0.11851, 0.10463], [0.65074, 0.0341], [0.85321, 0.91845], [0.31763, 0.944]] };
  function fit(ph) {
    var s = $(".scr", ph), W = ph.clientWidth, H = ph.clientHeight, w = 360, h = 799;
    var q = QUAD[ph.dataset.c].map(function (p) { return [p[0] * W, p[1] * H]; });
    var x0 = q[0][0], y0 = q[0][1], x1 = q[1][0], y1 = q[1][1], x2 = q[2][0], y2 = q[2][1], x3 = q[3][0], y3 = q[3][1];
    var dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    var D = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / D, k = (dx1 * dy3 - dx3 * dy1) / D;
    var a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
    s.style.transform = "matrix3d(" + [a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].join(",") + ")";
    s.style.visibility = "visible";
  }

  /* =====================================================
     ЖАРЫҚ КАБЕЛЬ
     ===================================================== */
  var cables = [];
  function buildCable() {
    var secs = $$("[data-cable]"), W = document.documentElement.clientWidth, edge = W < 900 ? 9 : 26, last = null, NS = "http://www.w3.org/2000/svg";
    cables.forEach(function (c) { c.svg.remove(); }); cables = [];
    function X(v) { return v === "L" ? edge : v === "R" ? W - edge : W * v / 100; }
    secs.forEach(function (sec) {
      var sr = sec.getBoundingClientRect(), H = sec.offsetHeight, pts = [], plug = null;
      $$(".wp", sec).forEach(function (w) { var v = W >= 900 && w.dataset.xd || w.dataset.x, y = w.getBoundingClientRect().top - sr.top; pts.push([X(v), y]); if ("plug" in w.dataset) plug = [X(v), y]; });
      if (last !== null) pts.unshift([last, 0]);
      if (!pts.length) return;
      if (!plug) pts.push([pts[pts.length - 1][0], H]);
      last = pts[pts.length - 1][0];
      pts.forEach(function (p) { p[0] -= sr.left; }); if (plug) plug[0] -= sr.left;
      var d = "M" + pts[0].join(" ");
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i], m = (b[1] - a[1]) * .62;
        d += Math.abs(a[0] - b[0]) < 1 ? "L" + b.join(" ") : "C" + a[0] + " " + (a[1] + m) + " " + b[0] + " " + (b[1] - m) + " " + b.join(" ");
      }
      var svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "cable"); svg.setAttribute("aria-hidden", "true");
      svg.innerHTML = ["c0", "c1", "g", "l", "h", "p"].map(function (c) { return '<path class="' + c + '" d="' + d + '"/>'; }).join("") +
        (plug ? '<g transform="translate(' + plug[0] + " " + plug[1] + ')"><rect x="-17" y="-24" width="34" height="34" rx="9" fill="#202020"/><rect x="-11" y="-17" width="22" height="5" rx="2.500" fill="#666"/><rect x="-10" y="9" width="6" height="16" rx="2" fill="#FFF5E9"/><rect x="4" y="9" width="6" height="16" rx="2" fill="#FFF5E9"/></g>' : "");
      sec.insertBefore(svg, sec.firstChild);
      var ps = $$("path", svg), n = ps[0].getTotalLength(), tab = [];
      for (var j = 0; j <= 60; j++) tab.push(ps[0].getPointAtLength(n * j / 60).y);
      var lit = [ps[2], ps[3], ps[4]]; lit.forEach(function (q) { q.style.strokeDasharray = n + " " + (n + 60); });
      cables.push({ sec: sec, svg: svg, n: n, tab: tab, lit: lit, pulse: ps[5], v: -1 });
    });
    light();
  }
  function light() {
    var head = innerHeight * .66;
    cables.forEach(function (c) {
      var r = c.sec.getBoundingClientRect(); if (r.bottom < -60 || r.top > innerHeight + 60) return;
      var y = head - r.top, v = 0;
      if (y >= c.tab[60]) v = c.n; else if (y > c.tab[0]) for (var i = 1; i <= 60; i++) if (c.tab[i] >= y) { v = c.n * (i - 1 + (y - c.tab[i - 1]) / Math.max(1e-3, c.tab[i] - c.tab[i - 1])) / 60; break; }
      if (Math.abs(v - c.v) < .5) return; c.v = v;
      c.lit.forEach(function (p) { p.style.strokeDashoffset = c.n - v; p.style.opacity = v < 2 ? 0 : ""; });
      c.pulse.style.visibility = v > c.n * .98 ? "visible" : "hidden";
      if (c.sec.id === "final") c.sec.classList.toggle("is-lit", v > c.n * .98);
    });
  }
  var lq = 0; addEventListener("scroll", function () { if (!lq) lq = requestAnimationFrame(function () { lq = 0; light(); }); }, { passive: true });

  /* Көрініп тұрған бөлімге .on береміз: анимация тек сонда жүреді */
  var scenes = {};
  var onIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      e.target.classList.toggle("on", e.isIntersecting);
      var s = scenes[e.target.dataset.scene]; if (s) { s.on = e.isIntersecting; if (s.on && s.enter) s.enter(); }
    });
  }, { rootMargin: "-12% 0px -12% 0px" });

  /* =====================================================
     2D КӨРІНІС
     ===================================================== */
  scenes.d2 = (function () {
    var inp = $("#d2t"), dock = $("#d2 .dock"), keys = $(".keys__d"), S = { on: false }, t = .18, hold = 0, T0 = 0;
    for (var i = 0; i < 9; i++) keys.appendChild(document.createElement("i"));
    var ks = $$("i", keys), sun = $("#d2sun"), smoke = $$("#d2smoke circle"), birds = $$("#d2birds path");
    function arc(u) { return innerWidth < 900 ? [255 + 290 * u, 330 - Math.sin(u * Math.PI) * 92] : [400 + 350 * u, 330 - Math.sin(u * Math.PI) * 125]; }
    S.fit = function () { $("#d2ghost").innerHTML = [0, 1, 2, 3, 4].map(function (i) { var a = arc(.06 + i * .22); return '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="46"/>'; }).join(""); draw(); };
    function hill(y, amp, ph, f) { var d = "M0 560V" + y; for (var x = 0; x <= 800; x += 50) d += "L" + x + " " + (y + Math.sin(x / f + ph) * amp).toFixed(1); return d + "V560Z"; }
    function draw() {
      var a = arc(t); sun.setAttribute("cx", a[0]); sun.setAttribute("cy", a[1]);
      $("#d2h1").setAttribute("d", hill(355, 26, t * 3, 130)); $("#d2h2").setAttribute("d", hill(400, 20, 1 + t * 5, 110)); $("#d2h3").setAttribute("d", hill(500, 9, t * 8, 70));
      var bob = Math.abs(Math.sin(t * Math.PI * 8));
      $("#d2yurt").setAttribute("transform", "translate(400 " + (430 - bob * 14) + ") scale(" + (.92 + (1 - bob) * .05) + " " + (.92 - (1 - bob) * .07) + ")");
      smoke.forEach(function (c, i) { var u = (t * 5 + i / 3) % 1; c.setAttribute("cx", 400 + Math.sin(u * 5) * 20 + u * 40); c.setAttribute("cy", 330 - u * 110); c.setAttribute("opacity", 1 - u); });
      birds.forEach(function (b, i) { var x = innerWidth < 900 ? (t * 900 + i * 90) % 900 - 40 : 350 + (t * 900 + i * 90) % 500, y = (innerWidth < 900 ? 215 : 190) + i * 22 + Math.sin(t * 20 + i) * 8, w = Math.sin(t * 90 + i * 2) * 15; b.setAttribute("d", "M" + (x - 26) + " " + (y - w) + "Q" + (x - 10) + " " + (y - 9) + " " + x + " " + y + "Q" + (x + 10) + " " + (y - 9) + " " + (x + 26) + " " + (y - w)); });
      ks.forEach(function (k, i) { k.classList.toggle("is", i / 8 <= t + .01); });
      inp.value = t * 1000; A.slide(dock, t);
    }
    inp.addEventListener("input", function () { t = inp.value / 1000; hold = 2.5; draw(); });
    S.frame = function (dt) { if (hold > 0) { hold -= dt; return; } t += dt / 11; if (t > 1) t = 0; T0 += dt; draw(); };
    S.fit(); return S;
  })();

  /* =====================================================
     3D: саусақпен айналатын кейіпкер
     ===================================================== */
  scenes.d3 = (function () {
    var box = $("#spin"), cv = $("canvas", box), x = cv.getContext("2d"), im = new Image(), a = 32, v = 9, drag = null, last = -1, S = { on: false };
    function draw() { var f = ((Math.round(a) % 36) + 36) % 36; if (f === last || !im.naturalWidth) return; last = f; var w = im.naturalWidth / 6, h = im.naturalHeight / 6; x.clearRect(0, 0, 960, 920); x.drawImage(im, (f % 6) * w, Math.floor(f / 6) * h, w, h, 0, 0, 960, 920); }
    im.onload = draw;
    new IntersectionObserver(function (e, io) { if (e[0].isIntersecting) { im.src = "assets/img/spin.webp"; io.disconnect(); } }, { rootMargin: "1200px" }).observe(box);
    box.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, a: a, l: e.clientX, t: e.timeStamp }; box.setPointerCapture(e.pointerId); });
    box.addEventListener("pointermove", function (e) { if (!drag) return; a = drag.a + (e.clientX - drag.x) / 9; var dt = Math.max(1, e.timeStamp - drag.t); v = clamp((e.clientX - drag.l) / 9 / dt * 1000, -60, 60); drag.l = e.clientX; drag.t = e.timeStamp; draw(); });
    ["pointerup", "pointercancel"].forEach(function (n) { box.addEventListener(n, function () { drag = null; }); });
    S.frame = function (dt) { if (drag) return; v += ((v < 0 ? -7 : 7) - v) * Math.min(1, dt * 1.6); a += v * dt; draw(); };
    return S;
  })();

  /* Қадамдық көріністер: агент бөлшекті әкеледі → орнына түседі */
  function stepper(o) {
    var S = { on: false, i: 0, w: 0 };
    if (!MO) { o.done && o.done(); return S; }
    S.frame = function (dt) {
      S.w -= dt; if (S.w > 0) return;
      var n = o.parts.length;
      if (S.i < n) { var p = o.parts[S.i], r = p.getBoundingClientRect(), d = o.dock.getBoundingClientRect(); A.trip(o.dock, clamp((r.left + r.width / 2 - d.left - 48) / Math.max(1, d.width - 96), 0, 1)); setTimeout(function () { p.classList.add("is"); o.step && o.step(p); }, 430); S.w = .85; S.i++; if (S.i === n) S.w = 1.1; }
      else if (S.i === n) { o.play && o.play(); S.i++; S.w = o.hold; }
      else { o.parts.forEach(function (p) { p.classList.remove("is"); }); o.reset && o.reset(); S.i = 0; S.w = .5; }
    };
    return S;
  }
  scenes.cut = (function () {
    var rig = $(".rig"), shots = $$(".rig__shots svg"), sub = $(".rig__sub"), fx = $(".rig__fx"), words = ["Бүгін", "ерекше", "видео", "жасаймыз!"], tm = [];
    function shot(i) { shots.forEach(function (s, j) { s.classList.toggle("is", i === j); }); }
    shot(0); if (!MO) sub.textContent = "Бүгін видео жасаймыз!";
    var clips = $$(".clip", rig);
    return stepper({ parts: clips, dock: $(".dock", rig), hold: 5.4, step: function (p) { var i = clips.indexOf(p); if (i < 3) shot(i); if (i === 3) sub.textContent = words[0]; if (i === 4) G.fromTo(fx, { opacity: .9 }, { opacity: 0, duration: .5 }); },
      play: function () { rig.classList.add("is-play"); [0, 1, 2].forEach(function (i) { tm.push(setTimeout(function () { shot(i); if (i) G.fromTo(fx, { opacity: .85 }, { opacity: 0, duration: .35 }); }, i * 1800)); }); words.forEach(function (w, i) { tm.push(setTimeout(function () { sub.textContent = w; G.fromTo(sub, { scale: .6, y: 14 }, { scale: 1, y: 0, duration: .3, ease: "back.out(3)" }); }, i * 1300)); }); },
      reset: function () { rig.classList.remove("is-play"); tm.forEach(clearTimeout); tm = []; sub.textContent = ""; shot(0); } });
  })();
  scenes.web = (function () {
    var el = $("#webType"), full = el.textContent, S = stepper({ parts: $$("#web .bk"), dock: $("#web .dock"), hold: 4.5, reset: function () { n = 0; } }), n = 0, f = S.frame;
    if (!f) return S;
    el.textContent = "";
    S.frame = function (dt) { if (n < full.length) { n = Math.min(full.length, n + dt * 30); el.textContent = full.slice(0, Math.ceil(n)); S.w = .4; return; } f(dt); };
    return S;
  })();
  scenes.ads = (function () { var s = $(".spot"), w = 0, k = 0; return MO ? { on: false, frame: function (dt) { w += dt; if (w > 1.5) { w = 0; s.dataset.k = k = (k + 1) % 3; } } } : {}; })();

  $$("section").forEach(function (s) { onIO.observe(s); });
  if (MO) { G.ticker.add(function (t, d) { var dt = Math.min(d, 60) / 1000; for (var k in scenes) if (scenes[k].on && scenes[k].frame) scenes[k].frame(dt); }); }

  /* =====================================================
     КАРУСЕЛЬ + ТОЛЫҚ ЭКРАН
     ===================================================== */
  (function () {
    var W = C.works || [], rail = $("#rail"), view = $("#view"), vr = $("#viewR");
    function make(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
    W.forEach(function (w, i) {
      var c = make("div", "card"), b = make("button", "card__i"), v = make("span", "card__v"); b.type = "button";
      v.style.setProperty("--c", w.bg); v.style.setProperty("--d", w.dot);
      if (w.src) { var m = make("video"); m.muted = true; m.loop = true; m.playsInline = true; m.preload = "none"; if (w.poster) m.poster = w.poster; m.dataset.src = w.src; v.appendChild(m); }
      else { var o = make("span", "cov"), im = make("img"); im.src = "assets/img/" + w.cover + ".webp"; im.alt = ""; im.loading = "lazy"; o.appendChild(im); v.appendChild(o); v.appendChild(make("span", "card__s", "Видео жақында")); }
      b.appendChild(v); b.appendChild(make("b", "", w.title)); b.setAttribute("aria-label", w.title + (w.src ? ": видеоны ашу" : ": видео жақында"));
      b.addEventListener("click", function () { open(i); }); c.appendChild(b); rail.appendChild(c);
      var p = make("div", "view__p");
      if (w.src) { var f = make("video"); f.controls = true; f.playsInline = true; f.preload = "none"; if (w.poster) f.poster = w.poster; f.dataset.src = w.src; p.appendChild(f); }
      else { var e = make("div", "view__e"), g = make("img"); g.src = "assets/img/" + w.cover + ".webp"; g.alt = ""; g.loading = "lazy"; e.appendChild(g); e.appendChild(make("b", "", w.title)); e.appendChild(make("p", "", "Бұл видео жақында қосылады.")); p.appendChild(e); }
      vr.appendChild(p);
    });
    var cards = $$(".card", rail), idx = 0, rq = 0;
    function cw() { return cards[0].offsetWidth; }
    function paint() {
      rq = 0; var w = cw(), pos = rail.scrollLeft / w, n = Math.round(pos);
      cards.forEach(function (c, i) { var d = clamp(i - pos, -2.5, 2.5), a = Math.abs(d); if (!still) c.firstChild.style.transform = "translateX(" + (-d * 9) + "%) rotateY(" + (-d * 26) + "deg) translateZ(" + (-a * 110) + "px)"; c.style.zIndex = 10 - Math.round(a * 2); });
      if (n !== idx) { idx = n; }
      play();
    }
    function play() { cards.forEach(function (c, i) { var m = $("video", c); if (!m) return; if (i === idx && vis && !view.open) { if (!m.src) m.src = m.dataset.src; m.play().catch(function () {}); } else m.pause(); }); }
    var vis = false; new IntersectionObserver(function (e) { vis = e[0].isIntersecting; play(); }, { rootMargin: "100px" }).observe(rail);
    rail.addEventListener("scroll", function () { if (!rq) rq = requestAnimationFrame(paint); }, { passive: true });
    function to(i, b) { rail.scrollTo({ left: clamp(i, 0, cards.length - 1) * cw(), behavior: b || (still ? "auto" : "smooth") }); }
    $$("[data-go]").forEach(function (b) { b.addEventListener("click", function () { var n = idx + +b.dataset.go; to((n + cards.length) % cards.length); }); });
    rail.addEventListener("keydown", function (e) { var k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); to(idx + k); } });
    function full() { var n = Math.round(vr.scrollLeft / Math.max(1, vr.clientWidth)); $$(".view__p", vr).forEach(function (p, i) { var m = $("video", p); if (!m) return; if (i === n && view.open) { if (!m.src) m.src = m.dataset.src; m.muted = false; m.play().catch(function () {}); } else m.pause(); }); }
    function open(i) { view.showModal(); vr.scrollLeft = i * vr.clientWidth; full(); play(); }
    var fq; vr.addEventListener("scroll", function () { clearTimeout(fq); fq = setTimeout(full, 130); }, { passive: true });
    view.addEventListener("close", function () { to(Math.round(vr.scrollLeft / Math.max(1, vr.clientWidth)), "auto"); full(); play(); });
    addEventListener("resize", paint); to(1, "auto"); paint();
  })();

  /* =====================================================
     БАҒДАРЛАМА: монтаж үстелі
     ===================================================== */
  (function () {
    var bs = $$("#tracks button"), m = $("#mon .mon__s"), cur = -1, on = false, tm;
    bs.forEach(function (b, i) { var s = document.createElement("span"); s.textContent = b.textContent; b.textContent = ""; b.appendChild(s); b.addEventListener("click", function () { set(i, true); }); });
    var H = {
      prompt: '<div class="tl-stack"><p class="tl-card">15 секундтық Reels керек</p><p class="tl-card">Стилі: қызғылт сары, жылдам</p><p class="tl-card">Соңында — жазылу батырмасы</p></div>',
      tmpl: '<div class="tl-g">' + [0, 1, 2, 3].map(function (i) { return '<svg style="--i:' + i + '"><use href="#s-' + ["city", "steppe", "prod", "city"][i] + '"/></svg>'; }).join("") + "</div>",
      skill: '<div class="tl-sk"><span>Skill</span><span>Reels</span><span>Сайт</span></div>'
    };
    function set(i, user) {
      cur = i; clearTimeout(tm);
      bs.forEach(function (b, j) { b.classList.toggle("is", i === j); b.classList.remove("run"); b.setAttribute("aria-pressed", i === j); });
      var o = bs[i].dataset.o; m.innerHTML = H[o] || '<img src="assets/img/' + o + '.webp" alt="">';
      if (user || !MO) return;               // өзі таңдаса, автоматты ауысу тоқтайды
      if (on) { void bs[i].offsetWidth; bs[i].classList.add("run"); tm = setTimeout(function () { set((cur + 1) % bs.length); }, 4200); }
    }
    var touched = false; bs.forEach(function (b) { b.addEventListener("click", function () { touched = true; }); });
    set(0, true);
    new IntersectionObserver(function (e) { on = e[0].isIntersecting; if (touched) return; if (on) set(cur); else { clearTimeout(tm); bs[cur].classList.remove("run"); } }, { threshold: .3 }).observe($("#mon"));
  })();

  /* Telegram сабақтары (бағдарламадағы тақырыптар) */
  (function () {
    var t = [["Claude-қа тапсырма беру", "#FF8C31"], ["Дайын шаблондар", "#202020"], ["AI Skills", "#FF5900"], ["Видеомонтаж", "#FFD2A3"], ["2D анимация", "#FF8C31"], ["3D анимация", "#202020"], ["Сайт жасау", "#FF5900"]];
    var h = t.map(function (x) { return '<div class="ls"><div style="--k:' + x[1] + '"></div><b>' + x[0] + "</b></div>"; }).join("");
    $("#tgRoll").innerHTML = h + h;
  })();

  /* =====================================================
     FAQ + АГЕНТ МӘЗІРІ
     ===================================================== */
  $$("#qs .q").forEach(function (q, i) {
    var b = $("button", q), a = $(".q__a", q); a.id = "fa" + i; b.setAttribute("aria-controls", a.id); b.setAttribute("aria-expanded", "false");
    b.addEventListener("click", function () { var o = q.classList.toggle("is"); b.setAttribute("aria-expanded", o); });
  });
  (function () {
    var d = $("#ask"), log = $("#askLog"), box = $("#askQ");
    function say(c, t) { var p = document.createElement("p"); p.className = c; p.textContent = t; log.appendChild(p); return p; }
    $$("#qs .q").forEach(function (q) {
      var b = document.createElement("button"), t = $("button", q).textContent, a = $("p", q).textContent; b.type = "button"; b.textContent = t;
      b.addEventListener("click", function () { log.textContent = ""; say("u", t); setTimeout(function () { say("a", a); d.scrollTo({ top: 0, behavior: "smooth" }); }, still ? 0 : 380); });
      box.appendChild(b);
    });
    $("#agent").addEventListener("click", function () { log.textContent = ""; say("a", "Сұрағыңды таңда, жауабын бірден айтамын."); d.showModal(); });
    $$("dialog").forEach(function (g) { $("[data-close]", g).addEventListener("click", function () { g.close(); }); g.addEventListener("click", function (e) { if (e.target === g) { var r = g.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom) g.close(); } }); });
  })();

  /* =====================================================
     СКРОЛЛ АНИМАЦИЯЛАРЫ
     ===================================================== */
  if (MO) {
    var hero = { trigger: ".hero", start: "top top", end: "bottom top", scrub: .6 };
    G.from("#phone1", { yPercent: 26, rotate: 9, scale: .86, duration: 1.1, ease: "back.out(1.300)", delay: .1 });
    G.from(".stage__sun", { scale: .3, duration: 1, ease: "back.out(1.200)" });
    // экраннан ұшып шығу
    $$(".fly,.obj").forEach(function (e, i) {
      var s = $("#stage"), r = e.getBoundingClientRect(), q = s.getBoundingClientRect();
      G.from(e, { x: q.left + q.width / 2 - r.left - r.width / 2, y: q.top + q.height * .45 - r.top - r.height / 2, scale: 0, rotate: (i % 2 ? 1 : -1) * 70, duration: 1, delay: .55 + i * .07, ease: "back.out(1.500)", clearProps: "x,y,scale,rotate", onComplete: function () { drift(e, i); } });
    });
    var drift = function (e, i) {
      var z = +e.dataset.z || 1;
      G.to(e, { y: "+=" + (7 + z * 4), rotate: (i % 2 ? 1 : -1) * 5, duration: 2 + i * .23, ease: "sine.inOut", yoyo: true, repeat: -1 });
    };
    // параллакс: translate қасиеті GSAP transform-мен қақтығыспайды
    var par = $$(".fly,.obj"), ph1 = $("#phone1"), mx = 0, my = 0, tx = 0, ty = 0;
    addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; } }, { passive: true });
    G.ticker.add(function () {
      if (scrollY > innerHeight * 1.6) return;
      mx += (tx - mx) * .07; my += (ty - my) * .07;
      par.forEach(function (e) { var z = +e.dataset.z; e.style.translate = (-mx * z * 26).toFixed(1) + "px " + (-my * z * 20 - scrollY * z * .055).toFixed(1) + "px"; });
      ph1.style.translate = (mx * 14).toFixed(1) + "px " + (my * 10 + scrollY * .03).toFixed(1) + "px";
    });

    // 2. чат → мүмкіндіктер
    var ch = $("#chat"), vis = $(".chat__vis"), V = function (n) { return $$('[data-v="' + n + '"]', vis); }, sts = $$(".st", ch), sp = $$(".st--list span", ch);
    G.set(sts.slice(1), { autoAlpha: 0, y: 60 }); [1, 2, 3, 4].forEach(function (n) { G.set(V(n), { scale: 0, rotate: -60 }); });
    G.set(V(5), { scale: 0 });
    var tl = G.timeline({ defaults: { ease: "power2.out", duration: .5 }, scrollTrigger: { trigger: ch, start: "top top", end: "bottom bottom", scrub: .4 }, onUpdate: function () { var t = tl.time(); sp.forEach(function (s, i) { var a = 1.6 + i; s.classList.toggle("is", t >= a); s.classList.toggle("now", t >= a && t < a + 1); }); } });
    tl.to(V(0)[0], { x: 260, y: -160, rotate: 40, autoAlpha: 0, ease: "power2.in" }, .9).to(V(0)[1], { x: -200, y: 160, rotate: -40, autoAlpha: 0, ease: "power2.in" }, .95)
      .to(sts[0], { autoAlpha: 0, y: -60 }, .9).to(sts[1], { autoAlpha: 1, y: 0 }, 1.25);
    [1, 2, 3, 4].forEach(function (n) { tl.to(V(n), { scale: 1, rotate: 0, ease: "back.out(1.600)" }, .55 + n).to(V(n), { scale: 0, rotate: 60, ease: "power2.in", duration: .4 }, 1.2 + n + (n === 4 ? .4 : 0)); });
    tl.to(sts[1], { autoAlpha: 0, y: -60 }, 6).to(sts[2], { autoAlpha: 1, y: 0 }, 6.35);
    V(5).forEach(function (e, i) { tl.to(e, { scale: 1, xPercent: [0, -48, 48][i], yPercent: [-14, 26, 30][i], rotate: [0, -14, 12][i], ease: "back.out(1.600)" }, 6.35 + i * .12); });
    tl.to({}, { duration: .7 });

    G.fromTo(".d3__big", { xPercent: 9 }, { xPercent: -9, ease: "none", scrollTrigger: { trigger: ".d3", start: "top bottom", end: "bottom top", scrub: true } });
    G.from(".rig__view", { rotateX: 32, scale: .88, transformPerspective: 900, transformOrigin: "50% 100%", ease: "none", scrollTrigger: { trigger: ".rig", start: "top 95%", end: "top 45%", scrub: true } });
    G.from(".brw", { rotateX: -28, y: 60, transformPerspective: 900, transformOrigin: "50% 0%", ease: "none", scrollTrigger: { trigger: ".web__demo", start: "top 90%", end: "top 35%", scrub: true } });
    G.from("#phone2", { y: 330, rotate: 10, ease: "none", scrollTrigger: { trigger: ".pk", start: "top 90%", end: "top 28%", scrub: .5 } });
    // стикерлер үйіндісі
    var li = $$("#pile li");
    G.from(li, { y: function () { return -300 - Math.random() * 260; }, rotation: function (i) { return (i % 2 ? 1 : -1) * (30 + Math.random() * 40); }, opacity: 0, duration: 1.05, stagger: { each: .09, from: "end" }, ease: "bounce.out", scrollTrigger: { trigger: "#pile", start: "top 72%" } });
    li.forEach(function (e) { e.addEventListener("pointerdown", function () { G.timeline().to(e, { y: -34, rotation: "+=" + (Math.random() * 30 - 15), duration: .2, ease: "power2.out" }).to(e, { y: 0, rotation: 0, duration: .7, ease: "bounce.out" }); }); });
    G.from(".cost__now", { scale: .4, rotate: -8, transformOrigin: "0% 100%", duration: .8, ease: "back.out(2)", scrollTrigger: { trigger: ".cost", start: "top 82%" } });
  }

  /* ---- орналасу өзгерсе, бәрін қайта есептейміз ---- */
  var rt, lastW = 0, lastH = 0;
  function layout() { $$(".phone").forEach(fit); scenes.d2.fit(); buildCable(); A.snap(); }
  function relayout() { clearTimeout(rt); rt = setTimeout(function () { var w = innerWidth, h = $("main").offsetHeight; if (w === lastW && h === lastH) return; var ref = MO && w !== lastW; lastW = w; lastH = h; layout(); if (ref || MO) ST.refresh(); }, 160); }
  layout(); lastW = innerWidth; lastH = $("main").offsetHeight;
  new ResizeObserver(relayout).observe($("main")); addEventListener("resize", relayout);
  if (document.fonts) document.fonts.ready.then(relayout);
})();
