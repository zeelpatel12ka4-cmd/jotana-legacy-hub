import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Download, FileText, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDonorReceipt, recordDonorReceiptDownload } from "@/lib/donor-receipt.functions";
import { donateContent } from "@/lib/event-content";
import type { DonorReceiptData } from "@/lib/receipt";
import { ReceiptSheet, downloadReceiptPdf } from "./receipt-sheet";

// Loads the durable receipt (server checks the payment-bound cookie), shows it, then offers PDF and print.
export function DonorReceiptButton({ txnid }: { txnid: string }) {
  const fetchReceipt = useServerFn(getDonorReceipt);
  const [receipt, setReceipt] = useState<DonorReceiptData | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const recordDownload = useServerFn(recordDonorReceiptDownload);
  const sheet = useRef<HTMLDivElement>(null);
  const load = async () => {
    setBusy(true); setError("");
    try { setReceipt(await fetchReceipt({ data: { txnid } })); }
    catch { setError(donateContent.receiptDownloadError); }
    finally { setBusy(false); }
  };
  const pdf = () => {
    if (!sheet.current || !receipt) return;
    setBusy(true); setError("");
    recordDownload({ data: { txnid } }).catch(() => undefined);
    downloadReceiptPdf(sheet.current, receipt.receipt_number).catch(() => setError(donateContent.receiptDownloadError)).finally(() => setBusy(false));
  };
  return <div className="mt-6">
    {!receipt ? <Button className="min-h-12 h-auto max-w-full whitespace-normal" disabled={busy} onClick={load}>
      <FileText aria-hidden="true" />{busy ? donateContent.receiptPreparing : donateContent.receiptView}
    </Button> : <>
      <p className="text-lg font-semibold">{donateContent.receiptNumberLabel} {receipt.receipt_number}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-3 print:hidden">
        <Button className="min-h-12 h-auto whitespace-normal" disabled={busy} onClick={pdf}><Download aria-hidden="true" />{busy ? donateContent.receiptPreparing : donateContent.receiptDownload}</Button>
        <Button variant="outline" className="min-h-12" onClick={() => window.print()}><Printer aria-hidden="true" />{donateContent.receiptPrint}</Button>
      </div>
      <div className="receipt-preview mt-6 rounded-lg border border-border"><ReceiptSheet r={receipt} sheetRef={sheet} /></div>
    </>}
    {error ? <p role="alert" className="mt-3 text-sm text-destructive">{error}</p> : null}
  </div>;
}
