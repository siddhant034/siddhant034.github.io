import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", error => errors.push(error.message));

try {
  const targetUrl = process.env.COMMAND_MENU_URL || "http://127.0.0.1:4173/command-menu/";
  await page.goto(targetUrl, { waitUntil: "networkidle" });
  const opener = page.locator("#open-menu");
  const search = page.locator("#command-search");
  const dialog = page.locator('[role="dialog"]');
  const listbox = page.getByRole("listbox", { name: "Commands" });
  const options = page.getByRole("option");

  // The global shortcut should open the modal and expose a complete combobox/listbox relationship.
  await page.keyboard.press("Control+k");
  await dialog.waitFor({ state: "visible" });
  if (await search.getAttribute("role") !== "combobox") throw new Error("Search should expose the combobox role");
  if (await search.getAttribute("aria-controls") !== "command-list") throw new Error("Combobox should control the command list");
  if (await search.getAttribute("aria-expanded") !== "true") throw new Error("Search aria-expanded should be true when open");
  if (!(await search.evaluate(el => el === document.activeElement))) throw new Error("Search should receive focus on open");
  if (await listbox.count() !== 1) throw new Error("Command listbox should be present");
  if (await options.count() !== 5) throw new Error("All five commands should be available");
  if (await page.getByRole("group", { name: "Workspace" }).count() !== 1) throw new Error("Workspace group should have an accessible name");
  if (await options.first().getAttribute("aria-selected") !== "true") throw new Error("First command should initially be selected");

  const initialActive = await search.getAttribute("aria-activedescendant");
  await page.keyboard.press("ArrowDown");
  if (await search.getAttribute("aria-activedescendant") === initialActive) throw new Error("ArrowDown should move the active command");
  await page.keyboard.press("ArrowUp");
  if (await search.getAttribute("aria-activedescendant") !== initialActive) throw new Error("ArrowUp should restore the first command");
  await page.keyboard.press("End");
  if (await options.last().getAttribute("aria-selected") !== "true") throw new Error("End should select the last command");
  await page.keyboard.press("ArrowDown");
  if (await options.first().getAttribute("aria-selected") !== "true") throw new Error("ArrowDown should wrap from the last command to the first");
  await page.keyboard.press("Home");
  if (await options.first().getAttribute("aria-selected") !== "true") throw new Error("Home should select the first command");

  // The search input is the only tab stop; Tab and Shift+Tab must remain in the modal.
  await page.keyboard.press("Tab");
  if (!(await search.evaluate(el => el === document.activeElement))) throw new Error("Tab should remain inside the dialog");
  await page.keyboard.press("Shift+Tab");
  if (!(await search.evaluate(el => el === document.activeElement))) throw new Error("Shift+Tab should remain inside the dialog");

  // A shortcut invoked from the document restores focus outside the dialog on close.
  await page.keyboard.press("Escape");
  if (!(await dialog.isHidden())) throw new Error("Escape should close the dialog");
  if (!(await opener.evaluate(el => el === document.activeElement))) throw new Error("Shortcut dismissal should restore focus to the menu trigger");

  // When opened from the trigger, command execution should restore focus to that trigger.
  await opener.click();
  await search.fill("theme");
  if (await options.count() !== 1) throw new Error("Search should filter to the matching command");
  if (await options.first().getAttribute("aria-selected") !== "true") throw new Error("Filtered command should be selected");
  await page.keyboard.press("Enter");
  if (!(await page.locator("body").evaluate(el => el.classList.contains("dark")))) throw new Error("Theme command did not toggle dark mode");
  if (!(await dialog.isHidden())) throw new Error("Dialog should close after running a command");
  if (!(await opener.evaluate(el => el === document.activeElement))) throw new Error("Focus should return to the invoking trigger after command");

  await opener.click();
  await search.fill("no-such-command");
  if (!(await page.getByText("No matching commands").isVisible())) throw new Error("Empty state should be shown");
  if (await search.getAttribute("aria-activedescendant")) throw new Error("Empty state should not leave a stale active descendant");
  await page.keyboard.press("Escape");
  if (!(await dialog.isHidden())) throw new Error("Escape should close the dialog");

  await opener.click();
  await page.locator("#menu-overlay").click({ position: { x: 4, y: 4 } });
  if (!(await dialog.isHidden())) throw new Error("Backdrop click should close the dialog");
  if (!(await opener.evaluate(el => el === document.activeElement))) throw new Error("Backdrop dismissal should restore focus to the trigger");

  if (errors.length) throw new Error("Browser errors: " + errors.join("; "));
  console.log("Command Menu smoke tests passed: shortcut/open focus, combobox/listbox semantics, groups, keyboard navigation, focus trap, search/execute, focus restoration, empty state, Escape, backdrop dismissal.");
} finally {
  await browser.close();
}
