import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Facebook,
  GraduationCap,
  Home,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  School,
  Sprout,
} from "lucide-react";
import { event } from "@/lib/event-content";

const canonicalUrl = "https://jotana-amrut-mahotsav-2026.lovable.app/connect";

const externalLinks = [
  { label: "INSTAGRAM", detail: "@amrutparv26", href: event.instagram, icon: Instagram },
  { label: "FACEBOOK", detail: "Official Page", href: event.facebook, icon: Facebook },
  { label: "વિદ્યાર્થી / Alumni Registration", detail: "માહિતી જોડો", href: event.alumniForm, icon: GraduationCap },
  { label: "SHRI JOTANA KELAVANI MANDAL", detail: "Official Website", href: "https://www.sjkm.org/", icon: School },
  { label: "LOCATION | JOTANA", detail: "Google Maps", href: event.mapsUrl, icon: MapPin },
];

const helpDeskNumbers = event.whatsapp.map((number, index) => ({
  number,
  display: `90813 8883${index}`,
}));

export const Route = createFileRoute("/connect")({
  head: () => ({
    meta: [
      { title: "Digital Connect | જોટાણા અમૃત મહોત્સવ 2026" },
      { name: "description", content: "Official links and help desk for Jotana Amrut Mahotsav 2026." },
      { property: "og:title", content: "Jotana Amrut Mahotsav 2026 — Digital Connect" },
      { property: "og:description", content: "One place for Amrut Mahotsav information, social links, alumni registration, location and help desk." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonicalUrl },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: canonicalUrl }],
  }),
  component: ConnectPage,
});

function ConnectPage() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-surface-warm font-gujarati">
      <header className="relative isolate min-h-[33rem] overflow-hidden bg-maroon text-maroon-foreground">
        <img src={event.heroImage} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-maroon/70 via-maroon/85 to-maroon" />
        <div className="absolute inset-x-0 top-0 h-px bg-gold" />
        <div className="mx-auto flex min-h-[33rem] w-full max-w-xl flex-col items-center justify-center px-5 pb-24 pt-10 text-center sm:px-8">
          <div className="grid h-28 w-28 place-items-center rounded-full border border-gold/70 bg-maroon/80 shadow-action backdrop-blur-md">
            <div className="grid h-23 w-23 place-items-center rounded-full border border-gold/35">
              <div>
                <span className="block font-display text-5xl font-semibold leading-none text-gold">75</span>
                <span className="mt-1 block font-sans text-[8px] font-bold tracking-[0.18em] text-maroon-muted">YEARS</span>
              </div>
            </div>
          </div>
          <p className="mt-6 font-sans text-[10px] font-extrabold tracking-[0.2em] text-gold">ONE QR • EVERYTHING JOTANA</p>
          <h1 className="mt-3 text-3xl font-bold leading-[1.35] text-maroon-foreground sm:text-4xl">{event.gujaratiTitle}</h1>
          <p className="mx-auto mt-3 max-w-md font-sans text-xs font-semibold leading-6 text-maroon-muted sm:text-sm">
            75 Years of Education • Legacy • Reunion • Celebration
          </p>
          <div className="mt-7 flex items-center gap-3 font-sans text-[10px] font-bold tracking-[0.12em] text-gold-light">
            <span>{event.years.replace("–", " — ")}</span><span className="h-1 w-1 rounded-full bg-gold" /><span>{event.dates}</span>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto -mt-16 flex min-h-screen w-full max-w-xl flex-col px-4 pb-10 sm:px-8 sm:pb-14">
        <section className="space-y-3" aria-label="જોટાણા ડિજિટલ લિંક્સ">
          <Link
            to="/"
            className="group grid min-h-19 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-lg border border-gold/50 bg-maroon px-4 py-3.5 text-maroon-foreground shadow-action transition duration-200 hover:-translate-y-0.5 hover:border-gold active:translate-y-0 active:scale-[0.99]"
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold/30 bg-maroon-foreground/10 text-gold"><Home className="h-5 w-5" /></span>
            <span className="min-w-0"><strong className="block font-sans text-sm">AMRUT MAHOTSAV 2026</strong><small className="mt-0.5 block text-maroon-muted">Main Event Hub</small></span>
            <ArrowUpRight className="h-5 w-5 shrink-0 text-gold" />
          </Link>

          <a
            href="#help-desk"
            className="group grid min-h-19 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-lg border border-gold/35 bg-card px-4 py-3.5 text-card-foreground shadow-soft transition duration-200 hover:-translate-y-0.5 hover:border-gold active:translate-y-0 active:scale-[0.99]"
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-maroon text-gold shadow-sm"><MessageCircle className="h-5 w-5" /></span>
            <span className="min-w-0"><strong className="block font-sans text-sm">WHATSAPP / HELP DESK</strong><small className="mt-0.5 block text-muted-foreground">3 official contact numbers</small></span>
            <ArrowUpRight className="h-5 w-5 shrink-0 text-gold-dark" />
          </a>

          {externalLinks.map(({ label, detail, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group grid min-h-19 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-lg border border-border bg-card px-4 py-3.5 text-card-foreground shadow-soft transition duration-200 hover:-translate-y-0.5 hover:border-gold active:translate-y-0 active:scale-[0.99]"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold/20 bg-maroon-soft text-maroon shadow-sm transition-colors group-hover:bg-maroon group-hover:text-gold"><Icon className="h-5 w-5" /></span>
              <span className="min-w-0"><strong className="block break-words font-sans text-sm">{label}</strong><small className="mt-0.5 block text-muted-foreground">{detail}</small></span>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-gold-dark" />
            </a>
          ))}

          <Link
            to="/"
            hash="future"
            className="group grid min-h-19 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-lg border border-gold bg-maroon px-4 py-3.5 text-maroon-foreground shadow-action transition duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]"
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold text-gold-foreground shadow-sm"><Sprout className="h-5 w-5" /></span>
            <span className="min-w-0"><strong className="block font-sans text-sm">FUTURE DEVELOPMENT / SUPPORT</strong><small className="mt-0.5 block text-maroon-muted">માહિતી અને વિકાસ પ્રસ્તાવ</small></span>
            <ArrowUpRight className="h-5 w-5 shrink-0 text-gold" />
          </Link>
        </section>

        <section id="help-desk" className="mt-7 scroll-mt-5 rounded-lg border border-gold/55 bg-card p-4 shadow-soft sm:p-5" aria-labelledby="help-desk-title">
          <div className="flex min-w-0 items-center gap-3 border-b border-border pb-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-maroon text-gold"><Phone className="h-5 w-5" /></span>
            <div className="min-w-0"><p className="font-sans text-[10px] font-extrabold tracking-[0.14em] text-gold-dark">THREE OFFICIAL CONTACTS</p><h2 id="help-desk-title" className="mt-1 text-lg font-bold text-foreground">અમૃત મહોત્સવ હેલ્પ ડેસ્ક</h2></div>
          </div>
          <div className="mt-4 space-y-3">
            {helpDeskNumbers.map(({ number, display }, index) => (
              <div key={number} className="rounded-md border border-border bg-surface-warm p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-sans text-[10px] font-extrabold tracking-[0.12em] text-gold-dark">HELP DESK {String(index + 1).padStart(2, "0")}</span>
                  <strong className="font-sans text-sm text-foreground">+91 {display}</strong>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <a href={`tel:+${number}`} className="flex min-h-11 items-center justify-center gap-2 rounded-md border border-border bg-card px-2 font-sans text-xs font-bold text-foreground transition-colors hover:border-gold active:bg-maroon-soft"><Phone className="h-4 w-4" />Call</a>
                  <a href={`https://wa.me/${number}`} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center justify-center gap-2 rounded-md bg-maroon px-2 font-sans text-xs font-bold text-maroon-foreground transition-colors hover:bg-primary active:opacity-90"><MessageCircle className="h-4 w-4" />WhatsApp</a>
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-auto pt-12 text-center">
          <div className="mx-auto mb-6 h-px w-16 bg-gold" />
          <p className="font-sans text-xs font-extrabold tracking-[0.12em] text-maroon">JOTANA AMRUT MAHOTSAV 2026</p>
          <p className="mt-2 font-display text-2xl font-semibold text-foreground">{event.years.replace("–", " — ")}</p>
          <p className="mt-1 font-sans text-sm font-bold text-foreground">{event.dates}</p>
          <p className="mx-auto mt-5 max-w-sm font-sans text-[11px] leading-5 text-muted-foreground">Proposed Digital Connect • Information will be updated as details are finalised.</p>
        </footer>
      </div>
    </main>
  );
}