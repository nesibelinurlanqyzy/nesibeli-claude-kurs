/* =========================================================
   «Claude арқылы телефонмен видео жасау» (жаңа, қызғылт сары) — сайт баптаулары
   Құпия дерек (токен, кілт) бұл файлға ЖАЗЫЛМАЙДЫ.
   ========================================================= */
window.SITE_CONFIG = {
  price: 3990,
  oldPrice: 10000,

  // «Курсқа қосылу» → /go → @nesibeli_cloud_bot (nesibeli-kurs worker)
  payUrl: "https://wa.me/77067346484?text=%D0%A1%D3%99%D0%BB%D0%B5%D0%BC%D0%B5%D1%82%D1%81%D1%96%D0%B7%20%D0%B1%D0%B5%21%20Claude%20%D0%BA%D1%83%D1%80%D1%81%D1%8B%D0%BD%20%D0%B0%D0%BB%D2%93%D1%8B%D0%BC%20%D0%BA%D0%B5%D0%BB%D0%B5%D0%B4%D1%96%20%F0%9F%99%82",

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
