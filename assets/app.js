const fallbackSite = {
  activities: [
    { title: "Camping", text: "Weekend campouts and outdoor skills." },
    { title: "Hiking", text: "Trails, map skills, and backpacking basics." },
    { title: "Leadership", text: "Youth led planning with adult guidance." },
    { title: "Service", text: "Helping the community and caring for places." }
  ],
  leaders: [
    { role: "Scoutmaster", name: "Mr. Jerry Hilbish", note: "Confirm public listing before launch." }
  ]
};

const fallbackAnnouncements = {
  items: [
    {
      date: "2026-12-30",
      title: "Prototype ready for leader review",
      body: "Leaders can edit announcements in the admin editor."
    }
  ]
};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function loadJson(path, fallback) {
  try {
    const response = await fetch(path, { cache: "no-store" });
    if (!response.ok) throw new Error(`Could not load ${path}`);
    return await response.json();
  } catch {
    return fallback;
  }
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

function renderSite(site) {
  document.querySelectorAll("[data-site]").forEach((element) => {
    const key = element.dataset.site;
    if (site[key]) element.textContent = site[key];
  });

  const activities = document.querySelector("[data-activities]");
  if (activities) {
    activities.innerHTML = (site.activities || []).map((item) => `
      <article class="activity" data-title="${escapeHtml(item.title)}">
        <strong>${escapeHtml(item.title)}</strong>
        <span>${escapeHtml(item.text)}</span>
      </article>
    `).join("");
  }

  const leaders = document.querySelector("[data-leaders]");
  if (leaders) {
    leaders.innerHTML = (site.leaders || []).map((leader) => `
      <article class="leader">
        <span>${escapeHtml(leader.role)}</span>
        <strong>${escapeHtml(leader.name)}</strong>
        <p>${escapeHtml(leader.note)}</p>
      </article>
    `).join("");
  }
}

function renderCards(selector, items, emptyText) {
  const container = document.querySelector(selector);
  if (!container) return;
  if (!items.length) {
    container.innerHTML = `<div class="empty-state">${escapeHtml(emptyText)}</div>`;
    return;
  }
  container.innerHTML = items.map((item) => `
    <article class="card">
      ${item.date ? `<time datetime="${escapeHtml(item.date)}">${escapeHtml(formatDate(item.date))}</time>` : ""}
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.body || item.details || "")}</p>
      ${item.location ? `<p><strong>Where:</strong> ${escapeHtml(item.location)}</p>` : ""}
    </article>
  `).join("");
}

async function init() {
  const [site, announcements, events] = await Promise.all([
    loadJson("content/site.json", fallbackSite),
    loadJson("content/announcements.json", fallbackAnnouncements),
    loadJson("content/events.json", { items: [] })
  ]);

  renderSite(site);
  renderCards("[data-announcements]", announcements.items || [], "No announcements yet.");
  renderCards("[data-events]", events.items || [], "No public events listed yet. Leaders can add the next meeting or campout in the editor.");

  initInteractive();

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();

  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }
}

const adventureCategories = {
  water: ["Canoeing", "Kayaking", "Sailing", "Great outdoors"],
  trail: ["Great outdoors", "Camping", "High adventure", "Hiking", "Backpacking", "Climbing", "Horseback riding", "Campfires"],
  team: ["Leadership", "Games and teamwork", "Service", "Lifetime friends", "Campfires"]
};

const timelineStories = {
  "1949": {
    year: "1949",
    title: "Troop 91 begins in Columbia",
    body: "The troop was established in 1949. Generations of Scouts have learned outdoor skills, leadership, service, and friendship under the same troop number."
  },
  "2019": {
    year: "2019",
    title: "Girls welcomed to the adventure",
    body: "The old Troop 91 page celebrated welcoming girls since 2019, with the Scout Me In invitation front and center."
  },
  today: {
    year: "Today",
    title: "One troop, one clear front door",
    body: "This prototype brings the old .com invitation and the .org history into one modern home, with leader editing for announcements, events, activities, and contacts."
  },
  visit: {
    year: "Your visit",
    title: "Come see the troop in action",
    body: "Start with a visit to Seven Oaks Presbyterian Church. Leaders will confirm the meeting day and time, then help your family learn registration, uniforms, costs, campouts, and next steps."
  }
};

function initInteractive() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const progress = document.querySelector("[data-progress]");
  const backTop = document.querySelector("[data-back-top]");
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    if (progress) progress.style.width = `${Math.min(100, ratio * 100)}%`;
    if (backTop) backTop.classList.toggle("show", window.scrollY > 700);
  };
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();
  backTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }));

  const rotating = document.querySelector("[data-rotating]");
  const words = ["Camping", "Canoeing", "Hiking", "Climbing", "Sailing", "Leadership", "Campfires", "Friendship"];
  let wordIndex = 0;
  if (rotating && !reducedMotion) {
    window.setInterval(() => {
      rotating.classList.add("swap");
      window.setTimeout(() => {
        wordIndex = (wordIndex + 1) % words.length;
        rotating.textContent = words[wordIndex];
        rotating.classList.remove("swap");
      }, 260);
    }, 2200);
  }

  const years = document.querySelector("[data-count-years]");
  if (years) years.textContent = String(new Date().getFullYear() - 1949);
  document.querySelectorAll("[data-count]").forEach((element) => {
    const target = Number(element.dataset.count || 0);
    if (reducedMotion || !target) { element.textContent = String(target); return; }
    let current = 0;
    const timer = window.setInterval(() => {
      current += 1;
      element.textContent = String(current);
      if (current >= target) window.clearInterval(timer);
    }, 70);
  });

  const revealItems = document.querySelectorAll(".section, .legacy-strip, .activity, .photo-slot, .card, .leader, .archive-grid article");
  revealItems.forEach((item, index) => {
    item.classList.add("reveal");
    item.style.transitionDelay = `${Math.min(index % 6, 5) * 55}ms`;
  });
  if ("IntersectionObserver" in window && !reducedMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("visible"));
  }

  const heroArt = document.querySelector(".hero-art");
  if (heroArt && !reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    heroArt.addEventListener("pointermove", (event) => {
      const rect = heroArt.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      heroArt.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
    });
    heroArt.addEventListener("pointerleave", () => { heroArt.style.transform = ""; });
  }

  const pickerMessage = document.querySelector("[data-picker-message]");
  const pickerTexts = {
    all: "Every adventure is lit. Pick a style to narrow the trail.",
    water: "Water trail selected. Canoes, kayaks, sails, and open sky.",
    trail: "Trail selected. Boots, packs, campfires, and high places.",
    team: "Team trail selected. Leadership, service, games, and friends for life."
  };
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-filter]").forEach((item) => item.classList.toggle("active", item === button));
      const filter = button.dataset.filter;
      const matches = adventureCategories[filter] || [];
      document.querySelectorAll(".activity").forEach((card) => {
        const isMatch = filter === "all" || matches.includes(card.dataset.title);
        card.classList.toggle("match", filter !== "all" && isMatch);
        card.classList.toggle("dim", !isMatch);
      });
      if (pickerMessage) pickerMessage.textContent = pickerTexts[filter];
    });
  });

  document.querySelectorAll("[data-timeline]").forEach((button) => {
    button.addEventListener("click", () => {
      const story = timelineStories[button.dataset.timeline];
      if (!story) return;
      document.querySelectorAll("[data-timeline]").forEach((item) => item.classList.toggle("active", item === button));
      const panel = document.querySelector(".timeline-panel");
      document.querySelector("[data-timeline-year]").textContent = story.year;
      document.querySelector("[data-timeline-title]").textContent = story.title;
      document.querySelector("[data-timeline-body]").textContent = story.body;
      panel?.classList.remove("swap");
      void panel?.offsetWidth;
      panel?.classList.add("swap");
    });
  });

  const interest = document.querySelector("[data-interest]");
  const visitor = document.querySelector("[data-visitor]");
  const plannerResult = document.querySelector("[data-planner-result]");
  const plannerEmail = document.querySelector("[data-planner-email]");
  const updatePlanner = () => {
    if (!interest || !visitor || !plannerResult || !plannerEmail) return;
    const message = `Hello Troop 91, we are ${visitor.value} and we are most curious about ${interest.value}. Could you please share the next meeting day, time, and what we should bring for a first visit at Seven Oaks Presbyterian Church? Thank you.`;
    plannerResult.textContent = `Your first step: visit a meeting, meet the leaders, and ask about ${interest.value}. Your email is ready to review.`;
    plannerEmail.href = `mailto:info@troop91bsa.org?subject=${encodeURIComponent("Troop 91 first visit")}&body=${encodeURIComponent(message)}`;
  };
  interest?.addEventListener("change", updatePlanner);
  visitor?.addEventListener("change", updatePlanner);
  updatePlanner();

  const lightbox = document.querySelector("[data-lightbox]");
  const lightboxImg = document.querySelector("[data-lightbox-img]");
  const lightboxCaption = document.querySelector("[data-lightbox-caption]");
  document.querySelectorAll(".photo-slot img, .archive-banner, .hero-photo").forEach((img) => {
    img.addEventListener("click", () => {
      if (!lightbox || !lightboxImg || !lightboxCaption) return;
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = img.alt;
      if (typeof lightbox.showModal === "function") lightbox.showModal();
    });
  });
  document.querySelector("[data-lightbox-close]")?.addEventListener("click", () => lightbox?.close());
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });

  const navLinks = [...document.querySelectorAll(".site-nav a[href^='#']")];
  const sections = navLinks.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach((section) => navObserver.observe(section));
  }

  const canvas = document.querySelector("[data-sparks]");
  if (canvas && !reducedMotion) {
    const context = canvas.getContext("2d");
    let sparks = [];
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = 180;
    };
    const makeSpark = () => ({
      x: Math.random() * canvas.width,
      y: canvas.height + Math.random() * 30,
      radius: 1 + Math.random() * 2.4,
      speed: 0.35 + Math.random() * 0.9,
      drift: -0.35 + Math.random() * 0.7,
      alpha: 0.25 + Math.random() * 0.65
    });
    resize();
    window.addEventListener("resize", resize);
    sparks = Array.from({ length: 42 }, makeSpark);
    const draw = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      sparks.forEach((spark, index) => {
        spark.y -= spark.speed;
        spark.x += spark.drift + Math.sin((spark.y + index * 17) / 28) * 0.22;
        if (spark.y < -10) sparks[index] = makeSpark();
        context.beginPath();
        context.arc(spark.x, spark.y, spark.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(201, 138, 45, ${spark.alpha})`;
        context.fill();
      });
      window.requestAnimationFrame(draw);
    };
    draw();
  }
}


init();
