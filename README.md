# Kho AI & Skill Google Antigravity — Dr Xuân Hạnh

> **Kho Lưu Trữ Trợ Lý AI & Chuyển Đổi Google Antigravity — Phát triển bởi Dr Xuân Hạnh**  
> *(Thành viên cộng đồng Kiến Tạo Cuộc Sống xAI)*

Ứng dụng Web chuẩn **PWA (Progressive Web App)** chạy hoàn toàn cục bộ (100% Offline, không cần backend) giúp lưu trữ, phân loại, chỉnh sửa và chuyển đổi 1-Click các **Gemini Gem, ChatGPT Custom GPT, Claude Project, Skill và Siêu Câu Lệnh 5 Khối** sang định dạng chuẩn của **Google Antigravity**.

---

## 1. Tính năng nổi bật

- **Kho tri thức AI trực quan (2 cột trên PC / 1 cột trên điện thoại):**
  - Tự động nạp sẵn **3 mẫu khởi tạo tiêu biểu**:
    1. *Trợ lý Lâm sàng & Dược lý Y khoa (CDSS)* (Y khoa — Siêu Câu Lệnh)
    2. *Biên kịch Video Ngắn Sức Khỏe Người Cao Tuổi (Dr Xuân Hạnh)* (Truyền thông — Kịch bản Video / Y khoa)
    3. *Cấu hình Môi trường Máy tính & Tự động hóa GitHub* (Antigravity Skill)
  - Tìm kiếm tức thì theo tiêu đề, nội dung câu lệnh, ghi chú, tag; lọc nhanh theo **Nguồn gốc** và **Lĩnh vực**.
  - Nút **"📋 Dán nhanh từ Clipboard (Paste)"** và bộ đếm số ký tự / số từ trực tiếp.
- **Bộ Chuyển Đổi 1-Click sang chuẩn Google Antigravity:**
  1. **`📋 Copy Siêu Câu Lệnh 5 Khối`:** Tự động đóng gói câu lệnh gốc vào cấu trúc 5 khối chuẩn Google Antigravity (*Vai trò & Mục tiêu → Bối cảnh & Ràng buộc → Quy trình xử lý → Định dạng đầu ra → Yêu cầu thực thi*).
  2. **`📥 Tải file Skill chuẩn (.md)`:** Xuất tệp Markdown có đầy đủ **YAML Frontmatter** (`name`, `description`, `instructions`, `source`, `category`, `tags`, `author`) để lưu trực tiếp vào thư mục `skills/` của Google Antigravity trên Windows.
  3. **`🤖 Chuẩn hóa bằng AI (Tùy chọn - Gemini API)`:** Dùng API Key cá nhân (lưu cục bộ `localStorage`, tự xoay vòng Auto-Fallback + Auto-Retry 4G/5G) để viết lại Gem/GPT thô thành Siêu Câu Lệnh 5 Khối sắc bén, đầy đủ biến số `[...]`.
- **Sao lưu, Đồng bộ & Xuất Sổ tay An toàn:**
  - Tự động lưu trên `localStorage` (hoạt động 100% khi không có mạng).
  - **`📤 Xuất Kho (.json)`** để lưu lên Google Drive / chuyển máy.
  - **`📥 Nhập từ file (.json)`** tự động gộp dữ liệu mà không làm mất các mục hiện có.
  - **`📘 Xuất Sổ tay Markdown (.md)`** tổng hợp toàn bộ kho thành 1 cuốn sổ tay có Mục lục.
- **Tối ưu Di động & PWA:**
  - Tự phát hiện mở trong trình duyệt phụ của **Zalo / Messenger / Facebook** và hiển thị dải cảnh báo màu hổ phách nhắc mở sang **Safari / Chrome**.
  - Service Worker (`sw.js`) dùng chiến lược **Network-First** luôn tự cập nhật bản mới trên Wi-Fi & 4G/5G.

---

## 2. Cấu trúc thư mục dự án

```text
kho-skill-gem-antigravity/
├── index.html          # Giao diện chính 2 cột + Bộ chuyển đổi + Modal cài đặt AI & PWA
├── styles.css          # Giao diện sáng dịu mắt (#F8FAFC / #0F4C81 / #0D9488), cỡ chữ 16–18px+
├── app.js              # Logic kho lưu trữ, chuyển đổi 5 khối/YAML Skill, sao lưu JSON/MD & Gemini AI
├── manifest.json       # Cấu hình PWA ("Kho AI & Skill Antigravity - Dr Hạnh")
├── sw.js               # Service Worker Network-First (Wi-Fi / 4G-5G & Offline)
├── icons/              # Bộ biểu tượng PWA (SVG, 180px, 192px, 512px PNG)
└── README.md           # Tài liệu hướng dẫn sử dụng & đưa lên GitHub Pages
```

---

## 3. Chạy thử trực tiếp trên máy tính Windows (HP ProBook)

- **Cách nhanh nhất:** Nhấp đúp trực tiếp vào file `index.html` để mở bằng Chrome hoặc Edge.
- **Chạy qua máy chủ cục bộ để thử PWA:**
  ```powershell
  python -m http.server 8090
  ```
  Sau đó mở trình duyệt vào `http://localhost:8090`.

---

## 4. Đẩy lên GitHub Pages bằng Windows PowerShell (dùng chung Laptop + iPhone/Android)

Mở PowerShell tại thư mục dự án `kho-skill-gem-antigravity` và chạy các lệnh sau:

```powershell
git init
git branch -M main
git add .
git commit -m "Khoi tao Kho AI va Skill Google Antigravity - Dr Xuan Hanh"
gh repo create kho-skill-gem-antigravity --public --source=. --remote=origin --push
gh api --method POST -H "Accept: application/vnd.github+json" /repos/NguyenXuanHanhDr/kho-skill-gem-antigravity/pages -f "source[branch]=main" -f "source[path]=/"
```

Sau khoảng 1 phút, ứng dụng sẽ chạy trực tuyến tại:
`https://nguyenxuanhanhdr.github.io/kho-skill-gem-antigravity/`

*(Mở link trên bằng **Safari** trên iPhone hoặc **Chrome** trên Android/Windows rồi bấm **Cài App** / **Thêm vào MH chính** để dùng như phần mềm độc lập).*
