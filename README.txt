LỚP HỌC ROBOT v2 – Alex, Sarah, Linda
Gọi tên là robot xuất hiện · giọng Gemini tự nhiên · micro rảnh tay · hội thoại tự do

CẤU TRÚC
 index.html, style.css, *.js   : ứng dụng (PWA)
 netlify/functions/gemini.js    : proxy giấu khóa API (khóa nằm trong biến môi trường Netlify)
 netlify.toml                   : cấu hình Netlify

TRIỂN KHAI (cần GitHub + Netlify vì có hàm proxy)
 1. Lấy khóa miễn phí: aistudio.google.com/apikey -> Create API key.
 2. Đưa toàn bộ thư mục lên một repo GitHub (index.html phải nằm ở gốc repo, kèm thư mục netlify và icons).
 3. Netlify -> Add new site -> Import from GitHub -> chọn repo -> Deploy (để trống build command).
 4. Netlify -> Site configuration -> Environment variables -> Add: GEMINI_API_KEY = (dán khóa) -> Deploys -> Trigger deploy.
    Có thể dán nhiều khóa (của các dự án Google khác nhau) cách nhau dấu phẩy để tăng hạn mức.
 5. Mở link trên điện thoại, cho phép micro. Android: cài app từ menu Chrome. iPhone: Safari -> Chia sẻ -> Thêm vào Màn hình chính.

Không muốn dùng Netlify: mở app -> Cài đặt -> dán khóa Google API cá nhân (lưu trên máy, chỉ nên dùng cho máy của gia đình).

CÁCH DÙNG
 Mở app, nói "Alex ơi" / "Sarah ơi" / "Linda ơi" -> robot xuất hiện, chào, rồi trò chuyện tự do.
 Nói "kể chuyện", "đố vui", "hát cho mình nghe", "dạy mình tiếng Anh", "3 cộng 5"... Nói "tạm biệt" để robot đi nghỉ.
 Lần đầu trình duyệt có thể cần một lần chạm màn hình để mở loa (quy định của trình duyệt).
 Nút ⌨️ (góc trên) hiện bàn phím và nút bấm dự phòng.

CHẾ ĐỘ DỰ PHÒNG
 Hết lượt miễn phí / mất mạng: giọng trình duyệt + bài học có sẵn. Không có khóa: chế độ cơ bản như bản v1.

LƯU Ý
 Điều khoản Gemini API (bản tôi đọc) yêu cầu người dùng từ 18 tuổi và không dùng cho ứng dụng hướng tới trẻ dưới 18 tuổi;
 dữ liệu gói miễn phí có thể được Google dùng để cải thiện sản phẩm và người duyệt có thể đọc. Hãy đọc lại điều khoản hiện hành
 trước khi cho trẻ dùng rộng rãi.
