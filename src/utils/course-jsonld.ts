import { type CourseView, lessonUrl, type PublishedLesson } from "@/data/course";
import { siteConfig } from "@/site.config";

/** Dữ liệu có cấu trúc của khoá và bài. Chỉ liệt kê bài đã đăng, không có trường không có dữ liệu thật. */

const abs = (path: string, site: URL) => new URL(path, site).href;

function breadcrumb(items: [name: string, path: string][], site: URL) {
	return {
		"@type": "BreadcrumbList",
		itemListElement: items.map(([name, path], i) => ({
			"@type": "ListItem",
			item: abs(path, site),
			name,
			position: i + 1,
		})),
	};
}

const crumbs = (view: CourseView): [string, string][] => [
	["Home", "/"],
	["Courses", "/courses/"],
	[view.course.data.title, `/courses/${view.slug}/`],
];

export function courseJsonLd(view: CourseView, site: URL): Record<string, unknown>[] {
	const { data } = view.course;
	const url = abs(`/courses/${view.slug}/`, site);
	const person = { "@id": abs("/#person", site) };
	return [
		{
			"@id": `${url}#course`,
			"@type": "Course",
			author: person,
			datePublished: data.publishDate.toISOString(),
			description: data.description,
			hasPart: view.published.map((l) => ({
				"@type": "LearningResource",
				name: l.data.title,
				url: abs(lessonUrl(l), site),
			})),
			inLanguage: siteConfig.lang,
			isAccessibleForFree: data.free,
			name: data.title,
			provider: person,
			url,
		},
		breadcrumb(crumbs(view), site),
	];
}

export function lessonJsonLd(
	view: CourseView,
	lesson: PublishedLesson,
	site: URL,
): Record<string, unknown>[] {
	const { data } = lesson;
	const url = abs(lessonUrl(lesson), site);
	return [
		{
			"@type": "LearningResource",
			author: { "@id": abs("/#person", site) },
			datePublished: data.publishDate.toISOString(),
			...(data.updatedDate && { dateModified: data.updatedDate.toISOString() }),
			description: data.description,
			inLanguage: siteConfig.lang,
			isAccessibleForFree: view.course.data.free,
			isPartOf: { "@id": `${abs(`/courses/${view.slug}/`, site)}#course` },
			name: data.title,
			position: data.order,
			url,
		},
		breadcrumb([...crumbs(view), [data.title, lessonUrl(lesson)]], site),
	];
}
