// Đọc dist/ nên chỉ chạy sau `pnpm build`.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const COURSE = "akamai-waf-ddos";
const source = `content/courses/${COURSE}`;
const lessons = readdirSync(source)
	.filter((f) => /^\d+-.*\.mdx?$/.test(f))
	.map((f) => ({
		slug: f.replace(/^\d+-|\.mdx?$/g, ""),
		draft: /^draft: true$/m.test(readFileSync(`${source}/${f}`, "utf8")),
	}));
const published = lessons.filter((l) => !l.draft).map((l) => l.slug);
const drafts = lessons.filter((l) => l.draft).map((l) => l.slug);

const read = (path: string) => readFileSync(`dist/${path}`, "utf8");
const coursePage = () => read(`courses/${COURSE}/index.html`);
const lessonPage = () => read(`courses/${COURSE}/akamai-dung-o-dau/index.html`);

test("có trang danh sách, trang khoá, trang bài 1", () => {
	assert.ok(existsSync("dist/courses/index.html"));
	assert.ok(coursePage().length > 0);
	assert.ok(lessonPage().length > 0);
});

test("chỉ bài đã đăng có trang", () => {
	const dirs = readdirSync(`dist/courses/${COURSE}`, { withFileTypes: true })
		.filter((e) => e.isDirectory())
		.map((e) => e.name);
	assert.deepEqual(dirs.sort(), [...published].sort());
});

test("sitemap có trang khoá học, không có bài nháp; RSS giữ nguyên, không có khoá học", () => {
	const sitemap = read("sitemap-0.xml");
	const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
		(m) => new URL(m[1] ?? "").pathname,
	);
	assert.equal(paths.filter((p) => p === "/courses/").length, 1);

	const isDraft = (file: string) => /^draft: true$/m.test(readFileSync(file, "utf8"));
	for (const entry of readdirSync("content/courses", { withFileTypes: true })) {
		if (!entry.isDirectory()) continue;
		const dir = `content/courses/${entry.name}`;
		const files = readdirSync(dir).filter((f) => /^\d+-.*\.mdx?$/.test(f));
		// khoá nháp không được dựng ở production
		const expected = isDraft(`${dir}/index.md`)
			? []
			: [
					`/courses/${entry.name}/`,
					...files
						.filter((f) => !isDraft(`${dir}/${f}`))
						.map((f) => `/courses/${entry.name}/${f.replace(/^\d+-|\.mdx?$/g, "")}/`),
				];
		const actual = paths.filter((p) => p.startsWith(`/courses/${entry.name}/`));
		assert.deepEqual(actual.sort(), expected.sort(), entry.name);
	}
	assert.ok(!read("rss.xml").includes("courses/"));
});

test("trang khoá đánh dấu bài sắp có, không link tới bài nháp", () => {
	const html = coursePage();
	assert.equal([...html.matchAll(/data-lesson="|class="co-stop is-soon"/g)].length, lessons.length);
	assert.equal([...html.matchAll(/<small[^>]*data-soon/g)].length, drafts.length);
	for (const slug of drafts) assert.ok(!new RegExp(`href="[^"]*${slug}`).test(html), slug);
});

test("JSON-LD hợp lệ và không bịa đánh giá", () => {
	const json = coursePage().match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1];
	assert.ok(json);
	const graph = (JSON.parse(json) as { "@graph": { "@type": string }[] })["@graph"];
	assert.ok(graph.some((n) => n["@type"] === "Course"));
	for (const key of ["aggregateRating", "review", "offers"]) {
		assert.ok(!json.includes(`"${key}"`), key);
	}
});

test("có canonical, description, og:image và file ảnh", () => {
	for (const [html, image] of [
		[coursePage(), `og-course/${COURSE}.png`],
		[lessonPage(), `og-course/${COURSE}/akamai-dung-o-dau.png`],
	] as const) {
		assert.match(html, /<link href="[^"]+" rel="canonical"/);
		assert.match(html, /<meta content="[^"]+" name="description"/);
		assert.ok(html.includes(`/${image}" property="og:image"`), image);
		assert.ok(existsSync(`dist/${image}`), image);
	}
});
