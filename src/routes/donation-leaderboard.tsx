import { createFileRoute, Link, useHydrated, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  HeartHandshake,
  MapPin,
  Search,
  ShieldCheck,
  Trophy,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPublicLeaderboard } from "@/lib/leaderboard.functions";
import { formatLeaderboardInr } from "@/lib/leaderboard";
import { event, homeContent, leaderboardContent } from "@/lib/event-content";

const title = "અમારા દાતાશ્રીઓ – અમારું ગૌરવ";
const intro = "સંસ્થાના વિકાસમાં અમૂલ્ય યોગદાન આપનાર તમામ દાતાશ્રીઓને હાર્દિક વંદન.";
const identity = "શ્રી જોટાણા કેળવણી મંડળ, જોટાણા";
const leaderboardQuery = queryOptions({
  queryKey: ["public-leaderboard"],
  queryFn: () => getPublicLeaderboard(),
  staleTime: 30_000,
});

export const Route = createFileRoute("/donation-leaderboard")({
  validateSearch: (search: Record<string, unknown>): { q?: string } =>
    typeof search["q"] === "string" && search["q"] ? { q: search["q"] } : {},
  loader: ({ context }) => context.queryClient.ensureQueryData(leaderboardQuery),
  head: () => ({
    meta: [
      { title: `${title} | શ્રી જોટાણા કેળવણી મંડળ` },
      { name: "description", content: intro },
      { property: "og:title", content: title },
      { property: "og:description", content: intro },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://sjkmjotana.org/donation-leaderboard" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://sjkmjotana.org/donation-leaderboard" }],
  }),
  component: LeaderboardPage,
  pendingComponent: () => (
    <main className="grid min-h-screen place-items-center bg-background font-gujarati text-navy">
      <p role="status">દાતા સન્માન યાદી લોડ થઈ રહી છે…</p>
    </main>
  ),
  errorComponent: LeaderboardError,
  notFoundComponent: () => (
    <p className="p-8 text-center font-gujarati">દાતા સન્માન યાદી મળી નથી.</p>
  ),
});

function LeaderboardError() {
  const router = useRouter();
  return (
    <main className="grid min-h-screen place-items-center bg-background px-5 text-center font-gujarati">
      <div>
        <h1 className="text-2xl font-bold text-navy">{leaderboardContent.errorTitle}</h1>
        <p className="mt-3 text-muted-foreground">{leaderboardContent.errorBody}</p>
        <Button className="mt-6 min-h-12" onClick={() => void router.invalidate()}>
          {leaderboardContent.retry}
        </Button>
      </div>
    </main>
  );
}

function LeaderboardPage() {
  const hydrated = useHydrated();
  // Only this confirmed isolated draft (and its sandbox), not the live site.
  const isIsolatedDraft =
    hydrated &&
    [
      "id-preview-10--7abd330d-2593-4dd0-a607-ac5386eb430d.lovable.app",
      "localhost",
      "127.0.0.1",
    ].includes(window.location.hostname);
  const {
    data: { donors, summary },
  } = useSuspenseQuery(leaderboardQuery);
  const { q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const search = q.trim().normalize("NFC").toLocaleLowerCase();
  const matches = (donor: (typeof donors)[number]) =>
    !search ||
    donor.donorName.normalize("NFC").toLocaleLowerCase().includes(search) ||
    donor.address.normalize("NFC").toLocaleLowerCase().includes(search);
  // Preserve server ranking, including ties: filter disjoint slices, never re-sort.
  const top = donors.slice(0, 3).filter(matches);
  const remaining = donors.slice(3).filter(matches);
  const matchCount = top.length + remaining.length;
  const updated =
    summary.lastUpdated && !Number.isNaN(Date.parse(summary.lastUpdated))
      ? new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          timeZone: "Asia/Kolkata",
        }).format(new Date(summary.lastUpdated))
      : "—";
  const setSearch = (value: string) =>
    void navigate({
      to: ".",
      search: value ? { q: value } : {},
      replace: true,
      resetScroll: false,
    });

  return (
    <main className="leaderboard-hub min-h-screen bg-background font-gujarati">
      <header className="border-b border-gold/30 bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link
            to="/"
            className="flex min-w-0 items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-dark"
            aria-label={leaderboardContent.homeLink}
          >
            <img
              src={homeContent.logo}
              alt={event.organiserGujarati}
              width={56}
              height={56}
              className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14"
            />
            <span className="min-w-0">
              <strong className="block text-sm leading-6 text-navy sm:text-lg">{identity}</strong>
              <span className="mt-1 block text-xs text-muted-foreground sm:text-sm">
                અમૃત મહોત્સવ 2026
              </span>
            </span>
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-lg px-2 text-sm font-bold text-navy focus-visible:outline-2 focus-visible:outline-gold-dark sm:px-4"
          >
            <ArrowLeft aria-hidden className="h-4 w-4" />
            <span className="hidden sm:inline">{leaderboardContent.homeLink}</span>
            <span className="sr-only sm:hidden">{leaderboardContent.homeLink}</span>
          </Link>
        </div>
      </header>

      {isIsolatedDraft ? (
        <aside
          aria-label="ડ્રાફ્ટના ઉદાહરણ ડેટા વિશે"
          className="border-b border-gold/40 bg-surface-warm px-5 py-4 text-sm leading-7 text-navy"
        >
          <div className="mx-auto max-w-6xl">
            <p className="font-bold">આ ડ્રાફ્ટમાં ઉદાહરણ ડેટા દેખાય છે — લાઇવ દાતા યાદી નહીં.</p>
            <p>
              આ ડ્રાફ્ટનું ડેટા અલગ છે. નીચેના દાતાઓ, રકમ અને અપડેટની તારીખ માત્ર આ ડ્રાફ્ટના ઉદાહરણ
              ડેટાના છે; તમારી સાઇટની દાતા યાદી બદલાઈ નથી.
            </p>
            <a
              href="https://sjkmjotana.org/donation-leaderboard"
              className="inline-flex min-h-11 items-center font-bold text-maroon underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark"
            >
              લાઇવ દાતા સન્માન યાદી જુઓ
              <ArrowRight aria-hidden className="ml-2 h-4 w-4" />
            </a>
          </div>
        </aside>
      ) : null}

      <section className="leaderboard-hero relative isolate overflow-hidden border-b-4 border-gold bg-navy px-5 pb-16 pt-10 text-navy-foreground sm:px-6 sm:pb-20 sm:pt-14">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-6 top-0 font-display text-[15rem] leading-none text-gold/10 sm:right-8 sm:text-[23rem]"
        >
          75
        </div>
        <div className="relative mx-auto max-w-4xl text-center">
          <p className="text-sm font-bold text-gold-light">75 વર્ષની ગૌરવશાળી શૈક્ષણિક યાત્રા</p>
          <div className="mx-auto mt-6 flex items-center justify-center gap-4" aria-hidden>
            <span className="h-px w-16 bg-gold/40" />
            <Trophy className="h-8 w-8 text-gold" />
            <span className="h-px w-16 bg-gold/40" />
          </div>
          <h1 className="mt-5 text-3xl font-bold leading-[1.5] sm:text-5xl">{title}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-navy-muted sm:text-lg">
            {intro}
          </p>
          <Button
            asChild
            className="mt-6 min-h-12 rounded-lg bg-gold px-6 text-base font-bold text-gold-foreground hover:bg-gold-light"
          >
            <Link to="/donate">
              હમણાં જ દાન આપો
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      <div className="relative mx-auto -mt-8 max-w-6xl px-4 pb-12 sm:px-6 sm:pb-16">
        <dl
          className="grid overflow-hidden rounded-2xl border border-gold/40 bg-card shadow-soft sm:grid-cols-3"
          aria-label="ચકાસાયેલી સન્માન યાદીનો સારાંશ"
        >
          <div className="border-b border-border bg-surface-warm px-5 py-6 text-center sm:border-b-0 sm:border-r">
            <dt className="text-sm font-bold text-muted-foreground">
              {leaderboardContent.totalDonationAmountLabel}
            </dt>
            <dd className="mt-2 break-words font-sans text-3xl font-extrabold tracking-tight text-maroon sm:text-4xl">
              {formatLeaderboardInr(summary.totalAmount)}
            </dd>
          </div>
          <div className="border-b border-border px-5 py-6 text-center sm:border-b-0 sm:border-r">
            <dt className="text-sm font-bold text-muted-foreground">
              {leaderboardContent.totalDonorsLabel}
            </dt>
            <dd className="mt-2 font-sans text-3xl font-extrabold text-navy sm:text-4xl">
              {summary.donorCount.toLocaleString("en-IN")}
            </dd>
          </div>
          <div className="px-5 py-6 text-center">
            <dt className="text-sm font-bold text-muted-foreground">
              {leaderboardContent.lastUpdatedLabel}
            </dt>
            <dd className="mt-3 font-sans text-lg font-bold tabular-nums text-navy">
              <time dateTime={summary.lastUpdated ?? undefined}>{updated}</time>
            </dd>
          </div>
        </dl>

        <section className="mt-9 sm:mt-12" aria-labelledby="donor-list-title">
          <div className="grid items-end gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(16rem,24rem)]">
            <div>
              <p className="mb-2 text-sm font-bold text-gold-dark">કૃતજ્ઞતા અને સન્માન</p>
              <h2
                id="donor-list-title"
                className="text-2xl font-bold leading-relaxed text-navy sm:text-3xl"
              >
                આપણા દાતાશ્રીઓ
              </h2>
            </div>
            <div>
              <label htmlFor="donor-search" className="mb-2 block text-sm font-bold text-navy">
                નામ અથવા સરનામાથી શોધો
              </label>
              <div className="relative">
                <Search
                  aria-hidden
                  className="pointer-events-none absolute left-4 top-4 h-5 w-5 text-muted-foreground"
                />
                <input
                  id="donor-search"
                  type="search"
                  value={q}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="દાતાનું નામ કે સરનામું…"
                  className="h-14 w-full rounded-xl border border-border bg-card pl-12 pr-12 text-base text-navy shadow-sm placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark"
                />
                {q ? (
                  <button
                    type="button"
                    aria-label="શોધ સાફ કરો"
                    onClick={() => setSearch("")}
                    className="absolute right-1 top-1 grid h-12 w-10 place-items-center rounded-lg text-navy focus-visible:outline-2 focus-visible:outline-gold-dark"
                  >
                    <X aria-hidden className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            </div>
          </div>
          <p role="status" aria-live="polite" className="mt-3 text-sm text-muted-foreground">
            {search
              ? `${matchCount.toLocaleString("en-IN")} દાતા નોંધ મળી`
              : "દરેક યોગદાન, શિક્ષણના ઉજ્જવળ ભવિષ્ય તરફ એક પગલું."}
          </p>

          {donors.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-gold bg-card px-6 py-14 text-center">
              <HeartHandshake aria-hidden className="mx-auto h-10 w-10 text-gold-dark" />
              <h3 className="mt-5 text-2xl font-bold text-navy">{leaderboardContent.emptyTitle}</h3>
              <p className="mx-auto mt-3 max-w-xl leading-7 text-muted-foreground">
                {leaderboardContent.emptyBody}
              </p>
            </div>
          ) : matchCount === 0 ? (
            <div className="mt-6 rounded-2xl border bg-card px-6 py-12 text-center">
              <Search aria-hidden className="mx-auto h-8 w-8 text-gold-dark" />
              <h3 className="mt-4 text-xl font-bold text-navy">કોઈ દાતા નોંધ મળી નથી</h3>
              <p className="mt-3 leading-7 text-muted-foreground">
                બીજું નામ કે સરનામું લખો અથવા શોધ સાફ કરો.
              </p>
              <Button variant="outline" className="mt-5 min-h-12" onClick={() => setSearch("")}>
                શોધ સાફ કરો
              </Button>
            </div>
          ) : (
            <>
              {top.length > 0 ? (
                <div
                  className="mt-6 grid gap-4 md:grid-cols-3"
                  aria-label={leaderboardContent.topThree}
                >
                  {top.map((donor) => (
                    <article
                      key={donor.rank}
                      data-testid={`donor-${donor.rank}`}
                      className={`relative flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card p-6 shadow-soft sm:p-7 ${donor.rank === 1 ? "border-gold border-t-4" : "border-border border-t-4 border-t-gold/50"}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="grid h-11 w-11 place-items-center rounded-full border border-gold/40 bg-surface-warm font-sans text-lg font-bold text-navy">
                          <span className="sr-only">{leaderboardContent.rankLabel} </span>
                          {donor.rank}
                        </span>
                        <Award aria-hidden className="h-7 w-7 text-gold-dark" />
                      </div>
                      <h3 className="mt-5 break-words text-xl font-bold leading-8 text-navy sm:text-2xl">
                        {donor.donorName}
                      </h3>
                      <p className="mb-6 mt-3 flex min-w-0 items-start gap-2 text-sm leading-6 text-muted-foreground">
                        <MapPin aria-hidden className="mt-1 h-4 w-4 shrink-0 text-gold-dark" />
                        <span className="min-w-0 break-words">{donor.address}</span>
                      </p>
                      <div className="mt-auto border-t border-gold/25 pt-4">
                        <p className="text-xs text-muted-foreground">
                          {leaderboardContent.totalLabel}
                        </p>
                        <p className="mt-2 break-words font-sans text-2xl font-extrabold text-maroon">
                          {formatLeaderboardInr(donor.total)}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              ) : null}
              {remaining.length > 0 ? (
                <div className="mt-6 overflow-hidden rounded-2xl border bg-card shadow-soft">
                  <div
                    aria-hidden
                    className="hidden grid-cols-[3rem_minmax(0,1.2fr)_minmax(0,1fr)_minmax(10rem,auto)] gap-4 border-b bg-surface-warm px-6 py-4 text-sm font-bold text-navy md:grid"
                  >
                    <span>{leaderboardContent.rankLabel}</span>
                    <span>{leaderboardContent.donorLabel}</span>
                    <span>{leaderboardContent.addressLabel}</span>
                    <span className="text-right">{leaderboardContent.totalLabel}</span>
                  </div>
                  <ol start={4} className="divide-y divide-border">
                    {remaining.map((donor) => (
                      <li
                        key={donor.rank}
                        data-testid={`donor-${donor.rank}`}
                        value={donor.rank}
                        className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 gap-y-2 px-4 py-5 md:grid-cols-[3rem_minmax(0,1.2fr)_minmax(0,1fr)_minmax(10rem,auto)] md:items-center md:gap-4 md:px-6"
                      >
                        <span className="row-span-3 pt-1 font-sans text-lg font-bold tabular-nums text-gold-dark md:row-span-1">
                          <span className="sr-only">{leaderboardContent.rankLabel} </span>
                          {donor.rank}
                        </span>
                        <strong className="min-w-0 break-words text-lg leading-7 text-navy">
                          {donor.donorName}
                        </strong>
                        <span className="col-start-2 min-w-0 break-words text-sm leading-6 text-muted-foreground md:col-start-auto">
                          {donor.address}
                        </span>
                        <span className="col-start-2 break-words font-sans text-lg font-extrabold text-maroon md:col-start-auto md:text-right">
                          <span className="sr-only">{leaderboardContent.totalLabel} </span>
                          {formatLeaderboardInr(donor.total)}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : null}
            </>
          )}
        </section>
        <div className="mt-8 flex items-start gap-3 rounded-xl border border-border bg-surface-warm p-5 text-sm leading-7 text-muted-foreground">
          <ShieldCheck aria-hidden className="mt-1 h-5 w-5 shrink-0 text-gold-dark" />
          <div>
            <p>{leaderboardContent.scopeNote}</p>
            <p className="mt-2">{leaderboardContent.footerNote}</p>
          </div>
        </div>
      </div>
      <footer className="border-t-2 border-gold bg-footer px-5 py-7 text-center text-sm leading-7 text-footer-muted">
        <p className="font-bold text-footer-foreground">{identity}</p>
        <p>અમૃત મહોત્સવ 2026 • 75 વર્ષની ગૌરવશાળી શૈક્ષણિક યાત્રા</p>
      </footer>
    </main>
  );
}
