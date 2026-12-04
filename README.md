# QuizHSK — Từ vựng Giáo trình chuẩn HSK 6 (Phong cách Quizlet)

Ứng dụng web tĩnh (HTML/CSS/JS thuần, không cần cài đặt thư viện hay build) giúp học **922 từ mới 生词 của cả 20 bài** trong *Giáo trình chuẩn HSK 6 – Tập 1* (có thể học theo từng bài, theo Chủ đề hoặc gộp toàn bộ):

- **Flashcard 3D chuẩn Quizlet**:
  - **Mặt trước**: Chữ Hán + Pinyin (không hiển thị số thứ tự, kèm nút **Bật/Tắt Pinyin** hoặc phím `P`).
  - **Mặt sau**: Từ loại + Nghĩa tiếng Việt.
  - Bao gồm cả các từ mở rộng đánh dấu `*` trong khung `生词`.
  - Hỗ trợ **Tự động phát âm (`🔊 Tự phát âm` / phím `V`)** tiếng Trung (`zh-CN`), **Tự động lật (`▶️ Tự động lật` / phím `G`)** với 3 mức tốc độ (`2s`, `3.5s`, `5s`), gắn sao từ khó (`★`), trộn thẻ, đảo mặt thẻ và phân loại *Đang học / Đã thuộc*.
- **Trắc nghiệm gây nhiễu thông minh (`Học` & `Kiểm tra tổng hợp`)**:
  - Đáp án sai được thuật toán lọc theo **cùng từ loại (`đgt.`, `tt.`, `dt.`, thành ngữ 4 chữ...)**, **cùng số lượng chữ Hán**, **chung chữ Hán / đồng âm Pinyin** và **nhóm từ cận nghĩa dễ nhầm** kèm giải thích chi tiết khi chọn sai.

## Cách mở trực tiếp trên máy tính
Chỉ cần nhấp đúp vào file `index.html` để mở ngay bằng trình duyệt (Chrome, Edge, Safari...).

## Cách đưa lên GitHub Pages miễn phí
1. Tạo một repository mới trên GitHub (ví dụ: `hsk6-quizlet`).
2. Upload các file sau lên nhánh `main`:
   - `index.html`
   - `styles.css`
   - `app.js`
   - thư mục `data/vocab.js`
3. Vào **Settings** → **Pages** → mục **Build and deployment** chọn **Deploy from a branch** → chọn nhánh `main` (`/root`) → nhấn **Save**.
4. Đợi khoảng 1 phút, trang web của bạn sẽ hoạt động tại `https://<ten-tai-khoan>.github.io/hsk6-quizlet/`.
