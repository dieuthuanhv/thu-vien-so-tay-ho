(() => {
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#primary-nav");
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const expanded = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("is-open", !expanded);
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
    }));
  }

  const year = document.querySelector("#year");
  if (year) year.textContent = new Date().getFullYear();

  const form = document.querySelector("#catalog-search");
  const input = document.querySelector("#search-input");
  const status = document.querySelector("#search-status");
  const results = document.querySelector("#book-results");

  async function loadCatalog() {
    try {
      const response = await fetch("data/catalog.json");
      if (!response.ok) throw new Error("Không tải được danh mục");
      const data = await response.json();
      return Array.isArray(data.books) ? data.books : [];
    } catch (error) {
      return [];
    }
  }

  function renderBooks(books) {
    if (!results) return;
    if (!books.length) {
      results.className = "empty-state";
      results.innerHTML = '<span class="empty-icon" aria-hidden="true">▤</span><h3>Chưa tìm thấy dữ liệu phù hợp</h3><p>Danh mục sách đang được thư viện chuẩn hóa. Vui lòng thử lại sau khi dữ liệu được cập nhật.</p>';
      return;
    }
    results.className = "book-grid";
    results.replaceChildren(...books.map(book => {
      const card = document.createElement("article");
      card.className = "book-result";
      const title = document.createElement("h3");
      title.textContent = book.title || "Chưa có nhan đề";
      const meta = document.createElement("p");
      meta.textContent = [book.author, book.category, book.grade].filter(Boolean).join(" · ");
      card.append(title, meta);
      return card;
    }));
  }

  if (form && input) {
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const term = input.value.trim().toLocaleLowerCase("vi");
      if (!term) {
        if (status) status.textContent = "Nhập tên sách, tác giả hoặc chủ đề để tìm kiếm.";
        return;
      }
      const books = await loadCatalog();
      const matches = books.filter(book =>
        [book.title, book.author, book.category, book.grade, book.subject]
          .filter(Boolean).join(" ").toLocaleLowerCase("vi").includes(term)
      );
      if (status) status.textContent = matches.length
        ? "Tìm thấy " + matches.length + " kết quả."
        : "Chưa có kết quả phù hợp trong danh mục hiện tại.";
      renderBooks(matches);
    });
  }
})();