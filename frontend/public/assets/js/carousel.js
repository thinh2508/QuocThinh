// /assets/js/carousel.js
export function initCarousel(root = document, { interval = 5000, mode } = {}) {
  const wrap = root.querySelector(".banner-carousel");
  if (!wrap) return;

  const track = wrap.querySelector(".carousel-track");
  const slides = Array.from(
    wrap.querySelectorAll(".carousel-img, .full-width-img")
  );
  const dots = Array.from(wrap.querySelectorAll(".carousel-dots .dot"));
  const prev = wrap.querySelector(".carousel-btn.prev");
  const next = wrap.querySelector(".carousel-btn.next");

  if (!slides.length) return;

  // Nếu CSS đang để ảnh position:absolute (fade), thì ưu tiên fade.
  const firstPos = getComputedStyle(slides[0]).position;
  const isFade =
    mode === "fade" ||
    wrap.classList.contains("-fade") ||
    firstPos === "absolute";

  // Slide-mode: track là flex, mỗi slide chiếm 100%
  if (!isFade && track) {
    track.style.display = "flex";
    track.style.transition = "transform 0.5s ease-in-out";
    slides.forEach((s) => (s.style.flex = "0 0 100%"));
  }

  let idx = 0;
  let timer = null;
  let slideW = 0;

  const measure = () => {
    slideW = wrap.clientWidth || 0;
  };

  const apply = () => {
    if (isFade) {
      slides.forEach((s, k) => s.classList.toggle("active", k === idx));
    } else if (track) {
      track.style.transform = `translateX(${-idx * slideW}px)`;
    }
    dots.forEach((d, k) => d.classList.toggle("active", k === idx));
  };

  const go = (i) => {
    idx = (i + slides.length) % slides.length;
    apply();
  };

  const start = () => {
    stop();
    timer = setInterval(() => go(idx + 1), interval);
  };
  const stop = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  prev?.addEventListener("click", () => {
    go(idx - 1);
    start();
  });
  next?.addEventListener("click", () => {
    go(idx + 1);
    start();
  });
  dots.forEach((d, i) =>
    d.addEventListener("click", () => {
      go(i);
      start();
    })
  );

  wrap.addEventListener("mouseenter", stop);
  wrap.addEventListener("mouseleave", start);

  window.addEventListener(
    "resize",
    () => {
      measure();
      apply();
    },
    { passive: true }
  );

  measure();
  go(0);
  start();
}
