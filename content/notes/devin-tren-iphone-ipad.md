---
title: "Devin lên iPhone/iPad: duyệt và merge PR từ điện thoại"
description: "Cognition đưa Devin lên App Store (22/12/2026): giao việc và merge PR từ điện thoại, kèm thương vụ mua Zellic và V12. Góc nhìn security: điện thoại thành cổng merge code."
publishDate: "2026-12-23T09:30:00+07:00"
---

Theo TechCrunch (22/12/2026), Cognition đã đưa app **Devin** cho iPhone và iPad lên App Store, sau giai đoạn beta có waitlist.

- Dev có thể giao việc cho Devin từ điện thoại; agent chạy trên cloud và vẫn làm tiếp khi đóng app.
- Khi cần người quyết, Devin gửi **push notification**; các việc chờ nằm trong mục "Needs", có kèm PR.
- Có thể **review và merge PR ngay trên điện thoại**. TechCrunch cũng viết Devin có thể tự phân tích, review và merge code khi xong việc.

Ngày 16/12/2026, Cognition cũng công bố **mua lại Zellic** (công ty nghiên cứu bảo mật) **và V12** (hệ thống nghiên cứu lỗ hổng tự động của Zellic, ra đời từ nghiên cứu cho DARPA AI Cyber Challenge). Cognition nói các năng lực này sẽ chạy **Devin Security, bao gồm Devin Red Teaming**. Bài công bố không nêu giá trị thương vụ hay lộ trình tích hợp.

**Đáng chú ý cho team security** (nhận định của mình, không phải lời Cognition):

- **Rủi ro:** điện thoại trở thành **cổng merge code vào nhánh chính**. Mất điện thoại hoặc bị chiếm tài khoản Devin/GitHub là kẻ tấn công có thể duyệt PR do chính họ cài vào. Màn hình nhỏ và thông báo dồn dập cũng làm người duyệt dễ bấm qua loa.
- **Nên kiểm tra:** branch protection và CI bắt buộc có áp dụng cho merge từ app không; tài khoản nào được cấp quyền merge cho Devin; có bắt MFA chống phishing (passkey/khoá cứng) và khoá màn hình trên thiết bị duyệt không; app có nằm trong MDM của công ty không.
- **Phát hiện:** theo dõi audit log của GitHub cho các lần merge (giờ giấc, nguồn, merge không qua review), cảnh báo khi PR do agent tạo được merge mà không có người review thật.
- **Về thương vụ Zellic:** khi agent vừa viết code, vừa "red team" chính code đó, hãy giữ một vòng review độc lập (người hoặc công cụ khác) thay vì coi kết quả của cùng một nhà cung cấp là đủ.

*Cho dev:* tiện để duyệt nhanh, nhưng đừng để điện thoại thành đường tắt bỏ qua review.

Nguồn: [TechCrunch](https://techcrunch.com/2026/12/22/cognition-brings-its-ai-coding-agent-devin-to-iphone-and-ipad/) · [Cognition: mua lại Zellic và V12](https://cognition.com/blog/zellic-joining-cognition)
