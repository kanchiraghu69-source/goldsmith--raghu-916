(() => {
  const DATA_URL = "./gallery-data.json";
  const BLOCKED_CONTAINERS = "header, nav, .hero, [data-no-slider], .trust-badge, .trust-card, .hallmark-card";

  function hideControls(container) {
    if (!container) return;
    container
      .querySelectorAll(".prev, .next, .arrow, .slider-arrow, [data-prev], [data-next], .counter, .slide-counter, .count-badge")
      .forEach((el) => {
        el.style.display = "none";
      });
  }

  function cleanNonGallerySliders() {
    document.querySelectorAll(BLOCKED_CONTAINERS).forEach((box) => {
      hideControls(box);
    });

    document.querySelectorAll("[data-slider], .slider, .carousel, .gallery-slider").forEach((box) => {
      if (box.closest(BLOCKED_CONTAINERS)) {
        hideControls(box);
        return;
      }
      const slides = box.querySelectorAll("[data-slide], .slide, .carousel-item, img");
      if (slides.length <= 1) {
        hideControls(box);
      }
    });
  }

  function normalizeCategoryKey(rawKey = "") {
    const key = rawKey.toLowerCase().trim();
    if (key.includes("ring") || key.includes("earring") || key.includes("jhumka")) return "rings";
    if (key.includes("bangle") || key.includes("kada")) return "bangles";
    if (key.includes("bridal") || key.includes("haram") || key.includes("necklace")) return "bridal";
    if (key.includes("chain")) return "chains";
    return key;
  }

  function renderCategoryCard(card, images) {
    const validImages = Array.isArray(images) ? images.filter((name) => typeof name === "string" && name.trim()) : [];
    const target =
      card.querySelector("[data-gallery-track], .gallery-track, .slider-track, .card-media, .gallery-images") || card;

    if (!validImages.length) {
      hideControls(card);
      return;
    }

    let index = 0;
    const counterEl = card.querySelector("[data-counter], .counter, .slide-counter");
    const prevBtn = card.querySelector("[data-prev], .prev, .arrow-left");
    const nextBtn = card.querySelector("[data-next], .next, .arrow-right");

    const imgEl = target.tagName === "IMG" ? target : target.querySelector("img") || document.createElement("img");
    imgEl.loading = "lazy";
    imgEl.decoding = "async";
    imgEl.style.width = "100%";
    imgEl.style.display = "block";

    if (!imgEl.parentElement && target !== card) {
      target.appendChild(imgEl);
    }

    function updateView() {
      const fileName = validImages[index];
      imgEl.alt = fileName;
      imgEl.src = `./${encodeURIComponent(fileName).replace(/%2F/g, "/")}`;

      if (counterEl) {
        if (validImages.length <= 1) {
          counterEl.style.display = "none";
        } else {
          counterEl.style.display = "";
          counterEl.textContent = `${index + 1}/${validImages.length}`;
        }
      }
    }

    imgEl.onerror = () => {
      const nextValid = validImages.findIndex((_, i) => i !== index);
      if (nextValid !== -1) {
        validImages.splice(index, 1);
        index = index % validImages.length;
        updateView();
      } else {
        imgEl.removeAttribute("src");
        hideControls(card);
      }
    };

    if (validImages.length <= 1) {
      hideControls(card);
    } else {
      if (prevBtn) {
        prevBtn.style.display = "";
        prevBtn.onclick = (e) => {
          e.preventDefault();
          index = (index - 1 + validImages.length) % validImages.length;
          updateView();
        };
      }
      if (nextBtn) {
        nextBtn.style.display = "";
        nextBtn.onclick = (e) => {
          e.preventDefault();
          index = (index + 1) % validImages.length;
          updateView();
        };
      }
    }

    updateView();
  }

  async function initGallery() {
    cleanNonGallerySliders();

    try {
      const res = await fetch(`${DATA_URL}?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      const cards = document.querySelectorAll("[data-category], [data-gallery], .collection-card, .category-card");
      cards.forEach((card) => {
        if (card.closest(BLOCKED_CONTAINERS)) {
          hideControls(card);
          return;
        }
        const rawCat =
          card.getAttribute("data-category") ||
          card.getAttribute("data-gallery") ||
          card.textContent ||
          "";
        const key = normalizeCategoryKey(rawCat);
        const list = data[key] || (key === "rings" ? data.rings || data.earrings : null);
        renderCategoryCard(card, list);
      });
    } catch (err) {
      console.warn("Gallery data load skipped:", err);
      cleanNonGallerySliders();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGallery);
  } else {
    initGallery();
  }
})();
