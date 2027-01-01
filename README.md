# Dat's Blog

[![Astro](https://img.shields.io/badge/Astro-BC52EE?logo=astro&logoColor=white)](https://astro.build)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare%20Workers-F38020?logo=cloudflare&logoColor=white)](https://workers.cloudflare.com)
[![MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.webp">
  <img src="docs/images/home-light.webp" alt="Trang chủ Dat's Blog: lời chào, thẻ giới thiệu và số liệu nhanh" width="100%">
</picture>

Blog cá nhân của Ngô Tiến Đạt, viết bằng tiếng Việt: [blog.datnt.work](https://blog.datnt.work). Nội dung gồm bài viết dài (Blog), ghi chú ngắn (Notes), menu Courses dẫn sang khoá học ở [pioneer.io.vn](https://pioneer.io.vn/), và trang giới thiệu các dự án (Projects).

Xây trên [Astro](https://astro.build), fork từ theme [Astro Cactus](https://github.com/chrismwilliams/astro-theme-cactus) và đã chỉnh sửa nhiều.

## Giao diện

<table>
  <tr>
    <td width="40%"><img src="docs/images/post-light.webp" alt="Trang một bài viết: tiêu đề, mục lục, reaction và ảnh bìa"></td>
    <td width="40%"><img src="docs/images/notes-light.webp" alt="Trang Notes: danh sách ghi chú ngắn"></td>
    <td width="20%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/images/mobile-dark.webp">
        <img src="docs/images/mobile-light.webp" alt="Trang chủ trên điện thoại">
      </picture>
    </td>
  </tr>
</table>

Ảnh chụp từ [blog.datnt.work](https://blog.datnt.work); ảnh nằm trong `docs/images/`.

## Tính năng

- Bài viết và ghi chú bằng Markdown/MDX, có tag, phân trang, ghim bài nổi bật ở trang chủ
- Khoá học đã chuyển sang [pioneer.io.vn](https://pioneer.io.vn/); URL `/courses/...` cũ chuyển hướng 301 (`public/_redirects`)
- Menu: Home, Blog, Courses, Notes, Projects, Tags (`src/site.config.ts`)
- Dark/Light mode, Tailwind v4, tối ưu SEO (sitemap, `robots.txt`, web manifest, structured data)
- RSS riêng cho bài viết (`/rss.xml`) và ghi chú (`/notes/rss.xml`)
- Tìm kiếm tĩnh bằng [Pagefind](https://pagefind.app) (chỉ dùng được sau khi build)
- Ảnh Open Graph tự tạo bằng Satori, hoặc chỉ định tay bằng `ogImage`
- Ảnh bìa cho bài (`coverImage`), mục lục, thời gian đọc
- Khối cảnh báo (admonition), thẻ GitHub, code block bằng [Expressive Code](https://expressive-code.com)
- Webmentions, form đăng ký newsletter (Buttondown)
- Phần chạy trên Cloudflare Worker (`functions/`): tóm tắt bài bằng AI, reaction, quiz, và CMS tại `/admin` (xem [docs/CMS.md](docs/CMS.md))

## Yêu cầu

- Node.js 22 (xem `.nvmrc`)
- [pnpm](https://pnpm.io) 10 (`packageManager` trong `package.json`)

## Chạy local

```bash
pnpm install
pnpm dev
```

Mở địa chỉ Astro in ra terminal (mặc định `http://localhost:4321`).

| Lệnh | Tác dụng |
| :-- | :-- |
| `pnpm dev` | Chạy dev server (`pnpm start` tương đương) |
| `pnpm build` | Build site tĩnh vào `./dist/`, sau đó tự chạy `pagefind --site dist` để tạo index tìm kiếm |
| `pnpm preview` | Xem thử bản build |
| `pnpm check` | `astro check` và `biome check` |
| `pnpm test` | Test logic tiến độ khoá học |
| `pnpm test:dist` | Kiểm tra chuyển hướng khoá học trong `dist/` (chạy sau `pnpm build`) |
| `pnpm lint` | `biome check --write` |
| `pnpm format` | `prettier -w .` |

Biến môi trường tuỳ chọn cho Webmentions: xem `.example.env` (`WEBMENTION_API_KEY`, `WEBMENTION_URL`, `WEBMENTION_PINGBACK`).

## Cấu trúc thư mục

```text
content/
  courses/      khoá học, mỗi khoá một thư mục
  posts/        bài viết (.md/.mdx), mỗi bài một thư mục kèm ảnh
  notes/        ghi chú (.md/.mdx)
docs/CMS.md     tài liệu CMS /admin
functions/      Cloudflare Worker: /api/* và /api/admin/*
public/         icon.svg, social-card-1200x630.png (ảnh chia sẻ mặc định, 1200x630; social-card.png giữ cho link cũ), images/
src/
  components/   component Astro
  data/         dữ liệu trang chủ, projects
  layouts/      Base, BlogPost, Admin
  pages/        route: posts, courses, notes, tags, projects, admin, og-image, rss
  plugins/      plugin Markdown (admonition, thẻ GitHub...)
  site.config.ts  cấu hình site và menu
  content.config.ts  schema frontmatter
astro.config.ts, wrangler.json
```

## Thêm bài viết

Tạo `content/posts/<slug>/index.md` (tên thư mục là URL của bài), ảnh đặt cạnh file:

```md
---
title: "Tiêu đề bài (tối đa 60 ký tự)"
description: "Mô tả ngắn cho SEO."
publishDate: 2026-12-23
tags: [ai-agent, ghi-chu]
draft: false
coverImage:
  src: "./cover.png"
  alt: "Mô tả ảnh bìa"
---

Nội dung bài viết...
```

Bắt buộc: `title`, `description`, `publishDate`. Tuỳ chọn: `updatedDate`, `tags` (tự đưa về chữ thường và bỏ trùng), `coverImage`, `ogImage`, `draft` (mặc định `false`; `true` thì bài bị ẩn), `pinned` (mặc định `false`; bài ghim đầu tiên được dùng làm bài nổi bật ở trang chủ). Schema đầy đủ ở `src/content.config.ts`.

## Thêm ghi chú

Tạo `content/notes/<slug>.md`:

```md
---
title: "Tiêu đề ghi chú"
description: "Mô tả (không bắt buộc)"
publishDate: "2026-12-23T09:00:00Z"
---

Nội dung ghi chú...
```

`title` và `publishDate` là bắt buộc; `publishDate` phải đúng định dạng ISO 8601 có múi giờ (như ví dụ trên).

## Thêm khoá học

Tạo thư mục `content/courses/<slug-khoá>/`, không cần sửa code. CMS `/admin` chưa sửa được khoá học, sửa qua git.

- `index.md`: thông tin khoá (`title`, `description`, `publishDate`, `outcomes`, `prerequisites`; tuỳ chọn `cover`, `notice`, `free`, `draft`).
- `01-<slug-bài>.mdx`, `02-...`: mỗi bài một file. URL bỏ số đầu. `order` phải là dãy 1..n. Bài chưa viết chỉ cần `title`, `order`, `lab`, `draft: true` và hiện chữ "sắp có".
- Bài đã đăng (`draft: false`) cần thêm `description`, `publishDate`, `checkedDate`, `sources`.
- Trong bài dùng được `<EdgeFlow />`, `<Practice kind="local|vendor">` và `<Quiz />` mà không cần import.

Đừng đổi slug bài sau khi đăng: tiến độ và quiz của người học lưu theo slug.

## Deploy

Site build tĩnh ra `./dist` và chạy trên Cloudflare Workers ([`wrangler.json`](wrangler.json): assets từ `./dist`, Worker ở `functions/api/summarize.ts`). Cloudflare tự build lại khi có commit mới trên `main`. Workflow CI (`.github/workflows/ci.yml`) chạy `astro check`, test và `build` cho push và PR vào `main` (phiên bản pnpm lấy từ `packageManager` trong `package.json`). Cách thiết lập CMS và biến môi trường của Worker nằm trong [docs/CMS.md](docs/CMS.md).

## Ghi công và giấy phép

Dựa trên [Astro Cactus](https://github.com/chrismwilliams/astro-theme-cactus) của Chris Williams, vốn lấy cảm hứng từ [Hexo Theme Cactus](https://github.com/probberechts/hexo-theme-cactus). Phát hành theo giấy phép MIT, xem [LICENSE](LICENSE).
