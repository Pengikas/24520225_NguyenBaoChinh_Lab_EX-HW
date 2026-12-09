# Quy tắc Kỹ thuật & Quản trị Agent (`project-rules.md`)

Bộ quy tắc bắt buộc áp dụng cho dự án **Homework 2: Agentic WebMCP Evidence & Chat Copilot (W3C WebMCP 2026)** nhằm bảo đảm tính nhất quán giữa giao diện người dùng (Human UI) và giao diện tác tử AI (Agentic WebMCP).

---

## Rule 1 — Dual-Interface Single Source of Truth
- Mọi thao tác đọc/ghi dữ liệu từ **Human UI** (`EvidenceDashboard`, `ChatCopilot`) và **Browser AI Agent** (`navigator.modelContext`) **bắt buộc** đi qua 3 executor tập trung trong [useWebMCPTools.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/hooks/useWebMCPTools.js):
  - `executeQueryEvidence` (`readOnlyHint: true`)
  - `executeCompareTimeline` (`readOnlyHint: true`)
  - `executeDraftAppeal` (`readOnlyHint: false`)
- **Cấm** component UI tự ý gọi `setAppeals(...)` hay thay đổi dữ liệu chứng cứ ngoài `useWebMCPTools`.

## Rule 2 — Zero Silent Mutations (Human-in-the-Loop Consent Gate)
- Mọi WebMCP tool có tác dụng phụ (`readOnlyHint: false`) **bắt buộc** gọi `client.requestUserInteraction(() => requestInAppConsent(payload))` trước khi ghi state.
- Chỉ được commit vào `appeals` khi `ConsentModal` trả về `approved === true` (`consentVerified: true`).
- Khi người dùng chọn **Deny Mutation** (`false`), hệ thống phải hủy thao tác, không thay đổi `appeals`, và ghi nhận trạng thái `WRITE_DENIED` / `CANCELLED_BY_HUMAN` vào `auditLog`.

## Rule 3 — Contract-First Validation & Prompt-Injection Defense
- Mọi input của tool phải được validate bằng `.safeParse()` từ [schemas.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/webmcp/schemas.js) trước khi thực thi logic nghiệp vụ.
- Cấu trúc `WEBMCP_JSON_SCHEMAS` đăng ký cho `navigator.modelContext` phải khớp đồng bộ với Zod schemas (`queryEvidenceSchema`, `compareTimelineSchema`, `draftAppealSchema`) và đặt `additionalProperties: false`.
- Mọi dữ liệu chuỗi chưa tin cậy (chat stream, `authorName`, `statement`) phải đi qua [injectionDefense.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/security/injectionDefense.js):
  - Kiểm tra `detectPromptInjection()` để chặn các chỉ thị ghi đè/vượt quyền (`ignore previous instructions`, `bypass consent`, `auto-approve`, thẻ `<system>`/`<script>`, ...).
  - Làm sạch ký tự điều khiển và thẻ HTML/XML bằng `sanitizeUntrustedText()`.
  - Đóng gói chuỗi bị cách ly bằng `wrapUntrustedBoundary()` trước khi hiển thị cảnh báo.

## Rule 4 — Clean WebMCP Lifecycle & Browser Fallback Guard
- Luôn bảo vệ mọi truy cập tới WebMCP API bằng guard `'modelContext' in navigator` (không được giả định trình duyệt luôn bật cờ thử nghiệm W3C WebMCP).
- Đăng ký 3 tools trong `useEffect` và bắt buộc gọi `unregisterTool(name)` cho toàn bộ tools trong hàm cleanup khi component unmount.
- Khi `'modelContext' in navigator` là `false`, ứng dụng phải vận hành đầy đủ ở chế độ `FALLBACK_COPILOT` thông qua `ChatCopilot` mà không phát sinh runtime error.

## Rule 5 — Agent Discovery & Crawler Policy
- Khi thêm, đổi tên hoặc đổi tham số của bất kỳ WebMCP tool nào, phải cập nhật tương ứng trong [public/llms.txt](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/public/llms.txt).
- Giữ nguyên chính sách giới hạn trong [public/robots.txt](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/public/robots.txt): chỉ cho phép AI crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`) truy cập `/llms.txt` và cấm truy cập `/api/`, `/api/internal/`, `/admin/`, `/private/`.

## Rule 6 — ESM, Accessibility & Code Conventions
- Giữ `"type": "module"` trong [package.json](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/package.json) và luôn ghi rõ phần mở rộng `.js` / `.jsx` khi import nội bộ để tương thích cả Vite và `node --test`.
- Duy trì các thuộc tính trợ năng đã thiết lập trong UI & CSS:
  - Modal dùng `role="dialog"`, `aria-modal="true"`, `aria-labelledby`.
  - Vùng phản hồi động dùng `aria-live="polite"` (`ChatCopilot`) và `role="status"` (`EvidenceDashboard`).
  - Bảo toàn vòng focus `:focus-visible` rõ nét (`outline: 3px solid var(--cyan)`).
- Dữ liệu gốc trong [evidenceData.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/data/evidenceData.js) là bất biến (read-only); không chỉnh sửa sai lệch số liệu telemetry phục vụ demo.

## Rule 7 — Verification Gate & Atomic Commits
- Trước khi commit bất kỳ thay đổi nào, phải chạy thành công cả 2 lệnh kiểm chứng:
  1. `npm test` (tất cả test trong `tests/*.test.js` pass, không skip).
  2. `npm run build` (build Vite sạch lỗi và xuất đủ `dist/index.html`, `dist/llms.txt`, `dist/robots.txt`).
- Thực hiện commit nhỏ, tách bạch theo phạm vi (`init`, `feat(discovery)`, `feat(security)`, `feat(webmcp)`, `feat(ui)`, `test & docs`).
