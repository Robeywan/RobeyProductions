import { readdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const origin = "https://robeyproductions.com";
const indexPath = "/content-index.html";
const publicRoutes = ["/", indexPath, "/install.html"];
const accessibilityTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function pageMetadata(page) {
  const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  expect(data["@context"]).toBe("https://schema.org");
  expect(data["@graph"]).toContainEqual(expect.objectContaining({
    "@type": "WebSite",
    "@id": `${origin}/#website`,
    url: `${origin}/`,
    name: "Robey Productions"
  }));
  return data["@graph"].find(node => ["WebPage", "CollectionPage"].includes(node["@type"]));
}

test.describe("Public HTML with JavaScript disabled", () => {
  test.use({ javaScriptEnabled: false });

  test("the collection, guide links, citations, and install instructions are readable", async ({ page }) => {
    await page.goto("/");
    const homeGuides = await page.locator(".site-card").evaluateAll(cards => cards.map(card => ({
      title: card.querySelector("h3").innerText.replace(/\s+/g, " ").trim(),
      description: card.querySelector(".card-description").textContent.trim(),
      href: card.href,
      anchor: card.closest("li").id
    })));
    expect(homeGuides.length).toBeGreaterThan(0);
    expect(new Set(homeGuides.map(guide => guide.anchor)).size).toBe(homeGuides.length);

    for (const [guideId, title, domain] of [
      ["american-military-record", "The American Military Record", "AmericanMilitaryRecord.com"],
      ["american-political-history", "American Political History", "AmericanPoliticalHistory.com"],
      ["religion-of-america", "American Religious History", "AmericanReligiousHistory.com"],
      ["equality-and-liberty", "Equality and Liberty", "equalityandliberty.com"]
    ]) {
      const card = page.locator(`#${guideId}`).getByRole("link");
      await expect(card.getByRole("heading", { name: title, exact: true })).toBeVisible();
      await expect(card).toHaveAttribute("href", `https://${domain.toLowerCase()}/`);
      await expect(card.locator(".domain")).toHaveText(domain);
    }

    await page.getByRole("link", { name: "Content index", exact: true }).click();
    await expect(page).toHaveURL(indexPath);
    const indexGuides = page.locator("#study-guides > ul > li");
    await expect(indexGuides).toHaveCount(homeGuides.length);
    for (const guide of homeGuides) {
      expect(guide.anchor).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(guide.href).toMatch(/^https:\/\//);
      const entry = page.locator(`#guide-${guide.anchor}`);
      await expect(entry.getByRole("link", { name: guide.title, exact: true })).toHaveAttribute("href", guide.href);
      await expect(entry.getByText(guide.description, { exact: true })).toBeVisible();
      await expect(entry.getByRole("link", { name: `View ${guide.title} in the collection` })).toHaveAttribute("href", `/#${guide.anchor}`);
      for (const reference of await entry.locator('a[href^="#source-"]').all()) {
        await expect(page.locator(await reference.getAttribute("href"))).toBeVisible();
      }
      expect(await entry.locator('a[href^="#source-"]').count()).toBeGreaterThan(0);
    }

    const douglass = page.locator("#source-frederick-douglass");
    await expect(douglass.getByRole("heading")).toHaveText("Frederick Douglass");
    await expect(douglass).toContainText("April 26, 1870");
    await expect(douglass).toContainText("LC-DIG-ppmsca-69249");
    await expect(douglass.getByRole("link", { name: "Original source for Frederick Douglass" })).toHaveAttribute("href", "https://www.loc.gov/item/2004671911/");
    const credits = await page.locator('#image-sources li a[href^="https://"]').evaluateAll(links => links.map(link => link.href));
    expect(credits.length).toBe(await page.locator("#image-sources li").count());
    expect(credits.every(href => href.startsWith("https://"))).toBe(true);

    await page.getByRole("link", { name: "Install Robey Productions" }).click();
    await expect(page).toHaveURL("/install.html");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Install Robey Productions");
    await expect(page.getByText("iPhone or iPad", { exact: true })).toBeVisible();
    await expect(page.getByText("Android", { exact: true })).toBeVisible();
    await expect(page.getByText("Chrome or Edge on a computer", { exact: true })).toBeVisible();
    await expect(page.getByText("Safari on a Mac", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Content index" })).toBeVisible();
  });

  test("George's contact links are readable and keyboard operable at desktop and phone widths", async ({ page }) => {
    const profiles = [
      ["TikTok @robeywan700", "https://www.tiktok.com/@robeywan700"],
      ["Instagram @robeyproductions", "https://www.instagram.com/robeyproductions/"],
      ["X @GeorgeDRobey", "https://x.com/GeorgeDRobey"],
      ["YouTube @robeyproductions", "https://www.youtube.com/@robeyproductions"]
    ];
    const youtube = profiles.at(-1)[1];
    await page.route(youtube, route => route.fulfill({ status: 200, body: "" }));

    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const contact = page.getByRole("banner").getByRole("navigation", { name: "If you want to contact George" });
      await expect(contact.getByRole("link")).toHaveCount(profiles.length);
      await page.getByRole("link", { name: "Install app", exact: true }).focus();

      for (const [name, url] of profiles) {
        const link = contact.getByRole("link", { name, exact: true });
        await expect(link).toHaveAttribute("href", url);
        const bounds = await link.boundingBox();
        expect(bounds.width).toBeGreaterThanOrEqual(24);
        expect(bounds.height).toBeGreaterThanOrEqual(44);
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
        await page.keyboard.press("Tab");
        await expect(link).toBeFocused();
        await expect(link).toHaveCSS("outline-style", "solid");
      }

      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(youtube);
    }
  });
});

for (const route of publicRoutes) {
  test(`semantic structure and axe checks on ${route}`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("main")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    const headingLevels = await page.getByRole("heading").evaluateAll(
      headings => headings.map(heading => Number(heading.tagName.slice(1)))
    );
    expect(headingLevels[0]).toBe(1);
    expect(headingLevels.slice(1).every((level, index) => level <= headingLevels[index] + 1)).toBe(true);

    const { violations } = await new AxeBuilder({ page }).withTags(accessibilityTags).analyze();
    expect(violations, violations.map(violation => violation.description).join("\n")).toEqual([]);
  });
}

test("keyboard users can skip to the collection and open the image credits", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(".site-card").first()).toBeFocused();

  const summary = page.locator("#image-credits summary");
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#image-credits")).toHaveAttribute("open", "");
  await expect(page.locator("#image-credits").getByRole("link", { name: "Frederick Douglass" })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.locator("#image-credits")).not.toHaveAttribute("open", "");
});

test("the family tree has a keyboard-operable study site card and a direct index link", async ({ page }) => {
  const destination = "https://pfingsten-family-tree.george-robey.chatgpt.site/";
  await page.route(destination, route => route.fulfill({ status: 200, body: "" }));
  await page.goto("/#pfingsten-family-tree");
  const card = page.locator("#pfingsten-family-tree").getByRole("link", { name: /The Pfingsten Family Tree/ });
  await expect(card).toHaveAttribute("href", destination);
  await expect(card.getByText("ChatGPT study site", { exact: true })).toBeVisible();
  await page.locator(".site-list > li:has(+ #pfingsten-family-tree) .site-card").focus();
  await page.keyboard.press("Tab");
  await expect(card).toBeFocused();
  await expect(card).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(destination);

  await page.goto(`${indexPath}#guide-pfingsten-family-tree`);
  const indexEntry = page.locator("#guide-pfingsten-family-tree");
  await expect(indexEntry.getByRole("link", { name: "The Pfingsten Family Tree", exact: true })).toHaveAttribute("href", destination);
  await expect(indexEntry.getByRole("link", { name: "Pfingsten Family Library illustration", exact: true })).toHaveAttribute("href", "#source-library-illustration");
});

test("sitemap, robots, and the HTML index list the canonical public pages", async ({ page, request }) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(sitemap.headers()["content-type"]).toContain("xml");
  await page.goto(indexPath);
  const xml = await page.evaluate(source => {
    const doc = new DOMParser().parseFromString(source, "application/xml");
    return {
      namespace: doc.documentElement.namespaceURI,
      errors: doc.querySelectorAll("parsererror").length,
      links: [...doc.getElementsByTagName("loc")].map(node => node.textContent)
    };
  }, await sitemap.text());
  expect(xml.errors).toBe(0);
  expect(xml.namespace).toBe("http://www.sitemaps.org/schemas/sitemap/0.9");

  const indexLocations = await page.locator("#site-pages li a").evaluateAll(links =>
    links.map(link => link.getAttribute("href"))
  );
  const files = await readdir("_site", { recursive: true });
  const builtPages = files.filter(file => file.endsWith(".html")).map(file =>
    `/${file.replaceAll("\\", "/").replace(/(^|\/)index\.html$/, "$1")}`
  );
  expect(indexLocations).toEqual(expect.arrayContaining(publicRoutes));
  expect(new Set(indexLocations).size).toBe(indexLocations.length);
  expect([...indexLocations].sort()).toEqual(builtPages.sort());
  expect([...xml.links].sort()).toEqual(indexLocations.map(route => `${origin}${route}`).sort());

  for (const path of indexLocations) {
    await page.goto(path);
    const canonical = `${origin}${path}`;
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
    expect(await pageMetadata(page)).toMatchObject({
      url: canonical,
      name: await page.title(),
      description: await page.locator('meta[name="description"]').getAttribute("content")
    });
  }
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain(`Sitemap: ${origin}/sitemap.xml`);
  expect(files).not.toContain("AGENTS.md");
  expect(files).not.toContain("Gemfile");
});

test("structured guide and image data match visible content and working image files", async ({ page, request }) => {
  await page.goto(indexPath);
  const index = await pageMetadata(page);
  expect(index["@type"]).toBe("CollectionPage");
  expect(index.mainEntity["@type"]).toBe("ItemList");
  const entries = await page.locator("#study-guides > ul > li").evaluateAll(guides => guides.map(guide => ({
    name: guide.querySelector("h3").textContent.trim(),
    description: guide.querySelector("p").textContent.trim(),
    url: guide.querySelector("h3 a").href
  })));
  expect(index.mainEntity.itemListElement).toHaveLength(entries.length);
  for (const [position, entry] of entries.entries()) {
    expect(index.mainEntity.itemListElement[position]).toMatchObject({
      "@type": "ListItem",
      position: position + 1,
      item: entry
    });
  }

  await expect(page.locator("#image-sources li")).toHaveCount(index.hasPart.length);
  for (const image of index.hasPart) {
    expect(image["@type"]).toBe("ImageObject");
    const credit = page.locator(`#${new URL(image["@id"]).hash.slice(1)}`);
    await expect(credit.getByRole("heading")).toHaveText(image.name);
    await expect(credit.getByText(image.creditText, { exact: true })).toBeVisible();
    await expect(credit.getByRole("link", { name: `Original source for ${image.name}` })).toHaveAttribute("href", image.isBasedOn);
    if (image.identifier) await expect(credit).toContainText(image.identifier);
    const asset = new URL(image.contentUrl);
    expect(asset.origin).toBe(origin);
    await expect(credit.getByRole("link", { name: `View image of ${image.name}` })).toHaveAttribute("href", asset.pathname);
    const response = await request.head(asset.pathname);
    expect(response.ok()).toBe(true);
    expect(response.headers()["content-type"]).toMatch(/^image\//);
  }

  await page.goto("/");
  const home = await pageMetadata(page);
  expect(home.mainEntity).toEqual(index.mainEntity);
});

test("the collection keeps its desktop and phone card layouts", async ({ page }) => {
  for (const [width, columns] of [[1280, 3], [390, 1]]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const layout = await page.locator(".site-list").evaluate(list => ({
      columns: getComputedStyle(list).gridTemplateColumns.split(" ").length,
      pageWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth
    }));
    expect(layout.columns).toBe(columns);
    expect(layout.pageWidth).toBeLessThanOrEqual(layout.viewportWidth);
  }
});

test("image source links keep 24-pixel touch targets when they wrap on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${indexPath}#guide-american-political-history`);
  const guide = page.locator("#guide-american-political-history");

  for (const name of ["George Washington", "Abraham Lincoln"]) {
    const link = guide.getByRole("link", { name, exact: true });
    await expect(link).toBeVisible();
    const { width, height } = await link.boundingBox();
    expect(width).toBeGreaterThanOrEqual(24);
    expect(height).toBeGreaterThanOrEqual(24);
  }
});

test("the install prompt can be operated with a keyboard", async ({ page }) => {
  await page.goto("/install.html");
  await page.evaluate(() => {
    const prompt = new Event("beforeinstallprompt", { cancelable: true });
    prompt.prompt = () => {
      document.body.dataset.promptInvoked = "true";
      return Promise.resolve();
    };
    window.dispatchEvent(prompt);
  });
  const install = page.getByRole("button", { name: "Install app" });
  await expect(install).toBeVisible();
  await install.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("body")).toHaveAttribute("data-prompt-invoked", "true");
  await page.evaluate(() => window.dispatchEvent(new Event("appinstalled")));
  await expect(page.getByRole("status")).toHaveText("Robey Productions is installed.");
});

test("the content index and install page work from the offline cache", async ({ page, context }) => {
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  await page.getByRole("link", { name: "Content index", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Content index");
  await page.getByRole("link", { name: "Install Robey Productions", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Install Robey Productions");
});
