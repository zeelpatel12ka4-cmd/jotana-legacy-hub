import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDonorReceipt } from "@/lib/donor-receipt.functions";
import { donateContent } from "@/lib/event-content";
import type { DonorReceiptData } from "@/lib/receipt";
import { ReceiptSheet, downloadReceiptPdf } from "./receipt-sheet";

export function DonorReceiptButton({ txnid }: { txnid: string }) {
  const fetchReceipt = useServerFn(getDonorReceipt);
  const [receipt, setReceipt] = useState<DonorReceiptData | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!receipt || !sheet.current) return;
    void downloadReceiptPdf(sheet.current, receipt.receipt_number)
      .catch(() => setError(donateContent.receiptDownloadError))
      .finally(() => setBusy(false));
  }, [receipt]);
  const download = async () => {
    setBusy(true); setError("");
    try { setReceipt(await fetchReceipt({ data: { txnid } })); }
    catch { setError(donateContent.receiptDownloadError); setBusy(false); }
  };
  return <div className="mt-6">
    <Button className="min-h-12 h-auto max-w-full whitespace-normal" disabled={busy} onClick={download}>
      <Download aria-hidden="true" />{busy ? donateContent.receiptPreparing : donateContent.receiptDownload}
    </Button>
    {error ? <p role="alert" className="mt-3 text-sm text-destructive">{error}</p> : null}
    {receipt ? <div aria-hidden="true" className="pointer-events-none fixed left-[-10000px] top-0 w-[720px]">
      <ReceiptSheet r={receipt} sheetRef={sheet} />
    </div> : null}
  </div>;
}