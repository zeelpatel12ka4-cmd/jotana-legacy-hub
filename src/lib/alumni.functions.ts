import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { registrationSchema, registrationAddress, toRow } from "./alumni.schema";

/** Public /myposter form: server-only insert; duplicate mobile is reported, never overwritten. */
export const registerAlumni = createServerFn({ method: "POST" })
  .inputValidator((d) => registrationSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("alumni_registrations").insert(toRow(data));
    if (error) {
      if (error.code === "23505") return { status: "duplicate" as const };
      console.error("registerAlumni", error.message);
      return { status: "error" as const };
    }
    return { status: "created" as const };
  });

type AdminCtx = { supabase: { rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: unknown }> }; userId: string };
async function requireAdmin(context: AdminCtx) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (data !== true) throw new Error("Not authorised");
}

export const listAlumniRegistrations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error, count } = await supabaseAdmin
      .from("alumni_registrations")
      .select("id, full_name, village, mobile, study_from, study_to, email, current_address, current_city, created_at", { count: "exact" })
      .order("created_at", { ascending: false })
      .limit(10000);
    if (error) throw new Error("Could not load registrations");
    return {
      total: count ?? 0,
      rows: data.map(({ current_city, ...row }) => ({ ...row, current_address: registrationAddress({ current_address: row.current_address, current_city }) })),
    };
  });

export const deleteAlumniRegistration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("alumni_registrations").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete");
    return { ok: true };
  });
