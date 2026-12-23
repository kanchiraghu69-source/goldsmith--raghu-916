(() => {
  const data = {
    bridal: { img: "bridalSliderImg", cnt: "bridalCounter", label: "Bridal Jewellery", list: ["IMG-20250622-WA0013.jpg","IMG-20250622-WA0009.jpg","IMG-20250622-WA0010.jpg","IMG-20250622-WA0011.jpg","IMG-20250622-WA0012.jpg","IMG-20250630-WA0011.jpg","IMG-20250630-WA0014.jpg","IMG-20250630-WA0015.jpg","IMG-20250630-WA0023.jpg","IMG-20250630-WA0029.jpg","IMG-20250630-WA0030.jpg","IMG-20261222-WA0044.jpg","IMG-20261222-WA0045.jpg","IMG-20261222-WA0046.jpg","IMG-20261222-WA0047.jpg"], i: 0 },
    chains: { img: "chainsSliderImg", cnt: "chainsCounter", label: "Chains & Thaali", list: ["IMG-20250227-WA0006.jpg","IMG-20250128-WA0080.jpg","IMG-20250128-WA0090.jpg","IMG-20250823-WA0011.jpg","IMG-20250823-WA0013.jpg","IMG-20250823-WA0017.jpg","IMG-20250823-WA0019.jpg","IMG-20260120-WA0011.jpg","IMG-20260120-WA0012.jpg","IMG-20260120-WA0015.jpg","IMG-20260120-WA0017.jpg","IMG-20261222-WA0049.jpg","IMG-20261222-WA0050.jpg","IMG-20261222-WA0051.jpg","IMG-20261222-WA0052.jpg","IMG-20261222-WA0053.jpg"], i: 0 },
    bangles: { img: "banglesSliderImg", cnt: "banglesCounter", label: "Bangles & Kadas", list: ["IMG-20261222-WA0034.jpg","IMG-20260120-WA0019.jpg","IMG-20260120-WA0020.jpg","IMG-20260120-WA0022.jpg","IMG-20260319-WA0059.jpg","IMG-20260408-WA0014.jpg","IMG-20261222-WA0033.jpg","IMG-20261222-WA0035.jpg","IMG-20261222-WA0036.jpg","IMG-20261222-WA0037.jpg","IMG-20261222-WA0038.jpg","IMG-20261222-WA0040.jpg","IMG-20261222-WA0041.jpg","IMG-20261222-WA0042.jpg","IMG-20261222-WA0043.jpg","IMG-20261222-WA0054.jpg","IMG-20261222-WA0055.jpg","IMG-20261222-WA0056.jpg","IMG-20261222-WA0057.jpg","IMG-20261222-WA0058.jpg","IMG-20261222-WA0059.jpg"], i: 0 }
  };
  let cur = "bridal";
  const render = (k) => {
    const g = data[k]; if (!g) return;
    const src = g.list[g.i], img = document.getElementById(g.img), cnt = document.getElementById(g.cnt);
    if (img) { img.onerror = () => { img.onerror = null; img.src = g.list[0]; }; img.src = src; }
    if (cnt) cnt.textContent = `${g.i + 1} / ${g.list.length}`;
    const lb = document.getElementById("lightbox");
    if (lb && lb.classList.contains("open") && cur === k) {
      const li = document.getElementById("lightboxImg"), lc = document.getElementById("lightboxCounter"), lw = document.getElementById("lightboxWa");
      if (li) li.src = src;
      if (lc) lc.textContent = `${g.label} — ${g.i + 1} / ${g.list.length}`;
      if (lw) lw.href = `https://wa.me/919949323323?text=${encodeURIComponent(`Hi Raghu, I am interested in ${g.label} Design #${g.i + 1} (${src}).`)}`;
    }
  };
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    const f = btn.dataset.filter || "all";
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
    document.querySelectorAll("#catalogGrid .card").forEach((c) => { c.style.display = (f === "all" || c.dataset.cat === f) ? "flex" : "none"; });
  });
  window.nextSlide = (k) => { if (data[k]) { data[k].i = (data[k].i + 1) % data[k].list.length; render(k); } };
  window.prevSlide = (k) => { if (data[k]) { data[k].i = (data[k].i - 1 + data[k].list.length) % data[k].list.length; render(k); } };
  window.openLightbox = (k) => { if (!data[k]) return; cur = k; const lb = document.getElementById("lightbox"); if (lb) { lb.classList.add("open"); document.body.style.overflow = "hidden"; render(k); } };
  window.closeLightbox = (e) => { if (e) e.stopPropagation(); const lb = document.getElementById("lightbox"); if (lb) { lb.classList.remove("open"); document.body.style.overflow = ""; } };
  Object.keys(data).forEach(render);
})();
