// ===== CONFIG =====

// Your Google Apps Script Web App URL
const FUND_API_URL =
  "https://script.google.com/macros/s/AKfycbxiserc37nEsqKTMPJNtTcPoL0hH7wBfufgqJe0U1KtmEY6jIXN7a_C3baiQbAwP5ie/exec";

// Default fallback values (used if API fails)
let goalAmount = 850000;      // ₹8,50,000
let currentRaised = 400000;   // ₹4,00,000
let supporters = 6;           // 6+ supporters

// Format amount as Indian rupees
function formatINR(amount) {
  return "₹" + amount.toLocaleString("en-IN");
}

// Update UI
function renderProgress() {
  const percent = goalAmount > 0
    ? Math.min(100, Math.round((currentRaised / goalAmount) * 100))
    : 0;

  const remaining = Math.max(0, goalAmount - currentRaised);

  // Hero stats
  const goalEl = document.getElementById("goalAmount");
  const raisedEl = document.getElementById("raisedAmount");
  const supportersEl = document.getElementById("supportersCount");

  if (goalEl) goalEl.textContent = formatINR(goalAmount);
  if (raisedEl) raisedEl.textContent = formatINR(currentRaised);
  if (supportersEl) supportersEl.textContent = supporters + "+";

  // Right panel labels
  const progressPercentLabel = document.getElementById("progressPercentLabel");
  const percentText = document.getElementById("percentText");
  const raisedLabel = document.getElementById("raisedLabel");
  const goalLabel = document.getElementById("goalLabel");
  const remainingTextEl = document.getElementById("remainingText");
  const fill = document.getElementById("progressFill");

  if (progressPercentLabel) {
    progressPercentLabel.textContent = percent + "% FUNDED";
  }
  if (percentText) percentText.textContent = percent + "%";
  if (raisedLabel) raisedLabel.textContent = formatINR(currentRaised);
  if (goalLabel) goalLabel.textContent = formatINR(goalAmount);
  if (remainingTextEl) {
    remainingTextEl.textContent = "Remaining: " + formatINR(remaining);
  }
  if (fill) {
    fill.style.width = percent + "%";
  }
}

// Fetch data from Google Sheet API
async function fetchFundData() {
  if (!FUND_API_URL) {
    renderProgress();
    return;
  }

  try {
    const res = await fetch(FUND_API_URL);
    if (!res.ok) throw new Error("Network error " + res.status);
    const data = await res.json();

    if (data.goalAmount) goalAmount = Number(data.goalAmount) || goalAmount;
    if (data.raisedAmount) currentRaised = Number(data.raisedAmount) || currentRaised;
    if (data.supporters) supporters = Number(data.supporters) || supporters;

    renderProgress();
  } catch (err) {
    console.error("Error fetching fund data, using fallback:", err);
    renderProgress();
  }
}

// Smooth scroll for nav & buttons
function setupSmoothScroll() {
  const scrollButtons = document.querySelectorAll("[data-scroll]");
  scrollButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-scroll");
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  anchorLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (href && href.startsWith("#") && href.length > 1) {
        const targetEl = document.querySelector(href);
        if (targetEl) {
          e.preventDefault();
          targetEl.scrollIntoView({ behavior: "smooth" });
          closeMobileNav();
        }
      }
    });
  });
}

// Mobile nav toggle
let navToggle;
let navLinks;

function closeMobileNav() {
  if (navLinks && navLinks.classList.contains("open")) {
    navLinks.classList.remove("open");
  }
}

function setupNavToggle() {
  navToggle = document.getElementById("navToggle");
  navLinks = document.getElementById("navLinks");
  if (!navToggle || !navLinks) return;

  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });

  document.addEventListener("click", (e) => {
    const isClickInside =
      navLinks.contains(e.target) || navToggle.contains(e.target);
    if (!isClickInside) {
      closeMobileNav();
    }
  });
}

// Scroll-to-top button
function setupScrollTop() {
  const btn = document.getElementById("scrollTopBtn");
  if (!btn) return;

  window.addEventListener("scroll", () => {
    if (window.scrollY > 300) {
      btn.classList.add("visible");
    } else {
      btn.classList.remove("visible");
    }
  });

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* =============== GALLERY LIGHTBOX =============== */

function setupGalleryLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImage");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxBackdrop = document.getElementById("lightboxBackdrop");

  if (!lightbox || !lightboxImg) return;

  const galleryCards = document.querySelectorAll(".gallery-card");

  galleryCards.forEach((card) => {
    card.addEventListener("click", () => {
      const img = card.querySelector("img");
      if (!img) return;

      const captionEl = card.querySelector(".gallery-caption");

      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt || "";
      if (captionEl) {
        lightboxCaption.textContent = captionEl.textContent.trim();
      } else {
        lightboxCaption.textContent = "";
      }

      lightbox.classList.add("open");
    });
  });

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightboxImg.src = "";
    lightboxCaption.textContent = "";
  }

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightboxBackdrop) {
    lightboxBackdrop.addEventListener("click", closeLightbox);
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.classList.contains("open")) {
      closeLightbox();
    }
  });
}

/* =============== INIT =============== */

document.addEventListener("DOMContentLoaded", () => {
  setupSmoothScroll();
  setupNavToggle();
  setupScrollTop();
  setupGalleryLightbox();

  fetchFundData();
  setInterval(fetchFundData, 30000); // refresh every 30s
});
