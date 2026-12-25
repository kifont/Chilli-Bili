import { PAGES_PATH } from "./pages";

/** next/image не додає basePath сам, а зменшувати картинки на GitHub Pages нема кому. */
export default function pagesImage({ src }: { src: string }) {
  return `${PAGES_PATH}${src}`;
}
