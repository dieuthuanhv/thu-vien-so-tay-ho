# Thư viện số Trường Tiểu học Tây Hồ

Cổng thư viện số chung của Trường Tiểu học Tây Hồ.

## Nguồn tham chiếu và nguyên tắc sử dụng

Dự án chỉ sử dụng hai website đã được chỉ định:
1. Website Thư viện số Tây Hồ: https://imaginative-medovik-a49f59.netlify.app/ — nguồn dữ liệu và nội dung hiện hành của thư viện.
2. Website thư viện mẫu: https://website-thu-vien-mau.pages.dev/ — chỉ tham khảo cách tổ chức thông tin, bố cục và chức năng.

Dữ liệu thực tế của Tây Hồ phải lấy từ website Thư viện số Tây Hồ và được giữ đúng trạng thái cập nhật tại nguồn. Website mẫu không phải nguồn dữ liệu của trường; không nhập tên, số liệu, sách, liên hệ hoặc nội dung minh họa của website mẫu vào dữ liệu chính thức.

Không sử dụng bất kỳ website, repository, mã nguồn, giao diện, nội dung hay dữ liệu nào ngoài hai nguồn tham chiếu nêu trên và thông tin chính thức do nhà trường cung cấp trực tiếp.

## Phiên bản khởi tạo

Nền tảng giao diện tĩnh ban đầu gồm:
- Trang chủ responsive, nhận diện xanh lá – trắng.
- Điều hướng trên thiết bị di động.
- Khu vực tra cứu sách, đọc dữ liệu từ `data/catalog.json`.
- Các khu vực giới thiệu sách, video, tin tức – hoạt động và góc đọc trực tuyến.

## Chạy thử

Có thể mở `index.html` bằng trình duyệt hoặc triển khai thư mục này lên GitHub Pages, Netlify hay Cloudflare Pages. Khi chạy qua máy chủ tĩnh, chức năng tìm kiếm đọc tệp JSON.

## Nguyên tắc dữ liệu

- Không đưa dữ liệu giả lập vào danh mục chính thức.
- Không tự suy đoán hoặc tự bổ sung dữ liệu còn thiếu trên website nguồn.
- Không hiển thị số liệu tổng toàn trường khi chưa có dữ liệu đã xác minh.
- Chỉ đăng tài liệu số khi đã kiểm tra quyền sử dụng và chia sẻ.
- Không thu thập thông tin cá nhân học sinh nếu chưa có quy trình, mục đích và biện pháp bảo vệ phù hợp.
- Khi website nguồn thay đổi, đối chiếu và cập nhật dữ liệu tương ứng trong dự án; không tự ý sửa website nguồn.

## Các hạng mục tiếp theo

1. Đối chiếu nội dung hiện hành trên website Thư viện số Tây Hồ.
2. Dùng website mẫu để tham khảo cấu trúc trình bày và chức năng, không lấy dữ liệu mẫu.
3. Chuẩn hóa dữ liệu sách theo hồ sơ và dữ liệu thực tế được cập nhật.
4. Bổ sung trang chi tiết sách, bộ lọc và tìm kiếm nâng cao.
5. Xây dựng backend, cơ sở dữ liệu, đăng nhập quản trị và phân quyền.
6. Xây dựng quản trị bài viết, video, tài nguyên và yêu cầu bạn đọc.
7. Kiểm thử, triển khai bản thử nghiệm; chỉ chuyển sang vận hành chính thức sau khi nhà trường duyệt.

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
