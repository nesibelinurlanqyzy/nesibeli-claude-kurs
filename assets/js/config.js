/* =========================================================
   «Claude арқылы телефонмен видео жасау» (жаңа, қызғылт сары) — сайт баптаулары
   Құпия дерек (токен, кілт) бұл файлға ЖАЗЫЛМАЙДЫ.
   ========================================================= */
window.SITE_CONFIG = {
  price: 3990,
  oldPrice: 10000,

  // «Курсқа қосылу» → /go → @nesibeli_cloud_bot (nesibeli-kurs worker)
  payUrl: "https://nesibeli-kurs.claude-kurs.workers.dev/go",

  // Meta Pixel ID — Несібелінің бөлек пикселі (2026-11-19). Телефон курсының пикселін ҚОЙМА.
  metaPixelId: "1442836634589299",

  // Видеолар (media/ ішінде). Әзірге бос → «Видео жақында» белгісі шығады.
  // Мысалы: w1: { src: "media/v1.mp4", poster: "media/v1.jpg" }
  videos: {
    w1: { src: "media/v1-reels.mp4",     poster: "media/v1-reels.jpg" },     // Reels монтажы (Downloads/AQNZpfC0….mp4)
    w2: { src: "media/v2-target.mp4",    poster: "media/v2-target.jpg" },    // Таргет креативтері (IMG_0714)
    w3: { src: "media/v3-karta.mp4",     poster: "media/v3-karta.jpg" },     // Карта анимациясы (IMG_0715)
    w4: { src: "media/v4-illyustr.mp4",  poster: "media/v4-illyustr.jpg" },  // Иллюстрациялық анимация (IMG_0713)
    w5: { src: "media/v5-trend.mp4",     poster: "media/v5-trend.jpg" },     // Тренд болып жатқан видеолар (IMG_0708)
    w6: { src: "media/v6-animaciya.mp4", poster: "media/v6-animaciya.jpg" }  // Дайын анимациялар (телефон курсындағыдай)
  }
};
