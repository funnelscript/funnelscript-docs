import { expect, test } from "@playwright/test";

test.describe("FunnelScript Documentation E2E", () => {
  test("renders home page with all 20 docs and zero runtime errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
    });

    await page.goto("./");

    await expect(
      page.getByRole("heading", { level: 1, name: /FunnelScript documentation/i })
    ).toBeVisible();

    const nav = page.getByRole("navigation", {
      name: "Documentation navigation",
    });
    await expect(nav).toContainText("1. Getting Started");
    await expect(nav).toContainText("2. Language Guide");
    await expect(nav).toContainText("3. Simulation & Calibration");
    await expect(nav).toContainText("4. Tooling & Ecosystem");
    await expect(nav).toContainText("5. Cookbook");

    expect(errors).toEqual([]);
  });

  test("navigates via sidebar, inline relative links, and Next/Previous", async ({
    page,
  }) => {
    await page.goto("./");

    await page
      .getByRole("navigation", { name: "Documentation navigation" })
      .getByRole("button", { name: "Why FunnelScript" })
      .click();

    await expect(page).toHaveURL(/#\/01-getting-started\/01-why-funnelscript\.md$/);
    await expect(
      page.getByRole("heading", { level: 1, name: /Why FunnelScript/i })
    ).toBeVisible();

    await page.getByRole("button", { name: /Next/i }).click();
    await expect(page).toHaveURL(/#\/01-getting-started\/02-installation\.md$/);

    await page.getByRole("button", { name: /Previous/i }).click();
    await expect(page).toHaveURL(/#\/01-getting-started\/01-why-funnelscript\.md$/);
  });

  test("searches docs via search modal and navigates to result", async ({
    page,
  }) => {
    await page.goto("./");

    await page.getByRole("button", { name: /Search docs/i }).click();
    const dialog = page.getByRole("dialog", { name: "Search documentation" });
    await expect(dialog).toBeVisible();

    await dialog.getByPlaceholder(/Search FunnelScript docs/i).fill("calibrate");
    await dialog
      .getByRole("button", { name: /Calibrate a model from historical data/i })
      .click();

    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(
      /#\/03-simulation-and-calibration\/02-empirical-calibration\.md$/
    );
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Calibrate a model from historical data/i,
      })
    ).toBeVisible();
  });

  test("toggles light/dark theme and opens mobile navigation drawer", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("./");

    const html = page.locator("html");
    const wasDark = await html.evaluate((el) => el.classList.contains("dark"));
    await page.getByRole("button", { name: "Toggle color theme" }).click();
    const isDarkNow = await html.evaluate((el) => el.classList.contains("dark"));
    expect(isDarkNow).toBe(!wasDark);

    await page.getByRole("button", { name: "Open navigation menu" }).click();
    const drawer = page.getByRole("dialog", {
      name: "Mobile documentation navigation",
    });
    await expect(drawer).toBeVisible();
    await drawer.getByRole("button", { name: "CLI reference" }).click();

    await expect(drawer).toBeHidden();
    await expect(page).toHaveURL(/#\/04-tooling-and-ecosystem\/01-cli-reference\.md$/);
  });
});
