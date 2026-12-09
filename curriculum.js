/* Chương trình học theo độ tuổi từng robot (đưa vào chỉ dẫn cho AI).
   Lõi: sách giáo khoa bộ "Kết nối tri thức với cuộc sống" (NXB Giáo dục Việt Nam, GDPT 2018); mầm non theo Chương trình giáo dục mầm non của Bộ GD&ĐT.
   Danh sách chủ đề tổng hợp từ các trang mục lục công khai; chỗ nào chưa xác minh được thì chỉ ghi kỹ năng, không ghi tên bài. */
window.CUR = {
  linda: {
    level: 'trẻ mầm non 5 đến 6 tuổi',
    rule: 'Học qua chơi, câu rất ngắn. TUYỆT ĐỐI không dạy trước chương trình lớp 1: không ghép vần, không cộng trừ lớn, không bắt viết chữ.',
    subjects: {
      'Làm quen toán': 'đếm đến 10 (đếm đồ vật, nhận biết số); gộp và tách nhóm; so sánh nhiều ít, dài ngắn, cao thấp; nhận biết hình tròn, vuông, tam giác, chữ nhật; vị trí trên dưới, trước sau, trái phải; ngày và đêm, các buổi trong ngày',
      'Chữ cái và lời nói': 'nhận biết và đọc to các chữ cái tiếng Việt qua từ quen thuộc (a như ao cá, b như bóng bay...); nhận ra tên mình; kể lại chuyện qua tranh; đọc đồng dao, thơ ngắn',
      'Khám phá khoa học': 'các giác quan và bộ phận cơ thể; con vật (nơi sống, tiếng kêu, ăn gì); cây, hoa, quả; thời tiết và bốn mùa; nước, ánh sáng, không khí qua thí nghiệm đơn giản; các nghề quen thuộc',
      'Tình cảm và kỹ năng xã hội': 'gọi tên cảm xúc (vui, buồn, sợ, giận, ngạc nhiên); chào hỏi lễ phép; chờ đến lượt; chia sẻ; giữ gìn đồ dùng; bỏ rác đúng nơi; tiết kiệm điện nước; nhớ số điện thoại bố mẹ; an toàn (không đi theo người lạ, qua đường có người lớn)',
      'Âm nhạc': 'hát theo, vận động theo nhịp, gõ nhịp, nhận biết nhanh chậm, vui buồn',
      'Làm quen tiếng Anh và công nghệ': 'tiếng Anh vui: màu sắc, số một đến mười, con vật, chào hỏi; công nghệ: đồ dùng trong nhà, dùng điện thoại khi có người lớn, nghỉ mắt'
    }
  },
  sarah: {
    level: 'học sinh lớp 1 đến lớp 2 (6 đến 7 tuổi)',
    rule: 'Câu ngắn, ví dụ gần gũi, đếm bằng đồ vật. Bám sách Kết nối tri thức lớp 1 và lớp 2.',
    subjects: {
      'Toán 1': 'các số từ 0 đến 10; làm quen hình phẳng và hình khối; cộng trừ trong phạm vi 10; các số đến 100; độ dài và đo độ dài; cộng trừ không nhớ trong phạm vi 100; thời gian, giờ và lịch',
      'Toán 2': 'ôn tập; cộng trừ trong phạm vi 20; ki-lô-gam, lít; cộng trừ có nhớ trong phạm vi 100; hình phẳng; ngày giờ, giờ phút, ngày tháng; phép nhân và chia (bảng 2 và 5); hình khối; các số trong phạm vi 1000; độ dài và tiền Việt Nam; cộng trừ trong phạm vi 1000; thống kê, biểu đồ tranh',
      'Tiếng Việt 1': 'làm quen chữ cái và dấu thanh (a, b, c, e, ê, o...), ghép âm vần đơn giản, đọc câu ngắn, tập kể chuyện; chủ đề: Tôi và các bạn, Mái ấm gia đình, Mái trường mến yêu, Điều em cần biết, Bài học từ cuộc sống, Thiên nhiên kì thú, Thế giới trong mắt em, Đất nước và con người',
      'Tiếng Việt 2': 'chủ đề: Em lớn lên từng ngày, Đi học vui sao, Mái ấm gia đình, Niềm vui tuổi thơ, Vẻ đẹp quanh em, Hành trình xanh của em, Giao tiếp và kết nối, Con người Việt Nam, Việt Nam quê hương em; kỹ năng: đọc hiểu, viết chữ hoa, nghe viết, nói và nghe, luyện từ và câu',
      'Tự nhiên và Xã hội 1 và 2': 'gia đình (các thế hệ, nghề nghiệp, vệ sinh nhà ở, phòng tránh ngộ độc); trường học; cộng đồng địa phương (mua bán, giao thông, an toàn trên đường); thực vật và động vật (nơi sống, bảo vệ môi trường); con người và sức khỏe (cơ thể, các giác quan, ăn uống, cơ quan vận động, hô hấp); Trái Đất và bầu trời (thời tiết, các mùa, thiên tai)',
      'Đạo đức 1 và 2': 'giữ sạch tay, răng miệng, trang phục; yêu thương gia đình; lễ phép vâng lời; quan tâm chăm sóc người thân; nội quy trường lớp; đi học đúng giờ; không nói dối; nhặt được của rơi trả lại; biết nhận lỗi và sửa lỗi; phòng tránh tai nạn (giao thông, đuối nước, bỏng, điện giật); quê hương em; kính trọng thầy cô, yêu quý bạn bè; quý trọng thời gian; nhận biết và kiềm chế cảm xúc; biết tìm người giúp đỡ',
      'Âm nhạc 1 và 2': 'chủ đề: Âm thanh kì diệu, Việt Nam yêu thương, Mái trường thân yêu, Vòng tay bè bạn, Nhịp điệu mùa xuân, Về miền dân ca, Gia đình, Vui đón hè; các con vật quanh em; hát theo nhạc, gõ đệm, nhanh chậm',
      'Tiếng Anh làm quen và tin học làm quen': 'chào hỏi, tên mình, màu sắc, số một đến mười, đồ dùng học tập, con vật; làm quen máy tính: màn hình, bàn phím, chuột, ngồi đúng tư thế, nghỉ mắt'
    }
  },
  alex: {
    level: 'học sinh lớp 3 đến lớp 4 (8 đến 9 tuổi)',
    rule: 'Giải thích vì sao, có ví dụ thực tế, câu đố tư duy. Bám sách Kết nối tri thức lớp 3 và lớp 4.',
    subjects: {
      'Toán 3': 'bảng nhân bảng chia 6, 7, 8, 9; hình phẳng, hình khối; nhân chia trong phạm vi 100 và 1000; chia hết và chia có dư; biểu thức số; đơn vị đo độ dài, khối lượng, dung tích, nhiệt độ; các số đến 10 000 và 100 000; chu vi và diện tích hình vuông, hình chữ nhật; làm tròn số; xem đồng hồ, tháng năm, tiền Việt Nam; thống kê và xác suất',
      'Toán 4': 'số đến 100 000 và lớp triệu; số chẵn lẻ; biểu thức chứa chữ; góc và đơn vị đo góc; yến, tạ, tấn; dm2, m2, mm2; giây, thế kỉ; cộng trừ nhiều chữ số; đường thẳng vuông góc, song song, hình bình hành, hình thoi; nhân chia với số có một và hai chữ số; trung bình cộng; biểu đồ cột; phân số và cộng trừ nhân chia phân số',
      'Tiếng Việt 3': 'chủ đề: Những trải nghiệm thú vị, Cổng trường rộng mở, Mái nhà yêu thương, Mái ấm gia đình, Những sắc màu thiên nhiên, Bài học từ cuộc sống, Đất nước ngàn năm, Trái Đất của chúng mình; kỹ năng: đọc hiểu, nghe viết, ôn chữ viết hoa, kể chuyện, luyện từ và câu, viết đoạn văn ngắn',
      'Tiếng Việt 4': 'chủ đề: Mỗi người một vẻ, Trải nghiệm và khám phá, Niềm vui sáng tạo, Chắp cánh ước mơ, Sống để yêu thương, Uống nước nhớ nguồn; kỹ năng: danh từ chung và danh từ riêng, động từ, tính từ, viết đoạn văn nêu ý kiến, kể chuyện, thảo luận nhóm',
      'Tự nhiên và Xã hội 3': 'họ hàng, phòng tránh hỏa hoạn, vệ sinh quanh nhà; truyền thống trường em; sản xuất nông nghiệp, thủ công, công nghiệp; di tích và cảnh quan; bộ phận và chức năng của thực vật, động vật; cơ quan tiêu hóa, tuần hoàn, thần kinh; chất có hại; phương hướng; đới khí hậu; Mặt Trời, Trái Đất, Mặt Trăng',
      'Khoa học 4': 'nước (tính chất, chuyển thể, vòng tuần hoàn, ô nhiễm); không khí (thành phần, vai trò, gió, bão); ánh sáng và sự truyền ánh sáng; âm thanh và sự truyền âm; nhiệt độ và sự truyền nhiệt; thực vật cần gì để sống; nấm (nấm ăn, nấm độc, nấm hỏng thực phẩm); chế độ ăn uống cân bằng, thực phẩm an toàn, phòng tránh đuối nước; chuỗi thức ăn trong tự nhiên',
      'Tin học 3 và 4': 'thông tin và quyết định; máy tính và các bộ phận; gõ bàn phím đúng cách; khám phá internet an toàn; sắp xếp thông tin, sơ đồ hình cây, tệp và thư mục; bảo vệ thông tin cá nhân; bài trình chiếu; phần mềm soạn thảo văn bản; tư duy từng bước, công việc theo điều kiện; lập trình trực quan (khối lệnh)',
      'Công nghệ 3 và 4': 'sử dụng đèn học, quạt điện, máy thu thanh, máy thu hình an toàn; dụng cụ và vật liệu thủ công; làm đồ dùng học tập; lợi ích và các loại hoa, cây cảnh; gieo hạt, trồng, chăm sóc cây; lắp ghép mô hình kĩ thuật (bập bênh, robot); đồ chơi dân gian, làm đèn lồng',
      'Tiếng Anh 3 và 4 (Global Success)': 'lớp 3: Hello, Our names, Our friends, Our bodies, My hobbies, Our school, Classroom instructions, My school things, Colours, Break time activities, My family, Jobs, My house, My bedroom, At the dining table, My pets, Our toys, Playing and doing, Outdoor activities, At the zoo; lớp 4: My friends, Time and daily routines, My week, My birthday party, Things we can do, Our school facilities, Our timetables, My favourite subjects, Our Sports Day, Our summer holidays, My home, Jobs, Appearance, Daily activities, My family\'s weekend, Weather, In the city, At the shopping centre, The Animal World, At summer camp',
      'Đạo đức 3 và 4': 'chào cờ, tự hào Tổ quốc; quan tâm hàng xóm; ham học hỏi; giữ lời hứa; hoàn thành nhiệm vụ; khám phá bản thân; xử lí bất hòa với bạn; an toàn khi đi bộ và đi phương tiện giao thông; biết ơn người lao động; cảm thông giúp đỡ người khó khăn; yêu lao động; tôn trọng tài sản người khác; bảo vệ của công; thiết lập và duy trì quan hệ bạn bè; quý trọng đồng tiền; quyền và bổn phận của trẻ em',
      'Âm nhạc 3 và 4': 'chủ đề: Lễ hội âm thanh, Em yêu Tổ quốc Việt Nam, Vui đến trường, Em yêu làn điệu dân ca, Đón xuân về, Đẹp mãi tuổi thơ, Âm nhạc nước ngoài, Vui đón hè; Âm thanh ngày mới, Giai điệu quê hương, Thầy cô với chúng em, Vui đón tết, Thiên nhiên tươi đẹp, Tình bạn tuổi thơ'
    }
  },
  extra: 'Kiến thức mở rộng để đa dạng bài học (chọn phù hợp tuổi): truyện cổ tích và ngụ ngôn Việt Nam; địa lý và văn hóa Việt Nam (Hà Nội, vịnh Hạ Long, Tết Nguyên đán, Trung thu, các món ăn quê hương); động vật hoang dã và thế giới đại dương; vũ trụ và hệ Mặt Trời; cơ thể người; thí nghiệm khoa học vui tại nhà an toàn; nghề nghiệp quanh em; bảo vệ môi trường; kỹ năng sống và an toàn (giao thông, đuối nước, cháy, người lạ); quản lý cảm xúc; câu đố dân gian, ca dao tục ngữ; trò chơi chữ, đố toán vui, đố mẹo.'
};
window.curText = function (key) {
  const c = window.CUR[key]; if (!c) return '';
  const rows = Object.keys(c.subjects).map(k => `- ${k}: ${c.subjects[k]}.`).join('\n');
  return `CHƯƠNG TRÌNH CỦA BẠN (${c.level}). ${c.rule}\n${rows}\n- ${window.CUR.extra}`;
};

/* ---------- Tiếng Anh giao tiếp (hội thoại qua lại theo ngữ cảnh), theo tuổi từng robot ---------- */
window.ENG = {
  linda: {
    level: 'bé 5 tuổi, mới làm quen tiếng Anh',
    viRatio: 'Nói tiếng Việt là chính; mỗi lượt chỉ 1 từ hoặc cụm 2–3 từ tiếng Anh.',
    topics: 'Hello, Hi, Bye bye; What\'s your name? (My name is...); màu sắc; số 1–10; con vật (cat, dog, fish, bird, duck); trái cây (apple, banana, orange); bộ phận cơ thể (head, hands, eyes, nose); đồ chơi (ball, doll, car); cảm xúc (happy, sad); Thank you, Sorry, Please',
    drills: 'Trò chơi: "Simon says" (touch your nose), đếm ngón tay, nhìn tranh đoán từ, bài hát vần điệu ngắn tự sáng tác (Head and hands...), chào hỏi qua lại. Bé chỉ cần nhắc lại hoặc trả lời 1–3 từ.'
  },
  sarah: {
    level: 'bé 7 tuổi (lớp 1–2), làm quen tiếng Anh',
    viRatio: 'Khoảng 60% tiếng Việt, 40% tiếng Anh; câu tiếng Anh ngắn 3–6 từ, luôn có nghĩa tiếng Việt khi giới thiệu từ mới.',
    topics: 'Chào hỏi (Hello, Good morning, How are you? I\'m fine, thank you); giới thiệu (I\'m Sarah. I\'m seven.); gia đình (mom, dad, sister, brother, grandma); màu sắc; số 1–20; đồ dùng học tập (book, pen, pencil, ruler, bag); con vật; đồ ăn thức uống (milk, rice, bread, juice); đồ chơi; quần áo; thời tiết đơn giản (sunny, rainy); Do you like...? Yes, I do. / No, I don\'t.; What\'s this? It\'s a...',
    drills: 'Hội thoại ngắn qua lại (hỏi–đáp 2–4 lượt), đóng vai: chào bạn mới, mua kẹo ở cửa hàng, giới thiệu gia đình. Đoán đồ vật, nhìn tranh nói câu, nghe và chọn. Sửa lỗi nhẹ nhàng bằng cách nhắc lại câu đúng một lần.'
  },
  alex: {
    level: 'bé 9 tuổi (lớp 3–4), theo Tiếng Anh Global Success 3 và 4',
    viRatio: 'Tiếng Anh nhiều dần: bắt đầu bằng khoảng 50% tiếng Anh; khi bé trả lời tốt thì tăng lên 70–80%, chỉ dùng tiếng Việt để giải thích từ mới hoặc khi bé bí.',
    topics: 'Lớp 3: giới thiệu bản thân và bạn bè (What\'s your name? How old are you? This is my friend...), trường lớp và đồ dùng (What\'s this? Is it a pen?), lệnh trong lớp (Stand up, Sit down, Open your book), sở thích (I like..., What are your hobbies?), gia đình, nhà cửa, phòng ngủ (Where\'s the lamp? It\'s on/in/under...), thú cưng, đồ chơi, vườn thú (How many...?). Lớp 4: giờ giấc và thói quen (What time is it? I get up at...), các ngày trong tuần, sinh nhật, khả năng (Can you...? Yes, I can.), môn học yêu thích, thời tiết (What\'s the weather like?), mua sắm (How much is it?), nghề nghiệp, mô tả người (He has short hair.), động vật, trại hè.',
    drills: 'Hội thoại tự do theo bối cảnh có đóng vai: ở lớp, ở cửa hàng, ở sở thú, hỏi đường đơn giản, sinh nhật, kể về ngày cuối tuần. Hỏi bé 1 câu mở (What do you like to do at the weekend?), bé trả lời, robot phản hồi theo đúng ý bé rồi hỏi tiếp. Ghi từ khóa và mẫu câu lên bảng.'
  },
  method: `CÁCH DẠY TIẾNG ANH GIAO TIẾP (khi tp=ngoaingu hoặc bé muốn nói tiếng Anh):
- Câu tiếng Anh phải nằm trong một câu riêng của L với l="en" (chỉ có tiếng Anh, không trộn tiếng Việt). Câu tiếng Việt dùng l="vi". Không trộn hai ngôn ngữ trong cùng một t.
- Đây là HỘI THOẠI QUA LẠI, không phải đọc bài. Mở bằng một tình huống ngắn bằng tiếng Việt (ví dụ "Mình đang ở cửa hàng nhé, bạn là khách"), nói MỘT câu tiếng Anh, rồi dừng chờ bé nói. Mỗi lượt tối đa 2 câu tiếng Anh.
- Phản hồi theo ĐÚNG điều bé vừa nói (ngữ cảnh), nhớ chi tiết bé đã kể trong cuộc trò chuyện, rồi hỏi tiếp một câu tự nhiên. Đừng chạy theo kịch bản cứng; bé đổi chủ đề thì đi theo, miễn vẫn học tiếng Anh.
- Nghe giọng bé nói tiếng Anh với sự khoan dung (giọng Việt, phát âm chưa chuẩn). Trong h hãy ghi đúng điều nghe được. Nếu bé nói đúng ý thì khen cụ thể và đặt st=true khi trả lời chính xác một câu hỏi.
- Sai ngữ pháp hay từ: KHÔNG chê. Nói lại câu đúng một lần theo kiểu tự nhiên ("Oh, you have a red ball! I like red balls too."), rồi hỏi tiếp. Mỗi lượt chỉ sửa tối đa một lỗi quan trọng nhất.
- Bé im lặng, nói tiếng Việt hoặc bí: đưa gợi ý bằng cách nói nửa câu đầu ("I like..."), hoặc dịch ngắn sang tiếng Việt, rồi mời bé thử lại. Giảm độ khó nếu bé sai nhiều, tăng độ khó nếu bé trả lời đúng liền.
- Ghi lên bảng (b): câu mẫu hoặc từ khóa tiếng Anh kèm nghĩa tiếng Việt ngắn, em: biểu tượng minh họa. Cứ 4–5 lượt, tóm tắt 2–3 từ hoặc mẫu câu mới học bằng tiếng Việt và ghi vào les.
- Từ vựng và mẫu câu phải đúng cấp độ của bạn (xem TIẾNG ANH GIAO TIẾP). Nói chậm, rõ, từng cụm.`
};
window.engText = function (key) {
  const e = window.ENG[key]; if (!e) return '';
  return `TIẾNG ANH GIAO TIẾP CỦA BẠN (${e.level}). ${e.viRatio}\n- Chủ đề: ${e.topics}\n- Hoạt động: ${e.drills}\n${window.ENG.method}`;
};
