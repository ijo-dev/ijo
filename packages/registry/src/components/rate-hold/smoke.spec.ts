import { expect, test } from "@playwright/test";

/** Smoke test: the component page renders, previews and keeps its controls honest. */
test.describe("rate-hold", () => {
  test("says how much less they get, and asks before sending it", async ({ page }) => {
    await page.goto("/library/rate-hold");
    const preview = page.getByTestId("preview-stage");
    const hold = preview.locator("[data-slot='rate-hold']");
    const amount = hold.locator("[data-slot='rate-hold-amount'] > span").first();
    await expect(amount).toHaveText("₦362,976");
    await expect(hold.getByRole("status")).toBeEmpty();
    await expect(preview.getByRole("button", { name: "Send", exact: true })).toBeVisible();

    await preview.getByRole("button", { name: "Move the rate" }).click();
    await expect(hold).toHaveAttribute("data-state", "less");
    await expect(hold.getByRole("status")).toHaveText("The rate moved. They get ₦3,120 less.");
    await expect(amount).toHaveText("₦359,856");

    await expect(preview.getByRole("button", { name: "Send anyway" })).toBeVisible();

    // It went back up, so there is nothing to ask twice about.
    await preview.getByRole("button", { name: "Move the rate" }).click();
    await expect(hold.getByRole("status")).toHaveText("The rate moved. They get ₦1,860 more.");
    await preview.getByRole("button", { name: "Send", exact: true }).click();
    await expect(preview).toContainText("Sent. They get ₦361,716.");
  });

  test("a tab that was asleep doesn't keep an old rate", async ({ page }) => {
    await page.clock.install();
    await page.goto("/library/rate-hold");
    const hold = page.getByTestId("preview-stage").locator("[data-slot='rate-hold']");
    await expect(hold.getByRole("timer")).toHaveText(/0:(20|1\d)/);

    // Asleep: the clock moves, no timer fires. Then you look at it again.
    await page.evaluate(() => {
      const later = Date.now() + 60_000;
      Date.now = () => later;
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(hold).toHaveAttribute("data-state", "asking");
    await expect(hold.getByRole("timer")).toHaveText("0:00");
    await expect(page.getByTestId("preview-stage").getByRole("button", { name: "Send" })).toBeDisabled();
  });

  test("moving a control updates the generated snippet", async ({ page }) => {
    await page.goto("/library/rate-hold");
    await page.getByLabel("Duration", { exact: true }).fill("1.2");
    await expect(page.getByTestId("code-block")).toContainText("duration={1.2}");
  });

  test("reduced motion still leaves the content usable", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/library/rate-hold");
    const preview = page.getByTestId("preview-stage");
    await preview.getByRole("button", { name: "Move the rate" }).click();
    await expect(preview).toContainText("They get ₦3,120 less");
    await context.close();
  });
});
