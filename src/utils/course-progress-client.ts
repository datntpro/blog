import { COURSE_KEY, parseProgress, summarize, toggleLesson } from "./course-progress";
import { toast } from "./reader";

/** Gắn tiến độ học vào DOM. HTML tĩnh đã dùng được; đây chỉ là phần thêm khi lưu được. */

interface LessonRef {
	order: number;
	slug: string;
	title: string;
	url: string;
}

const read = () => {
	try {
		return parseProgress(localStorage.getItem(COURSE_KEY));
	} catch {
		return {};
	}
};

function render(root: HTMLElement) {
	const course = root.dataset.course ?? "";
	const lessons = JSON.parse(root.dataset.lessons ?? "[]") as LessonRef[];
	const first = lessons[0];
	if (!first) return;

	const done = read()[course] ?? [];
	const state = summarize(
		lessons.map((l) => l.slug),
		done,
	);
	const next = lessons.find((l) => l.slug === state.next);
	const all = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelectorAll<T>(sel);

	for (const el of all("[data-progress], [data-done-box]")) el.hidden = false;
	for (const el of all("[data-progress-count]")) {
		el.textContent = `đã học ${state.done}/${state.total} bài đang có`;
	}
	for (const el of all("[data-progress-bar]")) {
		el.setAttribute("aria-valuemax", String(state.total));
		el.setAttribute("aria-valuenow", String(state.done));
		const fill = el.firstElementChild as HTMLElement | null;
		if (fill) fill.style.width = `${(state.done / state.total) * 100}%`;
	}
	for (const el of all<HTMLAnchorElement>("[data-next-link]")) {
		el.href = (next ?? first).url;
		el.textContent = state.finished
			? "Xem lại từ đầu"
			: state.done === 0
				? "Bắt đầu học"
				: `Học tiếp bài ${next?.order} →`;
		el.classList.toggle("btn-primary", !state.finished);
		el.classList.toggle("btn-ghost", state.finished);
	}
	for (const el of all("[data-next-block]")) el.hidden = state.finished;
	for (const el of all("[data-next-title]")) {
		if (next) el.textContent = `${next.order}. ${next.title}`;
	}
	for (const el of all("[data-progress-note]")) {
		el.hidden = !state.finished;
		el.textContent =
			state.total < Number(root.dataset.total)
				? "Bạn đã học hết bài đang có. Bài tiếp theo sắp có."
				: "Bạn đã học xong khoá này.";
	}

	for (const item of all("[data-lesson]")) {
		const slug = item.dataset.lesson ?? "";
		const isDone = done.includes(slug);
		const isNow = !isDone && state.done > 0 && slug === state.next;
		item.classList.toggle("is-done", isDone);
		item.classList.toggle("is-now", isNow);
		const mark = item.querySelector<HTMLElement>("[data-mark]");
		if (mark) mark.textContent = isDone ? "✓" : (mark.dataset.mark ?? "");
		const label = item.querySelector<HTMLElement>("[data-state]");
		if (label) {
			label.hidden = !isDone && !isNow;
			label.textContent = isDone ? "✓ đã học" : "học tiếp ở đây";
		}
		const sr = item.querySelector<HTMLElement>("[data-sr-state]");
		if (sr) sr.textContent = isDone ? " (đã học)" : "";
	}

	// aria-label của nút cố định trong HTML; trạng thái chỉ báo qua aria-pressed
	for (const btn of all("[data-done-btn]")) {
		const isDone = done.includes(btn.dataset.doneBtn ?? "");
		btn.setAttribute("aria-pressed", String(isDone));
		btn.textContent = isDone ? "✓ Đã học" : "Đánh dấu đã học";
	}
}

export function initCourseProgress() {
	try {
		const probe = `${COURSE_KEY}:probe`;
		localStorage.setItem(probe, "1");
		localStorage.removeItem(probe);
	} catch {
		return; // không lưu được: giữ nguyên HTML tĩnh
	}

	const roots = [...document.querySelectorAll<HTMLElement>("[data-course]")];
	const renderAll = () => roots.forEach(render);

	for (const root of roots) {
		for (const btn of root.querySelectorAll<HTMLElement>("[data-done-btn]")) {
			btn.addEventListener("click", () => {
				const next = toggleLesson(read(), root.dataset.course ?? "", btn.dataset.doneBtn ?? "");
				try {
					localStorage.setItem(COURSE_KEY, JSON.stringify(next));
				} catch {
					toast("Không lưu được tiến độ", "error");
					return;
				}
				renderAll();
			});
		}
	}

	renderAll();
	window.addEventListener("storage", renderAll);
	window.addEventListener("pageshow", (e) => {
		if (e.persisted) renderAll();
	});
	// speculation rules có thể dựng sẵn trang trước khi tiến độ đổi
	document.addEventListener("prerenderingchange", renderAll);
}
