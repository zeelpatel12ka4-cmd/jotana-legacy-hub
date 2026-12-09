import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Copy, Download, FileText, HeartHandshake, MessageCircle, Printer, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDonorReceipt } from "@/lib/donor-receipt.functions";
import { donateContent, donationSuccessContent as c } from "@/lib/event-content";
import { receiptCopy } from "@/lib/receipt";
import { ReceiptSheet, downloadReceiptPdf, downloadReceiptJpeg } from "./receipt-sheet";

const inr = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n);
const date = (d: string) => { const [y, m, day] = d.slice(0, 10).split("-"); return y && m && day ? `${day}/${m}/${y}` : null; };

// Rendered only for verified LIVE success with receipt access; details come from the cookie-authorized receipt function.
export function DonationSuccess({ txnid }: { txnid: string }) {
  const fetchReceipt = useServerFn(getDonorReceipt);
  const { data: r, isLoading, isError, refetch } = useQuery({ queryKey: ["donor-receipt", txnid], queryFn: () => fetchReceipt({ data: { txnid } }), retry: false, staleTime: Infinity });
  const sheet = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [jpegBusy, setJpegBusy] = useState(false);
  const [jpegError, setJpegError] = useState("");
  const jpeg = () => {
    if (!sheet.current || !r) return;
    setJpegBusy(true); setJpegError("");
    downloadReceiptJpeg(sheet.current, r.receipt_number).catch(() => setJpegError(donateContent.receiptJpegError)).finally(() => setJpegBusy(false));
  };
  const [copied, setCopied] = useState(false);
  const pdf = () => {
    if (!sheet.current || !r) return;
    setBusy(true); setError("");
    downloadReceiptPdf(sheet.current, r.receipt_number).catch(() => setError(donateContent.receiptDownloadError)).finally(() => setBusy(false));
  };
  const shareMsg = `${c.shareText} ${c.shareUrl}`;
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: "અમૃત મહોત્સવ 2026", text: c.shareText, url: c.shareUrl }); return; } catch { return; } }
    await copy();
  };
  const copy = async () => { try { await navigator.clipboard.writeText(c.shareUrl); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { /* ignore */ } };
  const paid = r?.payment_date ? date(r.payment_date) : null;
  const rows: [string, string | null | undefined][] = r ? [
    [c.labels.donor, r.donor_name], [c.labels.receipt, r.receipt_number], [c.labels.amount, inr(r.amount)], [c.labels.purpose, r.category],
    [c.labels.date, paid], [c.labels.status, c.statusVerified], [c.labels.txn, r.txnid], [c.labels.payu, r.payu_mihpayid],
  ] : [];
  return <div className="mt-6 space-y-6 text-left">
    <section className="rounded-2xl border border-border bg-card p-6 text-center shadow-sm sm:p-8">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent"><CheckCircle2 aria-hidden="true" className="h-10 w-10 text-primary" /></span>
      <h1 className="mt-5 text-3xl font-bold text-primary sm:text-4xl">{c.headline}</h1>
      <p className="mt-3 text-xl font-semibold">{c.thanks}</p>
      <p className="mt-4 leading-8 text-muted-foreground">{c.body}</p>
      <p className="mt-3 text-sm italic text-muted-foreground">{c.englishThanks}</p>
    </section>

    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <h2 className="text-lg font-bold text-primary">{c.detailsHeading}</h2>
      {isLoading ? <p className="mt-4 text-muted-foreground">{c.loading}</p> : isError || !r ? <div className="mt-4"><p role="alert" className="text-sm text-destructive">{donateContent.receiptDownloadError}</p><Button variant="outline" className="mt-3 min-h-12" onClick={() => void refetch()}>{donateContent.statusRefresh}</Button></div> :
        <dl className="mt-4 divide-y divide-border">{rows.filter(([, v]) => v).map(([k, v]) => <div key={k} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]"><dt className="text-sm text-muted-foreground">{k}</dt><dd className="break-words font-semibold">{v}</dd></div>)}</dl>}
    </section>

    {r ? <section className="rounded-2xl border-2 border-ring bg-secondary p-6 shadow-sm">
      <div className="flex items-start gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><FileText aria-hidden="true" /></span>
        <div><h2 className="text-lg font-bold text-primary">{c.receiptHeading}</h2><p className="mt-1 text-sm text-muted-foreground">{c.receiptBody}</p><p className="mt-2 font-semibold">{donateContent.receiptNumberLabel} {r.receipt_number}</p></div></div>
      <div className="mt-5 flex flex-wrap gap-3 print:hidden">
        <Button className="min-h-12 h-auto whitespace-normal" disabled={busy} onClick={pdf}><Download aria-hidden="true" />{busy ? donateContent.receiptPreparing : c.receiptDownload}</Button>
        <Button variant="outline" className="min-h-12" onClick={() => window.print()}><Printer aria-hidden="true" />{donateContent.receiptPrint}</Button>
        <Button variant="outline" className="min-h-12 h-auto whitespace-normal" disabled={jpegBusy} onClick={jpeg}><Download aria-hidden="true" />{jpegBusy ? donateContent.receiptPreparing : donateContent.receiptDownloadJpeg}</Button>
      </div>
      {error ? <p role="alert" className="mt-3 text-sm text-destructive">{error}</p> : null}
      {jpegError ? <p role="alert" className="mt-3 text-sm text-destructive">{jpegError}</p> : null}
      <p className="mt-4 text-xs text-muted-foreground">{receiptCopy.note}</p>
      <div className="receipt-preview mt-5 rounded-lg border border-border bg-card"><ReceiptSheet r={r} sheetRef={sheet} /></div>
    </section> : null}

    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm print:hidden">
      <h2 className="text-lg font-bold text-primary">{c.connectHeading}</h2>
      <p className="mt-2 leading-7 text-muted-foreground">{c.connectBody}</p>
      <Button asChild variant="outline" className="mt-4 min-h-12"><a href={c.connectUrl}>{c.connectHeading}</a></Button>
    </section>

    <section className="grid gap-3 sm:grid-cols-2 print:hidden">
      <Button asChild className="min-h-12"><Link to="/donate"><HeartHandshake aria-hidden="true" />{c.donateAgain}</Link></Button>
      <Button variant="outline" className="min-h-12 h-auto whitespace-normal" onClick={() => void share()}><Share2 aria-hidden="true" />{c.share}</Button>
      <Button asChild variant="outline" className="min-h-12"><a href={`https://wa.me/?text=${encodeURIComponent(shareMsg)}`} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" />{c.shareWhatsApp}</a></Button>
      <Button variant="outline" className="min-h-12" onClick={() => void copy()}><Copy aria-hidden="true" />{copied ? c.copied : c.copyLink}</Button>
    </section>

    <footer className="border-t border-border pt-6 text-center">
      <p className="font-semibold">{c.closing}</p>
      <p className="mt-2 text-sm text-muted-foreground">{c.footerEnglish}</p>
      <p className="mt-4 font-bold text-primary">{c.trust}</p>
      <p className="text-sm text-muted-foreground">{c.event}</p>
    </footer>
  </div>;
}
