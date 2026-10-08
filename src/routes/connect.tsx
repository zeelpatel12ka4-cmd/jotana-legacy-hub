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
  Share2,
  Sparkles,
  Sprout,
  Users,
  Youtube,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { event, connectContent, institutionFamily, connectYoutube } from "@/lib/event-content";

const canonicalUrl = "https://jotana-amrut-mahotsav-2026.lovable.app/connect";

const socialLinks = [
  { label: "Instagram", detail: "@amrutparv26", href: event.instagram, icon: Instagram },
  { label: "Facebook", detail: "Official Page", href: event.facebook, icon: Facebook },
  { label: "WhatsApp", detail: "અમૃત મહોત્સવ હેલ્પ ડેસ્ક", href: `https://wa.me/${event.storyWhatsapp}`, icon: MessageCircle },
  { ...connectYoutube, icon: Youtube },
];

const helpDeskNumbers = event.whatsapp.map((number, index) => ({
  number,
  display: `90813 8883${index}`,
}));

export const Route = createFileRoute("/connect")({
  head: () => ({
    meta: [
      { title: "Digital Connect | શ્રી જોટાણા કેળવણી મંડળ" },
      { name: "description", content: "શ્રી જોટાણા કેળવણી મંડળની 75 વર્ષની શૈક્ષણિક યાત્રા સાથે જોડાવા માટેનું અધિકૃત Digital Connect hub." },
      { property: "og:title", content: "શ્રી જોટાણા કેળવણી મંડળ — Digital Connect" },
      { property: "og:description", content: "Alumni, વિદ્યાર્થીઓ, શિક્ષકો, પરિવારો અને શુભેચ્છકોને ટ્રસ્ટ અને તેની સંસ્થાઓ સાથે જોડતું hub." },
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
      <header className="relative isolate min-h-[42rem] overflow-hidden bg-maroon text-maroon-foreground">
        <img src={event.heroImage} width={1920} height={1280} fetchPriority="high" alt="જોટાણા શિક્ષણ પરિવારનું પ્રતીકાત્મક દૃશ્ય" className="absolute inset-0 -z-20 h-full w-full object-cover object-[58%_center]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-maroon via-maroon/85 to-maroon/25" />
        <div className="absolute inset-x-0 top-0 h-px bg-gold" />
        <div aria-hidden="true" className="absolute right-0 top-10 font-display text-[13rem] leading-none text-gold/15 sm:text-[17rem]">75</div>
        <div className="mx-auto flex min-h-[42rem] w-full max-w-xl flex-col justify-end px-5 pb-24 pt-24 sm:px-8">
          <p className="font-sans text-[10px] font-extrabold tracking-[0.2em] text-gold">ONE QR • EVERYTHING JOTANA</p>
          <p className="mt-4 text-sm font-bold text-maroon-muted">{event.gujaratiTitle}</p>
          <h1 className="mt-3 text-4xl font-bold leading-[1.3] text-maroon-foreground sm:text-5xl">{connectContent.heading}</h1>
          <div className="mt-6 h-px w-16 bg-gold" />
          <p className="mt-6 max-w-lg text-base leading-8 text-maroon-muted">{connectContent.supportingLine}</p>
          <Button asChild size="lg" className="mt-7 min-h-14 w-full bg-gold text-gold-foreground hover:bg-gold/90">
            <a href={event.alumniForm} target="_blank" rel="noopener noreferrer"><Users />{connectContent.primaryCta}</a>
          </Button>
          <div className="mt-6 flex items-center gap-3 font-sans text-[10px] font-bold tracking-[0.1em] text-gold-light"><span>{event.years.replace("–", " — ")}</span><span className="h-1 w-1 rounded-full bg-gold" /><span>{event.dates}</span></div>
        </div>
      </header>

      <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-5 pb-10 pt-14 sm:px-8 sm:pb-14">
        <section className="border-y border-gold/45 py-8" aria-labelledby="institution-family-title">
          <p className="section-kicker">75 YEARS • ONE EDUCATIONAL FAMILY</p>
          <h2 id="institution-family-title" className="text-2xl font-bold leading-[1.4] text-foreground">એક ટ્રસ્ટ — અનેક શૈક્ષણિક સંસ્થાઓ — એક 75 વર્ષનો વારસો</h2>
          <div className="mt-5 divide-y divide-border">
            {institutionFamily.map((institution) => (
              <div key={institution.name} className="py-3">
                <strong className="block text-sm text-foreground">{institution.name}</strong>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">{institution.note}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14" aria-labelledby="community-title">
          <p className="section-kicker">PEOPLE • MEMORIES • COMMUNITY</p>
          <h2 id="community-title" className="text-3xl font-bold leading-[1.35] text-foreground">અમૃત મહોત્સવ સાથે જોડાયેલા રહો</h2>
          <div className="mt-8 grid grid-cols-3 gap-3" aria-label="જોટાણા સામાજિક માધ્યમો">
          {socialLinks.map(({ label, detail, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-28 min-w-0 flex-col items-center justify-center gap-2 border-y border-gold/35 px-2 py-4 text-center text-card-foreground transition-colors hover:bg-maroon-soft active:bg-maroon-soft"
            >
              <span className="grid h-11 w-11 place-items-center rounded-full bg-maroon text-gold"><Icon className="h-5 w-5" /></span>
              <strong className="font-sans text-xs">{label}</strong><small className="line-clamp-2 text-[10px] leading-4 text-muted-foreground">{detail}</small>
            </a>
          ))}
          </div>
          <div className="mt-7 border border-gold/45 bg-card px-5 py-6 text-center shadow-soft sm:px-7">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-maroon text-gold"><MessageCircle className="h-5 w-5" /></span>
            <h3 className="mt-4 text-xl font-bold leading-8 text-foreground">{connectContent.whatsappCommunity.title}</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted-foreground">{connectContent.whatsappCommunity.copy}</p>
            <Button asChild className="mt-5 min-h-13 w-full bg-maroon text-maroon-foreground hover:bg-maroon/90">
              <a href={connectContent.whatsappCommunity.href} target="_blank" rel="noopener noreferrer"><MessageCircle />{connectContent.whatsappCommunity.button}</a>
            </Button>
          </div>
        </section>

        <section className="mt-14 border-y border-gold/45 py-9 text-center">
          <Sparkles className="mx-auto h-7 w-7 text-gold-dark" />
          <p className="mt-4 font-sans text-[10px] font-extrabold tracking-[0.14em] text-gold-dark">{connectContent.hashtag}</p>
          <h2 className="mt-3 text-3xl font-bold leading-[1.35] text-maroon">{connectContent.storyHeading}</h2>
          <p className="mx-auto mt-3 max-w-sm text-base leading-7 text-muted-foreground">{connectContent.hashtagPrompt}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Button asChild variant="outline" className="min-h-13"><a href={`https://wa.me/${event.storyWhatsapp}?text=${encodeURIComponent("મારી જોટાણા સાથેની એક યાદ શેર કરવા માંગુ છું.")}`} target="_blank" rel="noopener noreferrer"><MessageCircle />{connectContent.storyCta}</a></Button>
            <Button className="min-h-13 bg-maroon text-maroon-foreground hover:bg-maroon/90" onClick={() => void shareConnect()}><Share2 />{connectContent.shareCta}</Button>
          </div>
        </section>

        <section className="mt-14 space-y-3" aria-label="જોટાણા ડિજિટલ લિંક્સ">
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
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-maroon-soft text-maroon"><Sprout className="h-5 w-5" /></span><span className="min-w-0"><strong className="block text-sm">SJKM વિકાસ સંકલ્પો</strong><small className="mt-0.5 block text-muted-foreground">શૈક્ષણિક સંસ્થાઓના ભવિષ્ય વિશે જાણો</small></span><ArrowUpRight className="h-5 w-5 shrink-0 text-gold-dark" />
          </Link>
        </section>

        <section id="help-desk" className="mt-14 scroll-mt-5 border-t border-gold/45 pt-8" aria-labelledby="help-desk-title">
          <div className="flex min-w-0 items-center gap-3 border-b border-border pb-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-maroon text-gold"><Phone className="h-5 w-5" /></span>
            <div className="min-w-0"><p className="font-sans text-[10px] font-extrabold tracking-[0.14em] text-gold-dark">THREE OFFICIAL CONTACTS</p><h2 id="help-desk-title" className="mt-1 text-lg font-bold text-foreground">અમૃત મહોત્સવ હેલ્પ ડેસ્ક</h2></div>
          </div>
          <div className="mt-4 space-y-3">
            {helpDeskNumbers.map(({ number, display }, index) => (
              <div key={number} className="border-b border-border py-3">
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