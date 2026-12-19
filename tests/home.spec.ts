import { test, expect } from "@playwright/test";

test("Guest giữ biệt danh, avatar và cài đặt sau khi tải lại", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Cài đặt" }).click();
  await page.getByLabel("Giảm chuyển động").check();
  await page.getByText("Sửa hồ sơ").click();
  await page.getByLabel("Biệt danh").fill("  Bảo Anh  ");
  await page.getByRole("button", { name: "Mèo trắng" }).click();
  await page.getByText("Lưu hồ sơ").click();
  await page.reload();
  await expect(page.locator("header")).toContainText("Bảo Anh");
  await expect(page.locator("header").getByAltText("Mèo trắng")).toBeVisible();
  await expect(page.locator(".hero")).toHaveCSS("animation-name", "none");
});

test("Hướng dẫn combo", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Cách chơi").click();
  await page.getByText("Ghép combo").click();
  await expect(page.getByRole("dialog").getByText(/2 lá cùng loại/)).toBeVisible();
});

test("Mã phòng và link mời trên điện thoại", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByText("Vào phòng").click();
  const input = page.getByRole("textbox");
  await input.fill("AB");
  await page.getByText("Tham gia").click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("6 chữ cái");
  await input.fill(new URL("/room/zzzzzz?invite=expired", page.url()).href);
  await expect(input).toHaveValue("ZZZZZZ");
  await page.getByText("Tham gia").click();
  await expect(page.getByText("Không tìm thấy phòng")).toBeVisible();
});
