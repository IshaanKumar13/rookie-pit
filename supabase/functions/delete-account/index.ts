import { createClient } from "npm:@supabase/supabase-js@2.120.1";
import { handle, recentPassword } from "./handler.ts";

const url = Deno.env.get("SUPABASE_URL")!;
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const auth =
  createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, options).auth;
Deno.serve((request) =>
  handle(request, {
    async identify(token) {
      const { data, error } = await auth.getUser(token);
      return error ? null : data.user.id;
    },
    async recentPassword(token, id) {
      const { data } = await auth.getClaims(token);
      return recentPassword(data?.claims, id);
    },
    async remove(id) {
      const admin = createClient(
        url,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
        options,
      );
      const result = await admin.auth.admin.deleteUser(id);
      return !result.error;
    },
  })
);
