# Robey Productions

A public hub for history study guides. GitHub Pages builds the site with Jekyll and serves static HTML, inline CSS, and local image assets.

## GitHub Pages

Deploy from the `main` branch with the repository root (`/`) as the publishing folder. Keep `index.html`, `assets/`, `CNAME`, and `_config.yml` at that root. The custom domain is `robeyproductions.com`. GitHub Pages renders the content index, sitemap, and structured data on each build.

## Editing

Edit `_data/guides.yml` to add or update a collection card. Its identifier is used in permanent links on the home page and in the content index. The same data supplies both pages and their JSON-LD. Edit `index.html` to change the home page layout or inline styles. Add or replace optimized images in `assets/` and record their credits in `_data/image_credits.yml`. Preserve accessible labels and descriptions.

Give new public HTML pages descriptive titles, descriptions, and permanent URLs. Set `site_index: true` in their front matter to include them in the content index and sitemap.

## Image provenance

The page image credits identify the archival images and their source collections. Detailed metadata is in `assets/image-sources.json`. Generated decorative background provenance is in `assets/generated-backgrounds.json`. Keep those records and the visible credits current when changing images.

## Preview and automated checks

Use Ruby 3.3, Bundler, and Node.js. Run `bundle install` and `bundle exec jekyll serve` for a local preview. To verify the generated site, run:

```sh
bundle exec jekyll build
npm ci
npx playwright install chromium
npm test
```

The browser tests check accessibility, keyboard navigation, HTML with JavaScript disabled, canonical URLs, sitemap and index coverage, structured data, citations, and offline navigation.
