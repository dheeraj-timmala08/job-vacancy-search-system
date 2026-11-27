/**
 * JOBHUNT - Main Application Controller
 * Handles Navigation, Search, Filters, Modals, LocalStorage,
 * Bookmarks, History, and Application State.
 */

class JobHuntApp {
  constructor() {
    this.jobs = DatasetUtils.getAll();
    this.filteredJobs = [...this.jobs];
    this.currentView = "home";

    // Filter state
    this.filters = {
      keyword: "",
      location: "all",
      category: "all",
      experienceLevel: "all",
      type: "all",
      minSalary: 0,
      sortBy: "featured"
    };

    // LocalStorage Keys
    this.STORAGE_SAVED = "jobhunt_saved_jobs";
    this.STORAGE_HISTORY = "jobhunt_search_history";
    this.STORAGE_RECENT = "jobhunt_recent_jobs";
    this.STORAGE_APPLICATIONS = "jobhunt_applications";
    this.STORAGE_THEME = "jobhunt_theme";

    this.savedJobIds = new Set(this.loadFromStorage(this.STORAGE_SAVED, []));
    this.searchHistory = this.loadFromStorage(this.STORAGE_HISTORY, [
      "Software Development Engineer",
      "Data Scientist",
      "Cloud DevOps"
    ]);
    this.recentlyViewedIds = this.loadFromStorage(this.STORAGE_RECENT, []);
  }

  init() {
    this.setupTheme();
    this.setupNavigation();
    this.setupHeroSearch();
    this.setupJobSearchFilters();
    this.setupModals();
    this.setupContactForm();
    this.renderStats();
    this.renderFeaturedJobs();
    this.renderCategoryPills();
    this.populateFilterDropdowns();
    this.renderSearchHistory();
    this.renderJobsGrid();
    this.updateSavedBadge();

    // Check URL hash for direct routing
    const initialHash = window.location.hash.replace("#", "") || "home";
    this.navigateTo(initialHash, false);

    // Initialize visualizer
    if (typeof visualizer !== "undefined") {
      visualizer.init();
    }
  }

  /* ==============================================================
     LOCAL STORAGE UTILITIES
  ============================================================== */
  loadFromStorage(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch (e) {
      console.warn(`LocalStorage read failed for ${key}:`, e);
      return fallback;
    }
  }

  saveToStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn(`LocalStorage write failed for ${key}:`, e);
    }
  }

  /* ==============================================================
     THEME MANAGEMENT
  ============================================================== */
  setupTheme() {
    const savedTheme = localStorage.getItem(this.STORAGE_THEME) || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);
    this.updateThemeIcon(savedTheme);

    const themeToggleBtn = document.getElementById("theme-toggle-btn");
    themeToggleBtn?.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "dark";
      const nextTheme = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", nextTheme);
      localStorage.setItem(this.STORAGE_THEME, nextTheme);
      this.updateThemeIcon(nextTheme);
      this.showToast(`Switched to ${nextTheme} theme`);
    });
  }

  updateThemeIcon(theme) {
    const iconEl = document.getElementById("theme-icon");
    if (iconEl) {
      iconEl.innerHTML = theme === "dark" ? "☀️" : "🌙";
    }
  }

  /* ==============================================================
     NAVIGATION & ROUTING
  ============================================================== */
  setupNavigation() {
    const navLinks = document.querySelectorAll("[data-nav]");
    navLinks.forEach(link => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const targetView = link.getAttribute("data-nav");
        this.navigateTo(targetView);
      });
    });

    window.addEventListener("hashchange", () => {
      const hash = window.location.hash.replace("#", "") || "home";
      this.navigateTo(hash, false);
    });

    // Mobile nav hamburger toggle
    const hamburger = document.getElementById("nav-hamburger");
    const mobileMenu = document.getElementById("mobile-menu");
    hamburger?.addEventListener("click", () => {
      mobileMenu?.classList.toggle("open");
    });

    document.querySelectorAll(".mobile-nav-link").forEach(link => {
      link.addEventListener("click", () => {
        mobileMenu?.classList.remove("open");
      });
    });
  }

  navigateTo(viewId, updateHash = true) {
    const validViews = ["home", "jobs", "algorithms", "about", "contact", "saved"];
    const target = validViews.includes(viewId) ? viewId : "home";

    this.currentView = target;

    // Toggle active section
    document.querySelectorAll(".page-view").forEach(page => {
      page.classList.remove("active-view");
    });
    const targetEl = document.getElementById(`view-${target}`);
    if (targetEl) {
      targetEl.classList.add("active-view");
    }

    // Toggle active nav links
    document.querySelectorAll("[data-nav]").forEach(link => {
      link.classList.toggle("active-nav", link.getAttribute("data-nav") === target);
    });

    if (updateHash) {
      window.location.hash = `#${target}`;
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });

    // Custom view handlers
    if (target === "jobs") {
      this.applyFilters();
    } else if (target === "saved") {
      this.renderSavedJobs();
    }
  }

  /* ==============================================================
     HERO LANDING SEARCH
  ============================================================== */
  setupHeroSearch() {
    const heroBtn = document.getElementById("hero-search-btn");
    const heroTitleInput = document.getElementById("hero-title-input");
    const heroLocSelect = document.getElementById("hero-location-select");

    const executeHeroSearch = () => {
      const query = heroTitleInput ? heroTitleInput.value.trim() : "";
      const loc = heroLocSelect ? heroLocSelect.value : "all";

      this.filters.keyword = query;
      this.filters.location = loc;

      const mainSearchInput = document.getElementById("filter-search-input");
      if (mainSearchInput) mainSearchInput.value = query;

      const mainLocSelect = document.getElementById("filter-location-select");
      if (mainLocSelect) mainLocSelect.value = loc;

      if (query) {
        this.addSearchHistory(query);
      }

      this.navigateTo("jobs");
    };

    heroBtn?.addEventListener("click", executeHeroSearch);
    heroTitleInput?.addEventListener("keypress", (e) => {
      if (e.key === "Enter") executeHeroSearch();
    });
  }

  /* ==============================================================
     STATISTICS & HOME HIGHLIGHTS
  ============================================================== */
  renderStats() {
    const stats = DatasetUtils.getStats();
    this.animateNumber("stat-jobs-count", stats.totalJobs);
    this.animateNumber("stat-companies-count", stats.uniqueCompanies);
    this.animateNumber("stat-locations-count", stats.uniqueLocations);
    this.animateNumber("stat-avg-salary", stats.avgSalary, "₹", " LPA");
  }

  animateNumber(elId, target, prefix = "", suffix = "+") {
    const el = document.getElementById(elId);
    if (!el) return;
    let current = 0;
    const step = Math.max(1, Math.floor(target / 25));
    const interval = setInterval(() => {
      current += step;
      if (current >= target) {
        current = target;
        clearInterval(interval);
      }
      el.innerText = `${prefix}${current}${suffix}`;
    }, 30);
  }

  renderCategoryPills() {
    const container = document.getElementById("home-category-grid");
    if (!container) return;

    const categories = [
      { name: "Software Engineering", icon: "💻", count: 16 },
      { name: "AI & Data Science", icon: "🤖", count: 8 },
      { name: "Cloud & DevOps", icon: "☁️", count: 5 },
      { name: "Cybersecurity", icon: "🛡️", count: 4 },
      { name: "Product & Design", icon: "🎨", count: 2 },
      { name: "Quality Assurance", icon: "🧪", count: 1 }
    ];

    container.innerHTML = categories.map(cat => `
      <div class="category-card" data-category="${cat.name}">
        <div class="category-icon">${cat.icon}</div>
        <div class="category-title">${cat.name}</div>
        <div class="category-count">${cat.count} Jobs Available</div>
      </div>
    `).join("");

    container.querySelectorAll(".category-card").forEach(card => {
      card.addEventListener("click", () => {
        const cat = card.dataset.category;
        this.filters.category = cat;
        const catSelect = document.getElementById("filter-category-select");
        if (catSelect) catSelect.value = cat;
        this.navigateTo("jobs");
      });
    });
  }

  renderFeaturedJobs() {
    const container = document.getElementById("featured-jobs-grid");
    if (!container) return;

    const featured = this.jobs.filter(j => j.featured).slice(0, 6);
    container.innerHTML = featured.map(job => this.createJobCardHtml(job)).join("");
    this.attachJobCardEvents(container);
  }

  /* ==============================================================
     JOB SEARCH & FILTERS
  ============================================================== */
  populateFilterDropdowns() {
    // Populate locations
    const locations = DatasetUtils.getLocations();
    const heroLocSelect = document.getElementById("hero-location-select");
    const filterLocSelect = document.getElementById("filter-location-select");

    const locOptions = `<option value="all">All Locations</option>` +
      locations.map(loc => `<option value="${loc}">${loc}</option>`).join("");

    if (heroLocSelect) heroLocSelect.innerHTML = locOptions;
    if (filterLocSelect) filterLocSelect.innerHTML = locOptions;

    // Populate categories
    const categories = DatasetUtils.getCategories();
    const filterCatSelect = document.getElementById("filter-category-select");
    if (filterCatSelect) {
      filterCatSelect.innerHTML = `<option value="all">All Categories</option>` +
        categories.map(cat => `<option value="${cat}">${cat}</option>`).join("");
    }
  }

  setupJobSearchFilters() {
    const searchInput = document.getElementById("filter-search-input");
    const locSelect = document.getElementById("filter-location-select");
    const catSelect = document.getElementById("filter-category-select");
    const expSelect = document.getElementById("filter-experience-select");
    const typeSelect = document.getElementById("filter-type-select");
    const sortSelect = document.getElementById("filter-sort-select");
    const salarySlider = document.getElementById("filter-salary-slider");
    const salaryValEl = document.getElementById("filter-salary-val");
    const clearBtn = document.getElementById("btn-clear-filters");
    const clearHistoryBtn = document.getElementById("btn-clear-history");

    // Live search input with debouncing
    let debounceTimer;
    searchInput?.addEventListener("input", (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        this.filters.keyword = e.target.value.trim();
        this.applyFilters();
      }, 250);
    });

    searchInput?.addEventListener("keypress", (e) => {
      if (e.key === "Enter" && e.target.value.trim()) {
        this.addSearchHistory(e.target.value.trim());
      }
    });

    locSelect?.addEventListener("change", (e) => {
      this.filters.location = e.target.value;
      this.applyFilters();
    });

    catSelect?.addEventListener("change", (e) => {
      this.filters.category = e.target.value;
      this.applyFilters();
    });

    expSelect?.addEventListener("change", (e) => {
      this.filters.experienceLevel = e.target.value;
      this.applyFilters();
    });

    typeSelect?.addEventListener("change", (e) => {
      this.filters.type = e.target.value;
      this.applyFilters();
    });

    sortSelect?.addEventListener("change", (e) => {
      this.filters.sortBy = e.target.value;
      this.applyFilters();
    });

    salarySlider?.addEventListener("input", (e) => {
      const val = parseInt(e.target.value, 10);
      this.filters.minSalary = val;
      if (salaryValEl) {
        salaryValEl.innerText = val > 0 ? `≥ ₹${val} LPA` : "All";
      }
      this.applyFilters();
    });

    clearBtn?.addEventListener("click", () => {
      this.resetFilters();
    });

    clearHistoryBtn?.addEventListener("click", () => {
      this.searchHistory = [];
      this.saveToStorage(this.STORAGE_HISTORY, []);
      this.renderSearchHistory();
      this.showToast("Search history cleared");
    });
  }

  resetFilters() {
    this.filters = {
      keyword: "",
      location: "all",
      category: "all",
      experienceLevel: "all",
      type: "all",
      minSalary: 0,
      sortBy: "featured"
    };

    const searchInput = document.getElementById("filter-search-input");
    const locSelect = document.getElementById("filter-location-select");
    const catSelect = document.getElementById("filter-category-select");
    const expSelect = document.getElementById("filter-experience-select");
    const typeSelect = document.getElementById("filter-type-select");
    const sortSelect = document.getElementById("filter-sort-select");
    const salarySlider = document.getElementById("filter-salary-slider");
    const salaryValEl = document.getElementById("filter-salary-val");

    if (searchInput) searchInput.value = "";
    if (locSelect) locSelect.value = "all";
    if (catSelect) catSelect.value = "all";
    if (expSelect) expSelect.value = "all";
    if (typeSelect) typeSelect.value = "all";
    if (sortSelect) sortSelect.value = "featured";
    if (salarySlider) salarySlider.value = "0";
    if (salaryValEl) salaryValEl.innerText = "All";

    this.applyFilters();
    this.showToast("Filters reset to default");
  }

  applyFilters() {
    const { keyword, location, category, experienceLevel, type, minSalary, sortBy } = this.filters;
    const query = keyword.toLowerCase().trim();

    this.filteredJobs = this.jobs.filter(job => {
      // Keyword matches Title, Company, or Skills
      const matchesKeyword = !query ||
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        job.skills.some(s => s.toLowerCase().includes(query));

      // Location match
      const matchesLocation = location === "all" ||
        job.location.toLowerCase().includes(location.toLowerCase());

      // Category match
      const matchesCategory = category === "all" || job.category === category;

      // Experience Level match
      const matchesExp = experienceLevel === "all" || job.experienceLevel === experienceLevel;

      // Type match (Full-time, Remote, Hybrid)
      const matchesType = type === "all" || job.type.toLowerCase().includes(type.toLowerCase());

      // Salary match
      const matchesSalary = minSalary === 0 || job.salaryMax >= minSalary;

      return matchesKeyword && matchesLocation && matchesCategory && matchesExp && matchesType && matchesSalary;
    });

    // Sorting
    if (sortBy === "salary-desc") {
      this.filteredJobs.sort((a, b) => b.salaryMax - a.salaryMax);
    } else if (sortBy === "salary-asc") {
      this.filteredJobs.sort((a, b) => a.salaryMin - b.salaryMin);
    } else if (sortBy === "title-asc") {
      this.filteredJobs.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "title-desc") {
      this.filteredJobs.sort((a, b) => b.title.localeCompare(a.title));
    } else if (sortBy === "featured") {
      this.filteredJobs.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    this.renderJobsGrid();
  }

  renderJobsGrid() {
    const container = document.getElementById("jobs-results-grid");
    const countEl = document.getElementById("results-count-text");
    const noResultsEl = document.getElementById("no-results-state");

    if (!container) return;

    if (countEl) {
      countEl.innerText = `Showing ${this.filteredJobs.length} of ${this.jobs.length} Job Vacancies`;
    }

    if (this.filteredJobs.length === 0) {
      container.innerHTML = "";
      if (noResultsEl) noResultsEl.style.display = "block";
    } else {
      if (noResultsEl) noResultsEl.style.display = "none";
      container.innerHTML = this.filteredJobs.map(job => this.createJobCardHtml(job)).join("");
      this.attachJobCardEvents(container);
    }
  }

  createJobCardHtml(job) {
    const isSaved = this.savedJobIds.has(job.id);
    const skillsHtml = job.skills.slice(0, 4).map(skill => `<span class="skill-pill">${skill}</span>`).join("");

    return `
      <div class="job-card" data-job-id="${job.id}">
        <div class="job-card-header">
          <div class="job-card-brand">
            <div class="company-logo-badge" style="background:${job.companyColor}">${job.companyLogo}</div>
            <div>
              <h3 class="job-card-title">${job.title}</h3>
              <p class="job-card-company">${job.company} <span class="verified-icon" title="Verified Employer">✓</span></p>
            </div>
          </div>
          <button class="btn-bookmark ${isSaved ? 'bookmarked' : ''}" data-bookmark-id="${job.id}" title="${isSaved ? 'Remove from Saved' : 'Save Job'}">
            ${isSaved ? '★' : '☆'}
          </button>
        </div>

        <div class="job-meta-row">
          <span class="meta-item"><span class="meta-icon">📍</span> ${job.location}</span>
          <span class="meta-item"><span class="meta-icon">💰</span> <strong>${job.salaryDisplay}</strong></span>
          <span class="meta-item"><span class="meta-icon">💼</span> ${job.experience}</span>
        </div>

        <p class="job-card-desc">${job.description.length > 120 ? job.description.substring(0, 120) + "..." : job.description}</p>

        <div class="job-skills-row">
          ${skillsHtml}
          ${job.skills.length > 4 ? `<span class="skill-pill-more">+${job.skills.length - 4}</span>` : ''}
        </div>

        <div class="job-card-footer">
          <span class="job-badge-type">${job.type}</span>
          <span class="job-posted-time">${job.postedDate}</span>
          <button class="btn-view-details" data-view-id="${job.id}">View Details →</button>
        </div>
      </div>
    `;
  }

  attachJobCardEvents(container) {
    // View Details Click
    container.querySelectorAll(".btn-view-details, .job-card-title").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const card = e.target.closest(".job-card");
        const jobId = parseInt(card?.dataset.jobId, 10);
        if (jobId) {
          this.openJobDetails(jobId);
        }
      });
    });

    // Bookmark Toggle Click
    container.querySelectorAll(".btn-bookmark").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const jobId = parseInt(btn.dataset.bookmarkId, 10);
        this.toggleSaveJob(jobId, btn);
      });
    });
  }

  /* ==============================================================
     BOOKMARKS & SAVED JOBS
  ============================================================== */
  toggleSaveJob(jobId, btnEl) {
    if (this.savedJobIds.has(jobId)) {
      this.savedJobIds.delete(jobId);
      btnEl.classList.remove("bookmarked");
      btnEl.innerText = "☆";
      this.showToast("Job removed from saved list");
    } else {
      this.savedJobIds.add(jobId);
      btnEl.classList.add("bookmarked");
      btnEl.innerText = "★";
      this.showToast("Job saved to your bookmarks! ⭐");
    }

    this.saveToStorage(this.STORAGE_SAVED, Array.from(this.savedJobIds));
    this.updateSavedBadge();

    if (this.currentView === "saved") {
      this.renderSavedJobs();
    }
  }

  updateSavedBadge() {
    const badge = document.getElementById("saved-jobs-count-badge");
    if (badge) {
      const count = this.savedJobIds.size;
      badge.innerText = count;
      badge.style.display = count > 0 ? "inline-flex" : "none";
    }
  }

  renderSavedJobs() {
    const container = document.getElementById("saved-jobs-grid");
    const emptyState = document.getElementById("saved-jobs-empty");
    if (!container) return;

    const savedJobs = this.jobs.filter(j => this.savedJobIds.has(j.id));

    if (savedJobs.length === 0) {
      container.innerHTML = "";
      if (emptyState) emptyState.style.display = "block";
    } else {
      if (emptyState) emptyState.style.display = "none";
      container.innerHTML = savedJobs.map(job => this.createJobCardHtml(job)).join("");
      this.attachJobCardEvents(container);
    }
  }

  /* ==============================================================
     SEARCH HISTORY & RECENTLY VIEWED
  ============================================================== */
  addSearchHistory(term) {
    if (!term) return;
    const clean = term.trim();
    this.searchHistory = [clean, ...this.searchHistory.filter(item => item.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    this.saveToStorage(this.STORAGE_HISTORY, this.searchHistory);
    this.renderSearchHistory();
  }

  renderSearchHistory() {
    const container = document.getElementById("search-history-container");
    if (!container) return;

    if (this.searchHistory.length === 0) {
      container.innerHTML = `<span class="history-empty-text">No recent searches</span>`;
      return;
    }

    container.innerHTML = this.searchHistory.map(term => `
      <button class="history-chip" data-term="${this.escapeHtml(term)}">
        <span class="history-icon">🕒</span> ${this.escapeHtml(term)}
      </button>
    `).join("");

    container.querySelectorAll(".history-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        const term = chip.dataset.term;
        const searchInput = document.getElementById("filter-search-input");
        if (searchInput) searchInput.value = term;
        this.filters.keyword = term;
        this.applyFilters();
      });
    });
  }

  addRecentlyViewed(jobId) {
    this.recentlyViewedIds = [jobId, ...this.recentlyViewedIds.filter(id => id !== jobId)].slice(0, 5);
    this.saveToStorage(this.STORAGE_RECENT, this.recentlyViewedIds);
    this.renderRecentlyViewed();
  }

  renderRecentlyViewed() {
    const container = document.getElementById("recently-viewed-list");
    if (!container) return;

    const recentJobs = this.recentlyViewedIds.map(id => DatasetUtils.getById(id)).filter(Boolean);

    if (recentJobs.length === 0) {
      container.innerHTML = `<p class="recent-empty-text">Jobs you view will appear here</p>`;
      return;
    }

    container.innerHTML = recentJobs.map(job => `
      <div class="recent-job-item" data-job-id="${job.id}">
        <div class="recent-brand-logo" style="background:${job.companyColor}">${job.companyLogo}</div>
        <div class="recent-details">
          <div class="recent-title">${job.title}</div>
          <div class="recent-company">${job.company} • ${job.salaryDisplay}</div>
        </div>
      </div>
    `).join("");

    container.querySelectorAll(".recent-job-item").forEach(item => {
      item.addEventListener("click", () => {
        const id = parseInt(item.dataset.jobId, 10);
        if (id) this.openJobDetails(id);
      });
    });
  }

  /* ==============================================================
     JOB DETAILS MODAL & QUICK APPLY
  ============================================================== */
  setupModals() {
    // Close buttons for modals
    document.querySelectorAll(".modal-close, .modal-backdrop").forEach(btn => {
      btn.addEventListener("click", () => {
        this.closeAllModals();
      });
    });

    // Escape key closes modals
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this.closeAllModals();
      }
    });

    // Quick Apply Form Submission
    const applyForm = document.getElementById("quick-apply-form");
    applyForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleApplicationSubmit();
    });
  }

  closeAllModals() {
    document.querySelectorAll(".modal-overlay").forEach(m => m.classList.remove("active-modal"));
  }

  openJobDetails(jobId) {
    const job = DatasetUtils.getById(jobId);
    if (!job) return;

    this.addRecentlyViewed(jobId);
    this.currentModalJob = job;

    const modal = document.getElementById("job-details-modal");
    if (!modal) return;

    // Fill details
    document.getElementById("modal-job-title").innerText = job.title;
    document.getElementById("modal-job-company").innerHTML = `${job.company} <span class="verified-icon">✓</span>`;
    document.getElementById("modal-job-location").innerText = job.location;
    document.getElementById("modal-job-salary").innerText = job.salaryDisplay;
    document.getElementById("modal-job-exp").innerText = job.experience;
    document.getElementById("modal-job-type").innerText = job.type;
    document.getElementById("modal-job-category").innerText = job.category;
    document.getElementById("modal-job-desc").innerText = job.description;
    document.getElementById("modal-job-eligibility").innerText = job.eligibility;

    const logoEl = document.getElementById("modal-company-logo");
    if (logoEl) {
      logoEl.innerText = job.companyLogo;
      logoEl.style.backgroundColor = job.companyColor;
    }

    const skillsContainer = document.getElementById("modal-skills-list");
    if (skillsContainer) {
      skillsContainer.innerHTML = job.skills.map(s => `<span class="skill-pill">${s}</span>`).join("");
    }

    const respContainer = document.getElementById("modal-responsibilities-list");
    if (respContainer) {
      respContainer.innerHTML = job.responsibilities.map(r => `<li>${r}</li>`).join("");
    }

    // Modal Apply Button
    const applyBtn = document.getElementById("btn-modal-apply");
    if (applyBtn) {
      applyBtn.onclick = () => {
        this.openQuickApplyModal(job);
      };
    }

    // DAA Search in Visualizer shortcut
    const algoBtn = document.getElementById("btn-modal-inspect-algo");
    if (algoBtn) {
      algoBtn.onclick = () => {
        this.closeAllModals();
        this.navigateTo("algorithms");
        const linInput = document.getElementById("linear-search-input");
        const binInput = document.getElementById("binary-search-input");
        const cmpInput = document.getElementById("compare-search-input");
        if (linInput) linInput.value = job.title;
        if (binInput) binInput.value = job.title;
        if (cmpInput) cmpInput.value = job.title;
        if (typeof visualizer !== "undefined") {
          visualizer.initLinearSearch(job.title);
          visualizer.initBinarySearch(job.title);
          visualizer.runAlgorithmComparison(job.title);
        }
      };
    }

    modal.classList.add("active-modal");
  }

  openQuickApplyModal(job) {
    this.closeAllModals();
    const applyModal = document.getElementById("quick-apply-modal");
    if (!applyModal) return;

    document.getElementById("apply-modal-job-title").innerText = `Applying for: ${job.title} at ${job.company}`;
    applyModal.classList.add("active-modal");
  }

  handleApplicationSubmit() {
    const name = document.getElementById("applicant-name")?.value.trim();
    const email = document.getElementById("applicant-email")?.value.trim();
    const phone = document.getElementById("applicant-phone")?.value.trim();
    const ctc = document.getElementById("applicant-ctc")?.value.trim();
    const cover = document.getElementById("applicant-cover")?.value.trim();

    if (!name || !email || !phone) {
      alert("Please fill in your name, email, and phone number.");
      return;
    }

    const application = {
      jobId: this.currentModalJob?.id,
      jobTitle: this.currentModalJob?.title,
      company: this.currentModalJob?.company,
      applicant: { name, email, phone, ctc, cover },
      appliedAt: new Date().toISOString()
    };

    const apps = this.loadFromStorage(this.STORAGE_APPLICATIONS, []);
    apps.push(application);
    this.saveToStorage(this.STORAGE_APPLICATIONS, apps);

    this.closeAllModals();
    document.getElementById("quick-apply-form")?.reset();
    this.showToast(`Application submitted successfully for ${this.currentModalJob?.title}! 🎉`);
  }

  /* ==============================================================
     CONTACT FORM
  ============================================================== */
  setupContactForm() {
    const form = document.getElementById("contact-page-form");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("contact-name")?.value.trim();
      const email = document.getElementById("contact-email")?.value.trim();
      const msg = document.getElementById("contact-message")?.value.trim();

      if (!name || !email || !msg) {
        alert("Please fill in all required fields.");
        return;
      }

      form.reset();
      this.showToast("Message sent successfully! We will get back to you shortly. 📬");
    });
  }

  /* ==============================================================
     TOAST NOTIFICATIONS
  ============================================================== */
  showToast(message, duration = 3000) {
    let container = document.getElementById("toast-notification-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-notification-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = "toast-item";
    toast.innerHTML = `<span class="toast-dot"></span> <span>${this.escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("toast-show");
    }, 10);

    setTimeout(() => {
      toast.classList.remove("toast-show");
      setTimeout(() => toast.remove(), 400);
    }, duration);
  }

  escapeHtml(str) {
    if (typeof str !== "string") return "";
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
}

// Instantiate and initialize on DOM ready
document.addEventListener("DOMContentLoaded", () => {
  window.app = new JobHuntApp();
  window.app.init();
});
