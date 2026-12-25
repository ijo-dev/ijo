import { expect, test } from "@playwright/test";

/** Smoke test: the component page renders, previews and keeps its controls honest. */
test.describe("account-check", () => {
  test("finds the owner once every digit is in, pasted spaces and all", async ({ page }) => {
    await page.goto("/library/account-check");

    const field = page.getByTestId("preview-stage").locator("[data-slot='account-check']");
    const input = field.getByRole("textbox", { name: "Account number" });
    await input.fill("0123 456 78");
    await expect(field).toHaveAttribute("data-state", "typing");

    await input.fill("0123 456 789");
    await expect(input).toHaveValue("0123456789");
    await expect(field).toHaveAttribute("data-state", "checking");
    await expect(field.locator("[data-slot='account-check-name']")).toContainText("Chiamaka");
  });

  test("says so when nobody has the number, and ignores an old answer", async ({ page }) => {
    await page.goto("/library/account-check");

    const field = page.getByTestId("preview-stage").locator("[data-slot='account-check']");
    const input = field.getByRole("textbox", { name: "Account number" });
    await input.fill("0123456789");
    await input.fill("0123456780");
    await expect(field).toHaveAttribute("data-state", "missing");
    await expect(field).toContainText("No account has that number");
    await page.waitForTimeout(400);
    await expect(field).toHaveAttribute("data-state", "missing");
  });

  test("moving a control updates the generated snippet", async ({ page }) => {
    await page.goto("/library/account-check");
    await page.getByLabel("Duration", { exact: true }).fill("0.8");
    await expect(page.getByTestId("code-block")).toContainText("duration={0.8}");
  });

  test("reduced motion still leaves the content usable", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/library/account-check");
    const field = page.getByTestId("preview-stage").locator("[data-slot='account-check']");
    await field.getByRole("textbox").fill("0123456789");
    await expect(field).toContainText("Chiamaka");
    await context.close();
  });
});
