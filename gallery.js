(() => {
  const DATA_URL = "./gallery-data.json";
  const BLOCKED_CONTAINERS = "header, nav, .hero, [data-no-slider], .trust, .trust-card, .hallmark-card";

  const KEYS = ["bridal", "chains", "bangles", "rings"];

  const state = {
    data: { bridal: [], chains: [], bangles: [], rings: [] },
    activeKey: "bridal",
    filterKey: "all",
    indices: { bridal: 0, chains: 0, bangles: 0, rings: 0 },
  };

  function normalizeKey(raw = "") {
    const k = String(raw).toLowerCase().trim();
    if (k.includes("ring") || k.includes("earring") || k.includes("jhumka")) return "rings";
    if (k.includes("bangle") || k.includes("kada")) return "bangles";
    if (k.includes("chain") || k.includes("thaali")) return "chains";
    if (k.includes("bridal") || k.includes("haram") || k.includes("necklace")) return "bridal";
    return KEYS.includes(k) ? k : "bridal";
  }

  function buildSrc(fileName) {
    if (!fileName) return "";
    if (/^https?:\/\//i.test(fileName) || fileName.startsWith("./")) return fileName;
    return `./${encodeURIComponent(fileName).replace(/%2F/g, "/")}`;
  }

  function hideControlsIn(container) {
    if (!container) return;
    container
      .querySelectorAll(".slider-btn, .prev, .next, .arrow, .slider-counter, .counter, .slide-counter")
      .forEach((el) => {
        el.style.display = "none";
      });
  }

  function cleanBlockedAreas() {
    document.querySelectorAll(BLOCKED_CONTAINERS).forEach(hideControlsIn);
  }

  function getList(key) {
    const k = normalizeKey(key);
    const list = state.data[k];
    return Array.isArray(list) ? list.filter((x) => typeof x === "string" && x.trim()) : [];
  }

  function syncCard(key) {
    const k = normalizeKey(key);
    const list = getList(k);
    const img = document.getElementById(`${k}SliderImg`);
    const cnt = document.getElementById(`${k}Counter`);
    const card = document.querySelector(`#catalogGrid .card[data-cat="${k}"]`);

    if (card) {
      const prevBtn = card.querySelector(".slider-btn.prev");
      const nextBtn = card.querySelector(".slider-btn.next");
      const showNav = list.length > 1;
      if (prevBtn) prevBtn.style.display = showNav ? "" : "none";
      if (nextBtn) nextBtn.style.display = showNav ? "" : "none";
    }

    if (cnt) {
      if (list.length <= 1) {
        cnt.style.display = "none";
      } else {
        cnt.style.display = "";
        const idx = ((state.indices[k] || 0) % list.length + list.length) % list.length;
        cnt.textContent = `${idx + 1} / ${list.length}`;
      }
    }

    if (!img || !list.length) return;

    const idx = ((state.indices[k] || 0) % list.length + list.length) % list.length;
    state.indices[k] = idx;
    const fileName = list[idx];
    const src = buildSrc(fileName);

    img.style.touchAction = "pan-y pinch-zoom";
    img.onerror = () => {
      img.onerror = null;
      const fallback = list.find((_, i) => i !== idx);
      if (fallback) img.src = buildSrc(fallback);
    };

    if (img.getAttribute("src") !== src) {
      img.src = src;
    }
    img.alt = fileName;
  }

  function syncLightbox() {
    const lb = document.getElementById("lightbox");
    if (!lb || !lb.classList.contains("open")) return;

    const k = normalizeKey(state.activeKey);
    const list = getList(k);
    const li = document.getElementById("lightboxImg");
    const lc = document.getElementById("lightboxCounter");
    const lw = document.getElementById("lightboxWa");

    if (!list.length) return;
    const idx = ((state.indices[k] || 0) % list.length + list.length) % list.length;
    state.indices[k] = idx;
    const fileName = list[idx];
    const src = buildSrc(fileName);

    if (li) {
      li.onerror = () => {
        li.onerror = null;
        const fallback = list.find((_, i) => i !== idx);
        if (fallback) li.src = buildSrc(fallback);
      };
      li.src = src;
      li.alt = fileName;
    }
    if (lc) {
      lc.style.display = list.length > 1 ? "" : "none";
      lc.textContent = `${idx + 1} / ${list.length}`;
    }
    if (lw) {
      const msg = `Hi Raghu, I am interested in ${k} design #${idx + 1} (${fileName})`;
      lw.href = `https://wa.me/919949323323?text=${encodeURIComponent(msg)}`;
    }
  }

  function renderAll() {
    cleanBlockedAreas();
    KEYS.forEach(syncCard);
    syncLightbox();
  }

  function stepKey(key, delta) {
    const k = normalizeKey(key || state.activeKey);
    state.activeKey = k;
    const list = getList(k);
    if (!list.length) return;
    state.indices[k] = ((state.indices[k] || 0) + delta + list.length) % list.length;
    syncCard(k);
    syncLightbox();
  }

  function applyFilter(rawFilter) {
    const f = String(rawFilter || "all").toLowerCase().trim();
    state.filterKey = f;

    document.querySelectorAll(".filter-btn").forEach((btn) => {
      const bf = String(btn.dataset.filter || "all").toLowerCase().trim();
      btn.classList.toggle("active", bf === f);
    });

    const cards = document.querySelectorAll("#catalogGrid .card");
    cards.forEach((card) => {
      const cat = String(card.dataset.cat || "").toLowerCase().trim();
      const show = f === "all" || cat === f;
      card.style.display = show ? "" : "none";
    });

    if (f !== "all") {
      const norm = normalizeKey(f);
      state.activeKey = norm;
      if (getList(norm).length) {
        syncCard(norm);
      }
    }
  }

  // Inline onclick handlers in index.html కోసం గ్లోబల్ ఫంక్షన్లు
  window.activeGallery = state.activeKey;

  window.prevSlide = (key) => {
    stepKey(key || state.activeKey, -1);
    window.activeGallery = state.activeKey;
  };

  window.nextSlide = (key) => {
    stepKey(key || state.activeKey, 1);
    window.activeGallery = state.activeKey;
  };

  window.openLightbox = (key) => {
    const k = normalizeKey(key || state.activeKey);
    state.activeKey = k;
    window.activeGallery = k;
    const lb = document.getElementById("lightbox");
    if (!lb) return;
    lb.classList.add("open");
    syncLightbox();
  };

  window.closeLightbox = (event) => {
    const lb = document.getElementById("lightbox");
    if (!lb) return;
    if (!event || event.target === lb || event.target.closest(".lb-close")) {
      lb.classList.remove("open");
    }
  };

  function bindEvents() {
    document.addEventListener("click", (e) => {
      const filterBtn = e.target.closest(".filter-btn");
      if (filterBtn && !filterBtn.closest(BLOCKED_CONTAINERS)) {
        applyFilter(filterBtn.dataset.filter || "all");
      }
    });

    let startX = 0;
    let startY = 0;
    let swipeKey = null;

    document.addEventListener(
      "touchstart",
      (e) => {
        if (!e.touches.length) return;
        const lb = e.target.closest("#lightbox.open");
        const card = e.target.closest("#catalogGrid .card");
        if (!lb && !card) return;
        swipeKey = lb ? state.activeKey : card.dataset.cat;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      },
      { passive: true }
    );

    document.addEventListener(
      "touchend",
      (e) => {
        if (!swipeKey || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
          stepKey(swipeKey, dx < 0 ? 1 : -1);
          window.activeGallery = state.activeKey;
        }
        swipeKey = null;
      },
      { passive: true }
    );

    document.addEventListener("keydown", (e) => {
      const lb = document.getElementById("lightbox");
      if (!lb || !lb.classList.contains("open")) return;
      if (e.key === "ArrowLeft") window.prevSlide(state.activeKey);
      if (e.key === "ArrowRight") window.nextSlide(state.activeKey);
      if (e.key === "Escape") window.closeLightbox();
    });
  }

  async function init() {
    bindEvents();
    cleanBlockedAreas();

    // HTML లో ఉన్న ప్రారంభ src లను fallback గా తీసుకోవడం
    KEYS.forEach((k) => {
      const img = document.getElementById(`${k}SliderImg`);
      if (img && img.getAttribute("src")) {
        state.data[k] = [img.getAttribute("src")];
      }
    });

    try {
      const res = await fetch(`${DATA_URL}?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        KEYS.forEach((k) => {
          if (Array.isArray(json[k]) && json[k].length) {
            state.data[k] = json[k];
          }
        });
      }
    } catch (_) {
      // నెట్‌వర్క్ లోపం వచ్చినా fallback ఫోటోలతో పనిచేస్తుంది
    }

    renderAll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
