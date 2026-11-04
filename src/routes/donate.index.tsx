import { useState, type ChangeEvent, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { donateContent, supportContent, supportProjects } from "@/lib/event-content";
import { donationInput, initiateDonation } from "@/lib/donation.functions";

export const Route = createFileRoute("/donate/")({
  head: () => ({
    meta: [
      { title: "ઓનલાઇન સહયોગ | અમૃત મહોત્સવ 2026 | શ્રી જોટાણા કેળવણી મંડળ" },
      { name: "description", content: "શ્રી જોટાણા કેળવણી મંડળના શૈક્ષણિક વિકાસ સંકલ્પો માટે PayU દ્વારા ઓનલાઇન સહયોગ." },
      { property: "og:title", content: "ઓનલાઇન સહયોગ | અમૃત મહોત્સવ 2026" },
      { property: "og:description", content: "PayU દ્વારા સુરક્ષિત ઓનલાઇન સહયોગ." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DonatePage,
});

function DonatePage() {
  const start = useServerFn(initiateDonation);
  const categories = [supportContent.generalCategory, ...supportProjects.map(p => p.title)];
  const [form, setForm] = useState({ amount: "", category: categories[0], name: "", email: "", phone: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setForm({ ...form, [k]: e.target.value }); setError(""); };

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!donationInput.safeParse(form).success) { setError(donateContent.invalid); return; }
    setBusy(true);
    try {
      const res = await start({ data: form });
      if ("error" in res) { setError(res.error === "not_configured" ? donateContent.notConfigured : donateContent.serverError); setBusy(false); return; }
      const f = document.createElement("form");
      f.method = "POST"; f.action = res.action;
      for (const [k, v] of Object.entries(res.fields)) { const i = document.createElement("input"); i.type = "hidden"; i.name = k; i.value = v; f.appendChild(i); }
      document.body.appendChild(f); f.submit();
    } catch { setError(donateContent.serverError); setBusy(false); }
  }

  const field = "mt-2 min-h-12 w-full";
  return (
    <main className="min-h-screen bg-background px-5 py-10 font-gujarati text-foreground">
      <div className="mx-auto max-w-xl">
        <Link to="/support" className="inline-flex min-h-12 items-center gap-2 text-sm font-bold"><ArrowLeft className="h-4 w-4" />સહયોગ પેજ પર પાછા જાઓ</Link>
        <p className="mt-4 inline-block rounded-md border border-destructive px-3 py-1 text-xs font-bold text-destructive">{donateContent.testBadge}</p>
        <h1 className="mt-4 text-3xl font-bold">{donateContent.title}</h1>
        <p className="mt-3 leading-7 text-muted-foreground">{donateContent.intro}</p>
        <form noValidate onSubmit={submit} className="mt-8 space-y-5">
          <div><Label htmlFor="d-amount">{supportContent.amountLabel}</Label><Input id="d-amount" inputMode="numeric" maxLength={9} value={form.amount} onChange={set("amount")} className={field} /></div>
          <div><Label htmlFor="d-cat">{supportContent.categoryLabel}</Label>
            <select id="d-cat" value={form.category} onChange={set("category")} className={`${field} rounded-md border border-input bg-background px-3`}>{categories.map(c => <option key={c}>{c}</option>)}</select></div>
          <div><Label htmlFor="d-name">{donateContent.nameLabel}</Label><Input id="d-name" autoComplete="name" maxLength={60} value={form.name} onChange={set("name")} className={field} /></div>
          <div><Label htmlFor="d-email">{donateContent.emailLabel}</Label><Input id="d-email" type="email" autoComplete="email" maxLength={120} value={form.email} onChange={set("email")} className={field} /></div>
          <div><Label htmlFor="d-phone">{donateContent.phoneLabel}</Label><Input id="d-phone" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={form.phone} onChange={set("phone")} className={field} /></div>
          {error ? <p role="alert" className="text-sm font-bold text-destructive">{error}</p> : null}
          <Button type="submit" size="lg" disabled={busy} className="min-h-13 w-full whitespace-normal">{busy ? donateContent.redirecting : donateContent.submit}</Button>
        </form>
      </div>
    </main>
  );
}
