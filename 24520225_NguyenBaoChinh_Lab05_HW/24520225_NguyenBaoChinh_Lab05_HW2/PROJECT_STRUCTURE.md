# Cấu trúc Dự án — Homework 2: Agentic WebMCP Evidence & Chat Copilot

Tài liệu mô tả kiến trúc, cây thư mục, trách nhiệm từng module và luồng dữ liệu của ứng dụng Dual-Interface Web App (`#JusticeForHimassTanVuu`) theo chuẩn **W3C WebMCP 2026** (UIT // S3T Lab 5 — Part 2, Slide 31).

---

## 1. Công nghệ & Phiên bản thực tế (`package.json`)

| Thành phần | Công nghệ / Gói | Phiên bản khai báo | Vai trò |
| :--- | :--- | :--- | :--- |
| UI Framework | `react`, `react-dom` | `^19.3.1` | Giao diện Dual-Interface (Dashboard + Chat Copilot + Modal) |
| Build Tool & Dev Server | `vite`, `@vitejs/plugin-react` | `^8.4.0` / `^6.3.0` | Bundling ESM, HMR tại `http://localhost:5173/`, phục vụ `/public` |
| Schema Validation | `zod` | `^4.6.7` | Validate & sanitize tham số đầu vào cho 3 WebMCP tools |
| Test Runner | Node.js Built-in Test Runner | `node --test tests/*.test.js` | Kiểm thử bảo mật Zod & Prompt-Injection Defense (ESM) |
| Linter | `oxlint` | `^1.94.0` | Script `npm run lint` |
| Module System | ESM (`"type": "module"`) | — | Cho phép `src/` và `tests/` import/export chuẩn ES Modules |

---

## 2. Cây thư mục dự án

```text
24520225_NguyenBaoChinh_Lab05_HW2/
├── .gitignore                          # Loại trừ node_modules/, dist/, .env, .DS_Store, *.log
├── index.html                          # Entry HTML mount #root và nạp /src/main.jsx
├── package.json                        # Cấu hình ESM, dependencies (react, zod) & scripts
├── package-lock.json                   # Lockfile npm
├── vite.config.js                      # Cấu hình Vite + @vitejs/plugin-react
├── README.md                           # Hướng dẫn chạy nhanh & bảng Code Contract (Slide 31)
├── PROJECT_STRUCTURE.md                # Tài liệu cấu trúc & kiến trúc dự án (file này)
├── project-rules.md                    # Quy tắc kỹ thuật & quản trị AI Agent
├── AI_FAILURE_AUDIT.md                 # Báo cáo kiểm toán lỗi AI & rủi ro bảo mật WebMCP
├── TASK_DECOMPOSITION.md               # Phân rã công việc (WBS) theo 6 commits & Slide 31
├── public/                             # Tài nguyên tĩnh phục vụ trực tiếp ở root URL
│   ├── llms.txt                        # Khai báo 3 WebMCP tools & chính sách cho AI Agents
│   └── robots.txt                      # Quy tắc crawler cho *, GPTBot, ClaudeBot, Google-Extended
├── src/
│   ├── main.jsx                        # Khởi tạo ReactDOM.createRoot với StrictMode
│   ├── App.jsx                         # Root component ghép Dashboard, Copilot & ConsentModal
│   ├── index.css                       # Stylesheet dark theme, responsive grid & focus-visible
│   ├── data/
│   │   └── evidenceData.js             # Dữ liệu mẫu Telemetry 60fps & Ban Timeline Sept 23, 2026
│   ├── security/
│   │   └── injectionDefense.js         # Regex phát hiện prompt injection, sanitize & delimiter
│   ├── webmcp/
│   │   └── schemas.js                  # Zod schemas + WEBMCP_JSON_SCHEMAS chuẩn W3C WebMCP
│   ├── hooks/
│   │   └── useWebMCPTools.js           # Đăng ký/hủy 3 tools, fallback guard, HITL gate, auditLog
│   └── components/
│       ├── EvidenceDashboard.jsx       # Cột trái: Telemetry cards, Manual Appeal Form, Audit Log
│       ├── ChatCopilot.jsx             # Cột phải: WebMCP Runner & các nút test nhanh
│       └── ConsentModal.jsx            # Modal Human-in-the-Loop xác nhận/từ chối mutation
└── tests/
    └── webmcp.security.test.js         # Unit tests cho draftAppealSchema & injectionDefense
```

---

## 3. Phân rã Module & Exports chính

| File | Exports / Thành phần chính | Trách nhiệm |
| :--- | :--- | :--- |
| [public/llms.txt](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/public/llms.txt) | Tài liệu markdown machine-readable | Mô tả 3 WebMCP tools (`readOnlyHint`), chính sách zero silent mutations và prompt-injection defense cho AI Agents. |
| [public/robots.txt](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/public/robots.txt) | Directives cho `*`, `GPTBot`, `ClaudeBot`, `Google-Extended` | Cho phép đọc `/llms.txt`; chặn `/api/`, `/api/internal/`, `/admin/`, `/private/`. |
| [src/data/evidenceData.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/data/evidenceData.js) | `EVIDENCE_TELEMETRY` (4 bản ghi), `BAN_TIMELINE_RECORDS` (2 bản ghi) | Nguồn dữ liệu bất biến cho `Himass` và `TanVuu` (`fps`, `fpsStabilityPct`, `verticalRecoilDeg`, `syncOffsetMs`, `deltaMs`). |
| [src/security/injectionDefense.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/security/injectionDefense.js) | `detectPromptInjection`, `sanitizeUntrustedText`, `wrapUntrustedBoundary` | Quét 5 mẫu `INJECTION_PATTERNS`, loại bỏ HTML/XML tags & control chars, bọc dữ liệu bằng delimiter `<<<UNTRUSTED_USER_STREAM>>>`. |
| [src/webmcp/schemas.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/webmcp/schemas.js) | `queryEvidenceSchema`, `compareTimelineSchema`, `draftAppealSchema`, `WEBMCP_JSON_SCHEMAS` | Định nghĩa contract đầu vào bằng Zod (kèm `.refine()` chặn injection & `.transform()` sanitize) và JSON Schema cho `navigator.modelContext.registerTool()`. |
| [src/hooks/useWebMCPTools.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/hooks/useWebMCPTools.js) | `useWebMCPTools` | Quản lý `webMcpSupported`, `registeredTools`, `appeals`, `auditLog`; cung cấp `executeQueryEvidence`, `executeCompareTimeline`, `executeDraftAppeal`; đăng ký tool khi `'modelContext' in navigator` và `unregisterTool()` khi unmount. |
| [src/App.jsx](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/App.jsx) | `App` (default export) | Điều phối Promise `requestInAppConsent` qua `consentResolverRef`, hiển thị header trạng thái WebMCP, danh sách chip tools, `EvidenceDashboard`, `ChatCopilot`, và `ConsentModal`. |
| [src/components/EvidenceDashboard.jsx](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/components/EvidenceDashboard.jsx) | `EvidenceDashboard` | Hiển thị 4 thẻ telemetry, form `Manual Appeal` (dùng chung `onDraftAppeal` và Consent Gate), danh sách `Committed Appeals` và `WebMCP Security & Execution Audit Log`. |
| [src/components/ChatCopilot.jsx](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/components/ChatCopilot.jsx) | `ChatCopilot` | Giao diện chat copilot kèm 4 nút test nhanh; kiểm tra `detectPromptInjection` trước khi điều phối tới 3 WebMCP tools. |
| [src/components/ConsentModal.jsx](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/components/ConsentModal.jsx) | `ConsentModal` | Hộp thoại `role="dialog"` hiển thị JSON payload đã sanitize, cung cấp 2 nút **Deny Mutation** (`false`) và **Approve & Commit Appeal** (`true`). |
| [tests/webmcp.security.test.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/tests/webmcp.security.test.js) | Suite `WebMCP Security & Zod Input Validation` | 2 test case kiểm tra hợp lệ/sanitize HTML và chặn prompt injection trong `draftAppealSchema`. |

---

## 4. Kiến trúc Dual-Interface & Luồng dữ liệu

Cả **người dùng (Human UI)** và **AI Agent trình duyệt (`navigator.modelContext`)** dùng chung một lớp thực thi `useWebMCPTools`, bảo đảm mọi thao tác đều đi qua cùng Zod schema, lớp chống prompt injection và cổng xác nhận con người.

```mermaid
flowchart TD
    H["Human User (EvidenceDashboard / ChatCopilot)"] -->|"Gọi executor trực tiếp"| HOOK["useWebMCPTools Hook"]
    A["Browser AI Agent (navigator.modelContext)"] -->|"registerTool / execute"| HOOK

    H -->|"Chat stream chưa tin cậy"| DEF["injectionDefense.js (detectPromptInjection)"]
    DEF -->|"Nghi ngờ tấn công"| BLK["Quarantine + Zero Mutations"]
    DEF -->|"An toàn"| HOOK

    HOOK -->|"readOnlyHint: true"| RO["queryEvidenceTelemetry / compareBanTimeline"]
    RO --> DATA["evidenceData.js"]
    RO --> LOG["auditLog (READ_ONLY / OK)"]

    HOOK -->|"readOnlyHint: false"| ZOD["draftAppealSchema.safeParse()"]
    ZOD -->|"Lỗi schema / injection"| REJ["auditLog (WRITE_BLOCKED / REJECTED)"]
    ZOD -->|"Hợp lệ & đã sanitize"| HITL["client.requestUserInteraction() -> ConsentModal"]
    HITL -->|"Deny (false)"| DEN["auditLog (WRITE_DENIED / CANCELLED_BY_HUMAN)"]
    HITL -->|"Approve (true)"| COM["Commit appeals[] + auditLog (WRITE_COMMITTED)"]
```

---

## 5. Lệnh vận hành & Endpoints

- `npm run dev` — Khởi chạy Vite dev server tại `http://localhost:5173/` (phục vụ luôn `/llms.txt` và `/robots.txt`).
- `npm test` — Chạy `node --test tests/*.test.js` kiểm tra bảo mật Zod & Injection Defense.
- `npm run build` — Build bản production vào thư mục `dist/` (bao gồm `dist/index.html`, `dist/llms.txt`, `dist/robots.txt`).
- `npm run preview` — Xem trước bản build từ `dist/`.
