import { test, expect } from "@playwright/test";

for (const [width, height] of [
  [1440, 810],
  [390, 844],
  [844, 390],
]) {
  test("Bàn mẫu và thao tác trên tay bài " + width + "×" + height, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/game/preview");
    await expect(page.locator(".board-seat")).toHaveCount(9);
    await expect(page.locator(".face")).toHaveCount(7);
    await expect(page.getByText("PHÒNG MEOL86")).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollHeight))
      .toBeLessThanOrEqual(height);
    const attack = page.getByRole("button", { name: "Tấn công", exact: true });
    await attack.click({ position: { x: 12, y: 26 } });
    await expect(attack).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Bỏ chọn" }).click();
    await expect(attack).toHaveAttribute("aria-pressed", "false");
    if (width > 1000) await attack.dragTo(page.locator(".piles"));
    else {
      await attack.click({ position: { x: 12, y: 26 } });
      await page.getByRole("button", { name: "ĐÁNH BÀI", exact: true }).click();
    }
    await expect(page.locator(".played-flight img")).toHaveAttribute("src", /attack/);
    await expect(page.locator(".face")).toHaveCount(6);
    await expect(page.locator(".stack.played img")).toHaveAttribute("alt", "Tấn công");
    await expect(page.locator(".played-flight")).toHaveCount(0);
    await page.getByRole("button", { name: "Bài đã đánh" }).click();
    await expect(page.getByRole("dialog").getByAltText("Tấn công")).toBeVisible();
    await page.getByRole("button", { name: "Đóng" }).click();
    await expect(page.locator(".favor-banner")).toContainText("Tấn công");
    const minh = page.getByRole("timer", { name: /Lượt Minh/ });
    await expect(minh.locator(".attack-turns")).toHaveText("2 lượt", { timeout: 6500 });
    await expect(page.locator(".pile-tag b")).toHaveText("34");
    await expect(minh.locator(".attack-turns")).toHaveCount(0);
    await expect(minh).toBeVisible();
    await page.getByRole("button", { name: "BỐC BÀI", exact: true }).click();
    await expect(page.locator("[data-drawing]")).toHaveAttribute("data-type", "favor");
    await expect(page.locator("[data-drawing]")).toHaveCount(0);
    await expect(page.locator(".face")).toHaveCount(7);
    await expect(page.locator(".pile-tag b")).toHaveText("33");
    await page.getByRole("button", { name: "Cài đặt" }).click();
    await page.getByText("Đặt lại bàn mẫu").click();
    await expect(page.locator(".pile-tag b")).toHaveText("34");
    await expect
      .poll(() =>
        page.evaluate(() =>
          Array.from(document.querySelectorAll(".game-board img")).every(
            (i) => i instanceof HTMLImageElement && i.naturalWidth > 0,
          ),
        ),
      )
      .toBeTruthy();
  });
}

test("Giảm chuyển động bỏ qua hiệu ứng đánh và bốc bài", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/game/preview");
  const card = page.locator(".card-hit").first();
  await card.click();
  await card.click();
  await expect(page.locator(".played-flight")).toHaveCount(0);
  await expect(page.locator(".stack.played img")).toHaveAttribute("alt", "Tấn công");
  await page.getByRole("button", { name: /Bốc bài từ chồng rút/ }).click();
  await expect(page.locator(".face")).toHaveCount(7);
  await expect(page.locator("[data-drawing]")).toHaveCount(0);
});

test("Tay bài căn giữa, gom nhóm và giữ kích thước khi rút đến 41 lá", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 810 });
  await page.goto("/game/preview");
  const hand = page.locator(".my-hand");
  const cards = hand.locator(".face");
  const hits = hand.locator(".card-hit");
  const action = page.locator(".draw");
  await expect(cards).toHaveCount(7);
  const width = (await cards.first().boundingBox())!.width;
  const seats = page.locator(".board-seat");
  const positions = () =>
    seats.evaluateAll((list) => list.map((el) => el.getBoundingClientRect().toJSON()));
  const before = await positions();
  async function checkLayout() {
    await expect
      .poll(() =>
        hand.evaluate((el) => {
          const area = el.getBoundingClientRect();
          const rects = Array.from(el.querySelectorAll(".face"), (card) => card.getBoundingClientRect());
          return (
            rects.every(
              (r, i) =>
                r.left >= area.left - 1 &&
                r.right <= area.right + 1 &&
                (!i || r.left > rects[i - 1].left),
            ) &&
            Math.abs(rects[0].left + rects.at(-1)!.right - area.left - area.right) < 1 &&
            el.scrollWidth <= el.clientWidth + 1 &&
            document.documentElement.scrollWidth <= innerWidth
          );
        }),
      )
      .toBe(true);
  }
  for (let i = 0; i < 34; i++) await action.click();
  await expect(cards).toHaveCount(41);
  await expect(action).toBeDisabled();
  await expect(hand.locator("[inert]")).toHaveCount(0);
  await checkLayout();
  expect(await positions()).toEqual(before);
  const types = await cards.evaluateAll((list) => list.map((el) => el.getAttribute("data-type")));
  expect(types.filter((t, i) => t !== types[i - 1])).toHaveLength(new Set(types).size);
  const index = types.lastIndexOf("nope");
  expect(index).toBeGreaterThan(0);
  const card = cards.nth(index);
  await hand.evaluate(async (el) => {
    await Promise.all(el.getAnimations({ subtree: true }).map((animation) => animation.finished));
  });
  const neighbor = await cards.nth(index + 1).boundingBox();
  const base = (await card.boundingBox())!;
  expect(base.width).toBeCloseTo(width);
  await hits.nth(index).hover();
  await expect
    .poll(async () => (await card.locator(".face-art").boundingBox())!.width)
    .toBeGreaterThan(width + 1);
  expect(await cards.nth(index + 1).boundingBox()).toEqual(neighbor);
  await hits.nth(index).click();
  await expect(card).toHaveAttribute("aria-pressed", "true");
  await expect(card.locator(".face-art")).toHaveCSS("box-shadow", /rgb\(255, 223, 36\)/);
  await page.mouse.move(0, 0);
  for (const [width, height] of [
    [390, 844],
    [844, 390],
    [320, 640],
  ]) {
    await page.setViewportSize({ width, height });
    await checkLayout();
  }
  await action.click();
  await expect(cards).toHaveCount(40);
  await checkLayout();
});

test("Ba lá nằm tách nhau giữa tay bài", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/game/preview");
  const hand = page.locator(".my-hand");
  for (const [i, type] of ["nope", "defuse", "attack", "shuffle"].entries()) {
    await expect(page.getByRole("button", { name: "BỐC BÀI", exact: true })).toBeEnabled({
      timeout: 10000,
    });
    await hand.locator(`[data-type="${type}"] .card-hit`).click();
    await page.locator(".draw").click();
    await expect(hand.locator(".face")).toHaveCount(6 - i);
  }
  await expect
    .poll(() =>
      hand.evaluate((el) => {
        const [a, b, c] = Array.from(el.querySelectorAll(".face"), (card) =>
          card.getBoundingClientRect(),
        );
        const area = el.getBoundingClientRect();
        return (
          a.right < b.left && b.right < c.left && Math.abs(a.left + c.right - area.left - area.right) < 1
        );
      }),
    )
    .toBe(true);
});
for (const width of [1280, 390]) {
  test("Combo Sushi và chọn một lá kín " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 760 });
    await page.goto("/game/preview");
    const cats = page.locator('[data-type="sushi_cat"] .card-hit');
    await cats.first().click();
    await cats.last().click();
    await page.getByRole("button", { name: "COMBO 2" }).click();
    await expect(page.locator(".choose-target")).toHaveCount(8);
    await expect(page.locator(".target-overlay")).toBeVisible();
    await expect(page.locator(".choose-target").first()).toBeFocused();
    await page.mouse.click(3, 3);
    await expect(page.locator(".target-overlay")).toBeVisible();
    const chat = page.locator(".talk");
    await chat.evaluate((button) => button.focus());
    await expect(chat).not.toBeFocused();
    await page.getByRole("button", { name: "Chọn Minh" }).click();
    await expect(page.locator(".target-overlay")).toHaveCount(0);
    const dialog = page.getByRole("dialog", { name: "Chọn 1 lá bài của Minh" });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("button")).toHaveCount(5);
    await expect(dialog.locator("img[src*=back]")).toHaveCount(5);

    await page.keyboard.press("Escape");
    await page.mouse.click(3, 3);
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBeTruthy();
    await dialog.locator(".card-hit").nth(3).click();
    await expect(dialog.locator(".pick-front")).toHaveCount(1);
    await expect(dialog.locator("button:enabled")).toHaveCount(0);
    await expect(dialog).toHaveCount(0);
    await expect(page.locator(".face")).toHaveCount(6);
    await expect(page.locator('[title="Minh"] .held b')).toHaveText("4");
    await expect(page.locator(".face[inert]")).toHaveCount(0);
  });
}
test("36 lá trong modal trên điện thoại và tự lấy khi hết 10 giây", async ({ page }) => {
  test.setTimeout(32000);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/game/preview");
  const cats = page.locator('[data-type="sushi_cat"] .card-hit');
  await cats.first().click();
  await cats.last().click();
  await page.getByRole("button", { name: "COMBO 2" }).click();
  await page.getByRole("button", { name: "Chọn Phúc" }).click();
  const choices = page.locator(".pick-card");
  await expect(choices).toHaveCount(36);
  const row = page.locator(".pick-row");
  expect(
    await row.evaluate((el) => {
      const bounds = el.getBoundingClientRect();
      const slots = Array.from(el.children, (c) => c.getBoundingClientRect());
      return slots.every(
        (slot, i) =>
          slot.left >= bounds.left - 1 &&
          slot.right <= bounds.right + 1 &&
          (!i || slot.left > slots[i - 1].left),
      );
    }),
  ).toBeTruthy();
  await expect(page.locator(".steal")).toHaveCount(0, { timeout: 14000 });
  await expect(page.locator(".face")).toHaveCount(6);
  await expect(page.locator('[title="Phúc"] .held b')).toHaveText("35");
});
for (const size of [2, 3]) {
  test("Combo " + size + " lá Xin bài không kích hoạt Xin bài", async ({ page }) => {
    await page.setViewportSize(size === 2 ? { width: 390, height: 844 } : { width: 1280, height: 720 });
    await page.goto("/game/preview");
    for (let i = 0; i < (size === 2 ? 9 : 17); i++) await page.locator(".draw").click();
    const favors = page.locator('[data-type="favor"]');
    await expect(favors).toHaveCount(size);
    await expect(favors.last()).not.toHaveAttribute("inert", "");
    for (let i = 0; i < size; i++) await favors.nth(i).locator(".card-hit").click();
    await page.getByRole("button", { name: "COMBO " + size }).click();
    await page.getByRole("button", { name: "Chọn Minh" }).click();
    const title = size === 2 ? "Chọn 1 lá bài của Minh" : "Gọi tên bài của Minh";
    const dialog = page.getByRole("dialog", { name: title });
    await expect(dialog).toBeVisible();
    await expect(page.locator(".favor-banner, .nope-action")).toHaveCount(0);
    if (size === 2) await dialog.locator(".card-hit").first().click();
    else await dialog.getByRole("button", { name: "Gỡ bom" }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.locator('[title="Minh"] .held b')).toHaveText("4");
    await expect(page.locator(".draw")).toBeEnabled();
  });
}

for (const size of [2, 3, 5]) {
  test("Mèo hoang ghép combo " + size, async ({ page }) => {
    await page.setViewportSize(size === 3 ? { width: 1280, height: 720 } : { width: 390, height: 844 });
    await page.goto("/game/preview");
    const action = page.locator(".draw");
    for (let i = 0; i < (size === 3 ? 16 : 15); i++) await action.click();
    const wild = page.locator('[data-type="feral_cat"]');
    await expect(wild.last()).not.toHaveAttribute("inert", "");
    await wild.first().locator(".card-hit").click();
    await expect(action).toBeDisabled();
    await expect(page.locator(".board-note")).toContainText("Cần Mèo Thường");
    if (size === 3) {
      await wild.last().locator(".card-hit").click();
      await expect(action).toBeDisabled();
    }
    await page.locator('[data-type="sushi_cat"] .card-hit').first().click();
    if (size === 5) {
      await expect(action).toHaveText("COMBO 2");
      for (const type of ["attack", "defuse", "shuffle"])
        await page
          .locator('[data-type="' + type + '"] .card-hit')
          .first()
          .click();
    }
    await page.getByRole("button", { name: "COMBO " + size }).click();
    if (size === 5) {
      await expect(page.getByRole("dialog", { name: "Lấy 1 lá từ chồng bỏ" })).toBeVisible();
    } else {
      await page.getByRole("button", { name: "Chọn Minh" }).click();
      const title = size === 2 ? "Chọn 1 lá bài của Minh" : "Gọi tên bài của Minh";
      await expect(page.getByRole("dialog", { name: title })).toBeVisible();
    }
    await expect(wild).toHaveCount(0);
  });
}

for (const call of ["Gỡ bom", "Bỏ lượt", "Hết giờ"]) {
  test("Combo 3 · " + call, async ({ page }) => {
    test.setTimeout(30000);
    const mobile = call === "Bỏ lượt";
    await page.setViewportSize(mobile ? { width: 360, height: 740 } : { width: 1280, height: 800 });
    await page.goto("/game/preview");
    const cats = page.locator('[data-type="sushi_cat"] .card-hit');
    for (let i = 0; i < 3; i++) await cats.nth(i).click();
    await expect(page.locator(".face[aria-pressed=true]")).toHaveCount(3);
    await page.getByRole("button", { name: "COMBO 3" }).click();
    await expect(page.locator(".target-overlay")).toBeVisible();
    await page.getByRole("button", { name: "Chọn Minh" }).click();
    const modal = page.getByRole("dialog", { name: "Gọi tên bài của Minh" });
    await expect(modal).toBeVisible();
    await expect(modal.locator(".pick-card")).toHaveCount(0);
    await expect(modal.getByRole("button", { name: "Gỡ bom" })).toBeVisible();
    await expect(modal.getByRole("button", { name: "Mèo nổ" })).toHaveCount(0);
    await expect
      .poll(() =>
        modal
          .locator(".call-grid img")
          .evaluateAll((images) =>
            images.every((image) => (image as HTMLImageElement).naturalWidth > 0),
          ),
      )
      .toBeTruthy();
    await modal.locator("section").evaluate(async (section) => {
      await Promise.all(section.getAnimations().map((animation) => animation.finished));
    });
    expect(await modal.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBeTruthy();
    if (call !== "Hết giờ") await modal.getByRole("button", { name: call, exact: true }).click();
    const success = call === "Gỡ bom";
    await expect(modal.getByRole("status")).toContainText(
      success ? "Đã lấy 1 lá Gỡ bom" : call === "Bỏ lượt" ? "Minh không có Bỏ lượt" : "Hết giờ!",
      { timeout: 13000 },
    );
    await expect(modal).toHaveCount(0);
    await expect(page.locator(".face")).toHaveCount(success ? 5 : 4);
    await expect(page.locator('[title="Minh"] .held b')).toHaveText(success ? "4" : "5");
    await expect(cats).toHaveCount(0);
  });
}
for (const width of [1280, 360]) {
  test("Combo 5 chọn đúng bản cũ trong chồng bỏ " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 360 ? 740 : 800 });
    await page.goto("/game/preview");
    const hand = page.locator(".my-hand");
    const oldId = await hand.locator('[data-type="defuse"]').getAttribute("data-card");
    for (const type of ["attack", "sushi_cat", "shuffle", "defuse", "nope"])
      await hand
        .locator('[data-type="' + type + '"] .card-hit')
        .first()
        .click();
    await expect(hand.locator('[aria-pressed="true"]')).toHaveCount(5);
    await page.getByRole("button", { name: "COMBO 5" }).click();
    const modal = page.getByRole("dialog", { name: "Lấy 1 lá từ chồng bỏ" });
    await expect(modal).toBeVisible();
    await expect(modal.locator("button")).toHaveCount(5);
    await expect(
      modal.getByRole("button", { name: /Mèo nổ|Tấn công|Mèo Sushi|Xáo bài|Vô hiệu hóa/ }),
    ).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(modal).toBeVisible();
    expect(
      await modal
        .locator(".discard-grid")
        .evaluate((el) => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight + 1),
    ).toBeTruthy();
    await modal.getByRole("button", { name: "Gỡ bom" }).click();
    await expect(modal.getByRole("status")).toContainText("Đã lấy 1 lá Gỡ bom");
    await expect(modal).toHaveCount(0);
    await expect(hand.locator(".face")).toHaveCount(3);
    await expect(hand.locator('[data-type="defuse"]')).toHaveCount(1);
    expect(await hand.locator('[data-type="defuse"]').getAttribute("data-card")).not.toBe(oldId);
    await page.getByRole("button", { name: "Bài đã đánh" }).click();
    await expect(page.getByRole("dialog").getByAltText("Gỡ bom")).toHaveCount(1);
    await expect(page.getByRole("dialog").getByAltText("Mèo nổ")).toHaveCount(1);
  });
}
test("Xin bài trên điện thoại cho phép thử vai người đưa", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/game/preview");
  await page.locator(".draw").click();
  const favor = page.locator('[data-type="favor"]');
  await expect(favor).not.toHaveAttribute("inert", "");
  await favor.locator(".card-hit").click();
  await page.getByRole("button", { name: "ĐÁNH BÀI" }).click();
  await expect(page.locator(".target-overlay")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".target-overlay")).toHaveCount(0);
  await favor.locator(".card-hit").click();
  await page.getByRole("button", { name: "ĐÁNH BÀI" }).click();
  await page.getByRole("button", { name: "Chọn Minh" }).click();
  await expect(page.locator(".favor-banner")).toContainText("Xin bài");
  await expect(page.locator(".nope-action")).toBeEnabled();
  const dialog = page.getByRole("dialog", { name: "Đưa 1 lá cho Bảo Anh" });
  await expect(dialog).toBeVisible({ timeout: 8000 });
  await expect(dialog.locator("button")).toHaveCount(5);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Gỡ bom" }).click();
  await expect(page.locator(".favor-receipt")).toHaveText("Đã nhận Gỡ bom");
  await expect(page.locator(".face")).toHaveCount(8);
  await expect(page.locator('[title="Minh"] .held b')).toHaveText("4");
});

for (const size of [3, 5]) {
  test(`Xem tương lai ${size}x trên điện thoại và rút đúng lá đầu`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/game/preview");
    const count = size === 3 ? 2 : 3;
    for (let i = 0; i < count; i++) await page.locator(".draw").click();
    const card = page.locator(`[data-type="see_the_future/${size}x"]`);
    await expect(card).not.toHaveAttribute("inert", "");
    await card.locator(".card-hit").click();
    await page.getByRole("button", { name: "ĐÁNH BÀI" }).click();
    const modal = page.getByRole("dialog", { name: `Xem tương lai ${size}x` });
    await expect(page.locator(".nope-action")).toBeEnabled();
    await expect(modal).toBeVisible({ timeout: 8000 });
    await expect(modal.locator("li span")).toHaveText(
      size === 3
        ? ["Xem trước 5x", "Đổi thứ tự 3x", "Đổi thứ tự 5x"]
        : ["Đổi thứ tự 3x", "Đổi thứ tự 5x", "Bỏ lượt", "Super Skip", "Đảo chiều"],
    );
    expect(await modal.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await modal.getByRole("button", { name: "Tiếp tục" }).click();
    await expect(modal).toHaveCount(0);
    await expect(page.locator(".pile-tag b")).toHaveText(String(34 - count));
    await page.locator(".draw").click();
    await expect(page.locator("[data-drawing]")).toHaveAttribute(
      "data-type",
      size === 3 ? "see_the_future/5x" : "alter_the_future/3x",
    );
  });
}

for (const size of [3, 5]) {
  test(`Đổi thứ tự ${size}x, đặt lại và rút theo thứ tự đã xác nhận`, async ({ page }) => {
    await page.setViewportSize({ width: size === 5 ? 360 : 1280, height: 740 });
    await page.goto("/game/preview");
    const count = size === 3 ? 4 : 5;
    for (let i = 0; i < count; i++) await page.locator(".draw").click();
    const card = page.locator(`[data-type="alter_the_future/${size}x"]`);
    await expect(card).not.toHaveAttribute("inert", "");
    await card.locator(".card-hit").click();
    await page.getByRole("button", { name: "ĐÁNH BÀI" }).click();
    const modal = page.getByRole("dialog", { name: `Đổi thứ tự ${size}x` });
    await expect(modal).toBeVisible({ timeout: 8000 });
    await page.keyboard.press("Escape");
    const choices = modal.locator(".future-swap");
    await expect(choices).toHaveCount(size);
    const labels = modal.locator("li span");
    const original = await labels.allTextContents();
    await choices.first().click();
    await choices.last().click();
    await expect(labels.first()).toHaveText(original[size - 1]);
    await modal.getByRole("button", { name: "Đặt lại" }).click();
    await expect(labels).toHaveText(original);
    if (size === 3) await choices.first().dragTo(choices.last());
    else {
      await choices.first().click();
      await choices.last().click();
    }
    await expect(labels.first()).toHaveText(original[size - 1]);
    await modal.getByRole("button", { name: "Xác nhận" }).click();
    await expect(modal).toHaveCount(0);
    await expect(page.locator(".pile-tag b")).toHaveText(String(34 - count));
    await page.locator(".draw").click();
    await expect(page.locator("[data-drawing]")).toHaveAttribute(
      "data-type",
      size === 3 ? "super_skip" : "targeted_attack",
    );
  });
}

test("Xáo bài từ tay ở bàn mẫu rồi tiếp tục lượt", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/game/preview");
  await page.locator('[data-type="shuffle"] .card-hit').click();
  await page.getByRole("button", { name: "ĐÁNH BÀI" }).click();
  await expect(page.locator(".favor-banner")).toContainText("Xáo bài");
  await expect(page.locator(".nope-action")).toBeEnabled();
  await expect(page.locator(".pile").first()).toBeDisabled();
  await expect(page.locator(".shuffle-effect")).toBeVisible({ timeout: 8000 });
  await expect(page.locator(".pile-tag b")).toHaveText("34");
  await expect(page.locator(".face")).toHaveCount(6);
  await expect(page.locator(".stack.played img")).toHaveAttribute("alt", "Xáo bài");
  await page.getByRole("button", { name: "BỐC BÀI", exact: true }).click();
  await expect(page.locator(".pile-tag b")).toHaveText("33");
});

for (const target of [false, true]) {
  test("Sao chép " + (target ? "Xin bài với mục tiêu mới" : "Đảo chiều trên cùng"), async ({ page }) => {
    await page.setViewportSize(target ? { width: 390, height: 844 } : { width: 1280, height: 720 });
    await page.goto("/game/preview");
    for (let i = 0; i < 14; i++) await page.locator(".draw").click();
    const card = page.locator('[data-type="copycat"]');
    await expect(card).not.toHaveAttribute("inert", "");
    if (target) {
      await page.locator('[data-type="favor"] .card-hit').first().click();
      await page.locator(".draw").click();
      await page.getByRole("button", { name: "Chọn Minh" }).click();
      const give = page.getByRole("dialog", { name: "Đưa 1 lá cho Bảo Anh" });
      await expect(give).toBeVisible({ timeout: 7500 });
      await give.getByRole("button").first().click();
      await expect(give).toHaveCount(0);
    }
    await card.locator(".card-hit").click();
    await expect(page.locator(".turn-banner")).toContainText(
      target ? "Sao chép · Xin bài" : "Sao chép · Đảo chiều",
    );
    await page.getByRole("button", { name: "ĐÁNH BÀI" }).click();
    if (target) {
      await expect(page.locator(".target-overlay")).toBeVisible();
      await page.getByRole("button", { name: "Chọn Linh" }).click();
      await expect(page.locator(".favor-banner")).toContainText("Xin bài → Linh");
    }
    await expect(page.locator(".stack.played img")).toHaveAttribute("alt", "Sao chép");
    await expect(page.locator(".nope-action")).toBeEnabled();
    if (!target)
      await expect(page.getByRole("timer", { name: /Lượt Phúc/ })).toBeVisible({ timeout: 7000 });
  });
}

test("Bịt mắt cho phép chọn đối thủ, úp bài và chỉ cho bốc một lượt", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/game/preview");
  for (let i = 0; i < 13; i++) await page.locator(".draw").click();
  const card = page.locator('[data-type="blind"]');
  await expect(card).not.toHaveAttribute("inert", "");
  await card.locator(".card-hit").click();
  await page.getByRole("button", { name: "ĐÁNH BÀI" }).click();
  await expect(page.locator(".target-overlay")).toBeVisible();
  await page.getByRole("button", { name: "Chọn Minh" }).click();
  await expect(page.locator(".favor-banner")).toContainText("Bịt mắt → Minh");
  await expect(page.locator(".nope-action")).toBeEnabled();
  await expect(page.locator(".rivalline .blind-mark")).toBeVisible({ timeout: 7000 });
  await page.locator(".draw").click();
  await expect(page.locator(".blind-hand .face")).toHaveCount(5);
  await expect(page.locator(".my-hand button, .my-hand [data-card], .nope-action")).toHaveCount(0);
  await expect(page.locator(".myself .blind-mark")).toBeVisible();
  await page.getByRole("button", { name: "BỐC BÀI", exact: true }).click();
  await expect(page.locator(".blind-hand, .blind-mark")).toHaveCount(0);
  await expect(page.locator(".draw")).toBeEnabled();
});

test("Rút từ đáy đưa đúng một lá vào tay, giữ nguyên lá đầu và kết thúc lượt", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/game/preview");
  for (let i = 0; i < 11; i++) await page.locator(".draw").click();
  const card = page.locator('[data-type="draw_from_bottom"]');
  await expect(card).not.toHaveAttribute("inert", "");
  await card.locator(".card-hit").click();
  await page.getByRole("button", { name: "ĐÁNH BÀI" }).click();
  await expect(page.locator(".favor-banner")).toContainText("Rút từ đáy");
  await expect(page.locator(".nope-action")).toBeEnabled();
  await expect(page.locator(".pile-tag b")).toHaveText("23");
  await page.waitForFunction(() => document.querySelector(".bottom-card-back"));
  await expect(page.locator('[data-drawing="bottom"]')).toHaveAttribute("inert", "");
  await expect(page.locator("[data-drawing]")).toHaveAttribute("data-type", "see_the_future/3x", {
    timeout: 7000,
  });
  await expect(page.getByRole("timer", { name: /Lượt Minh/ })).toBeVisible();
  await expect(page.locator(".pile-tag b")).toHaveText("22");
  await expect(page.locator(".face")).toHaveCount(18);
  await expect(page.locator(".bottom-card-back, [data-drawing]")).toHaveCount(0);
  await page.locator(".draw").click();
  await expect(page.locator("[data-drawing]")).toHaveAttribute("data-type", "defuse");
});

test("Tấn công chỉ định trên điện thoại chọn người không liền kề", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/game/preview");
  for (let i = 0; i < 10; i++) await page.locator(".draw").click();
  const card = page.locator('[data-type="targeted_attack"]');
  await expect(card).not.toHaveAttribute("inert", "");
  for (const cancel of [true, false]) {
    await card.locator(".card-hit").click();
    await page.getByRole("button", { name: "ĐÁNH BÀI" }).click();
    await expect(page.locator(".target-overlay")).toBeVisible();
    await expect(page.locator(".choose-target")).toHaveCount(8);
    if (cancel) {
      await page.keyboard.press("Escape");
      await expect(page.locator(".target-overlay")).toHaveCount(0);
      await expect(card).toHaveCount(1);
    }
  }
  await page.getByRole("button", { name: "Chọn Linh" }).click();
  await expect(page.locator(".target-overlay")).toHaveCount(0);
  await expect(page.locator(".favor-banner")).toContainText("Tấn công → Linh");
  await expect(page.locator(".nope-action")).toBeEnabled();
  await expect(card).toHaveCount(0);
  const timer = page.getByRole("timer", { name: /Lượt Linh/ });
  await expect(timer.locator(".attack-turns")).toHaveText("2 lượt", { timeout: 7000 });
  await expect(timer.locator(".attack-turns")).toHaveCount(0);
  await expect(timer).toBeVisible();
  await expect(page.locator(".draw")).toBeEnabled();
  await expect(page.locator(".pile-tag b")).toHaveText("24");
});

for (const [label, type, count] of [
  ["Bỏ lượt", "skip", 6],
  ["Super Skip", "super_skip", 7],
  ["Đảo chiều", "reverse", 8],
] as const)
  test(label + " trên bàn mẫu không rút bài và không khóa bàn", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/game/preview");
    for (let i = 0; i < count; i++) await page.locator(".draw").click();
    const card = page.locator(`[data-type="${type}"]`);
    await expect(card).not.toHaveAttribute("inert", "");
    await card.locator(".card-hit").click();
    await page.getByRole("button", { name: "ĐÁNH BÀI" }).click();
    await expect(page.locator(".favor-banner")).toContainText(label);
    const ring = page.locator(".reverse-ring");
    await expect(ring).toHaveCount(0);
    await expect(page.locator(".nope-action")).toBeEnabled();
    await expect(page.locator(".pile").first()).toBeDisabled();
    await expect(page.locator(".myself .turn-ring")).toBeVisible();
    await expect(
      page.getByRole("timer", { name: type === "reverse" ? /Lượt Phúc/ : /Lượt Minh/ }),
    ).toBeVisible({ timeout: 8000 });
    await expect(page.locator(".turn-banner")).toHaveCount(0);
    await expect(page.locator(".myself .turn-timer")).toHaveCount(0);
    await expect(page.locator(".stack.played img")).toHaveAttribute("alt", label);
    if (type === "reverse") {
      await expect(ring).toHaveAttribute("data-direction", "-1");
      await expect(ring.locator(".reverse-arrow")).toHaveCount(16);
      // Each arrow's centre must sit on the ellipse, including during scaling.
      expect(
        await ring.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return Array.from(el.querySelectorAll(".reverse-arrow")).every((arrow) => {
            const a = arrow.getBoundingClientRect();
            const x = (2 * (a.left - r.left) + a.width) / r.width - 1;
            const y = (2 * (a.top - r.top) + a.height) / r.height - 1;
            return Math.abs(Math.hypot(x, y) - 1) < 0.05;
          });
        }),
      ).toBe(true);
    }
    await expect(page.locator(".myself .turn-timer")).toBeVisible();
    await expect(page.getByRole("timer")).toHaveCount(1);
    await expect(ring).toHaveCount(0);
    await expect(page.locator(".turn-timer > :not(.turn-ring)")).toHaveCount(0);
    await expect(page.locator(".pile-tag b")).toHaveText(String(34 - count));
    await expect(page.locator(".face")).toHaveCount(6 + count);
    await expect(page.locator(".draw")).toBeEnabled();
  });
