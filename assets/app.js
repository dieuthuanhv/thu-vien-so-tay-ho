(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const menuButton = $(".menu-toggle"), nav = $("#primary-nav");
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const expanded = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("is-open", !expanded);
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("is-open"); menuButton.setAttribute("aria-expanded", "false");
    }));
  }
  const year=$("#year"); if(year) year.textContent=new Date().getFullYear();
  const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
  const normalize=value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").toLocaleLowerCase("vi").trim();
  const safeUrl=value=>{try{const u=new URL(String(value||""),location.href);return ["http:","https:"].includes(u.protocol)?u.href:"";}catch(_){return "";}};
  const apiUrl=String(window.TAYHO_DATA_API||"").trim();
  let books=[],videos=[],activities=[],activeCategory="",activeGrade="";
  const status=$("#search-status"),results=$("#book-results"),input=$("#search-input");
  function renderFilters(selector, values, current, setter){
    const target=$(selector);if(!target)return;target.replaceChildren();
    ["Tất cả",...values].forEach((value,i)=>{
      const button=make("button","filter-chip"+((i===0&&!current)||(i>0&&value===current)?" is-active":""),value);
      button.type="button";button.setAttribute("aria-pressed",String(i===0?!current:value===current));
      button.addEventListener("click",()=>{setter(i===0?"":value);searchBooks();renderFilters(selector,values,i===0?"":value,setter);});
      target.append(button);
    });
  }
  function renderBooks(list,hasFilter){
    if(!results)return;results.replaceChildren();
    if(!list.length){results.className="empty-state";results.append(make("span","empty-icon","▤"),make("h3","",hasFilter?"Chưa tìm thấy sách phù hợp":"Danh mục sách đang được cập nhật"),make("p","",hasFilter?"Thử thay đổi từ khóa hoặc bộ lọc lớp, thể loại.":"Thư viện sẽ cập nhật danh mục khi dữ liệu được duyệt công khai."));return;}
    results.className="book-grid";
    list.forEach(book=>{
      const card=make("article","book-result");
      const imageUrl=safeUrl(book.coverUrl);
      if(imageUrl){const img=make("img","book-cover");img.src=imageUrl;img.alt="Bìa sách "+(book.title||"");img.loading="lazy";img.onerror=()=>img.remove();card.append(img);}
      card.append(make("h3","",book.title||"Chưa có nhan đề"),make("p","book-meta",[book.author,book.category,book.grade?("Lớp "+book.grade):""].filter(Boolean).join(" · ")));
      if(book.description)card.append(make("p","book-description",book.description));
      results.append(card);
    });
  }
  function searchBooks(){
    const term=normalize(input?.value||"");
    const found=books.filter(b=>{
      const hay=normalize([b.title,b.author,b.category,b.grade,b.description].join(" "));
      const gradeText=String(b.grade||"").trim();
      const gradeMatch=!activeGrade||gradeText.split(/[;,]/).some(part=>{
        const range=part.trim().match(/^(\\d+)\\s*[-–]\\s*(\\d+)$/);
        if(range){const n=Number(activeGrade);return n>=Number(range[1])&&n<=Number(range[2]);}
        return part.trim()===activeGrade;
      });
      return (!term||hay.includes(term))&&(!activeCategory||b.category===activeCategory)&&gradeMatch;
    });
    renderBooks(found,Boolean(term||activeCategory||activeGrade));
    if(status)status.textContent=books.length?(term||activeCategory||activeGrade?("Tìm thấy "+found.length+" kết quả."):"Đang hiển thị "+found.length+" đầu sách."):"Danh mục sách chưa có dữ liệu công khai.";
  }
  const searchForm=$("#catalog-search");if(searchForm)searchForm.addEventListener("submit",e=>{e.preventDefault();searchBooks();});
  function renderVideos(){
    const target=$("#video-results");if(!target)return;target.replaceChildren();
    if(!videos.length){target.append(make("div","simple-placeholder","Video thư viện sẽ được cập nhật sau khi kết nối nguồn dữ liệu."));return;}
    videos.forEach(v=>{
      const card=make("article","video-card");const title=make("h3","",v.title||"Video thư viện");
      const meta=make("p","book-meta",v.category||"");card.append(title,meta);
      if(v.description)card.append(make("p","book-description",v.description));
      const url=safeUrl(v.url);
      if(url){const link=make("a","text-link","Xem video ↗");link.href=url;link.target="_blank";link.rel="noopener noreferrer";card.append(link);}
      target.append(card);
    });
  }
  function renderActivities(){
    const target=$("#activity-list");if(!target)return;target.replaceChildren();
    if(!activities.length){target.append(make("p","content-note","Chưa có hoạt động được công khai."));return;}
    activities.forEach(a=>{
      const card=make("article","activity-card");
      if(a.date)card.append(make("p","activity-date",a.date));
      card.append(make("h3","",a.title||"Hoạt động thư viện"));
      if(a.description)card.append(make("p","",a.description));
      const imageUrl=safeUrl(a.imageUrl);
      // Chỉ hiển thị URL ảnh thực sự; không coi liên kết tài liệu/trang web là ảnh.
      if(imageUrl&&/\.(png|jpe?g|webp|gif)(\?|$)/i.test(imageUrl)){
        const img=make("img","activity-image");img.src=imageUrl;img.alt=a.imageCaption||a.title||"Ảnh hoạt động";img.loading="lazy";img.onerror=()=>img.remove();card.append(img);
      }
      if(a.imageCaption)card.append(make("small","resource-note",a.imageCaption));
      target.append(card);
    });
  }
  async function loadSiteContent(){
    try{
      const response=await fetch("data/site-content.json");if(!response.ok)throw new Error("site content");
      const c=await response.json();
      if($("#hero-intro"))$("#hero-intro").textContent=c.intro||"";
      if($("#hero-tagline"))$("#hero-tagline").textContent=c.tagline||"";
      if($("#footer-slogan"))$("#footer-slogan").textContent=c.slogan||"";
      renderSimpleList("#resource-list",c.resources,"resource-card");
      renderSimpleList("#borrowing-steps",c.borrowing,"step-card",true);
      renderSimpleList("#location-list",c.locations,"location-card");
    }catch(e){console.error(e);}
  }
  function renderSimpleList(selector,items,cls,numbered=false){
    const target=$(selector);if(!target)return;target.replaceChildren();
    (items||[]).forEach((item,i)=>{const card=make("article",cls);if(numbered)card.append(make("span","step-number",String(i+1).padStart(2,"0")));card.append(make("h3","",item.title||""));card.append(make("p","",item.description||item.address||""));if(item.url){const a=make("a","resource-link","Mở tài nguyên ↗");a.href=item.url;a.target="_blank";a.rel="noopener noreferrer";card.append(a);}target.append(card);});
  }
  function loadJsonp(url){
    return new Promise((resolve,reject)=>{
      const callbackName="tayhoCallback_"+Date.now()+"_"+Math.random().toString(36).slice(2);
      const script=document.createElement("script");
      const separator=url.includes("?")?"&":"?";
      const cleanup=()=>{delete window[callbackName];script.remove();clearTimeout(timeout);};
      const timeout=setTimeout(()=>{cleanup();reject(new Error("API timeout"));},15000);
      window[callbackName]=data=>{cleanup();resolve(data);};
      script.onerror=()=>{cleanup();reject(new Error("Không tải được API thư viện"));};
      script.src=url+separator+"callback="+encodeURIComponent(callbackName)+"&t="+Date.now();
      document.head.append(script);
    });
  }
  async function loadLibraryData(){
    if(!apiUrl){if(status)status.textContent="Danh mục sẽ hiển thị sau khi cấu hình kết nối Google Sheets.";renderVideos();renderActivities();return;}
    try{
      const data=await loadJsonp(apiUrl);
      if(data.error)throw new Error(data.message||"API error");
      if(!Array.isArray(data.books)||!Array.isArray(data.videos)||!Array.isArray(data.activities))throw new Error("Cấu trúc dữ liệu API không hợp lệ");
      books=data.books;videos=data.videos;activities=data.activities;
      renderFilters("#category-filters",[...new Set(books.map(b=>b.category).filter(Boolean))].sort(),"",v=>activeCategory=v);
      renderFilters("#grade-filters",["1","2","3","4","5"],"",v=>activeGrade=v);
      searchBooks();renderVideos();renderActivities();
    }catch(error){
      console.error(error);
      if(status)status.textContent="Chưa tải được dữ liệu thư viện. Dữ liệu cũ không bị ghi đè; vui lòng thử lại sau.";
      if(results){results.className="empty-state";results.replaceChildren(make("h3","","Chưa kết nối được danh mục"),make("p","","Thư viện đang kiểm tra kết nối dữ liệu. Vui lòng thử lại sau."));}
      renderVideos();renderActivities();
    }
  }
  const requestForm=$("#borrow-request"),requestOutput=$("#request-output"),copyRequest=$("#copy-request"),requestStatus=$("#request-status");
  if(requestForm&&requestOutput&&copyRequest){
    requestForm.addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(requestForm);const student=String(fd.get("student")||"").trim(),className=String(fd.get("className")||"").trim(),book=String(fd.get("book")||"").trim(),note=String(fd.get("note")||"").trim();if(!student||!className||!book){if(requestStatus)requestStatus.textContent="Vui lòng điền đủ tên học sinh, lớp và tên sách.";return;}requestOutput.value=["YÊU CẦU MƯỢN SÁCH – THƯ VIỆN TRƯỜNG TIỂU HỌC TÂY HỒ","Tên học sinh: "+student,"Lớp: "+className,"Tên sách muốn mượn: "+book,note?"Lời nhắn: "+note:""].filter(Boolean).join("\n");requestOutput.hidden=false;copyRequest.disabled=false;if(requestStatus)requestStatus.textContent="Đã soạn nội dung trên thiết bị. Hãy sao chép và gửi qua kênh thư viện để được xác nhận.";});
    copyRequest.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(requestOutput.value);if(requestStatus)requestStatus.textContent="Đã sao chép. Hãy gửi nội dung cho thư viện.";}catch(e){requestOutput.focus();requestOutput.select();if(requestStatus)requestStatus.textContent="Hãy chọn và sao chép nội dung trong ô bên dưới."; }});
  }
  loadSiteContent();loadLibraryData();
})();
