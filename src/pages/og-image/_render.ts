import satori, { type SatoriOptions } from "satori";
import sharp from "sharp";
// Roboto Mono (OFL, see roboto-mono-OFL.txt): latin + vietnamese subsets merged into one file per weight,
// because satori does not fall back between separate files of the same family.
import RobotoMonoBold from "@/assets/roboto-mono-vi-700.ttf";
import RobotoMono from "@/assets/roboto-mono-vi-400.ttf";
import { getFormattedDate } from "@/utils/date";
import { readCache, writeToCache } from "./_cacheUtil";
import { ogMarkup } from "./_ogMarkup";

const ogOptions: SatoriOptions = {
	// debug: true,
	fonts: [
		{ data: Buffer.from(RobotoMono), name: "Roboto Mono", style: "normal", weight: 400 },
		{ data: Buffer.from(RobotoMonoBold), name: "Roboto Mono", style: "normal", weight: 700 },
	],
	height: 630,
	width: 1200,
};

export type OgKind = "post" | "note" | "course";

/** Renders (or reads from cache) the 1200x630 PNG for a post, note or course page and wraps it in a Response. */
export async function ogResponse(title: string, pubDate: Date, kind: OgKind, label?: string) {
	const pill = label ?? (kind === "note" ? "note" : undefined);
	// notes and courses get their own cache key so equal titles/dates never collide
	const cacheTitle =
		kind === "note" ? `note:${title}` : kind === "course" ? `course:${pill}:${title}` : title;
	let pngBuffer = readCache(cacheTitle, pubDate);
	if (!pngBuffer) {
		console.info(`Generating new OG image for ${kind}: ${title}`);
		const date = getFormattedDate(pubDate, { month: "long", weekday: "long" });
		const svg = await satori(ogMarkup(title, date, pill), ogOptions);
		pngBuffer = await sharp(Buffer.from(svg)).png().toBuffer();
		writeToCache(cacheTitle, pubDate, pngBuffer);
	}

	return new Response(new Uint8Array(pngBuffer), {
		headers: {
			"Cache-Control": "public, max-age=31536000, immutable",
			"Content-Type": "image/png",
		},
	});
}
