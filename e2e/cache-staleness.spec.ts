import { test, expect, type Page, type BrowserContext } from "@playwright/test";
import { registerUser, createBoard, cleanupE2EUser, type TestUser } from "./utils";

const TEST_USER: TestUser = {
  email: `e2e-cache-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@kanban.local`,
  password: "test-password-123",
  name: "E2E Cache User",
};

async function addCard(page: Page, title: string) {
  await page
    .getByRole("button", { name: /add card/i })
    .first()
    .click();
  const input = page.getByLabel(/card title/i).last();
  await input.fill(title);
  await input.press("Enter");
  await expect(page.getByText(title, { exact: true })).toBeVisible();
}

async function login(page: Page, user: TestUser) {
  await page.goto("/login");
  await page.getByLabel(/email/i).fill(user.email);
  await page.getByLabel(/password/i).fill(user.password);
  await page.getByRole("button", { name: /sign in/i }).click();
  await page.waitForURL("/", { timeout: 30_000 });
}

test.describe("Board cache freshness", () => {
  test.afterAll(async () => {
    await cleanupE2EUser(TEST_USER.email);
  });

  test("a fresh navigation after another session mutates the board sees the mutation", async ({
    browser,
  }) => {
    const ctxA: BrowserContext = await browser.newContext();
    const ctxB: BrowserContext = await browser.newContext();
    try {
      const pageA = await ctxA.newPage();
      const pageB = await ctxB.newPage();

      await registerUser(pageA, TEST_USER);
      const boardId = await createBoard(pageA, "Cache Staleness Board");
      const url = `/boards/${boardId}`;

      await addCard(pageA, "Initial card");

      // Second session (same user) hard-navigates to the board and sees the card.
      // Its page load also warms the server-side board snapshot cache entry.
      await login(pageB, TEST_USER);
      await pageB.goto(url);
      await expect(pageB.getByText("Initial card", { exact: true })).toBeVisible();

      // Take session B off the board page so no socket event can patch it:
      // the next navigation must read fresh data from the server cache path.
      await pageB.goto("/boards");

      await addCard(pageA, "Cache staleness card");

      await pageB.goto(url);
      await expect(pageB.getByText("Cache staleness card", { exact: true })).toBeVisible({
        timeout: 15_000,
      });
      await expect(pageB.getByText("Initial card", { exact: true })).toBeVisible();
    } finally {
      await ctxA.close();
      await ctxB.close();
    }
  });
});
