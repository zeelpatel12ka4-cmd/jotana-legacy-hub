import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ReceiptButton } from "@/components/donation-receipt";
import { donationPurposes, supportTicketContent } from "@/lib/event-content";
import { ticketReceiptCopy, ticketReceiptWhatsappUrl } from "@/lib/ticket-receipt";
import { OFFLINE_METHODS, offlineMethodLabel, offlineThankYouWhatsappUrl, TICKET_STATUSES, ticketReceiptTarget, ticketStatusLabel } from "@/lib/support-ticket";
import { createManualDonation, createOfflineDonation, createTicketReceiptLink, findDonationForTicket, revokeTicketReceiptLink, listSupportTickets, updateSupportTicket } from "@/lib/support-ticket.functions";

type Ticket = Awaited<ReturnType<typeof listSupportTickets>>[number];
const when = (s: string) => new Date(s).toLocaleString("en-IN");
const problem = (p: string) => (supportTicketContent.problemTypes as Record<string, string>)[p]?.split(" – ")[0] ?? p;

export function AdminSupportTickets() {
  const list = useServerFn(listSupportTickets);
  const q = useQuery({ queryKey: ["admin-tickets"], queryFn: () => list() });
  const [open, setOpen] = useState<Ticket | null>(null);
  if (q.isLoading) return <p className="mt-4">Loading tickets…</p>;
  if (q.isError || !q.data) return <p role="alert" className="mt-4 text-destructive">Tickets could not be loaded.</p>;
  return <div className="mt-4 grid gap-3">
    <p className="text-sm text-muted-foreground">Tickets are donor reports only. They never change donation records or prove payment.</p>
    {q.data.length === 0 ? <p className="text-muted-foreground">No support tickets yet.</p> : q.data.map(t => (
      <article key={t.id} className="grid gap-2 rounded-lg border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="min-w-0 text-sm leading-6 [overflow-wrap:anywhere]">
          <p className="text-base font-bold">{t.ticket_number} · {ticketStatusLabel[t.status as keyof typeof ticketStatusLabel] ?? t.status}</p>
          <p>{t.donor_name} · {t.donor_phone}</p>
          <p className="text-muted-foreground">{problem(t.problem_type)} · {when(t.created_at)}</p>
        </div>
        <Button variant="outline" className="min-h-11" onClick={() => setOpen(t)}>Open</Button>
      </article>
    ))}
    <Dialog open={open !== null} onOpenChange={o => { if (!o) setOpen(null); }}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        {open ? <TicketDetail key={open.id} t={open} onDone={() => setOpen(null)} /> : null}
      </DialogContent>
    </Dialog>
  </div>;
}

function TicketDetail({ t, onDone }: { t: Ticket; onDone: () => void }) {
  const qc = useQueryClient();
  const update = useServerFn(updateSupportTicket);
  const find = useServerFn(findDonationForTicket);
  const [status, setStatus] = useState(t.status);
  const [notes, setNotes] = useState(t.admin_notes ?? "");
  const [ref, setRef] = useState(t.reference ?? "");
  const save = useMutation({ mutationFn: () => update({ data: { id: t.id, status: status as (typeof TICKET_STATUSES)[number], adminNotes: notes } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-tickets"] }); onDone(); } });
  const lookup = useMutation({ mutationFn: () => find({ data: { reference: ref } }) });
  const [manual, setManual] = useState(false);
  return <>
    <DialogHeader><DialogTitle>{t.ticket_number}</DialogTitle><DialogDescription>Submitted {when(t.created_at)}</DialogDescription></DialogHeader>
    <dl className="grid gap-2 text-sm [overflow-wrap:anywhere]">
      <div><dt className="font-medium text-muted-foreground">Donor</dt><dd>{t.donor_name} · {t.donor_phone}{t.donor_email ? ` · ${t.donor_email}` : ""}</dd></div>
      <div><dt className="font-medium text-muted-foreground">Problem</dt><dd>{problem(t.problem_type)}</dd></div>
      <div><dt className="font-medium text-muted-foreground">Reference given</dt><dd>{t.reference || "—"}</dd></div>
      <div><dt className="font-medium text-muted-foreground">Description</dt><dd className="whitespace-pre-wrap">{t.description || "—"}</dd></div>
    </dl>
    <section className="grid gap-2 rounded-md border p-3">
      <p className="font-bold">Find existing donation</p>
      <div className="flex flex-wrap gap-2"><Input aria-label="Transaction ID or PayU ID" className="min-h-11 flex-1" value={ref} onChange={e => setRef(e.target.value)} placeholder="SJKM… or PayU ID" />
        <Button variant="outline" className="min-h-11" disabled={lookup.isPending || ref.trim().length < 4} onClick={() => lookup.mutate()}>Search</Button></div>
      {lookup.isError ? <p role="alert" className="text-sm text-destructive">Lookup failed.</p> : null}
      {lookup.isSuccess && !lookup.data ? <p className="text-sm">No matching donation record. Verify the payment in PayU, then use Create Manual Donation Record.</p> : null}
      {lookup.data ? <div className="text-sm">
        <p>{lookup.data.txnid} · ₹{lookup.data.amount.toLocaleString("en-IN")} · {lookup.data.mode} · {lookup.data.status}{lookup.data.verification_source === "manual_admin" ? " · Manual record" : ""}</p>
        {ticketReceiptTarget(lookup.data) ? null
          : <p className="mt-1 text-muted-foreground">Receipt actions are available only for LIVE, successful, verified donations. – રસીદ ફક્ત LIVE, સફળ અને ચકાસાયેલ દાન માટે ઉપલબ્ધ છે.</p>}
      </div> : null}
      {ticketReceiptTarget(lookup.data) ? <TicketReceiptArea t={t} txnid={lookup.data!.txnid} receiptNumber={lookup.data!.receipt_number} /> : null}
      <Button variant="outline" className="min-h-11" onClick={() => setManual(m => !m)}>{manual ? "Hide manual record form" : "Create Manual Donation Record"}</Button>
      {manual ? <ManualDonationForm ticket={t} /> : null}
    </section>
    <label className="grid gap-1 text-sm font-medium">Status
      <select value={status} onChange={e => setStatus(e.target.value)} className="min-h-11 rounded-md border border-input bg-background px-3">{TICKET_STATUSES.map(s => <option key={s} value={s}>{ticketStatusLabel[s]}</option>)}</select></label>
    <label className="grid gap-1 text-sm font-medium">Internal admin notes
      <textarea rows={3} maxLength={2000} value={notes} onChange={e => setNotes(e.target.value)} className="rounded-md border border-input bg-background px-3 py-2" /></label>
    {save.isError ? <p role="alert" className="text-sm text-destructive">Ticket could not be saved.</p> : null}
    <Button className="min-h-11" disabled={save.isPending} onClick={() => save.mutate()}>Save ticket</Button>
  </>;
}

function ManualDonationForm({ ticket }: { ticket: Ticket }) {
  const create = useServerFn(createManualDonation);
  const qc = useQueryClient();
  const [f, setF] = useState({ name: ticket.donor_name, moneyDonorName: "", address: "", phone: ticket.donor_phone, email: ticket.donor_email ?? "", amount: "", category: donationPurposes[0] as string, paymentDate: "", payuId: "" });
  const [attested, setAttested] = useState(false);
  const m = useMutation({ mutationFn: () => create({ data: { ...f, ticketId: ticket.id, attested } as never }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-dashboard"] }) });
  const inp = (k: keyof typeof f, label: string, extra: Record<string, unknown> = {}) => <label className="grid gap-1 text-sm font-medium">{label}
    <Input className="min-h-11" value={f[k]} onChange={e => setF(p => ({ ...p, [k]: e.target.value }))} {...extra} /></label>;
  if (m.data) return <div className="grid gap-2">
    <p role="status" className="rounded-md border border-primary p-3 text-sm">Manual record {m.data.txnid} created{m.data.linked ? " and linked to this ticket" : ""}. – મેન્યુઅલ રેકોર્ડ બનાવાયો.</p>
    <TicketReceiptArea t={ticket} txnid={m.data.txnid} receiptNumber={m.data.receiptNumber} />
  </div>;
  return <div className="grid gap-3 rounded-md border border-destructive/50 p-3">
    <p className="text-sm font-bold text-destructive">Only for payments you have personally confirmed as successful in the PayU dashboard. This creates a LIVE donation marked "Manual (admin-verified)" and issues a real receipt.</p>
    {inp("payuId", "PayU ID (mihpayid) *", { inputMode: "numeric" })}
    {inp("amount", "Amount (₹) exactly as in PayU *", { inputMode: "decimal" })}
    {inp("paymentDate", "Payment date *", { type: "date" })}
    <label className="grid gap-1 text-sm font-medium">Purpose *
      <select value={f.category} onChange={e => setF(p => ({ ...p, category: e.target.value }))} className="min-h-11 rounded-md border border-input bg-background px-3">{donationPurposes.map(p => <option key={p}>{p}</option>)}</select></label>
    {inp("name", "Donor name (receipt) *")}
    {inp("moneyDonorName", "Money donor name (optional)")}
    {inp("phone", "Mobile *", { inputMode: "numeric", maxLength: 10 })}
    {inp("email", "Email (optional)", { type: "email" })}
    <label className="grid gap-1 text-sm font-medium">Address *
      <textarea rows={3} maxLength={300} value={f.address} onChange={e => setF(p => ({ ...p, address: e.target.value }))} className="rounded-md border border-input bg-background px-3 py-2" /></label>
    <label className="flex items-start gap-2 text-sm font-medium"><input type="checkbox" className="mt-1 h-5 w-5" checked={attested} onChange={e => setAttested(e.target.checked)} />I confirm I checked this payment in the PayU dashboard and it shows a successful captured payment for this exact amount.</label>
    {m.isError ? <p role="alert" className="text-sm text-destructive">{m.error instanceof Error ? m.error.message : "Could not create record"}</p> : null}
    <Button className="min-h-11" disabled={!attested || m.isPending} onClick={() => m.mutate()}>Create record and issue receipt</Button>
  </div>;
}

function TicketReceiptArea({ t, txnid, receiptNumber }: { t: Ticket; txnid: string; receiptNumber: string | null }) {
  return <div className="grid gap-2 rounded-md border p-3 text-sm">
    <p className="font-bold">Receipt – રસીદ</p>
    <p>{receiptNumber ? `Receipt No. – રસીદ નંબર: ${receiptNumber}` : "Receipt not issued yet – રસીદ હજુ જારી થઈ નથી. Open below to issue/retry. – નીચે ખોલીને ફરી પ્રયાસ કરો."}</p>
    <ReceiptButton txnid={txnid} receiptNumber={receiptNumber} label="Open receipt / Download PDF – PDF ડાઉનલોડ કરો" />
    <TicketShare t={t} txnid={txnid} />
  </div>;
}

// Links the verified receipt to this ticket, then opens WhatsApp to the ticket's stored mobile; the admin presses Send.
function TicketShare({ t, txnid }: { t: Ticket; txnid: string }) {
  const qc = useQueryClient();
  const link = useServerFn(createTicketReceiptLink);
  const revoke = useServerFn(revokeTicketReceiptLink);
  const [url, setUrl] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const make = useMutation({ mutationFn: () => link({ data: { ticketId: t.id, txnid } }),
    onSuccess: r => { setErr(""); setUrl(`${window.location.origin}/donate/receipt#t=${r.token}`); qc.invalidateQueries({ queryKey: ["admin-tickets"] }); },
    onError: e => setErr(e instanceof Error ? e.message : "Failed") });
  const stop = useMutation({ mutationFn: () => revoke({ data: { ticketId: t.id } }),
    onSuccess: () => { setUrl(null); qc.invalidateQueries({ queryKey: ["admin-tickets"] }); } });
  const share = () => {
    const r = ticketReceiptWhatsappUrl({ phone: t.donor_phone, name: t.donor_name, ticketNumber: t.ticket_number, receiptUrl: url });
    if (!r.ok) { setErr(r.error); return; }
    setErr(""); window.open(r.url, "_blank", "noopener,noreferrer");
  };
  return <div className="grid gap-2 rounded-md border border-primary/40 p-3 text-sm">
    <p className="font-bold">Donor receipt link</p>
    {t.receipt_txnid ? <p className="text-muted-foreground">Linked {t.receipt_txnid}{t.receipt_link_revoked_at ? " · link revoked" : ""}. Creating a new link replaces the old one.</p> : null}
    <Button variant="outline" className="min-h-11" disabled={make.isPending} onClick={() => make.mutate()}>{url ? "Create new link" : "Prepare secure receipt link"}</Button>
    {url ? <>
      <Input readOnly aria-label="Secure receipt link" value={url} className="min-h-11" onFocus={e => e.currentTarget.select()} />
      <Button variant="outline" className="min-h-11" onClick={() => navigator.clipboard?.writeText(url)}>Copy link</Button>
    </> : null}
    <Button className="min-h-11 h-auto whitespace-normal" onClick={share}>{ticketReceiptCopy.share}</Button>
    <p className="text-muted-foreground">{ticketReceiptCopy.manualSend}</p>
    {t.receipt_txnid && !t.receipt_link_revoked_at ? <Button variant="outline" className="min-h-11" disabled={stop.isPending} onClick={() => stop.mutate()}>Revoke link</Button> : null}
    {err ? <p role="alert" className="text-destructive">{err}</p> : null}
  </div>;
}

// Standalone admin record of offline funds already received (no PayU). Receipt uses the same PDF and LIVE number sequence.
export function OfflineDonationForm() {
  const create = useServerFn(createOfflineDonation);
  const qc = useQueryClient();
  const blank = { name: "", moneyDonorName: "", address: "", phone: "", email: "", amount: "", category: donationPurposes[0] as string, paymentDate: "", method: "cash" as (typeof OFFLINE_METHODS)[number], reference: "" };
  const [f, setF] = useState(blank);
  const [attested, setAttested] = useState(false);
  const m = useMutation({ mutationFn: () => create({ data: { ...f, attested } as never }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-dashboard"] }) });
  const inp = (k: "name" | "moneyDonorName" | "phone" | "email" | "amount" | "paymentDate" | "reference", label: string, extra: Record<string, unknown> = {}) => <label className="grid gap-1 text-sm font-medium">{label}
    <Input className="min-h-11" value={f[k]} onChange={e => setF(p => ({ ...p, [k]: e.target.value }))} {...extra} /></label>;
  if (m.data) {
    const wa = offlineThankYouWhatsappUrl(f.phone, f.name, m.data.receiptNumber);
    return <div className="grid gap-2 rounded-md border border-primary p-3 text-sm">
      <p role="status">Offline donation saved ({m.data.txnid}). – ઓફલાઇન સહયોગ નોંધાયો. {m.data.receiptNumber ? `Receipt No. – રસીદ નંબર: ${m.data.receiptNumber}` : "Receipt not issued yet – open below to retry. – નીચે ખોલીને ફરી પ્રયાસ કરો."}</p>
      <ReceiptButton txnid={m.data.txnid} receiptNumber={m.data.receiptNumber} label="Download PDF – PDF ડાઉનલોડ કરો" />
      {wa ? <Button asChild variant="outline" className="min-h-11"><a href={wa} target="_blank" rel="noopener noreferrer">Open WhatsApp – વોટ્સએપ ખોલો</a></Button> : <p role="alert" className="text-destructive">Mobile number is not a valid Indian mobile. – મોબાઇલ નંબર માન્ય નથી.</p>}
      <p className="text-muted-foreground">WhatsApp cannot attach files automatically: download the PDF first, then attach it manually in the chat. – PDF પહેલાં ડાઉનલોડ કરો અને ચેટમાં જાતે જોડો.</p>
      <Button variant="ghost" className="min-h-11" onClick={() => { m.reset(); setF(blank); setAttested(false); }}>Record another – બીજું નોંધો</Button>
    </div>;
  }
  return <div className="grid gap-3 rounded-md border p-3">
    <p className="text-sm font-bold">Only for money the trust has actually received (cash, cheque, bank transfer or UPI). This creates a real LIVE donation marked "Offline (admin-recorded)" and issues a receipt. No PayU transaction is created. – ફક્ત ખરેખર મળેલી રકમ માટે.</p>
    {inp("name", "Donor full name (receipt) – દાતાનું પૂરું નામ *")}
    {inp("moneyDonorName", "Money donor name (optional) – રકમ આપનારનું નામ")}
    {inp("phone", "Mobile – મોબાઇલ *", { inputMode: "numeric", maxLength: 10 })}
    {inp("email", "Email (optional) – ઇમેઇલ", { type: "email" })}
    <label className="grid gap-1 text-sm font-medium">Address – સરનામું *
      <textarea rows={3} maxLength={300} value={f.address} onChange={e => setF(p => ({ ...p, address: e.target.value }))} className="rounded-md border border-input bg-background px-3 py-2" /></label>
    {inp("amount", "Amount (₹) – રકમ *", { inputMode: "decimal" })}
    {inp("paymentDate", "Donation date – તારીખ *", { type: "date" })}
    <label className="grid gap-1 text-sm font-medium">Payment method – ચુકવણી પદ્ધતિ *
      <select value={f.method} onChange={e => setF(p => ({ ...p, method: e.target.value as typeof p.method }))} className="min-h-11 rounded-md border border-input bg-background px-3">{OFFLINE_METHODS.map(x => <option key={x} value={x}>{offlineMethodLabel[x]}</option>)}</select></label>
    {f.method !== "cash" ? inp("reference", f.method === "cheque" ? "Cheque number – ચેક નંબર *" : "Payment reference (optional) – સંદર્ભ") : null}
    <label className="grid gap-1 text-sm font-medium">Purpose – હેતુ *
      <select value={f.category} onChange={e => setF(p => ({ ...p, category: e.target.value }))} className="min-h-11 rounded-md border border-input bg-background px-3">{donationPurposes.map(p => <option key={p}>{p}</option>)}</select></label>
    <label className="flex items-start gap-2 text-sm font-medium"><input type="checkbox" className="mt-1 h-5 w-5" checked={attested} onChange={e => setAttested(e.target.checked)} />I confirm these funds have actually been received by the trust. – હું પુષ્ટિ કરું છું કે આ રકમ ખરેખર મળી ગઈ છે.</label>
    {m.isError ? <p role="alert" className="text-sm text-destructive">{m.error instanceof Error ? m.error.message : "Could not save"}</p> : null}
    <Button className="min-h-11" disabled={!attested || m.isPending} onClick={() => m.mutate()}>{m.isPending ? "Saving… – સાચવી રહ્યા છીએ…" : "Save donation and issue receipt – સાચવો અને રસીદ બનાવો"}</Button>
  </div>;
}
