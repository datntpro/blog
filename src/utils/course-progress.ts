// Hàm thuần, không import gì: để `node --test` chạy thẳng.
export const COURSE_KEY = "reader:courses";
export type CourseProgress = Record<string, string[]>;

export function parseProgress(raw: string | null): CourseProgress {
	try {
		const value: unknown = JSON.parse(raw ?? "{}");
		if (!value || typeof value !== "object" || Array.isArray(value)) return {};
		return Object.fromEntries(
			Object.entries(value)
				.filter((e): e is [string, unknown[]] => Array.isArray(e[1]))
				.map(([k, list]) => [k, list.filter((s): s is string => typeof s === "string")]),
		);
	} catch {
		return {};
	}
}

export function toggleLesson(all: CourseProgress, course: string, lesson: string): CourseProgress {
	const done = all[course] ?? [];
	const next = done.includes(lesson) ? done.filter((s) => s !== lesson) : [...done, lesson];
	return { ...all, [course]: next };
}

/** `published`: slug các bài đã đăng, theo thứ tự. Slug lạ trong `done` bị bỏ qua. */
export function summarize(published: string[], done: string[]) {
	const seen = new Set(done);
	const doneCount = published.filter((s) => seen.has(s)).length;
	const next = published.find((s) => !seen.has(s)) ?? null;
	return {
		done: doneCount,
		finished: published.length > 0 && next === null,
		next,
		total: published.length,
	};
}
