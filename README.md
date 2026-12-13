# PassAid

PassAid is a static password generator. It generates passwords in the browser with Web Crypto.

Use Node.js 24 and run `npm ci` to install the build tools.

- `npm run dev` starts the development server.
- `npm run check` checks lint and formatting with Vite+ defaults. `npm run fmt` applies formatting.
- `npm run build` writes the production site to `dist/`. `npm run preview` serves that output locally.

Production uses minified HTML and fingerprinted CSS and JavaScript. The existing host can revalidate HTML using its ETag. GitHub Actions publishes `dist/` to `passaid.ir` through the shared Vite deployment workflow.

PassAid uses [Solar Linear icons by 480 Design](https://icones.js.org/collection/solar?variant=Linear), distributed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The SVGs are embedded locally and styled to match the app.
