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
      <article class="activity">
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

init();
