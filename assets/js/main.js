(function () {
  "use strict";
  var C = window.SITE_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---- Meta Pixel (Purchase браузерден жіберілмейді: төлемді админ растайды) ---- */
  function track(ev, params) { if (window.fbq) window.fbq("track", ev, params || {}); }
  if (C.metaPixelId) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", C.metaPixelId);
    track("PageView");
  }
  var PIX = { content_name: "Claude арқылы телефонмен видео жасау", value: C.price || 3990, currency: "KZT" };
  (function (el) {
    if (!el) return;
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { track("ViewContent", PIX); io.disconnect(); }
    }, { threshold: 0.3 });
    io.observe(el);
  })($("#price"));

  /* ---- Пайда болу анимациясы ---- */
  var revealIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); revealIO.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach(function (el, i) {
    var sib = $$(":scope > .reveal", el.parentElement).indexOf(el);
    el.style.transitionDelay = Math.min(sib, 5) * 70 + "ms";
    revealIO.observe(el);
  });

  /* ---- Видеолар ---- */
  var videos = C.videos || {};
  var current = null; // дыбысы қосулы видео
  $$(".vslot").forEach(function (slot) {
    var v = videos[slot.dataset.video], vid = $("video", slot);
    if (!v || !v.src) { slot.classList.add("is-empty"); return; }
    if (!vid) return;
    if (v.poster) { slot.style.backgroundImage = "url(" + v.poster + ")"; vid.poster = v.poster; }
    slot._src = v.src;
    var b = document.createElement("button");
    b.className = "snd"; b.type = "button"; b.setAttribute("aria-label", "Дыбысты қосу");
    b.innerHTML = '<svg><use href="#i-sound-off"/></svg>';
    b.addEventListener("click", function () {
      var on = vid.muted;
      if (current && current !== vid) setSound(current, false);
      setSound(vid, on);
      if (on) vid.play().catch(function () {});
    });
    slot.appendChild(b);
    vid._btn = b;
    vid.addEventListener("click", function () { b.click(); }); // видеоны басса да дыбыс қосылады
  });
  function setSound(vid, on) {
    vid.muted = !on;
    vid._btn.innerHTML = '<svg><use href="#i-sound-' + (on ? "on" : "off") + '"/></svg>';
    vid._btn.setAttribute("aria-label", on ? "Дыбысты өшіру" : "Дыбысты қосу");
    current = on ? vid : (current === vid ? null : current);
  }
  var vidIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var slot = e.target, vid = $("video", slot);
      if (e.isIntersecting) {
        if (!vid.src && slot._src) vid.src = slot._src;
        vid.play().catch(function () {});
      } else if (!vid.paused) {
        vid.pause();
      }
    });
  }, { rootMargin: "300px 0px", threshold: 0.01 });
  $$(".vslot:not(.is-empty)").forEach(function (s) { vidIO.observe(s); });

  /* ---- Төлем (оферта жоқ: Kaspi аударымы, бот арқылы) ---- */
  var buys = $$(".js-buy");

  var toastT;
  function toast(msg) {
    var t = $("#toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 3600);
  }
  function onBuy(ev) {
    ev.preventDefault();
    if (!C.payUrl) { toast("Төлем жақында ашылады"); return; }
    // /go → сервер келуді жазып, Telegram-ботқа жібереді (бонус белгісімен)
    var q = new URLSearchParams();
    q.set("tariff", "standard");
    if (window.__bonusLive) q.set("bonus", "1");
    // Purchase серверден (Conversions API) жіберілгенде адамды пиксельмен байланыстыру үшін
    var ck = function (n) { var m = document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)")); return m ? m[1] : ""; };
    if (ck("_fbp")) q.set("fbp", ck("_fbp"));
    var src = new URLSearchParams(location.search);
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "fbclid"].forEach(function (k) {
      if (src.get(k)) q.set(k, src.get(k));
    });
    var url = (C.payUrl.indexOf("t.me/") > -1 || C.payUrl.indexOf("wa.me/") > -1) ? C.payUrl : C.payUrl + "?" + q.toString();
    track("InitiateCheckout", PIX);
    // пиксель оқиғасы жетуі үшін сәл күтеміз
    setTimeout(function () { window.location.href = url; }, window.fbq ? 350 : 0);
  }
  buys.forEach(function (b) { b.addEventListener("click", onBuy); });

  /* ---- Бонус таймері (әр кіруде 03:00-ден) ---- */
  (function () {
    var box = $("#timer"); if (!box) return;
    var end = Date.now() + 180 * 1000, m = $("#tMin"), sec = $("#tSec"), barTime = $("#barTime");
    window.__bonusLive = true;
    function tick() {
      var left = Math.max(0, Math.round((end - Date.now()) / 1000));
      m.textContent = String(Math.floor(left / 60)).padStart(2, "0");
      sec.textContent = String(left % 60).padStart(2, "0");
      if (barTime) barTime.textContent = m.textContent + ":" + sec.textContent;
      if (!left) {
        box.classList.add("is-done");
        window.__bonusLive = false;
        $(".timer__label", box).textContent = "Бонус уақыты аяқталды";
        if (barTime) { barTime.textContent = "3 990 ₸"; $("#barLabel").textContent = "Курс құны:"; }
        clearInterval(iv);
      }
    }
    var iv = setInterval(tick, 1000); tick();
  })();
})();
