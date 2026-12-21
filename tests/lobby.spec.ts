import { test, expect, type Page } from "@playwright/test";

async function create(page: Page, name: string, privateRoom = false) {
  await page.goto("/lobby");
  await page.getByText("Tạo phòng", { exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByLabel("Tên phòng")).toHaveValue(
    /^(Mái nhà|Sân thượng|Chợ cá|Gầm bàn|Nhà kho|Ban công|Nhà hoang|Chuồng gà|Gầm giường)$/,
  );
  await dialog.getByLabel("Tên phòng").fill(name);
  if (privateRoom) {
    await dialog.getByLabel("Loại phòng").selectOption("Riêng tư");
    await dialog.getByLabel("Mật khẩu phòng").fill("abc123");
  }
  await dialog.getByRole("button", { name: "Tạo phòng" }).click();
  await expect(page.getByRole("heading", { name })).toBeVisible();
  return page.url();
}
test("Sảnh, bộ bài, chat, sẵn sàng và bắt đầu đồng bộ", async ({ page, browser }) => {
  const guest = await browser.newPage();
  const other = await browser.newPage();
  try {
    await guest.goto("/");
    await guest.getByText("CHƠI NGAY").click();
    await expect(guest).toHaveURL("/lobby");
    await create(page, "Hội mèo đêm");
    await guest.getByLabel("Tìm phòng").fill("hoi meo");
    const row = guest.getByRole("article").filter({ hasText: "Hội mèo đêm" });
    await expect(row).toBeVisible();
    await guest.getByLabel("Bộ bài").selectOption("Extended");
    await expect(row).toHaveCount(0);
    await page.locator(".pack select").selectOption("Extended");
    await expect(page.locator(".pack select")).toHaveValue("Extended");
    await row.getByText("Tham gia").click();
    await expect(guest.getByRole("combobox", { name: "Bộ bài" })).toBeDisabled();
    await expect(page.locator(".team").getByText("2/5", { exact: true })).toBeVisible();
    const start = page.getByRole("button", { name: "Bắt đầu" });
    await expect(start).toBeDisabled();
    await create(other, "Phòng khác");
    await guest.getByLabel("Tin nhắn").fill("Xin chào");
    await guest.getByLabel("Gửi", { exact: true }).click();
    await page.getByText("😻", { exact: true }).click();
    await expect(page.getByRole("log")).toContainText("Xin chào");
    await expect(guest.getByRole("log")).toContainText("😻");
    await expect(other.getByRole("log")).not.toContainText(/Xin chào|😻/);
    await page.locator(".pack select").selectOption("Custom");
    await page.getByText("Chỉnh bài").click();
    await page.getByRole("dialog").getByLabel("Gỡ bom").fill("1");
    await expect(guest.getByRole("main").getByRole("alert")).toContainText("Gỡ bom");
    await page.getByText("Dùng Classic").click();
    await page.getByText("Xong").click();
    await guest.getByRole("button", { name: "Sẵn sàng" }).click();
    await start.click();
    await expect(guest.getByRole("main", { name: "Bàn chơi" })).toBeVisible();
    await guest.getByRole("button", { name: "Trò chuyện" }).click();
    await guest.getByLabel("Tin nhắn").fill("Chào từ bàn chơi");
    await guest.getByLabel("Gửi", { exact: true }).click();
    await page.getByRole("button", { name: "Trò chuyện" }).click();
    await expect(page.getByRole("log")).toContainText("Chào từ bàn chơi");
    await page.getByLabel("Đóng", { exact: true }).click();
    await guest.reload();
    await expect(guest.getByRole("main", { name: "Bàn chơi" })).toBeVisible();
    await expect(page.locator(".board-seat")).toHaveCount(2);
    await other.goto("/lobby");
    await expect(other.getByRole("article").filter({ hasText: "Hội mèo đêm" })).toContainText(
      "Đang chơi",
    );
  } finally {
    await guest.close();
    await other.close();
  }
});

test("Phòng riêng ẩn, mật khẩu, kick, link dùng lại và đổi link", async ({ page, browser, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const guest = await browser.newPage({ viewport: { width: 375, height: 812 } });
  try {
    const url = await create(page, "Phòng kín", true);
    await guest.goto("/lobby");
    await guest.getByLabel("Tìm phòng").fill("Phòng kín");
    await expect(guest.locator(".empty")).toContainText("Không tìm thấy phòng phù hợp.");
    await expect(guest.getByText("Phòng kín")).toHaveCount(0);
    await guest.getByText("Vào phòng", { exact: true }).click();
    await guest.getByRole("dialog").getByRole("textbox").fill(url.slice(-6));
    await guest.getByRole("dialog").getByText("Tham gia").click();
    await guest.getByLabel("Mật khẩu phòng").fill("sai");
    await guest.getByText("Tham gia").click();
    await expect(guest.getByRole("main").getByRole("alert")).toContainText("chưa đúng");
    await guest.getByLabel("Mật khẩu phòng").fill("abc123");
    await guest.getByText("Tham gia").click();
    await expect(guest.getByText("Rời phòng")).toBeVisible();
    await expect(guest.getByText("Đổi link")).toHaveCount(0);
    await page.locator(".kick").click();
    await expect(guest.getByText(/đã được mời ra/)).toBeVisible();
    await page.bringToFront();
    await page.getByText("Sao chép link mời").click();
    await expect(page.getByText("Đã sao chép link mời")).toBeVisible();
    const link = await page.evaluate(() => navigator.clipboard.readText());
    for (let i = 0; i < 2; i++) {
      await guest.goto(link);
      await guest.getByText("Rời phòng").click();
      await expect(guest).toHaveURL("/lobby");
    }
    await page.getByText("Đổi link").click();
    await expect(page.getByText(/Đã đổi link/)).toBeVisible();
    await guest.goto(link);
    await expect(guest.getByRole("main").getByRole("alert")).toContainText("hết hiệu lực");
  } finally {
    await guest.close();
  }
});
test("F5, mất mạng, trở lại đúng chỗ và chuyển chủ khi rời", async ({ page, browser }) => {
  const guest = await browser.newPage();
  const third = await browser.newPage();
  try {
    const url = await create(page, "Mèo quay lại", true);
    for (const visitor of [guest, third]) {
      await visitor.goto(url);
      await visitor.getByLabel("Mật khẩu phòng").fill("abc123");
      await visitor.getByText("Tham gia").click();
      await expect(visitor.getByText("Rời phòng")).toBeVisible();
    }
    await page.reload();
    await expect(page.getByText("Đổi link")).toBeVisible();
    await guest.reload();
    await expect(guest.locator(".slot").nth(1)).toContainText("(Bạn)");
    await expect(page.locator(".team").getByText("3/5", { exact: true })).toBeVisible();
    for (const visitor of [guest, third])
      await visitor.getByRole("button", { name: "Sẵn sàng" }).click();
    await expect(page.getByRole("button", { name: "Bắt đầu" })).toBeEnabled();
    await guest.context().setOffline(true);
    await guest.evaluate(() => window.dispatchEvent(new Event("offline")));
    await expect(guest.getByText("Đang kết nối lại…")).toBeVisible();
    await expect(page.locator(".slot").nth(1)).toContainText("Mất kết nối");
    await expect(page.getByRole("button", { name: "Bắt đầu" })).toBeDisabled();
    await page.getByText("Rời phòng").click();
    await expect(third.getByText("Đổi link")).toBeVisible();
    await guest.context().setOffline(false);
    await expect(guest.locator(".slot").first()).toContainText("(Bạn)", { timeout: 10000 });
    await expect(guest.getByRole("button", { name: "Sẵn sàng", exact: true })).toBeVisible();
    await expect(guest.locator(".slot").nth(1)).toContainText("Chủ phòng");
    await expect(third.getByText("2/5", { exact: true })).toBeVisible();
  } finally {
    await guest.close();
    await third.close();
  }
});
test("Mèo Đen chuyển tab và mở lại phòng chỉ giữ một chỗ, kick đổi link", async ({
  page,
  context,
  browser,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const profile = await browser.newContext();
  try {
    await create(page, "Một chỗ", true);
    const copy = async () => {
      await page.bringToFront();
      await page.getByText("Sao chép link mời").click();
      await expect(page.getByText("Đã sao chép link mời")).toBeVisible();
      return page.evaluate(() => navigator.clipboard.readText());
    };
    const oldLink = await copy();
    const first = await profile.newPage();
    await first.goto("/");
    await first.getByLabel(/Sửa hồ sơ/).click();
    await first.getByLabel("Biệt danh").fill("Mèo Đen");
    await first.getByRole("button", { name: "Mèo đen", exact: true }).click();
    await first.getByText("Lưu hồ sơ").click();
    await first.goto(oldLink);
    await expect(page.getByText("Mèo Đen", { exact: true })).toHaveCount(1);
    const second = await profile.newPage();
    await second.goto(oldLink);
    await expect(first.getByText("Bạn đang chơi ở tab khác.")).toBeVisible();
    await expect(second.getByText("Mèo Đen (Bạn)")).toBeVisible();
    await expect(page.locator(".team").getByText("2/5", { exact: true })).toBeVisible();
    await second.close();
    await expect(page.getByText(/Mất kết nối/)).toBeVisible();
    const third = await profile.newPage();
    await third.goto(oldLink);
    await expect(third.getByText("Mèo Đen (Bạn)")).toBeVisible();
    await expect(page.getByText(/Mất kết nối/)).toHaveCount(0);
    await expect(page.locator(".team").getByText("2/5", { exact: true })).toBeVisible();
    await page.locator(".kick").click();
    await expect(third.getByText(/đã được mời ra/)).toBeVisible();
    await third.goto(oldLink);
    await expect(third.getByText(/Link mời đã hết hiệu lực/)).toBeVisible();
    await expect(page.locator(".team").getByText("1/5", { exact: true })).toBeVisible();
    const nextLink = await copy();
    expect(nextLink).not.toBe(oldLink);
    await third.goto(nextLink);
    await expect(third.getByText("Mèo Đen (Bạn)")).toBeVisible();
  } finally {
    await profile.close();
  }
});
test("Tạo và lọc phòng 10 chỗ trên mobile và desktop", async ({ page, browser }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/lobby");
  await page.getByText("Tạo phòng", { exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Tên phòng").fill("Mười mèo");
  await dialog.getByRole("button", { name: "10", exact: true }).click();
  await dialog.getByRole("button", { name: "Tạo phòng" }).click();
  await expect(page.locator(".team .slot")).toHaveCount(10);
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 812 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width);
  }
  const visitor = await browser.newPage();
  try {
    await visitor.goto("/lobby");
    await visitor.getByLabel("Số người tối đa").selectOption("10");
    await expect(visitor.getByRole("article").filter({ hasText: "Mười mèo" })).toContainText("1/10");
    await visitor.getByLabel("Số người tối đa").selectOption("5");
    await expect(visitor.getByRole("article").filter({ hasText: "Mười mèo" })).toHaveCount(0);
  } finally {
    await visitor.close();
  }
});

test("Chủ phòng thêm, xóa bot và bắt đầu từ một tab", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await create(page, "Chơi thử với bot");
  const add = page.getByRole("button", { name: "Thêm bot" });
  await add.click();
  await expect(page.getByText("Bot 1", { exact: true })).toBeVisible();
  await expect(page.getByText("1/1 sẵn sàng")).toBeVisible();
  await expect(page.getByText("Phòng thử · Ẩn khỏi sảnh")).toBeVisible();
  await page.getByRole("button", { name: "Mời Bot 1 ra khỏi phòng" }).click();
  await expect(page.getByRole("button", { name: "Bắt đầu" })).toBeDisabled();
  for (let i = 0; i < 4; i++) await add.click();
  await expect(add).toBeDisabled();
  await page.reload();
  await expect(page.getByText("4/4 sẵn sàng")).toBeVisible();
  await expect(page.getByRole("button", { name: "Bắt đầu" })).toBeEnabled();
  await page.getByRole("button", { name: "Bắt đầu" }).click();
  await expect(page.locator(".board-seat")).toHaveCount(5);
  await expect(page.locator(".myself .turn-timer")).toBeVisible({ timeout: 13000 });
  await expect(page.locator(".turn-banner")).toHaveCount(0);
  await expect(page.locator(".myself .turn-timer")).toHaveText("");
  await expect(page.locator(".myself .turn-timer > :not(.turn-ring)")).toHaveCount(0);
  const arc = page.locator(".myself .turn-ring circle[stroke-dasharray]");
  const length = async () => parseFloat((await arc.getAttribute("stroke-dasharray"))!);
  const start = await length();
  expect(start).toBeGreaterThan(0);
  await expect.poll(length).toBeLessThan(start);
  await expect(page.locator(".draw")).toBeEnabled();
});
