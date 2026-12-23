---
title: "Claude Code: Opus 5.6 mặc định, MCP subscribe sự kiện"
description: "Claude Code gần đây: Opus 5.6 mặc định, MCP server gửi sự kiện, sandbox mở cổng localhost, /code-review --stack. Góc nhìn security: bề mặt tấn công mới và cần kiểm tra gì."
publishDate: "2026-12-23T09:00:00+07:00"
---

Các bản Claude Code từ 2.1.349 đến 2.1.354 có vài thay đổi mà team security nên biết:

- **Opus 5.6 và Sonnet 5.6** (`claude-opus-5-6`, `claude-sonnet-5-6`) trở thành model mặc định trên phần lớn gói và nhà cung cấp.
- **Subscribe sự kiện từ MCP server** (beta, opt-in trên Pro, Max và Ultra): MCP server giờ chủ động đẩy dữ liệu vào phiên làm việc, chứ không chỉ trả kết quả khi agent gọi tool.
- **`sandbox.network.allowLocalPorts`**: cho lệnh chạy trong sandbox trên macOS kết nối tới những cổng localhost được liệt kê.
- **`/code-review --stack`**: review một nhánh cùng các nhánh nó xếp chồng lên trong một lần chạy.

**Đáng chú ý cho team security** (phần này là nhận định của mình, không phải Anthropic nói):

- **Rủi ro:** dữ liệu sự kiện từ MCP là **input không tin cậy**, vào thẳng context của agent. Một MCP server bị chiếm, hoặc một nguồn bên ngoài mà server đó chuyển tiếp (ticket, comment, webhook), có thể chèn chỉ dẫn vào. OWASP MCP Top 10 xếp đúng loại này vào "Prompt Injection via Contextual Payloads" (MCP06) và "Tool Poisoning" (MCP03).
- **Rủi ro:** mỗi cổng mở qua `allowLocalPorts` là một lối từ sandbox ra dịch vụ local: database dev, admin panel, API nội bộ không có xác thực.
- **Nên kiểm tra:** ai được bật MCP event, server nào được phép subscribe; danh sách `allowLocalPorts` trong settings được commit vào repo (soát như soát luật firewall: đúng cổng, có lý do, không mở bừa).
- **Phát hiện và giảm thiểu:** chỉ bật event cho MCP server do mình kiểm soát; giữ các thao tác có tác động (push, deploy, xoá) ở chế độ hỏi người duyệt; log lại tool call và sự kiện MCP để soát khi có nghi vấn.

*Cho dev:* nếu cần gọi dev server local, mở đúng cổng đó thay vì tắt cả sandbox.

Nguồn: [CHANGELOG của Claude Code](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md) · [OWASP MCP Top 10](https://owasp.org/www-project-mcp-top-10/)
