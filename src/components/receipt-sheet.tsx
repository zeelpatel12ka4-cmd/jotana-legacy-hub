import { Fragment, useEffect, useRef, type Ref } from "react";
import { receiptCopy, type ReceiptData, type DonorReceiptData } from "@/lib/receipt";
import { masterReceiptFields, RECEIPT_PAGE } from "@/lib/receipt-template";
import masterArtwork from "@/assets/approved-blank-receipt-master.png.asset.json";

function fitFields(sheet: HTMLDivElement) {
  for (const field of sheet.querySelectorAll<HTMLElement>(".receipt-field")) {
    const text = field.firstElementChild;
    if (!(text instanceof HTMLElement)) continue;
    text.style.fontSize = "20px";
    let size = 20;
    while ((text.scrollHeight > field.clientHeight || text.scrollWidth > field.clientWidth) && size > 8) {
      size -= 0.25;
      text.style.fontSize = `${size}px`;
    }
    if (text.scrollHeight > field.clientHeight || text.scrollWidth > field.clientWidth) {
      throw new Error("Receipt information is too long for the approved template.");
    }
  }
}

// Original artwork is untouched: only its blank lines receive donation data.
export function ReceiptSheet({ r, sheetRef }: { r: ReceiptData | DonorReceiptData; sheetRef?: Ref<HTMLDivElement> }) {
  const localSheet = useRef<HTMLDivElement>(null);
  const fields = masterReceiptFields(r);
  useEffect(() => {
    let active = true;
    void loadReceiptFonts().then(() => {
      if (active && localSheet.current) fitFields(localSheet.current);
    });
    return () => { active = false; };
  }, [r]);
  return <div ref={node => {
    localSheet.current = node;
    if (typeof sheetRef === "function") sheetRef(node);
    else if (sheetRef) sheetRef.current = node;
  }} className="receipt-print receipt-master font-gujarati">
    <img className="receipt-artwork" src={masterArtwork.url} crossOrigin="anonymous" alt="Approved Shri Jotana Kelavani Mandal receipt with original Gujarati wording, Trust and Amrut Mahotsav logos, signatures, registration paragraph and thank-you footer" />
    {fields.map(field => <div key={field.key} className={`receipt-field receipt-field-${field.key}`} aria-hidden="true"><span>{field.value}</span></div>)}
    <dl className="sr-only">{fields.map(field => <Fragment key={field.key}><dt>{field.label}</dt><dd>{field.value || "—"}</dd></Fragment>)}</dl>
    {r.mode !== "live" ? <div className="receipt-test-mark">{receiptCopy.testBanner}</div> : null}
  </div>;
}

export async function loadReceiptFonts() {
  await Promise.all(["400", "700"].map(w => document.fonts.load(`${w} 20px "Noto Sans Gujarati"`, "ધવલ પટેલ")));
  await document.fonts.ready;
}

export async function downloadReceiptPdf(sheet: HTMLDivElement, number: string) {
  await loadReceiptFonts();
  await Promise.all(Array.from(sheet.querySelectorAll("img"), image => image.decode()));
  fitFields(sheet);
  const [{ toPng, getFontEmbedCSS }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
  const fontEmbedCSS = await getFontEmbedCSS(sheet);
  const png = await toPng(sheet, { fontEmbedCSS, pixelRatio: 2, width: RECEIPT_PAGE.widthPx, height: RECEIPT_PAGE.heightPx, backgroundColor: getComputedStyle(sheet).backgroundColor });
  const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4", compress: true });
  pdf.addImage(png, "PNG", 0, 0, RECEIPT_PAGE.widthMm, RECEIPT_PAGE.heightMm, undefined, "FAST");
  pdf.save(`${number}.pdf`);
}

export async function downloadReceiptJpeg(sheet: HTMLDivElement, number: string) {
  await loadReceiptFonts();
  await Promise.all(Array.from(sheet.querySelectorAll("img"), image => image.decode()));
  fitFields(sheet);
  const { toJpeg, getFontEmbedCSS } = await import("html-to-image");
  const fontEmbedCSS = await getFontEmbedCSS(sheet);
  const jpeg = await toJpeg(sheet, { fontEmbedCSS, pixelRatio: 2, quality: 0.95, width: RECEIPT_PAGE.widthPx, height: RECEIPT_PAGE.heightPx, backgroundColor: "#ffffff" });
  const link = document.createElement("a");
  link.href = jpeg; link.download = `${number}.jpg`;
  document.body.appendChild(link); link.click(); link.remove();
}
