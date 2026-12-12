import { registrationSchema, toRow, type Registration } from "./alumni.schema";

export type RegistrationResult = { status: "created" | "duplicate" | "error" };
export async function insertRegistration(
  input: unknown,
  insert: (row: ReturnType<typeof toRow>) => PromiseLike<{ error: { code?: string } | null }>,
): Promise<RegistrationResult> {
  const data = registrationSchema.parse(input);
  const { error } = await insert(toRow(data));
  if (!error) return { status: "created" };
  return { status: error.code === "23505" ? "duplicate" : "error" };
}

export async function requireAlumniAdmin(context: {
  userId: string;
  supabase: {
    rpc: (
      fn: "has_role",
      args: { _user_id: string; _role: "admin" },
    ) => PromiseLike<{ data: unknown }>;
  };
}) {
  const { data } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (data !== true) throw new Error("Forbidden");
}

export type AlumniRow = Omit<Registration, "email" | "current_address" | "website"> & {
  id: string;
  email: string | null;
  current_address: string | null;
  created_at: string;
  mobile_normalized: string;
};
export type AlumniDatabase = {
  public: {
    Tables: {
      alumni_registrations: {
        Row: AlumniRow;
        Insert: ReturnType<typeof toRow>;
        Update: Partial<ReturnType<typeof toRow>>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
