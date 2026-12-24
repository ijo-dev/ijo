import { expect, test } from "@playwright/test";

/** Smoke test: the component page renders, previews and keeps its controls honest. */
test.describe("number-roller", () => {
  test("rolls to the new number", async ({ page }) => {
    await page.goto("/library/number-roller");

    const preview = page.getByTestId("preview-stage");
    const roller = preview.locator("[data-slot='number-roller']");
    await expect(roller).toBeVisible();
    await preview.getByRole("button", { name: "Sell ₦48,500" }).click();
    // The real number, read once.
    await expect(roller.getByText("₦996,800")).toBeAttached();

    // The last reel that is not zero lands on 8: its strip has moved up eight tenths.
    const reel = roller.locator("[data-slot='number-roller-reel']").nth(3);
    await expect
      .poll(() =>
        reel.evaluate((el) =>
          Math.round((new DOMMatrix(getComputedStyle(el).transform).f / el.clientHeight) * -10),
        ),
      )
      .toBe(8);
  });

  test("moving a control updates the generated snippet", async ({ page }) => {
    await page.goto("/library/number-roller");

    await page.getByLabel("Duration", { exact: true }).fill("1.5");

    await expect(page.getByTestId("code-block")).toContainText("duration={1.5}");
  });

  test("reduced motion still leaves the content usable", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/library/number-roller");

    const preview = page.getByTestId("preview-stage");
    await preview.getByRole("button", { name: "Sell ₦7,200" }).click();
    await expect(
      preview.locator("[data-slot='number-roller']").getByText("₦955,500"),
    ).toBeAttached();
    await context.close();
  });
});
