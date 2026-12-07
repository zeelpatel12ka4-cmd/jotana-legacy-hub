import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { TicketReceiptView } from "@/components/ticket-receipt";
import type { DonorReceiptData } from "@/lib/receipt";
import { getReceiptByToken } from "@/lib/support-ticket.functions";
import { receiptTokenPattern, ticketReceiptCopy as c } from "@/lib/ticket-receipt";

export const Route = createFileRoute("/donate/receipt")({
  head: () => ({
    meta: [
      { title: "Donation Receipt – દાન રસીદ | અમૃત મહોત્સવ 2026" },
      { name: "description", content: "Secure donation receipt download – સુરક્ષિત દાન રસીદ ડાઉનલોડ." },
      { property: "og:title", content: "Donation Receipt – દાન રસીદ | અમૃત મહોત્સવ 2026" },
      { property: "og:description", content: "Secure donation receipt download – સુરક્ષિત દાન રસીદ ડાઉનલોડ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: ReceiptLinkPage,
});

// Token travels in the URL fragment, so it never reaches server access logs; the server checks it before any data is returned.
function ReceiptLinkPage() {
  const get = useServerFn(getReceiptByToken);
  const [state, setState] = useState<"loading" | "invalid" | DonorReceiptData>("loading");
  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("t") ?? "";
    if (!receiptTokenPattern.test(token)) { setState("invalid"); return; }
    get({ data: { token } }).then(r => setState(r ?? "invalid")).catch(() => setState("invalid"));
  }, [get]);
  return <main className="donate-hub mx-auto max-w-4xl px-4 py-10">
    <h1 className="text-2xl font-bold text-primary">{c.linkTitle}</h1>
    {state === "loading" ? <p className="mt-4">{c.linkLoading}</p>
      : state === "invalid" ? <p role="alert" className="mt-4 text-base">{c.linkInvalid}</p>
      : <TicketReceiptView receipt={state} />}
  </main>;
}
