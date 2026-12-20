import { expect, test } from "@playwright/test";

test.use({ actionTimeout: 10000 });
test.skip(process.env.SUPABASE_MOCK_TEST !== "1", "Run against the dedicated mock build");
test("confirmation, enrollment, and supervisor retry", async ({ page }) => {
  const user = {
    id: "00000000-0000-0000-0000-000000000001",
    aud: "authenticated",
    role: "authenticated",
    email: "test@example.invalid",
    created_at: "2026-01-01T00:00:00Z",
    app_metadata: {},
    user_metadata: {},
  };
  let team = "",
    role = "student",
    attempts = 0,
    deletions = 0;
  const reportScopes: (string | null)[] = [];
  let activity = 0;
  const saves: { p_snapshot: string; p_rows: Record<string, unknown>; p_replace: boolean }[] = [];
  await page.route("https://mock.supabase.invalid/**", async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    const headers = {
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "*",
      "access-control-allow-methods": "GET, POST, PUT, OPTIONS",
      "content-type": "application/json",
    };
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    if (url.pathname === "/rest/v1/rpc/record_activity") activity++;
    if (url.pathname.endsWith("/lesson_progress") || url.pathname.endsWith("/exam_attempts"))
      reportScopes.push(url.searchParams.get("team_id"));
    let body: unknown = null;
    if (url.pathname === "/functions/v1/delete-account") {
      expect(req.postDataJSON()).toEqual({ confirm: "DELETE" });
      deletions++;
      body = { deleted: true };
    } else if (url.pathname === "/auth/v1/signup") body = user;
    else if (url.pathname === "/auth/v1/token")
      body = {
        access_token: "mock-token",
        refresh_token: "mock-refresh",
        token_type: "bearer",
        expires_in: 3600,
        user,
      };
    else if (url.pathname === "/auth/v1/user") body = user;
    else if (url.pathname === "/auth/v1/logout") body = {};
    else if (url.pathname === "/rest/v1/profiles")
      body = team
        ? [
            { user_id: user.id, team_id: team, role, total_active_seconds: 120 },
            ...(url.searchParams.get("team_id") && role !== "student"
              ? [
                  {
                    user_id: "12345678-0000-0000-0000-000000000002",
                    team_id: team,
                    role: "student",
                    total_active_seconds: 60,
                  },
                ]
              : []),
          ]
        : [];
    else if (url.pathname === "/rest/v1/saves") body = [];
    else if (
      [
        "/rest/v1/lesson_progress",
        "/rest/v1/lab_progress",
        "/rest/v1/pit_faults",
        "/rest/v1/exam_attempts",
        "/rest/v1/team_stats",
        "/rest/v1/visits",
      ].includes(url.pathname)
    )
      body = [];
    else if (url.pathname === "/rest/v1/rpc/enroll") team = req.postDataJSON().p_team;
    else if (url.pathname === "/rest/v1/rpc/sync_progress") saves.push(req.postDataJSON());
    else if (url.pathname === "/rest/v1/rpc/verify_supervisor") {
      attempts++;
      body = attempts > 1;
      if (body) role = "supervisor";
    } else if (
      url.pathname !== "/rest/v1/rpc/record_visit" &&
      url.pathname !== "/rest/v1/rpc/sync_progress" &&
      url.pathname !== "/rest/v1/rpc/record_activity"
    )
      throw Error("Unexpected request: " + url.pathname);
    await route.fulfill({ status: 200, headers, body: JSON.stringify(body) });
  });
  await page.goto("/rookie-pit/");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  await page.getByRole("link", { name: "Preview two lessons" }).click();
  await expect(page.getByText(/Read-only/)).toBeVisible();
  await page.goto("/rookie-pit/");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("FRC team number").fill("1234");
  await page.locator('input[name="password"]').fill("password123");
  await page.getByLabel("Confirm password").fill("password123");
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await expect(
    page.getByText("Check your email to confirm your account, then sign in and choose your team."),
  ).toBeVisible();
  await page.getByLabel("Email").fill(user.email);
  await page.locator('input[name="password"]').fill("password123");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Enter your team number" })).toBeVisible();
  await page.getByLabel("FRC team number").fill("1234");
  await page.getByLabel("Supervisor", { exact: true }).check();
  await page.getByLabel("Supervisor code").fill("ABC123");
  await page.getByRole("button", { name: "Save team" }).click();
  await expect(page.getByRole("heading", { name: "Verify supervisor access" })).toBeVisible();
  await page.getByLabel("Supervisor code").fill("ABC123");
  await page.getByRole("button", { name: "Verify supervisor access" }).click();
  await page.getByRole("link", { name: "Progress dashboard" }).click();
  await expect(page).toHaveURL(/\/dashboard\/$/);
  await expect(page.getByRole("heading", { name: "Progress dashboard" })).toBeVisible();
  await expect(page.getByRole("table", { name: "Learner data" })).toBeVisible();
  expect(attempts).toBe(2);
  const rows = page.locator("tbody tr");
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText("12345678");
  await page.setViewportSize({ width: 375, height: 810 });
  await page.getByRole("button", { name: /Show details/ }).click();
  await expect(page.locator("tbody")).toContainText("Normalized gain");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: /Hide details/ }).click();
  await page.getByLabel("Include supervisors and admins").check();
  await expect(rows).toHaveCount(2);
  await page.goto("/rookie-pit/help/");
  await expect(page.getByText(/Team 1234 · supervisor/)).toBeVisible();
  await page.goto("/rookie-pit/pit/");
  await expect(page.getByText(/Staff preview/)).toBeVisible();
  await page.getByRole("link", { name: "Preview post-test" }).click();
  await expect(page).toHaveURL(/test\/post/);
  await expect(page.getByText(/Clear all four faults/)).toHaveCount(0);
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.goto("/rookie-pit/settings/");
  await page.getByRole("button", { name: "Reset progress" }).click();
  await page.getByRole("button", { name: "Confirm clear" }).click();
  await expect.poll(() => saves.some((save) => save.p_replace)).toBe(true);
  const reset = saves.find((save) => save.p_replace)!;
  expect(typeof reset.p_snapshot).toBe("string");
  expect(Array.isArray(reset.p_rows.lesson_progress)).toBe(true);
  await page.getByText("Change password", { exact: true }).click();
  await page.getByLabel("New password (8 or more characters)").fill("mock-password");
  await page.getByLabel("Confirm new password").fill("mock-password");
  await page.getByRole("button", { name: "Update password" }).click();
  await expect(page.getByText("Password updated.")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByText("You’re signed out.")).toBeVisible();
  await expect(page).toHaveURL(/rookie-pit\/$/);
  role = "student";
  await page.getByLabel("Email").fill(user.email);
  await page.locator('input[name="password"]').fill("mock-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByText(/Team 1234 · student/)).toBeVisible();
  await page.goto("/rookie-pit/dashboard/");
  await expect(page.getByText(/Only verified supervisors/)).toBeVisible();
  await expect(page.getByRole("table")).toHaveCount(0);
  await page.goto("/rookie-pit/test/post/");
  await expect(page.getByRole("heading", { name: "Start with the pre-test" })).toBeVisible();
  const view = page.getByRole("combobox", { name: "View as", exact: true });
  await expect(view).toHaveCount(0);
  await page.evaluate((id) => sessionStorage.setItem("rookie-pit:view:" + id, "supervisor"), user.id);
  await page.goto("/rookie-pit/dashboard/");
  await expect(page.getByText(/Only verified supervisors/)).toBeVisible();
  await expect(view).toHaveCount(0);
  await page.evaluate((id) => sessionStorage.removeItem("rookie-pit:view:" + id), user.id);
  role = "admin";
  await page.reload();
  await expect(view).toHaveValue("admin");
  await expect(page.getByRole("combobox", { name: "Team ID", exact: true })).toBeVisible();
  await expect.poll(() => reportScopes.includes(null)).toBe(true);
  await view.selectOption({ label: "Student" });
  await expect(page.getByRole("heading", { name: "Start learning" })).toBeVisible();
  await expect(view).toHaveValue("student");
  const written = saves.length,
    timed = activity;
  await page.getByRole("radio", { name: "New to coding" }).check();
  await page.reload();
  await expect(page.getByRole("radio", { name: "New to coding" })).toBeChecked();
  await page.goto("/rookie-pit/dashboard/");
  await expect(page.getByText(/Only verified supervisors/)).toBeVisible();
  await page.goto("/rookie-pit/settings/");
  await expect(view).toHaveValue("student");
  await expect(page.getByText("Delete account", { exact: true })).toHaveCount(0);
  await page.goto("/rookie-pit/pit/");
  await expect(page.getByRole("heading", { name: "Start with the pre-test" })).toBeVisible();
  reportScopes.length = 0;
  await page.setViewportSize({ width: 375, height: 810 });
  await view.selectOption({ label: "Instructor" });
  await expect(view).toHaveValue("supervisor");
  await expect(page.getByRole("combobox", { name: "Team ID", exact: true })).toHaveCount(0);
  await expect(rows).toContainText("12345678");
  expect(reportScopes).toEqual(["eq.1234", "eq.1234"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto("/rookie-pit/pit/");
  await expect(page.getByText(/Staff preview/)).toBeVisible();
  expect(saves).toHaveLength(written);
  expect(activity).toBe(timed);
  await view.selectOption({ label: "Admin" });
  await expect(view).toHaveValue("admin");
  await expect(page.getByRole("combobox", { name: "Team ID", exact: true })).toBeVisible();
  role = "student";
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.goto("/rookie-pit/settings/");
  await page.getByText("Delete account", { exact: true }).click();
  await page.getByLabel("Current password").fill("mock-password");
  const remove = page.getByRole("button", { name: "Permanently delete my account" });
  await remove.click();
  await expect(page.getByText(/Enter your current password/)).toBeVisible();
  expect(deletions).toBe(0);
  await page.getByLabel("Type DELETE to confirm").fill("DELETE");
  await remove.click();
  await expect(page.getByText("Your account was deleted.")).toBeVisible();
  expect(deletions).toBe(1);
});
