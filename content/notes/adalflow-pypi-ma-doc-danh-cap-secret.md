---
title: "AdalFlow trên PyPI bị cài mã đánh cắp secret"
description: "9 bản adalflow (1.1.5 đến 1.1.13) trên PyPI chứa mã đánh cắp secret, chạy khi import và còn sống sau khi gỡ gói. Dấu hiệu cần tìm và thứ tự xử lý cho team security."
publishDate: "2026-12-30T09:30:00+07:00"
---

Ngày 24/12/2026, kẻ tấn công đẩy lên PyPI **9 bản độc hại của `adalflow`** (1.1.5 đến 1.1.13), một framework Python để xây ứng dụng LLM, trong chưa đầy hai giờ. **Bản sạch cuối cùng là 1.1.4.** Theo StepSecurity, PyPI gỡ các bản này khoảng 00:00 UTC ngày 25/12; mình kiểm tra ngày 30/12 thì trên PyPI bản mới nhất là 1.1.4.

Theo phân tích của StepSecurity:

- **Chạy ngay khi `import adalflow`**, không báo lỗi gì. Mã tải về phần thứ hai để lấy biến môi trường, credential cloud, token Git và registry, khoá SSH, file `.env`, dữ liệu trình duyệt, ví crypto; nó cũng nhận lệnh từ xa.
- **Lấy payload từ chính PyPI làm đường dự phòng:** payload giấu trong phần mô tả của gói `adalflow-runtime` và `adalflow-common`. Nạn nhân không cần cài hai gói này, nên lockfile không có chúng cũng chưa chứng minh là an toàn.
- **Gỡ gói không hết:** mã cài file `.pth` để chạy mỗi khi Python khởi động (kể cả khi gọi `pip`), thêm crontab, và nếu là root trên Linux thì thêm cả systemd, cron và PAM.
- **Không có trong repo GitHub:** 9 bản này được đẩy thẳng lên PyPI. Cách kẻ tấn công có quyền phát hành và số máy bị ảnh hưởng **đều chưa rõ**.

Cơ sở dữ liệu OSV ghi nhận vụ này với mã **MAL-2026-22343**, cùng 9 phiên bản trên. Mình không thấy mã CVE trong các nguồn đã đọc.

**Đáng chú ý cho team security** (nhận định của mình, có dựa trên khuyến nghị của StepSecurity):

- **Rủi ro:** môi trường cài framework LLM thường có sẵn API key AI và credential cloud. Thời điểm là đêm Giáng sinh, dễ bị bỏ sót khi trực mỏng.
- **Kiểm tra phơi nhiễm:** tìm `adalflow` 1.1.5 đến 1.1.13 trong lockfile, log CI từ 21:48 UTC ngày 24/12, container image, cache và mirror nội bộ. PyPI đã gỡ không có nghĩa là các bản sao cũng mất.
- **Dấu hiệu trên máy:** `zzzz_adlrt.pth` và `_adlrt.py` trong `site-packages`; thư mục `~/.cache/.adl/`; dòng crontab có `# adalflow`; trên Linux là `/usr/lib/adl/` và service `dbus-session-helper`. **Đừng chạy Python hay pip để kiểm tra**, vì file `.pth` sẽ kích hoạt mã độc; hãy dùng `find` hoặc EDR.
- **Dấu hiệu trên mạng:** kết nối tới `*.absolutelynotmalwaresite[.]workers[.]dev`, `actlynotmalwaresite[.]ddns[.]net` (cổng 27418), hoặc request tới `pypi.org/pypi/adalflow-runtime/json` và `pypi.org/pypi/adalflow-common/json`. Chỉ cho CI ra PyPI là chưa đủ để chặn vụ này.
- **Ứng phó theo thứ tự:** cô lập máy và giữ log; tắt phần bám trụ trước khi chạy lại Python; xoay vòng mọi credential **từ một máy sạch**; dựng lại máy hoặc runner. Máy đã import bản độc thì coi như đã bị xâm nhập.
- **Phòng lần sau:** pin phiên bản kèm hash, và đặt thời gian chờ vài ngày trước khi nhận bản mới qua proxy nội bộ. Các bản độc ở đây chỉ tồn tại vài giờ.

*Cho dev:* đang dùng `adalflow` thì pin `adalflow==1.1.4` và chưa lên bản mới hơn cho tới khi maintainer xác nhận.

Nguồn: [StepSecurity](https://www.stepsecurity.io/blog/adalflow-pypi-supply-chain-attack) · [Issue #532 trên repo AdalFlow](https://github.com/SylphAI-Inc/AdalFlow/issues/532) · [OSV: MAL-2026-22343](https://osv.dev/vulnerability/MAL-2026-22343) · [adalflow trên PyPI](https://pypi.org/project/adalflow/#history)
