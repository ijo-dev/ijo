import { expect, test } from "@playwright/test";

/** Smoke test: the component page renders, previews and keeps its controls honest. */
test.describe("hold-to-confirm", () => {
  test("confirms only when it is held long enough", async ({ page }) => {
    await page.goto("/library/hold-to-confirm");

    const preview = page.getByTestId("preview-stage");
    const button = preview.locator("[data-slot='hold-to-confirm']");
    await expect(button).toBeVisible();

    // Let go early: nothing is sent.
    await button.click({ delay: 200 });
    await expect(button).toContainText("Hold to send");

    // Hold it: sent.
    await button.click({ delay: 1600 });
    await expect(button).toContainText("Sent");
  });

  test("holding a key works too", async ({ page }) => {
    await page.goto("/library/hold-to-confirm");

    const button = page.getByTestId("preview-stage").locator("[data-slot='hold-to-confirm']");
    await button.focus();
    await page.keyboard.down("Enter");
    await expect(button).toContainText("Sent", { timeout: 4000 });
    await page.keyboard.up("Enter");
  });

  test("moving a control updates the generated snippet", async ({ page }) => {
    await page.goto("/library/hold-to-confirm");

    await page.getByLabel("Duration", { exact: true }).fill("2");

    await expect(page.getByTestId("code-block")).toContainText("duration={2}");
  });

  test("reduced motion still leaves the content usable", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/library/hold-to-confirm");

    const button = page.getByTestId("preview-stage").locator("[data-slot='hold-to-confirm']");
    await button.click({ delay: 1600 });
    await expect(button).toContainText("Sent");
    await context.close();
  });
});
