import { getCollection } from "astro:content";
import type { APIContext, InferGetStaticPropsType } from "astro";
import { ogResponse } from "@/pages/og-image/_render";

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

// One generated 1200x630 share image per note: /og-note/<note-id>.png (new notes get one automatically).
export async function GET(context: APIContext) {
	const { pubDate, title } = context.props as Props;
	return ogResponse(title, pubDate, "note");
}

export async function getStaticPaths() {
	const notes = await getCollection("note");
	return notes.map((note) => ({
		params: { slug: note.id },
		props: { pubDate: note.data.publishDate, title: note.data.title },
	}));
}
