import {
  expect,
  test,
  type Browser,
  type Page,
  type TestInfo,
} from "@playwright/test";

const localeCookieName = "PORTFOLIOVERSIONLATEST_LOCALE";
const browserLanguageCookieName = "PORTFOLIOVERSIONLATEST_BROWSER_LANG";
const defaultBaseURL = "http://localhost:3000";

test.describe("locale proxy behavior", () => {
  test("sets locale cookies from the Accept-Language header", async ({
    browser,
  }, testInfo) => {
    const baseURL = testInfo.project.use.baseURL ?? defaultBaseURL;
    const context = await browser.newContext({
      baseURL,
      extraHTTPHeaders: {
        "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.8",
      },
      locale: "fr-FR",
    });

    try {
      const page = await context.newPage();

      await page.goto("/");
      await expect
        .poll(async () => {
          const cookies = await context.cookies(baseURL);
          return cookies.find((cookie) => cookie.name === localeCookieName)
            ?.value;
        })
        .toBe("fr");
      await expect
        .poll(async () => {
          const cookies = await context.cookies(baseURL);
          return cookies.find(
            (cookie) => cookie.name === browserLanguageCookieName,
          )?.value;
        })
        .toBe("fr");

      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("lang", "fr");
    } finally {
      await context.close();
    }
  });

  test("redirects legacy German locale-prefixed routes", async ({ page }) => {
    await page.goto("/de/about");

    await expect
      .poll(() => new URL(page.url()).pathname)
      .toBe("/about");
  });
});

/** A visitor with the given browser language and, optionally, a saved choice. */
async function visitor(
  browser: Browser,
  testInfo: TestInfo,
  language: string,
  savedLocale?: string,
) {
  const baseURL = testInfo.project.use.baseURL ?? defaultBaseURL;
  const context = await browser.newContext({ baseURL, locale: language });
  if (savedLocale) {
    await context.addCookies([
      { name: localeCookieName, value: savedLocale, url: baseURL },
    ]);
  }
  await context.addInitScript(() => {
    localStorage.setItem("cookie-consent", "declined");
    localStorage.setItem("chatbot_consent", "false");
  });
  const savedCookie = async () =>
    (await context.cookies(baseURL)).find((c) => c.name === localeCookieName)
      ?.value;
  return { context, page: await context.newPage(), savedCookie };
}

const pathOf = (page: Page) => new URL(page.url()).pathname;

const WORK_LABEL = { en: "Work", de: "Arbeiten", fr: "Travaux" } as const;

/** URL, document, navbar and page body all have to be in the same language. */
async function expectLanguage(
  page: Page,
  path: string,
  locale: keyof typeof WORK_LABEL,
) {
  await expect.poll(() => pathOf(page)).toBe(path);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(
    page.locator("nav").getByRole("link", { name: WORK_LABEL[locale] }).first(),
  ).toBeVisible();
}

async function switchLanguage(page: Page, name: string) {
  await page.locator("nav button:has(.lucide-languages)").first().click();
  await page.getByRole("menuitem", { name: `Switch to ${name}` }).click();
}

test.describe("language URLs", () => {
  test("serves crawlers without Accept-Language in German, unredirected", async ({
    playwright,
  }, testInfo) => {
    const api = await playwright.request.newContext({
      baseURL: testInfo.project.use.baseURL ?? defaultBaseURL,
    });
    for (const path of ["/", "/about"]) {
      const response = await api.get(path, { maxRedirects: 0 });
      expect(response.status(), path).toBe(200);
      expect(await response.text()).toContain('<html lang="de"');
    }
    await api.dispose();
  });

  test("sends an English browser to /en and keeps the query", async ({
    playwright,
  }, testInfo) => {
    const api = await playwright.request.newContext({
      baseURL: testInfo.project.use.baseURL ?? defaultBaseURL,
      extraHTTPHeaders: { "Accept-Language": "en-US,en;q=0.9,de;q=0.8" },
    });
    const response = await api.get("/about?x=1", { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers()["location"]).toMatch(/\/en\/about\?x=1$/);
    await api.dispose();
  });

  test("a /de link stays German for an English browser", async ({
    browser,
  }, testInfo) => {
    const { context, page } = await visitor(browser, testInfo, "en-US");
    await page.goto("/de/about");
    await expectLanguage(page, "/about", "de");
    await page.reload();
    await expectLanguage(page, "/about", "de");
    await context.close();
  });

  test("a link in another language does not change the choice", async ({
    browser,
  }, testInfo) => {
    const { context, page, savedCookie } = await visitor(
      browser,
      testInfo,
      "en-US",
      "de",
    );
    await page.goto("/en/about");
    await expectLanguage(page, "/en/about", "en");
    expect(await savedCookie()).toBe("de");
    await page.goto("/about");
    await expectLanguage(page, "/about", "de");
    await context.close();
  });

  for (const [path, translated] of [
    ["", true],
    ["/about", true],
    ["/projects", true],
    ["/blog", true],
    ["/feedback", true],
    ["/privacy", true],
    ["/impressum", true],
    ["/mcp", false],
    ["/about-portfolio", false],
  ] as const) {
    test(`canonical and hreflang of ${path || "/"}`, async ({ page }) => {
      const site = "https://coldbydefault.com";
      await page.goto(`/fr${path}`);
      await expect(page.locator("html")).toHaveAttribute("lang", "fr");
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        translated ? `${site}/fr${path}` : `${site}/en${path}`,
      );
      const alternates = await page
        .locator('link[rel="alternate"][hreflang]')
        .evaluateAll((links) =>
          Object.fromEntries(
            links.map((l) => [
              l.getAttribute("hreflang"),
              l.getAttribute("href"),
            ]),
          ),
        );
      expect(alternates).toEqual(
        translated
          ? {
              en: `${site}/en${path}`,
              de: `${site}${path}`,
              es: `${site}/es${path}`,
              fr: `${site}/fr${path}`,
              sv: `${site}/sv${path}`,
              "x-default": `${site}${path}`,
            }
          : {},
      );
    });
  }

  test("unknown paths are real 404s and do not reload in a loop", async ({
    page,
  }) => {
    let documents = 0;
    page.on("request", (request) => {
      if (request.resourceType() === "document") documents++;
    });
    for (const path of ["/en/nope", "/en/foo.txt", "/en/api/chatbot"]) {
      documents = 0;
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(404);
      await page.waitForTimeout(1500);
      expect(documents, `${path} document loads`).toBe(1);
    }
  });

  test("the admin has one URL", async ({ page }) => {
    await page.goto("/en/admin");
    expect(pathOf(page)).toBe("/admin");
    await expect(page.getByLabel("Admin Token")).toBeVisible();
  });
});

test.describe("switching the language", () => {
  test("changes URL, navbar and page, and survives Back and Forward", async ({
    browser,
  }, testInfo) => {
    const { context, page, savedCookie } = await visitor(
      browser,
      testInfo,
      "en-US",
    );
    await page.goto("/en/about?x=1");
    // Let the links prefetch, so nothing of that may show up after the switch
    await page.waitForLoadState("networkidle");
    await switchLanguage(page, "Deutsch");
    await expectLanguage(page, "/about", "de");
    expect(new URL(page.url()).search).toBe("?x=1");
    expect(await savedCookie()).toBe("de");
    await page.waitForLoadState("networkidle");

    await page
      .locator("nav")
      .getByRole("link", { name: WORK_LABEL.de })
      .first()
      .click();
    await expectLanguage(page, "/projects", "de");
    await expect(page).toHaveTitle(/^Projekte/);
    await switchLanguage(page, "Français");
    await expectLanguage(page, "/fr/projects", "fr");

    for (let round = 0; round < 2; round++) {
      await page.goBack();
      await expectLanguage(page, "/about", "de");
      await expect(page).toHaveTitle(/^Über mich/);
      await page.goForward();
      await expectLanguage(page, "/fr/projects", "fr");
      await expect(page).toHaveTitle(/^Projets/);
    }
    await context.close();
  });

  test("goes to the plain home page when switching to German", async ({
    browser,
  }, testInfo) => {
    const { context, page } = await visitor(browser, testInfo, "en-US");
    await page.goto("/");
    await expectLanguage(page, "/en", "en");
    await switchLanguage(page, "Deutsch");
    await expectLanguage(page, "/", "de");
    await context.close();
  });
});
