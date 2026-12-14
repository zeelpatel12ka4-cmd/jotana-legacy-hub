import { useEffect, useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Award, ChevronDown, HandHeart, HeartHandshake, MapPin, Search, ShieldCheck, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPublicLeaderboard } from "@/lib/leaderboard.functions";
import { formatLeaderboardInr, formatLeaderboardUpdatedAt, matchesLeaderboardSearch, sliceLeaderboard, type PublicLeaderboardDonor } from "@/lib/leaderboard";
import { DonorPledgeForm } from "@/components/donor-pledge-form";
import { donorPledgeContent, event, homeContent, leaderboardContent } from "@/lib/event-content";

const leaderboardQuery = queryOptions({ queryKey: ["public-leaderboard"], queryFn: () => getPublicLeaderboard(), staleTime: 30_000 });

export const Route = createFileRoute("/donation-leaderboard")({
  loader: ({ context }) => context.queryClient.ensureQueryData(leaderboardQuery),
  head: () => ({
    meta: [
      { title: leaderboardContent.metaTitle },
      { name: "description", content: leaderboardContent.metaDescription },
      { property: "og:title", content: leaderboardContent.metaTitle },
      { property: "og:description", content: leaderboardContent.metaDescription },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://sjkmjotana.org/donation-leaderboard" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://sjkmjotana.org/donation-leaderboard" }],
  }),
  component: LeaderboardPage,
  errorComponent: LeaderboardError,
  notFoundComponent: () => <p className="p-8 text-center">Leaderboard not found.</p>,
});

function LeaderboardError() {
  const router = useRouter();
  return <main className="grid min-h-screen place-items-center bg-background px-5 text-center"><div><h1 className="font-gujarati text-2xl font-bold text-navy">{leaderboardContent.errorTitle}</h1><p className="mt-3 text-muted-foreground">{leaderboardContent.errorBody}</p><Button className="mt-6 min-h-12" onClick={() => void router.invalidate()}>{leaderboardContent.retry}</Button></div></main>;
}

function AnimatedInr({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(value);
      return;
    }
    let frame = 0;
    const started = performance.now();
    setShown(0);
    const tick = (now: number) => {
      const progress = Math.min(1, (now - started) / 850);
      setShown(value * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <>{formatLeaderboardInr(shown)}</>;
}

function LeaderboardPage() {
  const { data: { donors, summary } } = useSuspenseQuery(leaderboardQuery);
  const { top, next, rest } = sliceLeaderboard(donors);
  const [query, setQuery] = useState("");
  const [pledgeOpen, setPledgeOpen] = useState(false);
  const searching = query.trim().length > 0;
  const matches = searching ? donors.filter(d => matchesLeaderboardSearch(d, query)) : rest;

  return (
    <main className="leaderboard-hub min-h-screen bg-background font-gujarati">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-3" aria-label={leaderboardContent.homeLink}>
            <img src={homeContent.logo} alt={event.organiserGujarati} width={56} height={56} className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14" />
            <span className="min-w-0"><strong className="block truncate text-sm text-navy sm:text-lg">{event.organiserGujarati}</strong><span className="hidden text-xs font-bold text-navy sm:block">{event.organiser}</span></span>
          </Link>
          <Button asChild variant="outline" className="min-h-12 shrink-0"><Link to="/"><ArrowLeft />{leaderboardContent.homeLink}</Link></Button>
        </div>
      </header>

      <section className="leaderboard-hero relative isolate overflow-hidden bg-navy px-5 py-14 text-navy-foreground sm:px-6 sm:py-20">
        <div aria-hidden className="leaderboard-hero-75 absolute -right-4 -top-8 font-display text-[13rem] leading-none text-gold/10 sm:text-[20rem]">75</div>
        <div className="relative mx-auto max-w-4xl text-center">
          <p className="font-sans text-xs font-extrabold tracking-[0.18em] text-gold">{leaderboardContent.eyebrow}</p>
          <Trophy aria-hidden className="mx-auto mt-6 h-10 w-10 text-gold" />
          <h1 className="mt-5 text-4xl font-bold leading-[1.3] text-navy-foreground sm:text-6xl">{leaderboardContent.title}</h1>
          <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-navy-muted sm:text-lg">{leaderboardContent.intro}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3"><Button asChild className="min-h-12 bg-gold px-7 text-base font-bold text-navy hover:bg-gold/90"><Link to="/donate"><HeartHandshake aria-hidden />{leaderboardContent.donateCta}</Link></Button><Button asChild variant="outline" className="min-h-12 border-gold bg-transparent px-6 text-base font-bold text-gold hover:bg-gold/10 hover:text-gold"><a href="#pledge" onClick={() => setPledgeOpen(true)}><HandHeart aria-hidden />{leaderboardContent.pledgeCta}</a></Button></div>
          <div className="mx-auto mt-7 flex max-w-2xl items-start justify-center gap-3 border-t border-gold/35 pt-6 text-left text-sm leading-7 text-navy-muted"><ShieldCheck aria-hidden className="mt-1 h-5 w-5 shrink-0 text-gold" /><p>{leaderboardContent.scopeNote}</p></div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16" aria-label={leaderboardContent.title}>
        <dl className="mb-8 grid overflow-hidden rounded-xl border border-gold/40 bg-card shadow-soft sm:grid-cols-3" aria-label={leaderboardContent.totalDonationAmountLabel}>
          <div className="border-b border-border px-5 py-4 text-center sm:border-b-0 sm:border-r sm:text-left">
            <dt className="text-sm font-bold text-muted-foreground">{leaderboardContent.totalDonorsLabel}</dt>
            <dd className="mt-1 font-sans text-2xl font-extrabold text-navy">{summary.donorCount.toLocaleString("en-IN")}</dd>
          </div>
          <div className="border-b border-border bg-surface-warm px-5 py-5 text-center sm:border-b-0 sm:border-r">
            <dt className="text-sm font-bold text-muted-foreground">{leaderboardContent.totalDonationAmountLabel}</dt>
            <dd className="mt-1 break-words font-sans text-3xl font-extrabold text-maroon">{formatLeaderboardInr(summary.totalAmount)}</dd>
          </div>
          <div className="px-5 py-4 text-center sm:text-right">
            <dt className="text-sm font-bold text-muted-foreground">{leaderboardContent.lastUpdatedLabel}</dt>
            <dd className="mt-1 font-sans text-lg font-extrabold text-navy">{formatLeaderboardUpdatedAt(summary.lastUpdated)}</dd>
          </div>
        </dl>

        {donors.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gold bg-card px-6 py-16 text-center shadow-soft">
            <HeartHandshake aria-hidden className="mx-auto h-10 w-10 text-gold-dark" />
            <h2 className="mt-5 text-2xl font-bold text-navy">{leaderboardContent.emptyTitle}</h2>
            <p className="mx-auto mt-3 max-w-xl leading-7 text-muted-foreground">{leaderboardContent.emptyBody}</p>
          </div>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-3 md:items-end" aria-label={leaderboardContent.topThree}>
              {top.map(donor => (
                <article key={donor.rank} className={`leaderboard-podium-card leaderboard-rank-${donor.rank} relative overflow-hidden rounded-xl border bg-card p-6 text-center shadow-soft ${donor.rank === 1 ? "border-gold md:order-2 md:min-h-72" : donor.rank === 2 ? "md:order-1 md:min-h-60" : "md:order-3 md:min-h-60"}`}>
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-gold/15 font-display text-2xl font-bold text-gold-dark"><span className="sr-only">{leaderboardContent.rankLabel} </span>{donor.rank}</span>
                  {donor.rank === 1 ? <Award aria-hidden className="absolute right-4 top-4 h-6 w-6 text-gold" /> : null}
                  <h2 className="mt-5 break-words text-2xl font-bold leading-8 text-navy">{donor.donorName}</h2>
                  <p className="mt-2 flex items-start justify-center gap-2 break-words text-sm leading-6 text-muted-foreground"><MapPin aria-hidden className="mt-1 h-4 w-4 shrink-0 text-gold-dark" />{donor.address}</p>
                  <p className="mt-5 font-sans text-2xl font-extrabold text-maroon"><AnimatedInr value={donor.total} /></p>
                </article>
              ))}
            </div>

            {next.length > 0 ? (
              <section className="mt-10" aria-labelledby="next-donors">
                <h2 id="next-donors" className="mb-4 text-center text-xl font-bold text-navy sm:text-2xl">{leaderboardContent.nextTitle}</h2>
                <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {next.map(donor => (
                    <li key={donor.rank} className="grid grid-cols-[2.75rem_minmax(0,1fr)] items-center gap-3 rounded-xl border border-gold/40 bg-card px-4 py-4 shadow-soft">
                      <span className="grid h-11 w-11 place-items-center rounded-full bg-gold/15 font-display text-lg font-bold text-gold-dark"><span className="sr-only">{leaderboardContent.rankLabel} </span>{donor.rank}</span>
                      <span className="min-w-0">
                        <strong className="block break-words text-base text-navy">{donor.donorName}</strong>
                        <span className="block break-words text-sm text-muted-foreground">{donor.address}</span>
                        <span className="block font-sans text-lg font-extrabold text-maroon"><AnimatedInr value={donor.total} /></span>
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            {rest.length > 0 ? (
              <details className="group mt-10 overflow-hidden rounded-xl border bg-card shadow-soft" open={searching || undefined}>
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 bg-surface-warm px-5 py-4 text-lg font-bold text-navy sm:px-6">
                  <span>{leaderboardContent.fullListTitle} <span className="font-sans text-sm text-muted-foreground">({rest.length.toLocaleString("en-IN")})</span></span>
                  <ChevronDown aria-hidden className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <div className="border-t px-5 py-4 sm:px-6">
                  <label htmlFor="donor-search" className="mb-2 block text-sm font-bold text-navy">{leaderboardContent.searchLabel}</label>
                  <div className="relative">
                    <Search aria-hidden className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                    <input id="donor-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={leaderboardContent.searchPlaceholder} className="min-h-12 w-full rounded-md border border-input bg-background pl-10 pr-3 text-base" />
                  </div>
                  {searching ? <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">{leaderboardContent.searchCount}: {matches.length.toLocaleString("en-IN")}</p> : null}
                </div>
                {matches.length === 0 ? (
                  <p className="px-6 py-8 text-center text-muted-foreground">{searching ? leaderboardContent.searchEmpty : null}</p>
                ) : (
                  <>
                    <div className="hidden grid-cols-[5rem_minmax(0,1.2fr)_minmax(0,1fr)_minmax(10rem,auto)] gap-4 border-y bg-surface-warm px-6 py-4 text-sm font-bold text-navy md:grid"><span>{leaderboardContent.rankLabel}</span><span>{leaderboardContent.donorLabel}</span><span>{leaderboardContent.addressLabel}</span><span className="text-right">{leaderboardContent.totalLabel}</span></div>
                    <ol className="divide-y divide-border">
                      {matches.map(donor => <DonorRow key={donor.rank} donor={donor} />)}
                    </ol>
                  </>
                )}
              </details>
            ) : null}
          </>
        )}
        <p className="mt-8 text-center text-sm leading-7 text-muted-foreground">{leaderboardContent.footerNote}</p>

        <section id="pledge" className="mx-auto mt-12 max-w-2xl scroll-mt-6 rounded-xl border border-gold/40 bg-card p-5 shadow-soft sm:p-8" aria-labelledby="pledge-title">
          <h2 id="pledge-title" className="text-center text-2xl font-bold text-navy">{leaderboardContent.pledgeCta}</h2>
          <p className="mt-3 text-center leading-7 text-muted-foreground">{donorPledgeContent.intro}</p>
          <div className="mt-5">
            {pledgeOpen ? <DonorPledgeForm /> : <div className="flex justify-center"><Button onClick={() => setPledgeOpen(true)} className="min-h-12 bg-maroon px-6 text-base font-bold text-white hover:bg-maroon/90"><HandHeart aria-hidden />{donorPledgeContent.title}</Button></div>}
          </div>
        </section>
      </section>
      <footer className="border-t-2 border-gold bg-footer px-5 py-8 text-center text-sm text-footer-muted"><p>{event.organiserGujarati} • {event.anniversaryEnglish}</p></footer>
    </main>
  );
}

function DonorRow({ donor }: { donor: PublicLeaderboardDonor }) {
  return (
    <li className="grid gap-3 px-5 py-5 sm:grid-cols-[3rem_minmax(0,1fr)] md:grid-cols-[5rem_minmax(0,1.2fr)_minmax(0,1fr)_minmax(10rem,auto)] md:items-center md:gap-4 md:px-6">
      <span className="font-display text-2xl font-bold text-gold-dark"><span className="sr-only">{leaderboardContent.rankLabel} </span>{donor.rank}</span>
      <strong className="break-words text-lg text-navy">{donor.donorName}</strong>
      <span className="col-start-2 break-words text-sm leading-6 text-muted-foreground md:col-start-auto">{donor.address}</span>
      <span className="col-start-2 font-sans text-lg font-extrabold text-maroon md:col-start-auto md:text-right">{formatLeaderboardInr(donor.total)}</span>
    </li>
  );
}
