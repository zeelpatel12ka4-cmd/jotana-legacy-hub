import { useEffect, useState, type ElementType } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Copy,
  Download,
  Facebook,
  GraduationCap,
  HeartHandshake,
  Instagram,
  Linkedin,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Play,
  Presentation,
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
import { developmentProjects, developmentSection, event, highlights, journey, visionInitiatives } from "@/lib/event-content";

const placeholder = (label: string) => toast(`${label} — link will be connected for the final website.`);

function SectionHeading({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <div className="mx-auto mb-9 max-w-2xl text-center md:mb-12">
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-gold">{eyebrow}</p>
      <h2 className="font-display text-3xl font-semibold leading-tight text-foreground md:text-5xl">{title}</h2>
      {intro ? <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-muted-foreground">{intro}</p> : null}
    </div>
  );
}

function PlaceholderButton({ label, icon: Icon, className = "" }: { label: string; icon?: ElementType; className?: string }) {
  return (
    <Button variant="outline" className={className} onClick={() => placeholder(label)}>
      {Icon ? <Icon /> : null}{label}
    </Button>
  );
}

function HeritageSeal() {
  return (
    <div className="heritage-seal" aria-label="75 years commemorative emblem placeholder">
      <div className="heritage-seal-inner">
        <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-gold">Amrut</span>
        <strong className="font-display text-7xl font-semibold leading-none text-gold md:text-8xl">75</strong>
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-hero-foreground">Years</span>
        <span className="mt-2 border-t border-gold/50 pt-2 text-[10px] font-medium tracking-[0.16em] text-hero-muted">1952 — 2027</span>
      </div>
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const nav = [
    ["Legacy", "#legacy"], ["Programme", "#programme"], ["Alumni", "#alumni"], ["Future", "#future"], ["Contact", "#contact"],
  ];
  return (
    <header className="absolute inset-x-0 top-0 z-30 border-b border-hero-foreground/10">
      <div className="mx-auto grid h-20 max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 md:px-8">
        <a href="#top" className="flex min-w-0 items-center gap-3" aria-label="Jotana Amrut Mahotsav home">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold/50 font-display text-xl text-gold">75</span>
          <span className="min-w-0">
            <strong className="block truncate font-display text-base text-hero-foreground">જોટાણા અમૃત મહોત્સવ</strong>
            <span className="block truncate text-[10px] uppercase tracking-[0.15em] text-hero-muted">1952–2027</span>
          </span>
        </a>
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          {nav.map(([label, href]) => <a key={href} href={href} className="text-sm text-hero-muted transition-colors hover:text-gold">{label}</a>)}
        </nav>
        <div className="flex items-center gap-2 lg:ml-5">
          <span className="rounded-full border border-gold/40 bg-hero-foreground/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-gold">Preview / Demo</span>
          <Button variant="ghost" size="icon" className="text-hero-foreground lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</Button>
        </div>
      </div>
      {open ? <nav className="border-t border-hero-foreground/10 bg-hero px-5 py-4 lg:hidden">{nav.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)} className="block border-b border-hero-foreground/10 py-3 text-sm text-hero-foreground">{label}</a>)}</nav> : null}
    </header>
  );
}

function QuickActions() {
  const items = [
    { label: "Register", icon: UserRoundCheck, action: () => placeholder("Registration") },
    { label: "WhatsApp", icon: MessageCircle, href: `https://wa.me/${event.whatsapp[0]}?text=${encodeURIComponent("Jai Hind! I would like information about Jotana Amrut Mahotsav 2026.")}` },
    { label: "Call", icon: Phone, action: () => placeholder("Calling") },
    { label: "Location", icon: MapPin, action: () => placeholder("Directions") },
    { label: "Share", icon: Share2, action: () => void sharePage() },
  ];
  return (
    <div className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-md rounded-2xl border border-gold/30 bg-action-bar/95 p-2 shadow-action backdrop-blur-xl md:inset-x-auto md:right-5 md:bottom-5">
      <div className="grid grid-cols-5">
        {items.map(({ label, icon: Icon, action, href }) => {
          const content = <><Icon className="h-5 w-5"/><span>{label}</span></>;
          const cls = "flex h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium text-action-foreground transition-colors hover:bg-gold/15 hover:text-gold";
          return href ? <a key={label} className={cls} href={href} target="_blank" rel="noreferrer">{content}</a> : <button key={label} className={cls} onClick={action}>{content}</button>;
        })}
      </div>
    </div>
  );
}

async function sharePage() {
  const url = window.location.href;
  if (navigator.share) {
    try { await navigator.share({ title: event.englishTitle, text: `${event.dates} • ${event.organiser}`, url }); return; } catch { return; }
  }
  await navigator.clipboard.writeText(url);
  toast.success("Event link copied");
}

function EventHub() {
  const [pageUrl, setPageUrl] = useState("https://lovable.dev");
  useEffect(() => setPageUrl(window.location.href), []);
  const copyLink = async () => { await navigator.clipboard.writeText(pageUrl); toast.success("Digital hub link copied"); };

  return (
    <main id="top" className="overflow-x-hidden pb-24 md:pb-0">
      <Header />
      <section className="hero-pattern relative flex min-h-[92svh] items-center bg-hero px-5 pb-16 pt-28 text-hero-foreground md:min-h-[850px] md:px-8">
        <div className="hero-lines" aria-hidden />
        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[1fr_0.72fr]">
          <div className="max-w-3xl text-center lg:text-left">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-hero-foreground/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold"><Sparkles className="h-4 w-4"/> Celebrating an educational legacy</div>
            <p className="mb-4 font-gujarati text-lg font-semibold text-gold md:text-2xl">શિક્ષણ • સંસ્કાર • સેવા • સમર્પણ</p>
            <h1 className="font-gujarati text-4xl font-bold leading-[1.22] md:text-7xl">{event.gujaratiTitle}</h1>
            <p className="mt-4 font-display text-xl text-hero-muted md:text-3xl">{event.englishTitle}</p>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-hero-muted lg:mx-0 md:text-lg">75 years of education, enduring values and a community coming home to celebrate its shared journey — and shape what comes next.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <div className="flex items-center gap-3 rounded-md border border-gold/30 bg-hero-foreground/5 px-5 py-3"><CalendarDays className="text-gold"/><div className="text-left"><span className="block text-[10px] uppercase tracking-[0.16em] text-hero-muted">Celebration Dates</span><strong className="text-sm md:text-base">{event.dates}</strong></div></div>
              <div className="flex items-center gap-3 rounded-md border border-hero-foreground/15 px-5 py-3"><ShieldCheck className="text-gold"/><div className="text-left"><span className="block text-[10px] uppercase tracking-[0.16em] text-hero-muted">Organised by</span><strong className="text-sm md:text-base">{event.organiser}</strong></div></div>
            </div>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Button size="lg" className="h-12 bg-gold px-7 text-gold-foreground hover:bg-gold/90" onClick={() => placeholder("Registration")}>Register Interest <ArrowRight /></Button>
              <Button asChild size="lg" variant="outline" className="h-12 border-hero-foreground/25 bg-transparent px-7 text-hero-foreground hover:bg-hero-foreground/10 hover:text-hero-foreground"><a href={`https://wa.me/${event.whatsapp[0]}`} target="_blank" rel="noreferrer"><MessageCircle /> WhatsApp Us</a></Button>
            </div>
          </div>
          <div className="mx-auto lg:ml-auto"><HeritageSeal /></div>
        </div>
        <div className="absolute inset-x-0 bottom-0 border-t border-hero-foreground/10 bg-hero-foreground/5 py-4 text-center text-[10px] font-semibold uppercase tracking-[0.17em] text-hero-muted md:text-xs">75 Years of Education <span className="px-2 text-gold">•</span> Legacy <span className="px-2 text-gold">•</span> Reunion <span className="px-2 text-gold">•</span> Celebration</div>
      </section>

      <section className="section-pad bg-background">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 md:grid-cols-[0.82fr_1.18fr] md:px-8">
          <div><p className="section-kicker">Amrut Mahotsav</p><h2 className="font-display text-4xl font-semibold leading-tight md:text-6xl">A homecoming<br/><span className="text-maroon">75 years</span> in the making.</h2></div>
          <div className="border-l border-gold/40 pl-6 md:pl-10"><p className="text-lg leading-8 text-muted-foreground md:text-xl">From its earliest classrooms to generations of accomplished students, Shri Jotana Kelavani Mandal has stood for education rooted in values.</p><p className="mt-5 leading-7 text-muted-foreground">The Amrut Mahotsav is a moment to honour our teachers, reunite our alumni, celebrate our community and renew a collective promise to future learners.</p><div className="mt-7 flex items-center gap-3 text-sm font-semibold text-maroon"><span className="h-px w-10 bg-gold"/> One legacy. Many generations. A shared future.</div></div>
        </div>
      </section>

      <section id="legacy" className="section-pad bg-surface-warm">
        <div className="mx-auto max-w-7xl px-5 md:px-8"><SectionHeading eyebrow="Our Journey" title="75 years, carried forward by generations" intro="A brief view of a long and meaningful educational journey."/>
          <div className="relative grid gap-4 md:grid-cols-4 md:gap-0"><div className="absolute left-[12%] right-[12%] top-8 hidden h-px bg-gold/40 md:block"/>{journey.map((item, i) => <div key={item.year} className="relative flex gap-5 rounded-md border border-border bg-card p-5 md:block md:border-0 md:bg-transparent md:text-center md:shadow-none"><span className="relative z-10 grid h-16 w-16 shrink-0 place-items-center rounded-full border border-gold bg-card font-display text-xl font-semibold text-maroon shadow-soft md:mx-auto">{i + 1}</span><div className="md:mt-5"><strong className="font-display text-2xl text-foreground">{item.year}</strong><p className="mt-1 text-sm leading-6 text-muted-foreground">{item.label}</p></div></div>)}</div>
        </div>
      </section>

      <section id="programme" className="section-pad bg-background"><div className="mx-auto max-w-7xl px-5 md:px-8"><SectionHeading eyebrow="Programme Preview" title="Two days of memories, gratitude and celebration"/>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{highlights.map(({ icon: Icon, title, copy }, i) => <article key={title} className="feature-card group"><span className="mb-8 grid h-11 w-11 place-items-center rounded-md bg-maroon-soft text-maroon"><Icon/></span><span className="mb-3 block text-xs font-bold text-gold">0{i + 1}</span><h3 className="font-display text-xl font-semibold">{title}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{copy}</p><button onClick={() => placeholder(title)} className="mt-6 flex items-center gap-1 text-sm font-semibold text-maroon">Details soon <ChevronRight className="h-4 w-4"/></button></article>)}</div>
        <div className="mt-8 flex justify-center"><PlaceholderButton label="View Programme Preview" icon={Clock3}/></div></div>
      </section>

      <section id="alumni" className="bg-maroon py-14 text-maroon-foreground md:py-20"><div className="mx-auto grid max-w-6xl items-center gap-8 px-5 md:grid-cols-[1fr_auto] md:px-8"><div><p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-gold-light">Alumni Connection</p><h2 className="font-display text-3xl font-semibold md:text-5xl">I am Jotana Alumni.</h2><p className="mt-4 max-w-2xl leading-7 text-maroon-muted">Reconnect with classmates and teachers. Be part of this once-in-a-generation celebration of the institution that shaped us.</p></div><Button size="lg" className="h-12 bg-gold text-gold-foreground hover:bg-gold/90" onClick={() => placeholder("Alumni registration")}>Join the Alumni Circle <UsersRound/></Button></div></section>

      <section id="future" className="section-pad bg-surface-warm font-gujarati">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">{developmentSection.eyebrow}</p>
            <h2 aria-label={`🌱 ${developmentSection.title}`} className="text-3xl font-bold leading-[1.35] text-foreground md:text-5xl"><Sprout className="mr-2 inline h-7 w-7 text-success md:h-10 md:w-10" aria-hidden />{developmentSection.title}</h2>
            <div className="mx-auto mt-5 max-w-3xl space-y-2 text-base leading-7 text-muted-foreground md:text-lg md:leading-8">
              {developmentSection.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </div>

          <div className="mt-10 flex items-center gap-3 md:mt-14">
            <span className="h-px flex-1 bg-gold/35" />
            <span className="shrink-0 rounded-full border border-gold/40 bg-background px-4 py-2 text-xs font-bold text-maroon">{developmentSection.proposalLabel}</span>
            <span className="h-px flex-1 bg-gold/35" />
          </div>

          <div className="mt-6 grid items-start gap-5 lg:grid-cols-2">
            {developmentProjects.map(({ icon: Icon, title, summary, contributions }, index) => (
              <article key={title} className="development-card">
                <div className="border-b border-border bg-maroon px-5 py-5 text-maroon-foreground md:px-6">
                  <div className="flex items-start gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-gold/40 bg-maroon-foreground/5 text-gold"><Icon /></span>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-gold-light">પ્રાથમિક પ્રોજેક્ટ 0{index + 1}</span>
                      <h3 className="mt-1 text-xl font-bold leading-8 md:text-2xl">{title}</h3>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-7 text-maroon-muted">{summary}</p>
                </div>
                <div className="flex flex-1 flex-col p-5 md:p-6">
                  <p className="mb-2 text-xs font-bold text-gold-dark">પોસ્ટર મુજબ વર્તમાન સહયોગ વિકલ્પો</p>
                  <div className="flex-1">
                    {contributions.map(([label, amount]) => <div key={label} className="proposal-row"><span className="min-w-0 text-muted-foreground">{label}</span><strong className="shrink-0 text-maroon">{amount}</strong></div>)}
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button variant="outline" onClick={() => toast("લિંક ટૂંક સમયમાં જોડાશે")}>પ્રોજેક્ટ જાણો <ChevronRight /></Button>
                    <Button onClick={() => toast("લિંક ટૂંક સમયમાં જોડાશે")}>સહયોગ આપો <HeartHandshake /></Button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-14 flex items-center gap-3">
            <Sprout className="h-6 w-6 text-success" />
            <h3 className="text-xl font-bold text-foreground md:text-2xl">{developmentSection.visionLabel}</h3>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visionInitiatives.map(({ icon: Icon, gujaratiTitle, englishTitle, copy }, index) => (
              <article key={englishTitle} className={`initiative-card ${index === visionInitiatives.length - 1 ? "lg:col-start-2" : ""}`}>
                <div>
                  <span className="grid h-11 w-11 place-items-center rounded-md border border-gold/30 text-gold-dark"><Icon /></span>
                  <p className="mt-5 text-[11px] font-bold text-gold-dark">વિઝન / આગામી વિકાસ</p>
                  <h4 className="mt-1 text-lg font-bold leading-7">{gujaratiTitle}</h4>
                  <p className="mt-1 font-sans text-xs font-semibold text-maroon">{englishTitle}</p>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{copy}</p>
                </div>
                <Button variant="ghost" className="mt-4 w-fit px-0 text-maroon hover:bg-transparent hover:text-maroon" onClick={() => toast("લિંક ટૂંક સમયમાં જોડાશે")}>વિગતો જુઓ <ArrowRight /></Button>
              </article>
            ))}
          </div>

          <div className="mt-8 flex items-start gap-3 rounded-md border border-gold/35 bg-background p-4 text-sm leading-6 text-muted-foreground shadow-soft md:items-center md:px-5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark md:mt-0" />
            <p>{developmentSection.note}</p>
          </div>
        </div>
      </section>

      <section className="section-pad bg-background"><div className="mx-auto max-w-7xl px-5 md:px-8"><SectionHeading eyebrow="Memories" title="A gallery of people, places and progress"/>
        <div className="gallery-grid"><button onClick={() => placeholder("Gallery")} className="gallery-item gallery-main"><GraduationCap/><span>Campus legacy</span></button><button onClick={() => placeholder("Gallery")} className="gallery-item"><UsersRound/><span>Alumni memories</span></button><button onClick={() => placeholder("Gallery")} className="gallery-item"><Presentation/><span>Teachers & mentors</span></button><button onClick={() => placeholder("Gallery")} className="gallery-item"><Play/><span>Celebration preview</span></button></div>
      </div></section>

      <section className="border-y border-border bg-surface-warm py-12"><div className="mx-auto max-w-6xl px-5 text-center md:px-8"><p className="section-kicker">Follow the Celebration</p><div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">{[[Instagram,"Instagram"],[Facebook,"Facebook"],[Youtube,"YouTube"],[Linkedin,"LinkedIn"]].map(([Icon,label]) => { const SocialIcon = Icon as ElementType; return <button key={label as string} onClick={() => placeholder(label as string)} className="social-card"><SocialIcon/><span>{label as string}</span><small>Coming soon</small></button>})}</div></div></section>

      <section id="contact" className="section-pad bg-background"><div className="mx-auto max-w-7xl px-5 md:px-8"><SectionHeading eyebrow="Stay Connected" title="Important contacts" intro="For event information, send us a message on any of the official WhatsApp numbers below."/>
        <div className="grid gap-4 md:grid-cols-3">{event.whatsapp.map((number, i) => <a key={number} href={`https://wa.me/${number}?text=${encodeURIComponent("Jai Hind! I would like information about Jotana Amrut Mahotsav 2026.")}`} target="_blank" rel="noreferrer" className="contact-card"><span className="grid h-11 w-11 place-items-center rounded-full bg-success-soft text-success"><MessageCircle/></span><div><small>Event WhatsApp {i + 1}</small><strong>+91 {number.slice(2, 7)} {number.slice(7)}</strong></div><ChevronRight className="ml-auto text-muted-foreground"/></a>)}</div>
        <div className="mt-8 grid gap-5 lg:grid-cols-2"><div className="map-placeholder"><div className="relative z-10 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-maroon text-maroon-foreground"><MapPin/></span><h3 className="mt-4 font-display text-2xl font-semibold">Jotana Campus</h3><p className="mt-2 text-sm text-muted-foreground">Verified map location will be connected for the final website.</p><PlaceholderButton label="Get Directions" icon={MapPin} className="mt-5"/></div></div><div className="rounded-md border border-border bg-card p-6 shadow-soft"><Download className="text-maroon"/><h3 className="mt-4 font-display text-2xl font-semibold">Event Downloads</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Invitation, programme, alumni information and development notes will be available here.</p><div className="mt-5 space-y-2">{["Official Invitation","Programme Schedule","Development Vision"].map(x => <button key={x} onClick={() => placeholder(x)} className="flex w-full items-center justify-between rounded-md border border-border px-4 py-3 text-left text-sm font-medium hover:bg-muted"><span>{x}</span><Download className="h-4 w-4 text-muted-foreground"/></button>)}</div></div></div>
      </div></section>

      <section className="bg-navy py-16 text-navy-foreground md:py-24"><div className="mx-auto max-w-4xl px-5 text-center md:px-8"><Share2 className="mx-auto h-9 w-9 text-gold"/><p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-gold">Bring the Jotana family together</p><h2 className="mt-4 font-display text-4xl font-semibold md:text-6xl">Share Jotana Amrut Mahotsav</h2><p className="mx-auto mt-5 max-w-2xl leading-7 text-navy-muted">Send this digital hub to alumni, teachers, family and friends across the world.</p><Button size="lg" className="mt-8 h-12 bg-gold px-8 text-gold-foreground hover:bg-gold/90" onClick={() => void sharePage()}><Share2/> Share Now</Button></div></section>

      <section className="section-pad bg-surface-warm"><div className="mx-auto grid max-w-5xl items-center gap-10 px-5 md:grid-cols-[1fr_auto] md:px-8"><div><p className="section-kicker">Always one scan away</p><h2 className="font-display text-4xl font-semibold md:text-5xl">Scan to Open Digital Hub</h2><p className="mt-4 max-w-xl leading-7 text-muted-foreground">This QR code uses the current page address, so it will open the live digital hub after deployment.</p><Button onClick={() => void copyLink()} className="mt-6"><Copy/> Copy Link</Button></div><div className="qr-frame"><QRCodeSVG value={pageUrl} size={190} bgColor="transparent" fgColor="currentColor" level="H"/><p className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground"><Check className="h-4 w-4 text-success"/> Dynamic page link</p></div></div></section>

      <footer className="bg-footer px-5 py-12 text-footer-foreground"><div className="mx-auto max-w-7xl"><div className="grid gap-8 border-b border-footer-foreground/10 pb-9 md:grid-cols-[1fr_auto]"><div><p className="font-gujarati text-2xl font-bold text-gold">{event.gujaratiTitle}</p><p className="mt-2 text-sm text-footer-muted">Organised by {event.organiser}</p></div><div className="text-left md:text-right"><p className="font-display text-xl">{event.dates}</p><p className="mt-1 text-sm text-footer-muted">Jotana, Gujarat</p></div></div><div className="flex flex-col gap-3 pt-6 text-xs text-footer-muted md:flex-row md:items-center md:justify-between"><p>© 2026 Shri Jotana Kelavani Mandal. Demo for trustee review.</p><p>1952–2027 • 75 years of educational legacy</p></div></div></footer>
      <QuickActions />
    </main>
  );
}

export default EventHub;
