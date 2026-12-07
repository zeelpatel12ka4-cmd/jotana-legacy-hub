import { useEffect, useRef, useState, type ChangeEvent, type FocusEvent, type FormEvent } from "react";
import { payuName } from "@/lib/payu-name";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowRight, Coins, GraduationCap, IndianRupee, Laptop, Mail, Phone, School, ShieldCheck, Trees } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { connectCard, donateContent, donateTrust, donationPurposes, supportContent } from "@/lib/event-content";
import type { PayuModeSelection } from "@/lib/payu-hash";
import { donationInterestInput } from "@/lib/donation-interest";
import { submitDonationInterest } from "@/lib/donation-interest.functions";
import { getPayuCheckoutMode, initiateDonation } from "@/lib/donation.functions";
import { SupportTicketSection } from "@/components/support-ticket-form";
import { TicketReceiptLookup } from "@/components/ticket-receipt";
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
  const design = donateContent.pageDesign;
  const card = "donate-method h-auto w-full items-center justify-start gap-5 whitespace-normal border p-6 text-left sm:p-8";
  return (
    <main className="donate-hub min-h-screen bg-background font-gujarati text-foreground">
      <header className="donate-header">
        <div className="donate-header-inner mx-auto grid max-w-5xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-5 py-5 sm:gap-5">
          <img src={design.logo} alt={design.trust} className="h-14 w-14 shrink-0 rounded-full object-contain sm:h-20 sm:w-20" />
          <div className="min-w-0"><p className="text-lg font-bold leading-relaxed text-primary sm:text-3xl">{design.event}</p><p className="mt-1 text-sm font-semibold leading-6 sm:text-lg">{design.trust}</p><p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">{design.journey}</p></div>
          <div className="donate-anniversary text-center"><span className="block font-display text-4xl font-bold sm:text-6xl">75</span><span className="block font-sans text-xs font-semibold">{design.years}</span></div>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-5">
        <Link to="/support" className="mt-4 inline-flex min-h-12 items-center gap-2 text-sm font-bold text-muted-foreground"><ArrowLeft className="h-4 w-4" />સહયોગ પેજ પર પાછા જાઓ</Link>
        <section className="donate-appeal mx-auto max-w-4xl pb-7 pt-5 text-center sm:pb-9 sm:pt-7">
          <h1 className="text-3xl font-bold leading-relaxed text-primary sm:text-5xl">{design.appeal}</h1>
          <p className="mt-4 text-xl font-bold leading-9 text-gold-dark sm:text-2xl">{design.appealSubtitle}</p>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-muted-foreground">{design.appealBody}</p>
        </section>
        <figure className="donate-campus overflow-hidden rounded-2xl border border-gold/40 shadow-soft">
          <img src={design.campusImage} alt={design.campusAlt} className="h-full w-full object-cover" fetchPriority="high" />
        </figure>
        <div className="my-9 text-center"><h2 className="donate-methods-title inline-block rounded-full px-7 py-3 text-xl font-bold leading-8 sm:text-2xl">{design.methodsHeading}</h2></div>
        <div className="donate-methods grid gap-4 sm:gap-5" role="group" aria-label={donateContent.landingTitle}>
          <Button variant="outline" type="button" aria-expanded={choice === "online"} aria-controls="panel-online" disabled={mode === "blocked"} onClick={() => pick("online")} className={`${card} donate-online-choice ${choice === "online" ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
            <span className="donate-online-symbol shrink-0" aria-hidden="true"><Laptop /><IndianRupee /></span><span className="min-w-0 flex-1"><span className="donate-choice-heading block text-2xl font-bold leading-9">{donateContent.onlineChoiceTitle}</span>{mode !== "live" ? <span className="mt-2 inline-block text-xs font-bold">{mode === "blocked" ? donateContent.checkoutUnavailableBadge : donateContent.testBadge}</span> : null}<span className="donate-choice-body mt-3 block text-base leading-7">{mode === "live" ? design.onlineDescription : mode === "blocked" ? donateContent.checkoutUnavailable : donateContent.onlineChoiceBody}</span></span><span className="donate-choice-arrow shrink-0" aria-hidden="true"><ArrowRight /></span>
          </Button>
          {choice === "online" ? <div id="panel-online" ref={panelRef} className="donate-form-panel scroll-mt-4"><OnlineForm mode={mode} /></div> : null}
          <Button variant="outline" type="button" aria-expanded={choice === "offline"} aria-controls="panel-offline" onClick={() => pick("offline")} className={`${card} donate-offline-choice ${choice === "offline" ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
            <Coins className="donate-method-icon shrink-0" aria-hidden="true" /><span className="min-w-0 flex-1"><span className="donate-choice-heading block text-2xl font-bold leading-9">{donateContent.offlineChoiceTitle}</span><span className="donate-choice-body mt-3 block text-base leading-7">{donateContent.offlineChoiceBody}</span></span><span className="donate-choice-arrow shrink-0" aria-hidden="true"><ArrowRight /></span>
          </Button>
          {choice === "offline" ? <div id="panel-offline" ref={panelRef} className="donate-form-panel scroll-mt-4"><OfflineForm /></div> : null}
        </div>
        <SupportTicketSection />
        <TicketReceiptLookup />
        <section aria-labelledby="trust-title" className="donate-info mt-10 rounded-lg border border-border bg-card p-5 sm:p-7">
          <h2 id="trust-title" className="flex items-center gap-2 text-xl font-bold text-primary"><ShieldCheck className="h-5 w-5 shrink-0 text-gold-dark" aria-hidden="true" />{design.safetyTitle}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">{donateTrust.map(t => <li key={t}>{t}</li>)}</ul>
        </section>
        <section aria-labelledby="contact-title" className="donate-info mt-5 rounded-lg border border-border bg-card p-5 sm:p-7">
          <h2 id="contact-title" className="text-xl font-bold text-primary">{donateContent.contactTitle}</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{donateContent.contactIntro}</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {general ? <li><a href={`tel:+${general.international}`} className="flex min-h-12 items-center gap-3 rounded-md border border-border px-4 font-bold"><Phone className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" /><span><span className="block text-xs font-normal text-muted-foreground">{general.title}</span>{general.number}</span></a></li> : null}
            <li><a href={`mailto:${donateContent.contactEmail}`} className="flex min-h-12 items-center gap-3 rounded-md border border-border px-4 font-bold break-all"><Mail className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />{donateContent.contactEmail}</a></li>
          </ul>
        </section>
      </div>
      <footer className="donate-footer mt-14 bg-footer px-5 pb-10 pt-14 text-center text-footer-foreground">
        <div className="donate-footer-motif mb-5 flex items-end justify-center gap-5 text-gold-light" aria-hidden="true"><Trees className="h-10 w-10" /><School className="h-14 w-14" /><GraduationCap className="h-10 w-10" /><Trees className="h-12 w-12" /></div>
        <p className="text-xl font-bold leading-8">{design.trust}</p><p className="mt-3 text-sm text-gold-light">{design.event} · {design.years}</p><p className="mt-3 text-sm text-footer-muted">{design.campusCaption}</p><p className="mt-5 text-sm text-footer-muted">{design.footerLine}</p>
      </footer>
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
      if (first) {
        const fieldId = first === "category" && !window.matchMedia("(min-width: 640px)").matches ? "d-category-mobile" : `d-${first}`;
        const el = document.getElementById(fieldId);
        el?.focus();
        el?.scrollIntoView({ block: "center", behavior: "smooth" });
      }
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
    <section aria-labelledby="online-title" className="donate-form rounded-lg border border-border border-t-2 border-t-gold bg-card p-5 sm:p-9">
      <div>
        {mode !== "live" ? <p className="inline-block rounded-md border border-destructive px-3 py-1 text-xs font-bold text-destructive">{mode === "blocked" ? donateContent.checkoutUnavailableBadge : donateContent.testBadge}</p> : null}
        <h2 id="online-title" className="mt-4 text-2xl font-bold text-primary">{donateContent.title}</h2>
        <p className="mt-3 leading-7 text-muted-foreground">{mode === "live" ? donateContent.pageDesign.onlineIntro : mode === "blocked" ? donateContent.checkoutUnavailable : donateContent.intro}</p>
        <form noValidate onSubmit={submit} className="mt-8 space-y-5">
          <div><Label htmlFor="d-amount">{supportContent.amountLabel} *</Label><Input id="d-amount" placeholder={donateContent.pageDesign.placeholders.amount} inputMode="numeric" maxLength={9} value={form.amount} onChange={set("amount")} {...a11y("amount")} className={field} />{err("amount")}</div>
          <div>
            <Label id="d-category-label" htmlFor="d-category" className="hidden sm:inline-flex">{donateContent.purposeLabel} *</Label>
            <Label id="d-category-label-mobile" htmlFor="d-category-mobile" className="sm:hidden">{donateContent.purposeLabel} *</Label>
            <div className="hidden sm:block">
              <Select required value={form.category} onValueChange={value => {
                setForm(prev => ({ ...prev, category: value }));
                if (errors.category) setFieldError("category", donationFieldError("category", value));
                setError("");
              }}>
                <SelectTrigger
                  id="d-category"
                  aria-labelledby="d-category-label"
                  aria-invalid={errors.category ? true : undefined}
                  aria-describedby={errors.category ? "d-category-error" : undefined}
                  onBlur={() => { if (form.category.trim() || errors.category) setFieldError("category", donationFieldError("category", form.category)); }}
                  className="donate-purpose-trigger mt-2 min-h-14 w-full px-3 text-base"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="donate-purpose-content" sideOffset={6} collisionPadding={12}>
                  {categories.map(c => <SelectItem key={c} value={c} className="donate-purpose-option">{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <select id="d-category-mobile" aria-labelledby="d-category-label-mobile" required value={form.category} onChange={set("category")} {...a11y("category")} className={`${field} rounded-md border border-input bg-background px-3 text-sm sm:hidden`}>{categories.map(c => <option key={c}>{c}</option>)}</select>
            {err("category")}
          </div>
          <div><Label htmlFor="d-name">{donateContent.fillerNameLabel} *</Label><Input id="d-name" placeholder={donateContent.pageDesign.placeholders.name} autoComplete="name" maxLength={60} value={form.name} onChange={set("name")} {...a11y("name")} className={field} /><p className="mt-1 text-sm text-muted-foreground">{donateContent.pageDesign.placeholders.nameEnglishHint}</p>{/[\u0A80-\u0AFF]/.test(form.name) && payuName(form.name) ? <p className="mt-1 text-sm text-muted-foreground">PayU name: <strong>{payuName(form.name)}</strong></p> : null}{err("name")}</div>
          <div><Label htmlFor="d-moneyDonorName">{donateContent.moneyDonorNameLabel}</Label><Input id="d-moneyDonorName" placeholder={donateContent.pageDesign.placeholders.moneyDonorName} maxLength={80} value={form.moneyDonorName} onChange={set("moneyDonorName")} {...a11y("moneyDonorName")} className={field} />{err("moneyDonorName")}</div>
          <div><Label htmlFor="d-email">{donateContent.emailLabel}</Label><Input id="d-email" placeholder={donateContent.pageDesign.placeholders.email} type="email" autoComplete="email" maxLength={120} value={form.email} onChange={set("email")} {...a11y("email")} className={field} />{err("email")}</div>
          <div><Label htmlFor="d-phone">{donateContent.phoneLabel} *</Label><Input id="d-phone" placeholder={donateContent.pageDesign.placeholders.phone} inputMode="numeric" autoComplete="tel-national" maxLength={10} value={form.phone} onChange={set("phone")} {...a11y("phone")} className={field} />{err("phone")}</div>
          <div><Label htmlFor="d-address">નાણાં આપનારનું સરનામું <span className="text-xs font-normal text-muted-foreground">/ Donor Address</span> *</Label><textarea id="d-address" placeholder={donateContent.pageDesign.placeholders.address} rows={3} autoComplete="street-address" maxLength={300} value={form.address} onChange={set("address")} {...a11y("address")} className={`${field} rounded-md border border-input bg-background px-3 py-2 text-sm`} />{err("address")}</div>
          {error ? <p role="alert" className="text-sm font-bold text-destructive">{error}</p> : null}
          <p className="flex items-start gap-2 text-xs leading-6 text-muted-foreground"><ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />{donateContent.pageDesign.paymentNote}</p>
          <Button type="submit" size="lg" disabled={busy || mode === "blocked"} className="donate-submit min-h-16 w-full whitespace-normal text-base font-bold sm:text-lg">{busy ? donateContent.redirecting : mode === "live" ? donateContent.pageDesign.onlineSubmit : donateContent.submit}<ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" /></Button>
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
    <section aria-labelledby="offline-title" className="donate-form rounded-lg border border-border border-t-2 border-t-gold bg-card p-5 sm:p-9">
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
