import { z } from "zod";
import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { registrationSchema, alumniListInput, registrationAddress } from "./alumni.schema";
import type { AlumniDatabase } from "./alumni.server";

export const registerAlumni = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => registrationSchema.parse(input))
  .handler(async ({ data }) => {
    const { insertRegistration } = await import("./alumni.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as SupabaseClient<AlumniDatabase>;
    return insertRegistration(data, row => db.from("alumni_registrations").insert(row));
  });

export const listAlumniRegistrations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => alumniListInput.parse(input ?? {}))
  .handler(async ({ data, context }) => {
    const { requireAlumniAdmin } = await import("./alumni.server");
    await requireAlumniAdmin(context);
    const { setResponseHeader } = await import("@tanstack/react-start/server");
    setResponseHeader("Cache-Control", "no-store");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as SupabaseClient<AlumniDatabase>;
    let query = supabaseAdmin.from("alumni_registrations").select("id,full_name,village,mobile,study_from,study_to,email,current_address,current_city,created_at", { count: "exact" });
    if (data.search) query = query.or(`full_name.ilike.%${data.search}%,village.ilike.%${data.search}%,mobile.ilike.%${data.search}%`);
    if (data.year) query = query.lte("study_from", data.year).gte("study_to", data.year);
    const { data: rows, error, count } = await query.order("created_at", { ascending: false }).order("id").range((data.page - 1) * 100, data.page * 100 - 1);
    if (error) throw new Error("Registrations unavailable. The alumni migration must be applied before this section can load.");
    return { rows: (rows ?? []).map(({ current_city, ...row }) => ({ ...row, current_address: registrationAddress({ current_address: row.current_address, current_city }) })), total: count ?? 0 };
  });

export const deleteAlumniRegistration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { requireAlumniAdmin } = await import("./alumni.server");
    await requireAlumniAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("alumni_registrations").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete");
    return { ok: true };
  });
