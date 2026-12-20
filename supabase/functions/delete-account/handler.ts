const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "OPTIONS, POST",
};
const reply = (status: number) =>
  Response.json({ deleted: status === 200 }, { status, headers });

type AccountActions = {
  identify(token: string): Promise<string | null>;
  recentPassword(token: string, id: string): Promise<boolean>;
  remove(id: string): Promise<boolean>;
};

export async function handle(request: Request, actions: AccountActions) {
  if (request.method === "OPTIONS") return new Response(null, { headers });
  if (request.method !== "POST") return reply(405);
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/i)
    ?.[1];
  if (!token) return reply(401);
  try {
    const body = await request.json().catch(() => null);
    if (body?.confirm !== "DELETE") return reply(400);
    const id = await actions.identify(token);
    if (!id) return reply(401);
    if (!await actions.recentPassword(token, id)) return reply(403);
    // Only the verified session supplies the deletion target.
    return reply(await actions.remove(id) ? 200 : 500);
  } catch {
    return reply(500);
  }
}

export function recentPassword(
  claims: {
    sub?: string;
    amr?: Array<string | { method: string; timestamp: number }>;
  } | undefined,
  id: string,
  now = Date.now() / 1000,
) {
  return claims?.sub === id &&
    !!claims.amr?.some((a) =>
      typeof a === "object" && a.method === "password" &&
      a.timestamp <= now + 30 && a.timestamp >= now - 300
    );
}
