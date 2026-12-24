import { expect, test } from "@playwright/test";

/** Smoke test: the component page renders, previews and keeps its controls honest. */
test.describe("sliding-tabs", () => {
  test("the marker goes to the choice", async ({ page }) => {
    await page.goto("/library/sliding-tabs");

    const preview = page.getByTestId("preview-stage");
    await expect(preview.locator("[data-slot='sliding-tabs']")).toBeVisible();
    await preview.getByRole("radio", { name: "This year" }).click();
    await expect(preview.getByText("₦212,650,000")).toBeVisible();

    const under = () =>
      preview.locator("[data-slot='sliding-tabs']").evaluate((root) => {
        const marker = root.querySelector("[data-slot='sliding-tabs-marker']")!;
        const item = root.querySelectorAll("[data-slot='sliding-tabs-item']")[2]!;
        const [a, b] = [marker.getBoundingClientRect(), item.getBoundingClientRect()];
        return Math.abs(a.left - b.left) < 1 && Math.abs(a.width - b.width) < 1;
      });
    await expect.poll(under).toBe(true);
  });

  test("the arrow keys move the choice", async ({ page }) => {
    await page.goto("/library/sliding-tabs");

    const preview = page.getByTestId("preview-stage");
    await preview.getByRole("radio", { name: "Today" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(preview.getByRole("radio", { name: "This week" })).toBeChecked();
    await expect(preview.getByText("₦5,204,000")).toBeVisible();
  });

  test("moving a control updates the generated snippet", async ({ page }) => {
    await page.goto("/library/sliding-tabs");

    await page.getByLabel("Duration", { exact: true }).fill("0.8");

    await expect(page.getByTestId("code-block")).toContainText("duration={0.8}");
  });

  test("reduced motion still leaves the content usable", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/library/sliding-tabs");

    const preview = page.getByTestId("preview-stage");
    await preview.getByRole("radio", { name: "This week" }).click();
    await expect(preview.getByText("₦5,204,000")).toBeVisible();
    await context.close();
  });
});
