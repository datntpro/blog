---
title: "Akamai WAF và DDoS cho người mới"
description: "Hiểu Akamai đứng ở đâu, dựng WAF ngay trên máy mình, rồi học cách chặn tấn công mà không chặn nhầm khách."
publishDate: 2026-12-29
# khoá đã chuyển sang https://pioneer.io.vn (xem public/_redirects)
draft: true
cover:
  line1: "Akamai WAF và DDoS"
  line2: "cho người mới"
  steps: ["Người dùng", "Edge", "Máy chủ gốc"]
outcomes:
  - "Giải thích request đi qua edge thế nào và bị chặn ở đâu"
  - "Bật WAF ở chế độ cảnh báo, đọc log rồi mới chuyển sang chặn"
  - "Viết ngoại lệ khi WAF chặn nhầm khách thật"
  - "Chọn ngưỡng rate limiting và che máy chủ gốc"
  - "Có sẵn quy trình để làm theo khi bị DDoS"
prerequisites:
  - "Gõ được vài lệnh cơ bản trong terminal"
  - "Biết sơ về HTTP: URL, header, mã trạng thái"
  - "Biết DNS trỏ tên miền về máy chủ"
  - "Máy có cài Docker để làm lab"
  - "Không cần tài khoản Akamai để làm lab"
notice:
  title: "Khoá không chính thức."
  text: "Đây là ghi chép cá nhân, không do Akamai làm, tài trợ hay xác nhận. Akamai và Prolexic là nhãn hiệu của chủ sở hữu tương ứng. Nội dung viết theo tài liệu công khai."
---
