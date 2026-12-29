import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

function removeDupsAndLowerCase(array: string[]) {
	return [...new Set(array.map((str) => str.toLowerCase()))];
}

const titleSchema = z.string().max(60);

const baseSchema = z.object({
	title: titleSchema,
});

const post = defineCollection({
	loader: glob({ base: "./content/posts", pattern: "**/*.{md,mdx}" }),
	schema: ({ image }) =>
		baseSchema.extend({
			description: z.string(),
			coverImage: z
				.object({
					alt: z.string(),
					src: image(),
				})
				.optional(),
			draft: z.boolean().default(false),
			ogImage: z.string().optional(),
			tags: z.array(z.string()).default([]).transform(removeDupsAndLowerCase),
			publishDate: z
				.string()
				.or(z.date())
				.transform((val) => new Date(val)),
			updatedDate: z
				.string()
				.optional()
				.transform((str) => (str ? new Date(str) : undefined)),
			pinned: z.boolean().default(false),
		}),
});

const note = defineCollection({
	loader: glob({ base: "./content/notes", pattern: "**/*.{md,mdx}" }),
	schema: baseSchema.extend({
		description: z.string().optional(),
		publishDate: z.iso
			.datetime({ offset: true }) // Ensures ISO 8601 format with offsets allowed (e.g. "2024-01-01T00:00:00Z" and "2024-01-01T00:00:00+02:00")
			.transform((val) => new Date(val)),
	}),
});

const tag = defineCollection({
	loader: glob({ base: "./content/tags", pattern: "**/*.{md,mdx}" }),
	schema: z.object({
		title: titleSchema.optional(),
		description: z.string().optional(),
	}),
});

const course = defineCollection({
	// chỉ index.md; bài học dùng mẫu riêng bên dưới, không cần mẫu phủ định
	loader: glob({ base: "./content/courses", pattern: "*/index.md" }),
	schema: z.object({
		title: titleSchema,
		description: z.string().max(160),
		draft: z.boolean().default(false),
		free: z.boolean().default(true),
		publishDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		/** bìa vẽ bằng HTML; bỏ trống thì hiện nhãn chữ */
		cover: z
			.object({ line1: z.string(), line2: z.string(), steps: z.array(z.string()).max(3) })
			.optional(),
		outcomes: z.array(z.string()).min(1),
		prerequisites: z.array(z.string()).min(1),
		/** ghi chú cuối trang khoá, ví dụ "Khoá không chính thức" */
		notice: z.object({ title: z.string(), text: z.string() }).optional(),
	}),
});

const lessonBase = z.object({
	title: z.string().max(80),
	order: z.number().int().min(1),
	lab: z.string(),
});

const lesson = defineCollection({
	loader: glob({
		base: "./content/courses",
		// "khoa/01-ten-bai.mdx" -> "khoa/ten-bai"
		generateId: ({ entry }) => entry.replace(/\.mdx?$/, "").replace(/\/\d+-/, "/"),
		pattern: "*/[0-9]*-*.{md,mdx}",
	}),
	schema: z.discriminatedUnion("draft", [
		lessonBase.extend({ draft: z.literal(true) }),
		lessonBase.extend({
			draft: z.literal(false),
			description: z.string().max(160),
			publishDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			/** ngày gần nhất chạy lại lab và mở lại nguồn */
			checkedDate: z.coerce.date(),
			sources: z
				.array(z.object({ title: z.string(), url: z.url(), note: z.string().optional() }))
				.min(1),
		}),
	]),
});

export const collections = { course, lesson, note, post, tag };
