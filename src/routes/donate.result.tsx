import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { donateContent } from "@/lib/event-content";
import { getDonationStatus } from "@/lib/donation.functions";
import { DonationSuccess } from "@/components/donation-success";

export const Route = createFileRoute("/donate/result")({
  validateSearch: (s: Record<string, unknown>) => ({ txn: typeof s["txn"] === "string" ? s["txn"] : "" }),
  head: () => ({
    meta: [
      { title: "સહયોગ સ્થિતિ | અમૃત મહોત્સવ 2026" },
      { name: "description", content: "PayU સહયોગ વ્યવહારની સ્થિતિ." },
      { property: "og:title", content: "સહયોગ સ્થિતિ | અમૃત મહોત્સવ 2026" },
      { property: "og:description", content: "PayU સહયોગ વ્યવહારની સ્થિતિ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResultPage,
});

function ResultPage() {
  const { txn } = Route.useSearch();
  const fetchStatus = useServerFn(getDonationStatus);
  const valid = /^SJKM[0-9a-f]{24}$/.test(txn);
  const { data, isLoading, refetch, isFetching } = useQuery({ queryKey: ["donation", txn], queryFn: () => fetchStatus({ data: { txnid: txn } }), enabled: valid });
  const key = (!valid || (!isLoading && !data) ? "unknown" : data?.status === "success" && !data.verified ? "pending" : data?.status ?? "initiated") as keyof typeof donateContent.resultTitle;
  const mode = data?.mode === "live" ? "live" : data?.mode === "test" ? "test" : null;
  const richSuccess = data?.status === "success" && data.verified && mode === "live" && data.receiptAvailable;

  return (
    <main className="min-h-screen bg-background px-5 py-12 font-gujarati text-foreground">
      <div className={`mx-auto text-center ${richSuccess ? "max-w-3xl" : "max-w-xl"}`}>
        <p className="inline-block rounded-md border border-destructive px-3 py-1 text-xs font-bold text-destructive">{mode === "live" ? donateContent.liveBadge : mode === "test" ? donateContent.testBadge : donateContent.resultStatusBadge}</p>
        {isLoading && valid ? <p className="mt-8">…</p> : richSuccess ? <DonationSuccess key={txn} txnid={txn} /> : <>
          {key === "success" && mode === "live" ? <CheckCircle2 aria-hidden="true" className="mx-auto mt-6 h-14 w-14 text-primary" /> : null}
          <h1 className="mt-6 text-3xl font-bold">{mode === "live" ? donateContent.liveResultTitle[key] : mode === "test" ? donateContent.resultTitle[key] : donateContent.unknownResultTitle}</h1>
          <p className="mt-4 leading-7 text-muted-foreground">{mode === "live" ? donateContent.liveResultBody[key] : mode === "test" ? donateContent.resultBody[key] : donateContent.unknownResultBody}</p>
          {data ? <p className="mt-4 text-sm">₹{data.amount.toLocaleString("en-IN")} · {data.txnid}</p> : null}
          {data?.status === "success" && data.verified && mode === "live" ? <p className="mt-5 text-sm text-muted-foreground">{donateContent.receiptBrowserNotice}</p> : null}
          {mode === "test" ? <p className="mt-5 text-sm font-semibold text-destructive">{donateContent.receiptTestNotice}</p> : null}
        </>}
        {!richSuccess ? <div className="mt-8 flex flex-wrap justify-center gap-3 print:hidden">
          {valid && (key === "pending" || key === "initiated") ? <Button variant="outline" className="min-h-12" disabled={isFetching} onClick={() => void refetch()}><RefreshCw aria-hidden="true" className={isFetching ? "animate-spin" : ""} />{donateContent.statusRefresh}</Button> : null}
          {key !== "success" && key !== "pending" ? <Button asChild className="min-h-12"><Link to="/donate">ફરી પ્રયાસ કરો</Link></Button> : null}
          <Button asChild variant="outline" className="min-h-12"><Link to="/support">સહયોગ પેજ</Link></Button>
        </div> : null}
      </div>
    </main>
  );
}
