document.addEventListener("DOMContentLoaded", () => {
  // Insert region titles for all Rocket Designs
  for (const [key, designSet] of Object.entries(rocketDesigns)) {
    let regionBreaks = getRegionBreaks(key);
    insertRegionTitles(designSet, regionBreaks);
    designSet.regionBreaks = regionBreaks;
  }

  loadCaughtStatus();
  applyDarkMode();
  setupDarkModeToggle();

  const lastViewKey = localStorage.getItem("lastViewKey");
  const lastViewFilter = localStorage.getItem("lastViewFilter") || "all";

  if (lastViewKey && rocketDesigns[lastViewKey]) {
    renderCollection(lastViewKey, lastViewFilter);
  } else {
    goHome();
  }
});

function getRegionBreaks(key) {
  const breakMap = {
    octane: REGION_BREAKS_OCTANE,
    dominus: REGION_BREAKS_DOMINUS,
    battlecar: REGION_BREAKS_BATTLECAR,
  };
  return breakMap[key] || REGION_BREAKS_STANDARD;
}

function insertRegionTitles(designSet, regionBreaks) {
  const clonedData = [...designSet.data];
  regionBreaks
    .filter(({ index }) => index <= clonedData.length)
    .slice()
    .reverse()
    .forEach(({ name, index }) => {
      clonedData.splice(index, 0, {
        name: `${name} Designs`,
        img: "",
        designItems: [],
        favorite: false,
        isRegionTitle: true,
      });
    });
  designSet.data = clonedData;
}

const currentFilter = {};
const currentSearch = {};

function goHome() {
  localStorage.removeItem("lastViewKey");
  localStorage.removeItem("lastViewFilter");

  const app = document.getElementById("app");

  app.innerHTML = `
    <nav class="navbar">
      <a href="#" class="navbar-logo">
        <div class="logo-container">
          <i class="fas fa-car logo-icon"></i>
          <span class="logo-text">RocketDesigns</span>
        </div>
      </a>
      <div class="navbar-links">
        <button class="nav-btn active" data-section="collections">
          <i class="fas fa-star"></i>
          <span>Designs</span>
        </button>
        <i class="fas fa-cog settings-icon" onclick="toggleModal()"></i>
      </div>
    </nav>

    <div id="collections" class="section">
      <div class="hero-section">
        <h1 class="main-title">Rocket League Car Designs</h1>
        <p class="collection-counter">Browse and favorite your favorite Rocket League designs</p>
      </div>

      <div class="collections">
        ${Object.entries(rocketDesigns).map(([key, dex]) => `
          <div class="collection-card" onclick="renderCollection('${key}')">
            <div class="card-glow"></div>
            <div class="card-icon">🚗</div>
            <div class="card-content">
              <h2>${dex.title}</h2>
              <p>${dex.data.filter(d => !d.isRegionTitle).length} designs</p>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="copyright-container">
      <h5>© 2025 RocketDesigns. Made by Cooper.</h5>
    </div>

    <div id="modal" class="modal hidden">
      <div class="modal-content">
        <span class="close-button" onclick="toggleModal()">×</span>
        <h2>Settings</h2>
        <div class="switch-container">
          <label class="switch">
            <input type="checkbox" class="dark-mode-toggle">
            <span class="slider"></span>
          </label>
          <span>Dark Mode</span>
        </div>
      </div>
    </div>
  `;

  setupNavigation();
  applyDarkMode();
  setupDarkModeToggle();
}

function setupNavigation() {
  const navButtons = document.querySelectorAll(".nav-btn");
  navButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      navButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const sectionToShow = btn.getAttribute("data-section");
      document.querySelectorAll(".section").forEach(section => {
        section.style.display = (section.id === sectionToShow) ? "" : "none";
      });
    });
  });
}

function renderCollection(key, filter = "all") {
  const collection = rocketDesigns[key];
  if (!collection) return;

  localStorage.setItem("lastViewKey", key);
  localStorage.setItem("lastViewFilter", filter);

  const app = document.getElementById("app");
  currentFilter[key] = filter;

  const searchTerm = currentSearch[key]?.toLowerCase() || "";

  const filteredList = collection.data.filter(item => {
    if (item.isRegionTitle) return true;
    const matchesFilter = filter === "favorite" ? item.favorite : true;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm);
    return matchesFilter && matchesSearch;
  });

  app.innerHTML = `
    <nav class="navbar">
      <a href="#" class="navbar-logo">
  <div class="logo-container">
    <i class="fas fa-car logo-icon"></i>
    <span class="logo-text">RocketDesigns</span>
  </div>
</a>
      <div class="navbar-links">
        <button class="back-button" onclick="goHome()"><- Back</button>
        <i class="fas fa-cog settings-icon" onclick="toggleModal()"></i>
      </div>
    </nav>

    <div id="modal" class="modal hidden">
      <div class="modal-content">
        <span class="close-button" onclick="toggleModal()">×</span>
        <h2>Settings</h2>
        <div class="switch-container">
          <label class="switch">
            <input type="checkbox" class="dark-mode-toggle">
            <span class="slider"></span>
          </label>
          <span>Dark Mode</span>
        </div>
      </div>
    </div>

    <div class="hero-section">
      <h1 class="main-title">${collection.title}</h1>
      <h2 class="collection-counter">The best car designs of this catagory that you can find!</h2>
    </div>

    <div class="search-bar">
      <div class="search-container">
        <i class="fas fa-search search-icon"></i>
        <input id="search-${key}" type="text" placeholder="Search car..." />
      </div>
    </div>

    <div class="collection-grid">
      ${filteredList.map(item => {
        if (item.isRegionTitle) return `<div class="region-title">${item.name}</div>`;
        return `
<div class="item-card">
  <img src="${item.img}" alt="${item.name}" loading="lazy" />
  <div class="item-name collection-counter">${item.name}</div>
  <div class="design-items">
    ${item.designItems.map(i => `<div class="design-item">${i}</div>`).join('')}
  </div>
  <div class="favorite-icon" onclick="event.stopPropagation(); toggleFavorite('${key}', '${item.name}', this)">
    <i class="${item.favorite ? 'fas fa-star' : 'far fa-star'}"></i>
  </div>
</div>
        `;
      }).join('')}
    </div>
  `;

  setupSearch(key);
  applyDarkMode();
  setupDarkModeToggle();
}

function setupSearch(key) {
  const searchInput = document.getElementById(`search-${key}`);
  if (!searchInput) return;

  searchInput.value = currentSearch[key] || "";
  searchInput.addEventListener("input", (e) => {
    currentSearch[key] = e.target.value.toLowerCase();
    const grid = document.querySelector(".collection-grid");
    if (!grid) return;

    const cards = grid.querySelectorAll(".item-card");
    cards.forEach(card => {
      const name = card.querySelector(".item-name")?.textContent.toLowerCase() || "";
      card.style.display = name.includes(currentSearch[key]) ? "" : "none";
    });

    const regionTitles = grid.querySelectorAll(".region-title");
    regionTitles.forEach(title => {
      let next = title.nextElementSibling;
      let anyVisible = false;
      while (next && !next.classList.contains("region-title")) {
        if (next.style.display !== "none") {
          anyVisible = true;
          break;
        }
        next = next.nextElementSibling;
      }
      title.style.display = anyVisible ? "" : "none";
    });
  });
}

function toggleFavorite(key, name, iconElement) {
  const dex = rocketDesigns[key];
  const item = dex.data.find(d => d.name === name && !d.isRegionTitle);
  if (!item) return;

  item.favorite = !item.favorite;
  iconElement.innerHTML = `<i class="${item.favorite ? 'fas fa-star' : 'far fa-star'}"></i>`;
  saveCaughtStatus();
}

function toggleModal() {
  const modal = document.getElementById("modal");
  if (!modal) return;
  modal.classList.toggle("hidden");
}

function toggleDarkMode() {
  const currentState = localStorage.getItem("darkMode") === "enabled";
  const newState = !currentState;
  document.body.classList.toggle("dark-mode", newState);
  localStorage.setItem("darkMode", newState ? "enabled" : "disabled");

  document.querySelectorAll(".dark-mode-toggle").forEach(t => t.checked = newState);
}

function setupDarkModeToggle() {
  const toggle = document.querySelector(".dark-mode-toggle");
  if (!toggle) return;
  toggle.checked = localStorage.getItem("darkMode") === "enabled";
  toggle.addEventListener("change", toggleDarkMode);
}

function applyDarkMode() {
  const isDarkMode = localStorage.getItem("darkMode") === "enabled";
  document.body.classList.toggle("dark-mode", isDarkMode);
  document.querySelectorAll(".dark-mode-toggle").forEach(t => t.checked = isDarkMode);
}

function saveCaughtStatus() {
  const status = {};
  for (const [dexKey, dex] of Object.entries(rocketDesigns)) {
    status[dexKey] = {};
    dex.data.forEach(p => {
      if (!p.isRegionTitle) {
        status[dexKey][p.name] = { favorite: !!p.favorite };
      }
    });
  }
  localStorage.setItem("rocketDesignStatus", JSON.stringify(status));
}

function loadCaughtStatus() {
  const saved = localStorage.getItem("rocketDesignStatus");
  if (!saved) return;

  const status = JSON.parse(saved);
  for (const [dexKey, savedMap] of Object.entries(status)) {
    const dex = rocketDesigns[dexKey];
    if (!dex) continue;

    dex.data.forEach(p => {
      if (!p.isRegionTitle && savedMap[p.name]) {
        p.favorite = savedMap[p.name].favorite ?? false;
      }
    });
  }
}

// Example region breaks
const REGION_BREAKS_STANDARD = [
  { name: "Fennec", index: 0 },
  { name: "Octane", index: 25 },
];

const REGION_BREAKS_OCTANE = [...REGION_BREAKS_STANDARD];
const REGION_BREAKS_DOMINUS = [...REGION_BREAKS_STANDARD];
const REGION_BREAKS_BATTLECAR = [...REGION_BREAKS_STANDARD];
