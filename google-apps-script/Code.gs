/**
 * API JSONP công khai, chỉ đọc dữ liệu đã duyệt trong Google Sheets.
 * Không đặt thông tin cá nhân học sinh/phụ huynh trong các trang tính công khai.
 */
const SPREADSHEET_ID = "1vDoHvZX9a0DxnySI-ggzQzKWUGq5FPkatStCsqSyFtg";
const SHEETS = { books: "Sach", videos: "Video", activities: "HoatDong" };
const CACHE_SECONDS = 60;

function doGet(e) {
  const callback = e && e.parameter ? String(e.parameter.callback || "") : "";
  if (callback && !/^[A-Za-z_$][0-9A-Za-z_$]*$/.test(callback)) {
    return ContentService.createTextOutput("/* invalid callback */")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  try {
    const cache = CacheService.getScriptCache();
    const cached = cache.get("public-library-v1");
    const payload = cached ? JSON.parse(cached) : buildPayload_();
    if (!cached) cache.put("public-library-v1", JSON.stringify(payload), CACHE_SECONDS);
    const body = JSON.stringify(payload);
    if (callback) {
      return ContentService.createTextOutput(callback + "(" + body + ");")
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    const failure = { error: true, message: "Không thể đọc dữ liệu thư viện. Vui lòng kiểm tra cấu hình trang tính." };
    const body = JSON.stringify(failure);
    if (callback) return ContentService.createTextOutput(callback + "(" + body + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
    return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
  }
}
function buildPayload_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  return {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    books: readSheet_(ss, SHEETS.books).filter(isVisible_).map(mapBook_),
    videos: readSheet_(ss, SHEETS.videos).filter(isVisible_).map(mapVideo_),
    activities: readSheet_(ss, SHEETS.activities).filter(isVisible_).map(mapActivity_)
  };
}
function readSheet_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error("Missing sheet: " + name);
  const values = sheet.getDataRange().getDisplayValues();
  if (values.length < 2) return [];
  const headers = values[0].map(h => String(h).trim());
  return values.slice(1).filter(row => row.some(cell => String(cell).trim() !== "")).map(row => {
    const item = {};
    headers.forEach((header, i) => { if (header) item[header] = row[i] == null ? "" : String(row[i]).trim(); });
    return item;
  });
}
function isVisible_(row) {
  const value = String(row.HienThi || "").trim().toLocaleLowerCase("vi");
  return ["có", "co", "true", "yes", "1", "hiển thị", "hien thi"].includes(value);
}
function mapBook_(r) {
  return { id:r.MaSach||"", title:r.TenSach||"", author:r.TacGiaVaNguoiThamGia||"",
    category:r.TheLoai||"", grade:r.LopPhuHop||"", description:r.GioiThieu||"",
    coverUrl:safeImageUrl_(r.AnhBia), code:r.MaSach||"" };
}
function mapVideo_(r) {
  return { id:r.MaVideo||"", title:r.TieuDe||"", category:r.NhomVideo||"",
    url:safeHttpUrl_(r.DuongDan), relatedBookId:r.MaSachLienQuan||"", description:r.MoTa||"" };
}
function mapActivity_(r) {
  const imageUrl = safeImageUrl_(r.DuongDanAnh);
  return { id:r.MaHoatDong||"", date:r.Ngay||"", title:r.TieuDe||"",
    description:r.MoTa||"", imageUrl:imageUrl, imageCaption:imageUrl?(r.ChuThichAnh||""):"" };
}
function safeHttpUrl_(value) {
  const valueText = String(value || "").trim();
  return /^https?:\/\//i.test(valueText) ? valueText : "";
}
function safeImageUrl_(value) {
  const raw = String(value || "").trim();
  if (!raw || /th-hungvuong-danang\.violet\.vn/i.test(raw)) return "";
  if (/^https?:\/\//i.test(raw)) {
    return /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(raw) ? raw : "";
  }
  // Cho phép ảnh nội bộ của website, ví dụ images/ten-anh.png.
  if (/^(images|assets)\/[A-Za-z0-9._/-]+\.(png|jpe?g|webp|gif)$/i.test(raw) && !raw.includes("..")) return raw;
  return "";
}
