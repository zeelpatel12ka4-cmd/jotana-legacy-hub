import { useEffect, useRef, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, GraduationCap, HeartHandshake, Lightbulb, MessageCircle, School, Sparkles, Sprout, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { event, institutionFamily, supportInquiry, supportProjects, supportStoryMoments } from "@/lib/event-content";
import { homeContent } from "@/lib/event-content";
const reunionImage = event.heroImage;

const canonicalUrl = "https://jotana-amrut-mahotsav-2026.lovable.app/support";
const contributionAmounts = ["₹501", "₹1,001", "₹5,001", "₹11,000", "₹25,000", "₹51,000", "₹1,00,000", "Other Amount"];
const memoryIcons = [BookOpen, GraduationCap, Users, Sprout];

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "શ્રી જોટાણા કેળવણી મંડળ | વિકાસ સંકલ્પો" },
      { name: "description", content: "શ્રી જોટાણા કેળવણી મંડળની 75 વર્ષની શૈક્ષણિક સેવા પછી તેની સંસ્થાઓના ભવિષ્યને મજબૂત બનાવતા વિકાસ સંકલ્પો." },
      { property: "og:title", content: "શ્રી જોટાણા કેળવણી મંડળ | વિકાસ સંકલ્પો" },
      { property: "og:description", content: "શ્રી જોટાણા કેળવણી મંડળની 75 વર્ષની શૈક્ષણિક સેવા પછી તેની સંસ્થાઓના ભવિષ્યને મજબૂત બનાવતા વિકાસ સંકલ્પો." },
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
  const amountInquiry = new URL(supportInquiry.href);
  const amountMessage = selectedAmount === "Other Amount"
    ? "હું મારી અનુકૂળતા મુજબ સહયોગ આપવા ઇચ્છું છું. કૃપા કરીને મને રકમ શેર કરવા જણાવશો."
    : `મારી સૂચિત સહયોગ રકમ: ${selectedAmount}.`;
  amountInquiry.searchParams.set("text", `${amountInquiry.searchParams.get("text") ?? ""}\n${amountMessage}`);

  return (
    <main className="overflow-x-hidden bg-background font-gujarati">
      <section className="relative isolate flex min-h-[720px] items-end overflow-hidden bg-maroon text-maroon-foreground md:min-h-[820px] md:items-center">
        <img src={event.heroImage} width={1920} height={1280} fetchPriority="high" alt={homeContent.photoCaption} className="absolute inset-0 -z-20 h-full w-full object-cover object-[62%_center]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-maroon via-maroon/80 to-maroon/20 md:bg-gradient-to-r md:from-maroon md:via-maroon/75 md:to-maroon/5" />
        <div className="absolute inset-x-0 top-0 z-10 border-b border-maroon-foreground/15 bg-maroon/15 backdrop-blur-sm"><div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 md:px-8"><Link to="/" className="flex items-center gap-2 text-sm font-bold text-maroon-foreground transition-colors hover:text-gold"><ArrowLeft className="h-4 w-4" /> મુખ્ય હબ</Link><span className="font-sans text-[10px] font-bold tracking-[0.16em] text-gold">1952 — 2027</span></div></div>
        <div aria-hidden="true" className="absolute -right-4 top-20 font-display text-[12rem] leading-none text-gold/15 md:right-[8vw] md:top-24 md:text-[22rem]">75</div>
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 pt-28 md:px-8 md:py-32"><div className="max-w-3xl"><p className="font-sans text-xs font-extrabold tracking-[0.18em] text-gold">JOTANA AMRUT MAHOTSAV 2026</p><h1 className="mt-5 text-4xl font-bold leading-[1.28] md:text-6xl">શ્રી જોટાણા કેળવણી મંડળના વિકાસ સંકલ્પો</h1><div className="mt-7 h-px w-20 bg-gold" /><p className="mt-7 max-w-2xl text-base leading-8 text-maroon-foreground/90 md:text-lg">75 વર્ષની શૈક્ષણિક સેવા પછી હવે ટ્રસ્ટની સંસ્થાઓને વધુ મજબૂત બનાવીને આવતી પેઢી માટે શિક્ષણનું ભવિષ્ય બનાવવાનો સમય છે.</p><Button asChild size="lg" variant="outline" className="mt-8 min-h-13 border-maroon-foreground/40 bg-maroon/20 text-maroon-foreground hover:bg-maroon-foreground/10 hover:text-maroon-foreground"><a href="#story">આપણી કહાની <ArrowDown /></a></Button></div></div>
      </section>

      <section id="story" className="section-pad scroll-mt-4 bg-surface-warm"><div className="mx-auto max-w-7xl px-5 md:px-8"><Reveal><p className="section-kicker">MEMORIES THAT SHAPE TOMORROW</p><h2 className="max-w-4xl text-3xl font-bold leading-[1.35] md:text-5xl">આપણા શૈક્ષણિક પરિવાર સાથે આપણી પણ એક કહાની છે…</h2><p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground">વર્ગખંડ, શિક્ષકો, મિત્રો અને મહાવીર છાત્રાલયમાં વિદ્યાર્થી નિવાસ સાથે જોડાયેલી કેટલીક યાદો જીવનભર આપણાં સાથે ચાલે છે.</p></Reveal><div className="mt-12 grid gap-y-12 md:grid-cols-2 md:gap-x-8 lg:gap-x-16">{supportStoryMoments.map((moment, index) => { const Icon = memoryIcons[index] ?? Sparkles; return <Reveal key={moment.title} className={index % 2 ? "md:mt-20" : ""}><figure><div className="relative aspect-[4/5] overflow-hidden bg-maroon md:aspect-[4/3]"><img src={moment.image} loading="lazy" width={1600} height={1100} alt={homeContent.proposalPhotoNotice} className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.02]" /><div className="absolute inset-0 bg-gradient-to-t from-maroon/75 via-transparent to-transparent" /><span className="absolute bottom-4 left-4 grid h-11 w-11 place-items-center rounded-full border border-gold/45 bg-maroon/75 text-gold backdrop-blur-sm"><Icon className="h-5 w-5" /></span></div><figcaption className="border-l border-gold pl-5 pt-5"><small className="font-sans text-[10px] font-bold tracking-[0.14em] text-gold-dark">MEMORY 0{index + 1}</small><h3 className="mt-2 text-2xl font-bold">{moment.title}</h3><p className="mt-2 text-base leading-7 text-muted-foreground">{moment.copy}</p></figcaption></figure></Reveal>; })}</div><Reveal className="mt-16 max-w-3xl border-t border-gold/50 pt-8 md:mt-24"><p className="text-2xl font-bold md:text-3xl">આ યાદો માત્ર ભૂતકાળ નથી.</p><p className="mt-3 text-lg leading-8 text-muted-foreground">આ જ યાદોથી આપણે શૈક્ષણિક પરિવારનું આવતીકાલ વધુ મજબૂત બનાવી શકીએ છીએ.</p></Reveal></div></section>

      <section className="relative isolate overflow-hidden bg-navy py-24 text-navy-foreground md:py-36"><div aria-hidden="true" className="absolute inset-y-0 right-0 flex items-center font-display text-[16rem] leading-none text-gold/5 md:text-[28rem]">75</div><Reveal className="relative mx-auto max-w-5xl px-5 md:px-8"><div className="h-px w-20 bg-gold" /><h2 className="mt-8 max-w-4xl text-4xl font-bold leading-[1.3] md:text-6xl">આ વારસો અહીં અટકવો જોઈએ નહીં.</h2><p className="mt-7 max-w-3xl text-lg leading-8 text-navy-muted">શ્રી જોટાણા કેળવણી મંડળની 75 વર્ષની શૈક્ષણિક સેવા પછી હવે તેની સંસ્થાઓ માટે નવી તકો, નવી સુવિધાઓ અને નવી દિશાઓ ઊભી કરવાનો સમય છે.</p><p className="mt-4 text-lg font-bold text-gold-light">હવે આગળનું પાનું લખવાનું છે.</p></Reveal></section>

      <section id="projects" className="section-pad scroll-mt-4 bg-background"><div className="mx-auto max-w-7xl px-5 md:px-8"><Reveal><p className="section-kicker">THE NEXT CHAPTERS</p><h2 className="max-w-4xl text-3xl font-bold leading-[1.35] md:text-5xl">શ્રી જોટાણા કેળવણી મંડળના વિકાસ સંકલ્પો</h2><p className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground">આ પ્રસ્તાવિત પહેલોની સત્તાવાર મંજૂરી અને વિગતો ઉપલબ્ધ થયા પછી માહિતી અપડેટ કરવામાં આવશે.</p><div className="mt-8 border-l-2 border-gold pl-5"><h3 className="text-2xl font-bold text-maroon">શ્રી રામ સર્વ વિદ્યાલય — 75 વર્ષના શૈક્ષણિક વારસાની મહત્વપૂર્ણ કડી</h3><p className="mt-2 leading-7 text-muted-foreground">ટ્રસ્ટની સૌથી જૂની શૈક્ષણિક સંસ્થા તરીકે શ્રી રામ સર્વ વિદ્યાલયને વર્તમાન વિકાસ અને સહયોગની કહાનીમાં વિશેષ સ્થાન આપવામાં આવ્યું છે.</p></div></Reveal><div className="mt-14 divide-y divide-gold/30 md:mt-20">{supportProjects.map((project, index) => <Reveal key={project.title}><article className="grid gap-7 py-12 first:pt-0 md:grid-cols-2 md:items-center md:gap-14 md:py-20"><div className={`relative aspect-[4/3] overflow-hidden bg-maroon ${index % 2 ? "md:order-2" : ""}`}><img src={project.image} loading="lazy" width={1600} height={1000} alt={homeContent.proposalPhotoNotice} className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.025]" /><div className="absolute inset-0 bg-gradient-to-t from-maroon/65 via-transparent to-transparent" /><span className="absolute bottom-4 left-5 font-display text-6xl text-gold">0{index + 1}</span><small className="absolute bottom-4 right-4 max-w-[65%] text-right text-xs leading-5 font-bold text-maroon-foreground">{homeContent.proposalPhotoNotice}</small></div><div className={index % 2 ? "md:order-1" : ""}><p className="flex items-center gap-2 font-sans text-[10px] font-bold tracking-[0.14em] text-gold-dark"><Sprout className="h-4 w-4" /> {project.institution}</p><h3 className="mt-4 text-3xl font-bold leading-[1.35] md:text-4xl">{project.title}</h3><p className="mt-3 text-sm font-bold leading-6 text-maroon">{project.subtitle}</p><blockquote className="mt-7 border-l border-gold pl-5 text-xl font-bold leading-8 text-foreground">{project.humanLine}</blockquote><p className="mt-6 text-base leading-8 text-muted-foreground">{project.description}</p>{project.highlight ? <p className="mt-6 inline-flex items-center gap-2 border-y border-gold/40 py-3 text-sm font-bold text-maroon"><School className="h-4 w-4" /> {project.highlight}</p> : null}</div></article></Reveal>)}</div><Reveal className="mt-14 border-t border-gold/40 pt-10"><h3 className="text-2xl font-bold">શ્રી જોટાણા કેળવણી મંડળની અન્ય સંસ્થાઓ</h3><div className="mt-5 grid gap-4 sm:grid-cols-2">{institutionFamily.slice(1).map((institution) => <div key={institution.name} className="border-b border-border pb-4"><strong className="block text-base text-foreground">{institution.name}</strong><span className="mt-1 block text-sm leading-6 text-muted-foreground">{institution.note}</span></div>)}</div><p className="mt-5 text-sm leading-6 text-muted-foreground">આ યાદી શૈક્ષણિક પરિવારનો પરિચય આપે છે; અહીં કોઈ નવી યોજના અથવા પૂર્ણતાનો દાવો કરવામાં આવ્યો નથી.</p></Reveal></div></section>

      <section className="bg-surface-warm py-20 text-center md:py-28"><Reveal className="mx-auto max-w-4xl px-5 md:px-8"><Sprout className="mx-auto h-8 w-8 text-gold-dark" /><h2 className="mt-6 text-3xl font-bold md:text-5xl">આમાંથી કઈ સફરમાં તમે જોડાશો?</h2><p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">આપનો સહયોગ શ્રી જોટાણા કેળવણી મંડળની શૈક્ષણિક સંસ્થાઓમાં આવતી પેઢી માટે નવી તક ઊભી કરવાનો હિસ્સો બની શકે છે.</p><a href={supportInquiry.href} target="_blank" rel="noreferrer" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-maroon underline decoration-gold underline-offset-8"><MessageCircle className="h-4 w-4" /> ચોક્કસ વિકાસ સંકલ્પ વિશે વાત કરો</a></Reveal></section>

      <section id="contribution" className="section-pad scroll-mt-4 bg-maroon text-maroon-foreground"><div className="mx-auto max-w-4xl px-5 md:px-8"><Reveal><div className="text-center"><HeartHandshake className="mx-auto h-9 w-9 text-gold" /><p className="mt-5 font-sans text-xs font-bold tracking-[0.16em] text-gold">CARRY THE LEGACY FORWARD</p><h2 className="mt-4 text-4xl font-bold md:text-5xl">75 વર્ષના શૈક્ષણિક વારસામાં તમારો સહયોગ</h2><p className="mt-5 text-lg leading-8 text-maroon-muted">શ્રી જોટાણા કેળવણી મંડળના વિવિધ શૈક્ષણિક વિકાસ સંકલ્પોમાં સહયોગ — જેમાં શ્રી રામ સર્વ વિદ્યાલય મુખ્ય કેન્દ્ર છે.</p></div></Reveal><Reveal className="mt-12 border-y border-gold/35 py-8"><div className="grid gap-8 md:grid-cols-2"><div className="min-w-0 text-center"><Button asChild size="lg" className="min-h-13 max-w-full whitespace-normal bg-gold text-gold-foreground hover:bg-gold/90"><a href="https://jotana-amrut-mahotsav-2026.lovable.app" target="_blank" rel="noopener noreferrer">મુખ્ય વેબસાઇટ જુઓ <ArrowRight /></a></Button><p className="mt-3 text-sm leading-7 text-maroon-muted">જોટાણા અમૃત મહોત્સવ 2026ની મુખ્ય વેબસાઇટ જુઓ</p></div><div className="min-w-0 text-center"><Button asChild size="lg" variant="outline" className="min-h-13 max-w-full whitespace-normal border-gold/35 bg-maroon/20 text-maroon-foreground hover:bg-maroon-foreground/10 hover:text-maroon-foreground"><a href="#personal-contribution">મારી ક્ષમતા મુજબ સહયોગ આપું <ArrowDown /></a></Button><p className="mt-3 text-sm leading-7 text-maroon-muted">તમારી અનુકૂળતા મુજબ સહયોગ અંગે વાત કરો</p></div></div><div id="personal-contribution" className="mt-10 scroll-mt-5 border-t border-gold/35 pt-8"><p className="text-center text-sm font-bold text-maroon-foreground">સૂચિત સહયોગ રકમ</p><div className="mx-auto mt-6 flex max-w-3xl flex-wrap justify-center gap-3">{contributionAmounts.map((amount) => <Button key={amount} type="button" variant="outline" className={`min-h-12 border-gold/35 px-5 ${selectedAmount === amount ? "bg-gold text-gold-foreground hover:bg-gold/90 hover:text-gold-foreground" : "bg-maroon/20 text-maroon-foreground hover:bg-maroon-foreground/10 hover:text-maroon-foreground"}`} onClick={() => setSelectedAmount(amount)} aria-pressed={selectedAmount === amount}>{amount}</Button>)}</div><Button asChild size="lg" className="mx-auto mt-8 flex min-h-13 bg-gold text-gold-foreground hover:bg-gold/90"><a href={amountInquiry.toString()} target="_blank" rel="noreferrer"><MessageCircle className="h-5 w-5" /> {supportInquiry.cta}</a></Button><p className="mx-auto mt-6 max-w-2xl text-center text-sm leading-7 text-maroon-muted">આ સૂચિત સહયોગ રકમો છે; તે કોઈ ચોક્કસ પ્રોજેક્ટની અધિકૃત કિંમત નથી. અધિકૃત સહયોગ લિંક અને વિગતો સત્તાવાર જાહેરાત પછી ઉપલબ્ધ થશે.</p></div></Reveal></div></section>

      <section className="relative isolate min-h-[680px] overflow-hidden bg-maroon text-maroon-foreground"><img src={reunionImage} loading="lazy" width={1600} height={1100} alt={homeContent.photoCaption} className="absolute inset-0 -z-20 h-full w-full object-cover" /><div className="absolute inset-0 -z-10 bg-gradient-to-t from-maroon via-maroon/80 to-maroon/20 md:bg-gradient-to-r md:from-maroon md:via-maroon/75 md:to-maroon/10" /><div className="mx-auto flex min-h-[680px] max-w-7xl items-center px-5 py-20 md:px-8"><Reveal className="max-w-3xl"><Lightbulb className="h-9 w-9 text-gold" /><p className="mt-7 text-xl leading-9 text-maroon-muted md:text-2xl md:leading-10">શ્રી જોટાણા કેળવણી મંડળની 75 વર્ષની શૈક્ષણિક યાત્રા અનેક પેઢીઓની યાદો અને સપનાઓ સાથે અહીં સુધી પહોંચી છે.</p><p className="mt-5 text-xl leading-9 text-maroon-foreground md:text-2xl md:leading-10">હવે આવતી પેઢી માટે આ વારસાને આગળ લઈ જવાની જવાબદારી આપણી છે.</p><h2 className="mt-10 text-4xl font-bold md:text-6xl">વારસો આગળ વધારીએ.</h2><Button asChild size="lg" className="mt-8 bg-gold text-gold-foreground hover:bg-gold/90"><a href={supportInquiry.href} target="_blank" rel="noreferrer"><MessageCircle className="h-5 w-5" /> {supportInquiry.cta}</a></Button><p className="mt-5 text-xs text-maroon-muted">{homeContent.photoCaption}</p></Reveal></div></section>

      <footer className="bg-footer px-5 py-10 text-center text-footer-foreground"><p className="text-xl font-bold text-gold">{event.gujaratiTitle}</p><p className="mt-2 text-sm text-footer-muted">{event.years.replace("–", " — ")} • {event.dates}</p><Link to="/connect" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-footer-foreground hover:text-gold">ONE QR • EVERYTHING JOTANA <ArrowRight className="h-4 w-4" /></Link></footer>
    </main>
  );
}