import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  Copy,
  Download,
  Facebook,
  GraduationCap,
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
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  developmentProjects,
  developmentSection,
  educationEcosystem,
  event,
  galleryItems,
  impactJourney,
  journey,
  legacyIntro,
  mahotsavThemes,
  people,
  reunion,
  sjkmStory,
  visionInitiatives,
} from "@/lib/event-content";

const placeholder = () => toast("લિંક ટૂંક સમયમાં જોડાશે");
const whatsappMessage = encodeURIComponent("જય હિંદ! જોટાણા અમૃત મહોત્સવ 2026 વિશે માહિતી મેળવવા ઇચ્છું છું.");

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
  const nav = [["75 Years", "#legacy"], ["Our Story", "#story"], ["Reunion", "#alumni"], ["મહોત્સવ", "#programme"], ["Future", "#future"], ["Gallery", "#gallery"], ["Contact", "#contact"]];
  return (
    <header className="absolute inset-x-0 top-0 z-40 border-b border-hero-foreground/15 bg-hero/25 backdrop-blur-md">
      <div className="mx-auto grid h-20 max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 md:px-8">
        <a href="#top" className="flex min-w-0 items-center gap-3" aria-label="જોટાણા અમૃત મહોત્સવ હોમ">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/60 font-display text-xl font-semibold text-gold">75</span>
          <span className="min-w-0"><strong className="block truncate font-gujarati text-sm text-hero-foreground sm:text-base">જોટાણા અમૃત મહોત્સવ</strong><span className="block text-[10px] font-bold tracking-[0.18em] text-hero-muted">1952 — 2027</span></span>
        </a>
        <nav className="hidden items-center gap-6 lg:flex" aria-label="મુખ્ય નેવિગેશન">{nav.map(([label, href]) => <a key={href} href={href} className="text-sm font-semibold text-hero-muted transition-colors hover:text-gold">{label}</a>)}</nav>
        <div className="flex shrink-0 items-center gap-2 lg:ml-5">
          <span className="rounded-full border border-gold/40 bg-hero-foreground/10 px-3 py-1 text-[9px] font-bold tracking-[0.14em] text-gold sm:text-[10px]">PREVIEW / DEMO</span>
          <Button variant="ghost" size="icon" className="text-hero-foreground hover:bg-hero-foreground/10 hover:text-hero-foreground lg:hidden" onClick={() => setOpen(!open)} aria-label="મેનૂ ખોલો">{open ? <X /> : <Menu />}</Button>
        </div>
      </div>
      {open ? <nav className="border-t border-hero-foreground/10 bg-hero/95 px-5 py-3 font-gujarati lg:hidden">{nav.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)} className="block border-b border-hero-foreground/10 py-3 text-sm text-hero-foreground last:border-0">{label}</a>)}</nav> : null}
    </header>
  );
}

function QuickActions() {
  const items = [
    { label: "Home", icon: Home, href: "#top" },
    { label: "75 Years", icon: Sparkles, href: "#legacy" },
    { label: "Reunion", icon: UsersRound, href: "#alumni" },
    { label: "Future", icon: Sprout, href: "#future" },
    { label: "Support", icon: HeartHandshake, href: "#support" },
  ];
  return (
    <div className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-md rounded-2xl border border-gold/30 bg-action-bar/95 p-2 shadow-action backdrop-blur-xl md:inset-x-auto md:right-5 md:bottom-5">
      <div className="grid grid-cols-5">{items.map(({ label, icon: Icon, action, href }) => {
        const content = <><Icon className="h-5 w-5" /><span>{label}</span></>;
        const classes = "flex h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium text-action-foreground transition-colors hover:bg-gold/15 hover:text-gold";
        return href ? <a key={label} className={classes} href={href}>{content}</a> : <Button key={label} variant="ghost" className={classes} onClick={action}>{content}</Button>;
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
    <section className="hero-premium relative flex min-h-[94svh] items-end overflow-hidden text-hero-foreground md:min-h-[860px] md:items-center">
      <img src={event.heroImage} width={1920} height={1280} alt="જોટાણા શિક્ષણ પરિવારની પ્રતીકાત્મક છબી" className="absolute inset-0 h-full w-full object-cover object-[62%_center]" />
      <div className="hero-photo-overlay absolute inset-0" aria-hidden />
      <div className="hero-lines" aria-hidden />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-24 pt-32 md:px-8 md:pb-20">
        <div className="max-w-3xl animate-fade-in">
          <div className="mb-5 flex items-center gap-3"><span className="text-xs font-bold tracking-[0.2em] text-gold">JOTANA AMRUT MAHOTSAV</span><span className="h-px w-12 bg-gold/70" /></div>
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-end gap-4 md:gap-6">
            <span className="font-display text-[7rem] font-semibold leading-[.7] text-gold sm:text-[9rem] md:text-[12rem]">75</span>
            <div className="min-w-0 pb-1 md:pb-3"><span className="block text-xs font-bold tracking-[0.18em] text-hero-muted">YEARS OF EDUCATION</span><span className="mt-2 block font-display text-xl text-hero-foreground md:text-3xl">1952 — 2027</span></div>
          </div>
          <h1 className="mt-8 font-gujarati text-4xl font-bold leading-[1.22] md:text-6xl">જોટાણા અમૃત મહોત્સવ <span className="text-gold">2026</span></h1>
          <p className="mt-2 font-display text-xl text-hero-muted md:text-3xl">Jotana Amrut Mahotsav</p>
          <p className="mt-5 max-w-xl font-gujarati text-base leading-7 text-hero-foreground/90 md:text-lg">{event.message}</p>
          <div className="mt-7 grid max-w-xl gap-3 sm:grid-cols-2">
            <div className="hero-detail"><CalendarDays className="shrink-0 text-gold" /><div className="min-w-0"><small>મહોત્સવની તારીખ</small><strong>{event.dates}</strong></div></div>
            <div className="hero-detail"><MapPin className="shrink-0 text-gold" /><div className="min-w-0"><small>સ્થળ</small><strong>જોટાણા, ગુજરાત</strong></div></div>
          </div>
          <p className="mt-6 text-xs font-bold tracking-[0.12em] text-gold md:text-sm">75 YEARS OF EDUCATION • LEGACY • REUNION • CELEBRATION</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-gold text-gold-foreground hover:bg-gold/90"><a href={event.alumniForm} target="_blank" rel="noreferrer">હું જોટાણા Alumni છું <UserRoundCheck /></a></Button>
            <Button asChild size="lg" variant="outline" className="border-hero-foreground/35 bg-hero/20 text-hero-foreground hover:bg-hero-foreground/10 hover:text-hero-foreground"><a href="#programme">અમૃત મહોત્સવ વિશે જાણો <ArrowDown /></a></Button>
            <Button size="icon" variant="outline" className="border-hero-foreground/35 bg-hero/20 text-hero-foreground hover:bg-hero-foreground/10 hover:text-hero-foreground" onClick={() => void sharePage()} aria-label="Share"><Share2 /></Button>
          </div>
          <p className="mt-5 text-xs text-hero-muted">આયોજક: {event.organiserGujarati}</p>
        </div>
      </div>
      <a href="#legacy" className="absolute bottom-6 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-1 text-[10px] font-bold text-hero-muted md:flex" aria-label="આગળ વાંચો"><span>SCROLL TO DISCOVER</span><ArrowDown className="h-4 w-4 animate-bounce text-gold" /></a>
      <div className="absolute bottom-7 right-7 z-10 hidden md:block"><div className="heritage-seal heritage-seal-small"><div className="heritage-seal-inner"><span className="text-[9px] font-bold tracking-[0.2em] text-gold">LOGO AREA</span><strong className="font-display text-5xl text-gold">75</strong><span className="text-[9px] text-hero-muted">1952 — 2027</span></div></div></div>
    </section>
  );
}

function Legacy() {
  return (
    <section id="legacy" className="section-pad overflow-hidden bg-surface-warm font-gujarati">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal><SectionTitle eyebrow="OUR LEGACY" title="75 વર્ષોની શૈક્ષણિક સફર" intro={legacyIntro[0]} /><div className="mt-4 max-w-3xl space-y-2 text-base leading-7 text-muted-foreground">{legacyIntro.slice(1).map((line) => <p key={line}>{line}</p>)}</div></Reveal>
        <div className="mt-12 grid gap-8 lg:grid-cols-[.65fr_1.35fr] lg:items-start">
          <Reveal className="relative min-h-[430px] overflow-hidden rounded-md lg:sticky lg:top-8">
            <img src={event.heroImage} loading="lazy" width={1920} height={1280} alt="શૈક્ષણિક વારસાનું પ્રતીકાત્મક દૃશ્ય" className="absolute inset-0 h-full w-full object-cover object-center grayscale" />
            <div className="absolute inset-0 bg-navy/55" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-navy-foreground md:p-8"><p className="text-xs font-bold text-gold">PHOTO PLACEHOLDER</p><p className="mt-2 text-sm leading-6 text-navy-muted">મૂળ ઐતિહાસિક ફોટોગ્રાફ ઉપલબ્ધ થયા પછી અહીં જોડવામાં આવશે.</p><strong className="mt-5 block font-display text-6xl text-gold">1952</strong></div>
          </Reveal>
          <div className="relative pl-5 md:pl-10">
            <div className="absolute bottom-4 left-[7px] top-4 w-px bg-gold/50 md:left-[15px]" />
            {journey.map((item, index) => <Reveal key={item.year} className="relative pb-10 last:pb-0"><span className="absolute -left-5 top-2 grid h-4 w-4 place-items-center rounded-full border-4 border-surface-warm bg-gold md:-left-10 md:h-8 md:w-8"><span className="hidden text-[9px] font-bold text-gold-foreground md:block">{index + 1}</span></span><div className="grid gap-2 border-b border-border pb-8 sm:grid-cols-[9rem_1fr]"><strong className="font-display text-4xl text-maroon">{item.year}</strong><div><h3 className="text-xl font-bold">{item.label}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.copy}</p></div></div></Reveal>)}
          </div>
        </div>
      </div>
    </section>
  );
}

function SjkmStory() {
  return (
    <section id="story" className="section-pad overflow-hidden bg-background font-gujarati"><div className="mx-auto max-w-7xl px-5 md:px-8">
      <Reveal><div className="grid items-end gap-8 lg:grid-cols-[1.15fr_.85fr]"><SectionTitle eyebrow="SHRI JOTANA KELAVANI MANDAL" title={sjkmStory.title} intro={sjkmStory.intro} /><div className="border-l-2 border-gold pl-5"><p className="font-sans text-sm font-extrabold text-maroon">{sjkmStory.promise}</p><p className="mt-2 text-2xl font-semibold text-foreground">{sjkmStory.motto}</p></div></div></Reveal>
      <div className="mt-12 grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">{sjkmStory.pillars.map((pillar, index) => <Reveal key={pillar.key} className="pillar-card group bg-card p-6"><span className="font-display text-5xl text-gold">0{index + 1}</span><p className="mt-8 text-[10px] font-bold text-gold-dark">{pillar.key}</p><h3 className="mt-1 text-2xl font-bold">{pillar.gujarati}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{pillar.copy}</p></Reveal>)}</div>
    </div></section>
  );
}

function JotanaToday() {
  return (
    <section className="section-pad bg-navy font-gujarati text-navy-foreground"><div className="mx-auto max-w-7xl px-5 md:px-8"><Reveal><SectionTitle eyebrow="JOTANA TODAY" title="આજનું જોટાણા — શિક્ષણનું જીવંત પરિસર" intro="શાળા શિક્ષણથી ટેક્નિકલ કૌશલ્ય સુધી, દરેક દિશામાં વિદ્યાર્થી અને સમાજના વિકાસને કેન્દ્રમાં રાખતી યાત્રા." light /></Reveal><div className="mt-12 grid gap-px overflow-hidden rounded-md border border-navy-foreground/10 bg-navy-foreground/10 sm:grid-cols-2 lg:grid-cols-3">{educationEcosystem.map(({ icon: Icon, title, english, copy }, index) => <Reveal key={english} className="ecosystem-block bg-navy p-6 md:p-8"><div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-md border border-gold/30 text-gold"><Icon /></span><div className="min-w-0"><small className="font-sans text-[10px] font-bold text-gold">0{index + 1} • {english}</small><h3 className="mt-2 text-xl font-bold">{title}</h3></div></div><p className="mt-5 text-sm leading-6 text-navy-muted">{copy}</p></Reveal>)}</div></div></section>
  );
}

function People() {
  return (
    <section className="relative min-h-[600px] overflow-hidden bg-maroon font-gujarati text-maroon-foreground"><img src={reunion.image} loading="lazy" width={1600} height={1104} alt="જોટાણાના શિક્ષકો, Alumni અને વિદ્યાર્થીઓનું પ્રતીકાત્મક દૃશ્ય" className="absolute inset-0 h-full w-full object-cover" /><div className="people-overlay absolute inset-0" /><div className="relative z-10 mx-auto flex min-h-[600px] max-w-7xl items-center px-5 py-20 md:px-8"><Reveal className="max-w-2xl"><p className="section-kicker text-gold">OUR PEOPLE</p><h2 className="text-4xl font-bold md:text-6xl">જોટાણા એટલે લોકો</h2><div className="mt-6 space-y-1 text-lg leading-8 text-maroon-muted"><p>જે વર્ગખંડોએ આપણને ઘડ્યા,</p><p>જે શિક્ષકોએ આપણને દિશા આપી,</p><p>જે મિત્રો સાથે બાળપણ અને યુવાની વહેંચી —</p><p className="pt-2 font-bold text-maroon-foreground">એ યાદો જ તો જોટાણાની સાચી ઓળખ છે.</p></div><div className="mt-9 flex flex-wrap gap-2">{people.map((item) => <span key={item} className="border border-maroon-foreground/20 bg-maroon/45 px-4 py-2 text-sm backdrop-blur-sm">{item}</span>)}</div></Reveal></div></section>
  );
}

function Programme() {
  return (
    <section id="programme" className="section-pad bg-background"><div className="mx-auto max-w-7xl px-5 md:px-8">
      <Reveal><div className="grid items-end gap-6 md:grid-cols-[1fr_auto]"><SectionTitle eyebrow="AMRUT MAHOTSAV 2026" title="એક ઉજવણી... અનેક યાદો" intro="26 & 27 December 2026 — પેઢીઓને જોડતી ઉજવણી, પુનર્મિલન અને આવતીકાલના જોટાણાની દૃષ્ટિ." /><span className="font-display text-5xl text-gold md:text-7xl">26—27</span></div></Reveal>
      <div className="mt-10 grid border-y border-border md:grid-cols-3">{mahotsavThemes.map(({ icon: Icon, title, english, copy }, index) => <Reveal key={title} className="group border-b border-border p-6 md:border-b-0 md:border-r md:p-8"><Icon className="h-8 w-8 text-maroon" /><span className="mt-8 block font-display text-4xl text-gold">0{index + 1}</span><small className="mt-3 block font-sans font-bold text-gold-dark">{english}</small><h3 className="mt-1 font-gujarati text-2xl font-bold">{title}</h3><p className="mt-3 font-gujarati text-sm leading-6 text-muted-foreground">{copy}</p></Reveal>)}</div>
      <div className="mt-8 border-l-2 border-gold bg-surface-warm px-5 py-4 font-gujarati"><strong>વિગતવાર કાર્યક્રમ ટૂંક સમયમાં ઉપલબ્ધ થશે.</strong><p className="mt-1 text-sm text-muted-foreground">સમયપત્રક અંતિમ થયા પછી અહીં અપડેટ કરવામાં આવશે.</p></div>
    </div></section>
  );
}

function Reunion() {
  return (
    <section id="alumni" className="relative min-h-[680px] overflow-hidden bg-maroon font-gujarati text-maroon-foreground">
      <img src={reunion.image} loading="lazy" width={1600} height={1104} alt="શિક્ષક અને Alumniના પુનર્મિલનનું પ્રતીકાત્મક દૃશ્ય" className="absolute inset-0 h-full w-full object-cover object-center" />
      <div className="reunion-overlay absolute inset-0" />
      <div className="relative z-10 mx-auto flex min-h-[680px] max-w-7xl items-end px-5 py-16 md:items-center md:px-8 md:py-24"><Reveal className="max-w-2xl"><p className="section-kicker text-gold">OUR ALUMNI • OUR REUNION</p><h2 className="text-4xl font-bold leading-[1.35] md:text-6xl">{reunion.title}</h2><div className="mt-6 space-y-1 text-lg leading-8 text-maroon-muted md:text-xl">{reunion.lines.map((line) => <p key={line}>{line}</p>)}</div><div className="mt-8 flex flex-wrap gap-3"><Button asChild className="bg-gold text-gold-foreground hover:bg-gold/90"><a href={event.alumniForm} target="_blank" rel="noreferrer">હું જોટાણા Alumni છું</a></Button><Button asChild variant="outline" className="border-maroon-foreground/30 bg-maroon/20 text-maroon-foreground hover:bg-maroon-foreground/10 hover:text-maroon-foreground"><a href={event.alumniForm} target="_blank" rel="noreferrer">મારી માહિતી જોડો</a></Button><Button variant="ghost" className="text-maroon-foreground hover:bg-maroon-foreground/10 hover:text-maroon-foreground" onClick={() => void sharePage()}><Share2 /> મિત્રો સાથે શેર કરો</Button></div></Reveal></div>
    </section>
  );
}

function Development() {
  return (
    <section id="future" className="section-pad bg-surface-warm font-gujarati"><div className="mx-auto max-w-7xl px-5 md:px-8">
      <Reveal><div className="mx-auto max-w-4xl text-center"><Sprout className="mx-auto mb-4 h-9 w-9 text-success" /><h2 className="text-3xl font-bold leading-[1.35] md:text-5xl">{developmentSection.title}</h2><div className="mx-auto mt-5 max-w-3xl space-y-2 text-base leading-7 text-muted-foreground md:text-lg md:leading-8">{developmentSection.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div></div></Reveal>
      <div className="mt-12 space-y-8 md:mt-16">{developmentProjects.map((project, index) => <Reveal key={project.title}><article className={`project-feature grid overflow-hidden rounded-md border border-border bg-card shadow-soft lg:grid-cols-2 ${index % 2 ? "lg:[&>div:first-child]:order-2" : ""}`}>
        <div className="relative min-h-[300px] overflow-hidden md:min-h-[420px]"><img src={project.image} loading="lazy" width={1600} height={1008} alt={`${project.title}નું પ્રતીકાત્મક દૃશ્ય`} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]" /><span className="absolute left-4 top-4 rounded-full border border-gold/40 bg-hero/85 px-3 py-1.5 text-xs font-bold text-gold backdrop-blur-md">પ્રાથમિક પ્રોજેક્ટ 0{index + 1}</span><div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-hero/90 to-transparent p-5 pt-20 text-hero-foreground"><strong className="text-lg text-gold">{project.highlight}</strong></div></div>
        <div className="flex flex-col justify-center p-6 md:p-9"><span className="grid h-12 w-12 place-items-center rounded-md border border-gold/35 text-gold-dark"><project.icon /></span><p className="mt-5 text-xs font-bold text-gold-dark">{project.subtitle}</p><h3 className="mt-2 text-2xl font-bold leading-9 md:text-3xl">{project.title}</h3><p className="mt-4 leading-7 text-muted-foreground">{project.summary}</p>{project.contributions.length ? <div className="mt-6"><p className="mb-2 text-xs font-bold text-maroon">પ્રસ્તાવિત સહયોગ વિકલ્પો</p>{project.contributions.map(([label, amount]) => <div key={label} className="proposal-row"><span>{label}</span><strong className="shrink-0 text-maroon">{amount}</strong></div>)}</div> : null}<div className="mt-6 flex flex-wrap gap-2">{project.ctas.map((cta, ctaIndex) => <Button key={cta} variant={ctaIndex === 0 && project.ctas.length > 1 ? "outline" : "default"} onClick={placeholder}>{cta}{ctaIndex === 0 ? <ChevronRight /> : <HeartHandshake />}</Button>)}</div></div>
      </article></Reveal>)}</div>
      <p className="mt-6 flex items-start justify-center gap-2 text-center text-sm text-muted-foreground"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />{developmentSection.note}</p>
    </div></section>
  );
}

function FutureVision() {
  return (
    <section className="section-pad bg-navy font-gujarati text-navy-foreground"><div className="mx-auto max-w-7xl px-5 md:px-8"><Reveal><SectionTitle eyebrow="OUR NEXT 75 YEARS" title="આગામી વિકાસની દિશા" intro="વિચારથી વિકાસ સુધી — આ યોજનાઓ ભવિષ્યની દિશા છે; પૂર્ણ કે ભંડોળ પ્રાપ્ત થયેલી યોજનાઓ તરીકે રજૂ કરાતી નથી." light /></Reveal><div className="mt-10 grid gap-px overflow-hidden rounded-md border border-navy-foreground/10 bg-navy-foreground/10 md:grid-cols-2 lg:grid-cols-5">{visionInitiatives.map(({ icon: Icon, gujaratiTitle, englishTitle, copy }) => <Reveal key={englishTitle} className="bg-navy p-5 md:min-h-[280px]"><Icon className="h-7 w-7 text-gold" /><p className="mt-8 text-[10px] font-bold text-gold">ભવિષ્યની દિશા</p><h3 className="mt-2 text-lg font-bold leading-7">{gujaratiTitle}</h3><p className="mt-2 font-sans text-[11px] font-semibold text-gold-light">{englishTitle}</p><p className="mt-4 text-sm leading-6 text-navy-muted">{copy}</p></Reveal>)}</div></div></section>
  );
}

function Impact() {
  return (
    <section id="support" className="impact-pattern overflow-hidden bg-maroon py-16 font-gujarati text-maroon-foreground md:py-24"><div className="mx-auto max-w-7xl px-5 md:px-8"><Reveal><div className="text-center"><p className="section-kicker text-gold">YOUR SUPPORT • THEIR FUTURE</p><h2 className="text-3xl font-bold md:text-5xl">તમારું યોગદાન ક્યાં પહોંચશે?</h2></div><div className="mt-12 grid gap-3 md:grid-cols-5">{impactJourney.map(({ icon: Icon, label }, index) => <div key={label} className="relative grid min-h-32 place-items-center border border-maroon-foreground/15 bg-maroon-foreground/5 p-4 text-center"><Icon className="mb-3 h-7 w-7 text-gold" /><strong className="text-sm leading-6">{label}</strong>{index < impactJourney.length - 1 ? <ArrowRight className="absolute -right-5 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 text-gold md:block" /> : null}{index < impactJourney.length - 1 ? <ArrowDown className="absolute -bottom-5 left-1/2 z-10 h-6 w-6 -translate-x-1/2 text-gold md:hidden" /> : null}</div>)}</div><div className="mt-12 text-center"><p className="text-xl font-bold md:text-2xl">જોટાણાના ભવિષ્યના નિર્માણમાં આપનો સહયોગ આપો.</p><Button size="lg" className="mt-6 bg-gold text-gold-foreground hover:bg-gold/90" onClick={placeholder}>સહયોગની વિગતો <HeartHandshake /></Button><p className="mt-3 text-xs text-maroon-muted">સહયોગની વિગતો ટૂંક સમયમાં ઉપલબ્ધ થશે.</p></div></Reveal></div></section>
  );
}

function Gallery() {
  const [selected, setSelected] = useState<(typeof galleryItems)[number] | null>(null);
  return (
    <section id="gallery" className="section-pad bg-background font-gujarati"><div className="mx-auto max-w-7xl px-5 md:px-8"><Reveal><SectionTitle eyebrow="MEMORIES • CAMPUS • PEOPLE" title="જોટાણાની જીવંત ઝલક" intro="અત્યારે પ્રતીકાત્મક દૃશ્યો દર્શાવવામાં આવ્યા છે. અધિકૃત ફોટોગ્રાફ મળ્યા પછી ગેલેરી અપડેટ થશે." /></Reveal><div className="gallery-masonry mt-10">{galleryItems.map((item, index) => <Button key={item.title} variant="ghost" onClick={() => setSelected(item)} className={`gallery-photo h-auto p-0 ${index === 0 ? "gallery-photo-featured" : ""}`}><img src={item.image} loading="lazy" width={1600} height={1104} alt={`${item.title} — ${item.note}`} /><span className="gallery-photo-overlay"><small>{item.note}</small><strong>{item.title}</strong><ImageIcon /></span></Button>)}</div></div>
      {selected ? <div className="fixed inset-0 z-[70] grid place-items-center bg-hero/95 p-4" role="dialog" aria-modal="true" aria-label={selected.title} onClick={() => setSelected(null)}><div className="relative max-h-[90vh] max-w-5xl overflow-hidden rounded-md" onClick={(event) => event.stopPropagation()}><img src={selected.image} width={1600} height={1104} alt={selected.title} className="max-h-[85vh] w-auto object-contain" /><Button size="icon" className="absolute right-3 top-3" onClick={() => setSelected(null)} aria-label="બંધ કરો"><X /></Button><div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-hero/90 to-transparent p-6 pt-20 text-hero-foreground"><h3 className="text-2xl font-bold">{selected.title}</h3><p className="mt-1 text-sm text-hero-muted">{selected.note}</p></div></div></div> : null}
    </section>
  );
}

function SocialAndContact() {
  const copyNumber = async (number: string) => { await navigator.clipboard.writeText(`+${number}`); toast.success("નંબર કૉપી થઈ ગયો"); };
  const socials: Array<{ icon: ElementType; label: string; detail: string; href: string }> = [
    { icon: Instagram, label: "Instagram", detail: "@amrutparv26", href: event.instagram },
    { icon: Facebook, label: "Facebook", detail: "Official Page", href: event.facebook },
    { icon: MessageCircle, label: "WhatsApp", detail: "90813 88831", href: `https://wa.me/${event.primaryWhatsapp}?text=${whatsappMessage}` },
    { icon: Mail, label: "Email", detail: event.email, href: `mailto:${event.email}` },
  ];
  return (
    <>
      <section className="border-y border-border bg-surface-warm py-14 font-gujarati"><div className="mx-auto max-w-6xl px-5 md:px-8"><div className="grid items-end gap-6 md:grid-cols-[1fr_auto]"><div><p className="section-kicker">SOCIAL CONNECTION</p><h2 className="text-3xl font-bold">જોટાણા સાથે જોડાયેલા રહો</h2></div><p className="text-sm text-muted-foreground">અધિકૃત ડિજિટલ માધ્યમો દ્વારા જોડાઓ અને માહિતી શેર કરો.</p></div><div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">{socials.map(({ icon: Icon, label, detail, href }) => <Button key={label} asChild variant="outline" className="h-28 min-w-0 flex-col gap-2 overflow-hidden bg-card"><a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer"><Icon /><span className="font-sans">{label}</span><small className="max-w-full truncate font-sans text-[10px] font-normal text-muted-foreground">{detail}</small></a></Button>)}</div><p className="mt-4 text-xs text-muted-foreground">YouTubeની અધિકૃત લિંક ઉપલબ્ધ થયા પછી અહીં જોડવામાં આવશે.</p></div></section>
      <section id="contact" className="section-pad bg-background font-gujarati"><div className="mx-auto max-w-7xl px-5 md:px-8"><Reveal><SectionTitle eyebrow="HERE TO HELP" title="અમૃત મહોત્સવ હેલ્પ ડેસ્ક" intro="પ્રાથમિક સંપર્ક માટે WhatsApp નંબર 90813 88831 અથવા ઈમેલનો ઉપયોગ કરો; અન્ય ઉપલબ્ધ નંબરો પણ નીચે આપેલા છે." /></Reveal><div className="mt-10 grid gap-4 lg:grid-cols-3">{event.whatsapp.map((number, index) => <article key={number} className={`contact-panel ${number === event.primaryWhatsapp ? "border-gold" : ""}`}><div className="flex items-center gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-success-soft text-success"><MessageCircle /></span><div className="min-w-0"><small className="text-muted-foreground">{number === event.primaryWhatsapp ? "પ્રાથમિક હેલ્પ ડેસ્ક" : `હેલ્પ ડેસ્ક 0${index + 1}`}</small><strong className="block font-sans text-lg">+91 {number.slice(2, 7)} {number.slice(7)}</strong></div></div><div className="mt-5 grid grid-cols-3 gap-2"><Button asChild size="sm"><a href={`https://wa.me/${number}?text=${whatsappMessage}`} target="_blank" rel="noreferrer"><MessageCircle /> <span className="hidden sm:inline">WhatsApp</span></a></Button><Button asChild size="sm" variant="outline"><a href={`tel:+${number}`}><Phone /> Call</a></Button><Button size="sm" variant="outline" onClick={() => void copyNumber(number)}><Copy /> Copy</Button></div></article>)}</div>
      <div className="mt-5"><Button asChild variant="outline"><a href={`mailto:${event.email}`}><Mail /> {event.email}</a></Button></div>
      <div className="mt-8 grid gap-5 lg:grid-cols-[1.25fr_.75fr]"><div className="map-placeholder"><div className="relative z-10 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-maroon text-maroon-foreground"><MapPin /></span><h3 className="mt-4 text-3xl font-bold">મળીએ જોટાણામાં</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">જોટાણા કેમ્પસ સુધી પહોંચવા માટે અધિકૃત Google Maps સ્થાન ખોલો.</p><Button asChild variant="outline" className="mt-5 bg-card"><a href={event.mapsUrl} target="_blank" rel="noreferrer"><MapPin /> Google Maps પર સ્થાન જુઓ</a></Button></div></div><div className="border border-border bg-card p-6 shadow-soft"><Download className="text-maroon" /><h3 className="mt-4 text-2xl font-bold">મહોત્સવ ડાઉનલોડ્સ</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">આમંત્રણ, કાર્યક્રમ અને વિકાસની વિગતો ટૂંક સમયમાં.</p>{["અધિકૃત આમંત્રણ", "કાર્યક્રમ સમયપત્રક", "વિકાસ વિઝન"].map((label) => <Button key={label} variant="outline" className="mt-3 w-full justify-between" onClick={placeholder}>{label}<Download /></Button>)}</div></div></div></section>
    </>
  );
}

function ShareHub({ pageUrl }: { pageUrl: string }) {
  const copyLink = async () => { await navigator.clipboard.writeText(pageUrl); toast.success("ડિજિટલ હબની લિંક કૉપી થઈ ગઈ"); };
  return (
    <section className="section-pad overflow-hidden bg-navy font-gujarati text-navy-foreground"><div className="mx-auto grid max-w-6xl items-center gap-10 px-5 md:grid-cols-[1fr_auto] md:px-8"><Reveal><p className="section-kicker text-gold">ONE QR • ONE JOTANA</p><h2 className="text-4xl font-bold md:text-6xl">એક QR — સમગ્ર જોટાણા</h2><p className="mt-5 max-w-xl text-lg leading-8 text-navy-muted">આ એક QR Code દ્વારા અમૃત મહોત્સવની સંપૂર્ણ માહિતી મેળવો.</p><div className="mt-7 flex flex-wrap gap-3"><Button className="bg-gold text-gold-foreground hover:bg-gold/90" onClick={() => void sharePage()}><Share2 /> Share</Button><Button variant="outline" className="border-navy-foreground/25 bg-transparent text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground" onClick={() => void copyLink()}><Copy /> Copy Link</Button></div><p className="mt-4 text-xs text-navy-muted">ડેમો QR — અંતિમ પ્રિન્ટ માટે અધિકૃત વેબ સરનામું નક્કી થયા પછી ચકાસવું.</p></Reveal><Reveal><div className="qr-frame"><QRCodeSVG value={pageUrl} size={210} bgColor="transparent" fgColor="currentColor" level="H" /><p className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground"><Check className="h-4 w-4 text-success" /> વર્તમાન પેજની લિંક</p></div></Reveal></div></section>
  );
}

function EventHub() {
  const [pageUrl, setPageUrl] = useState("https://lovable.dev");
  useEffect(() => setPageUrl(window.location.href), []);
  return (
    <main id="top" className="overflow-x-hidden pb-24 md:pb-0">
      <Header />
      <Hero />
      <Legacy />
      <SjkmStory />
      <JotanaToday />
      <People />
      <Reunion />
      <Programme />
      <Development />
      <FutureVision />
      <Impact />
      <Gallery />
      <SocialAndContact />
      <ShareHub pageUrl={pageUrl} />
      <footer className="bg-footer px-5 py-12 text-footer-foreground"><div className="mx-auto max-w-7xl"><div className="grid gap-8 border-b border-footer-foreground/10 pb-9 md:grid-cols-[1fr_auto]"><div><p className="font-gujarati text-2xl font-bold text-gold">{event.gujaratiTitle}</p><p className="mt-2 font-gujarati text-sm text-footer-muted">આયોજક: {event.organiserGujarati}</p></div><div className="text-left md:text-right"><p className="font-display text-xl">{event.dates}</p><p className="mt-1 text-sm text-footer-muted">Jotana, Gujarat</p></div></div><div className="flex flex-col gap-3 pt-6 text-xs text-footer-muted md:flex-row md:items-center md:justify-between"><p>© 2026 Shri Jotana Kelavani Mandal. Demo for trustee review.</p><p>PAST • PRESENT • FUTURE</p></div></div></footer>
      <QuickActions />
    </main>
  );
}

export default EventHub;