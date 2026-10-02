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
} from "lucide-react";
import { event } from "@/lib/event-content";

const canonicalUrl = "https://jotana-amrut-mahotsav-2026.lovable.app/connect";
const whatsappUrl = `https://wa.me/${event.primaryWhatsapp}`;

const externalLinks = [
  { label: "હેલ્પ ડેસ્ક 01", detail: "WhatsApp", href: whatsappUrl, icon: MessageCircle },
  { label: "INSTAGRAM", detail: "@amrutparv26", href: event.instagram, icon: Instagram },
  { label: "FACEBOOK", detail: "Official Page", href: event.facebook, icon: Facebook },
  { label: "વિદ્યાર્થી / Alumni Registration", detail: "માહિતી જોડો", href: event.alumniForm, icon: GraduationCap },
  { label: "SHRI JOTANA KELAVANI MANDAL", detail: "Official Website", href: "https://www.sjkm.org/", icon: School },
  { label: "LOCATION | JOTANA", detail: "Google Maps", href: event.mapsUrl, icon: MapPin },
];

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
    <main className="min-h-screen overflow-x-hidden bg-background font-gujarati">
      <div className="h-1 bg-maroon" />
      <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-5 py-10 sm:px-8 sm:py-14">
        <header className="text-center">
          <div className="mx-auto grid h-24 w-24 place-items-center rounded-full border border-gold/60 bg-maroon shadow-soft">
            <div className="grid h-20 w-20 place-items-center rounded-full border border-gold/30">
              <span className="font-display text-5xl font-semibold text-gold">75</span>
            </div>
          </div>
          <p className="mt-6 font-sans text-[10px] font-extrabold tracking-[0.2em] text-gold-dark">ONE QR • EVERYTHING JOTANA</p>
          <h1 className="mt-3 text-3xl font-bold leading-[1.35] text-foreground sm:text-4xl">{event.gujaratiTitle}</h1>
          <p className="mx-auto mt-3 max-w-md font-sans text-xs font-semibold leading-6 text-muted-foreground sm:text-sm">
            75 Years of Education • Legacy • Reunion • Celebration
          </p>
        </header>

        <section className="mt-10 space-y-3" aria-label="જોટાણા ડિજિટલ લિંક્સ">
          <Link
            to="/"
            className="group grid min-h-18 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-lg border border-maroon bg-maroon px-4 py-3.5 text-maroon-foreground shadow-soft transition-transform hover:-translate-y-0.5"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-maroon-foreground/10 text-gold"><Home className="h-5 w-5" /></span>
            <span className="min-w-0"><strong className="block font-sans text-sm">AMRUT MAHOTSAV 2026</strong><small className="mt-0.5 block text-maroon-muted">Main Event Hub</small></span>
            <ArrowUpRight className="h-5 w-5 shrink-0 text-gold" />
          </Link>

          {externalLinks.map(({ label, detail, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group grid min-h-18 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-lg border border-border bg-card px-4 py-3.5 text-card-foreground shadow-soft transition-transform hover:-translate-y-0.5 hover:border-gold"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-maroon-soft text-maroon"><Icon className="h-5 w-5" /></span>
              <span className="min-w-0"><strong className="block break-words font-sans text-sm">{label}</strong><small className="mt-0.5 block text-muted-foreground">{detail}</small></span>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-gold-dark" />
            </a>
          ))}

          <div className="rounded-lg border border-gold/60 bg-surface-warm p-4 shadow-soft">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-maroon text-gold"><Phone className="h-5 w-5" /></span>
              <div className="min-w-0"><strong className="block font-sans text-sm">CONTACT | HELP DESK</strong><span className="mt-0.5 block font-sans text-sm text-muted-foreground">+91 90813 88831</span></div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <a href="tel:+919081388831" className="flex min-h-12 items-center justify-center gap-2 rounded-md border border-border bg-card px-3 font-sans text-sm font-bold text-foreground shadow-sm"><Phone className="h-4 w-4" />Call</a>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center justify-center gap-2 rounded-md bg-maroon px-3 font-sans text-sm font-bold text-maroon-foreground shadow-sm"><MessageCircle className="h-4 w-4" />WhatsApp</a>
            </div>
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