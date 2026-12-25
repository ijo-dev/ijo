import { expect, test } from "@playwright/test";

/** Smoke test: the component page renders, previews and keeps its controls honest. */
test.describe("money-trail", () => {
  test("walks through sending, waiting, arriving and failing", async ({ page }) => {
    await page.goto("/library/money-trail");

    const preview = page.getByTestId("preview-stage");
    const trail = preview.locator("[data-slot='money-trail']");
    const coin = trail.locator("[data-slot='money-trail-coin']");
    const next = preview.getByRole("button", { name: /Send it|slow|arrive|fails|again/ });
    const x = async () => (await coin.boundingBox())!.x;

    await expect(trail).toBeVisible();
    const home = await x();

    await next.click(); // sent
    await next.click(); // held up
    await expect(trail).toHaveAttribute("data-status", "waiting");
    await expect.poll(x).toBeGreaterThan(home + 60);

    await next.click(); // arrived
    await expect(trail).toHaveAttribute("data-status", "arrived");
    await expect.poll(x).toBeGreaterThan(home + 120);

    await next.click(); // failed: the money is back where it started
    await expect(trail).toContainText("back with you");
    await expect.poll(async () => Math.abs((await x()) - home)).toBeLessThan(1);
  });

  test("moving a control updates the generated snippet", async ({ page }) => {
    await page.goto("/library/money-trail");
    await page.getByLabel("Duration", { exact: true }).fill("1.2");
    await expect(page.getByTestId("code-block")).toContainText("duration={1.2}");
  });

  test("reduced motion still leaves the content usable", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/library/money-trail");
    const preview = page.getByTestId("preview-stage");
    await preview.getByRole("button", { name: "Send it" }).click();
    await expect(preview).toContainText("It has left you");
    await context.close();
  });
});
