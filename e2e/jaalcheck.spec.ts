
import { expect, test } from "@playwright/test";

test("guest can check a fake KYC example and sees why", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /asli hai ya jaal/i })).toBeVisible();
  await page.getByRole("button", { name: /Nakli KYC/i }).click();
  await expect(page.getByText(/Khatra hai|Sambhaliye/i).first()).toBeVisible({ timeout: 15000 });
  await expect(page.getByText(/Score kyun mila/i)).toBeVisible({ timeout: 20000 });
  await expect(page.getByText(/check nahi ho paya/i).first()).toBeVisible({ timeout: 20000 });
});

test("elder mode enlarges text and persists", async ({ page }) => {
  await page.goto("/");
  const before = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  await page.getByRole("button", { name: /Elder mode/i }).click();
  const after = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  expect(parseFloat(after)).toBeGreaterThan(parseFloat(before));
  await page.reload();
  await page.waitForFunction(() => document.documentElement.dataset.elder === "on", null, { timeout: 10000 });
});

test("language toggle switches to English", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Language/i }).click();
  await expect(page.getByRole("heading", { name: /real, or a trap/i })).toBeVisible();
});

test("quiz can be completed", async ({ page }) => {
  await page.goto("/quiz");
  for (let i = 0; i < 6; i++) {
    await page.locator("button.card").first().click();
    await page.getByRole("button", { name: /Agla sawaal|Score dekhiye/i }).click();
  }
  await expect(page.getByText(/Aapka score/i)).toBeVisible();
});
