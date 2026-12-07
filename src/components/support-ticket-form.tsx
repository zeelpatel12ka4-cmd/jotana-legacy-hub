import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { LifeBuoy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supportTicketContent as c } from "@/lib/event-content";
import { PROBLEM_TYPES, TICKET_FIELD_ORDER, ticketFieldErrors, type TicketField } from "@/lib/support-ticket";
import { submitSupportTicket } from "@/lib/support-ticket.functions";

const empty: Record<TicketField, string> = { name: "", phone: "", email: "", problemType: "", reference: "", description: "" };

export function SupportTicketSection() {
  const submit = useServerFn(submitSupportTicket);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Partial<Record<TicketField, string>>>({});
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ticket, setTicket] = useState<string | null>(null);
  const set = (f: TicketField) => (e: { target: { value: string } }) => setForm(p => ({ ...p, [f]: e.target.value }));
  async function onSubmit(e: FormEvent) {
    e.preventDefault(); setFailed(false);
    const errs = ticketFieldErrors(form); setErrors(errs);
    const first = TICKET_FIELD_ORDER.find(f => errs[f]);
    if (first) { document.getElementById(`t-${first}`)?.focus(); return; }
    setBusy(true);
    try { setTicket((await submit({ data: { ...form, website } })).ticketNumber); } catch { setFailed(true); } finally { setBusy(false); }
  }
  const field = (f: TicketField, label: string, input: React.ReactNode, required = false) => (
    <div className="grid gap-2">
      <Label htmlFor={`t-${f}`} className="text-base font-bold leading-7">{label}{required ? " *" : ""}</Label>
      {input}
      {errors[f] ? <p id={`t-${f}-err`} className="text-sm text-destructive">{errors[f]}</p> : null}
    </div>
  );
  const aria = (f: TicketField) => ({ id: `t-${f}`, "aria-invalid": Boolean(errors[f]), "aria-describedby": errors[f] ? `t-${f}-err` : undefined });
  return (
    <section aria-labelledby="ticket-title" className="donate-info mt-10 rounded-lg border border-border border-t-2 border-t-gold bg-card p-5 sm:p-7">
      <h2 id="ticket-title" className="flex items-start gap-2 text-xl font-bold leading-8 text-primary"><LifeBuoy className="mt-1 h-5 w-5 shrink-0 text-gold-dark" aria-hidden="true" />{c.heading}</h2>
      <p className="mt-3 text-sm leading-7 text-muted-foreground">{c.intro}</p>
      {ticket ? (
        <div role="status" aria-live="polite" className="mt-5 rounded-lg border-2 border-primary bg-primary/5 p-5">
          <p className="text-lg font-bold text-primary">{c.doneTitle}</p>
          <p className="mt-2 text-base">{c.doneNumber}: <strong className="text-xl">{ticket}</strong></p>
          <p className="mt-2 text-sm leading-6">{c.doneBody}</p>
        </div>
      ) : !open ? (
        <Button type="button" variant="outline" className="mt-5 min-h-12 h-auto whitespace-normal" aria-expanded={false} onClick={() => setOpen(true)}>{c.open}</Button>
      ) : (
        <form noValidate onSubmit={onSubmit} className="mt-5 grid gap-5">
          <p className="text-sm font-semibold text-muted-foreground">{c.notPayment}</p>
          {field("name", c.name, <Input {...aria("name")} className="min-h-12" value={form.name} onChange={set("name")} placeholder={c.namePlaceholder} autoComplete="name" maxLength={80} />, true)}
          {field("phone", c.phone, <Input {...aria("phone")} className="min-h-12" value={form.phone} onChange={set("phone")} placeholder={c.phonePlaceholder} inputMode="numeric" autoComplete="tel-national" maxLength={10} />, true)}
          {field("email", c.email, <Input {...aria("email")} type="email" className="min-h-12" value={form.email} onChange={set("email")} placeholder={c.emailPlaceholder} autoComplete="email" maxLength={120} />)}
          {field("problemType", c.problemType, <select {...aria("problemType")} value={form.problemType} onChange={set("problemType")} className="min-h-12 w-full rounded-md border border-input bg-background px-3 text-base">
            <option value="">{c.problemPlaceholder}</option>{PROBLEM_TYPES.map(p => <option key={p} value={p}>{c.problemTypes[p]}</option>)}
          </select>, true)}
          {field("reference", c.reference, <Input {...aria("reference")} className="min-h-12" value={form.reference} onChange={set("reference")} placeholder={c.referencePlaceholder} maxLength={100} />)}
          {field("description", c.description, <textarea {...aria("description")} rows={4} value={form.description} onChange={set("description")} placeholder={c.descriptionPlaceholder} maxLength={1000} className="w-full rounded-md border border-input bg-background px-3 py-2 text-base" />)}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={website} onChange={e => setWebsite(e.target.value)} />
          {failed ? <p role="alert" className="text-sm text-destructive">{c.errSubmit}</p> : null}
          <Button type="submit" className="min-h-12 h-auto w-full whitespace-normal" disabled={busy}>{busy ? c.submitting : c.submit}</Button>
        </form>
      )}
    </section>
  );
}
