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

  // ЖҰМЫСТАР КАРУСЕЛІ. Жаңа видео келгенде src пен poster жолын жазыңыз.
  // Мысалы: src: "media/v1.mp4", poster: "media/v1.jpg"
  // Бос тұрса, карточкада «Видео жақында» белгісі шығады.
  // Ескі видеолар media/ папкасында сақтаулы (v1-reels.mp4 … v6-animaciya.mp4).
  works: [
    { title: "Reels монтажы",          src: "", poster: "", cover: "clap",  bg: "#FF5900", dot: "#FF8C31" },
    { title: "Таргет креативтері",     src: "", poster: "", cover: "can",   bg: "#FFE3C4", dot: "#FF8C31" },
    { title: "Карта анимациясы",       src: "", poster: "", cover: "key",   bg: "#202020", dot: "#FF5900" },
    { title: "Иллюстрациялық анимация",src: "", poster: "", cover: "star",  bg: "#FFFFFF", dot: "#FF5900" },
    { title: "Трендтегі видеолар",     src: "", poster: "", cover: "play",  bg: "#FF8C31", dot: "#FFF5E9" },
    { title: "Дайын анимациялар",      src: "", poster: "", cover: "vox",   bg: "#FFF5E9", dot: "#202020" }
  ]
};
