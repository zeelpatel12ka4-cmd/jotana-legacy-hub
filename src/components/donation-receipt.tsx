import { Fragment, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getDonationReceipt } from "@/lib/admin.functions";
import { receiptCopy, type ReceiptData } from "@/lib/receipt";
import { homeContent } from "@/lib/event-content";

type Receipt = ReceiptData & { receipt_delivery_status: string };
const fmt = (d: string | null) => d ? new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "—";
const deliveryLabel: Record<string, string> = { sent: "Emailed", pending: "Pending", failed: "Email failed", not_configured: "Email not set up — download and share manually", test_suppressed: "TEST — not emailed", not_issued: "Not issued" };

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
    try {
      const [{ toPng }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
      const png = await toPng(sheet.current, { pixelRatio: 2, backgroundColor: "#ffffff" });
      const pdf = new jsPDF({ unit: "mm", format: "a4" });
      const w = 190, h = (sheet.current.offsetHeight / sheet.current.offsetWidth) * w;
      pdf.addImage(png, "PNG", 10, 10, w, Math.min(h, 277));
      pdf.save(`${r.receipt_number}.pdf`);
    } finally { setBusy(false); }
  };
  return <>
    <Button size="sm" variant="outline" className="min-h-10" disabled={busy} onClick={() => load()}>{receiptNumber ? `Receipt ${receiptNumber}` : "Issue receipt"}</Button>
    {err ? <p role="alert" className="text-xs text-destructive">{err}</p> : null}
    <Dialog open={r !== null} onOpenChange={o => { if (!o) setR(null); }}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader><DialogTitle>{r?.receipt_number}</DialogTitle><DialogDescription>Delivery: {r ? deliveryLabel[r.receipt_delivery_status] ?? r.receipt_delivery_status : ""}</DialogDescription></DialogHeader>
        {r ? <div ref={sheet} className="bg-background p-6 font-gujarati text-foreground">
          {r.mode !== "live" ? <p className="mb-4 rounded border-2 border-destructive p-2 text-center text-sm font-bold text-destructive">{receiptCopy.testBanner}</p> : null}
          <div className="flex items-center gap-4 border-b-2 border-primary pb-4">
            <img src={homeContent.logo} alt="" className="h-16 w-16 rounded-full object-cover" crossOrigin="anonymous" />
            <div><p className="text-xl font-bold">{receiptCopy.trust}</p><p className="text-sm">{receiptCopy.trustEn}</p><p className="text-xs text-muted-foreground">{receiptCopy.event}</p></div>
          </div>
          <h2 className="mt-4 text-center text-lg font-bold">{receiptCopy.title}</h2>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            {([["રસીદ નં. / Receipt No.", r.receipt_number], ["તારીખ / Issued", fmt(r.receipt_issued_at)], ["દાતા / Donor", r.donor_name], ["ઇમેઇલ / Email", r.donor_email], ["ફોન / Phone", r.donor_phone],
              ["હેતુ / Purpose", r.category], ["રકમ / Amount", `₹${r.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`], ["વ્યવહાર / Transaction ID", r.txnid], ["PayU ID", r.payu_mihpayid ?? "—"], ["ચુકવણી તારીખ / Payment verified", fmt(r.verified_at)]] as const)
              .map(([k, v]) => <Fragment key={k}><dt className="font-semibold">{k}</dt><dd className="break-all">{v}</dd></Fragment>)}
          </dl>
          <p className="mt-6 text-sm">{receiptCopy.thanks}</p>
          <p className="mt-3 text-xs text-muted-foreground">{receiptCopy.note}</p>
        </div> : null}
        <div className="flex flex-wrap gap-2">
          <Button className="min-h-11" disabled={busy} onClick={download}>Download PDF</Button>
          {r?.mode === "live" ? <Button variant="outline" className="min-h-11" disabled={busy} onClick={() => load(true)}>Resend email</Button> : null}
        </div>
      </DialogContent>
    </Dialog>
  </>;
}
