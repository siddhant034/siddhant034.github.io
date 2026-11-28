import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", error => errors.push(error.message));

try {
  await page.goto("http://127.0.0.1:4173/command-menu/", { waitUntil: "networkidle" });
  const opener = page.locator("#open-menu");
  const search = page.locator("#command-search");
  const dialog = page.locator('[role="dialog"]');

  await opener.click();
  await dialog.waitFor({ state: "visible" });
  if (await search.getAttribute("aria-expanded") !== "true") throw new Error("Search aria-expanded should be true when open");
  if (!(await search.evaluate(el => el === document.activeElement))) throw new Error("Search should receive focus on open");

  await search.fill("theme");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  if (!(await page.locator("body").evaluate(el => el.classList.contains("dark")))) throw new Error("Theme command did not toggle dark mode");
  if (!(await dialog.isHidden())) throw new Error("Dialog should close after running a command");
  if (!(await opener.evaluate(el => el === document.activeElement))) throw new Error("Focus should return to opener after command");

  await opener.click();
  await search.fill("no-such-command");
  if (!(await page.getByText("No matching commands").isVisible())) throw new Error("Empty state should be shown");
  await page.keyboard.press("Escape");
  if (!(await dialog.isHidden())) throw new Error("Escape should close the dialog");

  await opener.click();
  await page.locator("#menu-overlay").click({ position: { x: 4, y: 4 } });
  if (!(await dialog.isHidden())) throw new Error("Backdrop click should close the dialog");

  if (errors.length) throw new Error("Browser errors: " + errors.join("; "));
  console.log("Command Menu smoke tests passed: open/focus, search/execute, focus restore, empty state, Escape, backdrop dismissal.");
} finally {
  await browser.close();
}
