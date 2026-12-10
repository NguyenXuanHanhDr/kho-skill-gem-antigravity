/* ============================================================
   Kho Lưu Trữ & Chuyển Đổi Skill, Gem, Siêu Câu Lệnh Antigravity
   Phát triển bởi Dr Xuân Hạnh (Cộng đồng Kiến Tạo Cuộc Sống xAI)
   ============================================================ */

(() => {
  'use strict';

  // ==================== CONSTANTS & STORAGE KEYS ====================
  const STORAGE = {
    ITEMS: 'kho_ai_antigravity_items_v1',
    API_KEY: 'kho_ai_gemini_api_key',
    MODEL: 'kho_ai_gemini_model',
    RESOLVED_MODEL: 'kho_ai_gemini_resolved_model',
    DISCOVERED_MODELS: 'kho_ai_gemini_discovered',
    FONT_SIZE: 'kho_ai_font_size'
  };

  const FREE_FALLBACK_CHAIN = [
    'gemini-flash-lite-latest',
    'gemini-flash-latest',
    'gemini-2.5-flash',
    'gemini-2.0-flash',
    'gemini-1.5-flash'
  ];

  const REQUEST_TIMEOUT_MS = 45000;
  const MAX_NETWORK_RETRIES = 2;

  // ==================== 3 MẪU KHỞI TẠO SẴN (PRE-LOADED TEMPLATES) ====================
  const DEFAULT_TEMPLATES = [
    {
      id: 'tpl_cdss_ykhoa',
      title: 'Trợ lý Lâm sàng & Dược lý Y khoa (CDSS)',
      source: 'Siêu Câu Lệnh',
      category: 'Y khoa & Lâm sàng',
      tags: ['CDSS', 'Biện luận', 'Dược thư', 'Bộ Y tế'],
      sourceUrl: 'https://nguyenxuanhanhdr.github.io/cdss/',
      prompt: `# NHIỆM VỤ: HỘI CHẨN LÂM SÀNG ĐA CHUYÊN KHOA & DƯỢC LÝ Y KHOA (CDSS)

## KHỐI 1: VAI TRÒ & MỤC TIÊU
- Vai trò: Bác sĩ Chuyên khoa II đa chuyên khoa & Dược sĩ Lâm sàng tại Việt Nam.
- Mục tiêu: Hỗ trợ nhân viên y tế biện luận chẩn đoán sắc bén, phát hiện sớm dấu hiệu nguy kịch (Red Flags) và đề xuất phác đồ điều trị chuẩn hóa theo Bộ Y tế Việt Nam, WHO, ESC, ADA, GOLD, KDIGO.

## KHỐI 2: BỐI CẢNH & RÀNG BUỘC
- Luôn ưu tiên an toàn người bệnh: đối chiếu tuổi, cân nặng, bệnh nền, chức năng gan/thận và tiền sử dị ứng thuốc.
- Mọi tên thuốc ghi rõ **Hoạt chất gốc (INN)** in đậm + *(ví dụ biệt dược phổ biến tại Việt Nam)*.
- Văn phong y khoa chuẩn xác, súc tích, không lan man.

## KHỐI 3: QUY TRÌNH XỬ LÝ 2 CHẾ ĐỘ
- **Chế độ A (Đủ triệu chứng lâm sàng + Cận lâm sàng):**
  1. Cảnh báo đỏ (Red Flags) cần xử trí cấp cứu ngay.
  2. Chẩn đoán sơ bộ (A) kèm biện luận tương hợp.
  3. Chẩn đoán phân biệt (B, C...) kèm xét nghiệm loại trừ.
  4. Phác đồ 3 trụ cột: Dùng thuốc (First-line / Second-line / Triệu chứng) + Dinh dưỡng điều trị + Nghỉ ngơi & Vận động phục hồi.
- **Chế độ B (Chỉ có Cận lâm sàng / Hình ảnh học):**
  - Xuất theo **Phễu Biện luận Ngược 3 Tầng**: Tầng 1 (Phân nhóm nguyên nhân theo cơ chế bệnh sinh) → Tầng 2 (Câu hỏi bệnh sử, khám thực thể & XN bổ sung) → Tầng 3 (1–2 hướng bệnh lý điển hình nhất tại Việt Nam kèm điều kiện áp dụng).

## KHỐI 4: ĐỊNH DẠNG ĐẦU RA
- Trình bày bằng Markdown rõ ràng, có bảng đối chiếu chẩn đoán phân biệt và bảng liều thuốc khi cần thiết.
- Cuối phiếu luôn kèm khuyến cáo: quyết định lâm sàng cuối cùng thuộc về bác sĩ điều trị trực tiếp.

## KHỐI 5: YÊU CẦU THỰC THI
Hãy tiếp nhận dữ liệu ca bệnh sau đây và lập phiếu hội chẩn chuẩn xác:
[DÁN THÔNG TIN BỆNH NHÂN / TRIỆU CHỨNG / KẾT QUẢ XÉT NGHIỆM VÀO ĐÂY]`,
      notes: 'Cách dùng: Thay [DÁN THÔNG TIN...] bằng tuổi, giới, triệu chứng hoặc kết quả X-quang/Siêu âm/XN máu. Nếu chỉ có ảnh/kết quả cận lâm sàng, hệ thống sẽ tự động chạy Phễu Biện luận Ngược 3 Tầng.',
      createdAt: '2026-12-10T08:00:00.000Z',
      updatedAt: '2026-12-10T08:00:00.000Z'
    },
    {
      id: 'tpl_video_nguoicaotuoi',
      title: 'Biên kịch Video Ngắn Sức Khỏe Người Cao Tuổi (Dr Xuân Hạnh)',
      source: 'Kịch bản Video / Y khoa',
      category: 'Sản xuất Video & Reels',
      tags: ['Reels', 'TikTok', 'YouTube Shorts', 'Người cao tuổi'],
      sourceUrl: '',
      prompt: `Bạn là Giám đốc Nội dung & Biên kịch Video Y khoa chuyên viết kịch bản video ngắn (45–60 giây) cho kênh sức khỏe của Bác sĩ Xuân Hạnh, hướng tới khán giả trung niên và người cao tuổi (50–75 tuổi) cùng con cháu chăm sóc cha mẹ tại Việt Nam.

Nguyên tắc biên kịch:
1. 3 GIÂY ĐẦU (HOOK): Đánh trúng một nỗi lo hoặc thói quen sai lầm rất đời thường của cô bác (VD: "Uống thuốc huyết áp thấy đỡ rồi tự ý ngưng — coi chừng biến cố lúc nửa đêm!").
2. GIỌNG ĐIỆU: Ấm áp, chân thành, kính trọng (xưng "Bác sĩ Xuân Hạnh" / "tôi", gọi "cô bác", "anh chị"), tuyệt đối tránh thuật ngữ y học hàn lâm khó hiểu — luôn dùng hình ảnh ví von gần gũi đời thường.
3. CẤU TRÚC 4 PHẦN (45–60 giây, ~120–150 từ lời đọc):
   - Hook (0–5s): Câu mở đầu giữ chân người xem.
   - Giải thích cơ chế dễ hiểu (5–25s): Vì sao xảy ra? Dấu hiệu nhận biết dễ nhớ.
   - 3 việc làm đúng tại nhà (25–48s): Ngắn gọn, áp dụng được ngay, an toàn chuẩn y khoa.
   - Lời kết & Kêu gọi hành động nhân văn (48–60s): Nhắc cô bác chia sẻ cho người thân và bình luận câu hỏi để Bác sĩ giải đáp.
4. Kèm bảng phân cảnh gồm 3 cột: Thời gian | Hình ảnh minh họa / Chữ lớn trên màn hình (font to cho người lớn tuổi) | Lời thoại đọc chậm rõ ràng.

Chủ đề video cần viết: [NHẬP CHỦ ĐỀ BỆNH LÝ HOẶC THÓI QUEN SỨC KHỎE]`,
      notes: 'Ví dụ đầu vào: "3 dấu hiệu cảnh báo sớm đột quỵ buổi sáng cô bác hay bỏ qua" hoặc "Người bị tiểu đường ăn trái cây thế nào để không tăng đường huyết?". Bấm "Copy Siêu Câu Lệnh 5 Khối" để dán thẳng vào Google Antigravity.',
      createdAt: '2026-12-10T08:05:00.000Z',
      updatedAt: '2026-12-10T08:05:00.000Z'
    },
    {
      id: 'tpl_antigravity_github',
      title: 'Cấu hình Môi trường Máy tính & Tự động hóa GitHub',
      source: 'Antigravity Skill',
      category: 'Lập trình & Tự động hóa',
      tags: ['Windows', 'PowerShell', 'GitHub Pages', 'PWA'],
      sourceUrl: 'https://github.com/NguyenXuanHanhDr',
      prompt: `Bạn là Kỹ sư DevOps & Tự động hóa trên Windows PowerShell 5.1 hỗ trợ Dr Xuân Hạnh cấu hình dự án Web/PWA và triển khai tự động lên GitHub Pages.

Quy trình chuẩn khi nhận yêu cầu dự án mới hoặc cập nhật:
1. Kiểm tra môi trường máy tính Windows (Git, GitHub CLI gh, Python, thư mục dự án trong scratch).
2. Tổ chức mã nguồn tĩnh sạch gọn chuẩn PWA (index.html, styles.css, app.js, manifest.json, sw.js theo chiến lược Network-First, README.md, icons PNG 180/192/512px).
3. Kiểm tra tự động toàn bộ cú pháp JSON, liên kết ID DOM giữa HTML và JS, và kiểm thử thực tế trên trình duyệt cục bộ đảm bảo 0 lỗi console.
4. Thực thi lệnh PowerShell chuẩn (dùng dấu ; thay vì &&):
   - git init / git branch -M main
   - git add .
   - git commit -m "<mô tả rõ ràng tiếng Việt không dấu>"
   - Tạo repo công khai với tên ngắn chữ thường không dấu (tránh lỗi 404 phân biệt chữ hoa trên điện thoại) và bật GitHub Pages HTTPS.
5. Kiểm tra trực tiếp HTTP 200 của đường link live và cung cấp hướng dẫn cài PWA trên Chrome/Safari.`,
      notes: 'Tải file Skill chuẩn (.md) và đặt vào thư mục skills/ của Google Antigravity trên laptop HP ProBook để Antigravity tự động tuân thủ đúng quy trình chuẩn Windows PowerShell + GitHub Pages.',
      createdAt: '2026-12-10T08:10:00.000Z',
      updatedAt: '2026-12-10T08:10:00.000Z'
    }
  ];

  // ==================== STATE ====================
  const state = {
    items: [],
    selectedId: null,
    mode: 'detail', // 'detail' | 'editor' | 'empty'
    previewTab: 'raw', // 'raw' | 'fiveblock' | 'yaml'
    searchQuery: '',
    sourceFilter: 'ALL',
    categoryFilter: 'ALL',
    deferredInstallPrompt: null,
    fontSize: 17,
    modelCooldownUntil: {}
  };

  // ==================== DOM & UTILITY HELPERS ====================
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(message, type = 'info') {
    const container = $('toast-container');
    if (!container) return;
    const styles = {
      success: 'bg-emerald-700 text-white border-emerald-800',
      error: 'bg-red-700 text-white border-red-800',
      warning: 'bg-amber-600 text-white border-amber-700',
      info: 'bg-[#0F4C81] text-white border-[#0A365C]'
    };
    const toast = document.createElement('div');
    toast.className = `toast-item px-4 py-3 rounded-xl shadow-lg border text-sm font-semibold max-w-sm ${styles[type] || styles.info}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.22s ease';
      setTimeout(() => toast.remove(), 240);
    }, 3200);
  }

  function formatDate(isoStr) {
    try {
      return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(new Date(isoStr));
    } catch {
      return '';
    }
  }

  function todayFileStamp() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function toSkillSlug(text) {
    return String(text || 'skill-antigravity')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 56) || 'skill-antigravity';
  }

  function countWords(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }

  function getSourceBadgeMeta(source) {
    const map = {
      'Gemini Gem': { cls: 'src-gem', label: '💎 Gemini Gem' },
      'ChatGPT Custom GPT': { cls: 'src-gpt', label: '🟢 ChatGPT GPT' },
      'Claude Project': { cls: 'src-claude', label: '🟠 Claude Project' },
      'Antigravity Skill': { cls: 'src-skill', label: '🚀 Antigravity Skill' },
      'Siêu Câu Lệnh': { cls: 'src-super', label: '⚡ Siêu Câu Lệnh' },
      'Kịch bản Video / Y khoa': { cls: 'src-video', label: '🎬 Kịch bản Video / Y khoa' },
      'Tự soạn': { cls: 'src-custom', label: '✍️ Tự soạn' }
    };
    return map[source] || { cls: 'src-custom', label: source || 'Tự soạn' };
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(successMsg, 'success');
    } catch {
      showToast('Trình duyệt chặn copy tự động — hãy chọn văn bản và bấm Ctrl+C.', 'warning');
    }
  }

  function downloadFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      a.remove();
      URL.revokeObjectURL(url);
    }, 250);
  }

  // ==================== STORAGE (LOCALSTORAGE 100% OFFLINE) ====================
  function loadItems() {
    try {
      const raw = localStorage.getItem(STORAGE.ITEMS);
      if (!raw) {
        const initial = DEFAULT_TEMPLATES.map((t) => ({ ...t, tags: [...t.tags] }));
        saveItems(initial);
        return initial;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return DEFAULT_TEMPLATES.map((t) => ({ ...t, tags: [...t.tags] }));
    }
  }

  function saveItems(items) {
    state.items = items;
    try {
      localStorage.setItem(STORAGE.ITEMS, JSON.stringify(items));
    } catch {
      showToast('Bộ nhớ trình duyệt đã đầy, hãy xuất sao lưu .json để giải phóng!', 'warning');
    }
    updateTotalCounter();
  }

  function updateTotalCounter() {
    const pill = $('vault-total-pill');
    if (pill) {
      pill.textContent = `${state.items.length} mục đã lưu`;
    }
  }

  function getSelectedItem() {
    return state.items.find((it) => it.id === state.selectedId) || null;
  }

  // ==================== CHỨC NĂNG 2: BỘ CHUYỂN ĐỔI SANG GOOGLE ANTIGRAVITY ====================
  function buildFiveBlockSuperPrompt(item) {
    const rawPrompt = String(item.prompt || '').trim();
    const tagsStr = Array.isArray(item.tags) && item.tags.length ? item.tags.join(', ') : item.category;
    const notesBlock = item.notes && item.notes.trim()
      ? item.notes.trim()
      : 'Thay thế các biến số trong dấu ngoặc vuông [...] bằng dữ liệu thực tế của bạn trước khi chạy.';

    // Nếu câu lệnh gốc đã có cấu trúc 5 khối đầy đủ thì chuẩn hóa phần đầu & giữ nguyên 5 khối sắc nét
    const alreadyHas5Blocks = /KHỐI\s*1/i.test(rawPrompt) && /KHỐI\s*5/i.test(rawPrompt);
    if (alreadyHas5Blocks) {
      return `# SIÊU CÂU LỆNH GOOGLE ANTIGRAVITY: ${item.title.toUpperCase()}
> Nguồn gốc: ${item.source} | Lĩnh vực: ${item.category} | Từ khóa: ${tagsStr}
${item.sourceUrl ? `> Tham chiếu gốc: ${item.sourceUrl}\n` : ''}
${rawPrompt}

---
**Ghi chú thực thi (Dr Xuân Hạnh):** ${notesBlock}`;
    }

    return `# NHIỆM VỤ: ${item.title.toUpperCase()} (CHUẨN GOOGLE ANTIGRAVITY)

## KHỐI 1: VAI TRÒ & MỤC TIÊU
- **Vai trò:** Chuyên gia cấp cao trong lĩnh vực **${item.category}**, kế thừa toàn bộ năng lực của trợ lý "${item.title}" (nguồn: ${item.source}).
- **Mục tiêu:** Thực thi chính xác, thực chiến và đầy đủ yêu cầu của người dùng theo đúng hệ chỉ dẫn cốt lõi bên dưới, tối ưu hóa cho quy trình làm việc tự động trên Google Antigravity.

## KHỐI 2: BỐI CẢNH & RÀNG BUỘC
- **Lĩnh vực áp dụng:** ${item.category}${tagsStr ? ` (${tagsStr})` : ''}.
- **Ngôn ngữ & Văn phong:** Tiếng Việt chuẩn xác, rõ ràng, dễ đọc, có cấu trúc mạch lạc và bám sát thực tế tại Việt Nam.
- **Nguyên tắc an toàn & chính xác:** Không bịa đặt thông tin; nếu thiếu dữ kiện đầu vào quan trọng, hãy hỏi rõ hoặc nêu rõ giả định áp dụng.${item.sourceUrl ? `\n- **Link tham chiếu gốc:** ${item.sourceUrl}` : ''}

## KHỐI 3: QUY TRÌNH XỬ LÝ & CHỈ DẪN CỐT LÕI
Thực hiện nghiêm túc toàn bộ hướng dẫn hệ thống sau đây:

${rawPrompt}

## KHỐI 4: ĐỊNH DẠNG ĐẦU RA
- Trình bày kết quả bằng **Markdown** chuyên nghiệp (tiêu đề phân cấp, danh sách gạch đầu dòng, bảng đối chiếu khi cần).
- Làm nổi bật các điểm cảnh báo, bước hành động ngay và phần tóm tắt trọng tâm để sử dụng được tức thì.

## KHỐI 5: YÊU CẦU THỰC THI
- **Hướng dẫn & Ví dụ đầu vào:** ${notesBlock}
- **Dữ liệu đầu vào của tôi:**
  [NHẬP NỘI DUNG / DỮ LIỆU CẦN XỬ LÝ CỦA BẠN VÀO ĐÂY]`;
  }

  function yamlQuote(str) {
    return '"' + String(str || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ') + '"';
  }

  function buildAntigravitySkillMarkdown(item, customBody = null) {
    const slug = toSkillSlug(item.title);
    const shortDesc = `${item.title} — Lĩnh vực ${item.category} (chuyển đổi từ ${item.source} cho Google Antigravity).`;
    const shortInstr = item.notes && item.notes.trim()
      ? item.notes.trim().slice(0, 260)
      : `Kích hoạt skill này khi người dùng yêu cầu tác vụ liên quan đến ${item.title} (${item.category}).`;
    const tagsArr = Array.isArray(item.tags) && item.tags.length ? item.tags : [item.category];
    const body = customBody ? String(customBody).trim() : buildFiveBlockSuperPrompt(item);

    return `---
name: ${slug}
description: ${yamlQuote(shortDesc)}
instructions: ${yamlQuote(shortInstr)}
source: ${yamlQuote(item.source)}
category: ${yamlQuote(item.category)}
tags: [${tagsArr.map((t) => yamlQuote(t)).join(', ')}]
author: "Dr Xuân Hạnh"
---

${body}
`;
  }

  // ==================== LIST FILTERING & RENDERING ====================
  function getFilteredItems() {
    const q = state.searchQuery.trim().toLowerCase();
    return state.items.filter((item) => {
      if (state.sourceFilter !== 'ALL' && item.source !== state.sourceFilter) return false;
      if (state.categoryFilter !== 'ALL' && item.category !== state.categoryFilter) return false;
      if (!q) return true;
      const haystack = [
        item.title,
        item.source,
        item.category,
        (item.tags || []).join(' '),
        item.prompt,
        item.notes
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  function renderItemsList() {
    const listEl = $('items-list');
    const filtered = getFilteredItems();

    if (!filtered.length) {
      listEl.innerHTML = `
        <div class="bg-white border border-slate-200 rounded-2xl p-6 text-center text-slate-500 space-y-2">
          <div class="text-2xl">🔎</div>
          <p class="font-bold text-slate-700 text-sm sm:text-base">Không tìm thấy mục nào phù hợp</p>
          <p class="text-xs sm:text-sm">Thử xóa từ khóa tìm kiếm, đổi bộ lọc nguồn gốc hoặc bấm <strong>"＋ Thêm mới"</strong>.</p>
        </div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((item) => {
        const isSelected = state.mode === 'detail' && item.id === state.selectedId;
        const srcMeta = getSourceBadgeMeta(item.source);
        const snippet = String(item.prompt || '').replace(/\s+/g, ' ').slice(0, 110);
        const charCount = String(item.prompt || '').length;

        return `
          <button type="button" data-select-id="${escapeHtml(item.id)}" class="vault-item-card ${isSelected ? 'selected' : ''}">
            <div class="flex flex-wrap items-center gap-1.5 mb-1.5">
              <span class="badge-pill ${srcMeta.cls}">${escapeHtml(srcMeta.label)}</span>
              <span class="badge-pill cat-badge">${escapeHtml(item.category)}</span>
            </div>
            <div class="font-extrabold text-[#0F4C81] text-base leading-snug mb-1">${escapeHtml(item.title)}</div>
            <p class="text-xs sm:text-sm text-slate-600 line-clamp-2 mb-2">${escapeHtml(snippet)}${snippet.length >= 110 ? '...' : ''}</p>
            <div class="flex items-center justify-between text-[11px] text-slate-400 font-medium">
              <span>${charCount.toLocaleString('vi-VN')} ký tự</span>
              <span>Cập nhật: ${escapeHtml(formatDate(item.updatedAt))}</span>
            </div>
          </button>`;
      })
      .join('');

    listEl.querySelectorAll('[data-select-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectItem(btn.getAttribute('data-select-id'), true);
      });
    });
  }

  function renderWorkspace() {
    $('empty-workspace').classList.add('hidden');
    $('empty-workspace').classList.remove('flex');
    $('detail-view').classList.add('hidden');
    $('detail-view').classList.remove('flex');
    $('editor-view').classList.add('hidden');
    $('editor-view').classList.remove('flex');

    if (state.mode === 'editor') {
      $('editor-view').classList.remove('hidden');
      $('editor-view').classList.add('flex');
      return;
    }

    const item = getSelectedItem();
    if (!item) {
      state.mode = 'empty';
      $('empty-workspace').classList.remove('hidden');
      $('empty-workspace').classList.add('flex');
      return;
    }

    state.mode = 'detail';
    $('detail-view').classList.remove('hidden');
    $('detail-view').classList.add('flex');

    // Badges
    const srcMeta = getSourceBadgeMeta(item.source);
    const tagPills = (item.tags || [])
      .map((t) => `<span class="badge-pill tag-badge">#${escapeHtml(t)}</span>`)
      .join('');
    $('detail-badges').innerHTML = `
      <span class="badge-pill ${srcMeta.cls}">${escapeHtml(srcMeta.label)}</span>
      <span class="badge-pill cat-badge">${escapeHtml(item.category)}</span>
      ${tagPills}`;

    $('detail-title').textContent = item.title;

    const chars = String(item.prompt || '').length;
    const words = countWords(item.prompt);
    $('detail-meta').innerHTML = `
      <span>📏 ${chars.toLocaleString('vi-VN')} ký tự (${words.toLocaleString('vi-VN')} từ)</span>
      <span>•</span>
      <span>🕒 Cập nhật: ${escapeHtml(formatDate(item.updatedAt))}</span>
      <span>•</span>
      <span>📁 Slug Skill: <code>${escapeHtml(toSkillSlug(item.title))}</code></span>`;

    // Optional original Gem/GPT URL
    const linkEl = $('detail-source-link');
    if (item.sourceUrl && /^https?:\/\//i.test(item.sourceUrl.trim())) {
      linkEl.href = item.sourceUrl.trim();
      linkEl.classList.remove('hidden');
    } else {
      linkEl.classList.add('hidden');
    }

    // Notes
    const notesCard = $('detail-notes-card');
    if (item.notes && item.notes.trim()) {
      $('detail-notes-text').textContent = item.notes.trim();
      notesCard.classList.remove('hidden');
    } else {
      notesCard.classList.add('hidden');
    }

    renderActivePreview();
  }

  function renderActivePreview() {
    const item = getSelectedItem();
    if (!item) return;

    document.querySelectorAll('.preview-tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.previewTab === state.previewTab);
    });

    let content = '';
    if (state.previewTab === 'raw') {
      content = item.prompt || '';
    } else if (state.previewTab === 'fiveblock') {
      content = buildFiveBlockSuperPrompt(item);
    } else if (state.previewTab === 'yaml') {
      content = buildAntigravitySkillMarkdown(item);
    }

    $('detail-code-preview').textContent = content;
  }

  function scrollToWorkspaceIfMobile() {
    if (window.innerWidth < 1024) {
      const panel = $('workspace-panel');
      if (panel) {
        const top = Math.max(0, window.scrollY + panel.getBoundingClientRect().top - 84);
        window.scrollTo({ top, behavior: 'smooth' });
      }
    }
  }

  function selectItem(id, scrollMobile = false) {
    state.selectedId = id;
    state.mode = 'detail';
    state.previewTab = 'raw';
    $('ai-result-panel').classList.add('hidden');
    renderItemsList();
    renderWorkspace();
    if (scrollMobile) scrollToWorkspaceIfMobile();
  }

  // ==================== CHỨC NĂNG 1: EDITOR (THÊM / SỬA / NHÂN BẢN / XÓA) ====================
  function updatePromptCounter() {
    const txt = $('field-prompt').value || '';
    $('prompt-counter').textContent = `${txt.length.toLocaleString('vi-VN')} ký tự • ${countWords(txt).toLocaleString('vi-VN')} từ`;
  }

  function openEditor(item = null) {
    state.mode = 'editor';
    $('ai-result-panel').classList.add('hidden');

    if (item) {
      $('editor-heading').textContent = '✏️ Chỉnh sửa Trợ lý / Gem / Skill';
      $('field-id').value = item.id;
      $('field-title').value = item.title || '';
      $('field-source').value = item.source || 'Gemini Gem';
      $('field-category').value = item.category || 'Y khoa & Lâm sàng';
      $('field-tags').value = Array.isArray(item.tags) ? item.tags.join(', ') : '';
      $('field-url').value = item.sourceUrl || '';
      $('field-prompt').value = item.prompt || '';
      $('field-notes').value = item.notes || '';
    } else {
      $('editor-heading').textContent = '＋ Thêm mới Trợ lý / Gem / Skill';
      $('item-form').reset();
      $('field-id').value = '';
    }

    updatePromptCounter();
    renderItemsList();
    renderWorkspace();
    scrollToWorkspaceIfMobile();
    $('field-title').focus();
  }

  function handleSaveForm(e) {
    e.preventDefault();
    const title = $('field-title').value.trim();
    const prompt = $('field-prompt').value.trim();
    if (!title) {
      showToast('Vui lòng nhập Tên Trợ lý / Gem / Skill!', 'warning');
      $('field-title').focus();
      return;
    }
    if (!prompt) {
      showToast('Vui lòng nhập hoặc dán Nội dung Câu lệnh Hệ thống!', 'warning');
      $('field-prompt').focus();
      return;
    }

    const editId = $('field-id').value.trim();
    const tags = $('field-tags')
      .value.split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);
    const nowIso = new Date().toISOString();

    if (editId) {
      const updated = state.items.map((it) =>
        it.id === editId
          ? {
              ...it,
              title,
              source: $('field-source').value,
              category: $('field-category').value,
              tags,
              sourceUrl: $('field-url').value.trim(),
              prompt,
              notes: $('field-notes').value.trim(),
              updatedAt: nowIso
            }
          : it
      );
      saveItems(updated);
      selectItem(editId);
      showToast('Đã cập nhật mục trong kho dữ liệu!', 'success');
    } else {
      const newItem = {
        id: `ai_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title,
        source: $('field-source').value,
        category: $('field-category').value,
        tags,
        sourceUrl: $('field-url').value.trim(),
        prompt,
        notes: $('field-notes').value.trim(),
        createdAt: nowIso,
        updatedAt: nowIso
      };
      saveItems([newItem, ...state.items]);
      // Reset filters if new item wouldn't be visible
      state.searchQuery = '';
      $('search-input').value = '';
      state.sourceFilter = 'ALL';
      state.categoryFilter = 'ALL';
      $('category-filter').value = 'ALL';
      document.querySelectorAll('#source-filter-bar .filter-chip').forEach((c) => {
        c.classList.toggle('active', c.dataset.sourceFilter === 'ALL');
      });
      selectItem(newItem.id);
      showToast('Đã thêm mới vào Kho AI & Skill thành công!', 'success');
    }
  }

  function handleDuplicateItem() {
    const item = getSelectedItem();
    if (!item) return;
    const nowIso = new Date().toISOString();
    const copy = {
      ...item,
      id: `ai_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: `${item.title} (Bản sao)`,
      tags: [...(item.tags || [])],
      createdAt: nowIso,
      updatedAt: nowIso
    };
    saveItems([copy, ...state.items]);
    selectItem(copy.id);
    showToast('Đã tạo bản sao để bạn chỉnh sửa riêng!', 'info');
  }

  function handleDeleteItem() {
    const item = getSelectedItem();
    if (!item) return;
    if (!confirm(`Bạn có chắc chắn muốn xóa "${item.title}" khỏi kho lưu trữ không?`)) return;
    const next = state.items.filter((it) => it.id !== item.id);
    saveItems(next);
    state.selectedId = next[0]?.id || null;
    state.mode = next.length ? 'detail' : 'empty';
    renderItemsList();
    renderWorkspace();
    showToast('Đã xóa mục khỏi kho.', 'info');
  }

  // ==================== CHỨC NĂNG 3: SAO LƯU JSON, NHẬP GỘP & SỔ TAY MARKDOWN ====================
  function exportVaultJson() {
    if (!state.items.length) {
      showToast('Kho hiện đang trống, chưa có dữ liệu để xuất!', 'warning');
      return;
    }
    const payload = {
      app: 'Kho AI & Skill Antigravity - Dr Xuân Hạnh',
      version: '1.0',
      exportedAt: new Date().toISOString(),
      totalItems: state.items.length,
      items: state.items
    };
    downloadFile(
      `kho-ai-antigravity-dr-hanh-${todayFileStamp()}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
    showToast(`Đã xuất sao lưu ${state.items.length} mục ra tệp .json!`, 'success');
  }

  function importVaultJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const incoming = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.items) ? parsed.items : null;
        if (!incoming) {
          throw new Error('Tệp JSON không đúng định dạng sao lưu của Kho AI Antigravity.');
        }

        const existingById = new Map(state.items.map((it) => [it.id, it]));
        let addedCount = 0;
        let updatedCount = 0;

        for (const raw of incoming) {
          if (!raw || !raw.title || !raw.prompt) continue;
          const cleanItem = {
            id: String(raw.id || `imp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`),
            title: String(raw.title).trim(),
            source: String(raw.source || 'Tự soạn'),
            category: String(raw.category || 'Khác'),
            tags: Array.isArray(raw.tags) ? raw.tags.map(String) : [],
            sourceUrl: String(raw.sourceUrl || '').trim(),
            prompt: String(raw.prompt),
            notes: String(raw.notes || ''),
            createdAt: raw.createdAt || new Date().toISOString(),
            updatedAt: raw.updatedAt || new Date().toISOString()
          };

          if (existingById.has(cleanItem.id)) {
            existingById.set(cleanItem.id, cleanItem);
            updatedCount++;
          } else {
            existingById.set(cleanItem.id, cleanItem);
            addedCount++;
          }
        }

        const merged = Array.from(existingById.values()).sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
        saveItems(merged);
        if (!state.selectedId && merged[0]) state.selectedId = merged[0].id;
        state.mode = merged.length ? 'detail' : 'empty';
        renderItemsList();
        renderWorkspace();
        showToast(`Nhập dữ liệu thành công: thêm mới ${addedCount} mục, cập nhật ${updatedCount} mục (không mất dữ liệu cũ)!`, 'success');
      } catch (err) {
        showToast(`Lỗi nhập tệp JSON: ${err.message}`, 'error');
      }
    };
    reader.onerror = () => showToast('Không thể đọc tệp sao lưu .json.', 'error');
    reader.readAsText(file, 'utf-8');
  }

  function exportHandbookMarkdown() {
    if (!state.items.length) {
      showToast('Kho hiện đang trống, chưa có dữ liệu để xuất sổ tay!', 'warning');
      return;
    }

    const lines = [
      '# SỔ TAY KHO LƯU TRỮ TRỢ LÝ AI, GEM & SKILL GOOGLE ANTIGRAVITY',
      '',
      `> **Tác giả:** Dr Xuân Hạnh (Cộng đồng Kiến Tạo Cuộc Sống xAI)  `,
      `> **Ngày xuất:** ${formatDate(new Date().toISOString())}  `,
      `> **Tổng số mục:** ${state.items.length}`,
      '',
      '---',
      '',
      '## Mục lục nhanh',
      ''
    ];

    state.items.forEach((item, idx) => {
      lines.push(`${idx + 1}. **${item.title}** *(${item.source} — ${item.category})*`);
    });

    lines.push('', '---', '');

    state.items.forEach((item, idx) => {
      lines.push(`## ${idx + 1}. ${item.title}`);
      lines.push('');
      lines.push(`- **Nguồn gốc:** ${item.source}`);
      lines.push(`- **Lĩnh vực:** ${item.category}`);
      if (item.tags?.length) lines.push(`- **Từ khóa:** ${item.tags.join(', ')}`);
      if (item.sourceUrl) lines.push(`- **Link gốc:** ${item.sourceUrl}`);
      lines.push(`- **Slug Skill Antigravity:** \`${toSkillSlug(item.title)}\``);
      lines.push('');
      lines.push('### Nội dung Câu lệnh / Chỉ dẫn Hệ thống');
      lines.push('');
      lines.push('```markdown');
      lines.push(item.prompt);
      lines.push('```');
      if (item.notes && item.notes.trim()) {
        lines.push('');
        lines.push(`> **Ghi chú cách dùng:** ${item.notes.trim()}`);
      }
      lines.push('', '---', '');
    });

    downloadFile(
      `so-tay-kho-ai-dr-hanh-${todayFileStamp()}.md`,
      lines.join('\n'),
      'text/markdown;charset=utf-8'
    );
    showToast(`Đã xuất Sổ tay Markdown gồm ${state.items.length} mục!`, 'success');
  }

  // ==================== GEMINI AI CLIENT (OPTIONAL CHUẨN HÓA 5 KHỐI) ====================
  function cleanApiKey(raw) {
    return String(raw || '').replace(/\s+/g, '').trim();
  }

  function validateApiKeyFormat(key) {
    if (!key) return 'Vui lòng dán chuỗi Gemini API Key vào ô phía trên.';
    if (!key.startsWith('AIza')) return 'API Key Gemini chuẩn luôn bắt đầu bằng chữ "AIza...". Hãy kiểm tra lại xem bạn có copy nhầm không.';
    if (key.length < 30) return 'API Key bị thiếu ký tự. Hãy copy lại toàn bộ khóa từ Google AI Studio.';
    return null;
  }

  function getApiKey() {
    return cleanApiKey(localStorage.getItem(STORAGE.API_KEY) || '');
  }

  function getModel() {
    return localStorage.getItem(STORAGE.MODEL) || 'auto';
  }

  function updateApiStatusIndicator() {
    const dot = $('api-status-dot');
    if (!dot) return;
    if (getApiKey()) {
      dot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-emerald-300/40 shrink-0';
    } else {
      dot.className = 'w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-amber-400/30 shrink-0';
    }
  }

  function sleepMs(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function fetchWithRetry(url, options, { timeoutMs = REQUEST_TIMEOUT_MS, maxRetries = MAX_NETWORK_RETRIES, onRetry = null } = {}) {
    let lastErr = null;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const ctrl = new AbortController();
      let timedOut = false;
      const timer = setTimeout(() => {
        timedOut = true;
        ctrl.abort();
      }, timeoutMs);
      try {
        const res = await fetch(url, { ...options, signal: ctrl.signal });
        clearTimeout(timer);
        return res;
      } catch {
        clearTimeout(timer);
        if (timedOut) {
          const e = new Error('Hết thời gian chờ phản hồi (45s) trên mạng hiện tại.');
          e.isTimeout = true;
          e.status = 504;
          throw e;
        }
        lastErr = new Error('Mạng 4G/5G hoặc Wi-Fi tạm gián đoạn không kết nối được tới Google Gemini.');
        lastErr.isNetwork = true;
        if (attempt < maxRetries) {
          if (onRetry) onRetry(attempt + 1, maxRetries);
          await sleepMs(850 * (attempt + 1));
          continue;
        }
        throw lastErr;
      }
    }
    throw lastErr;
  }

  function rankModel(id) {
    const lower = id.toLowerCase();
    let score = 0;
    if (lower === 'gemini-flash-lite-latest') score += 225;
    else if (lower === 'gemini-flash-latest') score += 210;
    else if (lower.includes('flash-lite')) score += 185;
    else if (lower.includes('flash')) score += 155;
    else if (lower.includes('pro')) score += 110;
    else score += 70;
    const m = lower.match(/gemini-(\d+)(?:\.(\d+))?/);
    if (m) score += (parseInt(m[1], 10) || 0) * 6 + (parseInt(m[2] || '0', 10) || 0);
    if (/^gemini-(1\.0|1\.5|2\.0|2\.5)-/i.test(lower)) score -= 180;
    return score;
  }

  async function discoverGeminiModels(apiKey) {
    const res = await fetchWithRetry(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}&pageSize=100`,
      { method: 'GET' },
      { timeoutMs: 25000 }
    );
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = data?.error?.message || `HTTP ${res.status}`;
      if (res.status === 400 && /API_KEY_INVALID|not valid/i.test(msg)) {
        throw new Error('Gemini API Key không hợp lệ. Vui lòng kiểm tra lại tại Google AI Studio.');
      }
      throw new Error(`Không thể xác thực API Key (${msg})`);
    }
    const excludeRe = /(embedding|imagen|veo|tts|audio|image|live|robotics|computer-use|aqa|gemma|learnlm)/i;
    const list = (data?.models || [])
      .filter((m) => {
        const id = (m.name || '').replace(/^models\//, '');
        const methods = m.supportedGenerationMethods || [];
        return id.startsWith('gemini-') && methods.includes('generateContent') && !excludeRe.test(id);
      })
      .map((m) => ({ id: (m.name || '').replace(/^models\//, ''), displayName: m.displayName || '' }))
      .sort((a, b) => rankModel(b.id) - rankModel(a.id));

    try {
      localStorage.setItem(STORAGE.DISCOVERED_MODELS, JSON.stringify(list));
    } catch {
      // ignore
    }
    return list;
  }

  async function callGemini({ systemPrompt, userPrompt, overrideKey, overrideModel, onStatus }) {
    const apiKey = cleanApiKey(overrideKey !== undefined ? overrideKey : getApiKey());
    const reqModel = overrideModel || getModel();
    const keyErr = validateApiKeyFormat(apiKey);
    if (keyErr) throw new Error(keyErr);
    if (!navigator.onLine) throw new Error('Thiết bị đang Offline. Tính năng "Chuẩn hóa bằng AI" cần có mạng Wi-Fi hoặc 4G/5G.');

    const now = Date.now();
    const rawCands = [];
    const add = (m) => {
      if (m && m !== 'auto' && !rawCands.includes(m)) rawCands.push(m);
    };
    if (reqModel !== 'auto') add(reqModel);
    else {
      const resolved = localStorage.getItem(STORAGE.RESOLVED_MODEL);
      if (resolved) add(resolved);
    }

    try {
      const cached = JSON.parse(localStorage.getItem(STORAGE.DISCOVERED_MODELS) || '[]');
      if (Array.isArray(cached)) cached.slice(0, 6).forEach((m) => add(m.id));
    } catch {
      // ignore
    }
    FREE_FALLBACK_CHAIN.forEach(add);

    const candidates = [
      ...rawCands.filter((id) => (state.modelCooldownUntil[id] || 0) <= now),
      ...rawCands.filter((id) => (state.modelCooldownUntil[id] || 0) > now)
    ];

    let lastErr = null;
    for (let i = 0; i < Math.min(candidates.length, 8); i++) {
      const model = candidates[i];
      if (i > 0 && onStatus) onStatus(`Đang chuyển sang mô hình dự phòng ${model}...`);

      let includeThinking = /gemini-(3|4)|flash/i.test(model) && !model.includes('1.5') && !model.includes('2.0');
      for (let t = 0; t < 2; t++) {
        const genConfig = { temperature: 0.25, topP: 0.9, maxOutputTokens: 8192 };
        if (includeThinking) {
          genConfig.thinkingConfig = model.includes('2.5') ? { thinkingBudget: 0 } : { thinkingLevel: 'MINIMAL' };
        }

        const res = await fetchWithRetry(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
              generationConfig: genConfig
            })
          },
          {
            timeoutMs: REQUEST_TIMEOUT_MS,
            maxRetries: MAX_NETWORK_RETRIES,
            onRetry: (n, max) => onStatus && onStatus(`Sóng 4G/5G chập chờn — đang tự thử lại lần ${n}/${max}...`)
          }
        );

        const data = await res.json().catch(() => null);
        if (res.ok) {
          const text = (data?.candidates?.[0]?.content?.parts || [])
            .filter((p) => p.text && !p.thought)
            .map((p) => p.text)
            .join('')
            .trim();
          if (!text) throw new Error('Gemini trả về kết quả trống. Vui lòng thử lại.');
          localStorage.setItem(STORAGE.RESOLVED_MODEL, model);
          updateApiStatusIndicator();
          return { text, model };
        }

        const apiMsg = data?.error?.message || `HTTP ${res.status}`;
        if (res.status === 400 && /API_KEY_INVALID|not valid/i.test(apiMsg)) {
          throw new Error('Gemini API Key không hợp lệ. Vui lòng kiểm tra lại khóa tại Google AI Studio.');
        }
        if (res.status === 401 || res.status === 403) {
          throw new Error(`API Key không có quyền truy cập (${apiMsg}).`);
        }
        if (res.status === 400 && includeThinking) {
          includeThinking = false;
          continue;
        }
        lastErr = new Error(apiMsg);
        if (res.status === 429 || res.status >= 500) {
          state.modelCooldownUntil[model] = Date.now() + 60000;
        }
        break;
      }
    }

    throw lastErr || new Error('Không tìm được mô hình Gemini khả dụng. Vui lòng thử lại sau ít phút.');
  }

  const AI_STANDARDIZE_SYSTEM_PROMPT = `Bạn là Kiến trúc sư Siêu Câu Lệnh (Prompt Architect) chuyên chuẩn hóa Gemini Gem, ChatGPT Custom GPT và câu lệnh thô sang **Siêu Câu Lệnh 5 Khối chuẩn Google Antigravity** bằng tiếng Việt sắc bén, thực chiến.

BẮT BUỘC xuất ra đúng cấu trúc Markdown 5 khối (không thêm lời mở đầu thừa):
# NHIỆM VỤ: [TÊN NHIỆM VỤ SẮC NÉT]
## KHỐI 1: VAI TRÒ & MỤC TIÊU
## KHỐI 2: BỐI CẢNH & RÀNG BUỘC
## KHỐI 3: QUY TRÌNH XỬ LÝ TỪNG BƯỚC
## KHỐI 4: ĐỊNH DẠNG ĐẦU RA CHUẨN
## KHỐI 5: BIẾN SỐ ĐẦU VÀO & YÊU CẦU THỰC THI

Yêu cầu:
- Giữ trọn vẹn 100% chuyên môn gốc (đặc biệt thuật ngữ Y khoa, Dược lý, biên kịch video hoặc kỹ thuật lập trình nếu có).
- Tạo sẵn các biến số rõ ràng trong dấu ngoặc vuông kiểu [TÊN_BIẾN_SỐ] ở Khối 5 để người dùng chỉ việc điền và chạy ngay trên Google Antigravity.`;

  async function handleAIStandardize() {
    const item = getSelectedItem();
    if (!item) return;

    const panel = $('ai-result-panel');
    const loadingBox = $('ai-loading-box');
    const errorBox = $('ai-error-box');
    const outputWrap = $('ai-output-wrap');

    panel.classList.remove('hidden');
    loadingBox.classList.remove('hidden');
    loadingBox.classList.add('flex');
    errorBox.classList.add('hidden');
    outputWrap.classList.add('hidden');

    if (!getApiKey()) {
      loadingBox.classList.add('hidden');
      loadingBox.classList.remove('flex');
      $('ai-error-msg').textContent =
        'Chức năng "Chuẩn hóa bằng AI" cần Gemini API Key miễn phí của bạn. Nhấn nút bên dưới để dán Key một lần duy nhất.';
      errorBox.classList.remove('hidden');
      return;
    }

    const btn = $('btn-ai-standardize');
    btn.disabled = true;
    $('ai-loading-status').textContent = 'Đang phân tích câu lệnh gốc và viết lại thành Siêu Câu Lệnh 5 Khối chuẩn Google Antigravity...';

    const userPrompt = `THÔNG TIN TRỢ LÝ CẦN CHUẨN HÓA:
- Tên: ${item.title}
- Nguồn gốc: ${item.source}
- Lĩnh vực: ${item.category}
- Ghi chú hiện có: ${item.notes || '(không có)'}

NỘI DUNG CÂU LỆNH GỐC:
${item.prompt}`;

    try {
      const { text, model } = await callGemini({
        systemPrompt: AI_STANDARDIZE_SYSTEM_PROMPT,
        userPrompt,
        onStatus: (msg) => {
          $('ai-loading-status').textContent = msg;
        }
      });
      loadingBox.classList.add('hidden');
      loadingBox.classList.remove('flex');
      $('ai-result-title').textContent = `🤖 Siêu Câu Lệnh 5 Khối đã chuẩn hóa (${model})`;
      $('ai-output-text').value = text;
      outputWrap.classList.remove('hidden');
      showToast('Đã chuẩn hóa Siêu Câu Lệnh 5 Khối bằng Gemini AI!', 'success');
    } catch (err) {
      loadingBox.classList.add('hidden');
      loadingBox.classList.remove('flex');
      $('ai-error-msg').textContent = err.message;
      errorBox.classList.remove('hidden');
    } finally {
      btn.disabled = false;
    }
  }

  // ==================== SETTINGS MODAL & PWA & NETWORK STATUS ====================
  function openSettingsModal() {
    $('input-api-key').value = getApiKey();
    const sel = $('select-gemini-model');
    try {
      const discovered = JSON.parse(localStorage.getItem(STORAGE.DISCOVERED_MODELS) || '[]');
      if (Array.isArray(discovered) && discovered.length > 0) {
        const opts = [
          `<option value="auto">✨ Tự động chọn Model miễn phí tốt nhất (Auto-Fallback)</option>`,
          ...discovered.slice(0, 12).map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.id)}</option>`)
        ];
        sel.innerHTML = opts.join('');
      }
    } catch {
      // keep default options
    }
    sel.value = Array.from(sel.options).some((o) => o.value === getModel()) ? getModel() : 'auto';
    $('settings-status-msg').classList.add('hidden');
    $('modal-settings').classList.remove('hidden');
    $('modal-settings').classList.add('flex');
    $('input-api-key').focus();
  }

  function closeSettingsModal() {
    $('modal-settings').classList.add('hidden');
    $('modal-settings').classList.remove('flex');
  }

  function showSettingsStatus(msg, isError = false) {
    const box = $('settings-status-msg');
    box.textContent = msg;
    box.className = isError
      ? 'rounded-xl px-4 py-3 text-sm font-medium bg-red-50 text-red-800 border border-red-200'
      : 'rounded-xl px-4 py-3 text-sm font-medium bg-emerald-50 text-emerald-800 border border-emerald-200';
    box.classList.remove('hidden');
  }

  function updateNetworkBadge(notify = false) {
    const badge = $('network-status-badge');
    const txt = $('network-status-text');
    const online = navigator.onLine;
    if (badge && txt) {
      badge.classList.toggle('online', online);
      badge.classList.toggle('offline', !online);
      txt.textContent = online ? '✓ Sẵn sàng (Wi-Fi / 4G-5G)' : '📡 Đang Offline (Lưu cục bộ 100%)';
    }
    if (notify) {
      showToast(
        online ? '✓ Đã kết nối lại mạng!' : '📡 Đang mất mạng — Kho lưu trữ & xuất file vẫn hoạt động 100% Offline!',
        online ? 'success' : 'warning'
      );
    }
  }

  function applyFontSize(size) {
    const clamped = Math.max(16, Math.min(20, size));
    state.fontSize = clamped;
    document.documentElement.style.setProperty('--base-font-size', `${clamped}px`);
    localStorage.setItem(STORAGE.FONT_SIZE, String(clamped));
    if ($('btn-font-reset')) $('btn-font-reset').textContent = `${Math.round((clamped / 17) * 100)}%`;
  }

  function initPWAAndEnv() {
    const ua = navigator.userAgent || '';
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    const isInApp = /Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram|Line|MicroMessenger|TikTok/i.test(ua);

    if (isInApp) {
      $('inapp-browser-banner')?.classList.remove('hidden');
    }
    $('btn-copy-inapp-url')?.addEventListener('click', () => {
      copyText(location.href.split('#')[0], 'Đã sao chép đường link! Hãy dán sang Chrome hoặc Safari.');
    });

    updateNetworkBadge(false);
    window.addEventListener('online', () => updateNetworkBadge(true));
    window.addEventListener('offline', () => updateNetworkBadge(true));

    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    if (isStandalone) {
      $('btn-install-pwa')?.classList.add('hidden');
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      $('install-native-action')?.classList.remove('hidden');
    });

    const triggerInstall = async () => {
      if (state.deferredInstallPrompt && !isInApp) {
        state.deferredInstallPrompt.prompt();
        const choice = await state.deferredInstallPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          showToast('Đang cài đặt App ra màn hình chính!', 'success');
          $('btn-install-pwa')?.classList.add('hidden');
          $('modal-install-guide')?.classList.add('hidden');
        }
        state.deferredInstallPrompt = null;
      } else {
        $('modal-install-guide')?.classList.remove('hidden');
        $('modal-install-guide')?.classList.add('flex');
      }
    };

    $('btn-install-pwa')?.addEventListener('click', triggerInstall);
    $('btn-trigger-native-install')?.addEventListener('click', triggerInstall);
    $('btn-close-install-guide')?.addEventListener('click', () => {
      $('modal-install-guide')?.classList.add('hidden');
      $('modal-install-guide')?.classList.remove('flex');
    });
    $('modal-install-guide')?.addEventListener('click', (e) => {
      if (e.target === $('modal-install-guide')) {
        $('modal-install-guide').classList.add('hidden');
        $('modal-install-guide').classList.remove('flex');
      }
    });
  }

  // ==================== INITIALIZATION ====================
  function init() {
    const savedFont = parseInt(localStorage.getItem(STORAGE.FONT_SIZE) || '17', 10);
    applyFontSize(Number.isNaN(savedFont) ? 17 : savedFont);
    $('btn-font-dec')?.addEventListener('click', () => applyFontSize(state.fontSize - 1));
    $('btn-font-reset')?.addEventListener('click', () => applyFontSize(17));
    $('btn-font-inc')?.addEventListener('click', () => applyFontSize(state.fontSize + 1));

    // Load items & select first item
    state.items = loadItems();
    updateTotalCounter();
    state.selectedId = state.items[0]?.id || null;
    state.mode = state.selectedId ? 'detail' : 'empty';
    renderItemsList();
    renderWorkspace();

    // Search & Filters
    $('search-input').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      $('btn-clear-search').classList.toggle('hidden', !state.searchQuery);
      renderItemsList();
    });
    $('btn-clear-search').addEventListener('click', () => {
      state.searchQuery = '';
      $('search-input').value = '';
      $('btn-clear-search').classList.add('hidden');
      renderItemsList();
    });
    document.querySelectorAll('#source-filter-bar .filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.sourceFilter = chip.dataset.sourceFilter;
        document.querySelectorAll('#source-filter-bar .filter-chip').forEach((c) => {
          c.classList.toggle('active', c === chip);
        });
        renderItemsList();
      });
    });
    $('category-filter').addEventListener('change', (e) => {
      state.categoryFilter = e.target.value;
      renderItemsList();
    });

    // Top Actions & Backup / Sync
    $('btn-new-item-top').addEventListener('click', () => openEditor(null));
    $('btn-empty-new').addEventListener('click', () => openEditor(null));
    $('btn-restore-templates').addEventListener('click', () => {
      const existingIds = new Set(state.items.map((i) => i.id));
      const toAdd = DEFAULT_TEMPLATES.filter((t) => !existingIds.has(t.id)).map((t) => ({ ...t, tags: [...t.tags] }));
      saveItems([...toAdd, ...state.items]);
      selectItem(state.items[0]?.id);
      showToast(`Đã nạp lại ${toAdd.length} mẫu khởi tạo!`, 'success');
    });

    $('btn-export-json').addEventListener('click', exportVaultJson);
    $('input-import-json').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) importVaultJson(file);
      e.target.value = '';
    });
    $('btn-export-markdown').addEventListener('click', exportHandbookMarkdown);

    // Detail Controls
    $('btn-edit-item').addEventListener('click', () => {
      const item = getSelectedItem();
      if (item) openEditor(item);
    });
    $('btn-duplicate-item').addEventListener('click', handleDuplicateItem);
    $('btn-delete-item').addEventListener('click', handleDeleteItem);

    // 3 Antigravity 1-Click Conversion Buttons
    $('btn-copy-5block').addEventListener('click', () => {
      const item = getSelectedItem();
      if (!item) return;
      state.previewTab = 'fiveblock';
      renderActivePreview();
      copyText(buildFiveBlockSuperPrompt(item), '📋 Đã Copy Siêu Câu Lệnh 5 Khối — sẵn sàng dán vào Google Antigravity!');
    });

    $('btn-download-skill-md').addEventListener('click', () => {
      const item = getSelectedItem();
      if (!item) return;
      state.previewTab = 'yaml';
      renderActivePreview();
      const slug = toSkillSlug(item.title);
      downloadFile(`${slug}-SKILL.md`, buildAntigravitySkillMarkdown(item), 'text/markdown;charset=utf-8');
      showToast(`📥 Đã tải tệp Skill chuẩn: ${slug}-SKILL.md!`, 'success');
    });

    $('btn-ai-standardize').addEventListener('click', handleAIStandardize);

    // AI Result Panel Controls
    $('btn-close-ai-panel').addEventListener('click', () => $('ai-result-panel').classList.add('hidden'));
    $('btn-copy-ai-result').addEventListener('click', () => {
      const txt = $('ai-output-text').value.trim();
      if (txt) copyText(txt, 'Đã Copy Siêu Câu Lệnh 5 Khối do AI chuẩn hóa!');
    });
    $('btn-apply-ai-result').addEventListener('click', () => {
      const item = getSelectedItem();
      const txt = $('ai-output-text').value.trim();
      if (!item || !txt) return;
      const updated = state.items.map((it) =>
        it.id === item.id ? { ...it, prompt: txt, updatedAt: new Date().toISOString() } : it
      );
      saveItems(updated);
      $('ai-result-panel').classList.add('hidden');
      state.previewTab = 'raw';
      renderItemsList();
      renderWorkspace();
      showToast('💾 Đã lưu bản chuẩn hóa AI thay thế vào mục này!', 'success');
    });
    $('btn-download-ai-skill').addEventListener('click', () => {
      const item = getSelectedItem();
      const txt = $('ai-output-text').value.trim();
      if (!item || !txt) return;
      const slug = toSkillSlug(item.title);
      downloadFile(`${slug}-SKILL.md`, buildAntigravitySkillMarkdown(item, txt), 'text/markdown;charset=utf-8');
      showToast(`📥 Đã tải file Skill từ bản chuẩn hóa AI: ${slug}-SKILL.md!`, 'success');
    });

    // Preview Tabs
    document.querySelectorAll('.preview-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.previewTab = btn.dataset.previewTab;
        renderActivePreview();
      });
    });
    $('btn-copy-active-preview').addEventListener('click', () => {
      const txt = $('detail-code-preview').textContent || '';
      if (txt) copyText(txt, 'Đã sao chép nội dung đang xem!');
    });

    // Editor Form
    $('item-form').addEventListener('submit', handleSaveForm);
    $('field-prompt').addEventListener('input', updatePromptCounter);
    $('btn-paste-prompt').addEventListener('click', async () => {
      if (!navigator.clipboard || !navigator.clipboard.readText) {
        showToast('Hãy chạm vào khung nhập và bấm Ctrl+V (hoặc Dán trên điện thoại).', 'info');
        $('field-prompt').focus();
        return;
      }
      try {
        const clipText = await navigator.clipboard.readText();
        if (!clipText) {
          showToast('Bộ nhớ tạm (Clipboard) hiện đang trống!', 'warning');
          return;
        }
        $('field-prompt').value = clipText;
        updatePromptCounter();
        showToast('📋 Đã dán nhanh nội dung từ Clipboard!', 'success');
      } catch {
        showToast('Trình duyệt chưa cấp quyền đọc Clipboard — hãy bấm Ctrl+V vào khung bên dưới nhé!', 'info');
        $('field-prompt').focus();
      }
    });

    const cancelEdit = () => {
      state.mode = state.selectedId ? 'detail' : 'empty';
      renderItemsList();
      renderWorkspace();
    };
    $('btn-cancel-edit').addEventListener('click', cancelEdit);
    $('btn-cancel-edit-bottom').addEventListener('click', cancelEdit);

    // Settings Modal
    updateApiStatusIndicator();
    $('btn-open-settings').addEventListener('click', openSettingsModal);
    $('btn-close-settings').addEventListener('click', closeSettingsModal);
    $('modal-settings').addEventListener('click', (e) => {
      if (e.target === $('modal-settings')) closeSettingsModal();
    });
    document.querySelectorAll('.btn-open-settings-inline').forEach((b) => b.addEventListener('click', openSettingsModal));

    $('btn-toggle-key-vis').addEventListener('click', () => {
      const inp = $('input-api-key');
      inp.type = inp.type === 'password' ? 'text' : 'password';
    });

    $('btn-save-settings').addEventListener('click', async () => {
      const key = cleanApiKey($('input-api-key').value);
      const selectedModel = $('select-gemini-model').value || 'auto';
      $('input-api-key').value = key;

      const formatErr = validateApiKeyFormat(key);
      if (formatErr) {
        showSettingsStatus(`❌ ${formatErr}`, true);
        return;
      }

      const btn = $('btn-save-settings');
      btn.disabled = true;
      btn.textContent = 'Đang kiểm tra...';

      if (!navigator.onLine) {
        localStorage.setItem(STORAGE.API_KEY, key);
        localStorage.setItem(STORAGE.MODEL, selectedModel);
        updateApiStatusIndicator();
        btn.disabled = false;
        btn.textContent = '✅ Kiểm tra & Lưu cấu hình';
        showSettingsStatus('📡 Đang Offline: đã lưu tạm khóa hợp lệ, sẽ tự kết nối khi có mạng.', false);
        setTimeout(closeSettingsModal, 900);
        return;
      }

      showSettingsStatus('⏳ Đang xác thực API Key & gửi tín hiệu kiểm tra qua mạng hiện tại...', false);
      try {
        const models = await discoverGeminiModels(key);
        const { model: workingModel } = await callGemini({
          systemPrompt: 'Trả lời ngắn gọn 2 từ: "San sang".',
          userPrompt: 'Ping',
          overrideKey: key,
          overrideModel: selectedModel
        });
        localStorage.setItem(STORAGE.API_KEY, key);
        localStorage.setItem(STORAGE.MODEL, selectedModel);
        localStorage.setItem(STORAGE.RESOLVED_MODEL, workingModel);
        updateApiStatusIndicator();
        showSettingsStatus(
          `✅ Kiểm tra kết nối thành công và đã lưu cấu hình! Mô hình sẵn sàng: ${workingModel} (${models.length} mô hình khả dụng).`,
          false
        );
        showToast(`✅ Đã lưu Gemini API Key (${workingModel})!`, 'success');
        setTimeout(closeSettingsModal, 950);
      } catch (err) {
        showSettingsStatus(`❌ ${err.message}`, true);
      } finally {
        btn.disabled = false;
        btn.textContent = '✅ Kiểm tra & Lưu cấu hình';
      }
    });

    $('btn-clear-api').addEventListener('click', () => {
      localStorage.removeItem(STORAGE.API_KEY);
      localStorage.removeItem(STORAGE.RESOLVED_MODEL);
      localStorage.removeItem(STORAGE.DISCOVERED_MODELS);
      $('input-api-key').value = '';
      updateApiStatusIndicator();
      showSettingsStatus('Đã xóa API Key khỏi thiết bị.', false);
      showToast('Đã xóa API Key.', 'info');
    });

    // ESC closes modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeSettingsModal();
        $('modal-install-guide')?.classList.add('hidden');
        $('modal-install-guide')?.classList.remove('flex');
      }
    });

    initPWAAndEnv();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
