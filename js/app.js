const App = {
  currentView: "home",
  currentCategory: null,
  searchTerm: "",
  selectedArtisan: null,
  bookings: JSON.parse(localStorage.getItem("skilllink_bookings")) || [],

  init() {
    this.loadTheme();
    this.renderHome();
    this.setupEventListeners();
    this.updateBookingBadge();
  },

  loadTheme() {
    const saved = localStorage.getItem("skilllink_theme");
    if (saved === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    }
  },

  toggleTheme() {
    const html = document.documentElement;
    html.classList.add("theme-transitioning");
    const isDark = html.getAttribute("data-theme") === "dark";
    if (isDark) {
      html.removeAttribute("data-theme");
      localStorage.setItem("skilllink_theme", "light");
    } else {
      html.setAttribute("data-theme", "dark");
      localStorage.setItem("skilllink_theme", "dark");
    }
    setTimeout(() => html.classList.remove("theme-transitioning"), 400);
  },

  setupEventListeners() {
    document.addEventListener("click", (e) => {
      const navLink = e.target.closest("[data-nav]");
      if (navLink) {
        e.preventDefault();
        document.querySelector(".navbar-links")?.classList.remove("open");
        this.navigate(navLink.dataset.nav);
      }

      const categoryCard = e.target.closest("[data-category]");
      if (categoryCard) {
        this.currentCategory = categoryCard.dataset.category;
        this.navigate("browse");
      }

      const viewProfile = e.target.closest("[data-profile]");
      if (viewProfile) {
        const id = parseInt(viewProfile.dataset.profile);
        this.showArtisanProfile(id);
      }

      const bookBtn = e.target.closest("[data-book]");
      if (bookBtn) {
        const id = parseInt(bookBtn.dataset.book);
        this.showBookingModal(id);
      }

      const modalClose = e.target.closest("[data-close-modal]");
      if (modalClose) {
        this.closeModal();
      }

      const confirmBook = e.target.closest("[data-confirm-book]");
      if (confirmBook) {
        this.confirmBooking();
      }

      const backBtn = e.target.closest("[data-back]");
      if (backBtn) {
        if (this.currentView === "profile") {
          this.navigate("browse");
        } else {
          this.navigate("home");
        }
      }
    });

    document.addEventListener("submit", (e) => {
      if (e.target.id === "bookingForm") {
        e.preventDefault();
        this.confirmBooking();
      }
    });

    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchTerm = e.target.value.toLowerCase();
        if (this.currentView === "browse") {
          this.renderBrowse();
        }
      });
    }

    window.addEventListener("click", (e) => {
      const modal = document.getElementById("bookingModal");
      if (e.target === modal) {
        this.closeModal();
      }
    });

    window.addEventListener("click", (e) => {
      const modal = document.getElementById("successModal");
      if (e.target === modal) {
        this.closeModal();
      }
    });

    window.addEventListener("click", (e) => {
      const modal = document.getElementById("artisanModal");
      if (e.target === modal) {
        this.closeModal();
      }
    });
  },

  navigate(view) {
    this.currentView = view;
    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.classList.toggle("active", el.dataset.nav === view);
    });

    switch (view) {
      case "home":
        this.renderHome();
        break;
      case "browse":
        this.renderBrowse();
        break;
      case "dashboard":
        this.renderDashboard();
        break;
      default:
        this.renderHome();
    }
  },

  getFilteredArtisans() {
    let result = [...artisans];
    if (this.currentCategory) {
      result = result.filter((a) => a.category === this.currentCategory);
    }
    if (this.searchTerm) {
      result = result.filter(
        (a) =>
          a.name.toLowerCase().includes(this.searchTerm) ||
          a.category.toLowerCase().includes(this.searchTerm) ||
          a.location.toLowerCase().includes(this.searchTerm) ||
          a.skills.some((s) => s.toLowerCase().includes(this.searchTerm))
      );
    }
    return result;
  },

  renderHome() {
    const app = document.getElementById("app");
    this.currentCategory = null;
    this.searchTerm = "";

    app.innerHTML = `
      <section class="hero">
        <div class="hero-content">
          <h1>Find <span class="highlight">Skilled Artisans</span> in Nigeria</h1>
          <p>Connect with trusted local tradespeople — plumbers, electricians, tailors, carpenters, painters, and welders — near you.</p>
          <div class="hero-search">
            <input type="text" id="searchInput" class="search-input" placeholder="Search for an artisan, skill, or location..." value="">
            <button class="btn btn-primary" onclick="App.searchFromHero()">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              Search
            </button>
          </div>
          <p class="hero-stats">${artisans.length}+ verified artisans across Nigeria</p>
        </div>
      </section>

      <section class="categories-section">
        <div class="container">
          <div class="section-header">
            <h2>Browse by Category</h2>
            <p>Find the right professional for your project</p>
          </div>
          <div class="categories-grid">
            ${categories
              .map(
                (cat) => `
              <div class="category-card" data-category="${cat.id}">
                <div class="category-icon">${cat.icon}</div>
                <h3>${cat.name}</h3>
                <p>${cat.count} artisans</p>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      </section>

      <section class="featured-section">
        <div class="container">
          <div class="section-header">
            <h2>Top Rated Artisans</h2>
            <p>Our highest-rated professionals</p>
          </div>
          <div class="artisan-grid">
            ${this.renderArtisanCards(
              [...artisans].sort((a, b) => b.rating - a.rating).slice(0, 6)
            )}
          </div>
        </div>
      </section>

      <section class="why-section">
        <div class="container">
          <div class="section-header">
            <h2>Why Choose SkillLink?</h2>
          </div>
          <div class="why-grid">
            <div class="why-card">
              <div class="why-icon">✅</div>
              <h3>Verified Artisans</h3>
              <p>All professionals are vetted and verified for quality service delivery.</p>
            </div>
            <div class="why-card">
              <div class="why-icon">💰</div>
              <h3>Fair Pricing</h3>
              <p>Transparent pricing with no hidden charges. Pay only for what you agree.</p>
            </div>
            <div class="why-card">
              <div class="why-icon">⚡</div>
              <h3>Quick Response</h3>
              <p>Get connected with available artisans in your area within minutes.</p>
            </div>
            <div class="why-card">
              <div class="why-icon">🛡️</div>
              <h3>30-Day Warranty</h3>
              <p>All services booked through SkillLink come with a satisfaction guarantee.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="testimonials-section">
        <div class="container">
          <div class="section-header">
            <h2>What Our Users Say</h2>
          </div>
          <div class="testimonials-grid">
            ${testimonials
              .map(
                (t) => `
              <div class="testimonial-card">
                <div class="stars">${"★".repeat(t.rating)}${"☆".repeat(
                  5 - t.rating
                )}</div>
                <p>"${t.text}"</p>
                <div class="testimonial-author">
                  <strong>${t.name}</strong>
                  <span>${t.location}</span>
                </div>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      </section>

      <section class="tips-section">
        <div class="container">
          <div class="section-header">
            <h2>Tips for Hiring Artisans in Nigeria</h2>
          </div>
          <div class="tips-list">
            <ol>
              ${nigerianTips.map((tip) => `<li>${tip}</li>`).join("")}
            </ol>
          </div>
        </div>
      </section>

      <section class="cta-section">
        <div class="container">
          <h2>Are You a Skilled Artisan?</h2>
          <p>Join SkillLink and connect with customers looking for your services.</p>
          <button class="btn btn-primary btn-lg">Register as an Artisan</button>
        </div>
      </section>
    `;

    document.getElementById("searchInput")?.addEventListener("input", (e) => {
      this.searchTerm = e.target.value.toLowerCase();
    });
  },

  searchFromHero() {
    const input = document.getElementById("searchInput");
    if (input) {
      this.searchTerm = input.value.toLowerCase();
    }
    this.navigate("browse");
  },

  renderBrowse() {
    const app = document.getElementById("app");
    const existingSection = document.querySelector(".browse-section");

    if (existingSection) {
      this.updateBrowseResults();
      return;
    }

    app.innerHTML = `
      <section class="browse-section">
        <div class="container">
          <div class="browse-header">
            <div>
              <button class="btn btn-outline btn-sm" data-back>← Back</button>
              <h2 id="browseTitle">${this.currentCategory ? this.currentCategory.charAt(0).toUpperCase() + this.currentCategory.slice(1) + "s" : "All Artisans"}</h2>
              <p id="browseCount"></p>
            </div>
          </div>

          <div class="browse-controls">
            <div class="search-box">
              <input type="text" id="browseSearch" class="search-input" placeholder="Search by name, category, location..." value="${this.searchTerm}">
            </div>
            <div class="filter-chips" id="filterChips">
              <button class="chip ${!this.currentCategory ? "active" : ""}" onclick="App.filterByCategory(null)">All</button>
              ${categories
                .map(
                  (cat) => `
                <button class="chip ${this.currentCategory === cat.id ? "active" : ""}" onclick="App.filterByCategory('${cat.id}')">${cat.icon} ${cat.name}</button>
              `
                )
                .join("")}
            </div>
          </div>

          <div id="browseResults"></div>
        </div>
      </section>
    `;

    this.updateBrowseResults();

    document.getElementById("browseSearch")?.addEventListener("input", (e) => {
      this.searchTerm = e.target.value.toLowerCase();
      this.updateBrowseResults();
    });
  },

  updateBrowseResults() {
    const results = document.getElementById("browseResults");
    const countEl = document.getElementById("browseCount");
    const titleEl = document.getElementById("browseTitle");
    if (!results || !countEl || !titleEl) return;

    const filtered = this.getFilteredArtisans();
    titleEl.textContent = this.currentCategory ? this.currentCategory.charAt(0).toUpperCase() + this.currentCategory.slice(1) + "s" : "All Artisans";
    countEl.textContent = `${filtered.length} artisan${filtered.length !== 1 ? "s" : ""} found`;

    results.innerHTML = filtered.length > 0
      ? `<div class="artisan-grid">${this.renderArtisanCards(filtered)}</div>`
      : `<div class="empty-state">
           <div class="empty-icon">🔍</div>
           <h3>No artisans found</h3>
           <p>Try adjusting your search or filter criteria</p>
           <button class="btn btn-primary" onclick="App.clearFilters()">Clear Filters</button>
         </div>`;

    this.renderFilterChips();
  },

  renderFilterChips() {
    const chips = document.querySelectorAll("#filterChips .chip");
    const catMap = { plumber: "🔧 Plumber", electrician: "⚡ Electrician", tailor: "✂️ Tailor", carpenter: "🪚 Carpenter", painter: "🎨 Painter", welder: "🔩 Welder" };
    chips.forEach((chip) => {
      const text = chip.textContent.trim();
      if (text === "All") {
        chip.classList.toggle("active", !this.currentCategory);
      } else {
        chip.classList.toggle("active", text === catMap[this.currentCategory]);
      }
    });
  },

  filterByCategory(category) {
    this.currentCategory = category;
    const section = document.querySelector(".browse-section");
    if (section) {
      const titleEl = document.getElementById("browseTitle");
      if (titleEl) titleEl.textContent = category ? category.charAt(0).toUpperCase() + category.slice(1) + "s" : "All Artisans";
      this.updateBrowseResults();
      this.renderFilterChips();
    } else {
      this.navigate("browse");
    }
  },

  clearFilters() {
    this.currentCategory = null;
    this.searchTerm = "";
    const searchInput = document.getElementById("browseSearch");
    if (searchInput) searchInput.value = "";
    this.updateBrowseResults();
    this.renderFilterChips();
  },

  renderArtisanCards(items) {
    return items
      .map(
        (a) => `
      <div class="artisan-card">
        <div class="card-image">
          <img src="${a.image}" alt="${a.name}">
          <span class="card-category">${this.getCategoryIcon(a.category)} ${a.category}</span>
          <span class="card-rating">★ ${a.rating}</span>
        </div>
        <div class="card-body">
          <h3>${a.name}</h3>
          <p class="card-location">📍 ${a.location}</p>
          <p class="card-price">${a.priceRange}</p>
          <div class="card-skills">
            ${a.skills
              .slice(0, 3)
              .map((s) => `<span class="skill-tag">${s}</span>`)
              .join("")}
            ${a.skills.length > 3 ? `<span class="skill-tag">+${a.skills.length - 3} more</span>` : ""}
          </div>
          <p class="card-experience">⏱️ ${a.experience} · ${a.completedJobs}+ jobs done</p>
          <div class="card-actions">
            <button class="btn btn-outline btn-sm" data-profile="${a.id}">View Profile</button>
            <button class="btn btn-primary btn-sm" data-book="${a.id}">Hire Me</button>
          </div>
        </div>
      </div>
    `
      )
      .join("");
  },

  showArtisanProfile(id) {
    const artisan = artisans.find((a) => a.id === id);
    if (!artisan) return;

    this.selectedArtisan = artisan;
    this.currentView = "profile";

    const app = document.getElementById("app");
    app.innerHTML = `
      <section class="profile-section">
        <div class="container">
          <button class="btn btn-outline btn-sm" data-back>← Back to Browse</button>
          <div class="profile-card">
            <div class="profile-header">
              <div class="profile-image">
                <img src="${artisan.image}" alt="${artisan.name}">
              </div>
              <div class="profile-info">
                <div class="profile-name-row">
                  <h1>${artisan.name}</h1>
                  <span class="rating-badge">★ ${artisan.rating} <small>(${artisan.reviews} reviews)</small></span>
                </div>
                <p class="profile-location">📍 ${artisan.location}</p>
                <p class="profile-category">${this.getCategoryIcon(artisan.category)} ${artisan.category.charAt(0).toUpperCase() + artisan.category.slice(1)}</p>
                <div class="profile-stats">
                  <div class="stat">
                    <strong>${artisan.experience}</strong>
                    <span>Experience</span>
                  </div>
                  <div class="stat">
                    <strong>${artisan.completedJobs}+</strong>
                    <span>Jobs Done</span>
                  </div>
                  <div class="stat">
                    <strong>${artisan.responseTime}</strong>
                    <span>Response Time</span>
                  </div>
                  <div class="stat">
                    <span class="availability-badge available">● Available</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="profile-body">
              <div class="profile-section-block">
                <h3>About</h3>
                <p>${artisan.bio}</p>
              </div>

              <div class="profile-section-block">
                <h3>Skills & Expertise</h3>
                <div class="profile-skills">
                  ${artisan.skills.map((s) => `<span class="skill-tag lg">${s}</span>`).join("")}
                </div>
              </div>

              <div class="profile-section-block">
                <h3>Pricing</h3>
                <p class="profile-price">${artisan.priceRange} <small>per job (estimate)</small></p>
              </div>

              <div class="profile-section-block">
                <h3>Contact</h3>
                <p>📞 ${artisan.phone}</p>
                <p>✉️ ${artisan.email}</p>
              </div>

              <button class="btn btn-primary btn-lg full-width" data-book="${artisan.id}">Hire ${artisan.name.split(" ")[0]}</button>
            </div>
          </div>
        </div>
      </section>
    `;
  },

  showBookingModal(id) {
    const artisan = artisans.find((a) => a.id === id);
    if (!artisan) return;

    this.selectedArtisan = artisan;
    const modal = document.getElementById("bookingModal");
    const body = document.getElementById("bookingModalBody");

    const today = new Date().toISOString().split("T")[0];

    body.innerHTML = `
      <div class="booking-artisan-info">
        <img src="${artisan.image}" alt="${artisan.name}">
        <div>
          <h4>${artisan.name}</h4>
          <p>${this.getCategoryIcon(artisan.category)} ${artisan.category} · ${artisan.location}</p>
          <p class="booking-price">${artisan.priceRange}</p>
        </div>
      </div>
      <form id="bookingForm">
        <div class="form-group">
          <label for="customerName">Your Full Name</label>
          <input type="text" id="customerName" class="form-input" placeholder="e.g., Chisom Obi" required>
        </div>
        <div class="form-group">
          <label for="customerPhone">Phone Number</label>
          <input type="tel" id="customerPhone" class="form-input" placeholder="e.g., 08031234567" required>
        </div>
        <div class="form-group">
          <label for="customerEmail">Email (optional)</label>
          <input type="email" id="customerEmail" class="form-input" placeholder="you@example.com">
        </div>
        <div class="form-group">
          <label for="jobDate">Preferred Date</label>
          <input type="date" id="jobDate" class="form-input" min="${today}" required>
        </div>
        <div class="form-group">
          <label for="jobLocation">Job Location</label>
          <input type="text" id="jobLocation" class="form-input" placeholder="e.g., Ikeja, Lagos" required>
        </div>
        <div class="form-group">
          <label for="jobDescription">Describe the Job</label>
          <textarea id="jobDescription" class="form-input form-textarea" rows="3" placeholder="Briefly describe what you need done..." required></textarea>
        </div>
        <button type="submit" class="btn btn-primary full-width btn-lg">Confirm Booking</button>
      </form>
    `;

    modal.style.display = "block";
    document.body.style.overflow = "hidden";
  },

  confirmBooking() {
    const form = document.getElementById("bookingForm");
    if (!form || !form.checkValidity()) {
      form?.reportValidity();
      return;
    }

    const booking = {
      id: Date.now(),
      artisanId: this.selectedArtisan.id,
      artisanName: this.selectedArtisan.name,
      artisanCategory: this.selectedArtisan.category,
      artisanImage: this.selectedArtisan.image,
      artisanLocation: this.selectedArtisan.location,
      customerName: document.getElementById("customerName").value,
      customerPhone: document.getElementById("customerPhone").value,
      customerEmail: document.getElementById("customerEmail").value,
      jobDate: document.getElementById("jobDate").value,
      jobLocation: document.getElementById("jobLocation").value,
      jobDescription: document.getElementById("jobDescription").value,
      status: "confirmed",
      createdAt: new Date().toISOString()
    };

    this.bookings.unshift(booking);
    localStorage.setItem("skilllink_bookings", JSON.stringify(this.bookings));
    this.updateBookingBadge();

    document.getElementById("bookingModal").style.display = "none";
    document.body.style.overflow = "";

    this.showSuccessModal(booking);
  },

  showSuccessModal(booking) {
    const modal = document.getElementById("successModal");
    const body = document.getElementById("successModalBody");

    body.innerHTML = `
      <div class="success-icon">✅</div>
      <h2>Booking Confirmed!</h2>
      <p>You've successfully hired <strong>${booking.artisanName}</strong>.</p>
      <div class="success-details">
        <p>📅 ${new Date(booking.jobDate).toLocaleDateString("en-NG", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
        <p>📍 ${booking.jobLocation}</p>
        <p>🛠️ ${booking.jobDescription.substring(0, 60)}...</p>
      </div>
      <p class="success-note">The artisan will contact you shortly at <strong>${booking.customerPhone}</strong>.</p>
      <button class="btn btn-primary" onclick="App.closeModal(); App.navigate('dashboard')">View My Bookings</button>
      <button class="btn btn-outline" onclick="App.closeModal(); App.navigate('home')">Back to Home</button>
    `;

    modal.style.display = "block";
  },

  renderDashboard() {
    const app = document.getElementById("app");

    app.innerHTML = `
      <section class="dashboard-section">
        <div class="container">
          <div class="dashboard-header">
            <h2>My Bookings</h2>
            <p>You have ${this.bookings.length} booking${this.bookings.length !== 1 ? "s" : ""}</p>
          </div>

          ${
            this.bookings.length === 0
              ? `<div class="empty-state">
                   <div class="empty-icon">📋</div>
                   <h3>No bookings yet</h3>
                   <p>Browse artisans and hire your first professional today!</p>
                   <button class="btn btn-primary" onclick="App.navigate('browse')">Browse Artisans</button>
                 </div>`
              : `<div class="bookings-list">
                   ${this.bookings
                     .map(
                       (b) => `
                     <div class="booking-card">
                       <div class="booking-card-left">
                         <img src="${b.artisanImage}" alt="${b.artisanName}">
                       </div>
                       <div class="booking-card-body">
                         <h4>${b.artisanName}</h4>
                         <p class="booking-meta">${this.getCategoryIcon(b.artisanCategory)} ${b.artisanCategory.charAt(0).toUpperCase() + b.artisanCategory.slice(1)} · ${b.artisanLocation}</p>
                         <p class="booking-meta">📅 ${new Date(b.jobDate).toLocaleDateString("en-NG", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}</p>
                         <p class="booking-meta">📍 ${b.jobLocation}</p>
                         <p class="booking-desc">"${b.jobDescription.substring(0, 80)}${b.jobDescription.length > 80 ? "..." : ""}"</p>
                       </div>
                       <div class="booking-card-right">
                         <span class="booking-status confirmed">${b.status.charAt(0).toUpperCase() + b.status.slice(1)}</span>
                         <small>${new Date(b.createdAt).toLocaleDateString("en-NG")}</small>
                       </div>
                     </div>
                   `
                     )
                     .join("")}
                 </div>`
          }
        </div>
      </section>
    `;
  },

  closeModal() {
    document.querySelectorAll(".modal").forEach((m) => {
      m.style.display = "none";
    });
    document.body.style.overflow = "";
  },

  updateBookingBadge() {
    const badges = document.querySelectorAll(".booking-badge");
    badges.forEach((badge) => {
      badge.textContent = this.bookings.length;
      badge.style.display = this.bookings.length > 0 ? "flex" : "none";
    });
  },

  getCategoryIcon(category) {
    const icons = {
      plumber: "🔧",
      electrician: "⚡",
      tailor: "✂️",
      carpenter: "🪚",
      painter: "🎨",
      welder: "🔩"
    };
    return icons[category] || "🛠️";
  }
};

document.addEventListener("DOMContentLoaded", () => App.init());
