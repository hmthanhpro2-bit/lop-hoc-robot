LỚP HỌC ROBOT v3 (Alex, Sarah, Linda) - CHỈ CHẠY ONLINE

THAY ĐỔI v3
- Giọng 100% do Google Gemini đọc tiếng Việt (không còn giọng trình duyệt tiếng Anh). Mỗi robot có giọng và độ cao riêng, chỉnh trong ⚙️.
- Bỏ hoàn toàn chế độ offline: không lưu dữ liệu offline, app nhẹ hơn.
- Chương trình học theo tuổi: Linda (5 tuổi, mầm non), Sarah (7 tuổi, lớp 1-2), Alex (9 tuổi, lớp 3-4), lấy sách Kết nối tri thức làm cốt lõi, thêm kiến thức mở rộng.
- Hát có nhạc đệm tự tạo (vui, ru, hành khúc, nhảy). Lưu ý: giọng hát là giọng đọc "kiểu hát", chưa phải hát đúng cao độ.

CÀI KHÓA (Netlify)
1. Lấy khóa miễn phí tại https://aistudio.google.com/apikey
2. Netlify: mở site -> Project configuration -> Environment variables -> Add a variable.
   Key: GEMINI_API_KEY, Value: khóa của bạn (nên chọn Secret).
3. Vào Deploys -> Trigger deploy (hoặc đẩy lại code lên GitHub) để biến mới có hiệu lực.
4. Mở app -> ⚙️ -> "Kiểm tra AI và giọng" để biết giọng nào chạy được.

Nếu không dùng Netlify: dán khóa vào ô trong ⚙️ (chỉ lưu trên máy đó).

BẢN v4 (bổ sung)
- Mạng yếu / hết lượt AI / chưa có khóa: robot tự chuyển sang chế độ thiết bị (bài học có sẵn + giọng tiếng Việt của điện thoại). Có mạng và còn lượt thì tự quay lại Gemini.
- Nếu điện thoại chưa có giọng tiếng Việt: robot hiện chữ và báo cách cài (Cài đặt -> Văn bản thành giọng nói), không đọc bằng tiếng Anh nữa.
- Mở app một lần có Internet để lưu vỏ app; sau đó mở được cả khi mất mạng.
- Hát bằng file nhạc: xem songs/README.txt. Robot phát file và nhép miệng theo âm thanh.

BẢN v5
- Tiếng Anh giao tiếp qua lại theo ngữ cảnh, riêng cho từng robot (curriculum.js: window.ENG). Câu tiếng Anh được đọc bằng giọng tiếng Anh, câu tiếng Việt bằng giọng tiếng Việt.
