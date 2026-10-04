import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Facebook,
  GraduationCap,
  Home,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  School,
  Share2,
  Sparkles,
  Sprout,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { connectContent, connectJourney, event } from "@/lib/event-content";

const canonicalUrl = "https://jotana-amrut-mahotsav-2026.lovable.app/connect";

const socialLinks = [
  { label: "Instagram", detail: "@amrutparv26", href: event.instagram, icon: Instagram },
  { label: "Facebook", detail: "Official Page", href: event.facebook, icon: Facebook },
];

const helpDeskNumbers = event.whatsapp.map((number, index) => ({
  number,
  display: `90813 8883${index}`,
}));

export const Route = createFileRoute("/connect")({
  head: () => ({
    meta: [
      { title: "જોટાણા સાથે જોડાઓ | અમૃત મહોત્સવ 2026" },
      { name: "description", content: "Join the official Jotana Amrut Mahotsav 2026 community, share memories and stay connected." },
      { property: "og:title", content: "જોટાણા સાથે જોડાઓ — Amrut Mahotsav 2026" },
      { property: "og:description", content: "75 વર્ષની સફરનો ભાગ બનો. યાદો, લોકો અને જોટાણા community સાથે જોડાયેલા રહો." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonicalUrl },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: canonicalUrl }],
  }),
  component: ConnectPage,
});

function ConnectPage() {
  const shareConnect = async () => {
    const shareData = {
      title: event.gujaratiTitle,
      text: `${connectContent.heading} • ${event.dates}`,
      url: canonicalUrl,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    window.open(`https://wa.me/${event.primaryWhatsapp}?text=${encodeURIComponent(`${shareData.text}\n${canonicalUrl}`)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-surface-warm font-gujarati">
      <header className="relative isolate min-h-[44rem] overflow-hidden bg-maroon text-maroon-foreground md:min-h-[50rem]">
        <img src={event.heroImage} width={1920} height={1280} fetchPriority="high" alt="જોટાણા શિક્ષણ પરિવારનું પ્રતીકાત્મક દૃશ્ય" className="absolute inset-0 -z-20 h-full w-full object-cover object-[58%_center]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-maroon via-maroon/80 to-navy/25" />
        <div className="absolute inset-x-0 top-0 h-px bg-gold" />
        <div aria-hidden="true" className="absolute -right-5 top-12 font-display text-[14rem] leading-none text-gold/15 sm:text-[20rem]">75</div>
        <div className="mx-auto flex min-h-[44rem] w-full max-w-6xl flex-col justify-end px-5 pb-20 pt-24 sm:px-8 md:min-h-[50rem] md:pb-24">
          <div className="max-w-2xl">
            <p className="font-sans text-[10px] font-extrabold tracking-[0.2em] text-gold">ONE QR • EVERYTHING JOTANA</p>
            <p className="mt-4 text-sm font-bold text-maroon-muted">{event.gujaratiTitle}</p>
            <h1 className="mt-3 text-4xl font-bold leading-[1.3] text-maroon-foreground sm:text-5xl md:text-6xl">{connectContent.heading}</h1>
            <div className="mt-6 h-px w-16 bg-gold" />
            <p className="mt-6 max-w-xl text-base leading-8 text-maroon-muted md:text-lg">{connectContent.supportingLine}</p>
            <Button asChild size="lg" className="mt-7 min-h-14 w-full bg-gold text-gold-foreground hover:bg-gold/90 sm:w-auto">
              <a href={event.alumniForm} target="_blank" rel="noopener noreferrer"><Users />{connectContent.primaryCta}</a>
            </Button>
            <div className="mt-6 flex flex-wrap items-center gap-3 font-sans text-[10px] font-bold tracking-[0.1em] text-gold-light"><span>{event.years.replace("–", " — ")}</span><span className="h-1 w-1 rounded-full bg-gold" /><span>{event.dates}</span></div>
          </div>
        </div>
      </header>

      <section className="relative z-10 -mt-8 px-4 sm:px-6" aria-labelledby="whatsapp-community-title">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-md border border-gold/55 bg-navy text-navy-foreground shadow-action">
          <div className="grid md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center">
            <div className="grid min-h-28 place-items-center bg-success-soft px-6 text-success md:min-h-full"><MessageCircle className="h-11 w-11" /></div>
            <div className="px-5 py-7 sm:px-8 md:py-8">
              <p className="font-sans text-[10px] font-extrabold tracking-[0.18em] text-gold">OFFICIAL COMMUNITY</p>
              <h2 id="whatsapp-community-title" className="mt-2 text-2xl font-bold leading-9 md:text-3xl">{connectContent.communityTitle}</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-navy-muted md:text-base md:leading-7">{connectContent.communityCopy}</p>
            </div>
            <div className="px-5 pb-7 sm:px-8 md:py-8 md:pl-0">
              <Button asChild size="lg" className="min-h-14 w-full bg-gold text-gold-foreground hover:bg-gold/90 md:w-auto">
                <a href={event.whatsappCommunity} target="_blank" rel="noopener noreferrer"><MessageCircle />{connectContent.communityCta}<ArrowUpRight /></a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16 pt-20 md:pb-24 md:pt-28" aria-labelledby="journey-title">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="section-kicker">75 YEARS • ONE COMMUNITY</p>
          <div className="grid items-end gap-4 md:grid-cols-[1fr_auto]">
            <h2 id="journey-title" className="max-w-2xl text-3xl font-bold leading-[1.35] text-foreground md:text-5xl">યાદોથી મહોત્સવ સુધી — આપણી સહિયારી સફર</h2>
            <p className="font-display text-5xl text-gold md:text-7xl">1952—2027</p>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-6xl md:mt-14">
          {connectJourney.map((chapter, index) => (
            <article key={chapter.title} className={`grid min-h-[34rem] overflow-hidden bg-card md:min-h-[29rem] md:grid-cols-2 ${index % 2 ? "md:[&>div:first-child]:order-2" : ""}`}>
              <div className="relative min-h-72 overflow-hidden md:min-h-full">
                <img src={chapter.image} loading="lazy" width={1600} height={1104} alt={`${chapter.title}નું પ્રતીકાત્મક દૃશ્ય`} className={`absolute inset-0 h-full w-full object-cover ${chapter.imagePosition}`} />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/75 via-transparent to-transparent" />
                <span className="absolute bottom-5 left-5 font-display text-7xl leading-none text-gold md:bottom-7 md:left-7 md:text-8xl">{chapter.number}</span>
              </div>
              <div className="flex flex-col justify-center border-b border-border px-6 py-10 md:border-b-0 md:px-10 lg:px-14">
                <p className="font-sans text-[10px] font-extrabold tracking-[0.18em] text-gold-dark">{chapter.eyebrow}</p>
                <h3 className="mt-3 text-3xl font-bold leading-[1.35] text-foreground md:text-4xl">{chapter.title}</h3>
                <div className="mt-5 h-px w-12 bg-gold" />
                <p className="mt-5 max-w-md text-base leading-8 text-muted-foreground">{chapter.copy}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-maroon px-5 py-16 text-center text-maroon-foreground sm:px-8 md:py-20">
        <Sparkles className="mx-auto h-7 w-7 text-gold" />
        <p className="mt-4 text-4xl font-bold text-gold md:text-5xl">{connectContent.hashtag}</p>
        <h2 className="mx-auto mt-4 max-w-xl text-2xl font-bold leading-9 md:text-3xl">તમારી જોટાણાની કહાની શેર કરો</h2>
        <p className="mx-auto mt-3 max-w-sm text-base leading-7 text-maroon-muted">{connectContent.hashtagPrompt}</p>
        <div className="mx-auto mt-7 grid max-w-xl gap-3 sm:grid-cols-2">
          <Button asChild variant="outline" className="min-h-13 border-maroon-foreground/35 bg-maroon-foreground/10 text-maroon-foreground hover:bg-maroon-foreground/15 hover:text-maroon-foreground"><a href={`https://wa.me/${event.primaryWhatsapp}?text=${encodeURIComponent("મારી જોટાણા સાથેની એક યાદ શેર કરવા માંગુ છું.")}`} target="_blank" rel="noopener noreferrer"><MessageCircle />{connectContent.storyCta}</a></Button>
          <Button className="min-h-13 bg-gold text-gold-foreground hover:bg-gold/90" onClick={() => void shareConnect()}><Share2 />{connectContent.shareCta}</Button>
        </div>
      </section>

      <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-5 pb-10 pt-16 sm:px-8 sm:pb-14 md:pt-20">
        <section aria-labelledby="official-links-title">
          <p className="section-kicker">STAY CONNECTED</p>
          <h2 id="official-links-title" className="text-3xl font-bold leading-[1.35] text-foreground">જોટાણાના અધિકૃત ડિજિટલ માધ્યમો</h2>
          <div className="mt-8 grid grid-cols-2 border-y border-gold/35" aria-label="જોટાણા સામાજિક માધ્યમો">
            {socialLinks.map(({ label, detail, href, icon: Icon }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="group flex min-h-32 min-w-0 flex-col items-center justify-center gap-2 border-r border-gold/35 px-3 py-5 text-center text-card-foreground transition-colors last:border-r-0 hover:bg-maroon-soft active:bg-maroon-soft">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-maroon text-gold"><Icon className="h-5 w-5" /></span>
                <strong className="font-sans text-sm">{label}</strong><small className="line-clamp-2 text-[10px] leading-4 text-muted-foreground">{detail}</small>
              </a>
            ))}
          </div>
        </section>

        <section className="mt-14 space-y-1" aria-label="જોટાણા ડિજિટલ લિંક્સ">
          <Link to="/" className="group grid min-h-19 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border-b border-border px-1 py-4 text-card-foreground transition-colors hover:border-gold">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-maroon-soft text-maroon"><Home className="h-5 w-5" /></span><span className="min-w-0"><strong className="block font-sans text-sm">AMRUT MAHOTSAV 2026</strong><small className="mt-0.5 block text-muted-foreground">75 વર્ષની સંપૂર્ણ સફર</small></span><ArrowUpRight className="h-5 w-5 shrink-0 text-gold-dark" />
          </Link>
          <a href={event.alumniForm} target="_blank" rel="noopener noreferrer" className="group grid min-h-19 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border-b border-border px-1 py-4 text-card-foreground transition-colors hover:border-gold">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-maroon-soft text-maroon"><GraduationCap className="h-5 w-5" /></span><span className="min-w-0"><strong className="block text-sm">વિદ્યાર્થી / Alumni Registration</strong><small className="mt-0.5 block text-muted-foreground">તમારી માહિતી જોડો</small></span><ArrowUpRight className="h-5 w-5 shrink-0 text-gold-dark" />
          </a>
          <a href="https://www.sjkm.org/" target="_blank" rel="noopener noreferrer" className="group grid min-h-19 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border-b border-border px-1 py-4 text-card-foreground transition-colors hover:border-gold">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-maroon-soft text-maroon"><School className="h-5 w-5" /></span><span className="min-w-0"><strong className="block font-sans text-sm">SHRI JOTANA KELAVANI MANDAL</strong><small className="mt-0.5 block text-muted-foreground">Official Website</small></span><ArrowUpRight className="h-5 w-5 shrink-0 text-gold-dark" />
          </a>
          <a href={event.mapsUrl} target="_blank" rel="noopener noreferrer" className="group grid min-h-19 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border-b border-border px-1 py-4 text-card-foreground transition-colors hover:border-gold">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-maroon-soft text-maroon"><MapPin className="h-5 w-5" /></span><span className="min-w-0"><strong className="block font-sans text-sm">LOCATION | JOTANA</strong><small className="mt-0.5 block text-muted-foreground">Google Maps</small></span><ArrowUpRight className="h-5 w-5 shrink-0 text-gold-dark" />
          </a>
          <Link to="/support" className="group mt-5 grid min-h-19 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border border-gold/40 bg-card px-4 py-3.5 text-card-foreground transition-colors hover:border-gold">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-maroon-soft text-maroon"><Sprout className="h-5 w-5" /></span><span className="min-w-0"><strong className="block text-sm">આવતીકાલનું જોટાણા</strong><small className="mt-0.5 block text-muted-foreground">ભવિષ્યના વિકાસ સંકલ્પો જાણો</small></span><ArrowRight className="h-5 w-5 shrink-0 text-gold-dark" />
          </Link>
        </section>

        <section id="help-desk" className="mt-14 scroll-mt-5 border-t border-gold/45 pt-8" aria-labelledby="help-desk-title">
          <div className="flex min-w-0 items-center gap-3 border-b border-border pb-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-maroon text-gold"><Phone className="h-5 w-5" /></span>
            <div className="min-w-0"><p className="font-sans text-[10px] font-extrabold tracking-[0.14em] text-gold-dark">OFFICIAL CONTACTS</p><h2 id="help-desk-title" className="mt-1 text-lg font-bold text-foreground">અમૃત મહોત્સવ હેલ્પ ડેસ્ક</h2></div>
          </div>
          <div className="mt-4 space-y-3">
            {helpDeskNumbers.map(({ number, display }, index) => (
              <div key={number} className="border-b border-border py-3">
                <div className="flex items-center justify-between gap-3"><span className="font-sans text-[10px] font-extrabold tracking-[0.12em] text-gold-dark">HELP DESK {String(index + 1).padStart(2, "0")}</span><strong className="font-sans text-sm text-foreground">+91 {display}</strong></div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Button asChild variant="outline" className="min-h-11"><a href={`tel:+${number}`}><Phone />Call</a></Button>
                  <Button asChild className="min-h-11 bg-maroon text-maroon-foreground hover:bg-maroon/90"><a href={`https://wa.me/${number}`} target="_blank" rel="noopener noreferrer"><MessageCircle />WhatsApp</a></Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-auto pt-14 text-center">
          <div className="mx-auto mb-6 h-px w-16 bg-gold" />
          <p className="font-sans text-xs font-extrabold tracking-[0.12em] text-maroon">JOTANA AMRUT MAHOTSAV 2026</p>
          <p className="mt-2 font-display text-2xl font-semibold text-foreground">{event.years.replace("–", " — ")}</p>
          <p className="mt-1 font-sans text-sm font-bold text-foreground">{event.dates}</p>
          <p className="mx-auto mt-5 max-w-sm font-sans text-[11px] leading-5 text-muted-foreground">Digital Connect • Information will be updated as details are finalised.</p>
        </footer>
      </div>
    </main>
  );
}