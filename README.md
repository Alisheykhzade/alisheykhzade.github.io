# Ali Sheykhzade — Product Design Portfolio

Persian/English portfolio with 29 projects, categorized galleries, project details and full-resolution image viewing. Real design exports retain their original proportions. Inferred roles and publication statuses are explicitly marked **Incomplete**; they are not verified project outcomes.

Website: https://alisheykhzade.github.io/

## Development

Use Node.js 22:

```sh
npm ci
npm run dev
```

## Publication

The current site is served from the `gh-pages` branch. Application source is on `main`; only the reviewed contents of `dist/client` are published. Local QA, source archives and backup files are excluded from this repository. Deployment preserves the original sample-work files.

A build/test/deploy workflow is prepared locally. Enabling automatic deployment on pushes to `main` requires authorizing the GitHub CLI workflow scope and committing that workflow. Until then, a source-only push does not rebuild the live site.

```sh
npm run build:pages
npm run test:sites
npm run test:pages
```

The Pages build sets the public canonical URL, sharing metadata, robots file and sitemap. Ordinary `npm run build` keeps local-preview indexing disabled and also produces the existing Sites worker package.

For a future custom domain, configure and verify its DNS and the Pages custom-domain setting, set the repository Actions variable `SITE_URL` to its HTTPS root URL and redeploy. Root-site asset paths do not require a project-prefix base.

Portfolio artwork, design exports and résumé belong to their respective owners. This public repository does not grant a reuse license for sample-work assets.
