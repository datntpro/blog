---
title: "SpannerCG: code graph qua MCP để agent bớt tốn token"
description: "Google Cloud công bố SpannerCG (19/12/2026): lập chỉ mục code thành đồ thị, cho agent truy vấn qua MCP. Góc nhìn security: metadata nào rời máy, ai đọc được đồ thị."
publishDate: "2026-12-23T09:20:00+07:00"
---

Ngày 19/12/2026, Google Cloud giới thiệu **SpannerCG (Spanner code graph)**: công cụ mã nguồn mở biến codebase thành **đồ thị code** (cấu trúc và quan hệ giữa các thành phần), rồi cho coding agent như **Claude Code, Google Antigravity và OpenAI Codex** truy vấn qua **MCP**.

Google nói gì về dữ liệu:

- **Mã nguồn ở lại trong môi trường của bạn**; việc phân tích chạy local hoặc trong CI/CD.
- Thứ được lưu là **metadata cấu trúc của đồ thị**, nằm trong **instance Spanner do khách quản lý**, áp dụng chính sách bảo mật sẵn có, khoá mã hoá do khách quản lý (CMEK) và cấu hình vùng lưu trữ.
- Mô hình đề xuất: team platform **lập chỉ mục một lần trong CI/CD**, cả team dùng chung.
- Cài bằng CLI npm `@google-cloud/spannercg`, kèm plugin cho từng agent. Repo dùng giấy phép MIT, phát triển từ dự án CodeGraph.
- Google tự báo cáo giảm tới **50% token** và **65% số lần gọi tool** (số của nhà cung cấp).

**Đáng chú ý cho team security** (nhận định của mình, không phải lời Google):

- **"Mã nguồn không rời máy" không có nghĩa là không có gì rời máy.** Tên hàm, tên lớp, đường dẫn file, quan hệ gọi nhau giữa các service đã đủ để vẽ ra kiến trúc hệ thống và chỗ nào đáng tấn công. Hãy phân loại metadata đồ thị ngang với tài liệu kiến trúc nội bộ.
- **Một đồ thị dùng chung = một kho dữ liệu tập trung mới.** Nếu đồ thị gộp nhiều repo, người chỉ được đọc repo A có thể thấy cấu trúc repo B qua agent. Cần kiểm tra IAM trên instance Spanner có khớp với quyền repo không.
- **Job lập chỉ mục trong CI** cần credential ghi vào Spanner: giới hạn quyền, không dùng chung với job deploy.
- **Chuỗi cung ứng:** CLI và plugin cài qua npm. Nên pin phiên bản, soát trước khi đưa vào máy dev và CI.
- **Phát hiện:** bật audit log truy cập trên instance Spanner để biết ai (hay agent nào) đang truy vấn đồ thị.

*Cho dev:* với repo lớn, đây là hướng giảm chi phí đáng thử, nhưng hãy tự đo trước khi tin con số 50%.

Nguồn: [Google Cloud Blog](https://cloud.google.com/blog/products/databases/cut-ai-coding-agent-token-costs-with-code-graphs-on-spanner) · [Repo spannercg](https://github.com/cloudspannerecosystem/spannercg)
