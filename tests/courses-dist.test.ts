// Đọc dist/ nên chỉ chạy sau `pnpm build`.
// Khoá học đã chuyển sang pioneer.io.vn: blog chỉ còn chuyển hướng và link trỏ sang đó.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { gunzipSync } from "node:zlib";

const COURSE = "akamai-waf-ddos";
const TARGET = "https://pioneer.io.vn";
const slugs = readdirSync(`content/courses/${COURSE}`)
	.filter((f) => /^\d+-.*\.mdx?$/.test(f))
	.map((f) => f.replace(/^\d+-|\.mdx?$/g, ""));

const read = (path: string) => readFileSync(`dist/${path}`, "utf8");

test("chuyển hướng 301 một bước cho mọi URL khoá học, có và không có / cuối", () => {
	const pages: [string, string][] = [
		["/courses", `${TARGET}/`],
		...[`/courses/${COURSE}`, ...slugs.map((s) => `/courses/${COURSE}/${s}`)].map(
			(path): [string, string] => [path, `${TARGET}${path}/`],
		),
	];
	const expected = pages.flatMap(([from, to]) => [`${from} ${to} 301`, `${from}/ ${to} 301`]);
	const actual = read("_redirects")
		.split("\n")
		.filter((line) => line && !line.startsWith("#"));
	assert.equal(slugs.length, 10);
	assert.deepEqual(actual.sort(), expected.sort());
});

test("không còn dựng trang khoá học và ảnh chia sẻ của khoá", () => {
	assert.ok(!existsSync(`dist/courses/${COURSE}`));
	assert.ok(!existsSync("dist/og-course"));
});

test("sitemap, RSS và chỉ mục tìm kiếm không còn URL khoá học", () => {
	const sitemaps = readdirSync("dist").filter((f) => /^sitemap.*\.xml$/.test(f));
	assert.ok(sitemaps.length > 0, "không thấy file sitemap nào trong dist");
	for (const file of sitemaps) {
		assert.ok(!/\/courses(\/|<)/.test(read(file)), file);
	}
	for (const file of ["rss.xml", "notes/rss.xml"]) {
		assert.ok(!read(file).includes("/courses"), file);
	}
	const fragments = readdirSync("dist/pagefind/fragment");
	assert.ok(fragments.length > 0);
	for (const file of fragments) {
		const text = gunzipSync(readFileSync(`dist/pagefind/fragment/${file}`)).toString("utf8");
		assert.ok(!/"url":"\/courses(\/|")/.test(text), file);
	}
});

test("menu trỏ thẳng sang pioneer, không file HTML nào còn link /courses", () => {
	const html = read("index.html");
	assert.match(html, new RegExp(`href="${TARGET}/"[^>]*>\\s*courses\\s*</a>`));
	// courses/index.html vẫn được dựng nhưng bị 301 trong _redirects che, không ai thấy.
	const pages = (readdirSync("dist", { recursive: true }) as string[]).filter(
		(f) => f.endsWith(".html") && f !== "courses/index.html",
	);
	assert.ok(pages.length > 0);
	for (const file of pages) {
		const text = read(file);
		assert.ok(!/href="\/courses/.test(text), `${file}: link tương đối /courses`);
		assert.ok(
			!/https?:\/\/blog\.datnt\.work\/courses/.test(text),
			`${file}: link tuyệt đối /courses`,
		);
	}
});
