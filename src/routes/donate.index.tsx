import { useEffect, useRef, useState, type ChangeEvent, type FocusEvent, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Banknote, CreditCard, Mail, Phone, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { connectCard, donateContent, donateTrust, donationPurposes, supportContent } from "@/lib/event-content";
import type { PayuModeSelection } from "@/lib/payu-hash";
import { donationInterestInput } from "@/lib/donation-interest";
import { submitDonationInterest } from "@/lib/donation-interest.functions";
import { getPayuCheckoutMode, initiateDonation } from "@/lib/donation.functions";
import { donationInput, donationFieldError, donationFieldErrors, DONATION_FIELD_ORDER, type DonationField } from "@/lib/donation-input";

export const Route = createFileRoute("/donate/")({
  loader: () => getPayuCheckoutMode(),
  head: () => ({
    meta: [
      { title: "સહયોગ આપો | અમૃત મહોત્સવ 2026 | શ્રી જોટાણા કેળવણી મંડળ" },
      { name: "description", content: "શ્રી જોટાણા કેળવણી મંડળના શૈક્ષણિક વિકાસ સંકલ્પો માટે ઓનલાઇન PayU અથવા રોકડ/ચેક સહયોગની ઇચ્છા નોંધણી." },
      { property: "og:title", content: "સહયોગ આપો | અમૃત મહોત્સવ 2026" },
      { property: "og:description", content: "ઓનલાઇન અથવા રોકડ/ચેક દ્વારા સહયોગ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DonatePage,
});

const categoriesList = () => donationPurposes;

function DonatePage() {
  const mode = Route.useLoaderData();
  const [choice, setChoice] = useState<"online" | "offline" | null>(mode === "blocked" ? null : "online");
  const panelRef = useRef<HTMLDivElement>(null);
  const userPicked = useRef(false);
  const pick = (c: "online" | "offline") => { userPicked.current = true; setChoice(prev => (prev === c ? null : c)); };
  useEffect(() => {
    if (!userPicked.current || !choice || !panelRef.current) return;
    const el = panelRef.current;
    requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      if (r.top < 0 || r.top > window.innerHeight * 0.6) el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    });
  }, [choice]);
  const general = connectCard.contacts[0];
  const card = "flex min-h-28 w-full items-start gap-4 rounded-lg border-2 p-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <main className="min-h-screen bg-background px-5 py-10 font-gujarati text-foreground">
      <div className="mx-auto max-w-xl">
        <Link to="/support" className="inline-flex min-h-12 items-center gap-2 text-sm font-bold"><ArrowLeft className="h-4 w-4" />સહયોગ પેજ પર પાછા જાઓ</Link>
        <h1 className="mt-4 text-3xl font-bold">{donateContent.landingTitle}</h1>
        <p className="mt-3 leading-7 text-muted-foreground">{donateContent.landingIntro}</p>
        <div className="mt-6 grid gap-4" role="group" aria-label={donateContent.landingTitle}>
          <button type="button" aria-expanded={choice === "online"} aria-controls="panel-online" disabled={mode === "blocked"} onClick={() => pick("online")} className={`${card} ${choice === "online" ? "border-primary bg-primary/5" : "border-border bg-card"} disabled:cursor-not-allowed disabled:opacity-60`}>
            <CreditCard className="mt-1 h-6 w-6 shrink-0" aria-hidden="true" /><span><span className="block text-lg font-bold">{donateContent.onlineChoiceTitle}</span><span className="mt-1 inline-block rounded-md border border-destructive px-2 py-0.5 text-xs font-bold text-destructive">{mode === "live" ? donateContent.liveBadge : mode === "blocked" ? donateContent.checkoutUnavailableBadge : donateContent.testBadge}</span><span className="mt-2 block text-sm leading-6 text-muted-foreground">{mode === "live" ? donateContent.liveChoiceBody : mode === "blocked" ? donateContent.checkoutUnavailable : donateContent.onlineChoiceBody}</span></span>
          </button>
          {choice === "online" ? <div id="panel-online" ref={panelRef} className="scroll-mt-4"><OnlineForm mode={mode} /></div> : null}
          <button type="button" aria-expanded={choice === "offline"} aria-controls="panel-offline" onClick={() => pick("offline")} className={`${card} ${choice === "offline" ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
            <Banknote className="mt-1 h-6 w-6 shrink-0" aria-hidden="true" /><span><span className="block text-lg font-bold">{donateContent.offlineChoiceTitle}</span><span className="mt-2 block text-sm leading-6 text-muted-foreground">{donateContent.offlineChoiceBody}</span></span>
          </button>
          {choice === "offline" ? <div id="panel-offline" ref={panelRef} className="scroll-mt-4"><OfflineForm /></div> : null}
        </div>
        <section aria-labelledby="trust-title" className="mt-10 rounded-lg border border-border bg-card p-5">
          <h2 id="trust-title" className="flex items-center gap-2 text-lg font-bold"><ShieldCheck className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />સુરક્ષા અને પારદર્શિતા</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">{donateTrust.map(t => <li key={t}>{t}</li>)}</ul>
        </section>
        <section aria-labelledby="contact-title" className="mt-6 rounded-lg border border-border bg-card p-5">
          <h2 id="contact-title" className="text-lg font-bold">{donateContent.contactTitle}</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{donateContent.contactIntro}</p>
          <ul className="mt-4 grid gap-3">
            {general ? <li><a href={`tel:+${general.international}`} className="flex min-h-12 items-center gap-3 rounded-md border border-border px-4 font-bold"><Phone className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" /><span><span className="block text-xs font-normal text-muted-foreground">{general.title}</span>{general.number}</span></a></li> : null}
            <li><a href={`mailto:${donateContent.contactEmail}`} className="flex min-h-12 items-center gap-3 rounded-md border border-border px-4 font-bold break-all"><Mail className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />{donateContent.contactEmail}</a></li>
          </ul>
        </section>
      </div>
    </main>
  );
}

function OnlineForm({ mode }: { mode: PayuModeSelection }) {
  const start = useServerFn(initiateDonation);
  const categories = categoriesList();
  const [form, setForm] = useState<Record<DonationField, string>>({ amount: "", category: categories[0] as string, name: "", moneyDonorName: "", email: "", phone: "", address: "" });
  const [errors, setErrors] = useState<Partial<Record<DonationField, string>>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const setFieldError = (k: DonationField, msg: string) => setErrors(prev => { const n = { ...prev }; if (msg) n[k] = msg; else delete n[k]; return n; });
  const set = (k: DonationField) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = e.target.value;
    setForm(prev => ({ ...prev, [k]: value }));
    // Revalidate only this field when it already shows an error; other errors stay.
    if (errors[k]) setFieldError(k, donationFieldError(k, value));
    setError("");
  };
  const blur = (k: DonationField) => (e: FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (e.target.value.trim() || errors[k]) setFieldError(k, donationFieldError(k, e.target.value));
  };
  const a11y = (k: DonationField) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `d-${k}-error` : undefined, onBlur: blur(k) });
  const err = (k: DonationField) => errors[k] ? <p id={`d-${k}-error`} role="alert" className="mt-2 text-sm font-bold text-destructive">{errors[k]}</p> : null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const found = donationFieldErrors(form);
    setErrors(found);
    const first = DONATION_FIELD_ORDER.find(f => found[f]);
    if (first || !donationInput.safeParse(form).success) {
      setError("");
      if (first) { const el = document.getElementById(`d-${first}`); el?.focus(); el?.scrollIntoView({ block: "center", behavior: "smooth" }); }
      return;
    }
    setError("");
    setBusy(true);
    try {
      const res = await start({ data: form as never });
      if ("error" in res) { setError(res.error === "not_configured" ? donateContent.notConfigured : res.error === "mode_unavailable" ? donateContent.checkoutUnavailable : donateContent.serverError); setBusy(false); return; }
      const f = document.createElement("form");
      f.method = "POST"; f.action = res.action; f.acceptCharset = "UTF-8";
      for (const [k, v] of Object.entries(res.fields)) { const i = document.createElement("input"); i.type = "hidden"; i.name = k; i.value = v; f.appendChild(i); }
      document.body.appendChild(f); f.submit();
    } catch { setError(donateContent.serverError); setBusy(false); }
  }

  const field = "mt-2 min-h-12 w-full";
  return (
    <section aria-labelledby="online-title" className="rounded-lg border border-border bg-card p-5">
      <div>
        <p className="inline-block rounded-md border border-destructive px-3 py-1 text-xs font-bold text-destructive">{mode === "live" ? donateContent.liveBadge : mode === "blocked" ? donateContent.checkoutUnavailableBadge : donateContent.testBadge}</p>
        <h2 id="online-title" className="mt-4 text-2xl font-bold">{donateContent.title}</h2>
        <p className="mt-3 leading-7 text-muted-foreground">{mode === "live" ? donateContent.liveIntro : mode === "blocked" ? donateContent.checkoutUnavailable : donateContent.intro}</p>
        <form noValidate onSubmit={submit} className="mt-8 space-y-5">
          <div><Label htmlFor="d-amount">{supportContent.amountLabel} *</Label><Input id="d-amount" inputMode="numeric" maxLength={9} value={form.amount} onChange={set("amount")} {...a11y("amount")} className={field} />{err("amount")}</div>
          <div><Label htmlFor="d-category">{donateContent.purposeLabel} *</Label>
            <select id="d-category" required value={form.category} onChange={set("category")} {...a11y("category")} className={`${field} rounded-md border border-input bg-background px-3 text-sm`}>{categories.map(c => <option key={c}>{c}</option>)}</select>{err("category")}</div>
          <div><Label htmlFor="d-name">{donateContent.fillerNameLabel} *</Label><Input id="d-name" autoComplete="name" maxLength={60} value={form.name} onChange={set("name")} {...a11y("name")} className={field} />{err("name")}</div>
          <div><Label htmlFor="d-moneyDonorName">{donateContent.moneyDonorNameLabel}</Label><Input id="d-moneyDonorName" maxLength={80} value={form.moneyDonorName} onChange={set("moneyDonorName")} {...a11y("moneyDonorName")} className={field} />{err("moneyDonorName")}</div>
          <div><Label htmlFor="d-email">{donateContent.emailLabel} *</Label><Input id="d-email" type="email" autoComplete="email" maxLength={120} value={form.email} onChange={set("email")} {...a11y("email")} className={field} />{err("email")}</div>
          <div><Label htmlFor="d-phone">{donateContent.phoneLabel} *</Label><Input id="d-phone" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={form.phone} onChange={set("phone")} {...a11y("phone")} className={field} />{err("phone")}</div>
          <div><Label htmlFor="d-address">નાણાં આપનારનું સરનામું <span className="text-xs font-normal text-muted-foreground">/ Donor Address</span> *</Label><textarea id="d-address" rows={3} autoComplete="street-address" maxLength={300} value={form.address} onChange={set("address")} {...a11y("address")} className={`${field} rounded-md border border-input bg-background px-3 py-2 text-sm`} />{err("address")}</div>
          {error ? <p role="alert" className="text-sm font-bold text-destructive">{error}</p> : null}
          <Button type="submit" size="lg" disabled={busy || mode === "blocked"} className="min-h-13 w-full whitespace-normal">{busy ? donateContent.redirecting : mode === "live" ? donateContent.liveSubmit : donateContent.submit}</Button>
        </form>
      </div>
    </section>
  );
}

function OfflineForm() {
  const send = useServerFn(submitDonationInterest);
  const categories = categoriesList();
  const [form, setForm] = useState({ name: "", phone: "", email: "", category: categories[0] as string, amount: "", method: "" as "" | "cash" | "cheque", city: "", message: "", website: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { setForm({ ...form, [k]: e.target.value }); setError(""); };

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!donationInterestInput.safeParse(form).success) { setError(donateContent.offlineInvalid); return; }
    setBusy(true);
    try {
      const res = await send({ data: form });
      if (res.ok) setDone(true); else setError(donateContent.offlineServerError);
    } catch { setError(donateContent.offlineServerError); }
    setBusy(false);
  }

  if (done) return (
    <section role="status" aria-live="polite" className="rounded-lg border-2 border-primary bg-primary/5 p-6">
      <h2 className="text-2xl font-bold">{donateContent.offlineThanksTitle}</h2>
      <p className="mt-3 leading-7">{donateContent.offlineThanksBody}</p>
    </section>
  );

  const field = "mt-2 min-h-12 w-full";
  const box = `${field} rounded-md border border-input bg-background px-3`;
  return (
    <section aria-labelledby="offline-title" className="rounded-lg border border-border bg-card p-5">
      <h2 id="offline-title" className="text-2xl font-bold">{donateContent.offlineTitle}</h2>
      <p className="mt-3 rounded-md border border-destructive p-3 text-sm font-bold leading-6 text-destructive">{donateContent.offlineNotice}</p>
      <form noValidate onSubmit={submit} className="mt-6 space-y-5">
        <div className="hidden" aria-hidden="true"><label htmlFor="o-website">Website</label><input id="o-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} /></div>
        <div><Label htmlFor="o-name">{donateContent.offlineNameLabel} *</Label><Input id="o-name" autoComplete="name" maxLength={80} value={form.name} onChange={set("name")} className={field} /></div>
        <div><Label htmlFor="o-phone">{donateContent.phoneLabel} *</Label><Input id="o-phone" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={form.phone} onChange={set("phone")} className={field} /></div>
        <div><Label htmlFor="o-email">{donateContent.offlineEmailLabel}</Label><Input id="o-email" type="email" autoComplete="email" maxLength={120} value={form.email} onChange={set("email")} className={field} /></div>
        <div><Label htmlFor="o-cat">{donateContent.purposeLabel} *</Label>
          <select id="o-cat" required value={form.category} onChange={set("category")} className={`${box} text-sm`}>{categories.map(c => <option key={c}>{c}</option>)}</select></div>
        <div><Label htmlFor="o-amount">{donateContent.expectedAmountLabel} *</Label><Input id="o-amount" inputMode="numeric" maxLength={9} value={form.amount} onChange={set("amount")} className={field} /></div>
        <fieldset><legend className="text-sm font-medium">{donateContent.methodLabel} *</legend>
          <div className="mt-2 grid grid-cols-2 gap-3">{(["cash", "cheque"] as const).map(m => (
            <label key={m} className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-md border px-3 ${form.method === m ? "border-primary bg-primary/5" : "border-input"}`}>
              <input type="radio" name="o-method" value={m} checked={form.method === m} onChange={() => { setForm({ ...form, method: m }); setError(""); }} />{m === "cash" ? donateContent.methodCash : donateContent.methodCheque}</label>))}</div></fieldset>
        <div><Label htmlFor="o-city">{donateContent.cityLabel}</Label><Input id="o-city" maxLength={80} value={form.city} onChange={set("city")} className={field} /></div>
        <div><Label htmlFor="o-msg">{donateContent.messageLabel}</Label><textarea id="o-msg" rows={4} maxLength={500} value={form.message} onChange={set("message")} className={`${box} py-2`} /></div>
        {error ? <p role="alert" className="text-sm font-bold text-destructive">{error}</p> : null}
        <Button type="submit" size="lg" disabled={busy} className="min-h-13 w-full whitespace-normal">{busy ? donateContent.offlineSending : donateContent.offlineSubmit}</Button>
      </form>
    </section>
  );
}
