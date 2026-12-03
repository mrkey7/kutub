(() => {
  const books = window.KUTUB_BOOKS || [];
  const defaultSettings = { showAbout: true };

  async function loadSettings() {
    try {
      const response = await fetch("assets/data/settings.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return { ...defaultSettings, ...await response.json() };
    } catch (error) {
      console.warn("Pengaturan KUTUB gagal dimuat; menggunakan nilai bawaan.", error);
      return defaultSettings;
    }
  }

  function applySettings(settings) {
    const aboutBlock = document.getElementById("tentang");
    const aboutLink = [...document.querySelectorAll(".main-nav a")].find(link => link.getAttribute("href") === "#tentang");
    aboutBlock.hidden = !settings.showAbout;
    if (aboutLink) aboutLink.hidden = !settings.showAbout;
  }
  const grid = document.getElementById("book-grid");
  const search = document.getElementById("book-search");
  const count = document.getElementById("result-count");
  const empty = document.getElementById("empty-state");
  const chips = [...document.querySelectorAll(".category-chip")];
  let activeCategory = "Semua";

  const card = book => `
    <article class="book-card">
      <a class="book-cover ${book.tone}" href="#${book.id}" aria-label="Buka ${book.title}">
        <span class="cover-top">KUTUB <i>•</i> KOLEKSI KITAB</span>
        <span class="cover-arabic" lang="ar" dir="rtl">${book.mark}</span>
        <span class="cover-title">${book.title}</span>
        <span class="cover-author">${book.author}</span>
        <span class="cover-bottom">مكتبة كُتُب</span>
      </a>
      <div class="book-meta"><div><h3>${book.title}</h3><p>${book.author}</p></div><span class="book-category">${book.category}</span></div>
    </article>`;

  function render() {
    const term = search.value.trim().toLocaleLowerCase("id");
    const visible = books.filter(book => {
      const matchesCategory = activeCategory === "Semua" || book.category === activeCategory;
      const matchesTerm = [book.title, book.author, book.category].join(" ").toLocaleLowerCase("id").includes(term);
      return matchesCategory && matchesTerm;
    });
    grid.innerHTML = visible.map(card).join("");
    count.textContent = `${visible.length} kitab`;
    empty.hidden = visible.length !== 0;
    grid.hidden = visible.length === 0;
  }

  chips.forEach(chip => chip.addEventListener("click", () => {
    activeCategory = chip.dataset.category;
    chips.forEach(item => item.classList.toggle("active", item === chip));
    render();
  }));
  search.addEventListener("input", render);
  const searchToggle = document.getElementById("search-toggle");
  const searchPanel = document.getElementById("search-panel");
  searchToggle.addEventListener("click", () => {
    const open = searchPanel.hidden;
    searchPanel.hidden = !open;
    searchToggle.setAttribute("aria-expanded", String(open));
    searchToggle.setAttribute("aria-label", open ? "Tutup pencarian" : "Buka pencarian");
    if (open) search.focus();
  });

  document.getElementById("year").textContent = new Date().getFullYear();
  const themeToggle = document.getElementById("theme-toggle");
  themeToggle.addEventListener("click", () => {
    const light = document.body.classList.toggle("light");
    themeToggle.setAttribute("aria-label", light ? "Aktifkan tema gelap" : "Aktifkan tema terang");
  });
  const menuToggle = document.getElementById("menu-toggle");
  menuToggle.addEventListener("click", () => {
    const open = document.querySelector(".main-nav").classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  loadSettings().then(settings => {
    applySettings(settings);
    render();
  });
})();