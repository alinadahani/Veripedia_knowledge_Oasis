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
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("Turn hard questions");
  await expectReadableHeading(page);
  await page.getByRole("link", { name: "Enter the Oasis" }).click();
  await expect(page).toHaveURL(/\/browse\/?$/);
  expect(errors).toEqual([]);
});

test("browse lists all 50 questions and search filters them", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/browse");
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
  await page.goto("/oasis/q7");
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
  const res = await page.goto("/oasis/q999");
  expect(res?.status()).toBe(404);
});

test("/oasis forwards to browse", async ({ page }) => {
  await page.goto("/oasis");
  await expect(page).toHaveURL(/\/browse\/?$/);
});

test("no stale demo chrome remains on the console rail", async ({ page }) => {
  await page.goto("/oasis/q1");
  const text = await page.locator("body").innerText();
  // These were hardcoded fake "live process" numbers in the original prototype
  // port; the console rail no longer claims a running task or review tally.
  for (const phrase of ["Sources reviewed", "100%"]) {
    expect(text).not.toContain(phrase);
  }
});

test("asking the concierge a matched question answers in chat, then navigates to its Oasis page on request", async ({
  page,
}, testInfo) => {
  // The concierge panel is desktop-only (`hidden lg:flex`).
  testInfo.skip(testInfo.project.name === "phone", "concierge panel is hidden below the lg breakpoint");

  const errors = trackErrors(page);
  // Stub the API so this doesn't depend on a live OPENAI_API_KEY — it only
  // proves the client reads the match header and offers the full page, not
  // that the model picks the right id.
  await page.route("**/api/concierge", (route) =>
    route.fulfill({
      status: 200,
      contentType: "text/plain; charset=utf-8",
      headers: { "X-Oasis-Match-Id": "q5" },
      body: 'Most teams see early signal within two quarters.\n\nThat\'s the short version — there\'s a complete write-up waiting for you in the Oasis, with the bigger picture, pros & cons, and sources: "What should I realistically expect in terms of ROI timeline from AI investments at a portco?".',
    })
  );

  await page.goto("/");
  await page.getByPlaceholder("Ask the concierge…").fill("what's a realistic AI ROI timeline?");
  await page.getByRole("button", { name: "↑" }).click();

  // The reply lands in chat without leaving the page — no forced navigation.
  await expect(page.getByText("Most teams see early signal within two quarters.")).toBeVisible();
  await expect(page).toHaveURL("/");

  // Only clicking the offered link actually navigates — the chat up to that
  // point (the user's question and the short answer) survives it.
  await page.getByRole("button", { name: "Open the full Oasis page →" }).click();
  await expect(page).toHaveURL(/\/oasis\/q5\/?$/);
  await expect(page.getByText("SHORT ANSWER")).toBeVisible();
  await expect(page.getByText("what's a realistic AI ROI timeline?")).toBeVisible();
  await expect(page.getByText("Most teams see early signal within two quarters.")).toBeVisible();
  expect(errors).toEqual([]);
});

test("an out-of-context answer is flagged uncurated, then curated via the expert panel", async ({
  page,
}, testInfo) => {
  testInfo.skip(testInfo.project.name === "phone", "concierge panel is hidden below the lg breakpoint");

  const question = "Can Veripedia predict next week's lottery numbers?";
  // No X-Oasis-Match-Id header — this is the generative path, not a Knowledge
  // Oasis match, so the client should flag it uncurated instead of navigating.
  await page.route("**/api/concierge", (route) =>
    route.fulfill({
      status: 200,
      contentType: "text/plain; charset=utf-8",
      body: "Not something the Oasis tracks — I can't predict lottery numbers.",
    })
  );

  await page.goto("/");
  await page.getByPlaceholder("Ask the concierge…").fill(question);
  await page.getByRole("button", { name: "↑" }).click();

  await expect(page.getByText("Uncurated · pending expert review")).toBeVisible();

  await page.goto("/experts");
  const pendingCard = page.getByText(question).locator("..").locator("..");
  await expect(pendingCard.getByText("Uncurated · pending expert review")).toBeVisible();
  await pendingCard.getByRole("button", { name: "Mark as curated" }).click();
  await expect(pendingCard.getByText("Curated · verified")).toBeVisible();

  await page.goto("/my-questions");
  const row = page.getByText(question).locator("..").locator("..");
  await expect(row.getByText("Curated · verified")).toBeVisible();
  await row.getByRole("button", { name: "View report" }).click();
  const report = page.locator("pre");
  await expect(report).toContainText("Concitor Expert Panel");
  await expect(report).toContainText(question);
});
