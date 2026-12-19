import { expect, test } from "@playwright/test";
test.describe("configured admin review flows", () => {
  test.skip(
    !process.env.E2E_ADMIN_EMAIL || !process.env.E2E_ADMIN_PASSWORD,
    "Configure E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD for a disposable review deployment.",
  );
  test.beforeEach(async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Email address").fill(process.env.E2E_ADMIN_EMAIL!);
    await page.getByLabel("Password", { exact: true }).fill(process.env.E2E_ADMIN_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/\/admin$/);
  });
  test("creates and deletes a draft portfolio project", async ({ page }) => {
    const title = `E2E draft ${Date.now()}`;
    await page.goto("/admin/portfolio/new");
    await page.getByLabel("Project title").fill(title);
    await page.getByRole("button", { name: "Save project" }).click();
    await expect(page).toHaveURL(/\/admin\/portfolio$/);
    await page.getByRole("link", { name: title, exact: true }).click();
    await expect(page.getByLabel("Publication status")).toHaveValue("DRAFT");
    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await page.getByRole("button", { name: "Delete permanently" }).click();
    await expect(page).toHaveURL(/\/admin\/portfolio$/);
    await expect(page.getByRole("link", { name: title, exact: true })).toHaveCount(0);
  });
  test("creates and deletes a draft service", async ({ page }) => {
    const name = `E2E service ${Date.now()}`;
    await page.goto("/admin/services/new");
    await page.getByLabel("Service name").fill(name);
    await page.getByLabel("What's included").fill("Consultation\nPhotography");
    await page.getByRole("button", { name: "Save service" }).click();
    await expect(page).toHaveURL(/\/admin\/services$/);
    await page.getByRole("link", { name, exact: true }).click();
    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await page.getByRole("button", { name: "Delete permanently" }).click();
    await expect(page).toHaveURL(/\/admin\/services$/);
  });
});
