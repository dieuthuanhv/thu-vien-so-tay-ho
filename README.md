# Thư viện số Trường Tiểu học Tây Hồ

Cổng thư viện số chung toàn trường. Repository này được tạo riêng, không thay thế hoặc ghi đè repository cũ `thu-vien-so-hung-vuong`.

## Phiên bản khởi tạo

Đây là nền tảng giao diện tĩnh ban đầu, gồm:
- Trang chủ responsive, nhận diện xanh lá – trắng.
- Điều hướng trên thiết bị di động.
- Khu vực tra cứu sách, đọc dữ liệu từ `data/catalog.json`.
- Các khu vực giới thiệu sách, video, tin tức – hoạt động và góc đọc trực tuyến.

## Chạy thử

Có thể mở `index.html` bằng trình duyệt hoặc triển khai thư mục này lên GitHub Pages, Netlify hay Cloudflare Pages. Khi chạy qua máy chủ tĩnh, chức năng tìm kiếm đọc tệp JSON.

## Nguyên tắc dữ liệu

- Không đưa dữ liệu giả lập vào danh mục chính thức.
- Chỉ nhập sách sau khi đối chiếu hồ sơ thư viện.
- Không hiển thị số liệu tổng toàn trường khi chưa có dữ liệu đã xác minh.
- Chỉ đăng tài liệu số khi đã kiểm tra quyền sử dụng và chia sẻ.
- Không thu thập thông tin cá nhân học sinh nếu chưa có quy trình, mục đích và biện pháp bảo vệ phù hợp.

## Các hạng mục tiếp theo

1. Khảo sát và kế thừa có chọn lọc nội dung từ website cũ và website mẫu.
2. Chuẩn hóa dữ liệu sách và quy tắc phân loại.
3. Bổ sung trang chi tiết sách, bộ lọc và tìm kiếm nâng cao.
4. Xây dựng backend, cơ sở dữ liệu, đăng nhập quản trị và phân quyền.
5. Xây dựng quản trị bài viết, video, tài nguyên và yêu cầu bạn đọc.
6. Kiểm thử, triển khai bản thử nghiệm; chỉ chuyển sang vận hành chính thức sau khi nhà trường duyệt.

## Cấu trúc

```
index.html
assets/
  app.js
  style.css
data/
  catalog.json
README.md
```
