/**
 * API công khai cho Thư viện số Trường Tiểu học Tây Hồ.
 * Chỉ xuất các bản ghi có HienThi = "Có".
 * Không đặt thông tin cá nhân học sinh/phụ huynh trong ba trang tính này.
 */
const SPREADSHEET_ID = "1vDoHvZX9a0DxnySI-ggzQzKWUGq5FPkatStCsqSyFtg";
const SHEETS = { books: "Sach", videos: "Video", activities: "HoatDong" };
const CACHE_SECONDS = 60;

function doGet() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get("public-library-v1");
  if (cached) return json_(JSON.parse(cached));

  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const payload = {
      schemaVersion: 1,
      generatedAt: new Date().toISOString(),
      books: readSheet_(ss, SHEETS.books).filter(isVisible_).map(mapBook_),
      videos: readSheet_(ss, SHEETS.videos).filter(isVisible_).map(mapVideo_),
      activities: readSheet_(ss, SHEETS.activities).filter(isVisible_).map(mapActivity_)
    };
    const serialized = JSON.stringify(payload);
    cache.put("public-library-v1", serialized, CACHE_SECONDS);
    return json_(payload);
  } catch (error) {
    return json_({ error: true, message: "Không thể đọc dữ liệu thư viện.", detail: String(error) });
  }
}

function readSheet_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error("Không tìm thấy trang tính: " + name);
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
    coverUrl:r.AnhBia||"", code:r.MaSach||"" };
}
function mapVideo_(r) {
  return { id:r.MaVideo||"", title:r.TieuDe||"", category:r.NhomVideo||"",
    url:r.DuongDan||"", relatedBookId:r.MaSachLienQuan||"", description:r.MoTa||"" };
}
function mapActivity_(r) {
  return { id:r.MaHoatDong||"", date:r.Ngay||"", title:r.TieuDe||"",
    description:r.MoTa||"", imageUrl:r.DuongDanAnh||"", imageCaption:r.ChuThichAnh||"" };
}
function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
