import { type CollectionEntry, getCollection } from "astro:content";

/** Nơi duy nhất đọc hai collection `course` và `lesson`. */
type Lesson = CollectionEntry<"lesson">;
export type PublishedLesson = Lesson & { data: Extract<Lesson["data"], { draft: false }> };
export const isPublished = (l: Lesson): l is PublishedLesson => !l.data.draft;

export interface CourseView {
	course: CollectionEntry<"course">;
	slug: string;
	/** mọi bài, theo order */
	lessons: Lesson[];
	published: PublishedLesson[];
}

export const lessonSlug = (l: Lesson) => l.id.split("/")[1] ?? "";
export const lessonUrl = (l: Lesson) => `/courses/${l.id}/`;

export async function getCourses(): Promise<CourseView[]> {
	const courses = await getCollection("course");
	const lessons = await getCollection("lesson");

	const orphan = lessons.find((l) => !courses.some((c) => l.id.startsWith(`${c.id}/`)));
	if (orphan) {
		throw new Error(`Thư mục khoá học thiếu file index.md, có bài: ${orphan.filePath}`);
	}

	const views = courses.map((course) => {
		const own = lessons
			.filter((l) => l.id.startsWith(`${course.id}/`))
			.sort((a, b) => a.data.order - b.data.order);
		own.forEach((l, i) => {
			if (l.data.order !== i + 1) {
				throw new Error(
					`Trường order bị trùng hoặc hụt: ${l.filePath} có order ${l.data.order}, cần ${i + 1}. ` +
						`Các bài của khoá: ${own.map((x) => `${x.filePath} (${x.data.order})`).join(", ")}`,
				);
			}
		});
		return { course, slug: course.id, lessons: own, published: own.filter(isPublished) };
	});

	return views
		.filter((v) => !(import.meta.env.PROD && v.course.data.draft))
		.sort(
			(a, b) =>
				b.course.data.publishDate.getTime() - a.course.data.publishDate.getTime() ||
				a.slug.localeCompare(b.slug),
		);
}
