import type { APIContext, InferGetStaticPropsType } from "astro";
import { getCourses } from "@/data/course";
import { ogResponse } from "@/pages/og-image/_render";

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

// Ảnh chia sẻ 1200x630 cho khoá (/og-course/<khoá>.png) và bài đã đăng (/og-course/<khoá>/<bài>.png).
export async function GET(context: APIContext) {
	const { label, pubDate, title } = context.props as Props;
	return ogResponse(title, pubDate, "course", label);
}

export async function getStaticPaths() {
	const courses = await getCourses();
	return courses.flatMap(({ course, slug, published }) => [
		{
			params: { slug },
			props: {
				label: "khoá học",
				pubDate: course.data.updatedDate ?? course.data.publishDate,
				title: course.data.title,
			},
		},
		...published.map((l) => ({
			params: { slug: l.id },
			props: {
				label: `bài ${l.data.order}`,
				pubDate: l.data.updatedDate ?? l.data.publishDate,
				title: l.data.title,
			},
		})),
	]);
}
