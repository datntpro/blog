---
title: "Sakana Code: coding agent mã nguồn mở viết bằng Rust"
description: "Sakana AI ra mắt Sakana Code (15/12/2026), coding agent mã nguồn mở lõi Rust. Góc nhìn security: chế độ quyền, dữ liệu gửi lên API, plugin và chuỗi cung ứng."
publishDate: "2026-12-23T09:10:00+07:00"
---

Ngày 15/12/2026, Sakana AI ra mắt **Sakana Code**, một coding agent mã nguồn mở, cùng với model điều phối **Fugu Max v2** (model mặc định của agent).

- Lõi engine viết bằng **Rust**; **lõi và CLI theo giấy phép Apache 2.0**. Repo ghi rõ lõi và CLI là phần mềm **"experimental"**.
- Vòng điều khiển, bộ tool, middleware và giao diện đều thay được bằng plugin; có thể tự viết middleware bằng WebAssembly chạy ngay trong harness.
- 3 chế độ quyền: **Read Only**, **Workspace Write** (mặc định: sửa file trong project, lệnh shell chạy trong sandbox) và **Full Access** (theo Sakana, "không giới hạn trên toàn máy, kể cả mạng").
- Theo FAQ của Sakana: agent **gửi nội dung các file nó đọc và file đính kèm lên API**, và **chưa có tuỳ chọn loại trừ file cụ thể**. Sakana cũng yêu cầu tạm thời không đưa dữ liệu cá nhân, sức khoẻ hay tài chính vào Sakana Code.
- Lệnh `sakana doctor` cho biết máy có thực thi được sandbox không (trên Linux dùng Landlock, kernel 6.2+). CLI cài theo kiểu `curl … | sh` và tự cập nhật.

**Đáng chú ý cho team security** (nhận định của mình, không phải lời Sakana):

- **Rủi ro rò dữ liệu:** không loại trừ được file, nên `.env`, khoá, dump dữ liệu khách nằm trong repo đều có thể bị gửi đi nếu agent đọc tới. Hãy coi mọi file trong workspace là "sẽ ra khỏi máy".
- **Rủi ro chuỗi cung ứng:** plugin và middleware chạy *trong* harness, CLI tự cập nhật, cài bằng script tải từ mạng. Mỗi thứ là một điểm có thể bị cài mã độc.
- **Nên hỏi/kiểm tra:** có ai bật Full Access không; chạy `sakana doctor` để chắc sandbox đang thực thi được trên máy; plugin nào được cài, lấy từ đâu; có pin phiên bản trên máy CI hay để tự cập nhật.
- **Giảm thiểu:** chỉ thử trên repo không chứa secret hay dữ liệu thật, hoặc trong VM/container riêng; giữ chế độ mặc định hoặc Read Only; dò secret trước khi mở repo cho agent; chỉ cài plugin đã review.

*Cho dev:* hợp để học cách một agent được dựng lên, nhưng chưa nên dùng cho việc quan trọng.

Nguồn: [Bài công bố của Sakana AI](https://sakana.ai/sakana-code-release/) · [Trang sản phẩm và FAQ](https://sakana.ai/code/) · [Repo SakanaCode](https://github.com/SakanaAI/SakanaCode)
