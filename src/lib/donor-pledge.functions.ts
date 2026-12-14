import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { donorPledgeInput, updateDonorPledgeInput } from "./donor-pledge";
import { isUniqueViolation } from "./leaderboard";
import { requireLeaderboardAdmin } from "./leaderboard.functions";

// Public submit-only. A pledge is never a payment, never counted, never auto-published.
export const submitDonorPledge = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    if (input && typeof input === "object" && "website" in input && (input as { website?: unknown }).website) return null;
    return donorPledgeInput.parse(input);
  })
  .handler(async ({ data }) => {
    if (!data) return { ok: true as const, duplicate: false };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("donor_pledges").insert({
      donor_name: data.donorName, mobile: data.mobile, email: data.email, address: data.address,
      pledged_amount: data.amount, message: data.message, publish_consent: data.publishConsent,
    });
    if (isUniqueViolation(error)) return { ok: true as const, duplicate: true };
    if (error) { console.error("donor pledge insert failed", error.message); return { ok: false as const, duplicate: false }; }
    return { ok: true as const, duplicate: false };
  });

export const listDonorPledges = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireLeaderboardAdmin(context);
    setResponseHeader("Cache-Control", "no-store");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.from("donor_pledges")
      .select("id, donor_name, mobile, email, address, pledged_amount, message, publish_consent, status, admin_publish_approved, admin_note, reviewed_at, created_at")
      .order("created_at", { ascending: false }).limit(500);
    if (error) throw new Error("Pledges could not be loaded");
    return (data ?? []).map(r => ({ ...r, pledged_amount: r.pledged_amount === null ? null : Number(r.pledged_amount) }));
  });

export const updateDonorPledge = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => updateDonorPledgeInput.parse(input))
  .handler(async ({ data, context }) => {
    await requireLeaderboardAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: current } = await supabaseAdmin.from("donor_pledges").select("publish_consent").eq("id", data.id).maybeSingle();
    if (!current) throw new Error("Pledge not found");
    if (data.adminPublishApproved && !current.publish_consent) throw new Error("Donor did not consent to publication – દાતાની સંમતિ નથી");
    const { error } = await supabaseAdmin.from("donor_pledges").update({
      status: data.status, admin_publish_approved: data.adminPublishApproved, admin_note: data.adminNote,
      reviewed_by: context.userId, reviewed_at: new Date().toISOString(),
    }).eq("id", data.id);
    if (isUniqueViolation(error)) throw new Error("Another open pledge exists for this mobile");
    if (error) throw new Error("Pledge could not be updated");
    return { ok: true };
  });
