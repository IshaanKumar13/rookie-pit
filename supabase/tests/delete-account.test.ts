import { handle, recentPassword } from "../functions/delete-account/handler.ts";

Deno.test("Only a recent password login for the current account qualifies", () => {
  const event = { method: "password", timestamp: 800 };
  for (
    const [claims, expected] of [
      [{ sub: "user", amr: [event] }, true],
      [{ sub: "user", amr: [{ ...event, timestamp: 699 }] }, false],
      [{ sub: "user", amr: [{ ...event, method: "otp" }] }, false],
      [{ sub: "user", amr: ["password"] }, false],
      [{ sub: "other", amr: [event] }, false],
      [{ sub: "user" }, false],
    ] as const
  ) {
    if (
      recentPassword(
        { ...claims, amr: "amr" in claims ? [...claims.amr] : [] },
        "user",
        1000,
      ) !== expected
    ) throw Error("Wrong password freshness decision");
  }
});
Deno.test("Refuse incomplete requests and always use the verified owner", async () => {
  const removed: string[] = [];
  const actions = {
    identify: (token: string) =>
      Promise.resolve(token === "invalid" ? null : "owner"),
    recentPassword: (token: string) => Promise.resolve(token === "recent"),
    remove: (id: string) => {
      removed.push(id);
      return Promise.resolve(true);
    },
  };
  for (
    const [token, confirm, status] of [
      ["", "DELETE", 401],
      ["invalid", "DELETE", 401],
      ["recent", "", 400],
      ["old", "DELETE", 403],
      ["recent", "DELETE", 200],
    ] as const
  ) {
    const response = await handle(
      new Request("https://example.invalid", {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
        body: JSON.stringify({ confirm }),
      }),
      actions,
    );
    if (response.status !== status) {
      throw Error("Unexpected deletion status " + response.status);
    }
  }
  if (removed.join() !== "owner") throw Error("Unexpected deletion");
});
