---
title: "SpannerCG: code graph qua MCP để agent bớt tốn token"
description: "Google Cloud công bố SpannerCG (19/12/2026), code graph cho agent qua MCP. Góc nhìn security: mặc định chỉ lưu cấu trúc, nhưng bật --store-source thì toàn văn mã nguồn nằm trong Spanner."
publishDate: "2026-12-23T09:20:00+07:00"
---

Ngày 19/12/2026, Google Cloud giới thiệu **SpannerCG (Spanner code graph)**: công cụ mã nguồn mở biến codebase thành **đồ thị code**, rồi cho coding agent như **Claude Code, Google Antigravity và OpenAI Codex** truy vấn qua **MCP**. Google tự báo cáo giảm tới **50% token** và **65% số lần gọi tool** (số của nhà cung cấp).

**Blog của Google nói:** mã nguồn ở lại trong phạm vi của bạn, việc phân tích chạy local hoặc trong CI/CD, và thứ được lưu là **metadata cấu trúc** trong instance Spanner do khách quản lý (có CMEK, cấu hình vùng lưu trữ). Team platform lập chỉ mục một lần, cả team dùng chung.

**Tài liệu và code trong repo cho thấy thêm** (bản ngày 22/12/2026):

- **Mặc định không lưu mã nguồn.** Khi truy vấn từ xa, kết quả chỉ có chữ ký hàm, vị trí file:dòng và quan hệ gọi nhau. Nếu repo đã clone sẵn trên máy, nguồn được đọc thẳng từ đĩa.
- **Bật `--store-source` thì toàn văn file được ghi vào Spanner** (bảng `file_contents`, mỗi file tối đa 2 MB theo mặc định). Cũng bật được bằng `storeSource: true` trong file `spannercg.json` commit trong repo, biến `SPANNERCG_STORE_SOURCE=1`, hoặc trả lời "Yes" ở câu hỏi khi index. Khi đó agent và dashboard trả về đoạn mã nguồn **cả với repo bạn chưa từng clone**. Ví dụ quick start cho Spanner Omni chạy local dùng sẵn `--store-source`.
- **Quyền đọc theo instance:** kỹ sư được cấp `roles/spanner.databaseReader` ở mức instance, và docs nói mọi repo trên instance đều truy vấn được từ bất kỳ đâu.
- Cài bằng npm (`@google-cloud/spannercg`), giấy phép MIT.

**Đáng chú ý cho team security** (nhận định của mình, không phải lời Google):

- **Kiểm tra index có dùng `--store-source` không:** soát lệnh trong CI, biến môi trường, `spannercg.json` trong từng repo, và biến `sync_store_source` / `store_source` nếu dựng bằng Terraform. Một file `spannercg.json` được commit là đủ bật lưu nguồn cho mọi lần index sau.
- **Nếu có lưu nguồn, Spanner thành một bản sao mã nguồn mới:** secret lỡ commit, cấu hình nội bộ… đều nằm trong đó. Dò secret trước khi index; xếp instance vào cùng mức phân loại với kho code.
- **Ai có quyền đọc instance:** vì quyền cấp ở mức instance, người chỉ được xem repo A vẫn có thể đọc graph (và nguồn, nếu bật) của repo B. Cần thì tách instance theo mức nhạy cảm.
- **Ngay cả khi không lưu nguồn,** tên hàm, đường dẫn và quan hệ gọi giữa các service vẫn vẽ ra được kiến trúc hệ thống.
- **Vận hành:** giới hạn quyền của credential ghi trong CI, pin phiên bản npm, bật audit log truy cập trên instance.

*Cho dev:* với repo lớn đáng thử, nhưng hãy tự đo trước khi tin con số 50%.

Nguồn: [Google Cloud Blog](https://cloud.google.com/blog/products/databases/cut-ai-coding-agent-token-costs-with-code-graphs-on-spanner) · [README (Spanner Omni, `--store-source`)](https://github.com/cloudspannerecosystem/spannercg/blob/e647ecc3732369f3ac5bdcbfcb592a780374b997/README.md) · [using-spannercg.md](https://github.com/cloudspannerecosystem/spannercg/blob/e647ecc3732369f3ac5bdcbfcb592a780374b997/using-spannercg.md) · [Terraform README (`sync_store_source`, IAM)](https://github.com/cloudspannerecosystem/spannercg/blob/e647ecc3732369f3ac5bdcbfcb592a780374b997/terraform/README.md) · [Code: `shouldStoreSource`](https://github.com/cloudspannerecosystem/spannercg/blob/e647ecc3732369f3ac5bdcbfcb592a780374b997/src/db/spanner-config.ts#L135-L147)
