import { expect, test } from "@playwright/test";
test("public pages have a main landmark and headings", async ({ page }) => {
  for (const path of [
    "/",
    "/about",
    "/services",
    "/portfolio",
    "/studio",
    "/testimonials",
    "/contact",
    "/privacy-policy",
    "/terms",
  ]) {
    await page.goto(path);
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
    ).toBe(true);
  }
});
test("admin pages require a session", async ({ page }) => {
  await page.goto("/admin/portfolio");
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.getByLabel("Email address")).toBeVisible();
});
test("public signup is disabled", async ({ request }) => {
  const response = await request.post("/api/auth/sign-up/email", {
    headers: { origin: process.env.E2E_BASE_URL || "http://localhost:3000" },
    data: {
      name: "Visitor",
      email: "visitor@example.test",
      password: "InvalidPublicRegistration123",
    },
  });
  expect(response.ok()).toBe(false);
});
test("contact form explains required fields", async ({ page }) => {
  await page.goto("/contact");
  const submit = page.getByRole("button", { name: "Send your enquiry" });
  if (!(await submit.count())) {
    await expect(page.getByRole("heading", { name: "Let’s connect directly." })).toBeVisible();
    return;
  }
  await submit.click();
  await expect(page.getByText("Enter your full name")).toBeVisible();
  await expect(
    page.getByText("Please confirm we may contact you about this enquiry"),
  ).toBeVisible();
});
