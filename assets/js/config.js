/* =========================================================
   «Claude арқылы телефонмен видео жасау» (жаңа, қызғылт сары) — сайт баптаулары
   Құпия дерек (токен, кілт) бұл файлға ЖАЗЫЛМАЙДЫ.
   ========================================================= */
window.SITE_CONFIG = {
  price: 3990,
  oldPrice: 9990,

  // Бонус таймері (минут). 0 болса — көрсетілмейді.
  // Әр адамға бір рет басталады, бетті жаңартса да қайта басталмайды.
  timerMinutes: 5,

  // «Курсқа қосылу» → Telegram-бот (коды: bot/worker.js, Cloudflare: claude-kurs-bot)
  payUrl: "https://t.me/nesibeli_claude_bot?start=site",

  // Meta Pixel ID — Несібелінің бөлек пикселі (2026-11-19). Телефон курсының пикселін ҚОЙМА.
  metaPixelId: "1442836634589299",

  // ЖҰМЫСТАР КАРУСЕЛІ. Жаңа видео келгенде src пен poster жолын жазыңыз.
  // Мысалы: src: "media/v1.mp4", poster: "media/v1.jpg"
  // Бос тұрса, карточкада «Видео жақында» белгісі шығады.
  // Ескі видеолар media/ папкасында сақтаулы (v1-reels.mp4 … v6-animaciya.mp4).
  works: [
    { title: "Reels монтажы",          src: "media/w1-reels.mp4", poster: "media/w1-reels.jpg", cover: "clap",  bg: "#FF5900", dot: "#FF8C31" },
    { title: "Жарнамалық роликтер",     src: "media/w2-target.mp4", poster: "media/w2-target.jpg", cover: "can",   bg: "#FFE3C4", dot: "#FF8C31" },
    { title: "Таргет креативтері", src: "media/w9-target.mp4", poster: "media/w9-target.jpg", cover: "can", bg: "#202020", dot: "#FF5900" },
    { title: "Сайт жасау", src: "media/w10-sait.mp4", poster: "media/w10-sait.jpg", cover: "code", bg: "#FF5900", dot: "#FF8C31" },
    { title: "Карта анимациясы",       src: "media/w3-karta.mp4", poster: "media/w3-karta.jpg", cover: "key",   bg: "#202020", dot: "#FF5900" },
    { title: "Иллюстрациялық анимация",src: "media/w4-illyustr.mp4", poster: "media/w4-illyustr.jpg", cover: "star",  bg: "#FFFFFF", dot: "#FF5900" },
    // Жаңа видео келгенде src, poster жазып, алдындағы // белгісін алыңыз:
    // { title: "Трендтегі видеолар",     src: "", poster: "", cover: "play",  bg: "#FF8C31", dot: "#FFF5E9" },
    { title: "Дайын анимациялар",      src: "media/w6-animaciya.mp4", poster: "media/w6-animaciya.jpg", cover: "vox",   bg: "#FFF5E9", dot: "#202020" },
    { title: "Анимациялық мультфильм", src: "media/w7-multfilm.mp4", poster: "media/w7-multfilm.jpg", cover: "vox", bg: "#FF8C31", dot: "#FFF5E9" },
    { title: "Код арқылы видео", src: "media/w8-kod.mp4", poster: "media/w8-kod.jpg", cover: "code", bg: "#202020", dot: "#FF5900" }
  ]
};
