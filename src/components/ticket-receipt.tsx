import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Download, FileSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DonorReceiptData } from "@/lib/receipt";
import { lookupTicketReceipt } from "@/lib/support-ticket.functions";
import { ticketLookupInput, ticketReceiptCopy as c } from "@/lib/ticket-receipt";
import { ReceiptSheet, downloadReceiptPdf } from "./receipt-sheet";

// Shows a ready receipt with the shared approved template and a PDF download.
export function TicketReceiptView({ receipt }: { receipt: DonorReceiptData }) {
  const sheet = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const pdf = () => {
    if (!sheet.current) return;
    setBusy(true); setErr("");
    downloadReceiptPdf(sheet.current, receipt.receipt_number).catch(() => setErr(c.failed)).finally(() => setBusy(false));
  };
  return <div className="mt-4">
    <p role="status" className="font-semibold">{c.ready}: {receipt.receipt_number}</p>
    <Button className="mt-3 min-h-12 h-auto whitespace-normal" disabled={busy} onClick={pdf}><Download aria-hidden="true" />{busy ? c.preparing : c.download}</Button>
    {err ? <p role="alert" className="mt-2 text-sm text-destructive">{err}</p> : null}
    <div className="receipt-preview mt-4 rounded-lg border border-border"><ReceiptSheet r={receipt} sheetRef={sheet} /></div>
  </div>;
}

export function TicketReceiptLookup() {
  const lookup = useServerFn(lookupTicketReceipt);
  const [ticket, setTicket] = useState("");
  const [phone, setPhone] = useState("");
  const [errs, setErrs] = useState<{ ticket?: string | undefined; phone?: string | undefined }>({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<DonorReceiptData | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(""); setReceipt(null);
    const r = ticketLookupInput.safeParse({ ticketNumber: ticket, phone });
    if (!r.success) {
      const f = new Set(r.error.issues.map(i => i.path[0]));
      setErrs({ ticket: f.has("ticketNumber") ? c.errTicket : undefined, phone: f.has("phone") ? c.errMobile : undefined });
      return;
    }
    setErrs({}); setBusy(true);
    try {
      const res = await lookup({ data: r.data });
      if (res.receipt) setReceipt(res.receipt); else setMsg(res.outcome === "not_ready" ? c.notReady : c.noMatch);
    } catch { setMsg(c.failed); } finally { setBusy(false); }
  };
  return <section aria-labelledby="ticket-receipt-title" className="donate-info mt-10 rounded-lg border border-border border-t-2 border-t-gold bg-card p-5 sm:p-7">
    <h2 id="ticket-receipt-title" className="flex items-start gap-2 text-xl font-bold leading-8 text-primary"><FileSearch className="mt-1 h-5 w-5 shrink-0 text-gold-dark" aria-hidden="true" />{c.lookupHeading}</h2>
    <p className="mt-2 text-base leading-7">{c.lookupIntro}</p>
    <form noValidate onSubmit={submit} className="mt-4 grid gap-4">
      <label className="grid gap-1 font-medium">{c.ticketLabel}
        <Input className="min-h-12" value={ticket} onChange={e => setTicket(e.target.value)} placeholder={c.ticketPlaceholder} aria-invalid={Boolean(errs.ticket)} autoComplete="off" />
        {errs.ticket ? <span role="alert" className="text-sm text-destructive">{errs.ticket}</span> : null}</label>
      <label className="grid gap-1 font-medium">{c.phoneLabel}
        <Input className="min-h-12" value={phone} onChange={e => setPhone(e.target.value)} inputMode="numeric" maxLength={10} aria-invalid={Boolean(errs.phone)} autoComplete="tel-national" />
        {errs.phone ? <span role="alert" className="text-sm text-destructive">{errs.phone}</span> : null}</label>
      <Button type="submit" className="min-h-12 h-auto whitespace-normal" disabled={busy}>{busy ? c.finding : c.find}</Button>
    </form>
    {msg ? <p role="alert" className="mt-4 text-base">{msg}</p> : null}
    {receipt ? <TicketReceiptView receipt={receipt} /> : null}
  </section>;
}
