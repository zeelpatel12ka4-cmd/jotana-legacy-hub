import { useEffect, useRef, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Circle,
  Clock3,
  HeartHandshake,
  MessageCircle,
  ShieldCheck,
  Sprout,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { event, supportProjects, supportStoryMoments } from "@/lib/event-content";
import { PAYMENT_LINK } from "@/lib/support-config";
import reunionImage from "@/assets/alumni-reunion.jpg";

const canonicalUrl = "https://jotana-amrut-mahotsav-2026.lovable.app/support";
const contributionAmounts = ["₹501", "₹1,001", "₹5,001", "₹11,000", "₹25,000", "₹51,000", "₹1,00,000", "Other Amount"];

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "જોટાણા અમૃત મહોત્સવ 2026 | Future Development & Support" },
      { name: "description", content: "જોટાણાની 75 વર્ષની શૈક્ષણિક યાત્રા પછી આવતી પેઢી માટેના વિકાસ સંકલ્પો સાથે જોડાઓ." },
      { property: "og:title", content: "જોટાણા અમૃત મહોત્સવ 2026 | Future Development & Support" },
      { property: "og:description", content: "જોટાણાની 75 વર્ષની શૈક્ષણિક યાત્રા પછી આવતી પેઢી માટેના વિકાસ સંકલ્પો સાથે જોડાઓ." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonicalUrl },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: canonicalUrl }],
  }),
  component: SupportPage,
});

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
    }, { threshold: 0.08 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={`${visible ? "reveal-visible" : "reveal-pending"} ${className}`}>{children}</div>;
}

function SupportPage() {
  const [selectedAmount, setSelectedAmount] = useState(contributionAmounts[1]);

  const openContribution = () => {
    if (PAYMENT_LINK === "PASTE_FINAL_PAYMENT_LINK_HERE") {
      toast("અધિકૃત સહયોગ લિંક ટૂંક સમયમાં ઉપલબ્ધ થશે");
      return;
    }
    window.open(PAYMENT_LINK, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="overflow-x-hidden bg-background pb-24 font-gujarati md:pb-0">
      <section className="relative isolate flex min-h-[760px] items-end overflow-hidden bg-maroon text-maroon-foreground md:min-h-[820px] md:items-center">
        <img src={event.heroImage} width={1920} height={1280} alt="જોટાણાના શૈક્ષણિક સમુદાયનું પ્રતીકાત્મક દૃશ્ય" className="absolute inset-0 -z-20 h-full w-full object-cover object-[62%_center]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-maroon via-maroon/90 to-hero/35 md:bg-gradient-to-r md:from-maroon md:via-maroon/90 md:to-maroon/20" />
        <div className="absolute inset-x-0 top-0 z-10 border-b border-maroon-foreground/15 bg-maroon/25 backdrop-blur-md">
          <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 md:px-8">
            <Link to="/" className="flex items-center gap-2 text-sm font-bold text-maroon-foreground transition-colors hover:text-gold"><ArrowLeft className="h-4 w-4" /> મુખ્ય હબ</Link>
            <span className="rounded-full border border-gold/40 bg-maroon-foreground/10 px-3 py-1 text-[9px] font-bold tracking-[0.14em] text-gold">PROPOSED / DEMO</span>
          </div>
        </div>
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 pt-28 md:px-8 md:py-32">
          <div className="max-w-3xl">
            <p className="text-xs font-extrabold tracking-[0.18em] text-gold">JOTANA AMRUT MAHOTSAV 2026</p>
            <h1 className="mt-5 text-4xl font-bold leading-[1.28] md:text-6xl">આવતીકાલનું જોટાણા — આજે સાથે મળીને બનાવીએ</h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-maroon-foreground/90 md:text-lg">75 વર્ષની શૈક્ષણિક યાત્રા આપણું ગૌરવ છે. અને હવે આ વારસાને વધુ સશક્ત, આધુનિક અને ઉજ્જવળ ભવિષ્ય તરફ લઈ જવાનો સમય છે.</p>
            <p className="mt-3 max-w-2xl text-base leading-8 text-maroon-muted md:text-lg">આપનો સહયોગ કોઈ એક પ્રોજેક્ટ પૂરતો નથી — તે આવતી પેઢીના વિદ્યાર્થીઓ માટે નવી તક ઊભી કરવામાં એક નાનો પરંતુ મહત્વપૂર્ણ હિસ્સો બની શકે છે.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="min-h-13 bg-gold text-gold-foreground hover:bg-gold/90"><a href="#contribution">❤️ હું જોટાણાના ભવિષ્ય સાથે જોડાવા માંગુ છું</a></Button>
              <Button asChild size="lg" variant="outline" className="min-h-13 border-maroon-foreground/30 bg-maroon/20 text-maroon-foreground hover:bg-maroon-foreground/10 hover:text-maroon-foreground"><a href="#projects">વિકાસ પ્રોજેક્ટ્સ જુઓ <ArrowDown /></a></Button>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-surface-warm">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Reveal><p className="section-kicker">MEMORIES THAT SHAPE TOMORROW</p><h2 className="max-w-3xl text-3xl font-bold leading-[1.35] md:text-5xl">જોટાણા સાથે આપણી પણ એક કહાની છે…</h2></Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {supportStoryMoments.map((moment) => <Reveal key={moment.title}><article className="group relative min-h-[330px] overflow-hidden rounded-md bg-maroon text-maroon-foreground shadow-soft"><img src={moment.image} loading="lazy" width={1600} height={1100} alt={`${moment.title}નું પ્રતીકાત્મક દૃશ્ય`} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" /><div className="absolute inset-0 bg-gradient-to-t from-maroon via-maroon/35 to-transparent" /><div className="absolute inset-x-0 bottom-0 p-5"><small className="text-[10px] font-bold text-gold">પ્રતીકાત્મક દૃશ્ય</small><h3 className="mt-2 text-xl font-bold">{moment.title}</h3><p className="mt-2 text-sm leading-6 text-maroon-muted">{moment.copy}</p></div></article></Reveal>)}
          </div>
          <Reveal className="mt-10 border-l-2 border-gold pl-5 md:pl-8"><p className="text-xl font-bold md:text-2xl">આ યાદો માત્ર ભૂતકાળ નથી.</p><p className="mt-2 text-lg leading-8 text-muted-foreground">આ જ યાદોથી આપણે આવતીકાલનું જોટાણા બનાવી શકીએ છીએ.</p><Button asChild variant="outline" className="mt-5"><a href="#support-paths">મારી પણ જોટાણા સાથેની કહાની છે <ArrowDown /></a></Button></Reveal>
        </div>
      </section>

      <section className="bg-navy py-16 text-navy-foreground md:py-24">
        <Reveal className="mx-auto max-w-5xl px-5 text-center md:px-8"><Sprout className="mx-auto h-9 w-9 text-gold" /><h2 className="mt-5 text-3xl font-bold md:text-5xl">હવે આગળનું પાનું લખવાનું છે.</h2><p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-navy-muted md:text-lg">જોટાણાની 75 વર્ષની યાત્રા પછી હવે આવતી પેઢી માટે નવી તકો, નવી સુવિધાઓ અને નવી દિશાઓ ઊભી કરવાનો સમય છે.</p><p className="mt-3 text-lg font-bold text-gold-light">આ ભવિષ્યના કેટલાક વિકાસ સંકલ્પો સાથે તમે પણ જોડાઈ શકો છો.</p></Reveal>
      </section>

      <section id="projects" className="section-pad scroll-mt-4 bg-background">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Reveal><p className="section-kicker">FUTURE DEVELOPMENT</p><h2 className="max-w-4xl text-3xl font-bold leading-[1.35] md:text-5xl">આવતીકાલના જોટાણા માટેના વિકાસ સંકલ્પો</h2><p className="mt-5 max-w-3xl text-base leading-7 text-muted-foreground md:text-lg">આ પ્રોજેક્ટ્સમાં કેટલીક પહેલ પ્રસ્તાવિત છે. સત્તાવાર મંજૂરી અને વિગતો ઉપલબ્ધ થયા પછી માહિતી અપડેટ કરવામાં આવશે.</p></Reveal>
          <div className="mt-12 space-y-7 md:mt-16">
            {supportProjects.map((project, index) => <Reveal key={project.title}><article className={`grid overflow-hidden rounded-md border border-border bg-card shadow-soft lg:grid-cols-2 ${index % 2 ? "lg:[&>div:first-child]:order-2" : ""}`}>
              <div className="relative min-h-[290px] overflow-hidden md:min-h-[420px]"><img src={project.image} loading="lazy" width={1600} height={1000} alt={`${project.title} — પ્રતીકાત્મક દૃશ્ય`} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]" /><div className="absolute inset-0 bg-gradient-to-t from-hero/90 via-transparent to-transparent" /><div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5"><span className="font-display text-5xl text-gold">0{index + 1}</span><span className="rounded-full border border-gold/35 bg-hero/80 px-3 py-1 text-[10px] font-bold text-gold backdrop-blur-md">પ્રતીકાત્મક દૃશ્ય</span></div></div>
              <div className="flex flex-col justify-center p-6 md:p-10"><p className="text-xs font-bold text-success">🌱 પ્રસ્તાવિત વિકાસ સંકલ્પ</p><h3 className="mt-3 text-2xl font-bold leading-9 md:text-3xl">{project.title}</h3><p className="mt-3 text-sm font-bold leading-6 text-gold-dark">{project.subtitle}</p><p className="mt-5 text-base leading-7 text-muted-foreground">{project.description}</p>{project.highlight ? <strong className="mt-5 border-l-2 border-gold pl-4 text-lg text-maroon">{project.highlight}</strong> : null}<p className="mt-7 flex items-center gap-2 text-sm font-bold text-maroon"><ArrowRight className="h-4 w-4" /> વિગતો જુઓ</p></div>
            </article></Reveal>)}
          </div>
        </div>
      </section>

      <section id="support-paths" className="section-pad scroll-mt-4 bg-surface-warm">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <Reveal><div className="text-center"><p className="section-kicker">CHOOSE YOUR PATH</p><h2 className="text-3xl font-bold md:text-5xl">તમે કેવી રીતે જોડાવા માંગો છો?</h2></div></Reveal>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <Reveal><article className="flex min-h-[300px] flex-col border border-border bg-card p-6 shadow-soft md:p-8"><Building2 className="h-9 w-9 text-maroon" /><h3 className="mt-8 text-2xl font-bold">🏛️ મોટા વિકાસ પ્રોજેક્ટમાં સહયોગ</h3><p className="mt-3 leading-7 text-muted-foreground">કોઈ ચોક્કસ વિકાસ સંકલ્પ સાથે મોટા પાયે જોડાવા માંગો છો?</p><Button asChild className="mt-auto self-start"><a href={`https://wa.me/${event.primaryWhatsapp}`} target="_blank" rel="noreferrer"><MessageCircle /> વિગતો માટે સંપર્ક કરો</a></Button></article></Reveal>
            <Reveal><article className="flex min-h-[300px] flex-col border border-gold bg-maroon p-6 text-maroon-foreground shadow-action md:p-8"><Sprout className="h-9 w-9 text-gold" /><h3 className="mt-8 text-2xl font-bold">🌱 મારી ક્ષમતા મુજબ સહયોગ</h3><p className="mt-3 leading-7 text-maroon-muted">મોટી રકમ જરૂરી નથી. તમારી ભાવના અને ક્ષમતા મુજબનો સહયોગ પણ મહત્વનો છે.</p><Button asChild className="mt-auto self-start bg-gold text-gold-foreground hover:bg-gold/90"><a href="#contribution">હું મારી ક્ષમતા મુજબ સહયોગ આપીશ</a></Button></article></Reveal>
          </div>
        </div>
      </section>

      <section id="contribution" className="section-pad scroll-mt-4 bg-background">
        <div className="mx-auto max-w-4xl px-5 md:px-8">
          <Reveal><div className="text-center"><HeartHandshake className="mx-auto h-10 w-10 text-maroon" /><h2 className="mt-5 text-4xl font-bold md:text-5xl">મારો સહયોગ</h2><p className="mt-4 text-xl font-bold text-gold-dark">સહયોગની કિંમત માત્ર રકમમાં નથી. ભાવનામાં છે.</p></div></Reveal>
          <Reveal className="mt-10 rounded-md border border-gold/60 bg-surface-warm p-5 shadow-soft md:p-8"><p className="text-sm font-bold text-foreground">સૂચિત સહયોગ રકમ</p><div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">{contributionAmounts.map((amount) => <Button key={amount} type="button" variant={selectedAmount === amount ? "default" : "outline"} className="min-h-13" onClick={() => setSelectedAmount(amount)} aria-pressed={selectedAmount === amount}>{amount}</Button>)}</div><Button size="lg" className="mt-6 w-full bg-maroon text-maroon-foreground hover:bg-maroon/90" onClick={openContribution}><HeartHandshake /> પસંદ કરેલ સહયોગ આગળ વધારો</Button><p className="mt-4 text-sm leading-6 text-muted-foreground">આ સૂચિત સહયોગ રકમો છે. કોઈ ચોક્કસ પ્રોજેક્ટ માટેના અધિકૃત સહયોગ વિકલ્પો સત્તાવાર મંજૂરી અને જાહેરાત મુજબ જ દર્શાવવામાં આવશે.</p><p className="mt-3 flex items-center gap-2 text-xs font-bold text-gold-dark"><Clock3 className="h-4 w-4 shrink-0" /> અધિકૃત સહયોગ લિંક ટૂંક સમયમાં ઉપલબ્ધ થશે.</p></Reveal>
        </div>
      </section>

      <section className="bg-navy py-16 text-navy-foreground md:py-24">
        <div className="mx-auto max-w-6xl px-5 md:px-8"><Reveal><div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr]"><div><ShieldCheck className="h-10 w-10 text-gold" /><h2 className="mt-5 text-3xl font-bold md:text-5xl">વિશ્વાસ સાથે સહયોગ</h2><p className="mt-5 leading-7 text-navy-muted">અમે દરેક પ્રોજેક્ટ અને સહયોગ સંબંધિત માહિતી સત્તાવાર પુષ્ટિ બાદ જ અપડેટ કરીશું.</p></div><div className="grid gap-3"><div className="flex items-center gap-3 border border-navy-foreground/10 bg-navy-foreground/5 p-4"><CheckCircle2 className="text-success" /><strong>સત્તાવાર રીતે પુષ્ટિ થયેલ</strong></div><div className="flex items-center gap-3 border border-gold/30 bg-navy-foreground/5 p-4"><Clock3 className="text-gold" /><strong>પ્રસ્તાવિત</strong></div><div className="flex items-center gap-3 border border-navy-foreground/10 bg-navy-foreground/5 p-4"><Circle className="text-navy-muted" /><strong>મંજૂરી / વિગતોની રાહમાં</strong></div><p className="mt-2 text-sm text-navy-muted">વિગતો સત્તાવાર પુષ્ટિ બાદ અપડેટ કરવામાં આવશે.</p></div></div></Reveal></div>
      </section>

      <section className="relative isolate min-h-[620px] overflow-hidden bg-maroon text-maroon-foreground">
        <img src={reunionImage} loading="lazy" width={1600} height={1100} alt="જોટાણા શિક્ષણ પરિવારની પ્રતીકાત્મક સમુદાય છબી" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-maroon via-maroon/90 to-maroon/35" />
        <div className="mx-auto flex min-h-[620px] max-w-7xl items-center px-5 py-16 md:px-8 md:py-24"><Reveal className="max-w-3xl"><p className="text-xs font-bold text-gold">OUR NEXT 75 YEARS</p><h2 className="mt-5 text-4xl font-bold leading-[1.3] md:text-6xl">75 વર્ષનો વારસો આપણો છે.</h2><p className="mt-3 text-2xl font-bold text-gold-light md:text-3xl">આવતા 75 વર્ષની જવાબદારી પણ આપણી છે.</p><p className="mt-6 max-w-2xl text-lg leading-8 text-maroon-muted">ચાલો, સાથે મળીને એવું જોટાણા બનાવીએ જ્યાં આવતી પેઢીના વિદ્યાર્થીઓને વધુ સારી તક, વધુ સારા સાધનો અને વધુ ઉજ્જવળ ભવિષ્ય મળે.</p><Button asChild size="lg" className="mt-8 bg-gold text-gold-foreground hover:bg-gold/90"><a href="#contribution">🌱 હું જોટાણાના ભવિષ્ય સાથે જોડાઉં છું</a></Button><p className="mt-4 text-xs text-maroon-muted">પ્રતીકાત્મક દૃશ્ય</p></Reveal></div>
      </section>

      <footer className="bg-footer px-5 py-10 text-center text-footer-foreground"><p className="text-xl font-bold text-gold">{event.gujaratiTitle}</p><p className="mt-2 text-sm text-footer-muted">{event.years.replace("–", " — ")} • {event.dates}</p><Link to="/connect" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-footer-foreground hover:text-gold">ONE QR • EVERYTHING JOTANA <ArrowRight className="h-4 w-4" /></Link></footer>

      <div className="fixed inset-x-3 bottom-[calc(.75rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-md md:hidden"><Button asChild size="lg" className="min-h-14 w-full bg-gold text-gold-foreground shadow-action hover:bg-gold/90"><a href="#contribution">🌱 જોટાણાના ભવિષ્યમાં સહયોગ</a></Button></div>
    </main>
  );
}