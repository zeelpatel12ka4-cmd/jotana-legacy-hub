import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getDonationReceipt } from "@/lib/admin.functions";
import { type ReceiptData } from "@/lib/receipt";
import { ReceiptSheet, downloadReceiptPdf } from "./receipt-sheet";

type Receipt = ReceiptData & { receipt_delivery_status: string };
const deliveryLabel: Record<string, string> = { sent: "Emailed", pending: "Pending", failed: "Email failed", not_configured: "Email not set up — download and share manually", test_suppressed: "TEST — not emailed", not_issued: "Not issued" };

export function ReceiptButton({ txnid, receiptNumber, label }: { txnid: string; receiptNumber: string | null; label?: string }) {
  const fetchReceipt = useServerFn(getDonationReceipt);
  const [r, setR] = useState<Receipt | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const sheet = useRef<HTMLDivElement>(null);
  const load = async (resend = false) => {
    setBusy(true); setErr("");
    try { setR(await fetchReceipt({ data: { txnid, resend } })); } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); } finally { setBusy(false); }
  };
  const download = async () => {
    if (!sheet.current || !r) return;
    setBusy(true);
    try {
      await downloadReceiptPdf(sheet.current, r.receipt_number);
    } catch { setErr("Receipt PDF could not be prepared. Please try again."); } finally { setBusy(false); }
  };
  return <>
    <Button size="sm" variant="outline" className="min-h-10" disabled={busy} onClick={() => load()}>{label ?? receiptNumber ? `Receipt ${receiptNumber}` : "Issue receipt"}</Button>
    {err ? <p role="alert" className="text-xs text-destructive">{err}</p> : null}
    <Dialog open={r !== null} onOpenChange={o => { if (!o) setR(null); }}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader><DialogTitle>{r?.receipt_number}</DialogTitle><DialogDescription>Delivery: {r ? deliveryLabel[r.receipt_delivery_status] ?? r.receipt_delivery_status : ""}</DialogDescription></DialogHeader>
        {r ? <div className="receipt-preview"><ReceiptSheet r={r} sheetRef={sheet} /></div> : null}
        <div className="flex flex-wrap gap-2">
          <Button className="min-h-11" disabled={busy} onClick={download}>Download PDF</Button>
          {r?.mode === "live" ? <Button variant="outline" className="min-h-11" disabled={busy} onClick={() => load(true)}>Resend email</Button> : null}
        </div>
      </DialogContent>
    </Dialog>
  </>;
}
