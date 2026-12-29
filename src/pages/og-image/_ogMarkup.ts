import { html } from "satori-html";
import { siteConfig } from "@/site.config";

// OG image markup, use https://og-playground.vercel.app/ to design your own.
// Posts keep the original layout; a `label` (note, khoá học, bài 1) adds a small pill next to the date.
// (satori-html escapes interpolated strings, so the pill needs its own template.)
export const ogMarkup = (title: string, pubDate: string, label?: string) =>
	label
		? html`<div tw="flex flex-col w-full h-full bg-[#1d1f21] text-[#c9cacc]">
				<div tw="flex flex-col flex-1 w-full p-10 justify-center">
					<div tw="flex items-center mb-6">
						<p tw="text-2xl m-0">${pubDate}</p>
						<p tw="text-xl m-0 ml-5 px-4 py-1 text-[#2bbc89] border-2 border-[#2bbc89] rounded-lg font-bold">${label}</p>
					</div>
					<h1 tw="text-6xl font-bold leading-snug text-white" style="word-break: break-word">${title}</h1>
				</div>
				<div tw="flex items-center justify-between w-full p-10 border-t-2 border-[#2bbc89] text-white">
					<p tw="text-2xl ml-3 font-semibold">${siteConfig.title}</p>
					<p>by ${siteConfig.author}</p>
				</div>
			</div>`
		: html`<div tw="flex flex-col w-full h-full bg-[#1d1f21] text-[#c9cacc]">
				<div tw="flex flex-col flex-1 w-full p-10 justify-center">
					<p tw="text-2xl mb-6">${pubDate}</p>
					<h1 tw="text-6xl font-bold leading-snug text-white">${title}</h1>
				</div>
				<div tw="flex items-center justify-between w-full p-10 border-t-2 border-[#2bbc89] text-white">
					<p tw="text-2xl ml-3 font-semibold">${siteConfig.title}</p>
					<p>by ${siteConfig.author}</p>
				</div>
			</div>`;
