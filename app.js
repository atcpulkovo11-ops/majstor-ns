(function () {
  "use strict";

  const CFG = window.FIXNS_CONFIG;
  const I18N = window.FIXNS_I18N;
  const STORAGE_LANG_KEY = "fixns_lang";

  const ICONS = {
    mounting:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/></svg>',
    plumbing:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
    electrical:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    furniture:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="12" y1="4" x2="12" y2="20"/><line x1="8" y1="11" x2="8" y2="13"/><line x1="16" y1="11" x2="16" y2="13"/></svg>',
    appliances:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="13" r="4"/><line x1="8" y1="6" x2="8.01" y2="6"/><line x1="12" y1="6" x2="16" y2="6"/></svg>',
    tools:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  };

  // Fallback category-specific clarifying questions for demo mode (when workerUrl is not configured yet)
  const DEMO_AI_QUESTIONS = {
    sr: {
      mounting: [
        "Od kog materijala je zid (beton, cigla, gips-karton)?",
        "Da li već imate nosač/tiplove ili treba doneti?",
        "Kolika je veličina/težina predmeta (npr. dijagonala TV-a)?",
      ],
      plumbing: [
        "Da li je vodokotlić ugradni ili nadgradni (spoljašnji)?",
        "Šta se tačno dešava (stalno curi, slab pritisak, kaplje na spoju)?",
        "Da li već imate novu slavinu/sifon/deo za zamenu?",
      ],
      electrical: [
        "Koliko utičnica, prekidača ili svetiljki treba zameniti/ugraditi?",
        "Da li već imate nove delove ili rasvetu?",
        "Da li je instalacija ispravna i postoji li već izvod na tom mestu?",
      ],
      furniture: [
        "Koji je model ili vrsta nameštaja (npr. IKEA ormar, komoda, kuhinjski element)?",
        "Da li je nameštaj nov u kutiji ili je potrebna popravka postojećeg?",
        "Ako se podešavaju šarke ili klizači — koliko vrata/fioka ima problem?",
      ],
      appliances: [
        "Da li je u pitanju veš mašina, sušilica ili montaža u stub (jedna na drugu)?",
        "Da li već postoje priključak za vodu, odvod i utičnica na tom mestu?",
        "Da li imate vezni set (kit) ako je montaža u stub?",
      ],
      other: [
        "Šta tačno treba popraviti ili montirati?",
        "Da li je potreban dodatni materijal/delovi ili ih već imate?",
        "Postoje li posebni detalji pristupa ili hitnosti?",
      ],
    },
    ru: {
      mounting: [
        "Из какого материала стена (бетон, кирпич, гипсокартон)?",
        "Кронштейн и крепёж уже куплены или нужно докупить?",
        "Какой размер/вес (например, диагональ ТВ или длина карниза)?",
      ],
      plumbing: [
        "Бачок наружный или встроенная инсталляция?",
        "В чём именно проблема (течёт постоянно, капает на стыке, не набирает воду)?",
        "Новый смеситель/сифон/механизм уже куплен?",
      ],
      electrical: [
        "Сколько розеток, выключателей или светильников нужно установить/заменить?",
        "Новые комплектующие/люстра уже есть в наличии?",
        "Вывод проводки на этом месте уже есть и работает?",
      ],
      furniture: [
        "Какая именно мебель (модель IKEA/JYSK, шкаф, комод, кухня)?",
        "Нужна сборка новой из коробки или ремонт/регулировка существующей?",
        "Сколько дверок/ящиков требуют регулировки или замены направляющих?",
      ],
      appliances: [
        "Нужно подключить стиральную, сушильную машину или собрать в колонну?",
        "Выводы воды, слив и розетка уже готовы на месте установки?",
        "Если установка в колонну — соединительный комплект уже куплен?",
      ],
      other: [
        "Что именно нужно починить или установить?",
        "Нужны ли расходники/детали или всё уже куплено?",
        "Есть ли важные нюансы по доступу или срочности?",
      ],
    },
    en: {
      mounting: [
        "What is the wall made of (concrete, brick, drywall)?",
        "Do you already have the bracket/anchors or should I bring fasteners?",
        "What is the approximate size/weight (e.g., TV size or rod length)?",
      ],
      plumbing: [
        "Is the toilet cistern wall-hung (concealed) or external?",
        "What exactly is happening (constant running, leaking joint, weak flush)?",
        "Do you already have the replacement faucet/siphon/mechanism?",
      ],
      electrical: [
        "How many outlets, switches, or light fixtures need work?",
        "Do you already have the new fixtures/parts ready?",
        "Is there already working wiring at the installation spot?",
      ],
      furniture: [
        "What item is it (e.g., IKEA PAX wardrobe, chest of drawers, kitchen cabinet)?",
        "Is it brand-new in boxes or a repair/adjustment of existing furniture?",
        "How many doors/drawers need hinge or slide work?",
      ],
      appliances: [
        "Is this a washer, dryer, or stacked column installation?",
        "Are the water supply, drain, and power outlet already in place?",
        "If stacking, do you already have a stacking kit?",
      ],
      other: [
        "What exactly needs to be repaired or installed?",
        "Do you already have the needed parts/materials?",
        "Are there any access details or special requirements?",
      ],
    },
  };

  const state = {
    lang: getInitialLang(),
    messenger: "Viber",
    selectedTimeSlot: "",
    photos: [], // [{ id, file, previewUrl, originalSize, compressedSize }]
    aiQuestions: [],
    aiImprovedText: "",
    isSubmitting: false,
    isAiLoading: false,
  };

  const el = {
    brandNameHeader: document.getElementById("brandNameHeader"),
    brandCityHeader: document.getElementById("brandCityHeader"),
    brandNameFooter: document.getElementById("brandNameFooter"),
    footerEmailSlot: document.getElementById("footerEmailSlot"),
    servicesGrid: document.getElementById("servicesGrid"),
    galleryGrid: document.getElementById("galleryGrid"),
    requestForm: document.getElementById("requestForm"),
    category: document.getElementById("category"),
    description: document.getElementById("description"),
    address: document.getElementById("address"),
    neighborhoodChips: document.getElementById("neighborhoodChips"),
    preferredDate: document.getElementById("preferredDate"),
    preferredTime: document.getElementById("preferredTime"),
    timeSlotChips: document.getElementById("timeSlotChips"),
    messenger: document.getElementById("messenger"),
    contact: document.getElementById("contact"),
    contactHint: document.getElementById("contactHint"),
    photoDropzone: document.getElementById("photoDropzone"),
    photoInput: document.getElementById("photoInput"),
    photoStatus: document.getElementById("photoStatus"),
    photoPreviewGrid: document.getElementById("photoPreviewGrid"),
    submitBtn: document.getElementById("submitBtn"),
    formStatus: document.getElementById("formStatus"),
    statusTitle: document.getElementById("statusTitle"),
    statusBody: document.getElementById("statusBody"),
    resetFormBtn: document.getElementById("resetFormBtn"),

    aiAssistBtn: document.getElementById("aiAssistBtn"),
    aiAssistBtnLabel: document.getElementById("aiAssistBtnLabel"),
    aiPanel: document.getElementById("aiPanel"),
    aiProviderBadge: document.getElementById("aiProviderBadge"),
    aiQuestionsWrap: document.getElementById("aiQuestionsWrap"),
    aiQuestionsList: document.getElementById("aiQuestionsList"),
    aiPreviewWrap: document.getElementById("aiPreviewWrap"),
    aiPreviewText: document.getElementById("aiPreviewText"),
    aiMessage: document.getElementById("aiMessage"),
    aiApplyBtn: document.getElementById("aiApplyBtn"),
    aiRefineBtn: document.getElementById("aiRefineBtn"),
    aiCloseBtn: document.getElementById("aiCloseBtn"),

    errCategory: document.getElementById("errCategory"),
    errDescription: document.getElementById("errDescription"),
    errAddress: document.getElementById("errAddress"),
    errContact: document.getElementById("errContact"),
    errPhotos: document.getElementById("errPhotos"),

    lightbox: document.getElementById("lightbox"),
    lightboxImg: document.getElementById("lightboxImg"),
    lightboxCaption: document.getElementById("lightboxCaption"),
    lightboxClose: document.getElementById("lightboxClose"),
  };

  function getInitialLang() {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      if (saved && I18N[saved]) return saved;
    } catch (_) {
      // ignore storage errors
    }
    return "sr";
  }

  function t() {
    return I18N[state.lang] || I18N.sr;
  }

  function formatKb(bytes) {
    if (bytes >= 1024 * 1024) {
      return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    }
    return Math.max(1, Math.round(bytes / 1024)) + " KB";
  }

  function setTodayMinDate() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    el.preferredDate.min = `${yyyy}-${mm}-${dd}`;
  }

  function applyBrandConfig() {
    el.brandNameHeader.textContent = CFG.brandName;
    el.brandCityHeader.textContent = CFG.city;
    el.brandNameFooter.textContent = CFG.brandName;
  }

  function renderFooterEmail() {
    const email = (CFG.contactEmail || "").trim();
    el.footerEmailSlot.innerHTML = "";
    if (email) {
      const a = document.createElement("a");
      a.className = "footer-link";
      a.href = `mailto:${email}`;
      a.textContent = email;
      el.footerEmailSlot.appendChild(a);
    } else {
      const span = document.createElement("span");
      span.className = "footer-email-muted";
      span.textContent = t().footerEmailPlaceholder;
      el.footerEmailSlot.appendChild(span);
    }
  }

  function renderServices() {
    const dict = t();
    el.servicesGrid.innerHTML = "";

    CFG.services.forEach((srv) => {
      const copy = dict.services[srv.id];
      if (!copy) return;

      const card = document.createElement("button");
      card.type = "button";
      card.className = "service-card";
      card.dataset.serviceId = srv.id;
      card.innerHTML = `
        <div class="service-top">
          <span class="service-icon" aria-hidden="true">${ICONS[srv.icon] || ICONS.tools}</span>
          <h3 class="service-title">${escapeHtml(copy.title)}</h3>
        </div>
        <p class="service-desc">${escapeHtml(copy.desc)}</p>
        <span class="service-hint">${escapeHtml(dict.servicesSelectHint)}</span>
      `;
      card.addEventListener("click", () => {
        el.category.value = srv.id;
        clearFieldError(el.category, el.errCategory);
        document.getElementById("request").scrollIntoView({ behavior: "smooth" });
        setTimeout(() => el.description.focus({ preventScroll: true }), 450);
      });
      el.servicesGrid.appendChild(card);
    });
  }

  function renderCategorySelect() {
    const dict = t();
    const prevValue = el.category.value;
    el.category.innerHTML = "";

    const placeholderOpt = document.createElement("option");
    placeholderOpt.value = "";
    placeholderOpt.textContent = dict.placeholderCategory;
    el.category.appendChild(placeholderOpt);

    CFG.services.forEach((srv) => {
      const copy = dict.services[srv.id];
      if (!copy) return;
      const opt = document.createElement("option");
      opt.value = srv.id;
      opt.textContent = copy.title;
      el.category.appendChild(opt);
    });

    const otherOpt = document.createElement("option");
    otherOpt.value = "other";
    otherOpt.textContent = dict.services.other.title;
    el.category.appendChild(otherOpt);

    if (prevValue) {
      el.category.value = prevValue;
    }
  }

  function renderGallery() {
    const dict = t();
    el.galleryGrid.innerHTML = "";

    CFG.gallery.forEach((item) => {
      const meta = (dict.galleryItems && dict.galleryItems[item.id]) || {
        title: CFG.brandName,
        caption: "",
      };

      if (item.src) {
        const fig = document.createElement("button");
        fig.type = "button";
        fig.className = "gallery-item has-photo";
        fig.innerHTML = `
          <img src="${escapeHtml(item.src)}" alt="${escapeHtml(meta.title)}" loading="lazy" />
          <div class="gallery-caption">
            <div class="gallery-item-title">${escapeHtml(meta.title)}</div>
          </div>
        `;
        fig.addEventListener("click", () => openLightbox(item.src, `${meta.title} — ${meta.caption}`));
        el.galleryGrid.appendChild(fig);
      } else {
        const div = document.createElement("div");
        div.className = "gallery-item";
        div.innerHTML = `
          <div class="gallery-placeholder">
            <div class="gallery-placeholder-top">
              <span class="gallery-placeholder-icon" aria-hidden="true">${ICONS[item.icon] || ICONS.tools}</span>
              <span class="gallery-tag">${escapeHtml(dict.galleryPlaceholderTag)}</span>
            </div>
            <div>
              <div class="gallery-item-title">${escapeHtml(meta.title)}</div>
              <div class="gallery-item-desc">${escapeHtml(meta.caption)}</div>
            </div>
          </div>
        `;
        el.galleryGrid.appendChild(div);
      }
    });
  }

  function renderNeighborhoodChips() {
    el.neighborhoodChips.innerHTML = "";
    CFG.neighborhoods.forEach((area) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip";
      chip.textContent = area;
      chip.addEventListener("click", () => {
        const current = el.address.value.trim();
        if (!current) {
          el.address.value = area + ", ";
        } else if (!current.toLowerCase().includes(area.toLowerCase())) {
          el.address.value = `${current.replace(/,\s*$/, "")}, ${area}`;
        }
        el.address.focus();
        clearFieldError(el.address, el.errAddress);
      });
      el.neighborhoodChips.appendChild(chip);
    });
  }

  function renderTimeSlots() {
    const dict = t();
    el.timeSlotChips.innerHTML = "";

    dict.timeSlots.forEach((slot) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip" + (state.selectedTimeSlot === slot.value ? " active" : "");
      chip.textContent = slot.label;
      chip.addEventListener("click", () => {
        if (state.selectedTimeSlot === slot.value) {
          state.selectedTimeSlot = "";
        } else {
          state.selectedTimeSlot = slot.value;
        }
        el.preferredTime.value = state.selectedTimeSlot;
        renderTimeSlots();
      });
      el.timeSlotChips.appendChild(chip);
    });
  }

  function updateContactFieldUi() {
    const dict = t();
    el.messenger.value = state.messenger;
    el.contact.placeholder = dict.contactPlaceholders[state.messenger] || "";
    el.contactHint.textContent =
      state.messenger === "Telegram" ? dict.contactHintTelegram : dict.contactHintPhone;

    document.querySelectorAll(".messenger-tab").forEach((btn) => {
      const active = btn.dataset.messenger === state.messenger;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-checked", String(active));
    });
  }

  function applyLanguage(lang) {
    if (!I18N[lang]) return;
    state.lang = lang;
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch (_) {
      // ignore
    }

    const dict = t();
    document.documentElement.lang = lang;
    document.title = dict.metaTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", dict.metaDescription);

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = btn.dataset.lang === lang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (typeof dict[key] === "string") {
        node.textContent = dict[key];
      }
    });

    el.description.placeholder = dict.placeholderDescription;
    el.address.placeholder = dict.placeholderAddress;

    renderServices();
    renderCategorySelect();
    renderGallery();
    renderTimeSlots();
    updateContactFieldUi();
    renderFooterEmail();
    renderPhotoPreviews();

    // Refresh placeholder text inside AI question inputs if panel is visible
    document.querySelectorAll(".ai-answer-input").forEach((inp) => {
      inp.placeholder = dict.aiAnswerPlaceholder;
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showFieldError(inputEl, errEl, message) {
    if (inputEl) inputEl.classList.add("invalid");
    if (errEl) {
      errEl.textContent = message;
      errEl.classList.add("visible");
    }
  }

  function clearFieldError(inputEl, errEl) {
    if (inputEl) inputEl.classList.remove("invalid");
    if (errEl) {
      errEl.textContent = "";
      errEl.classList.remove("visible");
    }
  }

  /* ---------------- Photo Compression & Preview ---------------- */

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  async function compressPhoto(file) {
    const maxDim = CFG.photos.maxDimensionPx || 1600;
    const quality = CFG.photos.jpegQuality || 0.8;

    let width;
    let height;
    let drawSource;
    let cleanup = null;

    if (typeof createImageBitmap === "function") {
      try {
        const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
        width = bitmap.width;
        height = bitmap.height;
        drawSource = bitmap;
        cleanup = () => bitmap.close();
      } catch (_) {
        const img = await loadImageFromFile(file);
        width = img.naturalWidth || img.width;
        height = img.naturalHeight || img.height;
        drawSource = img;
      }
    } else {
      const img = await loadImageFromFile(file);
      width = img.naturalWidth || img.width;
      height = img.naturalHeight || img.height;
      drawSource = img;
    }

    const scale = Math.min(1, maxDim / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(drawSource, 0, 0, targetW, targetH);

    if (cleanup) cleanup();

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Canvas toBlob failed"))),
        "image/jpeg",
        quality
      );
    });

    const baseName = (file.name || "photo").replace(/\.[^.]+$/, "");
    return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
  }

  async function handlePhotoFiles(fileList) {
    const dict = t();
    clearFieldError(null, el.errPhotos);

    const files = Array.from(fileList || []);
    if (!files.length) return;

    const validImages = [];
    let rejectedNonImage = false;

    for (const file of files) {
      const isImage =
        (file.type && file.type.startsWith("image/")) ||
        /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/i.test(file.name || "");
      if (!isImage) {
        rejectedNonImage = true;
        continue;
      }
      validImages.push(file);
    }

    if (rejectedNonImage) {
      showFieldError(null, el.errPhotos, dict.photoOnlyError);
    }

    const remainingSlots = CFG.photos.maxCount - state.photos.length;
    if (remainingSlots <= 0) {
      showFieldError(null, el.errPhotos, dict.photoLimitError);
      el.photoInput.value = "";
      return;
    }

    if (validImages.length > remainingSlots) {
      showFieldError(null, el.errPhotos, dict.photoLimitError);
    }

    const toProcess = validImages.slice(0, remainingSlots);
    if (!toProcess.length) {
      el.photoInput.value = "";
      return;
    }

    el.photoStatus.textContent = dict.photoCompressing;
    el.photoStatus.hidden = false;

    for (const rawFile of toProcess) {
      try {
        const compressed = await compressPhoto(rawFile);
        const previewUrl = URL.createObjectURL(compressed);
        state.photos.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file: compressed,
          previewUrl,
          originalSize: rawFile.size,
          compressedSize: compressed.size,
        });
      } catch (err) {
        console.error("Photo compression error:", err);
        showFieldError(null, el.errPhotos, dict.photoOnlyError);
      }
    }

    el.photoStatus.hidden = true;
    el.photoInput.value = "";
    renderPhotoPreviews();
  }

  function removePhoto(id) {
    const idx = state.photos.findIndex((p) => p.id === id);
    if (idx === -1) return;
    URL.revokeObjectURL(state.photos[idx].previewUrl);
    state.photos.splice(idx, 1);
    clearFieldError(null, el.errPhotos);
    renderPhotoPreviews();
  }

  function clearAllPhotos() {
    state.photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    state.photos = [];
    renderPhotoPreviews();
  }

  function renderPhotoPreviews() {
    const dict = t();
    el.photoPreviewGrid.innerHTML = "";
    state.photos.forEach((photo) => {
      const card = document.createElement("div");
      card.className = "photo-thumb";
      card.innerHTML = `
        <img src="${photo.previewUrl}" alt="" />
        <button type="button" class="photo-remove" aria-label="${escapeHtml(dict.photoRemove)}">×</button>
        <div class="photo-meta">
          <span>${formatKb(photo.compressedSize)}</span>
          <span title="Original">${formatKb(photo.originalSize)}</span>
        </div>
      `;
      card.querySelector(".photo-remove").addEventListener("click", () => removePhoto(photo.id));
      el.photoPreviewGrid.appendChild(card);
    });
  }

  /* ---------------- AI Helper ---------------- */

  function getCategoryLabel(catId) {
    const dict = t();
    if (catId && dict.services[catId]) {
      return dict.services[catId].title;
    }
    return dict.services.other.title;
  }

  function buildDemoAiResponse(categoryId, rawText, answers) {
    const langDict = DEMO_AI_QUESTIONS[state.lang] || DEMO_AI_QUESTIONS.sr;
    const key = langDict[categoryId] ? categoryId : "other";
    const questions = langDict[key];
    const catLabel = getCategoryLabel(categoryId);

    const answeredLines = (answers || [])
      .filter((a) => a.answer && a.answer.trim())
      .map((a) => `- ${a.question} ${a.answer.trim()}`);

    const cleanDraft = rawText.trim();
    const headerByLang = {
      sr: `Kategorija: ${catLabel}\nZadatak: ${cleanDraft}`,
      ru: `Категория: ${catLabel}\nЗадача: ${cleanDraft}`,
      en: `Category: ${catLabel}\nTask: ${cleanDraft}`,
    };

    const detailsHeader = {
      sr: "Dodatni detalji:",
      ru: "Уточнения:",
      en: "Details:",
    };

    let improved = headerByLang[state.lang] || headerByLang.sr;
    if (answeredLines.length) {
      improved += `\n${detailsHeader[state.lang] || detailsHeader.sr}\n${answeredLines.join("\n")}`;
    }

    return {
      questions: answeredLines.length ? [] : questions,
      improvedDescription: improved,
      provider: "demo",
    };
  }

  function collectAiAnswers() {
    const inputs = el.aiQuestionsList.querySelectorAll(".ai-answer-input");
    const result = [];
    inputs.forEach((inp, idx) => {
      const q = state.aiQuestions[idx];
      if (q) {
        result.push({ question: q, answer: inp.value.trim() });
      }
    });
    return result;
  }

  function renderAiResult(data) {
    const dict = t();
    state.aiQuestions = Array.isArray(data.questions) ? data.questions.slice(0, 3) : [];
    state.aiImprovedText = (data.improvedDescription || "").trim();

    el.aiPanel.hidden = false;
    el.aiMessage.hidden = true;

    if (data.provider === "demo") {
      el.aiProviderBadge.textContent = dict.aiDemoBadge;
      el.aiProviderBadge.hidden = false;
    } else if (data.provider) {
      el.aiProviderBadge.textContent = data.provider;
      el.aiProviderBadge.hidden = false;
    } else {
      el.aiProviderBadge.hidden = true;
    }

    // Questions
    el.aiQuestionsList.innerHTML = "";
    if (state.aiQuestions.length) {
      el.aiQuestionsWrap.hidden = false;
      state.aiQuestions.forEach((q, idx) => {
        const item = document.createElement("div");
        item.className = "ai-question-item";
        item.innerHTML = `
          <label class="ai-question-text" for="aiQ_${idx}">${idx + 1}. ${escapeHtml(q)}</label>
          <input id="aiQ_${idx}" type="text" class="ai-answer-input" placeholder="${escapeHtml(dict.aiAnswerPlaceholder)}" maxlength="200" />
        `;
        el.aiQuestionsList.appendChild(item);
      });
      el.aiRefineBtn.hidden = false;
    } else {
      el.aiQuestionsWrap.hidden = true;
      el.aiRefineBtn.hidden = true;
    }

    // Improved preview
    if (state.aiImprovedText) {
      el.aiPreviewWrap.hidden = false;
      el.aiPreviewText.textContent = state.aiImprovedText;
      el.aiApplyBtn.hidden = false;
    } else {
      el.aiPreviewWrap.hidden = true;
      el.aiApplyBtn.hidden = true;
    }
  }

  async function runAiAssist(withAnswers) {
    const dict = t();
    const rawText = el.description.value.trim();

    if (rawText.length < 3) {
      showFieldError(el.description, el.errDescription, dict.aiNeedText);
      el.description.focus();
      return;
    }

    clearFieldError(el.description, el.errDescription);
    if (state.isAiLoading) return;

    const answers = withAnswers ? collectAiAnswers() : [];
    state.isAiLoading = true;
    el.aiAssistBtn.disabled = true;
    el.aiRefineBtn.disabled = true;
    el.aiAssistBtnLabel.textContent = dict.aiLoading;

    try {
      const workerBase = (CFG.workerUrl || "").replace(/\/+$/, "");

      if (!workerBase) {
        // Local demo mode when Cloudflare Worker URL is not configured yet
        await new Promise((r) => setTimeout(r, 320));
        const demoData = buildDemoAiResponse(el.category.value || "other", rawText, answers);
        renderAiResult(demoData);
        return;
      }

      const resp = await fetch(`${workerBase}/api/ai-assist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: el.category.value || "other",
          categoryLabel: getCategoryLabel(el.category.value || "other"),
          description: rawText,
          answers,
          lang: state.lang,
        }),
      });

      if (!resp.ok) {
        throw new Error(`AI endpoint HTTP ${resp.status}`);
      }

      const data = await resp.json();
      renderAiResult(data);
    } catch (err) {
      console.error("AI helper error:", err);
      el.aiPanel.hidden = false;
      el.aiQuestionsWrap.hidden = true;
      el.aiPreviewWrap.hidden = true;
      el.aiApplyBtn.hidden = true;
      el.aiRefineBtn.hidden = true;
      el.aiProviderBadge.hidden = true;
      el.aiMessage.textContent = dict.aiError;
      el.aiMessage.hidden = false;
    } finally {
      state.isAiLoading = false;
      el.aiAssistBtn.disabled = false;
      el.aiRefineBtn.disabled = false;
      el.aiAssistBtnLabel.textContent = t().aiButton;
    }
  }

  /* ---------------- Form Validation & Submit ---------------- */

  function validateForm() {
    const dict = t();
    let valid = true;

    if (!el.category.value) {
      showFieldError(el.category, el.errCategory, dict.valCategory);
      valid = false;
    } else {
      clearFieldError(el.category, el.errCategory);
    }

    if (el.description.value.trim().length < 8) {
      showFieldError(el.description, el.errDescription, dict.valDescription);
      valid = false;
    } else {
      clearFieldError(el.description, el.errDescription);
    }

    if (el.address.value.trim().length < 3) {
      showFieldError(el.address, el.errAddress, dict.valAddress);
      valid = false;
    } else {
      clearFieldError(el.address, el.errAddress);
    }

    if (el.contact.value.trim().length < 3) {
      showFieldError(el.contact, el.errContact, dict.valContact);
      valid = false;
    } else {
      clearFieldError(el.contact, el.errContact);
    }

    return valid;
  }

  function showFormStatus(type, title, body, allowReset) {
    el.formStatus.className = `status-box ${type}`;
    el.statusTitle.textContent = title;
    el.statusBody.textContent = body;
    el.resetFormBtn.hidden = !allowReset;
    el.formStatus.hidden = false;
    el.formStatus.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    if (state.isSubmitting) return;

    const dict = t();
    el.formStatus.hidden = true;

    if (!validateForm()) {
      const firstInvalid = el.requestForm.querySelector(".invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    state.isSubmitting = true;
    el.submitBtn.disabled = true;
    el.submitBtn.textContent = dict.submittingBtn;

    const formData = new FormData();
    formData.append("category", el.category.value);
    formData.append("categoryLabel", getCategoryLabel(el.category.value));
    formData.append("description", el.description.value.trim());
    formData.append("address", el.address.value.trim());
    formData.append("preferredDate", el.preferredDate.value || "");
    formData.append("preferredTime", el.preferredTime.value || "");
    formData.append("messenger", state.messenger);
    formData.append("contact", el.contact.value.trim());
    formData.append("lang", state.lang);
    formData.append("_gotcha", el.requestForm.elements._gotcha.value || "");

    state.photos.forEach((p, idx) => {
      formData.append("photos", p.file, `photo_${idx + 1}.jpg`);
    });

    try {
      const workerBase = (CFG.workerUrl || "").replace(/\/+$/, "");

      if (!workerBase) {
        // Demo mode preview when Cloudflare Worker URL is not configured yet
        await new Promise((r) => setTimeout(r, 450));
        const totalBytes = state.photos.reduce((sum, p) => sum + p.compressedSize, 0);
        const photoNote = state.photos.length
          ? ` (${state.photos.length} photo, ${formatKb(totalBytes)})`
          : "";
        el.requestForm.hidden = true;
        showFormStatus(
          "success",
          dict.successDemoTitle,
          `${dict.successDemoBody}${photoNote}`,
          true
        );
        return;
      }

      const resp = await fetch(`${workerBase}/api/lead`, {
        method: "POST",
        body: formData,
      });

      const payload = await resp.json().catch(() => ({}));
      if (!resp.ok || payload.ok === false) {
        throw new Error(payload.error || `HTTP ${resp.status}`);
      }

      el.requestForm.hidden = true;
      showFormStatus("success", dict.successTitle, dict.successBody, true);
    } catch (err) {
      console.error("Submit error:", err);
      showFormStatus("error", "!", dict.submitError, false);
    } finally {
      state.isSubmitting = false;
      el.submitBtn.disabled = false;
      el.submitBtn.textContent = t().submitBtn;
    }
  }

  function resetFormForNewRequest() {
    el.requestForm.reset();
    clearAllPhotos();
    state.selectedTimeSlot = "";
    el.preferredTime.value = "";
    state.aiQuestions = [];
    state.aiImprovedText = "";
    el.aiPanel.hidden = true;
    el.formStatus.hidden = true;
    el.requestForm.hidden = false;
    renderTimeSlots();
    updateContactFieldUi();
  }

  /* ---------------- Lightbox ---------------- */

  function openLightbox(src, caption) {
    el.lightboxImg.src = src;
    el.lightboxImg.alt = caption;
    el.lightboxCaption.textContent = caption;
    el.lightbox.hidden = false;
  }

  function closeLightbox() {
    el.lightbox.hidden = true;
    el.lightboxImg.src = "";
  }

  /* ---------------- Event Binding ---------------- */

  function bindEvents() {
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
    });

    document.querySelectorAll(".messenger-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.messenger = btn.dataset.messenger;
        updateContactFieldUi();
      });
    });

    el.category.addEventListener("change", () => clearFieldError(el.category, el.errCategory));
    el.description.addEventListener("input", () => clearFieldError(el.description, el.errDescription));
    el.address.addEventListener("input", () => clearFieldError(el.address, el.errAddress));
    el.contact.addEventListener("input", () => clearFieldError(el.contact, el.errContact));

    // Photo input & drag-and-drop
    el.photoInput.addEventListener("change", (e) => handlePhotoFiles(e.target.files));
    ["dragenter", "dragover"].forEach((evt) => {
      el.photoDropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        el.photoDropzone.classList.add("dragover");
      });
    });
    ["dragleave", "drop"].forEach((evt) => {
      el.photoDropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        el.photoDropzone.classList.remove("dragover");
      });
    });
    el.photoDropzone.addEventListener("drop", (e) => {
      if (e.dataTransfer && e.dataTransfer.files) {
        handlePhotoFiles(e.dataTransfer.files);
      }
    });

    // AI helper
    el.aiAssistBtn.addEventListener("click", () => runAiAssist(false));
    el.aiRefineBtn.addEventListener("click", () => runAiAssist(true));
    el.aiApplyBtn.addEventListener("click", () => {
      if (state.aiImprovedText) {
        el.description.value = state.aiImprovedText;
        clearFieldError(el.description, el.errDescription);
        el.aiPanel.hidden = true;
        el.description.focus();
      }
    });
    el.aiCloseBtn.addEventListener("click", () => {
      el.aiPanel.hidden = true;
    });

    // Form submit & reset
    el.requestForm.addEventListener("submit", handleFormSubmit);
    el.resetFormBtn.addEventListener("click", resetFormForNewRequest);

    // Lightbox
    el.lightboxClose.addEventListener("click", closeLightbox);
    el.lightbox.addEventListener("click", (e) => {
      if (e.target === el.lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !el.lightbox.hidden) closeLightbox();
    });
  }

  /* ---------------- Init ---------------- */

  applyBrandConfig();
  setTodayMinDate();
  renderNeighborhoodChips();
  bindEvents();
  applyLanguage(state.lang);
})();
