import { Fragment, type Ref } from "react";
import { receiptCopy, type ReceiptData, type DonorReceiptData } from "@/lib/receipt";
import { homeContent } from "@/lib/event-content";
const fmt = (d: string | null) => d ? new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "—";

export function ReceiptSheet({ r, sheetRef }: { r: ReceiptData | DonorReceiptData; sheetRef: Ref<HTMLDivElement> }) {
  return <div ref={sheetRef} className="bg-background p-6 text-left font-gujarati text-foreground">
          {r.mode !== "live" ? <p className="mb-4 rounded border-2 border-destructive p-2 text-center text-sm font-bold text-destructive">{receiptCopy.testBanner}</p> : null}
          <div className="flex items-center gap-4 border-b-2 border-primary pb-4">
            <img src={homeContent.logo} alt="" className="h-16 w-16 rounded-full object-cover" crossOrigin="anonymous" />
            <div><p className="text-xl font-bold">{receiptCopy.trust}</p><p className="text-sm">{receiptCopy.trustEn}</p><p className="text-xs text-muted-foreground">{receiptCopy.event}</p></div>
          </div>
          <h2 className="mt-4 text-center text-lg font-bold">{receiptCopy.title}</h2>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            {([["રસીદ નં. / Receipt No.", r.receipt_number], ["તારીખ / Issued", fmt(r.receipt_issued_at)], ["દાતા / Donor", r.donor_name], ...("donor_email" in r ? [["ઇમેઇલ / Email", r.donor_email], ["ફોન / Phone", r.donor_phone]] as const : []),
              ["હેતુ / Purpose", r.category], ["રકમ / Amount", `₹${r.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`], ["વ્યવહાર / Transaction ID", r.txnid], ["PayU ID", r.payu_mihpayid ?? "—"], ["ચુકવણી તારીખ / Payment verified", fmt(r.verified_at)]] as const)
              .map(([k, v]) => <Fragment key={k}><dt className="font-semibold">{k}</dt><dd className="break-all">{v}</dd></Fragment>)}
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
