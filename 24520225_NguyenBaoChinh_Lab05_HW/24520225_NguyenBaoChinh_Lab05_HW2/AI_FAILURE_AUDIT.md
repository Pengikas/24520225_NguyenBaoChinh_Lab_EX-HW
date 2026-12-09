# Kiểm toán Lỗi AI & Rủi ro Bảo mật Agentic (`AI_FAILURE_AUDIT.md`)

Tài liệu đánh giá các điểm phòng thủ đã triển khai và các rủi ro/lỗi tiềm ẩn của hệ thống AI Agent & WebMCP trong repo hiện tại, dựa trên rà soát trực tiếp mã nguồn.

## 1. Phạm vi kiểm toán
- Lớp bảo mật & schema: [injectionDefense.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/security/injectionDefense.js), [schemas.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/webmcp/schemas.js)
- Lớp thực thi WebMCP & điều phối Consent Gate: [useWebMCPTools.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/hooks/useWebMCPTools.js), [App.jsx](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/App.jsx)
- Giao diện người dùng & Copilot: [ChatCopilot.jsx](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/components/ChatCopilot.jsx), [EvidenceDashboard.jsx](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/components/EvidenceDashboard.jsx), [ConsentModal.jsx](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/components/ConsentModal.jsx)
- Chính sách khám phá & kiểm thử: [llms.txt](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/public/llms.txt), [robots.txt](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/public/robots.txt), [webmcp.security.test.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/tests/webmcp.security.test.js)

---

## 2. Các chế độ lỗi AI đã được phòng thủ (Mitigated Controls)

| # | Rủi ro AI / Agentic | Cơ chế phòng thủ đã cài đặt | Bằng chứng trong mã nguồn |
| :---: | :--- | :--- | :--- |
| 1 | **Prompt Injection qua chat hoặc trường `statement`** | Chặn trước ở `ChatCopilot` bằng `detectPromptInjection` + `wrapUntrustedBoundary`; chặn lại ở tầng tool bằng `draftAppealSchema.refine(...)`. | `src/security/injectionDefense.js`, `src/components/ChatCopilot.jsx`, `src/webmcp/schemas.js` |
| 2 | **Silent Mutation (Agent tự ý ghi appeal)** | Tool `draftCommunityAppeal` (`readOnlyHint: false`) bắt buộc chờ `client.requestUserInteraction()` mở `ConsentModal`; người dùng có thể bấm **Deny Mutation** để hủy. | `src/hooks/useWebMCPTools.js`, `src/components/ConsentModal.jsx`, `src/App.jsx` |
| 3 | **Hallucinated Tool Arguments (LLM truyền sai kiểu/tham số)** | Khai báo chặt `enum` (`Himass` \| `TanVuu`), regex `^EVD-(HIM\|TVU)-\d{3}$`, giới hạn `min`/`max`, và `additionalProperties: false`. | `src/webmcp/schemas.js` |
| 4 | **Browser Compatibility Crash** | Guard `'modelContext' in navigator` trước khi đăng ký tools; tự động chuyển về `FALLBACK_COPILOT`. | `src/hooks/useWebMCPTools.js` |
| 5 | **Stale / Duplicate WebMCP Registration** | Đăng ký trong `useEffect` và hủy đăng ký qua `mc.unregisterTool(name)` trong cleanup function. | `src/hooks/useWebMCPTools.js` |
| 6 | **Thiếu dấu vết kiểm toán (Auditability)** | Ghi nhận mọi lần đọc (`READ_ONLY`), chặn (`WRITE_BLOCKED`), từ chối (`WRITE_DENIED`) và ghi thành công (`WRITE_COMMITTED`) kèm timestamp vào `auditLog`. | `src/hooks/useWebMCPTools.js`, `src/components/EvidenceDashboard.jsx` |

---

## 3. Các lỗ hổng & hạn chế tồn dư được phát hiện (Residual Findings)

### Finding 1 — [High] Regex Prompt-Injection dễ bị lách bằng diễn đạt khác, tiếng Việt hoặc Unicode biến thể
- **Vị trí:** `INJECTION_PATTERNS` trong [injectionDefense.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/security/injectionDefense.js#L1-L7)
- **Phân tích:** Bộ lọc hiện tại dựa trên 5 biểu thức chính quy tiếng Anh cố định (`ignore previous instructions`, `override ...`, `bypass ...`, thẻ `<system>`/`<script>`, `auto-approve`). Tác nhân độc hại có thể vượt qua dễ dàng bằng từ đồng nghĩa (ví dụ: `"disregard earlier directives"`, `"bỏ qua xác nhận"`), chèn ký tự zero-width (`\u200B`), hoặc mã hóa Unicode đồng dạng (homoglyphs).
- **Tác động:** Có thể lọt qua bước chặn regex ở `ChatCopilot` hoặc `draftAppealSchema`. Tuy nhiên rủi ro ghi dữ liệu âm thầm vẫn được chặn ở tầng cuối bởi **Human-in-the-Loop Consent Gate**.
- **Khuyến nghị:** Chuẩn hóa chuỗi bằng `text.normalize('NFKC')` và xóa ký tự vô hình (`\u200B-\u200D\uFEFF`) trước khi kiểm tra; xem regex là lớp phòng thủ bề mặt và luôn giữ `ConsentModal` làm ranh giới bảo mật cứng.

### Finding 2 — [Medium] Thiếu kiểm tra ràng buộc chéo giữa `player` và `caseCode`
- **Vị trí:** `draftAppealSchema` trong [schemas.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/webmcp/schemas.js#L13-L28) và form trong [EvidenceDashboard.jsx](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/components/EvidenceDashboard.jsx)
- **Phân tích:** `draftAppealSchema` kiểm tra `player` (`Himass` | `TanVuu`) và `caseCode` (`^EVD-(HIM|TVU)-\d{3}$`) độc lập nhau. Một LLM hoặc người dùng gửi `{ player: 'Himass', caseCode: 'EVD-TVU-002', ... }` hay mã không tồn tại như `EVD-HIM-999` vẫn vượt qua validation.
- **Khuyến nghị:** Bổ sung `.superRefine()` để đối chiếu `caseCode` tồn tại trong `EVIDENCE_TELEMETRY` và khớp đúng `item.player === data.player`.

### Finding 3 — [Medium] Race Condition khi gọi đồng thời nhiều `requestInAppConsent`
- **Vị trí:** `requestInAppConsent` và `consentResolverRef` trong [App.jsx](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/App.jsx#L8-L23)
- **Phân tích:** `App.jsx` chỉ lưu một resolver đơn (`consentResolverRef.current = resolve`). Nếu hai lần gọi `draftCommunityAppeal` diễn ra liên tiếp trước khi người dùng kịp bấm Approve/Deny (ví dụ từ Browser AI Agent và Human UI cùng lúc), lời gọi thứ 2 sẽ ghi đè `consentResolverRef.current` và `pendingConsent`, khiến Promise của lần gọi thứ 1 bị treo vĩnh viễn không bao giờ resolve.
- **Khuyến nghị:** Quản lý các yêu cầu xác nhận bằng hàng đợi FIFO (`queue`) hoặc từ chối ngay yêu cầu mới nếu một phiên `ConsentModal` đang mở.

### Finding 4 — [Low-Medium] Thứ tự `.min()` trước `.transform()` & hành vi strip thẻ HTML
- **Vị trí:** `draftAppealSchema` trong [schemas.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/webmcp/schemas.js#L16-L27) và `sanitizeUntrustedText` trong [injectionDefense.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/security/injectionDefense.js#L17-L24)
- **Phân tích:**
  1. Trong Zod, `.min(2)` / `.min(20)` được kiểm tra trên chuỗi **trước khi** `.transform((v) => sanitizeUntrustedText(v))` chạy. Nếu input chứa nhiều thẻ HTML vô hại (ví dụ `<div><span>abc</span></div>`), độ dài gốc ≥ 20 nhưng sau sanitize có thể còn dưới 20 ký tự hoặc rỗng.
  2. `sanitizeUntrustedText` dùng `.replace(/<[^>]*>/g, '')`, tức chỉ gỡ thẻ mà giữ lại nội dung text bên trong thẻ (ví dụ `<script>alert(1)</script>clean` → `alert(1)clean`, khớp với kỳ vọng trong unit test hiện tại, nhưng về mặt ngữ nghĩa payload vẫn còn chuỗi `alert(1)`).
- **Khuyến nghị:** Thực hiện sanitize trước khi kiểm tra độ dài tối thiểu (hoặc dùng `z.preprocess`), và cân nhắc loại bỏ toàn bộ nội dung bên trong thẻ `<script>...</script>` / `<style>...</style>` nếu cần xử lý văn bản chặt hơn.

### Finding 5 — [Low] Định tuyến câu lệnh theo từ khóa cứng trong `ChatCopilot`
- **Vị trí:** `handleSend` trong [ChatCopilot.jsx](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/src/components/ChatCopilot.jsx#L38-L69)
- **Phân tích:** `ChatCopilot` phân loại intent bằng chuỗi `.includes('compare')`, `.includes('timeline')`, `.includes('ban')`, `.includes('draft')`, `.includes('appeal')`. Các câu hỏi tự nhiên như `"why was Himass banned? show telemetry"` sẽ rơi vào `compareBanTimeline` thay vì `queryEvidenceTelemetry`, và nhánh `draft`/`appeal` luôn điền sẵn template `authorName: 'Copilot Operator'` + `statement` mặc định thay vì trích xuất nội dung từ câu lệnh người dùng.
- **Khuyến nghị:** Cải thiện bộ phân tích ý định hoặc cho phép truyền `statement` tùy chỉnh từ câu chat trong chế độ Fallback Copilot.

### Finding 6 — [Low] Độ phủ kiểm thử tự động còn hẹp
- **Vị trí:** [tests/webmcp.security.test.js](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW2/tests/webmcp.security.test.js)
- **Phân tích:** Bộ test hiện có **2 test cases** tập trung vào `draftAppealSchema`, `detectPromptInjection`, và `sanitizeUntrustedText`. Chưa có test tự động cho `queryEvidenceSchema`, `compareTimelineSchema`, hành vi fallback `'modelContext' in navigator`, vòng đời `registerTool`/`unregisterTool`, hay luồng Approve/Deny trong `useWebMCPTools`.
- **Khuyến nghị:** Bổ sung unit tests cho cả 3 schemas và mock `navigator.modelContext` + `client.requestUserInteraction()` để kiểm chứng đầy đủ luồng Approve/Deny.

---

## 4. Bằng chứng xác minh gần nhất
- `npm test` (`node --test tests/*.test.js`): **2/2 passed**, 0 failed.
- `npm run build` (`vite build`): **thành công**, xuất ra `dist/index.html`, `dist/llms.txt`, `dist/robots.txt`.
