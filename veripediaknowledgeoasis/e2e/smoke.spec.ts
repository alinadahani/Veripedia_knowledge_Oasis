import { expect, test, type Page } from "@playwright/test";

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
}

/** The main heading must be readable, not squeezed out by side panels. */
async function expectReadableHeading(page: Page) {
  const h1 = page.locator("h1").first();
  await expect(h1).toBeVisible();
  const box = await h1.boundingBox();
  expect(box!.width).toBeGreaterThan(250);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test("landing page renders and links into the Oasis", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("./");
  await expect(page.locator("h1")).toContainText("Turn hard questions");
  await expectReadableHeading(page);
  await page.getByRole("link", { name: "Enter the Oasis" }).click();
  await expect(page).toHaveURL(/\/vko\/browse\/?$/);
  expect(errors).toEqual([]);
});

test("browse lists all 50 questions and search filters them", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("browse/");
  await expectReadableHeading(page);
  const links = page.locator('a[href*="/oasis/q"]');
  await expect(links).toHaveCount(50);

  const search = page.getByPlaceholder(/Search all 50 questions/);
  await search.fill("governance");
  const shown = await links.count();
  expect(shown).toBeGreaterThan(0);
  expect(shown).toBeLessThan(50);

  await search.fill("zzz-no-such-term");
  await expect(links).toHaveCount(0);
  await expect(page.getByText(/No questions match/)).toBeVisible();
  expect(errors).toEqual([]);
});

test("question page shows the answer without raw citation markers", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("oasis/q7/");
  await expectReadableHeading(page);
  await expect(page.getByText("SHORT ANSWER")).toBeVisible();

  const body = await page.locator("main, body").first().innerText();
  expect(body).not.toMatch(/\[\^?\d+\]/);

  await page.getByRole("button", { name: /Sources for this answer/ }).click();
  const sourceLinks = page.locator('a[target="_blank"][href^="https://"]');
  await expect(sourceLinks.first()).toBeVisible();
  expect(await sourceLinks.count()).toBe(4); // q7 lists 4 sources
  expect(errors).toEqual([]);
});

test("unknown question id returns the 404 page", async ({ page }) => {
  const res = await page.goto("oasis/q999/");
  expect(res?.status()).toBe(404);
});

test("/oasis/ forwards to browse", async ({ page }) => {
  await page.goto("oasis/");
  await expect(page).toHaveURL(/\/vko\/browse\/$/);
});

test("no status text implies a live agent or chat", async ({ page }) => {
  await page.goto("oasis/q1/");
  const text = await page.locator("body").innerText();
  for (const phrase of ["Listening", "Online ·", "Sources reviewed", "100%"]) {
    expect(text).not.toContain(phrase);
  }
});

test("every internal link and asset stays under /vko/", async ({ page }) => {
  const errors = trackErrors(page);
  const failed: string[] = [];
  page.on("response", (r) => r.status() >= 400 && failed.push(`${r.status()} ${r.url()}`));
  for (const path of ["./", "browse/", "oasis/q1/"]) {
    await page.goto(path);
    const refs = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("a[href], link[href], script[src]")]
        .map((el) => el.getAttribute("href") ?? el.getAttribute("src") ?? "")
        .filter((u) => u.startsWith("/"))
    );
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) expect(ref, `${path} -> ${ref}`).toMatch(/^\/vko(\/|$)/);
  }
  expect(failed).toEqual([]);
  expect(errors).toEqual([]);
});

test("/vko without a trailing slash reaches the landing page", async ({ page }) => {
  await page.goto("/vko");
  await expect(page).toHaveURL(/\/vko\/$/);
  await expect(page.locator("h1")).toContainText("Turn hard questions");
});

test("question links from browse open the right page", async ({ page }) => {
  await page.goto("browse/");
  await page.locator('a[href*="/oasis/q7"]').click();
  await expect(page).toHaveURL(/\/vko\/oasis\/q7\/$/);
  await expect(page.locator("h1")).toContainText("Limited Partners");
});
