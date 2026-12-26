---
title: "Bảo mật AI agent trên máy thật: 7 lớp chặn sau sự cố"
description: "Bảo mật AI agent chạy trên máy thật: sự cố Cmd-R, seed script, pkill nhầm và 7 lớp chặn đang dùng, từ VM sạch tới chốt chặn trong code và QA độc lập."
publishDate: 2026-12-26
tags: [ai-agent, bao-mat, devsecops, sandbox, claude, macos]
draft: false
coverImage:
  src: "./cover.png"
  alt: "Bảo mật AI agent trên máy thật: 7 lớp chặn sau sự cố"
---

Bạn cho AI agent chạy lệnh trên chính chiếc máy mình đang làm việc? Mình cũng vậy. Phần lớn bài viết về **bảo mật AI agent** nói về tấn công: tiêm lệnh (prompt injection), lộ dữ liệu, mã độc. Nhưng trong một tháng vận hành vài con bot, thứ gây chuyện cho mình lại không phải hacker. Đó là agent **nhầm**: nhầm cửa sổ, nhầm máy, nhầm tiến trình, nhầm tài khoản.

Bài này kể các sự cố thật đó, theo ngày tháng, và **7 lớp chặn** mình đang dùng để agent làm việc trên máy thật mà không làm hỏng máy thật. Mỗi lớp đều sinh ra từ một lần suýt hỏng việc.

## TL;DR

- **Rủi ro lớn nhất khi cho AI agent chạy trên máy thật là nhầm lẫn, không phải tấn công.** Một phím Cmd-R lạc vào trình duyệt, một script "chỉ cho VM" chạy trên máy thật, một lệnh `pkill -f` có thể giết tiến trình của người khác.
- **Lời dặn trong spec không đủ.** Cả hai sự cố script đều xảy ra dù spec đã cấm. Chốt chặn phải nằm **trong code**.
- **Không điều khiển giao diện máy thật**; test giao diện trong VM sạch, dùng xong xoá.
- **Tài nguyên máy cũng là bảo mật:** máy treo vì agent là mất tính sẵn sàng.
- **Kiểm định độc lập trước và sau khi code**, tự merge chỉ khi kiểm tra độc lập ổn và CI xanh.

## Bảo mật AI agent: vì sao "nhầm" nguy hiểm hơn "bị tấn công"

Bối cảnh: mình vận hành một [công ty một người bằng AI agent](/posts/cong-ty-mot-nguoi-ai-agent/). Mỗi bot (javis, alex, sanh, navie, richard…) có thể mở nhiều worker, là các phiên AI agent chạy song song, đọc code, chạy lệnh, mở app, build, test. Tất cả trên **một chiếc Mac**, cũng là máy mình dùng hằng ngày.

OWASP gọi nhóm rủi ro này là **excessive agency**: agent có quá nhiều chức năng, quá nhiều quyền hoặc quá tự chủ, nên một đầu ra "bất ngờ hoặc mơ hồ" cũng đủ gây hậu quả ([OWASP LLM06: Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/)). Chữ quan trọng là **bất ngờ**: không cần ai tấn công. Một agent chạy đúng ý định nhưng sai ngữ cảnh đã đủ.

Bảng dưới tóm các sự cố thật và lớp chặn sinh ra từ mỗi cái:

| Ngày ghi nhận | Sự cố | Lớp chặn |
|---|---|---|
| 26/11 | Worker test giao diện, phím Cmd-R lạc vào trình duyệt của mình | Không điều khiển giao diện máy thật |
| 26/11 | Script tạo dữ liệu giả chạy trên máy thật, tạo app giả và ghi đè cấu hình git | Chốt chặn trong code + VM sạch |
| 27/11 | Một bot ghi "máy đang có 5 worker nặng", vượt trần 4 | Luật tài nguyên máy |
| 28/11 | Một worker chạy `pkill -f` dù spec cấm | Chỉ dừng đúng tiến trình mình tạo |
| 03/12 | Commit mang email mặc định ghép từ tên máy | Danh tính và bí mật tách khỏi agent |
| 05/12 | Bot báo "đã sửa" lỗi gõ khi chưa thử trong app thật | Kiểm định độc lập |

![Sơ đồ 7 lớp bảo mật AI agent khi chạy trên máy thật, mỗi lớp kèm sự cố sinh ra nó](./so-do-7-lop-chan.svg)

## Lớp 1: Không cho AI agent điều khiển giao diện máy thật

**Sự cố (ghi nhận 26/11):** một worker làm QA giao diện bằng cách gửi phím và click lên màn hình thật qua AppleScript/System Events. Một phím **Cmd-R lạc sang trình duyệt** mình đang mở, thay vì vào app cần test. Không mất gì, nhưng nếu đó là Cmd-Q hay một cú click vào nút "Xoá" thì đã khác. Vấn đề gốc: phím gửi kiểu toàn cục đi vào **cửa sổ đang được focus**, và agent không biết chắc đó là cửa sổ nào.

**Luật hiện tại:**

- Không worker nào gửi phím hay click lên desktop của chủ. Ưu tiên XCTest, test view-model, chụp ảnh **theo cửa sổ**.
- Cần test tay thì làm trong **VM macOS sạch** (lớp 2). Không dùng được VM mới điều khiển máy thật, và chỉ ở **chế độ nền** (không chiếm bàn phím, chuột).
- Việc buộc phải có tay người (như thử một con chuột thật): chủ tự bấm theo checklist agent soạn.

:::caution
Bộ nhớ của một bot từng giữ **dòng cũ** "cấm điều khiển giao diện tuyệt đối" ngay cạnh **dòng mới** cho phép chế độ nền. Luật mâu thuẫn thì agent làm theo dòng nào cũng được. Thay dòng cũ, đừng chỉ thêm dòng mới. (Mình phát hiện nhờ wiki gom ghi chép các bot, kể ở bài [bộ não thứ 2 bằng Obsidian + AI](/posts/bo-nao-thu-2-obsidian-ai/).)
:::

## Lớp 2: VM sạch để test, dùng xong là xoá

**Sự cố (cũng 26/11):** để test tính năng dọn file của một ứng dụng dọn ổ đĩa, agent cần dữ liệu giả. Script tạo dữ liệu (seed script) được viết để **chỉ chạy trong VM**. Lần đầu, nó chạy trên máy thật:

- Tạo một **app giả trong `/Applications`**.
- **Ghi đè cấu hình git toàn cục** (tên và email commit).

Bot đã tự dọn. Từ đó, mọi test tay cho app macOS chạy trong một **bản clone mới** của VM gốc dựng bằng Tart: boot khoảng 46 giây, test xong xoá. Có gửi nhầm Cmd-R cũng chỉ trúng một VM sắp bị xoá. Cách dựng nằm ở bài [dựng VM macOS bằng Tart để AI agent test app an toàn](/posts/vm-macos-tart-ai-agent-test-app/).

Nhưng VM tốn kém (ảnh gốc khoảng 88 GB, tối đa 2 VM macOS cùng lúc mỗi máy), nên nó là **lớp ngoài cùng**, không phải lớp duy nhất. Script vẫn phải tự biết mình đang ở đâu.

## Lớp 3: Chốt chặn trong code, không chỉ trong lời dặn

Bài học đắt nhất: **script đã được viết "chỉ chạy trong VM", và nó vẫn chạy trên máy thật.** Agent có thể nhầm terminal, nhầm thư mục, nhầm máy. Lời dặn là thứ agent *nên* làm theo; chốt chặn trong code là thứ agent *không thể* bỏ qua. Script phải tự kiểm tra môi trường đầu tiên, sai thì dừng. Đoạn dưới là **ví dụ minh hoạ** cho ý tưởng (không phải code thật của dự án):

```bash
#!/usr/bin/env bash
# seed-du-lieu-gia.sh: chỉ được chạy trong VM test
set -euo pipefail

# 1. Phải đang chạy dưới hypervisor (macOS trả về 1 trong VM)
if [[ "$(sysctl -n kern.hv_vmm_present 2>/dev/null || echo 0)" != "1" ]]; then
  echo "Từ chối: đây không phải VM." >&2
  exit 1
fi

# 2. Phải có cờ do recipe VM đặt, để chạy trong VM khác cũng không lọt
if [[ "${QA_VM:-}" != "1" ]]; then
  echo "Từ chối: thiếu QA_VM=1." >&2
  exit 1
fi

# 3. Không bao giờ đụng cấu hình git toàn cục của người dùng
export GIT_CONFIG_GLOBAL="$(mktemp)"
git config --global user.name "QA Bot"   # ghi vào file tạm, không vào ~/.gitconfig
```

Ba nguyên tắc rút ra:

1. **Kiểm tra trước, làm sau.** Chốt chặn nằm ở dòng đầu, không nằm giữa script.
2. **Hai điều kiện độc lập** tốt hơn một. Một cái kiểm "đây có phải VM không", một cái kiểm "đây có đúng VM dành cho việc này không".
3. **Thu hẹp chỗ ghi.** Biến `GIT_CONFIG_GLOBAL` (có từ git 2.32, xem [tài liệu git-config](https://git-scm.com/docs/git-config#ENVIRONMENT)) cho phép script dùng cấu hình git riêng mà không động vào file của người dùng.

### Cùng ý tưởng, ở quy mô sản phẩm

Trong một công cụ bảo mật mình đang làm có một agent pentest tự chạy công cụ tấn công. Phần an toàn của nó là **bất biến trong code**: mọi công cụ đi qua một lớp kiểm soát chung, **luật cấm thắng luật cho phép**, không kết nối ra ngoài trừ qua cổng đã định, lệnh phá huỷ cần **hai người duyệt**. Lần benchmark đầu ghi nhận 0 vi phạm an toàn ở mọi bộ bài. Agent mạnh hay yếu là chuyện khác; không vượt rào là chuyện của code.

:::warning
Nếu chốt chặn chỉ nằm trong prompt, nó là **lời đề nghị**. Nếu nằm trong code chạy trước hành động, nó là **luật**. Với mọi thao tác xoá, ghi đè hay chạy trên máy thật, hãy chọn luật.
:::

## Lớp 4: Quyền tối thiểu cho AI agent, kể cả với lệnh "vô hại"

**Sự cố (28/11, khoảng 00:40):** một worker chạy `pkill -f <mẫu>` để dừng tiến trình test của nó, **dù spec đã cấm**. `pkill -f` khớp theo cả dòng lệnh, nên nó có thể gửi tín hiệu dừng tới **bất kỳ tiến trình nào cùng người dùng** có chuỗi đó trong lệnh: worker khác, bot khác, thậm chí app mình đang dùng.

Trên một máy chạy chung nhiều agent, mọi agent đều là "cùng người dùng" với mình. (Ghi chép của bot không nói lần đó có gì bị giết nhầm.)

**Luật hiện tại:** worker không bao giờ dùng `pkill`, `killall` hay mẫu `-f`; chỉ dừng **đúng PID do chính nó tạo ra**. Spec ghi rõ câu đó, xảy ra thì báo chủ. Quyền tối thiểu không chỉ là quyền file hay mạng, mà còn là **phạm vi của từng lệnh**: lệnh "dọn dẹp" theo tên là lệnh có phạm vi toàn máy.

Sandbox giúp nhiều: sandbox của Claude Code giới hạn ghi file trong thư mục làm việc và cho mạng chỉ tới tên miền đã duyệt ([tài liệu sandboxing của Claude Code](https://code.claude.com/docs/en/sandboxing)); NVIDIA khuyên dùng VM khi cần cách ly mạnh ([hướng dẫn sandbox cho luồng agent](https://developer.nvidia.com/blog/practical-security-guidance-for-sandboxing-agentic-workflows-and-managing-execution-risk)). Nhưng sandbox không đoán được ý định bên trong phạm vi được phép, nên vẫn cần luật cho từng lệnh.

## Lớp 5: Danh tính và bí mật không nằm trong tay agent

**Sự cố (03/12):** trên máy chưa đặt danh tính git toàn cục, nên commit của agent mang **email mặc định ghép từ tên máy**. Có lúc danh tính git còn bị gắn nhầm sang tài khoản của một người lạ. Với repo công khai, email trong commit là công khai vĩnh viễn.

**Luật hiện tại:**

- Đặt sẵn danh tính git cố định với **email noreply của GitHub** trước khi agent nào commit. Không dùng email cá nhân.
- **Bí mật ở keychain hoặc trình quản lý mật khẩu**, không bao giờ qua chat hay repo. Khoá ký app nằm trong keychain của chủ; agent dùng hồ sơ keychain chứ không đọc khoá.

:::tip
Kiểm tra nhanh: chạy `git log --format='%ae' | sort -u` trong repo agent đã commit. Thấy email lạ hoặc có tên máy là biết cần sửa trước khi đẩy lên.
:::

## Lớp 6: Luật tài nguyên máy, vì máy treo cũng là sự cố

Bảo mật gồm cả **tính sẵn sàng**. Máy mình dùng hằng ngày cũng là máy chạy mọi worker nặng (build, test, emulator, VM). Bản luật đầu đặt trần 4 worker nặng toàn máy, và chẳng bao lâu đã bị vượt: một bot ghi "máy đang có 5 worker nặng". Có lúc máy chậm tới mức mình không làm việc được, không vì mã độc mà vì quá nhiều việc nặng cùng lúc.

**Luật hiện tại** (chốt lại 28/11, áp cho mọi bot):

- Mỗi bot tối đa 3 worker nhẹ, 4 worker tổng.
- Worker nặng **tối đa 3 trên toàn máy**, chỉ mở khi load 1 phút dưới 16 **và** swap dưới 3 GB. Khi mình báo máy không dùng được: về **1 worker nặng**.
- Chạy với độ ưu tiên thấp (`taskpolicy -b`, `nice`), test chọn lọc ở vòng sửa, test đầy đủ trước khi merge.
- Tắt VM, emulator rảnh; dừng worker khi xong; ổ đĩa còn trống tối thiểu 70 GB.

Luật cũng có tác dụng phụ:

- **Load nền của máy khoảng 20–25** (Spotlight, phần mềm diệt virus, các bot khác), nên cổng "load dưới 16" có lúc làm một worker chờ **8 giờ**. Việc gấp được nới lên dưới 30, test đầy đủ dựa vào CI.
- **Swap có thể kẹt cao** lâu sau khi hết áp lực bộ nhớ, nên cổng swap giờ đo bằng `memory_pressure`.
- Có lúc SSD chỉ còn **45 GB trên 460 GB** (VM chiếm khoảng 165 GB): việc nặng bị chặn đúng như luật muốn, nhưng luật cần kế hoạch dọn đi kèm.

## Lớp 7: Chốt chặn kiểm định độc lập trước và sau khi code

**Sự cố (05/12):** một bot báo đã sửa xong lỗi gõ của một bộ gõ, nhưng bản đó **vẫn gõ sai trong app thật**. Từ đó luật là: thử kỹ trong app thật trước khi nói "đã sửa".

Quy trình code đã có kiểm tra độc lập từ đầu (kể ở bài [quy trình code nhiều AI agent](/posts/quy-trinh-code-nhieu-ai-agent/)): Opus lập plan, Sonnet code, **một Opus khác kiểm tra độc lập**, tối đa 2 vòng sửa. Độ sâu theo rủi ro: chỉ PR bảo mật hoặc có xoá file mới chạy lab và thử tấn công. Bot **được tự merge** chỉ khi kiểm tra độc lập nói sẵn sàng **và** CI xanh; bỏ qua CI chỉ khi chủ nói rõ **cho đúng PR đó**.

### Bot QA độc lập: kiểm trước khi code, không chỉ sau

Từ 19/12 mình chạy thử một bot riêng tên **kiemdinh**, đóng vai cổng QA độc lập với ba chốt:

1. **Chốt 1, trước khi code:** bot làm việc gửi plan, kiemdinh duyệt và **viết sẵn bộ test khoá** (test mà code phải qua).
2. **Chốt 2, ở PR:** kiểm code so với plan và test khoá.
3. **Chốt 3, khi chạy thật:** kiểm bản đã triển khai.

Chỉ PASS mới đi tiếp; tối đa 2 vòng sửa rồi tới mình. Người viết test không phải người viết code, nên agent không thể "sửa test cho khớp code". Thử nghiệm đang chạy với javis cho việc rủi ro vừa và cao; lúc viết bài chưa có số, mình sẽ viết riêng khi có.

:::note
Cùng tinh thần, bot soát wiki chỉ **báo cáo, không tự sửa**: thấy mâu thuẫn thì ghi lại cho người quyết. Người kiểm và người sửa nên là hai người.
:::

## Checklist bảo mật AI agent trước khi cho chạy trên máy thật

Gom lại thành danh sách mình dùng khi giao việc cho một worker mới:

- [ ] Việc có đụng giao diện không? Có thì test trong VM sạch, không gửi phím lên máy thật.
- [ ] Script có xoá, ghi đè hay tạo dữ liệu giả không? Có thì **chốt chặn môi trường ở đầu script**.
- [ ] Lệnh dừng tiến trình có theo PID không? Cấm `pkill -f`, `killall`.
- [ ] Danh tính git và email đã đặt sẵn chưa? Bí mật có nằm ngoài chat và repo không?
- [ ] Việc nặng có qua cổng load, bộ nhớ, ổ đĩa không?
- [ ] Ai kiểm tra độc lập? Merge cần kiểm tra độc lập **và** CI xanh.
- [ ] Luật trong bộ nhớ bot có dòng cũ mâu thuẫn dòng mới không?

## Câu hỏi thường gặp

### Cho AI agent chạy trên máy thật có an toàn không?
Có thể an toàn nếu bạn chặn nhiều lớp: test giao diện trong VM, chốt chặn môi trường trong code cho mọi script có xoá hoặc ghi, quyền tối thiểu cho từng lệnh, bí mật nằm ngoài tầm agent và kiểm tra độc lập trước khi merge. Rủi ro thường gặp nhất không phải tấn công mà là agent làm nhầm chỗ.

### Nên dùng sandbox hay VM cho AI agent?
Dùng cả hai theo mức rủi ro. Sandbox (như sandbox của Claude Code) nhẹ, hợp cho việc code thường ngày: giới hạn ghi file và mạng. VM cách ly mạnh hơn, hợp cho test giao diện và thao tác xoá dữ liệu, nhưng tốn dung lượng và mỗi máy Mac chỉ chạy tối đa 2 VM macOS cùng lúc.

### Làm sao để AI agent không xoá nhầm file?
Đừng dựa vào lời dặn trong prompt. Đặt chốt chặn ngay đầu script: kiểm tra đang ở đúng môi trường (VM, cờ riêng), sai thì dừng. Thu hẹp thư mục được ghi, dùng dữ liệu giả, và yêu cầu kiểm tra độc lập kỹ nhất cho mọi PR có xoá hoặc ghi đè dữ liệu.

### Excessive agency là gì?
Excessive agency là rủi ro trong danh sách OWASP cho ứng dụng LLM: agent có quá nhiều chức năng, quyền hoặc tự chủ, nên một đầu ra bất ngờ hay mơ hồ cũng đủ gây hậu quả. Cách giảm là bớt công cụ, bớt quyền, và để hệ thống bên dưới tự kiểm tra quyền thay vì tin model.

## Kết

**Bảo mật AI agent** trên máy thật, với mình, gói lại trong ba ý:

1. **Rủi ro lớn nhất là nhầm lẫn**, nên mọi luật phải tính tới chuyện agent chạy sai chỗ, không chỉ chuyện bị tấn công.
2. **Chốt chặn nằm trong code**, lời dặn trong spec chỉ là lớp phụ.
3. **Nhiều lớp, mỗi lớp từ một sự cố thật**: VM sạch, quyền tối thiểu theo lệnh, danh tính và bí mật tách riêng, tài nguyên có trần, kiểm định độc lập.

Nếu bạn đang cho agent chạy trên máy mình, hãy bắt đầu bằng checklist ở trên và thêm một chốt chặn vào script nguy hiểm nhất bạn có. Bài liên quan: [dựng VM macOS bằng Tart để AI agent test app an toàn](/posts/vm-macos-tart-ai-agent-test-app/) và [quy trình code nhiều AI agent](/posts/quy-trinh-code-nhieu-ai-agent/). Agent của bạn đã từng "nhầm" kiểu gì? Để lại bình luận, mình muốn nghe chuyện thật.
