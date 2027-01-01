(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const config = window.TAYHO_CONFIG || {};
  const warning = $("#setup-warning"), loginPanel=$("#login-panel"), dashboard=$("#dashboard");
  const loginForm=$("#login-form"), loginStatus=$("#login-status"), recordForm=$("#record-form");
  const recordList=$("#record-list"), recordStatus=$("#record-status");
  const supabaseReady = Boolean(config.supabaseUrl && config.supabaseAnonKey && window.supabase?.createClient);
  if (!supabaseReady) {
    warning.hidden=false;
    warning.textContent="Chưa cấu hình kết nối Supabase. Quản trị viên cần tạo assets/config.js từ config.example.js và điền URL cùng khóa publishable/anon của dự án. Không đưa service_role key vào website.";
    loginForm.querySelector("button").disabled=true;
    return;
  }
  const db=window.supabase.createClient(config.supabaseUrl,config.supabaseAnonKey);
  const definitions={
    books:{title:"Danh mục sách",table:"books",fields:[
      ["title","Nhan đề","text",true],["author","Tác giả","text"],["publisher","Nhà xuất bản","text"],["publication_year","Năm xuất bản","number"],["isbn","ISBN","text"],["category","Thể loại","text"],["grade","Khối lớp","text"],["subject","Môn học","text"],["description","Mô tả","textarea"],["cover_url","Đường dẫn ảnh bìa","url"],["shelf_location","Vị trí kệ","text"],["inventory_code","Mã đăng ký cá biệt","text"],["availability","Tình trạng","select",true,["unknown","available","on_loan","reference_only"]],["is_published","Hiển thị công khai","checkbox"]
    ]},
    posts:{title:"Bài viết",table:"posts",fields:[
      ["title","Tiêu đề","text",true],["slug","Đường dẫn (slug)","text",true],["excerpt","Tóm tắt","textarea"],["body","Nội dung","textarea"],["cover_url","Đường dẫn ảnh","url"],["category","Chuyên mục","text"],["published_at","Ngày đăng","datetime-local"],["is_published","Hiển thị công khai","checkbox"]
    ]},
    videos:{title:"Video",table:"videos",fields:[
      ["title","Tên video","text",true],["description","Mô tả","textarea"],["video_url","Đường dẫn video","url",true],["thumbnail_url","Đường dẫn ảnh đại diện","url"],["category","Chuyên mục","text"],["published_at","Ngày đăng","datetime-local"],["is_published","Hiển thị công khai","checkbox"]
    ]}
  };
  let active="books", rows=[], editing=null;
  const esc = value => String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  async function checkSession(){
    const {data:{session}}=await db.auth.getSession();
    if(!session){loginPanel.hidden=false;dashboard.hidden=true;return;}
    const {data:profile,error}=await db.from("profiles").select("display_name,role").eq("id",session.user.id).maybeSingle();
    if(error||!profile||!["admin","editor"].includes(profile.role)){
      await db.auth.signOut();loginStatus.textContent="Tài khoản chưa được cấp quyền quản trị nội dung.";loginPanel.hidden=false;dashboard.hidden=true;return;
    }
    loginPanel.hidden=true;dashboard.hidden=false;
    $("#admin-identity").textContent=profile.display_name||session.user.email;
    $("#admin-role").textContent=profile.role==="admin"?"Quản trị viên":"Biên tập viên";
    await loadRows();
  }
  loginForm.addEventListener("submit",async e=>{
    e.preventDefault();loginStatus.textContent="Đang đăng nhập…";
    const fd=new FormData(loginForm);
    const {error}=await db.auth.signInWithPassword({email:fd.get("email"),password:fd.get("password")});
    loginStatus.textContent=error?"Không đăng nhập được. Kiểm tra tài khoản hoặc liên hệ quản trị viên.":"";
    if(!error)await checkSession();
  });
  $("#logout-button").addEventListener("click",async()=>{await db.auth.signOut();recordForm.hidden=true;await checkSession();});
  async function loadRows(){
    const def=definitions[active];recordStatus.textContent="Đang tải dữ liệu…";
    const {data,error}=await db.from(def.table).select("*").order("updated_at",{ascending:false});
    if(error){recordStatus.textContent="Không tải được dữ liệu. Kiểm tra cấu hình RLS và quyền tài khoản.";return;}
    rows=data||[];recordStatus.textContent=rows.length+" bản ghi.";renderRows();
  }
  function renderRows(){
    recordList.replaceChildren();
    if(!rows.length){const empty=document.createElement("p");empty.className="admin-empty";empty.textContent="Chưa có dữ liệu. Chỉ thêm thông tin đã được kiểm chứng.";recordList.append(empty);return;}
    rows.forEach(row=>{
      const item=document.createElement("article");item.className="admin-record";
      const info=document.createElement("div");const h=document.createElement("h3");h.textContent=row.title||"Chưa có tiêu đề";
      const p=document.createElement("p");p.textContent=(row.author||row.category||row.video_url||"")+(row.is_published?" · Đang công khai":" · Bản nháp");
      info.append(h,p);
      const actions=document.createElement("div");actions.className="admin-record-actions";
      const edit=document.createElement("button");edit.type="button";edit.textContent="Sửa";edit.addEventListener("click",()=>showForm(row));
      const del=document.createElement("button");del.type="button";del.textContent="Xóa";del.className="danger";del.addEventListener("click",()=>removeRow(row));
      actions.append(edit,del);item.append(info,actions);recordList.append(item);
    });
  }
  function showForm(row=null){
    editing=row?.id||null;const def=definitions[active];recordForm.replaceChildren();
    def.fields.forEach(([name,label,type,required,options])=>{
      const wrap=document.createElement("label");wrap.textContent=label;
      if(type==="checkbox"){wrap.className="full";const input=document.createElement("input");input.type="checkbox";input.name=name;input.checked=Boolean(row?.[name]);wrap.append(input);}
      else if(type==="textarea"){wrap.className="full";const input=document.createElement("textarea");input.name=name;input.required=Boolean(required);input.value=row?.[name]||"";wrap.append(input);}
      else if(type==="select"){const input=document.createElement("select");input.name=name;options.forEach(v=>{const o=document.createElement("option");o.value=v;o.textContent=({unknown:"Chưa xác định",available:"Có thể mượn",on_loan:"Đang cho mượn",reference_only:"Chỉ đọc tại chỗ"})[v]||v;input.append(o);});input.value=row?.[name]||"unknown";wrap.append(input);}
      else {const input=document.createElement("input");input.type=type;input.name=name;input.required=Boolean(required);let value=row?.[name]??"";if(type==="datetime-local"&&value)value=String(value).slice(0,16);input.value=value;wrap.append(input);}
      recordForm.append(wrap);
    });
    const actions=document.createElement("div");actions.className="admin-form-actions";
    const save=document.createElement("button");save.type="submit";save.className="button button-primary";save.textContent="Lưu nội dung";
    const cancel=document.createElement("button");cancel.type="button";cancel.className="button button-outline";cancel.textContent="Hủy";cancel.addEventListener("click",()=>{recordForm.hidden=true;editing=null;});
    actions.append(save,cancel);recordForm.append(actions);recordForm.hidden=false;recordForm.scrollIntoView({behavior:"smooth",block:"start"});
  }
  $("#new-record").addEventListener("click",()=>showForm());
  document.querySelectorAll(".admin-tab").forEach(tab=>tab.addEventListener("click",()=>{
    document.querySelectorAll(".admin-tab").forEach(t=>t.classList.toggle("is-active",t===tab));
    active=tab.dataset.tab;$("#editor-title").textContent=definitions[active].title;recordForm.hidden=true;editing=null;loadRows();
  }));
  recordForm.addEventListener("submit",async e=>{
    e.preventDefault();const payload={};
    definitions[active].fields.forEach(([name,,type])=>{
      const input=recordForm.elements[name];
      if(type==="checkbox")payload[name]=input.checked;
      else if(type==="number")payload[name]=input.value?Number(input.value):null;
      else if(type==="datetime-local")payload[name]=input.value?new Date(input.value).toISOString():null;
      else payload[name]=input.value.trim()||null;
    });
    if(active==="posts"&&payload.slug)payload.slug=payload.slug.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
    recordStatus.textContent="Đang lưu…";
    const query=editing?db.from(definitions[active].table).update(payload).eq("id",editing):db.from(definitions[active].table).insert(payload);
    const {error}=await query;
    if(error){recordStatus.textContent="Lưu không thành công. Kiểm tra dữ liệu bắt buộc, quyền tài khoản và cấu hình cơ sở dữ liệu.";return;}
    recordStatus.textContent="Đã lưu.";recordForm.hidden=true;editing=null;await loadRows();
  });
  async function removeRow(row){
    if(!confirm("Xóa bản ghi “"+(row.title||"")+"”? Thao tác này không thể hoàn tác."))return;
    const {error}=await db.from(definitions[active].table).delete().eq("id",row.id);
    recordStatus.textContent=error?"Không xóa được. Kiểm tra quyền tài khoản.":"Đã xóa bản ghi.";
    if(!error)await loadRows();
  }
  checkSession();
})();