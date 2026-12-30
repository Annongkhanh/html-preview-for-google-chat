# HTML Preview for Google Chat

[English](README.md) | **Tiếng Việt**

Tiện ích Chrome giúp hiển thị file `.html` trong Google Chat thành trang web hoàn chỉnh.
Nếu không có tiện ích này, khi bấm vào file `.html` trong Chat, bạn chỉ thấy mã nguồn.

- Bấm vào file `.html` để mở trong tab mới.
- Nếu không muốn rời Chat, bạn có thể mở file ngay trên Chat. Xem phần
  [Tùy chọn](#tùy-chọn).
- Bấm **Download** để tải file về.

## Tùy chọn

Bấm biểu tượng của tiện ích trên thanh công cụ Chrome để chọn nơi mở file. Nếu
không thấy biểu tượng, hãy bấm biểu tượng mảnh ghép trước.

- **In a new tab** (trong tab mới, mặc định)
- **On top of Chat** (ngay trên Chat): nhấn `Esc` hoặc bấm **Close** để quay lại
  Chat, hoặc bấm **Open in new tab** để chuyển file sang tab riêng.

## Cài đặt

1. [Tải file ZIP](https://github.com/Annongkhanh/html-preview-for-google-chat/archive/refs/heads/main.zip)
   và giải nén.
2. Chuyển thư mục đến một nơi cố định. Chrome chạy tiện ích từ thư mục này, nên
   tiện ích sẽ ngừng hoạt động nếu bạn di chuyển hoặc xóa thư mục.
3. Mở `chrome://extensions` và bật **Developer mode** (Chế độ dành cho nhà phát
   triển) ở góc trên bên phải.
4. Bấm **Load unpacked** (Tải tiện ích đã giải nén) và chọn thư mục có chứa file
   `manifest.json`.
5. Tải lại tất cả các tab Google Chat đang mở.

Nếu Chrome báo **Manifest file is missing or unreadable**, bạn đã chọn thư mục bên
ngoài. Khi giải nén, có thể có một thư mục nằm trong thư mục khác, nên hãy chọn
thư mục bên trong.

Nếu không thấy nút **Load unpacked** hoặc nút này bị chặn, có thể công ty đang
quản lý Chrome của bạn. Hãy hỏi bộ phận IT.

## Cập nhật

1. [Tải lại file ZIP](https://github.com/Annongkhanh/html-preview-for-google-chat/archive/refs/heads/main.zip)
   và giải nén ở một nơi khác, **không** giải nén vào bên trong thư mục cũ.
2. Xóa thư mục cũ, tức là thư mục bạn đã chọn khi cài đặt. Để tìm thư mục này, mở
   `chrome://extensions`, bấm **Details** (Chi tiết) trên tiện ích và xem mục **Loaded
   from**.
3. Đặt thư mục mới vào đúng vị trí cũ, với đúng tên cũ. File `manifest.json` phải nằm
   ngay bên trong thư mục này.
4. Trong `chrome://extensions`, bấm biểu tượng tải lại trên tiện ích và kiểm tra xem
   số phiên bản đã thay đổi chưa.
5. Tải lại tất cả các tab Google Chat đang mở.

Nếu bạn cài đặt bằng `git clone`, hãy chạy `git pull` thay cho các bước 1 đến 3.

## An toàn

**Chỉ mở file từ người bạn tin tưởng.** File được chạy như một trang web đầy đủ,
có script, biểu mẫu và quyền truy cập internet.

- File không thể đọc tin nhắn, cookie hay tài khoản Google của bạn.
- File có thể hiển thị biểu mẫu đăng nhập giả. Không bao giờ nhập mật khẩu vào file.
- File có thể báo cho người gửi biết rằng bạn đã mở nó.

## Quyền riêng tư

Tiện ích không thu thập dữ liệu và không có máy chủ riêng. Tiện ích tải file bạn
bấm vào từ Google bằng tài khoản bạn đang đăng nhập. Tên và địa chỉ của file được
lưu trên máy của bạn trong 30 ngày, để tab xem trước vẫn hoạt động sau khi Chrome
khởi động lại. Tiện ích không bao giờ lưu nội dung file, trừ khi bạn tải file về.

| Quyền | Lý do cần |
| --- | --- |
| `chat.google.com` | Nhận biết khi bạn bấm vào file `.html` và hiển thị bản xem trước |
| `drive.google.com` | Tải nội dung file, vì Chat hiển thị file qua trình xem của Drive |
| `*.usercontent.google.com`, `*.googleusercontent.com` | Tải nội dung file khi Chat lưu file ở đó |
| `downloads` | Hiển thị file `.html` từ Chat thay vì tải về máy |
| `storage` | Lưu tùy chọn của bạn, đồng thời chuyển tên và địa chỉ file đến trang xem trước |

## Hạn chế

- Hoạt động trên `chat.google.com`. Với Chat trong Gmail, chỉ những file được bấm
  tải về mới được hiển thị, trong một tab mới.
- Các file dùng `localStorage` hoặc cookie có thể không hoạt động.
- Tiện ích dựa vào những phần của Google Chat và Drive không phải là API công
  khai, nên có thể bị lỗi khi Google cập nhật.

Dự án này không liên kết với Google và không được Google chứng thực.

## Giấy phép

[MIT](LICENSE)
