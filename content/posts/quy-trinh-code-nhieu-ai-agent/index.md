---
title: "Quy trình code nhiều AI agent: Opus lập plan, Sonnet code"
description: "Quy trình code nhiều AI agent mình dùng thật: Opus lập plan và review đầu, Sonnet code và review lại, tối đa 2 vòng sửa, kiểm tra theo rủi ro, tự merge an toàn."
publishDate: 2026-12-05
tags: [ai-agent, multi-agent, claude, code-review, devsecops, workflow]
draft: false
coverImage:
  src: "./cover.png"
  alt: "Quy trình code nhiều AI agent: Opus lập plan, Sonnet code"
---

Tuần trước mình kể về [công ty một người với 5 AI agent](/posts/cong-ty-mot-nguoi-ai-agent/). Bài đó mới lướt qua phần quan trọng nhất: *cụ thể các agent code với nhau thế nào để không ra một đống PR rác?*

Bài này đi sâu vào đúng câu hỏi đó. Đây là **quy trình code nhiều AI agent** mình đang chạy thật cho vài dự án: một công cụ bảo mật, một ứng dụng desktop, một sản phẩm web. Nó đã qua hàng chục PR. Bài có mẫu spec cho từng vai, luật dừng, cách chọn mức kiểm tra theo rủi ro, và những chỗ mình đã làm sai rồi phải sửa lại quy trình.

## TL;DR

- **4 vai, 2 model:** Opus lập plan → Sonnet code → Opus review **lần đầu** → Sonnet review lại sau mỗi lần sửa.
- **Tối đa 2 vòng sửa.** Lỗi nhỏ còn sót thì thành issue follow-up; lỗi nghiêm trọng thì báo người.
- **Kiểm tra theo rủi ro:** chỉ PR bảo mật hoặc xoá dữ liệu mới dựng lab và tấn công thử.
- **Thứ tự merge lập ngay từ plan** để khỏi rebase dây chuyền.
- **Tự merge** chỉ khi review độc lập nói "sẵn sàng" **và** CI xanh.

## Vì sao cần quy trình, không chỉ "bảo AI code đi"

Lúc đầu mình làm kiểu đơn giản nhất: giao một agent tự đọc repo, tự code, tự test, tự mở PR. Với việc nhỏ thì ổn. Với việc thật thì có ba vấn đề lặp lại:

1. **Agent tự chấm bài của chính mình.** Nó viết test cho đúng cái nó vừa code, nên test luôn xanh, kể cả khi hiểu sai yêu cầu.
2. **Không biết lúc nào dừng.** Sửa xong lại thấy chỗ khác "có thể tốt hơn", vòng lặp kéo dài mãi.
3. **Chi phí phình to theo cách khó thấy.** Mỗi vòng lại đọc lại cả repo, đọc lại báo cáo dài, rebase lại khi PR khác merge trước.

Lời giải không nằm ở một model "thông minh hơn". Nó nằm ở chỗ **tách vai** và **đặt luật dừng**, giống cách một đội dev người thật làm việc.

## Bốn vai trong quy trình code nhiều AI agent

Mỗi vai là một **worker** riêng: một phiên agent chạy trong git worktree riêng, có spec riêng. Worker không biết các worker khác "nghĩ" gì, chỉ thấy plan, code và báo cáo. Chính sự cách ly đó tạo ra review độc lập.

| Vai | Model | Làm gì | Không được làm |
|---|---|---|---|
| Planner | Opus | Đọc code, viết plan chi tiết: code, test, ma trận file, thứ tự merge | Viết code production, mở PR |
| Coder | Sonnet | Code đúng theo plan, viết test, mở PR | Tự đổi phạm vi plan |
| Verifier lần đầu | Opus (phiên khác) | Review độc lập: đọc plan + diff, chạy test, test tay nếu có UI | Push, merge |
| Re-verifier | Sonnet | Kiểm tra đúng các lỗi đã chỉ ra đã được sửa chưa | Mở rộng phạm vi review |

![Sơ đồ vòng đời một PR trong quy trình code nhiều AI agent: Opus lập plan, Sonnet code, Opus review lần đầu, Sonnet sửa và review lại tối đa 2 vòng, rồi merge](./so-do-quy-trinh-4-vai.svg)

### Planner: chỗ đáng tiền nhất

Plan tốt quyết định hơn một nửa chất lượng. Mình yêu cầu plan luôn có:

- **Mục tiêu và "thế nào là xong"** đo được.
- **Kế hoạch test**: test nào chứng minh tính năng đúng, test nào chứng minh không phá cái cũ.
- **Ma trận file**: PR nào chạm file nào, kể cả script và tooling dùng chung.
- **Thứ tự merge**: PR nào trước, PR nào phải chờ.
- **Rủi ro**: chỗ nào đụng bảo mật, xoá dữ liệu hay dữ liệu người dùng.

### Coder: làm đúng plan, không sáng tạo thêm

Sonnet code nhanh và đủ tốt khi plan rõ. Luật quan trọng nhất: **không tự đổi phạm vi**. Thấy plan sai thì báo lại, không âm thầm sửa theo ý mình.

### Verifier lần đầu: độc lập thật sự

Verifier chạy ở phiên khác, model mạnh, **không được push hay merge**. Nó chỉ đọc plan, diff và các file liên quan trực tiếp, không quét lại cả repo. Đây là lần review "phán đoán khó" nhất: hiểu ý đồ, tìm chỗ sai logic, tìm lỗ hổng.

### Re-verifier: hẹp và nhanh

Sau khi coder sửa, việc cần kiểm tra là: *các lỗi đã chỉ ra đã hết chưa, và có sinh lỗi mới không*. Việc này hẹp hơn nhiều, Sonnet làm tốt mà rẻ hơn.

## Vì sao Opus ở plan và review đầu, còn Sonnet ở phần còn lại

Tuần đầu mình dùng Opus cho **mọi** lần review. Chất lượng rất cao, nhưng một hạng mục lớn tiêu tới 28 worker, hạng mục khác chạm giới hạn 50 liên kết của hệ thống quản lý việc.

Nhìn lại thì thấy độ khó **không đều** giữa các bước:

- **Lập plan** và **review lần đầu** đòi hỏi hiểu bối cảnh, đoán ý đồ, tìm cái *không có* trong code. Đây là chỗ model mạnh tạo khác biệt.
- **Code theo plan rõ** và **kiểm tra lại một danh sách lỗi cụ thể** là việc có khung sẵn. Model nhanh hơn làm vẫn tốt.

:::tip
Đặt model mạnh nhất ở chỗ **cần phán đoán khó nhất**, không phải ở mọi chỗ. Câu hỏi để chọn model cho một bước: *"Nếu bước này sai, bước sau có bắt được không?"* Plan sai thì mọi thứ sau đó sai theo, nên plan cần model mạnh nhất.
:::

Một ví dụ cho thấy re-verify bằng Sonnet vẫn đủ sắc. Ở một PR bảo mật, review đầu tìm ra dữ liệu nhạy cảm bị ghi vào log mà người không đủ quyền đọc được. Coder sửa phần chính. Re-verifier Sonnet chạy lại lab và phát hiện còn sót một đường rò khác qua tham số URL. Đó đúng là lý do cần vòng 2.

## Luật dừng: tối đa 2 vòng sửa

Agent không tự biết khi nào nên dừng, nên mình đặt luật cứng:

1. Review đầu đưa ra danh sách lỗi, mỗi lỗi có mức độ.
2. **Vòng sửa 1** → re-verify.
3. Còn lỗi thì **vòng sửa 2** → re-verify.
4. Sau vòng 2:
   - **Lỗi nhỏ** (đặt tên, tài liệu, edge case ít gặp) → ghi thành **issue follow-up**, rồi merge nếu phần còn lại đạt.
   - **Lỗi nghiêm trọng** → dừng, báo người quyết.

:::note
Luật này không phải để chấp nhận chất lượng kém. Nó buộc **lỗi nhỏ phải có chỗ ghi lại** thay vì kéo dài PR vô tận. PR càng sống lâu càng dễ xung đột với PR khác, và càng tốn token cho việc rebase.
:::

## Kiểm tra theo rủi ro, không kiểm tra đều tay

Không phải PR nào cũng cần cùng một mức kiểm tra. Mình chia ba mức:

| Mức | Loại PR | Kiểm tra |
|---|---|---|
| Cao | Bảo mật, xác thực, quyền, **xoá hoặc ghi đè dữ liệu** | Dựng lab cách ly, chạy tấn công thử, test tay |
| Vừa | Tính năng có giao diện hoặc luồng người dùng | Đọc diff, chạy test, **test tay trong lần review đầu** |
| Thấp | Tài liệu, file cấu hình JSON, giao diện chỉ hiển thị | Đọc diff, chạy test |

Ở mức cao, lab là bắt buộc: một mạng Docker kiểu internal, không ra Internet, có target giả lập. App desktop thì test trong VM dùng xong là bỏ. Bài học đắt giá nhất của mình ở mức này: chốt "chỉ chạy trong môi trường test" phải nằm **trong code**, không chỉ trong lời dặn. Một script tạo dữ liệu giả từng chạy nhầm trên máy thật.

Test tay ở mức vừa đã bắt được những lỗi test tự động bỏ qua. Ví dụ, một thư mục trên ổ chưa mount bị coi là "hỏng" nên được phép xoá.

## Ma trận file và thứ tự merge

Đây là chỗ tốn token mà mình không ngờ nhất. Khi 3–4 PR chạy song song cùng sửa một file "nóng" (file dịch, registry), mỗi lần một PR merge là các PR kia xung đột. Lại phải thêm một worker chỉ để rebase. Có PR phải rebase 2 lần.

Cách sửa nằm ở bước plan:

```text
Ma trận file (trích plan)
PR-A  src/scan/*.py, tests/test_scan.py         → merge 1
PR-B  src/ui/storage/*, l10n/strings (REGEN)    → merge 2, sau A
PR-C  src/ui/settings/*, l10n/strings (REGEN)   → merge 3, sau B
Dùng chung: scripts/l10n-regen.sh → chỉ PR merge sau cùng sửa
```

- PR chạm cùng file thì **không chạy song song**.
- File "nóng" do máy sinh ra thì **tạo lại lúc merge**, không sửa tay trong từng PR.
- Ma trận ghi **cả script và tooling**, vì đây là chỗ hay bị bỏ sót.

Kết quả: có PR merge thẳng, không cần rebase lần nào.

## Báo cáo review ngắn, bằng chứng để riêng

Báo cáo review dài cũng tốn token hai lần: lần viết, và lần coder đọc lại để sửa. Có báo cáo của mình từng dài hơn 100 KB. Giờ mình dùng mẫu này:

```markdown
## Kết luận: CẦN SỬA | SẴN SÀNG
## Lỗi
| # | Mức | File:dòng | Mô tả | Cách tái hiện |
|---|-----|-----------|-------|---------------|
| F1 | Cao | src/x.py:120 | ... | ... |
## Đã kiểm tra & đạt
- ...
## Bằng chứng
reports/<pr>/evidence/ (log, ảnh chụp, PoC)
```

- Độ dài **3–5 KB**, tối đa khoảng 6 KB cho PR rủi ro cao.
- Spec gửi coder **chỉ trỏ tới đường dẫn báo cáo**, không dán log vào.

Sau khi áp dụng, báo cáo còn khoảng 5–6 KB thay vì 9–11 KB, và review không nông đi. Theo ước lượng của chính agent điều phối (chưa đo bằng số liệu billing), riêng thay đổi này giảm khoảng 30–40% token ở bước review và sửa.

## Khi nào agent được tự merge

Mình cho phép agent điều phối tự merge (squash, xoá branch) khi có **đủ cả hai**:

1. Verifier độc lập kết luận **"sẵn sàng"** (sau review đầu hoặc sau re-verify).
2. **CI xanh.**

Một số ngoại lệ vẫn phải hỏi người:
- PR nội dung công khai, ví dụ bài blog đăng dưới tên mình.
- Thay đổi giao diện mà mình muốn xem bằng mắt trước.
- Khi CI không chạy được (hết quota, lỗi billing). Lúc đó merge phải được duyệt từng lần.

## Những gì vẫn chưa ổn

Để công bằng, quy trình này chưa hoàn hảo:

- **Token chưa đo chính xác.** Các con số giảm ở trên là ước lượng. Tuần tới mình sẽ đo bằng số liệu thật.
- **Test tay app desktop trong VM** vẫn kẹt ở vài chỗ: điều khiển qua VNC đôi khi không nhận click, nên có màn hình vẫn phải tự bấm thử.
- **Agent điều phối cũng quên.** Context đầy thì phải mở phiên mới. Worker đang chạy vẫn gửi kết quả về phiên cũ, nên phải chủ động "chuyển địa chỉ".

## Câu hỏi thường gặp

### Dùng một model mạnh cho tất cả có tốt hơn không?
Chất lượng có thể nhỉnh hơn chút, nhưng chi phí cao hơn nhiều so với phần chất lượng tăng thêm. Model mạnh tạo khác biệt rõ nhất ở lập plan và review lần đầu; code theo plan rõ và kiểm tra lại lỗi cụ thể thì model nhanh làm vẫn tốt.

### AI review AI có đáng tin không?
Đáng tin hơn bạn nghĩ, **nếu** reviewer độc lập: phiên khác, chỉ thấy plan và diff, không được sửa code. Reviewer tự sửa thì sẽ thành tự chấm bài. Với PR rủi ro cao, review phải có lab và tấn công thử, không chỉ đọc code.

### Bao nhiêu vòng sửa là đủ?
Mình chọn tối đa 2. Sau 2 vòng, lỗi còn lại thường là lỗi nhỏ, nên ghi thành issue riêng thay vì giữ PR mở. Lỗi nghiêm trọng còn sót là dấu hiệu plan có vấn đề, cần người xem lại.

### Có cần công cụ đặc biệt để chạy nhiều agent?
Cần ít nhất: mỗi agent một worktree riêng, một nơi theo dõi việc (item, issue) và cách để agent báo kết quả. Mình dùng Orca. Claude Code cũng đã có [Agent Teams](https://www.datacamp.com/vi/tutorial/claude-code-agent-teams) và [Code Review đa agent](https://claude.com/blog/code-review) để thử.

## Kết

Quy trình code nhiều AI agent hiệu quả không nhờ có nhiều agent, mà nhờ **chia vai rõ và đặt luật dừng**:

1. **Model mạnh ở chỗ phán đoán khó** (plan, review đầu), model nhanh ở phần còn lại.
2. **Tối đa 2 vòng sửa**, lỗi nhỏ thành follow-up.
3. **Kiểm tra theo rủi ro**, và lập **thứ tự merge** ngay từ plan.

Tuần sau mình sẽ viết về cách dựng VM macOS để AI agent test app desktop an toàn. Nếu bạn đang chạy quy trình nhiều agent khác, mình rất muốn biết bạn chia vai thế nào, để lại bình luận nhé.
