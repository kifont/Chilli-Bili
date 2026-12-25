import type { NextConfig } from "next";
import { PAGES_PATH } from "./lib/pages";

/** GitHub Pages отдаёт только файлы: ни сервера, ни сжатия картинок. */
const pages: NextConfig = {
  output: "export",
  basePath: PAGES_PATH,
  // checkout/index.html, а не checkout.html рядом с папкой checkout: так адрес однозначный.
  trailingSlash: true,
  // app/api/order/route.ts без сервера не соберётся, а страницы у нас все в .tsx.
  pageExtensions: ["tsx"],
  images: { loader: "custom", loaderFile: "./lib/pages-image.ts" },
};

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  ...(PAGES_PATH ? pages : {}),
};

export default nextConfig;
