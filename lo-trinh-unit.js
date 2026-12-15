/* Lộ trình chi tiết từng Unit (gợi ý – cô bấm chọn mới áp vào lộ trình học sinh).
   LT_UNIT[khối][unit] = {ten, tl (tài liệu), bt (danh sách bài tập để bấm chọn), buoi:[...]}
   Mỗi buổi: k tên buổi · fix sửa đầu giờ · lop học + làm trên lớp (cô sửa ngay) · btvn bài về nhà
             gram / next / prep = chữ ngắn điền sẵn lên phiếu · vNum khảo buổi này · nvNum khảo buổi sau
   NP = sách Chuyên đề ngữ pháp · TV = file Từ vựng & Bài đọc của Unit. {N} = Unit tiếp theo.
   Mẫu đầu tiên: Khối 11 Unit 5 (2026-11-17) – kiểm tra từ vựng + đọc hiểu CHUNG 1 bài, ngữ pháp riêng. */
window.LT_UNIT={
 '11':{
  '5':{ten:'Global Warming',phut:90,
   tl:'NP: Chuyên đề ngữ pháp Tiếng Anh 11 – Tập 1, Chuyên đề 5 (tr.65–79) · TV: Unit 5 – Global Warming – Từ vựng & Bài đọc',
   bt:[
    {g:'Ngữ pháp',t:'NP Mục tiêu + A. Rút gọn MĐQH bằng V-ing',p:'tr.65'},
    {g:'Ngữ pháp',t:'NP Luyện tập A (20 câu)',p:'tr.65'},
    {g:'Ngữ pháp',t:'NP B. Rút gọn MĐQH bằng V3/ed',p:'tr.66'},
    {g:'Ngữ pháp',t:'NP Luyện tập B (20 câu)',p:'tr.66'},
    {g:'Ngữ pháp',t:'NP C. Mệnh đề V-ing cùng chủ ngữ',p:'tr.67'},
    {g:'Ngữ pháp',t:'NP Luyện tập C (20 câu)',p:'tr.67'},
    {g:'Ngữ pháp',t:'NP D. Mệnh đề phân từ chỉ lý do',p:'tr.68'},
    {g:'Ngữ pháp',t:'NP Luyện tập D (20 câu)',p:'tr.68'},
    {g:'Ngữ pháp',t:'NP E. Chọn V-ing hay V3/ed',p:'tr.69'},
    {g:'Ngữ pháp',t:'NP Luyện tập E (20 câu)',p:'tr.69'},
    {g:'Ngữ pháp',t:'NP F. Lỗi hay sai + Luyện tập F',p:'tr.70'},
    {g:'Ngữ pháp',t:'NP Luyện tập tổng hợp Bài 1, 2',p:'tr.71'},
    {g:'Ngữ pháp',t:'NP Luyện tập tổng hợp Bài 3, 4',p:'tr.72'},
    {g:'Ngữ pháp',t:'NP Luyện tập tổng hợp Bài 5, 6 (dịch)',p:'tr.73'},
    {g:'Ngữ pháp',t:'NP Luyện tập tổng hợp Bài 7',p:'tr.74'},
    {g:'Ngữ pháp',t:'NP Bài tập về nhà A, B',p:'tr.74'},
    {g:'Ngữ pháp',t:'NP Bài tập về nhà C (dịch)',p:'tr.75'},
    {g:'Ngữ pháp',t:'NP Bảng tự kiểm tra cuối chương',p:'tr.76'},
    {g:'Ngữ pháp',t:'NP Bài test tổng hợp CĐ5 (50 câu – 45 phút)',p:'tr.77–79'},
    {g:'Từ vựng',t:'TV a. Vocabulary từ 1–31',p:'tr.1'},
    {g:'Từ vựng',t:'TV a. Vocabulary từ 32–62',p:'tr.1–3'},
    {g:'Từ vựng',t:'TV b. Mở rộng từ',p:'tr.4'},
    {g:'Từ vựng',t:'TV c. Cụm từ và cấu trúc',p:'tr.8'},
    {g:'Từ vựng',t:'TV Bài 1: Collocation',p:'tr.7'},
    {g:'Từ vựng',t:'TV Bài 2: Word form',p:'tr.7'},
    {g:'Từ vựng',t:'TV Bài 3: Đoán nghĩa qua ngữ cảnh',p:'tr.9'},
    {g:'Từ vựng',t:'TV Bài 4: Tìm từ khác nhóm',p:'tr.9'},
    {g:'Từ vựng',t:'TV Bài 5: Săn lỗi',p:'tr.10'},
    {g:'Từ vựng',t:'TV Bài 6: Tờ rơi Hội chợ xanh',p:'tr.10'},
    {g:'Từ vựng',t:'TV Bài 7: Đồng nghĩa – trái nghĩa',p:'tr.11'},
    {g:'Từ vựng',t:'TV Bài 8: Ô chữ mật mã',p:'tr.11'},
    {g:'Đọc',t:'TV Bài đọc 1 (đọc điền)',p:'tr.12'},
    {g:'Đọc',t:'TV Bài đọc 2 (bài SGK, hỏi mới)',p:'tr.12'},
    {g:'Đọc',t:'TV Bài đọc 3 (phỏng vấn)',p:'tr.14'},
    {g:'Làm thêm',t:'TV Exercise 1 (trắc nghiệm)',p:'tr.16'},
    {g:'Làm thêm',t:'TV Exercise 2 (đọc điền)',p:'tr.18'},
    {g:'Làm thêm',t:'TV Exercise 3 (đọc điền)',p:'tr.19'},
    {g:'Làm thêm',t:'TV Exercise 4 (sắp xếp)',p:'tr.19'},
    {g:'Làm thêm',t:'TV Exercise 5 (đọc hiểu)',p:'tr.21'},
    {g:'Làm thêm',t:'TV Exercise 6 (đọc hiểu)',p:'tr.22'},
    {g:'Làm thêm',t:'TV Exercise 7 (đọc hiểu)',p:'tr.24'}],
   buoi:[
    {k:'Từ 1–31 + NP mục A',
     fix:'Khảo ôn từ vựng Unit 4\nSửa bài kiểm tra Unit 4 (nếu còn)',
     lop:'TV a. Vocabulary: học từ 1–31 (nghĩa, phát âm) – tr.1\nNP Mục tiêu + A. Rút gọn MĐQH bằng V-ing – tr.65\nLàm Luyện tập A câu 1–10 – tr.65',
     btvn:'NP Luyện tập A câu 11–20 – tr.65\nHọc thuộc từ 1–31\nTV Bài 1: Collocation – tr.7',
     gram:'Từ vựng 1–31 Unit 5 (TV tr.1)\nNP: Rút gọn MĐQH bằng V-ing (tr.65) + LT A câu 1–10',
     next:'LT A câu 11–20 (NP tr.65)\nHọc thuộc từ 1–31 + TV Bài 1 (tr.7)',
     prep:'Phát file TV Unit 5 + sách CĐ (nếu chưa có)',vNum:'',nvNum:31},
    {k:'Từ 32–62 + NP mục B',
     fix:'Khảo từ 1–31\nSửa NP Luyện tập A câu 11–20 + TV Bài 1',
     lop:'TV Học từ 32–62 + b. Mở rộng từ – tr.4\nNP B. Rút gọn MĐQH bằng V3/ed – tr.66\nLàm Luyện tập B câu 1–10 – tr.66',
     btvn:'NP Luyện tập B câu 11–20 – tr.66\nHọc thuộc từ 32–62\nTV Bài 2: Word form – tr.7',
     gram:'Từ vựng 32–62 + mở rộng từ (TV tr.4)\nNP: Rút gọn MĐQH bằng V3/ed (tr.66) + LT B câu 1–10',
     next:'LT B câu 11–20 (NP tr.66)\nHọc thuộc từ 32–62 + TV Bài 2 (tr.7)',
     prep:'',vNum:31,nvNum:31},
    {k:'Cụm từ + NP mục C, D',
     fix:'Khảo từ 32–62\nSửa NP Luyện tập B câu 11–20 + TV Bài 2',
     lop:'TV c. Cụm từ và cấu trúc – tr.8\nNP C. Mệnh đề V-ing cùng chủ ngữ – tr.67 → Luyện tập C câu 1–10\nNP D. Mệnh đề phân từ chỉ lý do – tr.68 → Luyện tập D câu 1–10',
     btvn:'NP Luyện tập C câu 11–20 – tr.67\nNP Luyện tập D câu 11–20 – tr.68\nHọc thuộc cụm từ và cấu trúc\nTV Bài 3: Đoán nghĩa qua ngữ cảnh – tr.9\nTV Bài 4: Tìm từ khác nhóm – tr.9',
     gram:'Cụm từ và cấu trúc (TV tr.8)\nNP: Mệnh đề V-ing cùng chủ ngữ (tr.67), mệnh đề chỉ lý do (tr.68)',
     next:'LT C, D câu 11–20 (NP tr.67–68)\nHọc thuộc cụm từ + TV Bài 3, 4 (tr.9)',
     prep:'',vNum:31,nvNum:''},
    {k:'NP mục E, F + BT từ vựng',
     fix:'Khảo cụm từ và cấu trúc\nSửa NP Luyện tập C, D câu 11–20 + TV Bài 3, 4',
     lop:'NP E. Chọn V-ing hay V3/ed – tr.69 → Luyện tập E câu 1–10\nNP F. Lỗi hay sai – tr.70 → Luyện tập F câu 1–10\nTV Bài 5: Săn lỗi – tr.10',
     btvn:'NP Luyện tập E câu 11–20 – tr.69\nNP Luyện tập F câu 11–20 – tr.70\nTV Bài 6: Tờ rơi Hội chợ xanh – tr.10\nÔn từ 1–62 (khảo trộn buổi sau)',
     gram:'NP: Chọn V-ing hay V3/ed (tr.69), lỗi hay sai (tr.70)\nTV Bài 5 (tr.10)',
     next:'LT E, F câu 11–20 (NP tr.69–70)\nTV Bài 6 (tr.10) + ôn từ 1–62',
     prep:'',vNum:'',nvNum:30},
    {k:'Tổng ôn ngữ pháp',
     fix:'Khảo trộn 30 từ trong 62 từ\nSửa NP Luyện tập E, F câu 11–20 + TV Bài 6',
     lop:'Tổng ôn ngữ pháp CĐ5 (nhắc lại A–F bằng sơ đồ)\nNP Luyện tập tổng hợp Bài 1, 2 – tr.71; Bài 3, 4 – tr.72\nTV Bài 7: Đồng nghĩa – trái nghĩa – tr.11',
     btvn:'NP Luyện tập tổng hợp Bài 5, 6 – tr.73; Bài 7 – tr.74\nTV Bài 8: Ô chữ mật mã – tr.11\nÔn từ 1–62 (khảo trộn lần 2)',
     gram:'Tổng ôn ngữ pháp: Mệnh đề phân từ\nLT tổng hợp Bài 1–4 (NP tr.71–72) + TV Bài 7 (tr.11)',
     next:'LT tổng hợp Bài 5, 6, 7 (NP tr.73–74)\nTV Bài 8 (tr.11) + ôn từ 1–62',
     prep:'',vNum:30,nvNum:30},
    {k:'Bài đọc + ôn chuẩn bị kiểm tra',
     fix:'Khảo trộn 30 từ còn lại\nSửa NP Luyện tập tổng hợp Bài 5, 6, 7 + TV Bài 8',
     lop:'TV Bài đọc 1 (đọc điền) – tr.12; Bài đọc 2 (bài SGK) – tr.12\nTV Exercise 1 (trắc nghiệm) – tr.16\nÔn ngữ pháp CĐ5 chuẩn bị kiểm tra',
     btvn:'NP Bài tập về nhà A, B – tr.74; C – tr.75\nNP Bảng tự kiểm tra cuối chương – tr.76\nTV Bài đọc 3 (phỏng vấn) – tr.14\nÔn toàn bộ ngữ pháp CĐ5',
     gram:'Bài đọc 1, 2 (TV tr.12) + Exercise 1 (tr.16)\nÔn ngữ pháp chuẩn bị kiểm tra',
     next:'BTVN NP A, B, C (tr.74–75) + Bảng tự kiểm tra (tr.76)\nTV Bài đọc 3 (tr.14)',
     prep:'Kiểm tra ngữ pháp Unit 5 (CĐ5, 45 phút)',vNum:30,nvNum:''},
    {k:'Kiểm tra ngữ pháp',
     fix:'Khảo cụm từ + các từ hay sai\nSửa NP Bài tập về nhà A, B, C + Bảng tự kiểm tra + TV Bài đọc 3',
     lop:'KIỂM TRA NGỮ PHÁP: Bài test tổng hợp CĐ5 (50 câu – 45 phút) – tr.77–79\nTV Exercise 2 (đọc điền) – tr.18',
     btvn:'TV Exercise 3 (đọc điền), Exercise 4 (sắp xếp) – tr.19\nÔn toàn bộ 62 từ + cụm từ để kiểm tra từ vựng + đọc hiểu',
     gram:'Kiểm tra ngữ pháp Unit 5: Mệnh đề phân từ (NP tr.77–79)\nTV Exercise 2 (tr.18)',
     next:'TV Exercise 3, 4 (tr.19)\nÔn 62 từ + cụm từ Unit 5',
     prep:'Kiểm tra từ vựng + đọc hiểu Unit 5',vNum:'',nvNum:''},
    {k:'Kiểm tra từ vựng + đọc hiểu',
     fix:'Không khảo riêng (bài kiểm tra đã có từ vựng)\nSửa TV Exercise 3, 4 + trả bài kiểm tra ngữ pháp',
     lop:'KIỂM TRA TỪ VỰNG + ĐỌC HIỂU (chung 1 bài, 45 phút): 62 từ + cụm từ và Exercise 5, 6, 7 – tr.21–25\nSửa bài kiểm tra ngữ pháp: chữa câu sai nhiều, ôn lại mục còn yếu',
     btvn:'Chữa lại câu sai của 2 bài kiểm tra vào vở\nXem trước từ vựng Unit {N}',
     gram:'Kiểm tra từ vựng + đọc hiểu Unit 5 (TV Exercise 5–7, tr.21–25)\nSửa bài kiểm tra ngữ pháp',
     next:'Chữa lại câu sai 2 bài kiểm tra vào vở\nXem trước từ vựng Unit {N}',
     prep:'',vNum:62,nvNum:''}]}
 }
};
/* ===== Lịch 90 phút từng buổi (2026-12-15) =====
   tg = [[số phút, loại, việc + bài + trang + số câu]]  loại: k khảo · s sửa BTVN · h học mới · l luyện tập · t kiểm tra · g tổng kết/giao bài
   Có tg thì web tự tạo ô "Khảo + sửa" (k, s) và "Trên lớp" (h, l, t) từ tg. Số phút cộng lại = 90. */
(function(){
 const U=window.LT_UNIT['11'];
 // Unit 5: thêm lịch phút cho 8 buổi đã có (nội dung giữ nguyên)
 const t5=[
  [[15,'k','Khảo ôn 30 từ Unit 4'],[10,'s','Sửa bài kiểm tra Unit 4 (câu sai nhiều)'],[25,'h','TV a. Học từ 1–31 (nghĩa, phát âm, đặt câu) – tr.1'],[20,'h','NP Mục tiêu + A. Rút gọn MĐQH bằng V-ing – tr.65'],[15,'l','NP Luyện tập A câu 1–10 – tr.65'],[5,'g','Chốt bài + giao BTVN']],
  [[15,'k','Khảo từ 1–31'],[15,'s','Sửa NP Luyện tập A câu 11–20 + TV Bài 1 Collocation'],[20,'h','TV Học từ 32–62 + b. Mở rộng từ – tr.1–4'],[20,'h','NP B. Rút gọn MĐQH bằng V3/ed – tr.66'],[15,'l','NP Luyện tập B câu 1–10 – tr.66'],[5,'g','Chốt bài + giao BTVN']],
  [[15,'k','Khảo từ 32–62'],[10,'s','Sửa NP Luyện tập B câu 11–20 + TV Bài 2 Word form'],[15,'h','TV c. Cụm từ và cấu trúc – tr.8'],[22,'l','NP C. Mệnh đề V-ing cùng chủ ngữ – tr.67 + Luyện tập C câu 1–10'],[23,'l','NP D. Mệnh đề phân từ chỉ lý do – tr.68 + Luyện tập D câu 1–10'],[5,'g','Chốt bài + giao BTVN']],
  [[15,'k','Khảo cụm từ và cấu trúc'],[15,'s','Sửa NP Luyện tập C, D câu 11–20 + TV Bài 3, 4'],[20,'l','NP E. Chọn V-ing hay V3/ed – tr.69 + Luyện tập E câu 1–10'],[20,'l','NP F. Lỗi hay sai – tr.70 + Luyện tập F câu 1–10'],[15,'l','TV Bài 5: Săn lỗi – tr.10'],[5,'g','Chốt bài + giao BTVN']],
  [[15,'k','Khảo trộn 30 từ trong 62 từ'],[15,'s','Sửa NP Luyện tập E, F câu 11–20 + TV Bài 6'],[10,'h','Tổng ôn ngữ pháp CĐ5 bằng sơ đồ A–F'],[30,'l','NP Luyện tập tổng hợp Bài 1, 2 (tr.71) + Bài 3, 4 (tr.72)'],[15,'l','TV Bài 7: Đồng nghĩa – trái nghĩa – tr.11'],[5,'g','Chốt bài + giao BTVN']],
  [[15,'k','Khảo trộn 30 từ còn lại'],[15,'s','Sửa NP Luyện tập tổng hợp Bài 5, 6, 7 + TV Bài 8'],[25,'l','TV Bài đọc 1 (đọc điền) + Bài đọc 2 (bài SGK) – tr.12'],[15,'l','TV Exercise 1 (trắc nghiệm) – tr.16'],[15,'h','Ôn ngữ pháp CĐ5 chuẩn bị kiểm tra'],[5,'g','Dặn ôn kiểm tra + giao BTVN']],
  [[15,'k','Khảo cụm từ + các từ hay sai'],[10,'s','Sửa NP BTVN A, B, C + Bảng tự kiểm tra + TV Bài đọc 3'],[45,'t','KIỂM TRA NGỮ PHÁP: Bài test CĐ5 (50 câu) – tr.77–79'],[15,'l','TV Exercise 2 (đọc điền) – tr.18'],[5,'g','Dặn ôn kiểm tra từ vựng + giao BTVN']],
  [[15,'s','Sửa TV Exercise 3, 4 (không khảo riêng)'],[45,'t','KIỂM TRA TỪ VỰNG + ĐỌC HIỂU: 62 từ + cụm từ + Exercise 5, 6, 7 – tr.21–25'],[25,'l','Trả + sửa bài kiểm tra ngữ pháp: câu sai nhiều, ôn mục còn yếu'],[5,'g','Giao BTVN, giới thiệu Unit sau']]];
 U['5'].buoi.forEach((b,i)=>b.tg=t5[i]);

 // Unit 6: soạn mới theo sách Chuyên đề 6 (15 trang) + file Từ vựng & Bài đọc Unit 6 (25 trang)
 U['6']={ten:'Preserving Our Heritage',phut:90,
  tl:'NP: Chuyên đề ngữ pháp Tiếng Anh 11 – Chuyên đề 6: To-infinitive Clauses (tr.1–15) · TV: Unit 6 – Preserving Our Heritage – Từ vựng & Bài đọc (52 từ, tr.1–25)',
  bt:[
   {g:'Ngữ pháp',t:'NP A. To V sau the first/second/last/only + Luyện tập A (20 câu)',p:'tr.1'},
   {g:'Ngữ pháp',t:'NP B. To V sau so sánh nhất và the next + Luyện tập B (20 câu)',p:'tr.2'},
   {g:'Ngữ pháp',t:'NP C. Bị động to be + V3 + Luyện tập C (20 câu)',p:'tr.3'},
   {g:'Ngữ pháp',t:'NP D. Danh từ + to V (mục đích, việc cần làm) + Luyện tập D (20 câu)',p:'tr.4'},
   {g:'Ngữ pháp',t:'NP E. Phân biệt to V / V-ing / V3 + Luyện tập E (20 câu)',p:'tr.5'},
   {g:'Ngữ pháp',t:'NP F. Lỗi hay sai + Luyện tập F (20 câu)',p:'tr.6'},
   {g:'Ngữ pháp',t:'NP Luyện tập tổng hợp Bài 1 (10 câu trắc nghiệm), Bài 2 (10 câu chia động từ)',p:'tr.7'},
   {g:'Ngữ pháp',t:'NP Luyện tập tổng hợp Bài 3 (10 câu tìm lỗi), Bài 4 (10 câu sắp xếp/viết lại)',p:'tr.8'},
   {g:'Ngữ pháp',t:'NP Luyện tập tổng hợp Bài 5 (10 câu dịch Việt), Bài 6 (10 câu dịch Anh)',p:'tr.8–9'},
   {g:'Ngữ pháp',t:'NP Luyện tập tổng hợp Bài 7 (5 câu viết về em)',p:'tr.9'},
   {g:'Ngữ pháp',t:'NP Bài tập về nhà A (đoạn văn), B (10 câu dịch Việt), C (10 câu dịch Anh)',p:'tr.10'},
   {g:'Ngữ pháp',t:'NP Bảng tự kiểm tra cuối chương',p:'tr.12'},
   {g:'Ngữ pháp',t:'NP Bài test tổng hợp CĐ6 (50 câu – 45 phút)',p:'tr.13–15'},
   {g:'Từ vựng',t:'TV a. Vocabulary từ 1–26',p:'tr.1–2'},
   {g:'Từ vựng',t:'TV a. Vocabulary từ 27–52',p:'tr.2–3'},
   {g:'Từ vựng',t:'TV b. Mở rộng 15 từ quan trọng',p:'tr.4–5'},
   {g:'Từ vựng',t:'TV c. Cụm từ và cấu trúc',p:'tr.7'},
   {g:'Từ vựng',t:'TV Bài 1: Tìm collocation (10 câu)',p:'tr.6'},
   {g:'Từ vựng',t:'TV Bài 2: Word form (10 câu)',p:'tr.6'},
   {g:'Từ vựng',t:'TV Bài 3: Đoán nghĩa qua ngữ cảnh (8 từ)',p:'tr.8'},
   {g:'Từ vựng',t:'TV Bài 4: Tìm từ khác nhóm (8 câu)',p:'tr.8'},
   {g:'Từ vựng',t:'TV Bài 5: Săn lỗi (8 câu)',p:'tr.9'},
   {g:'Từ vựng',t:'TV Bài 6: Tình huống thật – bài đăng gây quỹ',p:'tr.9'},
   {g:'Từ vựng',t:'TV Bài 7: Đồng nghĩa – trái nghĩa (8 câu)',p:'tr.10'},
   {g:'Từ vựng',t:'TV Bài 8: Ô chữ mật mã (8 từ)',p:'tr.10'},
   {g:'Đọc',t:'TV Bài đọc 1: đọc điền (10 câu)',p:'tr.11'},
   {g:'Đọc',t:'TV Bài đọc 2: Quan họ (6 câu + chèn câu + tóm tắt)',p:'tr.11–12'},
   {g:'Đọc',t:'TV Bài đọc 3: blog hướng dẫn viên nhí (tiêu đề + 4 câu + săn từ)',p:'tr.13–14'},
   {g:'Làm thêm',t:'TV Exercise 1: trắc nghiệm (65 câu)',p:'tr.15–18'},
   {g:'Làm thêm',t:'TV Exercise 2: word form trong khung',p:'tr.18'},
   {g:'Làm thêm',t:'TV Exercise 3: điền đoạn văn Hoi An (8 chỗ trống)',p:'tr.19'},
   {g:'Làm thêm',t:'TV Exercise 4: điền từ/cụm từ (8 câu)',p:'tr.19'},
   {g:'Làm thêm',t:'TV Exercise 5, 6: đọc điền',p:'tr.19–20'},
   {g:'Làm thêm',t:'TV Exercise 7: sắp xếp hội thoại/đoạn văn (5 câu)',p:'tr.20–22'},
   {g:'Làm thêm',t:'TV Exercise 8: đọc hiểu (8 câu)',p:'tr.23'},
   {g:'Làm thêm',t:'TV Exercise 9: đọc hiểu (10 câu)',p:'tr.24–25'}],
  buoi:[
   {k:'Từ 1–26 + NP mục A, B',
    tg:[[15,'k','Khảo ôn 30 từ Unit 5'],[10,'s','Sửa câu sai 2 bài kiểm tra Unit 5 (BTVN)'],[20,'h','TV a. Học từ 1–26 (nghĩa, phát âm, đặt câu) – tr.1–2'],[20,'l','NP A. To V sau the first/the only… – tr.1 → Luyện tập A câu 1–10'],[20,'l','NP B. To V sau so sánh nhất, the next – tr.2 → Luyện tập B câu 1–10'],[5,'g','Chốt bài + giao BTVN']],
    btvn:'NP Luyện tập A câu 11–20 – tr.1 (10 câu)\nNP Luyện tập B câu 11–20 – tr.2 (10 câu)\nTV Bài 1: Tìm collocation – tr.6 (10 câu)\nHọc thuộc từ 1–26',
    gram:'Từ vựng 1–26 Unit 6 (TV tr.1–2)\nNP: To V sau the first/the only, so sánh nhất (CĐ6 tr.1–2)',
    next:'LT A, B câu 11–20 (CĐ6 tr.1–2)\nTV Bài 1 (tr.6) + học thuộc từ 1–26',
    prep:'Phát file TV Unit 6 + Chuyên đề 6',vNum:30,nvNum:26},
   {k:'Từ 27–52 + NP mục C',
    tg:[[15,'k','Khảo từ 1–26'],[15,'s','Sửa NP Luyện tập A, B câu 11–20 + TV Bài 1'],[20,'h','TV a. Học từ 27–52 – tr.2–3'],[25,'l','NP C. Dạng bị động to be + V3 – tr.3 → Luyện tập C câu 1–10'],[10,'h','TV b. Mở rộng 15 từ quan trọng (word form, collocation) – tr.4–5'],[5,'g','Chốt bài + giao BTVN']],
    btvn:'NP Luyện tập C câu 11–20 – tr.3 (10 câu)\nTV Bài 2: Word form – tr.6 (10 câu)\nHọc thuộc từ 27–52',
    gram:'Từ vựng 27–52 + mở rộng từ (TV tr.2–5)\nNP: To V dạng bị động to be + V3 (CĐ6 tr.3)',
    next:'LT C câu 11–20 (CĐ6 tr.3)\nTV Bài 2 (tr.6) + học thuộc từ 27–52',
    prep:'',vNum:26,nvNum:26},
   {k:'Cụm từ + NP mục D, E',
    tg:[[15,'k','Khảo từ 27–52'],[10,'s','Sửa NP Luyện tập C câu 11–20 + TV Bài 2'],[15,'h','TV c. Cụm từ và cấu trúc – tr.7'],[22,'l','NP D. Danh từ + to V – tr.4 → Luyện tập D câu 1–10'],[23,'l','NP E. Phân biệt to V / V-ing / V3 – tr.5 → Luyện tập E câu 1–10'],[5,'g','Chốt bài + giao BTVN']],
    btvn:'NP Luyện tập D câu 11–20 – tr.4 (10 câu)\nNP Luyện tập E câu 11–20 – tr.5 (10 câu)\nTV Bài 3: Đoán nghĩa qua ngữ cảnh – tr.8 (8 từ)\nTV Bài 4: Tìm từ khác nhóm – tr.8 (8 câu)\nHọc thuộc cụm từ và cấu trúc',
    gram:'Cụm từ và cấu trúc (TV tr.7)\nNP: Danh từ + to V; phân biệt to V / V-ing / V3 (CĐ6 tr.4–5)',
    next:'LT D, E câu 11–20 (CĐ6 tr.4–5)\nTV Bài 3, 4 (tr.8) + học thuộc cụm từ',
    prep:'',vNum:26,nvNum:''},
   {k:'NP mục F + luyện tập tổng hợp',
    tg:[[15,'k','Khảo cụm từ và cấu trúc'],[15,'s','Sửa NP Luyện tập D, E câu 11–20 + TV Bài 3, 4'],[20,'l','NP F. Lỗi hay sai – tr.6 → Luyện tập F câu 1–10'],[25,'l','NP Luyện tập tổng hợp Bài 1 (10 câu) + Bài 2 (10 câu) – tr.7'],[10,'l','TV Bài 5: Săn lỗi – tr.9 (8 câu)'],[5,'g','Chốt bài + giao BTVN']],
    btvn:'NP Luyện tập F câu 11–20 – tr.6 (10 câu)\nNP Luyện tập tổng hợp Bài 3 + Bài 4 – tr.8 (20 câu)\nTV Bài 6: Bài đăng gây quỹ – tr.9\nÔn từ 1–52 (khảo trộn buổi sau)',
    gram:'NP: Lỗi hay sai to V (CĐ6 tr.6) + LT tổng hợp Bài 1, 2 (tr.7)\nTV Bài 5 Săn lỗi (tr.9)',
    next:'LT F câu 11–20 (tr.6) + LT tổng hợp Bài 3, 4 (CĐ6 tr.8)\nTV Bài 6 (tr.9) + ôn từ 1–52',
    prep:'',vNum:'',nvNum:30},
   {k:'Tổng ôn ngữ pháp + từ vựng dạng đề',
    tg:[[15,'k','Khảo trộn 30 từ trong 52 từ'],[15,'s','Sửa NP Luyện tập F + tổng hợp Bài 3, 4 + TV Bài 6'],[10,'h','Tổng ôn CĐ6 bằng sơ đồ A–F (khi nào to V, to be V3, V-ing)'],[25,'l','NP Luyện tập tổng hợp Bài 5 câu 1–5 (dịch Việt) + Bài 6 câu 1–5 (dịch Anh) – tr.8–9'],[20,'l','TV Bài 7: Đồng nghĩa – trái nghĩa (8 câu) + Bài 8: Ô chữ (8 từ) – tr.10'],[5,'g','Chốt bài + giao BTVN']],
    btvn:'NP Luyện tập tổng hợp Bài 5, 6 câu 6–10 – tr.8–9 (10 câu)\nNP Luyện tập tổng hợp Bài 7: viết về em – tr.9 (5 câu)\nNP Bài tập về nhà A (đoạn văn) + B (10 câu dịch Việt) – tr.10\nÔn từ 1–52 (khảo trộn lần 2)',
    gram:'Tổng ôn ngữ pháp: To-infinitive clauses\nLT tổng hợp Bài 5, 6 (CĐ6 tr.8–9) + TV Bài 7, 8 (tr.10)',
    next:'LT tổng hợp Bài 5, 6 câu 6–10 + Bài 7 (CĐ6 tr.8–9)\nBTVN A, B (CĐ6 tr.10) + ôn từ 1–52',
    prep:'',vNum:30,nvNum:30},
   {k:'Bài đọc + ôn chuẩn bị kiểm tra',
    tg:[[15,'k','Khảo trộn 30 từ còn lại'],[15,'s','Sửa NP tổng hợp Bài 5, 6, 7 + BTVN A, B'],[20,'l','TV Bài đọc 1: đọc điền – tr.11 (10 câu)'],[20,'l','TV Bài đọc 2: Quan họ – tr.11–12 (6 câu + chèn câu)'],[15,'l','TV Exercise 1 câu 1–20 – tr.15'],[5,'g','Dặn ôn kiểm tra ngữ pháp + giao BTVN']],
    btvn:'NP Bài tập về nhà C: dịch Anh – tr.10 (10 câu)\nNP Bảng tự kiểm tra cuối chương – tr.12\nTV Bài đọc 3: blog – tr.13–14\nTV Exercise 1 câu 21–40 – tr.15–17\nÔn toàn bộ ngữ pháp CĐ6',
    gram:'Bài đọc 1, 2 (TV tr.11–12) + Exercise 1 câu 1–20 (tr.15)\nÔn ngữ pháp chuẩn bị kiểm tra',
    next:'BTVN C (CĐ6 tr.10) + Bảng tự kiểm tra (tr.12)\nTV Bài đọc 3 (tr.13) + Ex 1 câu 21–40',
    prep:'Kiểm tra ngữ pháp Unit 6 (CĐ6, 45 phút)',vNum:30,nvNum:''},
   {k:'Kiểm tra ngữ pháp',
    tg:[[15,'k','Khảo cụm từ + các từ hay sai'],[10,'s','Sửa NP BTVN C + Bảng tự kiểm tra + TV Bài đọc 3 + Ex 1 câu 21–40'],[45,'t','KIỂM TRA NGỮ PHÁP: Bài test tổng hợp CĐ6 (50 câu) – tr.13–15'],[15,'l','TV Exercise 2 (word form) + Exercise 3 (Hoi An, 8 chỗ trống) – tr.18–19'],[5,'g','Dặn ôn kiểm tra từ vựng + giao BTVN']],
    btvn:'TV Exercise 1 câu 41–65 – tr.17–18 (25 câu)\nTV Exercise 4 – tr.19 (8 câu)\nTV Exercise 7: sắp xếp – tr.20–22 (5 câu)\nÔn 52 từ + cụm từ để kiểm tra từ vựng + đọc hiểu',
    gram:'Kiểm tra ngữ pháp Unit 6: To-infinitive clauses (CĐ6 tr.13–15)\nTV Exercise 2, 3 (tr.18–19)',
    next:'TV Ex 1 câu 41–65, Ex 4, Ex 7 (tr.17–22)\nÔn 52 từ + cụm từ Unit 6',
    prep:'Kiểm tra từ vựng + đọc hiểu Unit 6',vNum:'',nvNum:''},
   {k:'Kiểm tra từ vựng + đọc hiểu',
    tg:[[15,'s','Sửa TV Exercise 1 câu 41–65, Ex 4, Ex 7 (không khảo riêng)'],[45,'t','KIỂM TRA TỪ VỰNG + ĐỌC HIỂU: 52 từ + cụm từ + Exercise 5, 6 (đọc điền), 8, 9 (đọc hiểu) – tr.19–25'],[25,'l','Trả + sửa bài kiểm tra ngữ pháp: câu sai nhiều, ôn mục còn yếu'],[5,'g','Giao BTVN, giới thiệu Unit sau']],
    btvn:'Chữa lại câu sai của 2 bài kiểm tra vào vở\nXem trước từ vựng Unit {N}',
    gram:'Kiểm tra từ vựng + đọc hiểu Unit 6 (TV Ex 5, 6, 8, 9 – tr.19–25)\nSửa bài kiểm tra ngữ pháp',
    next:'Chữa lại câu sai 2 bài kiểm tra vào vở\nXem trước từ vựng Unit {N}',
    prep:'',vNum:52,nvNum:''}]};
 // kiểm tra tổng phút = 90
 Object.entries(U).forEach(([u,x])=>x.buoi.forEach((b,i)=>{if(b.tg){const s=b.tg.reduce((a,r)=>a+r[0],0);if(s!==90)console.warn('Lộ trình K11 U'+u+' buổi '+(i+1)+': '+s+' phút');}}));
})();

/* ===== BTVN theo mẫu câu trên phiếu (cô chốt 2026-12-15) =====
   "Làm BT Ngữ pháp Unit X (Ex A/tr ; Ex B/tr)" · "Làm BT từ vựng Unit X (...)" · "Làm link BT từ vựng gửi Ms (Unit X)"
   "Copy các câu sai trong tờ X (... lần/1 câu)" · "Copy từ vựng Unit X (5 từ) (... lần/1 từ)"
   Ex A–F = mục ngữ pháp, Bài n = bài trong file, c11→20 = câu 11 đến 20. Bài tập từ vựng luôn kèm dòng làm link. */
(function(){
 const U=window.LT_UNIT['11'],L=u=>`Làm link BT từ vựng gửi Ms (Unit ${u})`;
 const NP=(u,x)=>`Làm BT Ngữ pháp Unit ${u} (${x})`,TV=(u,x)=>`Làm BT từ vựng Unit ${u} (${x})`;
 const END=['Copy các câu sai trong tờ kiểm tra ngữ pháp (2 lần/1 câu)','Copy các câu sai trong tờ kiểm tra từ vựng (2 lần/1 câu)','Copy từ vựng Unit {N} (5 từ) (3 lần/1 từ)'];
 const hw={
  '5':[
   [NP(5,'Ex A c11→20/tr65'),TV(5,'Bài 1/tr7'),L(5)],
   [NP(5,'Ex B c11→20/tr66'),TV(5,'Bài 2/tr7'),L(5)],
   [NP(5,'Ex C c11→20/tr67 ; Ex D c11→20/tr68'),TV(5,'Bài 3/tr9 ; Bài 4/tr9'),L(5)],
   [NP(5,'Ex E c11→20/tr69 ; Ex F c11→20/tr70'),TV(5,'Bài 6/tr10'),L(5)],
   [NP(5,'Bài 5, 6/tr73 ; Bài 7/tr74'),TV(5,'Bài 8/tr11'),L(5)],
   [NP(5,'BTVN A, B/tr74 ; BTVN C/tr75 ; Bảng tự kiểm tra/tr76'),TV(5,'Bài đọc 3/tr14'),L(5)],
   [TV(5,'Ex 3/tr19 ; Ex 4/tr19'),L(5)],
   END],
  '6':[
   [NP(6,'Ex A c11→20/tr1 ; Ex B c11→20/tr2'),TV(6,'Bài 1/tr6'),L(6)],
   [NP(6,'Ex C c11→20/tr3'),TV(6,'Bài 2/tr6'),L(6)],
   [NP(6,'Ex D c11→20/tr4 ; Ex E c11→20/tr5'),TV(6,'Bài 3/tr8 ; Bài 4/tr8'),L(6)],
   [NP(6,'Ex F c11→20/tr6 ; Bài 3/tr8 ; Bài 4/tr8'),TV(6,'Bài 6/tr9'),L(6)],
   [NP(6,'Bài 5 c6→10/tr8 ; Bài 6 c6→10/tr9 ; Bài 7/tr9 ; BTVN A, B/tr10'),L(6)],
   [NP(6,'BTVN C/tr10 ; Bảng tự kiểm tra/tr12'),TV(6,'Bài đọc 3/tr13 ; Ex 1 c21→40/tr15'),L(6)],
   [TV(6,'Ex 1 c41→65/tr17 ; Ex 4/tr19 ; Ex 7/tr20'),L(6)],
   END]};
 Object.entries(hw).forEach(([u,a])=>U[u].buoi.forEach((b,i)=>{b.next=b.btvn=a[i].join('\n');}));
})();

/* ===== Lịch 90 phút chia nhỏ theo MÔN + HOẠT ĐỘNG (cô chốt 2026-12-15) =====
   tg = [[phút, hoạt động, môn, nội dung – trang]]
   hoạt động: k HS khảo từ · w bật web flashcard đọc, HS nghe và lặp lại (dạy từ vựng – cô chốt: GV không tự đọc) · s GV sửa BTVN · h GV giảng (học mới) · l HS làm bài trên lớp · c GV chữa bài vừa làm · t HS kiểm tra · g tổng kết + giao BTVN
   môn: TV từ vựng · NP ngữ pháp · TV+NP. Mỗi buổi cộng lại = 90 phút. */
(function(){
 const U=window.LT_UNIT['11'],G=[5,'g','','Chốt bài + giao BTVN'];
 const T={
 '5':[
  [[15,'k','TV','Khảo ôn 30 từ Unit 4'],[10,'s','TV+NP','Sửa bài kiểm tra Unit 4 (câu sai nhiều)'],[17,'w','TV','Bật web flashcard Unit 5 từ 1–31: web đọc, HS nghe và lặp lại, xem nghĩa + ví dụ – TV tr.1 · khobaitap.msminhthu.com/grow-with-english-kit/kho-tv-u5-lop11/'],[8,'l','TV','HS đọc to + đặt câu với 5 từ khó – TV tr.1'],[15,'h','NP','Giảng Mục tiêu + A. Rút gọn MĐQH bằng V-ing – NP tr.65'],[12,'l','NP','HS làm Luyện tập A câu 1–10 – NP tr.65'],[8,'c','NP','Chữa Luyện tập A câu 1–10'],G],
  [[15,'k','TV','Khảo từ 1–31'],[15,'s','TV+NP','Sửa NP Luyện tập A câu 11–20 + TV Bài 1'],[12,'w','TV','Bật web flashcard Unit 5 từ 32–62: web đọc, HS nghe và lặp lại – TV tr.1–3 · khobaitap.msminhthu.com/grow-with-english-kit/kho-tv-u5-lop11/'],[8,'w','TV','Bật web phần Mở rộng (họ từ, collocation): web đọc, HS lặp lại – TV tr.4 · khobaitap.msminhthu.com/grow-with-english-kit/kho-tv-u5-lop11/'],[5,'l','TV','HS đặt câu với 5 từ mới – TV tr.1–3'],[12,'h','NP','Giảng B. Rút gọn MĐQH bằng V3/ed – NP tr.66'],[12,'l','NP','HS làm Luyện tập B câu 1–10 – NP tr.66'],[6,'c','NP','Chữa Luyện tập B câu 1–10'],G],
  [[15,'k','TV','Khảo từ 32–62'],[10,'s','TV+NP','Sửa NP Luyện tập B câu 11–20 + TV Bài 2'],[10,'h','TV','Dạy c. Cụm từ và cấu trúc – TV tr.8'],[5,'l','TV','HS đặt câu với 3 cụm từ – TV tr.8'],[8,'h','NP','Giảng C. Mệnh đề V-ing cùng chủ ngữ – NP tr.67'],[9,'l','NP','HS làm Luyện tập C câu 1–10 – NP tr.67'],[5,'c','NP','Chữa Luyện tập C câu 1–10'],[8,'h','NP','Giảng D. Mệnh đề phân từ chỉ lý do – NP tr.68'],[10,'l','NP','HS làm Luyện tập D câu 1–10 – NP tr.68'],[5,'c','NP','Chữa Luyện tập D câu 1–10'],G],
  [[15,'k','TV','Khảo cụm từ và cấu trúc'],[15,'s','TV+NP','Sửa NP Luyện tập C, D câu 11–20 + TV Bài 3, 4'],[8,'h','NP','Giảng E. Chọn V-ing hay V3/ed – NP tr.69'],[8,'l','NP','HS làm Luyện tập E câu 1–10 – NP tr.69'],[4,'c','NP','Chữa Luyện tập E câu 1–10'],[8,'h','NP','Giảng F. Lỗi hay sai – NP tr.70'],[8,'l','NP','HS làm Luyện tập F câu 1–10 – NP tr.70'],[4,'c','NP','Chữa Luyện tập F câu 1–10'],[10,'l','TV','HS làm Bài 5: Săn lỗi – TV tr.10'],[5,'c','TV','Chữa Bài 5'],G],
  [[15,'k','TV','Khảo trộn 30 từ trong 62 từ'],[15,'s','TV+NP','Sửa NP Luyện tập E, F câu 11–20 + TV Bài 6'],[10,'h','NP','Tổng ôn CĐ5 bằng sơ đồ A–F'],[20,'l','NP','HS làm Luyện tập tổng hợp Bài 1, 2 (tr.71) + Bài 3, 4 (tr.72)'],[10,'c','NP','Chữa Luyện tập tổng hợp Bài 1–4'],[10,'l','TV','HS làm Bài 7: Đồng nghĩa – trái nghĩa – TV tr.11'],[5,'c','TV','Chữa Bài 7'],G],
  [[15,'k','TV','Khảo trộn 30 từ còn lại'],[15,'s','TV+NP','Sửa NP Luyện tập tổng hợp Bài 5, 6, 7 + TV Bài 8'],[15,'l','TV','HS làm Bài đọc 1 (đọc điền) + Bài đọc 2 (bài SGK) – TV tr.12'],[7,'c','TV','Chữa Bài đọc 1, 2'],[10,'l','TV','HS làm Exercise 1 (trắc nghiệm) – TV tr.16'],[5,'c','TV','Chữa Exercise 1'],[18,'h','NP','Ôn ngữ pháp CĐ5, nhắc dạng bài kiểm tra'],[5,'g','','Dặn ôn kiểm tra + giao BTVN']],
  [[15,'k','TV','Khảo cụm từ + các từ hay sai'],[10,'s','TV+NP','Sửa NP BTVN A, B, C + Bảng tự kiểm tra + TV Bài đọc 3'],[45,'t','NP','KIỂM TRA NGỮ PHÁP: Bài test CĐ5 (50 câu) – NP tr.77–79'],[10,'l','TV','HS làm Exercise 2 (đọc điền) – TV tr.18'],[5,'c','TV','Chữa Exercise 2'],[5,'g','','Dặn ôn kiểm tra từ vựng + giao BTVN']],
  [[15,'s','TV','Sửa TV Exercise 3, 4 (không khảo riêng)'],[45,'t','TV','KIỂM TRA TỪ VỰNG + ĐỌC HIỂU: 62 từ + cụm từ + Exercise 5, 6, 7 – TV tr.21–25'],[20,'c','NP','Trả + chữa bài kiểm tra ngữ pháp (câu sai nhiều)'],[5,'h','NP','Giảng lại mục còn yếu'],[5,'g','','Giao BTVN, giới thiệu Unit sau']]],
 '6':[
  [[15,'k','TV','Khảo ôn 30 từ Unit 5'],[10,'s','TV+NP','Sửa câu sai 2 bài kiểm tra Unit 5'],[12,'w','TV','Bật web flashcard Unit 6 từ 1–26: web đọc, HS nghe và lặp lại, xem nghĩa + ví dụ – TV tr.1–2 · khobaitap.msminhthu.com/grow-with-english-kit/kho-tv-u6-lop11/'],[8,'l','TV','HS đọc to + đặt câu với 5 từ khó – TV tr.1–2'],[8,'h','NP','Giảng A. To V sau the first / the only… – CĐ6 tr.1'],[8,'l','NP','HS làm Luyện tập A câu 1–10 – CĐ6 tr.1'],[4,'c','NP','Chữa Luyện tập A câu 1–10'],[8,'h','NP','Giảng B. To V sau so sánh nhất, the next – CĐ6 tr.2'],[8,'l','NP','HS làm Luyện tập B câu 1–10 – CĐ6 tr.2'],[4,'c','NP','Chữa Luyện tập B câu 1–10'],G],
  [[15,'k','TV','Khảo từ 1–26'],[15,'s','TV+NP','Sửa NP Luyện tập A, B câu 11–20 + TV Bài 1'],[12,'w','TV','Bật web flashcard Unit 6 từ 27–52: web đọc, HS nghe và lặp lại – TV tr.2–3 · khobaitap.msminhthu.com/grow-with-english-kit/kho-tv-u6-lop11/'],[8,'l','TV','HS đọc to + đặt câu với 5 từ khó – TV tr.2–3'],[10,'h','NP','Giảng C. Bị động to be + V3 – CĐ6 tr.3'],[10,'l','NP','HS làm Luyện tập C câu 1–10 – CĐ6 tr.3'],[5,'c','NP','Chữa Luyện tập C câu 1–10'],[10,'w','TV','Bật web phần Mở rộng 15 từ quan trọng (họ từ, collocation): web đọc, HS lặp lại – TV tr.4–5 · khobaitap.msminhthu.com/grow-with-english-kit/kho-tv-u6-lop11/'],G],
  [[15,'k','TV','Khảo từ 27–52'],[10,'s','TV+NP','Sửa NP Luyện tập C câu 11–20 + TV Bài 2'],[12,'h','TV','Dạy c. Cụm từ và cấu trúc – TV tr.7'],[8,'l','TV','HS đặt câu với 3 cụm từ – TV tr.7'],[8,'h','NP','Giảng D. Danh từ + to V (mục đích, việc cần làm) – CĐ6 tr.4'],[8,'l','NP','HS làm Luyện tập D câu 1–10 – CĐ6 tr.4'],[4,'c','NP','Chữa Luyện tập D câu 1–10'],[8,'h','NP','Giảng E. Phân biệt to V / V-ing / V3 – CĐ6 tr.5'],[8,'l','NP','HS làm Luyện tập E câu 1–10 – CĐ6 tr.5'],[4,'c','NP','Chữa Luyện tập E câu 1–10'],G],
  [[15,'k','TV','Khảo cụm từ và cấu trúc'],[15,'s','TV+NP','Sửa NP Luyện tập D, E câu 11–20 + TV Bài 3, 4'],[8,'h','NP','Giảng F. Lỗi hay sai với to V – CĐ6 tr.6'],[8,'l','NP','HS làm Luyện tập F câu 1–10 – CĐ6 tr.6'],[4,'c','NP','Chữa Luyện tập F câu 1–10'],[15,'l','NP','HS làm Luyện tập tổng hợp Bài 1 + Bài 2 (20 câu) – CĐ6 tr.7'],[7,'c','NP','Chữa Luyện tập tổng hợp Bài 1, 2'],[8,'l','TV','HS làm Bài 5: Săn lỗi (8 câu) – TV tr.9'],[5,'c','TV','Chữa Bài 5'],G],
  [[15,'k','TV','Khảo trộn 30 từ trong 52 từ'],[15,'s','TV+NP','Sửa NP Luyện tập F + tổng hợp Bài 3, 4 + TV Bài 6'],[10,'h','NP','Tổng ôn CĐ6 bằng sơ đồ A–F (khi nào to V, to be V3, V-ing)'],[15,'l','NP','HS làm Luyện tập tổng hợp Bài 5 câu 1–5 (dịch Việt) + Bài 6 câu 1–5 (dịch Anh) – CĐ6 tr.8–9'],[8,'c','NP','Chữa câu dịch Bài 5, 6'],[15,'l','TV','HS làm Bài 7: Đồng nghĩa – trái nghĩa (8 câu) + Bài 8: Ô chữ (8 từ) – TV tr.10'],[7,'c','TV','Chữa Bài 7, 8'],G],
  [[15,'k','TV','Khảo trộn 30 từ còn lại'],[15,'s','NP','Sửa NP tổng hợp Bài 5, 6, 7 + BTVN A, B'],[12,'l','TV','HS làm Bài đọc 1: đọc điền (10 câu) – TV tr.11'],[5,'c','TV','Chữa Bài đọc 1'],[13,'l','TV','HS làm Bài đọc 2: Quan họ (6 câu + chèn câu) – TV tr.11–12'],[5,'c','TV','Chữa Bài đọc 2'],[10,'l','TV','HS làm Exercise 1 câu 1–20 – TV tr.15'],[5,'c','TV','Chữa Exercise 1 câu 1–20'],[5,'h','NP','Nhắc dạng bài kiểm tra ngữ pháp CĐ6'],[5,'g','','Dặn ôn kiểm tra + giao BTVN']],
  [[15,'k','TV','Khảo cụm từ + các từ hay sai'],[10,'s','TV+NP','Sửa NP BTVN C + Bảng tự kiểm tra + TV Bài đọc 3 + Ex 1 câu 21–40'],[45,'t','NP','KIỂM TRA NGỮ PHÁP: Bài test tổng hợp CĐ6 (50 câu) – CĐ6 tr.13–15'],[10,'l','TV','HS làm Exercise 2 + Exercise 3 (8 chỗ trống) – TV tr.18–19'],[5,'c','TV','Chữa Exercise 2, 3'],[5,'g','','Dặn ôn kiểm tra từ vựng + giao BTVN']],
  [[15,'s','TV','Sửa TV Exercise 1 câu 41–65, Ex 4, Ex 7 (không khảo riêng)'],[45,'t','TV','KIỂM TRA TỪ VỰNG + ĐỌC HIỂU: 52 từ + cụm từ + Ex 5, 6, 8, 9 – TV tr.19–25'],[20,'c','NP','Trả + chữa bài kiểm tra ngữ pháp (câu sai nhiều)'],[5,'h','NP','Giảng lại mục còn yếu'],[5,'g','','Giao BTVN, giới thiệu Unit sau']]]};
 Object.entries(T).forEach(([u,a])=>U[u].buoi.forEach((b,i)=>{b.tg=a[i];const s=a[i].reduce((x,r)=>x+r[0],0);if(s!==90)console.warn('K11 U'+u+' buổi '+(i+1)+': '+s+' phút');}));
})();
