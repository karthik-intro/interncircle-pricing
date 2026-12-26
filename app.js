// Project 03: Responsive Product Pricing Cards
// Reads all prices from HTML data-monthly / data-yearly attributes (no hardcoded duplicate prices)

const buttons = {
  monthly: document.getElementById("monthly"),
  yearly: document.getElementById("yearly"),
};

const billingToggle = document.querySelector(".billing-toggle");
const prices = document.querySelectorAll(".price");
const units = document.querySelectorAll(".unit");
const savingsLines = document.querySelectorAll(".savings-line");
const cards = document.querySelectorAll(".card");
const miniBuddy = document.getElementById("mini-buddy");
const buddyNote = document.getElementById("buddy-note");
const confettiLayer = document.getElementById("confetti-layer");

const modal = document.getElementById("plan-modal");
const modalTitle = document.getElementById("modal-title");
const modalSummary = document.getElementById("modal-summary");
const closeModalBtn = document.getElementById("close-modal");

let activePeriod = "monthly";
let lastFocusedEl = null;

function setBuddy(mood, text) {
  miniBuddy.className = `mini-buddy mood-${mood}`;
  buddyNote.textContent = text;
}

function launchConfetti(originEl) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = originEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const colors = ["#10b981", "#34d399", "#f59e0b", "#38bdf8", "#f97316", "#0f172a"];

  for (let i = 0; i < 20; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    const angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.35;
    const dist = 48 + Math.random() * 75;
    piece.style.left = `${cx}px`;
    piece.style.top = `${cy}px`;
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.setProperty("--tx", `${(Math.cos(angle) * dist).toFixed(1)}px`);
    piece.style.setProperty("--ty", `${(Math.sin(angle) * dist - 20).toFixed(1)}px`);
    piece.style.setProperty("--rot", `${(Math.random() * 480 - 240).toFixed(0)}deg`);
    confettiLayer.append(piece);
    setTimeout(() => piece.remove(), 920);
  }
}

function setPeriod(period, animate = true) {
  activePeriod = period;
  const isYearly = period === "yearly";

  billingToggle.classList.toggle("is-yearly", isYearly);

  prices.forEach((p, idx) => {
    const nextValue = p.dataset[period];
    if (animate) {
      p.classList.add("is-flipping");
      setTimeout(() => {
        p.textContent = nextValue;
        p.classList.remove("is-flipping");
      }, 110);
    } else {
      p.textContent = nextValue;
    }

    const line = savingsLines[idx];
    if (line) {
      line.textContent = isYearly ? p.dataset.savings : "Billed monthly";
      line.classList.toggle("is-saving", isYearly);
    }
  });

  units.forEach((u) => {
    u.textContent = isYearly ? "per year" : "per month";
  });

  Object.keys(buttons).forEach((key) => {
    const selected = key === period;
    buttons[key].setAttribute("aria-pressed", String(selected));
    buttons[key].classList.toggle("active", selected);
  });

  if (isYearly) {
    setBuddy("yearly", "Smart choice! You're saving 20% with yearly billing!");
    if (animate) launchConfetti(miniBuddy);
  } else {
    setBuddy("monthly", "Flexible monthly billing — switch anytime!");
  }
}

buttons.monthly.addEventListener("click", () => {
  if (activePeriod !== "monthly") setPeriod("monthly", true);
});

buttons.yearly.addEventListener("click", () => {
  if (activePeriod !== "yearly") setPeriod("yearly", true);
});

// Tiny buddy reacts when hovering over each pricing card
cards.forEach((card) => {
  const planName = card.dataset.plan;
  const mood = card.dataset.mood;

  card.addEventListener("mouseenter", () => {
    if (planName === "Starter") {
      setBuddy("starter", "Starter is super lightweight—ideal for solo launches!");
    } else if (planName === "Pro") {
      setBuddy("yearly", "Pro is our Most Popular pick—best balance of power & price!");
    } else if (planName === "Team") {
      setBuddy("team", "Team unlocks 15 seats, SSO & dedicated edge speed!");
    }
  });

  card.addEventListener("mouseleave", () => {
    if (activePeriod === "yearly") {
      setBuddy("yearly", "Smart choice! You're saving 20% with yearly billing!");
    } else {
      setBuddy("monthly", "Flexible monthly billing — switch anytime!");
    }
  });

  // Plan CTA click opens accessible confirmation modal
  const ctaBtn = card.querySelector(".cta-btn");
  if (ctaBtn) {
    ctaBtn.addEventListener("click", () => {
      const priceEl = card.querySelector(".price");
      const currentPrice = priceEl ? priceEl.dataset[activePeriod] : "";
      const cycleText = activePeriod === "yearly" ? "per year (20% off)" : "per month";

      lastFocusedEl = ctaBtn;
      modalTitle.textContent = `Congratulations! ${planName} Selected`;
      modalSummary.textContent = `You selected the ${planName} plan at ₹${currentPrice} ${cycleText}. This is a demo SaaS pricing component built for InternCircle Project 03.`;
      modal.hidden = false;
      launchConfetti(ctaBtn);
      closeModalBtn.focus();
    });
  }
});

function closeModal() {
  modal.hidden = true;
  if (lastFocusedEl) lastFocusedEl.focus();
}

closeModalBtn.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.hidden) closeModal();
});

// Initialize default Monthly view
setPeriod("monthly", false);
