/**
 * Các tuyến đọc ở trang /tags/ ("Mình đang muốn…").
 *
 * Có bài mới: thêm một chặng `{ slug, why }` vào tuyến hợp nhất, chỉ cần sửa file này.
 * `slug` là tên thư mục trong content/posts/. Slug sai hoặc bài còn `draft: true` làm build báo lỗi.
 * Tiêu đề, ảnh, ngày, số phút đọc và tag được lấy từ chính bài viết.
 */
export interface ReadingStop {
	slug: string;
	/** một câu: vì sao đọc bài này ở chặng này */
	why: string;
}

export interface ReadingPath {
	question: string;
	/** theo thứ tự đọc */
	stops: ReadingStop[];
}

export const readingPaths: ReadingPath[] = [
	{
		question: "Để AI viết code mà mình vẫn kiểm soát được",
		stops: [
			{
				slug: "quy-trinh-code-nhieu-ai-agent",
				why: "Bốn vai tách bạch, tối đa hai vòng sửa và điều kiện để agent được tự merge.",
			},
			{
				slug: "cong-ty-mot-nguoi-ai-agent",
				why: "Lùi ra một bước: quy trình đó nằm ở đâu khi có tới 5 agent cùng làm.",
			},
			{
				slug: "bao-mat-ai-agent-may-that",
				why: "Khi agent đã chạy đều, đây là những chỗ nó từng làm nhầm và cách chặn.",
			},
			{
				slug: "giam-token-ai-agent",
				why: "Quy trình đã chạy được thì đo xem nó tốn bao nhiêu, rồi cắt chỗ không làm giảm chất lượng.",
			},
		],
	},
	{
		question: "Cho agent chạy lệnh mà không hỏng máy thật",
		stops: [
			{
				slug: "bao-mat-ai-agent-may-that",
				why: "Các sự cố có thật và 7 lớp chặn sinh ra từ chúng, kèm checklist trước khi cho chạy.",
			},
			{
				slug: "vm-macos-tart-ai-agent-test-app",
				why: "Làm thật lớp số 2: dựng máy ảo sạch, mỗi lần test một bản, xong thì xoá.",
			},
		],
	},
	{
		question: "Một mình vẫn chạy được nhiều dự án",
		stops: [
			{
				slug: "cong-ty-mot-nguoi-ai-agent",
				why: "Cách chia mỗi agent một mảng, còn mình giữ phần quyết định và chịu trách nhiệm.",
			},
			{
				slug: "quy-trinh-code-nhieu-ai-agent",
				why: "Đi sâu vào phần code: ai lập kế hoạch, ai viết, ai review, khi nào dừng.",
			},
			{
				slug: "bo-nao-thu-2-obsidian-ai",
				why: "Agent hay quên. Đây là chỗ gom trí nhớ của chúng về một mối mỗi tối.",
			},
		],
	},
	{
		question: "Ghi chép xong còn tìm lại được",
		stops: [
			{
				slug: "bo-nao-thu-2-obsidian-ai",
				why: "Bạn chỉ viết nhật ký, AI lo phần dễ nản nhất: sắp xếp, nối link và soát lỗi.",
			},
			{
				slug: "cong-ty-mot-nguoi-ai-agent",
				why: "Xem kho ghi chép đó phục vụ ai: 5 agent, mỗi con một mảng việc.",
			},
		],
	},
];
