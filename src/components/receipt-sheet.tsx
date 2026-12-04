import { Fragment, type Ref } from "react";
import { amountInWordsIndian, receiptCopy, type ReceiptData, type DonorReceiptData } from "@/lib/receipt";
import { homeContent } from "@/lib/event-content";
const fmt = (d: string | null) => d ? new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "—";

// Single shared A4 receipt layout for admins and donors; verified facts only, no tax/80G or signature claims.
export function ReceiptSheet({ r, sheetRef }: { r: ReceiptData | DonorReceiptData; sheetRef?: Ref<HTMLDivElement> }) {
  const rows: (readonly [string, string])[] = [
    ["રસીદ નં. / Receipt No.", r.receipt_number], ["તારીખ / Issued", fmt(r.receipt_issued_at)], ["દાતા / Donor", r.donor_name],
    ...("donor_email" in r ? [["ઇમેઇલ / Email", r.donor_email || "—"], ["મોબાઇલ / Mobile", r.donor_phone || "—"]] as const : []),
    ["નાણાં આપનારનું સરનામું / Donor Address", r.donor_address || "—"],
    ["હેતુ / Purpose", r.category],
    ["રકમ / Amount", `₹${r.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`],
    ["શબ્દોમાં / In words", amountInWordsIndian(r.amount)],
    ["ચુકવણી પદ્ધતિ / Payment method", `PayU Online${r.payu_payment_mode ? ` (${r.payu_payment_mode})` : ""}`],
    ["વ્યવહાર / Transaction ID", r.txnid], ["PayU Payment ID", r.payu_mihpayid ?? "—"], ["ચુકવણી ચકાસણી / Payment verified", fmt(r.verified_at)],
  ];
  return <div ref={sheetRef} className="receipt-print bg-background p-8 text-left font-gujarati text-foreground">
    {r.mode !== "live" ? <p className="mb-4 rounded border-2 border-destructive p-2 text-center text-sm font-bold text-destructive">{receiptCopy.testBanner}</p> : null}
    <div className="flex items-center gap-4 border-b-4 border-double border-primary pb-4">
      <img src={homeContent.logo} alt="" className="h-20 w-20 rounded-full object-cover" crossOrigin="anonymous" />
      <div><p className="text-2xl font-bold text-primary">{receiptCopy.trust}</p><p className="text-sm font-semibold">{receiptCopy.trustEn}</p>
        <p className="text-xs text-muted-foreground">{receiptCopy.place}</p><p className="text-xs text-muted-foreground">{receiptCopy.event}</p></div>
    </div>
    <h2 className="mt-5 text-center text-xl font-bold tracking-wide">{receiptCopy.title}</h2>
    <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-md border border-border p-4 text-sm">
      {rows.map(([k, v]) => <Fragment key={k}><dt className="font-semibold">{k}</dt><dd className="break-all whitespace-pre-line">{v}</dd></Fragment>)}
    </dl>
    <p className="mt-6 text-sm">{receiptCopy.thanks}</p>
    <p className="mt-3 text-xs text-muted-foreground">{receiptCopy.note}</p>
  </div>;
}

export async function downloadReceiptPdf(sheet: HTMLDivElement, number: string) {
  await document.fonts.ready;
  const [{ toPng }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
  const png = await toPng(sheet, { pixelRatio: 2, backgroundColor: getComputedStyle(sheet).backgroundColor });
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const w = 190, h = (sheet.offsetHeight / sheet.offsetWidth) * w;
  pdf.addImage(png, "PNG", 10, 10, w, Math.min(h, 277));
  pdf.save(`${number}.pdf`);
}
