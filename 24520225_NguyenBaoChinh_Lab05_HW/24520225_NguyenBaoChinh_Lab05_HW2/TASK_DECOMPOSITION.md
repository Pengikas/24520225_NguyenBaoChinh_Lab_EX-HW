# Phân rã Công việc (WBS) — Homework 2: Agentic WebMCP Copilot

Tài liệu phân rã công việc theo từng giai đoạn triển khai, đối chiếu trực tiếp với **6 Atomic Commits** trong lịch sử Git và **Code Contract 2 cột (UIT // S3T Lab 5 — Part 2, Slide 31)**.

---

## 1. Sơ đồ phụ thuộc các giai đoạn

```mermaid
flowchart LR
    P1["Phase 1: Scaffold Vite + React + Zod (3133dcd)"] --> P2["Phase 2: Discovery llms.txt & robots.txt (f575fa1)"]
    P2 --> P3["Phase 3: Data, Injection Defense & Schemas (c7df883)"]
    P3 --> P4["Phase 4: useWebMCPTools & Consent Gate (d685e92)"]
    P4 --> P5["Phase 5: Dual-Interface UI (46ab1df)"]
    P5 --> P6["Phase 6: Security Tests & Slide 31 README (9828099)"]
    P6 --> P7["Phase 7: Engineering & Audit Docs"]
```

---

## 2. Chi tiết phân rã công việc theo từng giai đoạn

### Phase 1 — Khởi tạo Project & Git Repository Độc lập (`3133dcd`)
- **Commit:** `init: scaffold Vite React app with Zod for Homework 2 WebMCP Copilot`
- **Công việc thực hiện:**
  1. Tạo project Vite + React với cấu trúc thư mục `public/`, `src/data/`, `src/security/`, `src/webmcp/`, `src/hooks/`, `src/components/`, `tests/`.
  2. Khởi tạo Git repository độc lập trên nhánh `main` và cấu hình `.gitignore` (`node_modules/`, `dist/`, `.env`, `.DS_Store`, `*.log`).
  3. Cài đặt `zod` (`^4.6.7`) và thêm script `"test": "node --test tests/*.test.js"` vào [package.json](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/package.json).
  4. Cấu hình [index.html](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/index.html), [vite.config.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/vite.config.js), [src/main.jsx](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/main.jsx).
- **Đầu ra:** Khung dự án ESM hoàn chỉnh, sẵn sàng cài đặt các module nghiệp vụ.

### Phase 2 — Agent Discovery & Policy Directives (`f575fa1`)
- **Commit:** `feat(discovery): deploy machine-readable /public/llms.txt and strict /public/robots.txt policy`
- **Công việc thực hiện:**
  1. Tạo [public/llms.txt](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/public/llms.txt) mô tả 3 WebMCP imperative tools, `readOnlyHint`, và chính sách Zero Silent Mutations.
  2. Tạo [public/robots.txt](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/public/robots.txt) phân quyền cho `*`, `GPTBot`, `ClaudeBot`, `Google-Extended` (cho phép `/llms.txt`, chặn `/api/`, `/api/internal/`, `/admin/`, `/private/`).
- **Đầu ra:** AI Agents và crawlers đọc được hướng dẫn hợp lệ tại `/llms.txt` và `/robots.txt`.

### Phase 3 — Evidence Data, Prompt-Injection Defense & Zod Schemas (`c7df883`)
- **Commit:** `feat(security): add evidence telemetry dataset, prompt-injection defense, and Zod WebMCP schemas`
- **Công việc thực hiện:**
  1. Xây dựng dataset `EVIDENCE_TELEMETRY` (4 bản ghi) và `BAN_TIMELINE_RECORDS` (2 bản ghi đối chiếu ngày `2026-09-23`) trong [evidenceData.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/data/evidenceData.js).
  2. Cài đặt `detectPromptInjection()`, `sanitizeUntrustedText()`, và `wrapUntrustedBoundary()` trong [injectionDefense.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/security/injectionDefense.js).
  3. Định nghĩa `queryEvidenceSchema`, `compareTimelineSchema`, `draftAppealSchema`, và `WEBMCP_JSON_SCHEMAS` trong [schemas.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/webmcp/schemas.js).
- **Đầu ra:** Hợp đồng dữ liệu và lớp phòng thủ bảo mật tách biệt khỏi UI.

### Phase 4 — Typed WebMCP Tools Hook, Lifecycle & Consent Gate (`d685e92`)
- **Commit:** `feat(webmcp): register 3 typed WebMCP tools with lifecycle cleanup, fallback guard, and requestUserInteraction consent gate`
- **Công việc thực hiện:**
  1. Cài đặt `useWebMCPTools` trong [useWebMCPTools.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/hooks/useWebMCPTools.js).
  2. Xây dựng 3 executor: `executeQueryEvidence`, `executeCompareTimeline`, `executeDraftAppeal`.
  3. Bắt buộc gọi `client.requestUserInteraction()` cho `draftCommunityAppeal` trước khi cập nhật `appeals` và `auditLog`.
  4. Kiểm tra `'modelContext' in navigator` trong `useEffect` để đăng ký tools hoặc chuyển sang `FALLBACK_COPILOT`, kèm cleanup `unregisterTool()`.
- **Đầu ra:** Cầu nối chuẩn W3C WebMCP 2026 an toàn trên cả trình duyệt hỗ trợ và chưa hỗ trợ WebMCP.

### Phase 5 — Dual-Interface UI Components (`46ab1df`)
- **Commit:** `feat(ui): build dual-interface Human Dashboard, WebMCP Chat Copilot, and Consent Gate modal`
- **Công việc thực hiện:**
  1. Thiết kế hệ thống CSS dark theme & responsive 2 cột trong [index.css](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/index.css).
  2. Xây dựng [ConsentModal.jsx](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/components/ConsentModal.jsx) (hiển thị JSON payload + 2 nút Approve/Deny).
  3. Xây dựng [EvidenceDashboard.jsx](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/components/EvidenceDashboard.jsx) (thẻ telemetry, form manual appeal, danh sách appeals & audit log).
  4. Xây dựng [ChatCopilot.jsx](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/components/ChatCopilot.jsx) (khung chat + 4 nút test nhanh kể cả Injection Attack).
  5. Tích hợp toàn bộ trong [App.jsx](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/App.jsx) với Promise resolver `requestInAppConsent`.
- **Đầu ra:** Giao diện song song Human UI + WebMCP Copilot hoạt động hoàn chỉnh.

### Phase 6 — Kiểm thử Tự động, Tài liệu Code Contract & Build (`9828099`)
- **Commit:** `test & docs: add WebMCP Zod/injection defense tests and Slide 31 Code Contract README`
- **Công việc thực hiện:**
  1. Viết suite test trong [webmcp.security.test.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/tests/webmcp.security.test.js) kiểm tra payload hợp lệ (sanitize HTML) và payload chứa prompt injection.
  2. Viết [README.md](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/README.md) kèm bảng Code Contract 2 cột (Part 2, Slide 31).
  3. Chạy `npm test` (2/2 pass) và `npm run build` (`dist/` xuất thành công).
- **Đầu ra:** Bản nộp Homework 2 hoàn chỉnh với lịch sử 6 atomic commits.

### Phase 7 — Hoàn thiện Bộ Tài liệu Kỹ thuật & Kiểm toán (Bổ sung)
- **Công việc thực hiện:** Tạo bộ 4 tài liệu [PROJECT_STRUCTURE.md](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/PROJECT_STRUCTURE.md), [project-rules.md](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/project-rules.md), [AI_FAILURE_AUDIT.md](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/AI_FAILURE_AUDIT.md), và [TASK_DECOMPOSITION.md](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/TASK_DECOMPOSITION.md).

---

## 3. Ma trận Đối chiếu Tiêu chí Nghiệm thu (Part 2, Slide 31)

| Tiêu chí trong Slide 31 | Thành phần cài đặt | Cách kiểm chứng |
| :--- | :--- | :--- |
| **3 Typed WebMCP Tools** (`queryEvidenceTelemetry`, `compareBanTimeline`, `draftCommunityAppeal`) | `src/webmcp/schemas.js`, `src/hooks/useWebMCPTools.js` | Bấm 3 nút Test trên `ChatCopilot` hoặc inspect `registeredTools` chips ở header. |
| **Clean Lifecycle & Fallback Guard** (`'modelContext' in navigator`, `unregisterTool()`) | `src/hooks/useWebMCPTools.js` | Mở trang trên trình duyệt thường → hiển thị `WebMCP Fallback Mode: ACTIVE`, không crash. |
| **Human-in-the-Loop Consent Gate** (`client.requestUserInteraction()`) | `src/hooks/useWebMCPTools.js`, `src/components/ConsentModal.jsx`, `src/App.jsx` | Kích hoạt `draftCommunityAppeal` → thử **Deny Mutation** (không thêm appeal) và **Approve & Commit** (ghi nhận appeal + audit log). |
| **Agent Discovery & Policy Directives** (`/llms.txt`, `/robots.txt`) | `public/llms.txt`, `public/robots.txt` | Truy cập `http://localhost:5173/llms.txt` & `/robots.txt`; kiểm tra `dist/llms.txt` & `dist/robots.txt`. |
| **Zero Silent Mutations & Prompt-Injection Defense** | `src/security/injectionDefense.js`, `src/webmcp/schemas.js`, `tests/webmcp.security.test.js` | Chạy `npm test` (2/2 pass) và bấm **Test Injection Attack** trên `ChatCopilot`. |
| **6 Atomic Git Commits** | `git log --oneline` | Kiểm tra đúng 6 commit từ `3133dcd` đến `9828099`. |
