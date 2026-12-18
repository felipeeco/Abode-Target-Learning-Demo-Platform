import { test, expect } from "@playwright/test";
test("complete bilingual persisted learning journey and unmeasured editor", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/en");
  await page
    .getByRole("button", { name: "Create activity", exact: true })
    .click();
  await page.getByLabel("Activity name").fill("Journey test");
  await page
    .getByLabel("Hypothesis", { exact: true })
    .fill("A clearer invitation helps");
  await page.getByLabel("Title", { exact: true }).fill("A new invitation");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByLabel("Traffic to A")).toHaveValue("50");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Activate & test" }).click();
  await page
    .getByRole("button", { name: "Present assigned experience" })
    .click();
  await page.locator("#hero-cta").click();
  await page
    .getByRole("button", { name: "Generate synthetic traffic" })
    .click();
  await expect(
    page.getByRole("cell", { name: "A", exact: true }),
  ).toBeVisible();
  const before = await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("abode-learning-v1")!).activities.find(
        (a: { name: string }) => a.name === "Journey test",
      ).events.length,
  );
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await page
    .getByRole("button", { name: "1 Experiences", exact: true })
    .click();
  await page
    .locator(".editor-toolbar")
    .getByRole("button", { name: "Edit", exact: true })
    .click();
  await page.locator("#hero-cta").click();
  await page.getByRole("button", { name: "Report", exact: true }).click();
  await page.getByRole("button", { name: "ES", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Informe", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Journey test" }),
  ).toBeVisible();
  const after = await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("abode-learning-v1")!).activities.find(
        (a: { name: string }) => a.name === "Journey test",
      ).events.length,
  );
  expect(after).toBe(before);
  expect(errors).toEqual([]);
  for (const width of [1440, 768, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: `docs/report-${width}.png`, fullPage: true });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  }
  await page.getByRole("button", { name: "Editar", exact: true }).click();
  await page
    .getByRole("button", { name: "1 Experiencias", exact: true })
    .click();
  for (const width of [1440, 768, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: `docs/editor-${width}.png`, fullPage: true });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  }
  await page.getByRole("button", { name: "▦ Actividades" }).click();
  for (const width of [1440, 768, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({
      path: `docs/activities-${width}.png`,
      fullPage: true,
    });
  }
});

test("draft context survives locale switch and storage corruption needs explicit reset", async ({
  page,
}) => {
  await page.goto("/en");
  await page
    .getByRole("button", { name: "Create activity", exact: true })
    .click();
  await page.getByLabel("Activity name").fill("Persisted draft");
  await page.getByLabel("Hypothesis", { exact: true }).fill("Test hypothesis");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "ES", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Persisted draft" }),
  ).toBeVisible();
  await expect(page.getByLabel("Tráfico hacia A")).toHaveValue("50");
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Persisted draft" }),
  ).toBeVisible();
  await page.evaluate(() =>
    localStorage.setItem("abode-learning-v1", "broken"),
  );
  await page.goto("/en");
  await expect(page.locator(".error[role=alert]")).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("abode-learning-v1")),
  ).toBe("broken");
  page.once("dialog", (d) => d.accept());
  await page
    .getByRole("button", { name: "Restore example / clear local data" })
    .click();
  await expect(page.locator(".error[role=alert]")).toHaveCount(0);
});

test('guide can exit, resume and restart without deleting activity',async({page})=>{await page.goto('/en');await page.getByRole('button',{name:'Create activity',exact:true}).click();await page.getByLabel('Activity name').fill('Guide activity');await page.getByLabel('Hypothesis',{exact:true}).fill('Test a clearer invitation');await page.getByRole('button',{name:'◈ Guided practice'}).click();await page.locator('.learning').getByRole('button',{name:'Next',exact:true}).click();await expect(page.getByText('Select B and modify a visible element. A stays your control.')).toBeVisible();await page.getByRole('button',{name:'Exit guide'}).click();await page.getByRole('button',{name:'◈ Guided practice'}).click();await expect(page.getByText('Select B and modify a visible element. A stays your control.')).toBeVisible();await page.getByRole('button',{name:'Restart guide'}).click();await expect(page.getByText('Write a concrete hypothesis and name your activity.')).toBeVisible();await expect(page.getByLabel('Activity name')).toHaveValue('Guide activity');});
