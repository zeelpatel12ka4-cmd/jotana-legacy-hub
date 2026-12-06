import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Download, FileText, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getDonationReceipt } from "@/lib/admin.functions";
import { type ReceiptData } from "@/lib/receipt";
import { receiptWhatsappLink } from "@/lib/whatsapp-receipt";
import { ReceiptSheet, downloadReceiptPdf } from "./receipt-sheet";

type Receipt = ReceiptData & { receipt_delivery_status: string; email_configured?: boolean };
const deliveryLabel: Record<string, string> = { sent: "Emailed", pending: "Pending", failed: "Email failed", not_configured: "Email not set up — no email was sent", test_suppressed: "TEST — not emailed", not_issued: "Not issued" };

export function ReceiptButton({ txnid, receiptNumber }: { txnid: string; receiptNumber: string | null }) {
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
    try { await downloadReceiptPdf(sheet.current, r.receipt_number); }
    catch { setErr("Receipt PDF could not be prepared. Please try again."); } finally { setBusy(false); }
  };
  const wa = r ? receiptWhatsappLink(r.donor_phone, r.donor_name, r.receipt_number) : null;
  return <>
    <Button size="sm" variant="outline" className="min-h-10 h-auto whitespace-normal" disabled={busy} onClick={() => load()}>
      <FileText className="size-4 shrink-0" aria-hidden="true" />{receiptNumber ? `View Receipt ${receiptNumber}` : "Generate / View Receipt"}
    </Button>
    {err ? <p role="alert" className="text-xs text-destructive">{err}</p> : null}
    <Dialog open={r !== null} onOpenChange={o => { if (!o) setR(null); }}>
      <DialogContent className="max-h-[90vh] w-[calc(100vw-1.5rem)] max-w-2xl overflow-y-auto">
        <DialogHeader><DialogTitle>{r?.receipt_number}</DialogTitle><DialogDescription>Email: {r ? deliveryLabel[r.receipt_delivery_status] ?? r.receipt_delivery_status : ""}</DialogDescription></DialogHeader>
        {r ? <div className="receipt-preview"><ReceiptSheet r={r} sheetRef={sheet} /></div> : null}
        <p className="rounded-md border p-3 text-sm leading-relaxed text-muted-foreground">
          To send the receipt: 1) tap Download PDF, 2) tap Share via WhatsApp to open the donor's chat with a prepared message, 3) attach the downloaded PDF in WhatsApp and send it. The PDF is not attached automatically.
          {r?.email_configured ? "" : " Email sending is not set up, so no email has been sent."}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button className="min-h-11" disabled={busy} onClick={download}><Download aria-hidden="true" />Download PDF</Button>
          {wa ? <Button asChild variant="outline" className="min-h-11"><a href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" />Share via WhatsApp</a></Button>
            : r ? <p role="status" className="text-sm text-destructive">Donor mobile is not a valid Indian 10-digit number, so WhatsApp cannot be opened. Share the PDF another way.</p> : null}
          {r?.mode === "live" && r.email_configured ? <Button variant="outline" className="min-h-11" disabled={busy} onClick={() => load(true)}>Resend email</Button> : null}
        </div>
      </DialogContent>
    </Dialog>
  </>;
}
