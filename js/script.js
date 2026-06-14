/* =========================================================
   Coffee Shop — interactions, animations & features
   ========================================================= */

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

/* ---------- Mobile menu ---------- */
const navLinks = document.querySelectorAll(".nav-menu .nav-link");
const menuOpenButton = document.querySelector("#menu-open-button");
const menuCloseButton = document.querySelector("#menu-close-button");

menuOpenButton.addEventListener("click", () => {
  document.body.classList.toggle("show-mobile-menu");
});
menuCloseButton.addEventListener("click", () => menuOpenButton.click());
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (document.body.classList.contains("show-mobile-menu")) {
      menuOpenButton.click();
    }
  });
});

/* ---------- Swiper (testimonials) ---------- */
const swiper = new Swiper(".slider-wrapper", {
  loop: true,
  grabCursor: true,
  spaceBetween: 25,
  autoplay: {
    delay: 4000,
    disableOnInteraction: false,
  },
  speed: 700,
  pagination: {
    el: ".swiper-pagination",
    clickable: true,
    dynamicBullets: true,
  },
  navigation: {
    nextEl: ".swiper-button-next",
    prevEl: ".swiper-button-prev",
  },
  breakpoints: {
    0: { slidesPerView: 1 },
    768: { slidesPerView: 2 },
    1024: { slidesPerView: 3 },
  },
});

/* ---------- Preloader ---------- */
window.addEventListener("load", () => {
  const preloader = document.getElementById("preloader");
  if (preloader) {
    setTimeout(() => preloader.classList.add("hidden"), 400);
  }
});

/* ---------- Tag menu & gallery items for staggered reveal ---------- */
document.querySelectorAll(".menu-section .menu-item").forEach((item, i) => {
  item.setAttribute("data-reveal", "up");
  item.setAttribute("data-reveal-delay", String((i % 3) * 120));
});
document.querySelectorAll(".gallery-section .gallery-item").forEach((item, i) => {
  item.setAttribute("data-reveal", "zoom");
  item.setAttribute("data-reveal-delay", String((i % 3) * 100));
});
document.querySelectorAll(".testimonials-section .section-title");

/* ---------- Scroll reveal via IntersectionObserver ---------- */
const revealEls = document.querySelectorAll("[data-reveal]");
if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealEls.forEach((el) => el.classList.add("revealed"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.getAttribute("data-reveal-delay") || 0;
          setTimeout(() => entry.target.classList.add("revealed"), delay);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -50px 0px" }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
}

/* ---------- Header scroll state + scroll progress + back-to-top ---------- */
const header = document.querySelector("header");
const scrollProgress = document.getElementById("scroll-progress");
const backToTop = document.getElementById("back-to-top");

function onScroll() {
  const scrollTop = window.scrollY;
  const docHeight =
    document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

  if (scrollProgress) scrollProgress.style.width = progress + "%";
  if (header) header.classList.toggle("scrolled", scrollTop > 40);
  if (backToTop) backToTop.classList.toggle("show", scrollTop > 500);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

if (backToTop) {
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* ---------- Scroll-spy: highlight active nav link ---------- */
const sections = document.querySelectorAll("main section[id], section[id]");
const navLinkMap = {};
navLinks.forEach((link) => {
  const id = link.getAttribute("href");
  if (id && id.startsWith("#")) navLinkMap[id.slice(1)] = link;
});

if ("IntersectionObserver" in window) {
  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((l) => l.classList.remove("active"));
          if (navLinkMap[id]) navLinkMap[id].classList.add("active");
        }
      });
    },
    { threshold: 0.5, rootMargin: "-80px 0px -40% 0px" }
  );
  sections.forEach((section) => spyObserver.observe(section));
}

/* ---------- Animated counters (stats) ---------- */
function animateCounter(el) {
  const target = parseInt(el.getAttribute("data-count"), 10) || 0;
  if (prefersReducedMotion) {
    el.textContent = target.toLocaleString();
    return;
  }
  const duration = 1800;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    // easeOutCubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.floor(eased * target);
    el.textContent = value.toLocaleString() + (progress === 1 ? "+" : "");
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const counters = document.querySelectorAll(".stat-number[data-count]");
if (counters.length) {
  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  } else {
    counters.forEach(animateCounter);
  }
}

/* ---------- Gallery lightbox ---------- */
const galleryImages = Array.from(
  document.querySelectorAll(".gallery-image")
).map((img) => img.getAttribute("src"));
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxClose = document.getElementById("lightbox-close");
const lightboxPrev = document.getElementById("lightbox-prev");
const lightboxNext = document.getElementById("lightbox-next");
let currentIndex = 0;

function openLightbox(index) {
  currentIndex = index;
  lightboxImage.setAttribute("src", galleryImages[currentIndex]);
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
function showImage(step) {
  currentIndex =
    (currentIndex + step + galleryImages.length) % galleryImages.length;
  lightboxImage.classList.remove("anim");
  // restart entrance animation
  void lightboxImage.offsetWidth;
  lightboxImage.setAttribute("src", galleryImages[currentIndex]);
}

document.querySelectorAll(".gallery-item").forEach((item, index) => {
  item.addEventListener("click", () => openLightbox(index));
});
if (lightbox) {
  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => showImage(-1));
  lightboxNext.addEventListener("click", () => showImage(1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showImage(-1);
    if (e.key === "ArrowRight") showImage(1);
  });
}

/* ---------- Toast notifications ---------- */
function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  const icon = type === "success" ? "fa-circle-check" : "fa-circle-info";
  toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("show"));
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}

/* ---------- Form handling (contact + newsletter) ---------- */
const contactForm = document.querySelector(".contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    showToast("Thanks! Your message has been sent.");
    contactForm.reset();
  });
}

const newsletterForm = document.getElementById("newsletter-form");
if (newsletterForm) {
  newsletterForm.addEventListener("submit", (e) => {
    e.preventDefault();
    showToast("You're subscribed to our Coffee Club! ☕");
    newsletterForm.reset();
  });
}
