import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { donorPledgeContent as c } from "@/lib/event-content";
import { donorPledgeInput } from "@/lib/donor-pledge";
import { submitDonorPledge } from "@/lib/donor-pledge.functions";

const fields = ["donorName", "mobile", "email", "address", "amount", "message"] as const;
type Field = (typeof fields)[number];
const labels: Record<Field, string> = { donorName: c.name, mobile: c.mobile, email: c.email, address: c.address, amount: c.amount, message: c.message };

export function DonorPledgeForm() {
  const submit = useServerFn(submitDonorPledge);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [result, setResult] = useState<"success" | "duplicate" | "failure" | null>(null);
  const mutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => submit({ data }),
    onSuccess: r => setResult(!r.ok ? "failure" : r.duplicate ? "duplicate" : "success"),
    onError: () => setResult("failure"),
  });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const raw = { ...Object.fromEntries(fields.map(k => [k, String(f.get(k) ?? "")])), publishConsent: f.get("publishConsent") === "on", website: String(f.get("website") ?? "") };
    const parsed = donorPledgeInput.safeParse(raw);
    if (!parsed.success) {
      const next: Partial<Record<Field, string>> = {};
      for (const issue of parsed.error.issues) { const k = issue.path[0] as Field; next[k] ??= issue.message; }
      setErrors(next); return;
    }
    setErrors({}); setResult(null); mutation.mutate(raw);
  }

  if (result === "success" || result === "duplicate") {
    return <p role="status" className="rounded-xl border border-gold bg-surface-warm p-5 leading-7 text-navy">{result === "success" ? c.success : c.duplicate}</p>;
  }
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <p className="rounded-lg border border-maroon/30 bg-surface-warm p-4 text-sm leading-7 text-navy">{c.notice}</p>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {fields.map(k => (
        <div key={k} className="grid gap-1.5">
          <Label htmlFor={`pledge-${k}`} className="text-navy">{labels[k]}</Label>
          {k === "message"
            ? <Textarea id={`pledge-${k}`} name={k} rows={3} maxLength={1000} className="bg-card text-base" />
            : <Input id={`pledge-${k}`} name={k} className="min-h-12 bg-card text-base"
                inputMode={k === "mobile" ? "numeric" : k === "amount" ? "decimal" : undefined}
                type={k === "email" ? "email" : "text"} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `pledge-${k}-err` : undefined} />}
          {errors[k] ? <p id={`pledge-${k}-err`} className="text-sm font-bold text-destructive">{errors[k]}</p> : null}
        </div>
      ))}
      <label className="flex items-start gap-3 text-sm leading-6 text-navy"><input type="checkbox" name="publishConsent" className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-maroon)]" />{c.consent}</label>
      {result === "failure" ? <p role="alert" className="text-sm font-bold text-destructive">{c.failure}</p> : null}
      <Button type="submit" disabled={mutation.isPending} className="min-h-12 bg-maroon text-base font-bold text-white hover:bg-maroon/90">{mutation.isPending ? c.submitting : c.submit}</Button>
    </form>
  );
}
