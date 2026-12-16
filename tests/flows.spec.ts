import { expect, test, type Page } from "@playwright/test";

/*
 * The two lead flows, end to end through the real UI, at desktop and mobile widths. The preview
 * runs with LEADS_DRY_RUN=1 (.dev.vars), so submissions are accepted and logged, never sent.
 */

async function fresh(page: Page) {
  // Every test sends from its own address: the rate limit is 5 a minute for each.
  const ip = `198.51.100.${1 + Math.floor(Math.random() * 250)}`;
  await page.route("**/api/**", (r) => r.continue({ headers: { ...r.request().headers(), "cf-connecting-ip": ip } }));
  await page.addInitScript(() => {
    sessionStorage.setItem("caremesa_loaded", "1");
    localStorage.setItem("cm_consent", "essential");
  });
}

/** Collects the analytics events the page sends. */
async function listen(page: Page) {
  const events: { event: string; props: Record<string, unknown> }[] = [];
  await page.exposeFunction("__track", (e: { event: string; props: Record<string, unknown> }) => events.push(e));
  await page.addInitScript(() =>
    window.addEventListener("cm:track", (e) => (window as unknown as { __track: (d: unknown) => void }).__track((e as CustomEvent).detail)),
  );
  return events;
}

test("care request: the three steps, then the thank-you page", async ({ page }) => {
  await fresh(page);
  const events = await listen(page);
  await page.goto("/request");
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: /^Dementia care/ }).click();
  await page.getByRole("button", { name: /^Companionship/ }).click();
  await page.getByRole("button", { name: "Next" }).click();

  await expect(page.getByRole("heading", { name: "When" })).toBeFocused();
  await expect(page.getByText("Step 2 of 3").filter({ visible: true })).toBeVisible();

  // Nothing picked yet: the error is announced and focus goes to the first day.
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("Pick at least one day.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Mon", exact: true })).toBeFocused();

  await page.getByRole("button", { name: "Tue", exact: true }).click();
  await page.getByRole("button", { name: "Thu", exact: true }).click();
  await page.getByLabel("Start time").fill("10:00");
  await page.getByLabel("End time").fill("14:00");
  await page.getByRole("button", { name: "Next" }).click();

  await expect(page.getByRole("heading", { name: "Contact" })).toBeFocused();
  await page.getByLabel("Your name").fill("Test Family");
  await page.getByLabel("Phone").fill("760 555 0100");
  await page.getByLabel("Email").fill("family@example.com");
  await page.getByLabel("Who is the care for?").fill("Test Parent");
  await page.getByRole("button", { name: "Send request" }).click();

  await expect(page).toHaveURL(/\/request\/thanks\?service=dementia$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Thank you/i);
  await expect(page.getByRole("link", { name: "Read more about dementia care" })).toHaveAttribute("href", "/services/dementia-care");

  // Funnel events, in order, with no personal data anywhere in them.
  const names = events.map((e) => e.event);
  expect(names).toEqual(["request_step", "request_start", "request_step", "request_step", "request_submit"]);
  expect(events.map((e) => e.props.step).filter(Boolean)).toEqual([1, 2, 3]);
  expect(JSON.stringify(events)).not.toMatch(/Test Family|Test Parent|555|example\.com/);
});

for (const [path, service] of [["/", null], ["/services/dementia-care", "dementia"]] as const) {
  test(`callback form on ${path}: errors, then a request that ends on the thank-you page`, async ({ page }) => {
    await fresh(page);
    const events = await listen(page);
    await page.goto(path);
    await page.waitForTimeout(400);
    const form = page.getByRole("form", { name: "Request a call" });
    const button = form.getByRole("button", { name: "Request a call" });
    await button.scrollIntoViewIfNeeded();
    for (const el of [form.getByLabel("Name"), form.getByLabel("Phone"), form.getByLabel("What\u2019s going on?"), button]) expect((await el.boundingBox())!.height).toBeGreaterThanOrEqual(44);

    // Empty: both errors in words, focus on the first.
    await button.click();
    await expect(form.getByText("Tell us your name.")).toBeVisible();
    await expect(form.getByText("Add a phone number with area code.")).toBeVisible();
    await expect(form.getByLabel("Name")).toBeFocused();

    await form.getByLabel("Name").fill("Test Family");
    await form.getByLabel("Phone").fill("760 555 0100");
    await form.getByLabel("What\u2019s going on?").fill("My mother needs some company.");
    const sent = page.waitForRequest("**/api/request");
    await button.click();
    const body = (await sent).postDataJSON();
    expect(body).toEqual({ type: "callback", name: "Test Family", phone: "760 555 0100", message: "My mother needs some company.", website: "", ...(service ? { service } : {}) });
    await expect(page).toHaveURL(service ? /\/request\/thanks\?service=dementia$/ : /\/request\/thanks$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Thank you/i);

    expect(events.map((e) => e.event)).toEqual(["request_start", "request_submit"]);
    expect(events[1].props).toEqual({ services: service ?? "unspecified", count: service ? 1 : 0, form: "callback" });
    expect(JSON.stringify(events)).not.toMatch(/Test Family|555|company/);
  });
}

test("callback requests: the server checks them too, drops bots, and limits how many", async ({ request }, info) => {
  test.skip(info.project.name !== "desktop", "one project: the limit is shared");
  // Its own address, so the limit here does not touch the other tests' submissions.
  const post = (data: object) => request.post("/api/request", { data, headers: { "cf-connecting-ip": "203.0.113.7" } });
  const good = { type: "callback", name: "Test Family", phone: "760 555 0100", message: "" };
  const bad = await post({ ...good, name: "", phone: "12" });
  expect(bad.status()).toBe(422);
  expect((await bad.json()).errors).toEqual({ name: "Tell us your name.", phone: "Add a phone number with area code." });
  expect((await post({ ...good, service: "nope" })).status()).toBe(422);
  // A filled trap looks like success and is dropped, even with nothing else valid.
  expect((await post({ type: "callback", website: "http://spam.example" })).status()).toBe(200);
  const rest = [];
  for (let i = 0; i < 6; i++) rest.push((await post(good)).status());
  expect(rest[0]).toBe(200);
  expect(rest).toContain(429);
});

test("care request from a service page starts at step one with the service selected", async ({ page }) => {
  await fresh(page);
  await page.goto("/services/live-in-care");
  await page.getByRole("link", { name: "Request live-in care" }).click();
  await expect(page).toHaveURL(/\/request\?services=live-in$/);
  await expect(page.getByRole("button", { name: /Live-in care/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Step 1 of 3").filter({ visible: true })).toBeVisible();
});

test("caregiver application: errors, then a successful submit", async ({ page }) => {
  await fresh(page);
  await page.goto("/caregivers/join");

  await page.getByRole("button", { name: "Send application" }).click();
  await expect(page.getByLabel("Your name")).toBeFocused();
  await expect(page.getByText("Pick at least one town.")).toBeVisible();

  await page.getByLabel("Your name").fill("Test Applicant");
  await page.getByLabel("Phone").fill("760 555 0101");
  await page.getByLabel("Email").fill("applicant@example.com");
  await page.getByRole("checkbox", { name: "Vista", exact: true }).check();
  await page.getByRole("checkbox", { name: "San Marcos", exact: true }).check();
  await page.getByRole("checkbox", { name: "Mon", exact: true }).check();
  await page.getByRole("checkbox", { name: "Sat", exact: true }).check();
  await page.getByLabel("Your caregiving experience").fill("Three years with a home care agency.");
  await page.getByRole("checkbox", { name: "CHHA", exact: true }).check();
  await page.getByRole("button", { name: "Send application" }).click();

  await expect(page.getByRole("status").filter({ hasText: "We have your application" })).toBeVisible();
  await expect(page.getByText("Thank you, Test.")).toBeVisible();
});

test("the honeypot is invisible and out of the tab order", async ({ page }) => {
  await fresh(page);
  await page.goto("/contact");
  const trap = page.locator('input[name="website"]');
  await expect(trap).toHaveCount(1);
  await expect(trap).not.toBeInViewport();
  await expect(trap).toHaveAttribute("tabindex", "-1");
});
