import { createServerFn } from "@tanstack/react-start";
import { donationInterestInput } from "./donation-interest";

// Public submit-only endpoint. Records an offline expression of interest; never money received.
export const submitDonationInterest = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    // Honeypot filled → pretend success without storing.
    if (input && typeof input === "object" && "website" in input && (input as { website?: unknown }).website) return null;
    return donationInterestInput.parse(input);
  })
  .handler(async ({ data }) => {
    if (!data) return { ok: true as const };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("donation_interests").insert({
      donor_name: data.name, donor_phone: data.phone, donor_email: data.email ?? null, category: data.category,
      expected_amount: Number(data.amount), preferred_method: data.method, city: data.city ?? null, message: data.message ?? null,
    });
    if (error) { console.error("donation interest insert failed", error.message); return { ok: false as const }; }
    return { ok: true as const };
  });
