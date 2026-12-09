import { expect, test } from "@playwright/test";

test.describe("Grey Container visual regression", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3000/components/grey-container");
  });

  test("should match visual snapshot in default state", async ({ page }) => {
    const greyContainer = page.locator(".grey-container");
    await expect(greyContainer).toBeVisible();
    await expect(greyContainer).toHaveScreenshot("grey-container-default.png");
  });

  test("should match visual snapshot - full page", async ({ page }) => {
    await expect(page).toHaveScreenshot("grey-container-fullpage.png", {
      fullPage: true,
    });
  });

  test("should match visual snapshot at small screen size", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    const greyContainer = page.locator(".grey-container");
    await expect(greyContainer).toBeVisible();
    await expect(greyContainer).toHaveScreenshot(
      "grey-container-small-screen.png",
    );
  });
});

test.describe("Grey Container functional", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3000/components/grey-container");
  });

  test("should render the heading", async ({ page }) => {
    const heading = page.locator(".grey-container h2");
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText("Finish what you wanted to do");
    await expect(heading).toHaveClass(/govuk-heading-m/);
  });

  test("should render the body text", async ({ page }) => {
    const text = page.locator(".grey-container p.govuk-body");
    await expect(text).toBeVisible();
    await expect(text).toHaveText(
      "You must continue to the service for the next steps.",
    );
  });

  test("should render the button with correct text and attributes", async ({
    page,
  }) => {
    const button = page.locator(".grey-container a.govuk-button");
    await expect(button).toBeVisible();
    await expect(button).toHaveText("Continue to the service");
    await expect(button).toHaveAttribute("role", "button");
    await expect(button).toHaveAttribute("data-module", "govuk-button");
  });

  test("should have grey background colour", async ({ page }) => {
    const greyContainer = page.locator(".grey-container");
    const bgColour = await greyContainer.evaluate(
      (el) => getComputedStyle(el).backgroundColor,
    );
    // black-tint-95 = #f3f3f3 → rgb(243, 243, 243)
    expect(bgColour).toBe("rgb(243, 243, 243)");
  });
});
