import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertAdmin, followUpUpdateInput, summarizeInterests, summarizeOnline } from "./admin-donations";

type Ctx = { supabase: { rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: unknown }> }; userId: string };
async function requireAdmin(context: Ctx) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  assertAdmin(data);
}

// Lets the designated verified account claim the first admin role; the database enforces the email check.
export const claimInitialAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("claim_initial_admin");
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    return { claimed: data === true, isAdmin: isAdmin === true };
  });

export const getAdminDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [online, interests] = await Promise.all([
      supabaseAdmin.from("donations").select("txnid, amount, category, donor_name, donor_email, donor_phone, status, mode, payu_mihpayid, payu_payment_mode, verified_at")
        .eq("status", "success").order("verified_at", { ascending: false }).limit(500),
      supabaseAdmin.from("donation_interests").select("id, donor_name, donor_phone, donor_email, category, expected_amount, preferred_method, city, message, follow_up_status, created_at")
        .order("created_at", { ascending: false }).limit(500),
    ]);
    if (online.error || interests.error) throw new Error("Could not load records");
    const onlineRows = online.data.map(r => ({ ...r, amount: Number(r.amount) }));
    const interestRows = interests.data.map(r => ({ ...r, expected_amount: Number(r.expected_amount) }));
    return { online: onlineRows, onlineSummary: summarizeOnline(onlineRows), interests: interestRows, interestSummary: summarizeInterests(interestRows) };
  });

export const updateInterestStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => followUpUpdateInput.parse(input))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("donation_interests")
      .update({ follow_up_status: data.status, updated_at: new Date().toISOString() }).eq("id", data.id);
    if (error) throw new Error("Update failed");
    return { ok: true };
  });
