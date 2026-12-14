/* ===================== DATA ===================== */
const BOTS = [
  {
    name: "AlgoEdge Scalper",
    desc: "High-frequency scalping EA for EUR/USD & GBP/USD. Trades M5, exits fast, minimal overnight risk.",
    image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?q=80&w=600&auto=format&fit=crop",
    icon: "fa-bolt",
    platform: "MT4 / MT5",
    pairs: "EURUSD, GBPUSD",
    price: 10,
    tag: "Best Seller",
    featured: true,
  },
  {
    name: "AlgoEdge Trend",
    desc: "Swing trend-following bot for H1 & H4. Rides momentum with tight trailing stops.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=600&auto=format&fit=crop",
    icon: "fa-arrow-trend-up",
    platform: "MT4 / MT5",
    pairs: "XAUUSD, US30",
    price: 15,
    tag: "",
    featured: false,
  },
  {
    name: "AlgoEdge Grid",
    desc: "Controlled grid EA with drawdown protection. Best for ranging pairs like AUD/CAD.",
    image: "https://images.unsplash.com/photo-1535320903710-d993d3d77d29?q=80&w=600&auto=format&fit=crop",
    icon: "fa-table-cells-large",
    platform: "MT4",
    pairs: "AUDCAD, NZDCAD",
    price: 12,
    tag: "",
    featured: false,
  },
  {
    name: "AlgoEdge News",
    desc: "Fires trades around high-impact news releases with sub-second execution. Requires low-latency VPS.",
    image: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?q=80&w=600&auto=format&fit=crop",
    icon: "fa-newspaper",
    platform: "MT5",
    pairs: "All majors",
    price: 24,
    tag: "Advanced",
    featured: false,
  },
  {
    name: "AlgoEdge Gold",
    desc: "Dedicated XAU/USD EA tuned for gold's volatility. Aggressive but guarded by daily loss cap.",
    image: "https://images.unsplash.com/photo-1610375461246-83df859d849d?q=80&w=600&auto=format&fit=crop",
    icon: "fa-coins",
    platform: "MT4 / MT5",
    pairs: "XAUUSD",
    price: 17,
    tag: "Popular",
    featured: false,
  },
  {
    name: "AlgoEdge Bundle",
    desc: "All five EAs in one package. Diversify across strategies and get free lifetime updates.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=600&auto=format&fit=crop",
    icon: "fa-box-open",
    platform: "MT4 / MT5",
    pairs: "Multi",
    price: 34,
    tag: "Save 40%",
    featured: true,
  },
];

const FAQS = [
  {
    q: "Do I need coding skills to use these bots?",
    a: "No. Installation is drag-and-drop into MT4/MT5. You paste your license key and the bot handles the rest. A full setup guide is included with every purchase.",
  },
  {
    q: "Are the bots profitable?",
    a: "No one can guarantee profits in Forex — anyone who promises that is lying. Our bots are built on tested strategies with strict risk controls, but trading always carries a risk of loss.",
  },
  {
    q: "Can I share my license with a friend?",
    a: "No. Each license is bound to one MT4/MT5 account number. Attempting to share it will automatically deactivate the key.",
  },
  {
    q: "Do you offer refunds?",
    a: "Yes — a 7-day refund window if the bot doesn't run on your setup. Refunds are not given for trading losses, only for verified technical failures.",
  },
  {
    q: "Do I need a VPS?",
    a: "Highly recommended. A VPS keeps the bot running 24/5 without interruptions from your PC sleeping or losing internet. We can recommend trusted VPS providers.",
  },
  {
    q: "Which pairs and timeframes work best?",
    a: "Each bot is tuned for specific pairs (listed on its card). Running it on the recommended pair and timeframe gives the best results. Using it elsewhere is possible but not optimized.",
  },
];

/* ===================== RENDER BOTS ===================== */
function renderBots() {
  const grid = document.getElementById("botsGrid");
  if (!grid) return;

  grid.innerHTML = BOTS.map((bot) => `
    <article class="bot-card ${bot.featured ? "featured" : ""}">
      ${bot.tag ? `<span class="bot-tag">${bot.tag}</span>` : ""}
      
      <div class="bot-image-wrapper">
        <img src="${bot.image}" alt="${bot.name} Chart" class="bot-image">
        <div class="bot-image-overlay">
           <i class="fa-solid fa-chart-line"></i> Live Chart Preview
        </div>
      </div>

      <h3>${bot.name}</h3>
      <p class="bot-desc">${bot.desc}</p>
      <div class="bot-meta">
        <span><i class="fa-solid fa-desktop"></i> ${bot.platform}</span>
        <span><i class="fa-solid fa-coins"></i> ${bot.pairs}</span>
      </div>
      <div class="bot-footer">
        <div class="bot-price">$${bot.price}<small>one-time</small></div>
        <button class="btn btn-primary buy-btn" data-bot="${bot.name}" data-price="${bot.price}">
          Buy Now <i class="fa-solid fa-arrow-right"></i>
        </button>
      </div>
    </article>
  `).join("");

  grid.querySelectorAll(".buy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      openPaymentModal(btn.dataset.bot, btn.dataset.price);
    });
  });
}

/* ===================== RENDER FAQ ===================== */
function renderFAQ() {
  const list = document.getElementById("faqList");
  if (!list) return;

  list.innerHTML = FAQS.map((item) => `
    <div class="faq-item">
      <button class="faq-q" type="button">
        <span>${item.q}</span>
        <i class="fa-solid fa-chevron-down"></i>
      </button>
      <div class="faq-a">
        <p>${item.a}</p>
      </div>
    </div>
  `).join("");

  list.querySelectorAll(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.parentElement;
      const answer = item.querySelector(".faq-a");
      const isOpen = item.classList.contains("open");

      list.querySelectorAll(".faq-item").forEach((el) => {
        el.classList.remove("open");
        el.querySelector(".faq-a").style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add("open");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });
}

/* ===================== NAVBAR (UPDATED SCROLL LOGIC) ===================== */
function initNavbar() {
  const topHeader = document.getElementById("top-header");
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");

  window.addEventListener("scroll", () => {
    // Toggle 'scrolled' on the top-header instead of navbar
    topHeader.classList.toggle("scrolled", window.scrollY > 40);
  });

  if (hamburger && navLinks) {
    hamburger.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
    navLinks.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => navLinks.classList.remove("open"))
    );
  }
}

/* ===================== ACTIVE NAV LINK ===================== */
function initActiveNav() {
  const links = document.querySelectorAll('.nav-links a[href^="#"]');
  if (!links.length) return;

  links.forEach((link) => {
    link.addEventListener('click', () => {
      links.forEach((l) => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  const sections = [...links]
    .map((l) => document.querySelector(l.getAttribute('href')))
    .filter(Boolean);

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY + 120;
    let current = sections[0];

    sections.forEach((sec) => {
      if (sec.offsetTop <= scrollY) current = sec;
    });

    links.forEach((l) => {
      l.classList.toggle('active', l.getAttribute('href') === `#${current.id}`);
    });
  });
}

/* ===================== COUNT-UP STATS ===================== */
function initCounters() {
  const counters = document.querySelectorAll("[data-count]");
  if (!counters.length) return;

  const animate = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const duration = 1600;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const value = Math.floor(progress * target);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((c) => observer.observe(c));
}

/* ===================== SPARKLINES ===================== */
function initSparklines() {
  document.querySelectorAll(".sparkline").forEach((el) => {
    const points = (el.dataset.points || "")
      .split(",")
      .map((n) => parseFloat(n));
    if (!points.length) return;

    const max = Math.max(...points);
    const min = Math.min(...points);
    const range = max - min || 1;
    const w = 100;
    const h = 46;
    const stepX = w / (points.length - 1);

    const path = points
      .map((p, i) => {
        const x = (i * stepX).toFixed(2);
        const y = (h - ((p - min) / range) * (h - 8) - 4).toFixed(2);
        return `${i === 0 ? "M" : "L"}${x},${y}`;
      })
      .join(" ");

    el.innerHTML = `
      <svg viewBox="0 0 100 46" preserveAspectRatio="none" width="100%" height="100%">
        <path d="${path}" fill="none" stroke="#00d97e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        <path d="${path} L100,46 L0,46 Z" fill="rgba(0,217,126,0.12)" stroke="none" />
      </svg>
    `;
  });
}

/* ===================== CONTACT FORM (Formspree) ===================== */
function initContactForm() {
  const form = document.getElementById("contactForm");
  const note = document.getElementById("formNote");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const formData = new FormData(form);
    const submitBtn = form.querySelector('button[type="submit"]');
    
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.innerHTML = "Sending...";
    submitBtn.disabled = true;

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        note.style.color = "var(--primary)";
        note.textContent = "Message sent successfully! We'll reply within 24 hours.";
        form.reset();
      } else {
        note.style.color = "var(--danger)";
        note.textContent = "Oops! There was a problem sending your message.";
      }
    } catch (error) {
      note.style.color = "var(--danger)";
      note.textContent = "Network error. Please try again.";
    } finally {
      submitBtn.innerHTML = originalBtnText;
      submitBtn.disabled = false;
      setTimeout(() => { note.textContent = ""; }, 5000);
    }
  });
}

/* ===================== PAYMENT MODAL LOGIC ===================== */
function openPaymentModal(botName, botPrice) {
  const modal = document.getElementById("paymentModal");
  
  document.getElementById("modalBotName").textContent = botName;
  document.getElementById("modalBotPrice").textContent = `$${botPrice}`;
  document.getElementById("mpesaInstructions").style.display = "none";
  
  document.getElementById("mpesaAmountText").textContent = `$${botPrice}`;

  const paypalBtn = document.getElementById("paypalBtn");
  paypalBtn.href = `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=lilacflame47@gmail.com&item_name=${encodeURIComponent(botName)}&amount=${botPrice}&currency_code=USD`;

  modal.classList.add("active");
}

function initPaymentModal() {
  const modal = document.getElementById("paymentModal");
  const closeBtn = document.getElementById("closeModal");
  const mpesaBtn = document.getElementById("mpesaBtn");
  const mpesaInstructions = document.getElementById("mpesaInstructions");

  closeBtn.addEventListener("click", () => {
    modal.classList.remove("active");
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("active");
  });

  mpesaBtn.addEventListener("click", () => {
    if (mpesaInstructions.style.display === "none" || mpesaInstructions.style.display === "") {
      mpesaInstructions.style.display = "block";
    } else {
      mpesaInstructions.style.display = "none";
    }
  });
}

/* ===================== LEGAL MODALS ===================== */
function openLegal(type) {
  const modal = document.getElementById(`${type}Modal`);
  if (modal) modal.classList.add("active");
}

function closeLegal(type) {
  const modal = document.getElementById(`${type}Modal`);
  if (modal) modal.classList.remove("active");
}

/* ===================== INITIALIZATION ===================== */
document.addEventListener("DOMContentLoaded", () => {
  renderBots();
  renderFAQ();
  initNavbar();
  initActiveNav();
  initCounters();
  initSparklines();
  initContactForm();
  initPaymentModal();
});
/* ===================== SCROLL TO TOP & ANIMATIONS ===================== */
function initScrollFeatures() {
  const scrollTopBtn = document.getElementById("scrollTopBtn");
  
  // Scroll to Top logic
  window.addEventListener("scroll", () => {
    if (window.scrollY > 500) {
      scrollTopBtn.classList.add("active");
    } else {
      scrollTopBtn.classList.remove("active");
    }
  });

  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Fade-in animations on scroll
  const reveals = document.querySelectorAll(".reveal");
  
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          revealObserver.unobserve(entry.target); // Only animate once
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
  );

  reveals.forEach((el) => revealObserver.observe(el));
}

/* ===================== INITIALIZATION ===================== */
document.addEventListener("DOMContentLoaded", () => {
  renderBots();
  renderFAQ();
  initNavbar();
  initActiveNav();
  initCounters();
  initSparklines();
  initContactForm();
  initPaymentModal();
  initScrollFeatures(); // 👈 Added the new function here
});
/* ===================== INITIALIZATION ===================== */
document.addEventListener("DOMContentLoaded", () => {
  // Only run functions if the elements exist on the current page
  if (document.getElementById("botsGrid")) renderBots();
  if (document.getElementById("faqList")) renderFAQ();
  if (document.getElementById("navbar")) initNavbar();
  if (document.querySelector('.nav-links a[href^="#"]')) initActiveNav();
  if (document.querySelectorAll("[data-count]").length) initCounters();
  if (document.querySelectorAll(".sparkline").length) initSparklines();
  if (document.getElementById("contactForm")) initContactForm();
  if (document.getElementById("paymentModal")) initPaymentModal();
  if (document.getElementById("scrollTopBtn")) initScrollFeatures();
});