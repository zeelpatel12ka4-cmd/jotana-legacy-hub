import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Copy,
  Download,
  Facebook,
  GraduationCap,
  Grid2X2,
  HeartHandshake,
  Home,
  ImageIcon,
  Instagram,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Share2,
  ShieldCheck,
  Sparkles,
  Sprout,
  UserRoundCheck,
  UsersRound,
  X,
  Youtube,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ProgrammeDownloadActions } from "@/components/programme-download";
import {
  connectCard,
  connectYoutube,
  homeContent,
  leaderboardContent,
  programmeDownload,
  generalInquiryMessage,
  institutionalPhotos,
  educationEcosystem,
  event,
  galleryItems,
  impactJourney,
  institutionFamily,
  journey,
  legacyIntro,
  mahotsavThemes,
  reunion,
  sjkmStory,
  supportProjects,
  donationPurposes,
  homeLegacy,
  homeDonation,
  supportContent,
  visionInitiatives,
} from "@/lib/event-content";

import { DONATION_PATH } from "@/lib/support-config";

const placeholder = () => toast("લિંક ટૂંક સમયમાં જોડાશે");
const whatsappMessage = encodeURIComponent(generalInquiryMessage);

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={`${visible ? "reveal-visible" : "reveal-pending"} ${className}`}>{children}</div>;
}

function SectionTitle({ eyebrow, title, intro, light = false }: { eyebrow: string; title: string; intro?: string; light?: boolean }) {
  return (
    <div className="max-w-3xl">
      <p className={`section-kicker ${light ? "text-gold" : ""}`}>{eyebrow}</p>
      <h2 className={`font-gujarati text-3xl font-bold leading-[1.35] md:text-5xl ${light ? "text-navy-foreground" : "text-foreground"}`}>{title}</h2>
      {intro ? <p className={`mt-4 max-w-2xl text-base leading-7 md:text-lg ${light ? "text-navy-muted" : "text-muted-foreground"}`}>{intro}</p> : null}
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const nav = homeContent.navigation;
  return (
    <header className="home-header relative z-40 border-b border-border bg-card">
      <div className="mx-auto flex min-h-[88px] max-w-[1440px] items-center justify-between gap-4 px-4 py-2 md:min-h-24 md:gap-5 md:px-8">
        <a href="#top" className="flex min-w-0 items-center gap-3.5 md:gap-5" aria-label="અમૃત મહોત્સવ હોમ">
          <img src={homeContent.logo} alt="શ્રી જોટાણા કેળવણી મંડળનું સત્તાવાર ચિહ્ન" width={64} height={64} className="h-[60px] w-[60px] shrink-0 object-contain md:h-20 md:w-20" />
          <span className="home-brand min-w-0"><strong className="block text-balance font-gujarati text-lg font-bold leading-6 text-navy md:text-xl md:leading-7">શ્રી જોટાણા કેળવણી મંડળ</strong><span className="hidden text-[13px] font-bold leading-5 text-navy sm:block">Shree Jotana Kelavani Mandal</span></span>

        </a>
        <nav className="hidden items-center gap-4 xl:flex" aria-label="મુખ્ય નેવિગેશન">{nav.map(([label, href]) => <a key={href} href={href} className="flex min-h-12 items-center whitespace-nowrap font-gujarati text-xs font-semibold text-navy transition-colors hover:text-gold-dark">{label}</a>)}</nav>
        <div className="flex shrink-0 items-center gap-1">
          <Button asChild size="lg" className="hidden min-h-13 bg-maroon px-7 text-maroon-foreground hover:bg-maroon/90 xl:inline-flex"><Link to={DONATION_PATH}><HeartHandshake />{homeLegacy.donateCta}</Link></Button>
          <Button asChild className="home-connect min-h-12 bg-navy px-3 text-navy-foreground hover:bg-navy/90"><Link to="/connect" aria-label="Digital Connect" title="Digital Connect"><Grid2X2 className="text-gold" /><span>Digital Connect</span></Link></Button>
          <Button variant="ghost" size="icon" className="h-12 w-12 text-navy xl:hidden" onClick={() => setOpen(!open)} aria-label="મેનૂ ખોલો" aria-expanded={open} aria-controls="home-menu">{open ? <X /> : <Menu />}</Button>
        </div>
      </div>
      {open ? <nav id="home-menu" aria-label="મોબાઇલ નેવિગેશન" className="border-t border-border bg-card px-5 py-3 font-gujarati xl:hidden">{nav.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)} className="flex min-h-12 items-center border-b border-border text-sm text-navy last:border-0">{label}</a>)}</nav> : null}
    </header>
  );
}

function QuickActions() {
  const items = [
    { label: "Home", icon: Home, href: "#top" },
    { label: "75th Year", icon: Sparkles, href: "#legacy" },
    { label: "Reunion", icon: UsersRound, href: "#alumni" },
    { label: "Future", icon: Sprout, href: "#future" },
    { label: "Connect", icon: HeartHandshake, href: "/connect" },
  ];
  return (
    <div className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-md rounded-2xl border border-gold/30 bg-action-bar/95 p-2 shadow-action backdrop-blur-xl md:inset-x-auto md:right-5 md:bottom-5">
      <div className="grid grid-cols-5">{items.map(({ label, icon: Icon, href }) => {
        const content = <><Icon className="h-5 w-5" /><span>{label}</span></>;
        const classes = "flex h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium text-action-foreground transition-colors hover:bg-gold/15 hover:text-gold";
        return href === "/connect" ? <Link key={label} className={classes} to="/connect">{content}</Link> : <a key={label} className={classes} href={href}>{content}</a>;
      })}</div>
    </div>
  );
}

async function sharePage() {
  const url = window.location.href;
  if (navigator.share) {
    try { await navigator.share({ title: event.englishTitle, text: `${event.dates} • ${event.organiser}`, url }); return; } catch { return; }
  }
  await navigator.clipboard.writeText(url);
  toast.success("લિંક કૉપી થઈ ગઈ");
}

function Hero() {
  return (
    <section className="home-hero relative overflow-hidden bg-navy text-navy-foreground">
      <img src={homeContent.campusHero} width={1774} height={887} fetchPriority="high" alt={homeContent.campusHeroAlt} className="home-campus absolute inset-0 h-full w-full object-cover" />
      <div className="home-hero-shade absolute inset-0" aria-hidden />
      <div aria-hidden className="home-hero-75 pointer-events-none absolute font-display leading-none text-gold">75</div>
      <div className="relative z-10 mx-auto max-w-[1440px] px-5 py-12 md:px-12 md:py-16">
        <div className="home-hero-copy max-w-2xl animate-fade-in">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[11px] font-extrabold tracking-[0.2em] text-gold"><span>{homeLegacy.eyebrow}</span><span className="h-px w-8 bg-gold" aria-hidden /><span>{homeLegacy.range}</span></p>
          <h1 className="mt-4 font-gujarati text-[2.6rem] font-bold leading-[1.3] md:text-6xl md:leading-[1.25]">{homeContent.heroTitle} <span className="font-display text-gold">{homeContent.heroYear}</span></h1>
          <p className="mt-2 font-gujarati text-base font-semibold text-navy-muted md:text-lg">{event.organiserGujarati} • {event.organiser}</p>
          <div className="home-gold-rule mt-5 h-1 w-20 bg-gold" aria-hidden />
          <p className="mt-5 font-gujarati text-xl font-bold leading-8 text-gold md:text-3xl md:leading-[1.45]">{homeContent.heroSubtitle}</p>
          <p className="mt-3 max-w-xl font-gujarati text-base leading-8 md:text-lg">{homeContent.heroIntro}</p>
          <div className="mt-6 flex flex-col gap-3 font-gujarati text-sm font-semibold sm:flex-row sm:flex-wrap sm:gap-x-6">
            <span className="flex items-center gap-3"><CalendarDays className="h-5 w-5 shrink-0 text-gold" />{homeContent.heroDates}</span>
            <span className="flex items-center gap-3"><MapPin className="h-5 w-5 shrink-0 text-gold" />{homeContent.heroLocation}</span>
          </div>
          <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
            <Button asChild size="lg" className="home-about min-h-13 bg-gold px-7 text-gold-foreground hover:bg-gold-light"><a href="#programme">{homeContent.heroCta}<ArrowRight /></a></Button>
            <Button asChild size="lg" className="min-h-13 bg-maroon px-7 text-maroon-foreground hover:bg-maroon/90"><Link to={DONATION_PATH}><HeartHandshake />{homeLegacy.donateCta}</Link></Button>
            <Button asChild size="lg" variant="outline" className="min-h-13 border-gold/60 bg-transparent px-6 text-gold hover:bg-gold/10 hover:text-gold"><Link to="/donation-leaderboard"><UsersRound />{homeLegacy.donorListCta}</Link></Button>
            <Button asChild size="lg" variant="outline" className="min-h-13 border-navy-foreground/40 bg-transparent px-6 text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground"><a href={event.alumniForm} target="_blank" rel="noreferrer"><UserRoundCheck />{homeLegacy.alumniCta}</a></Button>
          </div>
          <dl className="mt-9 grid grid-cols-3 border-t border-gold/40 pt-5">{homeLegacy.facts.map(f => <div key={f.label} className="min-w-0 border-r border-navy-foreground/15 pr-2 last:border-0 [&:not(:first-child)]:pl-3"><dt className="sr-only">{f.label}</dt><dd className="font-display text-2xl font-semibold text-gold md:text-4xl">{f.value}</dd><dd className="mt-1 font-gujarati text-[11px] leading-5 text-navy-muted md:text-sm">{f.label}</dd></div>)}</dl>
        </div>
      </div>
    </section>
  );
}

function HomeDonation() {
  const featured = supportProjects.slice(0, 4);
  return (
    <section id="future" className="home-donate scroll-mt-4 bg-surface-warm py-14 font-gujarati md:py-20"><div className="mx-auto max-w-7xl px-5 md:px-8">
      <Reveal><div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]"><SectionTitle eyebrow={homeDonation.eyebrow} title={homeDonation.title} intro={homeDonation.intro} /><Button asChild size="lg" className="min-h-13 w-full bg-maroon px-8 text-maroon-foreground hover:bg-maroon/90 sm:w-auto"><Link to={DONATION_PATH}><HeartHandshake />{homeLegacy.donateCta}</Link></Button></div></Reveal>
      <Reveal className="mt-10"><h3 className="text-lg font-bold text-navy">{homeDonation.purposesHeading}</h3><ul className="mt-4 flex flex-wrap gap-2">{donationPurposes.map(p => <li key={p} className="rounded-full border border-gold/50 bg-card px-3 py-1.5 font-sans text-xs font-semibold text-navy">{p}</li>)}</ul></Reveal>
      <Reveal className="mt-10"><h3 className="text-lg font-bold text-navy">{homeDonation.projectsHeading}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{homeDonation.proposedNotice}</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{featured.map(project => <article key={project.title} className="flex min-w-0 flex-col overflow-hidden rounded-md border border-border bg-card shadow-soft">{project.image ? <div className="aspect-[4/3] bg-muted p-2"><img src={project.image} loading="lazy" width={800} height={600} alt={`${project.institution} — ${supportContent.photoNotice}`} className="h-full w-full object-contain" /></div> : null}<div className="flex flex-1 flex-col p-4"><span className="self-start rounded-sm bg-gold/15 px-2 py-0.5 text-[11px] font-bold text-gold-dark">{supportContent.pendingLabel}</span><h4 className="mt-3 text-base font-bold leading-7">{project.title}</h4><p className="mt-1 text-sm font-bold text-maroon">{project.amountLabel}</p><Button asChild size="sm" variant="outline" className="mt-auto min-h-12 w-full"><Link to={DONATION_PATH} aria-label={`${supportContent.projectCta} — ${project.title}`}>{supportContent.projectCta}<ArrowRight /></Link></Button></div></article>)}</div>
        <div className="mt-5 flex flex-wrap items-center gap-x-6"><Button asChild variant="link" className="min-h-12 px-0 text-navy"><Link to="/support">{homeDonation.allProjectsCta}<ArrowRight /></Link></Button><Button asChild variant="link" className="min-h-12 px-0 text-maroon"><Link to="/donation-leaderboard">{leaderboardContent.homeCta}<ArrowRight /></Link></Button></div></Reveal>
    </div></section>
  );
}

function Legacy() {
  return <section id="legacy" className="bg-surface-warm py-12 font-gujarati md:py-16"><div id="story" className="mx-auto max-w-7xl px-5 md:px-8"><Reveal><SectionTitle eyebrow="OUR LEGACY" title={event.anniversaryGujarati} intro={legacyIntro[0] ?? ""} /><div className="mt-4 max-w-3xl space-y-2 text-base leading-7 text-muted-foreground">{legacyIntro.slice(1).map(line => <p key={line}>{line}</p>)}</div></Reveal></div></section>;
}

function SjkmStory() {
  return (
    <section id="story" className="section-pad overflow-hidden bg-background font-gujarati"><div className="mx-auto max-w-7xl px-5 md:px-8">
      <Reveal><div className="grid items-end gap-8 lg:grid-cols-[1.15fr_.85fr]"><SectionTitle eyebrow="SHREE JOTANA KELAVANI MANDAL" title={sjkmStory.title} intro={sjkmStory.intro} /><div className="border-l-2 border-gold pl-5"><p className="font-sans text-sm font-extrabold text-maroon">{sjkmStory.promise}</p><p className="mt-2 text-2xl font-semibold text-foreground">{sjkmStory.motto}</p></div></div></Reveal>
      <div className="mt-12 grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">{sjkmStory.pillars.map((pillar, index) => <Reveal key={pillar.key} className="pillar-card group bg-card p-6"><span className="font-display text-5xl text-gold">0{index + 1}</span><p className="mt-8 text-[10px] font-bold text-gold-dark">{pillar.key}</p><h3 className="mt-1 text-2xl font-bold">{pillar.gujarati}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{pillar.copy}</p></Reveal>)}</div>
    </div></section>
  );
}

function JotanaToday() {
  return <section id="institutions" className="home-family bg-surface-warm py-8 font-gujarati md:py-10"><div className="mx-auto max-w-[1440px] px-5 md:px-8"><div className="text-center"><h2 className="home-family-title text-2xl font-bold leading-9 text-navy">{homeContent.familyHeading}</h2><p className="mt-2 text-xl font-bold text-navy md:text-3xl md:leading-10">{homeContent.institutionTitle}</p><p className="mx-auto mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">{homeContent.institutionIntro}</p></div><div className="mt-6 grid grid-cols-2 items-stretch gap-3 md:grid-cols-3 md:gap-6">{institutionalPhotos.map(photo => <article key={photo.name} className="home-institution min-w-0 overflow-hidden rounded-md border border-border bg-card shadow-soft"><div className="aspect-[4/3] w-full bg-muted p-2 md:p-3"><img src={photo.image} width={photo.width} height={photo.height} loading="lazy" alt={photo.name} className="block h-full w-full object-contain" /></div><div className="px-3 py-4 text-center"><h3 className="flex min-h-18 items-center justify-center text-sm font-bold leading-6 text-navy">{photo.name}</h3><p className="mt-2 text-xs leading-6 text-muted-foreground">{photo.note}</p></div></article>)}</div></div></section>;
}

function Programme() {
  return (
    <section id="programme" className="section-pad bg-background"><div className="mx-auto max-w-7xl px-5 md:px-8">
      <Reveal><div className="grid items-end gap-6 md:grid-cols-[1fr_auto]"><SectionTitle eyebrow="AMRUT MAHOTSAV 2026" title="એક ઉજવણી... અનેક યાદો" intro="26 & 27 December 2026 — પેઢીઓને જોડતી ઉજવણી, પુનર્મિલન અને આવતીકાલના જોટાણાની દૃષ્ટિ." /><span className="font-display text-5xl text-gold md:text-7xl">26—27</span></div></Reveal>
      <div className="mt-10 grid border-y border-border md:grid-cols-3">{mahotsavThemes.map(({ icon: Icon, title, english, copy }, index) => <Reveal key={title} className="group border-b border-border p-6 md:border-b-0 md:border-r md:p-8"><Icon className="h-8 w-8 text-maroon" /><span className="mt-8 block font-display text-4xl text-gold">0{index + 1}</span><small className="mt-3 block font-sans font-bold text-gold-dark">{english}</small><h3 className="mt-1 font-gujarati text-2xl font-bold">{title}</h3><p className="mt-3 font-gujarati text-sm leading-6 text-muted-foreground">{copy}</p></Reveal>)}</div>
      <div className="mt-8 font-gujarati"><h3 className="text-xl font-bold text-foreground">{programmeDownload.title}</h3><p className="mt-2 leading-7 text-muted-foreground">{programmeDownload.description}</p><ProgrammeDownloadActions /><a href={programmeDownload.url} target="_blank" rel="noopener noreferrer" className="mt-6 block max-w-3xl" aria-label={programmeDownload.viewLabel}><img src={programmeDownload.url} alt={programmeDownload.alt} width={programmeDownload.width} height={programmeDownload.height} loading="lazy" className="h-auto w-full" /></a></div>
    </div></section>
  );
}

function Reunion() {
  return (
    <section id="alumni" className="relative min-h-[480px] overflow-hidden bg-maroon font-gujarati text-maroon-foreground">
      <img src={reunion.image} loading="lazy" width={1600} height={1104} alt={homeContent.photoCaption} className="absolute inset-0 h-full w-full object-cover object-center" />
      <div className="reunion-overlay absolute inset-0" />
      <div className="relative z-10 mx-auto flex min-h-[480px] max-w-7xl items-end px-5 py-16 md:items-center md:px-8 md:py-24"><Reveal className="max-w-2xl"><p className="section-kicker text-gold">OUR ALUMNI • OUR REUNION</p><h2 className="text-4xl font-bold leading-[1.35] md:text-6xl">{reunion.title}</h2><div className="mt-6 space-y-1 text-lg leading-8 text-maroon-muted md:text-xl">{reunion.lines.map((line) => <p key={line}>{line}</p>)}</div><div className="mt-8 flex flex-wrap gap-3"><Button asChild className="bg-gold text-gold-foreground hover:bg-gold/90"><a href={event.alumniForm} target="_blank" rel="noreferrer">હું જોટાણા Alumni છું</a></Button><Button asChild variant="outline" className="border-maroon-foreground/30 bg-maroon/20 text-maroon-foreground hover:bg-maroon-foreground/10 hover:text-maroon-foreground"><a href={event.alumniForm} target="_blank" rel="noreferrer">મારી માહિતી જોડો</a></Button><Button variant="ghost" className="text-maroon-foreground hover:bg-maroon-foreground/10 hover:text-maroon-foreground" onClick={() => void sharePage()}><Share2 /> મિત્રો સાથે શેર કરો</Button></div></Reveal></div>
    </section>
  );
}

function FutureVision() {
  return (
    <section className="section-pad bg-navy font-gujarati text-navy-foreground"><div className="mx-auto max-w-7xl px-5 md:px-8"><Reveal><SectionTitle eyebrow="OUR NEXT 75 YEARS" title="આગામી વિકાસની દિશા" intro="વિચારથી વિકાસ સુધી — આ યોજનાઓ ભવિષ્યની દિશા છે; પૂર્ણ કે ભંડોળ પ્રાપ્ત થયેલી યોજનાઓ તરીકે રજૂ કરાતી નથી." light /></Reveal><div className="mt-10 grid gap-px overflow-hidden rounded-md border border-navy-foreground/10 bg-navy-foreground/10 md:grid-cols-2 lg:grid-cols-5">{visionInitiatives.map(({ icon: Icon, gujaratiTitle, englishTitle, copy }) => <Reveal key={englishTitle} className="bg-navy p-5 md:min-h-[280px]"><Icon className="h-7 w-7 text-gold" /><p className="mt-8 text-[10px] font-bold text-gold">ભવિષ્યની દિશા</p><h3 className="mt-2 text-lg font-bold leading-7">{gujaratiTitle}</h3><p className="mt-2 font-sans text-[11px] font-semibold text-gold-light">{englishTitle}</p><p className="mt-4 text-sm leading-6 text-navy-muted">{copy}</p></Reveal>)}</div></div></section>
  );
}

function Impact() {
  return (
    <section id="support" className="impact-pattern overflow-hidden bg-maroon py-16 font-gujarati text-maroon-foreground md:py-24"><div className="mx-auto max-w-7xl px-5 md:px-8"><Reveal><div className="text-center"><p className="section-kicker text-gold">OUR COMMUNITY • OUR FUTURE</p><h2 className="text-3xl font-bold md:text-5xl">૭૫મા વર્ષના શૈક્ષણિક વારસામાં તમારો સહયોગ</h2></div><div className="mt-12 grid gap-3 md:grid-cols-5">{impactJourney.map(({ icon: Icon, label }, index) => <div key={label} className="relative grid min-h-32 place-items-center border border-maroon-foreground/15 bg-maroon-foreground/5 p-4 text-center"><Icon className="mb-3 h-7 w-7 text-gold" /><strong className="text-sm leading-6">{label}</strong>{index < impactJourney.length - 1 ? <ArrowRight className="absolute -right-5 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 text-gold md:block" /> : null}{index < impactJourney.length - 1 ? <ArrowDown className="absolute -bottom-5 left-1/2 z-10 h-6 w-6 -translate-x-1/2 text-gold md:hidden" /> : null}</div>)}</div><div className="mt-12 text-center"><p className="text-xl font-bold md:text-2xl">૭૫મા વર્ષની સફરનો ભાગ બનો.</p><Button asChild size="lg" className="mt-6 bg-gold text-gold-foreground hover:bg-gold/90"><Link to="/connect">જોટાણા સાથે જોડાઓ <UsersRound /></Link></Button></div></Reveal></div></section>
  );
}

function Gallery() {
  return <section id="gallery" className="bg-background py-12 font-gujarati md:py-16"><div className="mx-auto max-w-7xl px-5 md:px-8"><Reveal><SectionTitle eyebrow="MEMORIES" title={homeContent.memoryTitle} intro={homeContent.memoryIntro} /><Button asChild size="lg" className="mt-6"><a href={connectCard.memories.href} target="_blank" rel="noreferrer"><ImageIcon />{connectCard.memories.cta}</a></Button></Reveal></div></section>;
}

function SocialAndContact() {
  const copyNumber = async (number: string) => { await navigator.clipboard.writeText(`+${number}`); toast.success("નંબર કૉપી થઈ ગયો"); };
  const socials: Array<{ icon: ElementType; label: string; detail: string; href: string }> = [
    { icon: Instagram, label: "Instagram", detail: "@amrutparv26", href: event.instagram },
    { icon: Facebook, label: "Facebook", detail: "Official Page", href: event.facebook },
    { icon: MessageCircle, label: "WhatsApp", detail: "90813 88830", href: `https://wa.me/${event.generalWhatsapp}?text=${whatsappMessage}` },
    { icon: Youtube, label: "YouTube", detail: "Official Channel", href: connectYoutube.href },
    { icon: BookOpen, label: "SJKM", detail: "sjkm.org", href: connectCard.website },
    { icon: Mail, label: "Email", detail: event.email, href: `mailto:${event.email}` },
  ];
  return (
    <>
      <section className="border-y border-border bg-surface-warm py-14 font-gujarati"><div className="mx-auto max-w-6xl px-5 md:px-8"><div className="grid items-end gap-6 md:grid-cols-[1fr_auto]"><div><p className="section-kicker">SOCIAL CONNECTION</p><h2 className="text-3xl font-bold">જોટાણા સાથે જોડાયેલા રહો</h2></div><p className="text-sm text-muted-foreground">અધિકૃત ડિજિટલ માધ્યમો દ્વારા જોડાઓ અને માહિતી શેર કરો.</p></div><div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">{socials.map(({ icon: Icon, label, detail, href }) => <Button key={label} asChild variant="outline" className="h-28 min-w-0 flex-col gap-2 overflow-hidden bg-card"><a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer"><Icon /><span className="font-sans">{label}</span><small className="max-w-full truncate font-sans text-[10px] font-normal text-muted-foreground">{detail}</small></a></Button>)}</div></div></section>
      <section id="contact" className="section-pad bg-background font-gujarati"><div className="mx-auto max-w-7xl px-5 md:px-8"><Reveal><SectionTitle eyebrow="HERE TO HELP" title="અમૃત મહોત્સવ હેલ્પ ડેસ્ક" intro={homeContent.contactIntro} /></Reveal><div className="mt-10 grid gap-4 lg:grid-cols-3">{event.whatsapp.map((number, index) => <article key={number} className={`contact-panel ${number === event.primaryWhatsapp ? "border-gold" : ""}`}><div className="flex items-center gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-success-soft text-success"><MessageCircle /></span><div className="min-w-0"><small className="text-muted-foreground">{connectCard.contacts[index]?.title}</small><strong className="block font-sans text-lg">+91 {number.slice(2, 7)} {number.slice(7)}</strong></div></div><div className="mt-5 grid grid-cols-3 gap-2">{number === event.primaryWhatsapp ? <Button asChild size="sm" className="min-h-12"><Link to={DONATION_PATH} aria-label={supportContent.projectCta}><HeartHandshake /> <span className="hidden sm:inline">{supportContent.projectCta}</span></Link></Button> : <Button asChild size="sm" className="min-h-12"><a href={number === "919081388832" ? connectCard.memories.href : `https://wa.me/${number}?text=${whatsappMessage}`} target="_blank" rel="noreferrer"><MessageCircle /> <span className="hidden sm:inline">WhatsApp</span></a></Button>}<Button asChild size="sm" className="min-h-12" variant="outline"><a href={`tel:+${number}`}><Phone /> Call</a></Button><Button size="sm" className="min-h-12" variant="outline" onClick={() => void copyNumber(number)}><Copy /> Copy</Button></div></article>)}</div>
      <div className="mt-5"><Button asChild variant="outline"><a href={`mailto:${event.email}`}><Mail /> {event.email}</a></Button></div>
      <div className="mt-8 grid gap-5 lg:grid-cols-[1.25fr_.75fr]"><div className="map-placeholder"><div className="relative z-10 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-maroon text-maroon-foreground"><MapPin /></span><h3 className="mt-4 text-3xl font-bold">મળીએ જોટાણામાં</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">જોટાણા કેમ્પસ સુધી પહોંચવા માટે અધિકૃત Google Maps સ્થાન ખોલો.</p><Button asChild variant="outline" className="mt-5 bg-card"><a href={event.mapsUrl} target="_blank" rel="noreferrer"><MapPin /> Google Maps પર સ્થાન જુઓ</a></Button></div></div><div id="downloads" className="scroll-mt-5 border border-border bg-card p-6 shadow-soft"><Download className="text-maroon" /><h3 className="mt-4 text-2xl font-bold">મહોત્સવ ડાઉનલોડ્સ</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{homeContent.documentsNotice}</p><p className="mt-2 text-xs text-muted-foreground">{programmeDownload.formatLabel}</p><ProgrammeDownloadActions /><Button asChild variant="link" className="mt-4 min-h-12 w-full whitespace-normal"><Link to="/support">{homeContent.developmentCta}<ArrowRight /></Link></Button></div></div></div></section>
    </>
  );
}

function ShareHub({ pageUrl }: { pageUrl: string }) {
  const copyLink = async () => { await navigator.clipboard.writeText(pageUrl); toast.success("ડિજિટલ હબની લિંક કૉપી થઈ ગઈ"); };
  return (
    <section className="section-pad overflow-hidden bg-navy font-gujarati text-navy-foreground"><div className="mx-auto grid max-w-6xl items-center gap-10 px-5 md:grid-cols-[1fr_auto] md:px-8"><Reveal><p className="section-kicker text-gold">ONE QR • ONE JOTANA</p><h2 className="text-4xl font-bold md:text-6xl">એક QR — સમગ્ર જોટાણા</h2><p className="mt-5 max-w-xl text-lg leading-8 text-navy-muted">આ એક QR Code દ્વારા અમૃત મહોત્સવની સંપૂર્ણ માહિતી મેળવો.</p><div className="mt-7 flex flex-wrap gap-3"><Button className="bg-gold text-gold-foreground hover:bg-gold/90" onClick={() => void sharePage()}><Share2 /> Share</Button><Button variant="outline" className="border-navy-foreground/25 bg-transparent text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground" onClick={() => void copyLink()}><Copy /> Copy Link</Button></div><p className="mt-4 text-xs text-navy-muted">ડેમો QR — અંતિમ પ્રિન્ટ માટે અધિકૃત વેબ સરનામું નક્કી થયા પછી ચકાસવું.</p></Reveal><Reveal><div className="qr-frame"><QRCodeSVG value={pageUrl} size={210} bgColor="transparent" fgColor="currentColor" level="H" /><p className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground"><Check className="h-4 w-4 text-success" /> Digital Connectની લિંક</p></div></Reveal></div></section>
  );
}

function EventHub() {
  const connectUrl = homeContent.connectQrUrl;
  return (
    <main id="top" className="home-hub overflow-x-hidden">
      <Header />
      <Hero />
      <JotanaToday />
      <Legacy />
      <Reunion />
      <Programme />
      <HomeDonation />
      <Gallery />
      <SocialAndContact />
      <ShareHub pageUrl={connectUrl} />
      <footer className="bg-footer px-5 py-12 text-footer-foreground"><div className="mx-auto max-w-7xl"><div className="grid gap-8 border-b border-footer-foreground/10 pb-9 md:grid-cols-[1fr_auto]"><div><p className="font-gujarati text-2xl font-bold text-gold">{event.gujaratiTitle}</p><p className="mt-2 font-gujarati text-sm text-footer-muted">આયોજક: {event.organiserGujarati}</p></div><div className="text-left md:text-right"><p className="font-display text-xl">{event.dates}</p><p className="mt-1 text-sm text-footer-muted">Jotana, Gujarat</p></div></div><div className="flex flex-col gap-3 pt-6 text-xs text-footer-muted md:flex-row md:items-center md:justify-between"><p>© 2026 Shree Jotana Kelavani Mandal. Demo for trustee review.</p><p>PAST • PRESENT • FUTURE</p></div></div></footer>
    </main>
  );
}

export default EventHub;