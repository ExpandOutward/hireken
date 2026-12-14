(() => {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    els.forEach((e) => e.classList.add("in")); return;
  }
  document.documentElement.classList.add("js-reveal");
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach((e) => io.observe(e));
  const header = document.querySelector(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", scrollY > 20);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
})();

(() => {
  const root = document.querySelector("#examples .examples");
  if (!root) return;
  const scroller = root.querySelector(".examples__scroller");
  const prev = root.querySelector(".examples__arrow--prev");
  const next = root.querySelector(".examples__arrow--next");
  if (!scroller || !prev || !next) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  const metrics = () => {
    const card = scroller.querySelector(":scope > .card");
    const cards = scroller.querySelectorAll(":scope > .card").length;
    const gap = parseFloat(getComputedStyle(scroller).columnGap) || 0;
    const cardWidth = card ? card.getBoundingClientRect().width : scroller.clientWidth;
    const step = cardWidth + gap;
    const visible = step > 0 ? Math.max(1, Math.round((scroller.clientWidth + gap) / step)) : 1;
    return { step, maxIndex: Math.max(0, cards - visible) };
  };

  const update = () => {
    const { step, maxIndex } = metrics();
    const fits = maxIndex === 0;
    const index = step > 0 ? Math.round(scroller.scrollLeft / step) : 0;
    const atStart = scroller.scrollLeft <= 2;
    const atEnd = scroller.scrollLeft >= scroller.scrollWidth - scroller.clientWidth - 2;
    prev.hidden = next.hidden = fits;
    prev.disabled = fits || atStart;
    next.disabled = fits || atEnd || index >= maxIndex;
  };

  const scrollToLeft = (left, smooth) => {
    const behavior = smooth ? "smooth" : "instant";
    try {
      scroller.scrollTo({ left, behavior });
    } catch {
      scroller.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
    }
  };

  const go = (direction) => {
    const { step, maxIndex } = metrics();
    if (step <= 0 || maxIndex === 0) return;
    const index = Math.max(0, Math.min(maxIndex, Math.round(scroller.scrollLeft / step) + direction));
    scrollToLeft(index * step, !motion.matches);
  };

  prev.addEventListener("click", () => go(-1));
  next.addEventListener("click", () => go(1));
  const showCard = (card) => {
    const cardBox = card.getBoundingClientRect();
    const box = scroller.getBoundingClientRect();
    if (cardBox.left >= box.left - 2 && cardBox.right <= box.right + 2) return;
    const { step, maxIndex } = metrics();
    if (step <= 0) return;
    const origin = scroller.getBoundingClientRect().left - scroller.scrollLeft;
    const cardLeft = card.getBoundingClientRect().left - origin;
    scrollToLeft(Math.max(0, Math.min(maxIndex * step, cardLeft)), false);
  };
  scroller.addEventListener("focusin", (event) => {
    const card = event.target.closest(".card");
    if (!card || !scroller.contains(card)) return;
    showCard(card);
    requestAnimationFrame(() => showCard(card));
  });
  scroller.addEventListener("scroll", update, { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(update).observe(scroller);
  else addEventListener("resize", update);
  update();

  const revealCards = () => root.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
  if ("IntersectionObserver" in window && !motion.matches) {
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      revealCards();
      io.disconnect();
    }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(root);
  } else {
    revealCards();
  }
})();
