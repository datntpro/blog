---
title: "Cloudflare Autonomous WAF: bắt tấn công qua hành vi"
description: "Cloudflare giới thiệu Autonomous WAF (22/12/2026), phát hiện tấn công theo chuỗi hành vi, kể cả agent dò lỗ hổng. Góc nhìn security: giới hạn của chế độ chỉ cảnh báo, false positive và log."
publishDate: "2026-12-23T09:40:00+07:00"
---

Ngày 22/12/2026, Cloudflare giới thiệu **Autonomous WAF**, nhắm vào những thứ mà luật WAF theo từng request khó thấy: bất thường theo thời gian, tấn công có trạng thái (stateful) và **agent tự động dò lỗ hổng**. Khoảng mỗi 10 phút, hệ thống so traffic gần đây của một zone với baseline của chính zone đó, dùng heuristic, model ML nhỏ và LLM.

- Đang **closed beta cho khách Enterprise**, bật theo từng zone qua account team.
- Trong beta, nó **chỉ cảnh báo**: không chặn, không challenge, không sửa request. Cảnh báo "Suspected Attack" gửi qua email, PagerDuty hoặc webhook, kèm link tới traffic khớp trong log và một rule WAF đề xuất (đã chạy thử trên traffic 7 ngày trước). Triển khai rule hay không là quyết định của bạn.
- Theo Cloudflare: mọi bước chạy trên hạ tầng Cloudflare (Workers AI), không gửi dữ liệu traffic cho nhà cung cấp AI bên thứ ba; model chỉ thấy tóm tắt và metadata, không thấy body request; các trường do kẻ tấn công kiểm soát (user agent, path) được coi là dữ liệu không tin cậy để chống prompt injection.
- Số liệu Cloudflare tự công bố: 65 giờ đầu beta, 17 zone, 30 cảnh báo, gom thành 15 phát hiện trên 4 zone; rà soát sơ bộ chưa thấy false positive rõ ràng. Cloudflare cho biết họ vẫn đang làm việc để phân tích toàn bộ traffic thay vì traffic lấy mẫu, và muốn rút thời gian xử lý từ khoảng 10 phút xuống 2 phút. Trên benchmark nội bộ, khoảng 96% cảnh báo mức high/critical là tấn công thật, nhưng **chỉ bắt được khoảng một nửa** số tấn công trong bộ dữ liệu.

**Đáng chú ý cho team security** (nhận định của mình, không phải lời Cloudflare):

- **Giới hạn:** chu kỳ ~10 phút cộng thời gian người duyệt rule nghĩa là tấn công nhanh có thể xong trước khi có rule. Và "bắt được khoảng một nửa" nghĩa là không thể bỏ các lớp khác (rate limit, bot management, xác thực mạnh ở login).
- **Nên kiểm tra:** ai nhận cảnh báo và có quyền deploy rule; có quy trình (runbook) cho cảnh báo "Suspected Attack" chưa; rule đề xuất có được soát lại trước khi bật (nhất là với luồng login, thanh toán) để tránh chặn nhầm người dùng thật.
- **Log:** đẩy cảnh báo vào SIEM qua webhook để gom với log ứng dụng; lưu đủ lâu để đối chiếu với baseline 7 ngày. Webhook nhận cảnh báo cũng là một endpoint cần xác thực.
- **False positive:** con số beta còn rất nhỏ. Hãy tự ghi lại tỉ lệ đúng/sai trên zone của mình trước khi bật chế độ tự triển khai rule tạm thời mà Cloudflare dự định có trước khi phát hành chính thức.

*Cho dev:* luồng "AI đề xuất, người duyệt" là mẫu thiết kế đáng học cho hệ thống có AI tham gia vận hành.

Nguồn: [Cloudflare Blog](https://blog.cloudflare.com/autonomous-waf/) · [Cloudflare: phòng thủ trước tấn công dùng AI](https://blog.cloudflare.com/defending-against-ai-powered-cyber-attacks/)
