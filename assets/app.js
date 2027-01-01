(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const menuButton = $(".menu-toggle");
  const nav = $("#primary-nav");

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

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  const make = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };

  async function loadJSON(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error("Không tải được " + path);
    return response.json();
  }

  async function loadSiteContent() {
    try {
      const content = await loadJSON("data/site-content.json");
      if ($("#hero-intro")) $("#hero-intro").textContent = content.intro || "";
      if ($("#hero-tagline")) $("#hero-tagline").textContent = content.tagline || "";
      if ($("#footer-slogan")) $("#footer-slogan").textContent = content.slogan || "";
      renderList("#activity-list", content.activities, "activity-card", "icon");
      renderList("#resource-list", content.resources, "resource-card");
      renderList("#borrowing-steps", content.borrowing, "step-card", null, true);
      renderList("#location-list", content.locations, "location-card");
      renderCategoryFilters(content.categories || []);
    } catch (error) {
      console.error(error);
      ["#activity-list", "#resource-list", "#borrowing-steps", "#location-list"].forEach(selector => {
        const target = $(selector);
        if (target) target.textContent = "Nội dung đang được cập nhật.";
      });
    }
  }

  function renderList(selector, items, cardClass, iconField, numbered = false) {
    const target = $(selector);
    if (!target) return;
    target.replaceChildren();
    (items || []).forEach((item, index) => {
      const card = make("article", cardClass);
      if (numbered) card.append(make("span", "step-number", String(index + 1).padStart(2, "0")));
      else if (iconField && item[iconField]) card.append(make("span", "activity-icon", item[iconField]));
      const title = make("h3", "", item.title || "");
      const description = make("p", "", item.description || item.address || "");
      card.append(title, description);
      if (item.url) {
        const link = make("a", "resource-link", "Mở tài nguyên ↗");
        link.href = item.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        card.append(link);
      }
      if (item.note) card.append(make("small", "resource-note", item.note));
      target.append(card);
    });
  }

  function renderCategoryFilters(categories) {
    const target = $("#category-filters");
    if (!target) return;
    target.replaceChildren();
    const all = ["Tất cả", ...categories];
    all.forEach((category, index) => {
      const button = make("button", "filter-chip" + (index === 0 ? " is-active" : ""), category);
      button.type = "button";
      button.dataset.category = index === 0 ? "" : category;
      button.setAttribute("aria-pressed", index === 0 ? "true" : "false");
      button.addEventListener("click", () => {
        target.querySelectorAll("button").forEach(chip => {
          const active = chip === button;
          chip.classList.toggle("is-active", active);
          chip.setAttribute("aria-pressed", String(active));
        });
        activeCategory = button.dataset.category;
        searchCatalog();
      });
      target.append(button);
    });
  }

  let catalog = [];
  let activeCategory = "";
  const form = $("#catalog-search");
  const input = $("#search-input");
  const status = $("#search-status");
  const results = $("#book-results");

  const normalize = value => String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d").replace(/Đ/g, "D")
    .toLocaleLowerCase("vi").trim();

  function renderBooks(books, hasQuery) {
    if (!results) return;
    results.replaceChildren();
    if (!books.length) {
      results.className = "empty-state";
      results.append(
        make("span", "empty-icon", "▤"),
        make("h3", "", hasQuery ? "Chưa tìm thấy sách phù hợp" : "Danh mục sách đang được cập nhật"),
        make("p", "", hasQuery
          ? "Thư viện chưa có dữ liệu phù hợp với từ khóa hoặc bộ lọc này. Em có thể hỏi giáo viên hoặc cán bộ thư viện."
          : "Danh mục sẽ được bổ sung khi dữ liệu thư mục được đối chiếu. Không hiển thị sách minh họa như sách có thật.")
      );
      return;
    }
    results.className = "book-grid";
    books.forEach(book => {
      const card = make("article", "book-result");
      const title = make("h3", "", book.title || "Chưa có nhan đề");
      const meta = make("p", "book-meta", [book.author, book.category, book.grade].filter(Boolean).join(" · "));
      card.append(title, meta);
      if (book.description) card.append(make("p", "book-description", book.description));
      results.append(card);
    });
  }

  function searchCatalog() {
    const term = normalize(input?.value || "");
    const matches = catalog.filter(book => {
      const text = normalize([book.title, book.author, book.category, book.grade, book.subject].filter(Boolean).join(" "));
      return (!term || text.includes(term)) && (!activeCategory || book.category === activeCategory);
    });
    renderBooks(matches, Boolean(term || activeCategory));
    if (status) {
      if (!catalog.length) status.textContent = "Danh mục sách chưa được nhập. Thư viện sẽ cập nhật sau khi đối chiếu dữ liệu.";
      else if (term || activeCategory) status.textContent = "Tìm thấy " + matches.length + " kết quả.";
      else status.textContent = "Đang hiển thị " + matches.length + " đầu sách.";
    }
  }

  if (form) form.addEventListener("submit", event => {
    event.preventDefault();
    searchCatalog();
  });

  const requestForm = $("#borrow-request");
  const requestOutput = $("#request-output");
  const copyRequest = $("#copy-request");
  const requestStatus = $("#request-status");
  if (requestForm && requestOutput && copyRequest) {
    requestForm.addEventListener("submit", event => {
      event.preventDefault();
      const formData = new FormData(requestForm);
      const student = String(formData.get("student") || "").trim();
      const className = String(formData.get("className") || "").trim();
      const book = String(formData.get("book") || "").trim();
      const note = String(formData.get("note") || "").trim();
      if (!student || !className || !book) {
        if (requestStatus) requestStatus.textContent = "Vui lòng điền đủ tên học sinh, lớp và tên sách.";
        return;
      }
      const message = [
        "YÊU CẦU MƯỢN SÁCH – THƯ VIỆN TRƯỜNG TIỂU HỌC TÂY HỒ",
        "Tên học sinh: " + student,
        "Lớp: " + className,
        "Tên sách muốn mượn: " + book,
        note ? "Lời nhắn: " + note : ""
      ].filter(Boolean).join("\\n");
      requestOutput.value = message;
      requestOutput.hidden = false;
      copyRequest.disabled = false;
      if (requestStatus) requestStatus.textContent = "Đã soạn nội dung trên thiết bị. Hãy sao chép và gửi qua Zalo thư viện để được xác nhận.";
    });
    copyRequest.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(requestOutput.value);
        if (requestStatus) requestStatus.textContent = "Đã sao chép. Hãy mở Zalo và gửi nội dung cho thư viện.";
      } catch (error) {
        requestOutput.focus();
        requestOutput.select();
        if (requestStatus) requestStatus.textContent = "Thiết bị không hỗ trợ sao chép tự động. Hãy chọn và sao chép nội dung trong ô bên dưới.";
      }
    });
  }

  loadSiteContent();
  loadJSON("data/catalog.json")
    .then(data => {
      catalog = Array.isArray(data.books) ? data.books : [];
      searchCatalog();
    })
    .catch(error => {
      console.error(error);
      if (status) status.textContent = "Chưa tải được danh mục. Vui lòng thử lại sau.";
    });
})();