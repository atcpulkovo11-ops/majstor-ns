/**
 * FixNS — единый файл конфигурации сайта.
 * Здесь можно быстро поменять название, email, URL Cloudflare Worker,
 * добавить новые категории услуг/партнёров и подключить реальные фото работ.
 */
window.FIXNS_CONFIG = {
  brandName: "FixNS",
  city: "Novi Sad",
  minVisitPriceRsd: 1000,

  // Адрес задеплоенного Cloudflare Worker (без слеша в конце).
  workerUrl: "https://fixns-api.fixns.workers.dev",

  // Впишите отдельную рабочую почту позже, например: "info@fixns.rs"
  // Пока строка пустая — в подвале отображается аккуратная заглушка.
  contactEmail: "",

  // Ограничения загрузки и сжатия фото
  photos: {
    maxCount: 5,
    maxDimensionPx: 1600,
    jpegQuality: 0.8,
    maxInputFileMb: 20,
  },

  // Быстрые подсказки районов Нови-Сада для поля адреса
  neighborhoods: [
    "Liman",
    "Grbavica",
    "Centar",
    "Nova Detelinara",
    "Novo Naselje",
    "Podbara",
    "Telep",
    "Petrovaradin",
  ],

  /**
   * Каталог услуг (легко расширять — просто добавьте новый объект сюда
   * и соответствующие переводы в i18n.js).
   * Поле partnerTag пригодится позже, когда появятся смежные категории/партнёры.
   */
  services: [
    { id: "mounting", icon: "mounting" },
    { id: "plumbing", icon: "plumbing" },
    { id: "electrical", icon: "electrical" },
    { id: "furniture", icon: "furniture" },
    { id: "appliances", icon: "appliances" },
  ],

  /**
   * Галерея работ и инструментов.
   * Чтобы показать реальное фото, положите файл в assets/gallery/
   * и пропишите путь в src (например: "assets/gallery/tv-mount.jpg").
   * Если src === null, отображается аккуратная карточка-плейсхолдер.
   */
  gallery: [
    { id: "g1", src: null, icon: "mounting" },
    { id: "g2", src: null, icon: "plumbing" },
    { id: "g3", src: null, icon: "furniture" },
    { id: "g4", src: null, icon: "tools" },
  ],
};
