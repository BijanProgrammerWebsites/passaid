import { minify } from "html-minifier-terser";
import { defineConfig } from "vite-plus";

export default defineConfig({
  build: {
    modulePreload: { polyfill: false },
  },
  plugins: [
    {
      name: "minify-html",
      apply: "build",
      transformIndexHtml: {
        order: "post",
        handler: (html) =>
          minify(html, {
            collapseWhitespace: true,
            collapseBooleanAttributes: true,
            removeAttributeQuotes: true,
            removeOptionalTags: true,
            removeRedundantAttributes: true,
          }),
      },
    },
  ],
});
