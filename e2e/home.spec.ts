import { expect, test, type TestInfo } from "@playwright/test";

const STEP_IDS = ["inicio", "sobre", "capacidades", "casos", "trajetoria", "contato"];
const EMAIL = "igor.kinnitchi@gmail.com";

const isMobile = (testInfo: TestInfo): boolean => testInfo.project.name === "mobile";

test.describe("home page", () => {
  test("renders every step, one h1 and accessible diagrams without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/");

    await expect(page.locator("h1")).toHaveCount(1);
    for (const id of STEP_IDS) await expect(page.locator(`#${id}`)).toBeAttached();
    expect(await page.getByRole("img", { name: /^Fluxo:/ }).count()).toBeGreaterThanOrEqual(6);
    expect(errors).toEqual([]);
  });

  test("never scrolls horizontally (wide diagrams scroll inside their own region)", async ({ page }) => {
    await page.goto("/");

    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));

    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  });

  test("hints that a case diagram scrolls only when it overflows", async ({ page }, testInfo) => {
    await page.goto("/#casos");
    const hint = page.getByText("Deslize para ver o fluxo").first();

    if (isMobile(testInfo)) {
      await expect(hint).toBeVisible();
      await expect(page.getByRole("region", { name: /^Diagrama do fluxo/ }).first()).toHaveAttribute("tabindex", "0");
    } else {
      await expect(hint).toBeHidden();
    }
  });

  test("navigates between steps and tracks the current one", async ({ page }, testInfo) => {
    test.skip(isMobile(testInfo), "inline navigation is desktop-only");
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Navegação principal" });

    await nav.getByRole("link", { name: "Casos" }).click();

    await expect(page).toHaveURL(/#casos$/);
    await expect(page.getByTestId("step-indicator")).toHaveText(/Etapa 04\/06 · Casos/);
    await expect(nav.getByRole("link", { name: "Casos" })).toHaveAttribute("aria-current", "location");
  });

  test("drives the spine with a scroll-driven timeline", async ({ page }, testInfo) => {
    test.skip(isMobile(testInfo), "the spine lives in the desktop gutter");
    await page.goto("/");

    const timeline = await page
      .locator(".spine-fill")
      .first()
      .evaluate((el) => getComputedStyle(el).getPropertyValue("animation-timeline"));

    expect(timeline).toBe("--segment");
  });

  test("plays the hero token through to the end event", async ({ page }, testInfo) => {
    test.skip(isMobile(testInfo), "the hero diagram is hidden on small screens");
    await page.goto("/");

    await expect(page.locator('svg.diagram[data-state="arrived"]')).toBeAttached({ timeout: 5_000 });
  });

  test("opens the mobile menu and closes it with Escape or after choosing a step", async ({ page }, testInfo) => {
    test.skip(!isMobile(testInfo), "the menu sheet is mobile-only");
    await page.goto("/");
    const menu = page.locator("#mobile-menu");
    const toggle = page.getByRole("button", { name: "Abrir menu" });

    await toggle.click();
    await expect(menu).toHaveAttribute("data-state", "open");
    await expect(menu.getByRole("link", { name: /Sobre/ })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(menu).toHaveAttribute("data-state", "closed");
    await expect(toggle).toBeFocused();
    await expect(menu).toBeHidden();

    await toggle.click();
    await menu.getByRole("link", { name: /Contato/ }).click();
    await expect(menu).toHaveAttribute("data-state", "closed");
    await expect(page).toHaveURL(/#contato$/);
  });

  test("always offers direct contact by e-mail and LinkedIn", async ({ page }) => {
    await page.goto("/#contato");
    const contact = page.locator("#contato");

    await expect(contact.getByRole("link", { name: EMAIL })).toHaveAttribute("href", `mailto:${EMAIL}`);
    await expect(contact.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/kinnitchi/",
    );
  });

  test("validates the contact form, then sends it", async ({ page }) => {
    const payloads: unknown[] = [];
    await page.route("**/api/contact", async (route) => {
      payloads.push(route.request().postDataJSON());
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, error: null }),
      });
    });
    await page.goto("/#contato");
    const name = page.getByLabel("Nome", { exact: true });
    const submit = page.getByRole("button", { name: "Enviar mensagem" });
    test.skip((await submit.count()) === 0, "built without RESEND_API_KEY: the form is intentionally absent");

    await submit.click();
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(name).toBeFocused();
    expect(payloads).toHaveLength(0);

    await name.fill("Ana Souza");
    await page.getByLabel("E-mail", { exact: true }).fill("ana@empresa.com.br");
    await page.getByLabel("Mensagem", { exact: true }).fill("Preciso de um processo de compras no Fluig.");
    await submit.click();

    await expect(page.getByRole("status").filter({ hasText: "Mensagem enviada" })).toBeVisible();
    expect(payloads).toEqual([
      {
        name: "Ana Souza",
        email: "ana@empresa.com.br",
        message: "Preciso de um processo de compras no Fluig.",
        website: "",
      },
    ]);
  });

  test("copies the e-mail address", async ({ page, context }, testInfo) => {
    test.skip(isMobile(testInfo), "clipboard permissions are exercised on the desktop project");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/#contato");

    await page.getByRole("button", { name: "Copiar e-mail" }).click();

    await expect(page.getByRole("button", { name: "E-mail copiado" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL);
  });
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("drops smooth scrolling, movement in the entrance and the scroll-driven spine", async ({ page }) => {
    await page.goto("/");

    const scrollBehavior = await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
    const entrance = await page
      .locator("h1 .rise")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName);
    const spineFill = await page
      .locator(".spine-fill")
      .first()
      .evaluate((el) => getComputedStyle(el).display);

    expect(scrollBehavior).toBe("auto");
    expect(entrance).toBe("fade-in");
    expect(spineFill).toBe("none");
  });
});
