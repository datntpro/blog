---
title: "Giảm token AI agent: số đo thật sau 108 PR"
description: "Giảm token AI agent mà không giảm chất lượng: số đo thật từ 108 PR, cách nào hạ chi phí mỗi PR, cách nào phản tác dụng và cách tự đo trên máy của bạn."
publishDate: 2027-01-02
tags: [ai-agent, claude, token, chi-phi, multi-agent, workflow]
draft: false
coverImage:
  src: "./cover.png"
  alt: "Giảm token AI agent: số đo thật sau 108 PR"
---

Bạn muốn **giảm token AI agent** vì quota cạn giữa tuần, hay vì nhìn hoá đơn thấy sợ? Mình từng ở cả hai chỗ đó. Lên mạng tìm thì có rất nhiều danh sách mẹo, nhưng ít bài cho biết mẹo nào thật sự hạ chi phí, hạ bao nhiêu, và chất lượng code sau đó ra sao.

Ở bài [quy trình code nhiều AI agent](/posts/quy-trinh-code-nhieu-ai-agent/), mình thừa nhận các con số tiết kiệm mới chỉ là ước lượng và hứa sẽ đo. Đây là kết quả: 877 file nhật ký phiên làm việc, 108 PR đi đủ vòng từ lúc code tới lúc merge, chia theo từng lần đổi quy trình. Có cách hiệu quả rõ, có cách phản tác dụng, và có một cách mình chưa thử được dù đã đặt thành luật.

## Tóm tắt nhanh

- **Đổi model cho đúng bước là khoản tiết kiệm lớn nhất.** Chuyển việc kiểm tra lại sau khi sửa từ Opus sang Sonnet, cộng với luật dừng và mức kiểm tra theo rủi ro, hạ chi phí review mỗi PR từ **3,67 USD xuống 1,96 USD** ở giai đoạn ngay sau đó.
- **Đừng so bằng tổng token.** Sau lần đổi quy trình đầu tiên, token mỗi PR gần như không đổi (16,1 xuống 15,5 triệu), nhưng chi phí giảm từ 5,85 USD xuống 4,53 USD.
- **Agent điều phối (agent chia việc cho các agent khác) ngốn khoảng 25% tổng chi phí.** Gần như toàn bộ token của nó là đọc lại ngữ cảnh cũ.
- **Công cụ "tiết kiệm token" có thể làm bạn tốn hơn.** Đồ thị code mình thử làm chi phí tăng 23%.
- **Luôn đo chất lượng cùng lúc.** Rẻ hơn mà lỗi lọt nhiều hơn thì không phải tiết kiệm.

## Vì sao AI agent tốn nhiều token đến vậy

Mỗi lần agent gọi một công cụ (đọc file, chạy test), toàn bộ cuộc trò chuyện trước đó lại được gửi cho model. Một việc cần 30 lệnh nghĩa là ngữ cảnh được đọc khoảng 30 lần, mỗi lần dài hơn một chút.

Đó là lý do token đầu vào áp đảo. Một nghiên cứu về việc agent tiêu token khi code cũng kết luận như vậy: phần lớn lượng tiêu thụ là đầu vào chứ không phải đầu ra. Cùng một việc, lần chạy tốn nhất thường gấp khoảng hai lần lần rẻ nhất, và tốn hơn không đảm bảo đúng hơn ([How Do AI Agents Spend Your Money?](https://arxiv.org/abs/2604.22750)).

May là phần đọc lại được tính giá rẻ nhờ **prompt caching**, tức nhà cung cấp lưu sẵn phần đầu không đổi của ngữ cảnh. Theo [bảng giá prompt caching của Claude](https://platform.claude.com/docs/en/build-with-claude/prompt-caching), với hai model mình dùng khi đo:

| Loại token (USD / 1 triệu) | Opus 5.5 | Sonnet 5.5 |
|---|---|---|
| Đầu vào thường | 4,00 | 2,00 |
| Ghi cache, giữ 1 giờ | 8,00 | 4,00 |
| Đọc cache | 0,20 | 0,10 |
| Đầu ra | 20,00 | 10,00 |

Hai điều rút ra từ bảng này:

1. Cùng một lượng token, Sonnet rẻ bằng một nửa Opus ở mọi cột.
2. Một token đầu ra của Opus đắt bằng 100 token đọc từ cache. Cộng chung thành "tổng token" sẽ che mất chỗ tiền thật sự đi đâu.

Trong số đo của mình, đọc cache chiếm **97–98% số token** nhưng chỉ **36–48% chi phí**. Phần còn lại chủ yếu là ghi cache (31–35%) và đầu ra (21–29%).

:::important
Các số USD trong bài là **ước tính theo giá API công khai**, không phải hoá đơn. Mình dùng gói thuê bao nên số tiền thật trả khác. USD ở đây là thước đo chung để cộng các loại token có giá khác nhau.
:::

## Mình đo chi phí AI agent thế nào

Agent điều phối javis đọc nhật ký phiên của các worker (mỗi worker là một phiên agent nhận một việc) ở hai dự án code, một công cụ bảo mật và một ứng dụng desktop, rồi gán từng đoạn vào đúng PR và đúng vai: lập plan, code, review lần đầu, kiểm tra lại, sửa, rebase (cập nhật nhánh theo code mới nhất).

Mình chia PR theo thời điểm bắt đầu code, ứng với ba lần đổi quy trình:

- **Trước:** Opus review mọi vòng, không giới hạn số vòng sửa.
- **Đổi A:** Opus chỉ review lần đầu, Sonnet kiểm tra lại; tối đa 2 vòng sửa; độ sâu review theo rủi ro.
- **Đổi B:** plan có ma trận file và thứ tự merge; báo cáo review 3–5 KB; test tay gộp vào lần review đầu.
- **Đổi C:** đặt trần số worker nặng chạy cùng lúc trên máy.

| Chỉ số trung bình mỗi PR | Trước | Sau A | Sau B | Sau C |
|---|---|---|---|---|
| Số PR | 32 | 26 | 42 | 8 |
| Token | 16,1 triệu | 15,5 triệu | 17,9 triệu | 29,4 triệu |
| **Chi phí worker** | **5,85 USD** | **4,53 USD** | **5,24 USD** | **6,89 USD** |
| Trong đó: review | 3,67 USD | 1,96 USD | 3,07 USD | 3,60 USD |
| Số lượt sửa | 1,88 | 0,85 | 0,98 | 1,62 |
| Số lượt rebase | 0,56 | 0,19 | 0,05 | 0 |
| Phần của Opus trong chi phí | 72% | 41% | 55% | 40% |

![Biểu đồ chi phí mỗi PR trước và sau khi giảm token AI agent, tách riêng phần review](./bieu-do-chi-phi-moi-pr.svg)

Bảng này không phải thí nghiệm có đối chứng. Mỗi giai đoạn có loại PR khác nhau, và cột cuối chỉ có 8 PR trong khoảng 6 giờ, trong đó ít nhất 3 PR rủi ro cao. Đừng đọc nó thành "đổi C làm đắt lên"; dữ liệu chưa đủ để nói vậy.

## Cách 1: Giảm chi phí bằng cách chọn model theo từng bước

Đây là thay đổi có tác dụng rõ nhất. Trước đó, mỗi lần coder sửa xong, lại một phiên Opus vào kiểm tra. Nhưng câu hỏi ở bước đó rất hẹp: các lỗi đã nêu hết chưa, có sinh lỗi mới không. Sonnet trả lời được.

Sau khi đổi, token mỗi PR chỉ giảm nhẹ, còn **chi phí worker giảm khoảng 23%**. Tiền giảm vì token chuyển từ model đắt sang model rẻ, và vì số lượt sửa giảm hơn một nửa.

So hai PR rủi ro cao có cỡ gần nhau, cùng dự án:

- **Trước:** 1 lần review và 3 lần kiểm tra lại, đều bằng Opus. Tổng 6,61 USD, riêng kiểm tra lại 3,01 USD.
- **Sau:** 1 lần review Opus, 1 lần kiểm tra lại bằng Sonnet. Tổng 4,90 USD, riêng kiểm tra lại 0,61 USD.

**Áp dụng:** giữ model mạnh ở bước lập plan và review đầu, nơi sai một lần là hỏng cả chuỗi sau. Việc có danh sách sẵn để đối chiếu thì giao model rẻ hơn. Kèm một luật dừng; không có giới hạn vòng sửa, agent có thể sửa và soát mãi.

## Cách 2: Kiểm tra theo rủi ro, không đều tay

Từ đổi A, PR được gắn nhãn rủi ro trước khi review. Trong 42 PR ở giai đoạn sau đổi B, 37 PR xác định được nhãn, với chi phí trung bình:

| Mức rủi ro | Số PR | Chi phí worker mỗi PR |
|---|---|---|
| Thấp (tài liệu, cấu hình, giao diện chỉ hiển thị) | 6 | 2,46 USD |
| Vừa | 10 | 5,34 USD |
| Cao (bảo mật, xoá hoặc ghi đè dữ liệu) | 21 | 6,05 USD |

PR rủi ro thấp tốn khoảng 40% so với PR rủi ro cao. Có thể một phần vì chúng nhỏ hơn, nhưng chúng cũng không phải dựng lab (môi trường thử cách ly) hay chạy tấn công thử. Trước đó, mọi PR đều bị kiểm như nhau.

**Áp dụng:** ghi mức rủi ro ngay trong plan, kèm danh sách kiểm tra của từng mức. Đừng cắt ở mức cao. Lý do nằm ở bài [bảo mật AI agent trên máy thật](/posts/bao-mat-ai-agent-may-that/): một script tạo dữ liệu giả từng chạy nhầm trên máy thật và ghi đè cấu hình git.

## Cách 3: Cắt phần làm lại, như rebase và báo cáo dài

Hai thứ này không tạo ra giá trị nào nhưng vẫn tốn token:

- **Rebase dây chuyền.** Nhiều PR chạy song song cùng sửa một file, PR này merge thì PR kia xung đột. Số lượt rebase mỗi PR giảm từ 0,56 xuống 0,19 sau đổi A, rồi còn **0,05** khi plan có thêm ma trận file và thứ tự merge.
- **Báo cáo review dài.** Người viết tốn token đầu ra, loại đắt nhất, rồi coder phải đọc lại. Qua hai lần đổi quy trình, độ dài trung vị giảm từ 18,6 KB xuống **4,0 KB** nhờ một khuôn cố định: kết luận, bảng lỗi, cách tái hiện, đường dẫn tới bằng chứng.

Nhưng đổi B cũng làm một khoản **tăng**. Lần review đầu đắt lên từ 1,68 USD tới 2,49 USD mỗi PR vì có thêm test tay. Tính tổng, chi phí mỗi PR sau B cao hơn sau A.

Mình vẫn giữ test tay, vì nó bắt được lỗi mà test tự động bỏ sót. Đây là khoản mình chủ động trả để mua chất lượng, không phải lãng phí.

## Khoản chi bị bỏ quên: agent điều phối

Khi nói tới tiết kiệm, mình chỉ nghĩ tới worker. Số đo cho thấy hai chat điều phối, javis và richard, tốn khoảng **259 USD trên tổng 1.023 USD, tức 25%**. Khoảng 99% token của javis là đọc cache.

Agent điều phối sống lâu, nên ngữ cảnh của nó phình ra. Có ngày chat chính trung bình 618 nghìn token, đỉnh 857 nghìn. Với ngữ cảnh khoảng 420–770 nghìn token, mỗi lượt của chat này tốn trung bình 0,12–0,17 USD, phần lớn là tiền đọc lại lịch sử.

Chỗ phí nhất là **nhịp kiểm tra định kỳ**. Cứ khoảng 4 giờ, một lịch tự động đánh thức agent trong một phiên có ngữ cảnh trung bình 664 nghìn token để xem có gì mới. Trong chưa đầy 35 giờ, khoản này tốn **23,8 USD**.

**Áp dụng:**

- Dùng sự kiện thay cho kiểm tra định kỳ: worker xong thì báo, không hỏi thăm.
- Lịch nào bắt buộc phải có thì chạy trong phiên mới, ngắn.
- Không dán log dài vào chat điều phối; chỉ đưa đường dẫn.

### Phiên mới hay phiên cũ?

Mình cũng thử cho mỗi PR một phiên review mới, thay vì dùng lại phiên cũ "vì nó đã hiểu dự án". Phiên dùng lại tốn trung bình **1,07 USD** mỗi lượt kiểm tra lại, phiên mới tốn **0,89 USD**. Khoản này nhỏ, vì chỉ 13 trên 66 lượt trước đó là dùng lại, nhưng mình không thấy phiên mới bỏ sót lỗi vì thiếu bối cảnh.

Phần thất bại là luật thứ hai: agent điều phối phải tự mở chat mới khi ngữ cảnh lớn. Khi đo lại, số lần nó làm vậy là **0**, kể cả khi ngữ cảnh chạm 966 nghìn token. Luật ghi "khi thấy lớn" là quá mơ hồ. Bài học: ngưỡng phải là con số, và nên có thứ gì đó ngoài agent kiểm tra nó.

## Khi công cụ giảm token AI agent làm bạn tốn hơn

Hai thử nghiệm dưới đây cùng một ý tưởng, cho agent một bản đồ để khỏi đọc nhiều, nhưng kết quả ngược nhau.

**Thử 1: đồ thị code (19/12), thất bại.** Mình cài một công cụ mã nguồn mở dựng đồ thị cho mã nguồn, được quảng cáo giảm token nhiều chục lần. Mình hỏi 5 câu về cấu trúc của một repo cỡ vừa, có và không có công cụ. Cả hai đều đúng 5/5, nhưng khi có công cụ:

- chi phí **tăng 23%**, thời gian tăng 44%;
- mỗi phiên cõng thêm khoảng 756 token hướng dẫn cố định;
- agent vẫn tự tìm và đọc file để xác nhận, nên đồ thị thành việc **thêm vào** chứ không thay thế.

Mình đã gỡ.

**Thử 2: tìm trước khi đọc (23/12), thành công.** Với [wiki cá nhân trong Obsidian](/posts/bo-nao-thu-2-obsidian-ai/), agent vốn đọc cả trang mục lục rồi mới mở từng trang. Mình thay bằng một lệnh tìm trả về vài đoạn trích đã xếp hạng. Trên 6 câu hỏi thật, cả hai cách đều đúng 6/6, còn token đầu vào **giảm 42%** (từ 874 nghìn xuống 507 nghìn), chi phí giảm 21%, thời gian giảm 26%.

Theo mình, khác biệt nằm ở chỗ lệnh tìm **thay thế** một bước tốn kém, còn đồ thị chỉ thêm một bước nữa. Cả hai thử nghiệm đều nhỏ, mỗi câu chạy một lần, nên hãy xem đây là chiều hướng, không phải con số chính xác.

Nghiên cứu lớn hơn cũng cho thấy điều tương tự. Với hơn 20.000 lượt chạy, một nhóm tác giả thấy việc nhồi sẵn mã nguồn liên quan giúp agent bớt lệnh đọc và tìm, nhưng chi phí tăng 33–42% khi token đọc cache có giá bằng một phần mười. Cũng với mức giá cache đó, xoá bớt kết quả cũ khỏi ngữ cảnh còn làm chi phí tăng 38–116% ([Context Has a Price](https://arxiv.org/abs/2611.22238)). Sửa phần đầu ngữ cảnh làm hỏng cache, và ghi lại cache đắt hơn đọc nhiều lần.

:::warning
Prompt ngắn hơn không đồng nghĩa với rẻ hơn. Trước khi cài một công cụ nén ngữ cảnh, hãy chạy cùng một bộ câu hỏi có và không có nó, rồi so **chi phí** và **độ đúng**.
:::

## Chất lượng có giảm không?

Tiết kiệm chỉ có nghĩa nếu trả lời được câu này. Trong 108 PR đã đo:

- **Không PR hay issue nào phải mở lại.**
- Lỗi lọt qua review, phát hiện sau khi merge: 2 lỗi ở giai đoạn trước, khoảng 3–4 lỗi ở các giai đoạn sau với số PR nhiều hơn gấp đôi. Agent đo xếp tất cả vào loại nhẹ, như test chập chờn hay chữ bị cắt trên giao diện.
- Review vẫn chặn được lỗi nặng trước khi merge. Ở đợt đo tiếp theo (ngoài 108 PR này), nó còn chặn một PR xoá sạch 11 bài test của một phần việc trước.

Giới hạn: việc xếp một lỗi vào PR gốc nào là do agent đánh giá, và "không mở lại" không chứng minh là không còn lỗi. Mình coi đây là dấu hiệu tốt, chưa phải bằng chứng chắc chắn.

## Tự đo token Claude Code trên máy bạn

Claude Code lưu nhật ký phiên dưới dạng JSONL (mỗi dòng một bản ghi JSON) trong `~/.claude/projects`. Mỗi tin nhắn của model có phần `usage` ghi đủ bốn loại token. Đoạn dưới cộng chi phí theo model, là bản rút gọn của cách mình dùng:

```python
import json, pathlib

# USD / 1 triệu token: vào, ra, ghi cache 5 phút, ghi cache 1 giờ, đọc cache
GIA = {
    "claude-opus-5-5": (4, 20, 5, 8, 0.2),
    "claude-sonnet-5-5": (2, 10, 2.5, 4, 0.1),
}

tin = {}
for f in pathlib.Path.home().glob(".claude/projects/**/*.jsonl"):
    for dong in f.open(encoding="utf-8", errors="ignore"):
        try:
            m = json.loads(dong).get("message") or {}
            u = m["usage"]
        except (ValueError, KeyError, TypeError, AttributeError):
            continue
        cu = tin.get(m.get("id"))
        # Một tin nhắn bị ghi nhiều lần khi streaming: giữ bản đầy đủ nhất
        if cu is None or u.get("output_tokens", 0) >= cu[1].get("output_tokens", 0):
            tin[m.get("id")] = (m.get("model"), u)

tong = {}
for model, u in tin.values():
    if model not in GIA:
        continue
    vao, ra, ghi5, ghi1h, doc = GIA[model]
    c = u.get("cache_creation") or {}
    usd = (u.get("input_tokens", 0) * vao + u.get("output_tokens", 0) * ra
           + c.get("ephemeral_5m_input_tokens", 0) * ghi5
           + c.get("ephemeral_1h_input_tokens", 0) * ghi1h
           + u.get("cache_read_input_tokens", 0) * doc) / 1e6
    tong[model] = tong.get(model, 0) + usd

for model, usd in tong.items():
    print(f"{model}: {usd:.2f} USD (ước tính theo giá API)")
```

Chỗ dễ sai nhất là **đếm trùng**: một tin nhắn xuất hiện nhiều dòng với cùng `id`. Không gộp lại thì con số bị thổi phồng. Nhớ thêm model bạn dùng vào bảng giá, vì model không có trong bảng sẽ bị bỏ qua.

## Thứ tự nên làm nếu bạn mới bắt đầu

1. **Đo trước**, tách theo model và theo loại việc.
2. Chuyển việc có danh sách đối chiếu sẵn sang model rẻ hơn.
3. Đặt giới hạn số vòng sửa.
4. Chia mức kiểm tra theo rủi ro.
5. Xem lại các phiên sống lâu và lịch chạy định kỳ.
6. Sau cùng mới thử công cụ nén hay đồ thị, và đo có/không có nó.

Tài liệu của Claude Code cũng khuyên theo hướng này: dùng `/clear` khi chuyển sang việc không liên quan, đẩy việc in nhiều log sang agent phụ, giữ file `CLAUDE.md` dưới 200 dòng ([quản lý chi phí Claude Code](https://code.claude.com/docs/en/costs)).

## Câu hỏi thường gặp

### Vì sao AI agent tốn nhiều token hơn chat thường?
Vì mỗi lần agent gọi công cụ, toàn bộ ngữ cảnh trước đó được gửi lại cho model. Một việc vài chục lệnh sẽ đọc lại lịch sử vài chục lần. Trong số đo của mình, 97–98% token là đọc lại từ cache, dù phần này chỉ chiếm 36–48% chi phí.

### Nên dùng Opus hay Sonnet để tiết kiệm?
Dùng cả hai theo từng bước. Opus cho lập plan và review lần đầu, nơi cần phán đoán. Sonnet cho code theo plan rõ và kiểm tra lại danh sách lỗi. Cách chia này, cùng luật dừng và mức kiểm tra theo rủi ro, hạ chi phí worker mỗi PR của mình khoảng 23% ở giai đoạn đầu.

### Có nên dùng /clear thường xuyên không?
Nên, khi chuyển sang việc không liên quan. Còn đang giữa một việc thì cân nhắc: xoá ngữ cảnh có thể khiến agent phải đọc lại file và ghi lại cache, vốn đắt hơn đọc cache nhiều lần. Trước khi xoá, hãy ghi trạng thái công việc ra file để phiên mới đọc tiếp.

### Prompt caching có tự giảm chi phí không?
Có, Claude Code dùng sẵn cache. Với Opus 5.5 và Sonnet 5.5, đọc cache chỉ bằng 5% giá đầu vào thường. Nhưng ghi cache loại một giờ đắt gấp đôi đầu vào thường, nên việc sửa phần đầu ngữ cảnh hay mở quá nhiều phiên ngắn vẫn có giá của nó.

## Kết

Sau 108 PR, cách **giảm token AI agent** của mình gói lại trong ba ý:

1. **Đo bằng tiền, theo từng bước.** Tổng token gần như không nói lên điều gì.
2. **Đặt model mạnh ở chỗ cần phán đoán, cắt việc làm lại ở mọi chỗ khác.**
3. **Nghi ngờ mọi công cụ hứa tiết kiệm**, kể cả luật do chính mình đặt ra, cho tới khi có số đo.

Bạn thử chạy đoạn script ở trên rồi xem model nào chiếm phần lớn chi phí, và ghi lại con số đó để so sau mỗi lần đổi quy trình. Nếu muốn dựng cả quy trình, đọc tiếp [quy trình code nhiều AI agent](/posts/quy-trinh-code-nhieu-ai-agent/) hoặc câu chuyện [công ty một người với AI agent](/posts/cong-ty-mot-nguoi-ai-agent/).
