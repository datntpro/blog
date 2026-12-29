import assert from "node:assert/strict";
import { test } from "node:test";
import { parseProgress, summarize, toggleLesson } from "../src/utils/course-progress.ts";

test("parseProgress bỏ dữ liệu hỏng", () => {
	for (const raw of [null, "{hỏng", "[1,2]", "5", "null", '"chuỗi"']) {
		assert.deepEqual(parseProgress(raw), {}, String(raw));
	}
	assert.deepEqual(parseProgress('{"a":"x","b":{},"c":["1",2,null,"3"]}'), { c: ["1", "3"] });
});

test("toggleLesson thêm và bỏ, không sửa object gốc hay khoá khác", () => {
	const start = { khac: ["x"] };
	const added = toggleLesson(start, "k", "bai-1");
	assert.deepEqual(added, { khac: ["x"], k: ["bai-1"] });
	assert.deepEqual(toggleLesson(added, "k", "bai-1"), { khac: ["x"], k: [] });
	assert.deepEqual(start, { khac: ["x"] });
	assert.deepEqual(added.k, ["bai-1"]);
});

test("summarize", () => {
	assert.deepEqual(summarize([], []), { done: 0, finished: false, next: null, total: 0 });
	assert.deepEqual(summarize(["1"], []), { done: 0, finished: false, next: "1", total: 1 });
	assert.deepEqual(summarize(["1"], ["1"]), { done: 1, finished: true, next: null, total: 1 });
	assert.equal(summarize(["1", "2", "3"], ["2"]).next, "1");
	assert.equal(summarize(["1"], ["la"]).done, 0);
	assert.deepEqual(summarize(["1", "2"], ["1"]), { done: 1, finished: false, next: "2", total: 2 });
});
