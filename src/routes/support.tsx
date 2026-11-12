import { useEffect, useRef, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, GraduationCap, HeartHandshake, Lightbulb, MessageCircle, School, Sparkles, Sprout, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { customInquiryHref, projectInquiryHref } from "@/lib/support-enquiry";
import { event, institutionFamily, memoryGallery, supportContent, supportInquiry, supportProjects, supportStoryMoments } from "@/lib/event-content";
import { donateContent, homeContent } from "@/lib/event-content";
const reunionImage = event.heroImage;

const canonicalUrl = "https://jotana-amrut-mahotsav-2026.lovable.app/support";


export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "અમૃત મહોત્સવ 2026 | વિકાસ સંકલ્પો | શ્રી જોટાણા કેળવણી મંડળ" },
      { name: "description", content: "શ્રી જોટાણા કેળવણી મંડળની શૈક્ષણિક સેવાના ૭૫મા વર્ષમાં તેની સંસ્થાઓના ભવિષ્યને મજબૂત બનાવતા વિકાસ સંકલ્પો." },
      { property: "og:title", content: "અમૃત મહોત્સવ 2026 | વિકાસ સંકલ્પો | શ્રી જોટાણા કેળવણી મંડળ" },
      { property: "og:description", content: "શ્રી જોટાણા કેળવણી મંડળની શૈક્ષણિક સેવાના ૭૫મા વર્ષમાં તેની સંસ્થાઓના ભવિષ્યને મજબૂત બનાવતા વિકાસ સંકલ્પો." },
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
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(supportContent.generalCategory);
  const [error, setError] = useState("");
  const amountRef = useRef<HTMLInputElement>(null);

  function scrollToProjects() {
    const section = document.getElementById("projects");
    if (!section) return;
    window.history.replaceState(null, "", "#projects");
    section.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
    section.focus({ preventScroll: true });
  }

  return (
    <main className="overflow-x-hidden bg-background font-gujarati">
      <section className="relative isolate flex min-h-[720px] items-end overflow-hidden bg-maroon text-maroon-foreground md:min-h-[820px] md:items-center">
        <img src={event.heroImage} width={1920} height={1280} fetchPriority="high" alt={homeContent.photoCaption} className="absolute inset-0 -z-20 h-full w-full object-cover object-[62%_center]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-maroon via-maroon/80 to-maroon/20 md:bg-gradient-to-r md:from-maroon md:via-maroon/75 md:to-maroon/5" />
        <div className="absolute inset-x-0 top-0 z-10 border-b border-maroon-foreground/15 bg-maroon/15 backdrop-blur-sm"><div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 md:px-8"><Link to="/" className="flex items-center gap-2 text-sm font-bold text-maroon-foreground transition-colors hover:text-gold"><ArrowLeft className="h-4 w-4" /> મુખ્ય હબ</Link><span className="font-sans text-[10px] font-bold tracking-[0.16em] text-gold">{event.anniversaryEnglish}</span></div></div>
        <div aria-hidden="true" className="absolute -right-4 top-20 font-display text-[12rem] leading-none text-gold/15 md:right-[8vw] md:top-24 md:text-[22rem]">75</div>
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 pt-28 md:px-8 md:py-32"><div className="max-w-3xl"><p className="font-sans text-xs font-extrabold tracking-[0.18em] text-gold">{event.organiser}</p><h1 className="mt-5 text-4xl font-bold leading-[1.28] md:text-6xl">{event.gujaratiTitle}</h1><p className="mt-3 text-xl font-bold leading-8 md:text-2xl">શ્રી જોટાણા કેળવણી મંડળના વિકાસ સંકલ્પો</p><div className="mt-7 h-px w-20 bg-gold" /><p className="mt-7 max-w-2xl text-base leading-8 text-maroon-foreground/90 md:text-lg">શૈક્ષણિક સેવાના ૭૫મા વર્ષમાં હવે ટ્રસ્ટની સંસ્થાઓને વધુ મજબૂત બનાવીને આવતી પેઢી માટે શિક્ષણનું ભવિષ્ય બનાવવાનો સમય છે.</p><Button asChild size="lg" variant="outline" className="mt-8 min-h-13 border-maroon-foreground/40 bg-maroon/20 text-maroon-foreground hover:bg-maroon-foreground/10 hover:text-maroon-foreground"><a href="#story">આપણી કહાની <ArrowDown /></a></Button></div></div>
      </section>

      <section id="story" className="section-pad scroll-mt-4 bg-surface-warm"><div className="mx-auto max-w-7xl px-5 md:px-8"><Reveal><p className="section-kicker">{memoryGallery.eyebrow}</p><h2 className="max-w-4xl text-3xl font-bold leading-[1.35] md:text-5xl">{memoryGallery.heading}</h2><p className="mt-5 text-xl font-bold leading-8 text-maroon md:text-2xl">{memoryGallery.subheading}</p><p className="mt-3 max-w-3xl text-base leading-8 text-muted-foreground">{memoryGallery.description}</p></Reveal><div className="mt-12 grid gap-y-12 md:grid-cols-2 md:gap-x-8 lg:gap-x-16">{supportStoryMoments.map((moment, index) => { return <Reveal key={moment.title} className={index % 2 ? "md:mt-20" : ""}><figure><div className="overflow-hidden bg-surface-warm"><img src={moment.image} loading="lazy" width={moment.width} height={moment.height} alt={moment.title} className="block h-auto w-full object-contain" /></div><figcaption className="border-l border-gold pl-5 pt-5"><small className="font-sans text-[10px] font-bold tracking-[0.14em] text-gold-dark">MEMORY 0{index + 1}</small><h3 className="mt-2 text-2xl font-bold">{moment.title}</h3><p className="mt-2 text-base leading-7 text-muted-foreground">{moment.copy}</p></figcaption></figure></Reveal>; })}</div><Reveal className="mt-16 max-w-3xl border-t border-gold/50 pt-8 md:mt-24"><p className="text-2xl font-bold leading-9 md:text-3xl">{memoryGallery.closingLine}</p></Reveal></div></section>

      <section className="relative isolate overflow-hidden bg-navy py-24 text-navy-foreground md:py-36"><div aria-hidden="true" className="absolute inset-y-0 right-0 flex items-center font-display text-[16rem] leading-none text-gold/5 md:text-[28rem]">75</div><Reveal className="relative mx-auto max-w-5xl px-5 md:px-8"><div className="h-px w-20 bg-gold" /><h2 className="mt-8 max-w-4xl text-4xl font-bold leading-[1.3] md:text-6xl">આ વારસો અહીં અટકવો જોઈએ નહીં.</h2><p className="mt-7 max-w-3xl text-lg leading-8 text-navy-muted">શ્રી જોટાણા કેળવણી મંડળની શૈક્ષણિક સેવાના ૭૫મા વર્ષમાં હવે તેની સંસ્થાઓ માટે નવી તકો, નવી સુવિધાઓ અને નવી દિશાઓ ઊભી કરવાનો સમય છે.</p><p className="mt-4 text-lg font-bold text-gold-light">હવે આગળનું પાનું લખવાનું છે.</p></Reveal></section>

      <section id="projects" aria-labelledby="projects-heading" tabIndex={-1} className="section-pad scroll-mt-24 bg-background focus-visible:outline-gold"><div className="mx-auto max-w-7xl px-5 md:px-8"><Reveal><p className="section-kicker">THE NEXT CHAPTERS</p><h2 id="projects-heading" className="max-w-4xl text-3xl font-bold leading-[1.35] md:text-5xl">શ્રી જોટાણા કેળવણી મંડળના વિકાસ સંકલ્પો</h2><p className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground">આ પ્રસ્તાવિત પહેલોની સત્તાવાર મંજૂરી અને વિગતો ઉપલબ્ધ થયા પછી માહિતી અપડેટ કરવામાં આવશે.</p><div className="mt-8 border-l-2 border-gold pl-5"><h3 className="text-2xl font-bold text-maroon">શ્રી રામ સર્વ વિદ્યાલય — ૭૫મા વર્ષના શૈક્ષણિક વારસાની મહત્વપૂર્ણ કડી</h3><p className="mt-2 leading-7 text-muted-foreground">ટ્રસ્ટની સૌથી જૂની શૈક્ષણિક સંસ્થા તરીકે શ્રી રામ સર્વ વિદ્યાલયને વર્તમાન વિકાસ અને સહયોગની કહાનીમાં વિશેષ સ્થાન આપવામાં આવ્યું છે.</p></div></Reveal><div className="mt-14 divide-y divide-gold/30 md:mt-20">{supportProjects.map((project, index) => <Reveal key={project.title}><article className={`grid gap-7 py-12 first:pt-0 md:items-center md:gap-14 md:py-20 ${project.image ? "md:grid-cols-2" : ""}`}>
        {project.image ? <figure className={index % 2 ? "md:order-2" : ""}><div className="aspect-[4/3] overflow-hidden bg-surface-warm p-2"><img src={project.image} loading="lazy" width={1600} height={1200} alt={`${project.institution} — ${supportContent.photoNotice}`} className="h-full w-full object-contain" /></div><figcaption className="mt-3 text-xs leading-6 text-muted-foreground">{supportContent.photoNotice}</figcaption></figure> : null}
        <div className={`min-w-0 ${project.image && index % 2 ? "md:order-1" : ""}`}><p className="flex items-center gap-2 text-xs font-bold leading-6 text-gold-dark"><Sprout className="h-4 w-4 shrink-0" /> {project.institution}</p><h3 className="mt-4 text-3xl font-bold leading-[1.35] md:text-4xl">{project.title}</h3><p className="mt-3 text-sm font-bold leading-6 text-maroon">{project.subtitle}</p><p className="mt-5 text-xl font-bold leading-8 text-maroon">{project.amountLabel}<span className="mt-1 block text-sm text-muted-foreground">{supportContent.pendingLabel}</span></p><blockquote className="mt-7 border-l border-gold pl-5 text-xl font-bold leading-8 text-foreground">{project.humanLine}</blockquote><p className="mt-6 text-base leading-8 text-muted-foreground">{project.description}</p>{project.highlight ? <p className="mt-6 inline-flex items-center gap-2 border-y border-gold/40 py-3 text-sm font-bold text-maroon"><School className="h-4 w-4" /> {project.highlight}</p> : null}
        {project.donors ? <div className="mt-7 border-t border-gold/40 pt-5"><h4 className="font-bold">{supportContent.donorHeading}</h4><dl className="mt-3 divide-y divide-border">{project.donors.map(donor => <div key={donor.label} className="py-3"><dt className="text-sm font-bold leading-6">{donor.label}</dt><dd className="text-sm leading-6 text-maroon">{donor.amountLabel} <span className="block text-xs text-muted-foreground">{supportContent.pendingLabel}</span></dd></div>)}</dl><p className="mt-3 text-xs leading-6 text-muted-foreground">{supportContent.donorNotice}</p></div> : null}
        <Button asChild size="lg" className="mt-7 min-h-13 bg-maroon text-maroon-foreground hover:bg-maroon/90"><a href={projectInquiryHref(project.title)} aria-label={`${supportContent.projectCta} — ${project.title}`} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-5 w-5" />{supportContent.projectCta}</a></Button></div>
      </article></Reveal>)}</div><Reveal className="mt-14 border-t border-gold/40 pt-10"><h3 className="text-2xl font-bold">શ્રી જોટાણા કેળવણી મંડળની અન્ય સંસ્થાઓ</h3><div className="mt-5 grid gap-4 sm:grid-cols-2">{institutionFamily.slice(1).map((institution) => <div key={institution.name} className="border-b border-border pb-4"><strong className="block text-base text-foreground">{institution.name}</strong><span className="mt-1 block text-sm leading-6 text-muted-foreground">{institution.note}</span></div>)}</div><p className="mt-5 text-sm leading-6 text-muted-foreground">આ યાદી શૈક્ષણિક પરિવારનો પરિચય આપે છે; અહીં કોઈ નવી યોજના અથવા પૂર્ણતાનો દાવો કરવામાં આવ્યો નથી.</p></Reveal></div></section>

      <section className="bg-surface-warm py-20 text-center md:py-28"><Reveal className="mx-auto max-w-4xl px-5 md:px-8"><Sprout className="mx-auto h-8 w-8 text-gold-dark" /><h2 className="mt-6 text-3xl font-bold md:text-5xl">આમાંથી કઈ સફરમાં તમે જોડાશો?</h2><p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">આપનો સહયોગ શ્રી જોટાણા કેળવણી મંડળની શૈક્ષણિક સંસ્થાઓમાં આવતી પેઢી માટે નવી તક ઊભી કરવાનો હિસ્સો બની શકે છે.</p><a href={supportInquiry.href} target="_blank" rel="noreferrer" className="mt-7 inline-flex min-h-12 items-center gap-2 text-sm font-bold text-maroon underline decoration-gold underline-offset-8"><MessageCircle className="h-4 w-4" /> ચોક્કસ વિકાસ સંકલ્પ વિશે વાત કરો</a></Reveal></section>

      <section id="contribution" className="section-pad scroll-mt-4 bg-maroon text-maroon-foreground"><div className="mx-auto max-w-4xl px-5 md:px-8"><Reveal><div className="text-center"><HeartHandshake className="mx-auto h-9 w-9 text-gold" /><p className="mt-5 font-sans text-xs font-bold tracking-[0.16em] text-gold">CARRY THE LEGACY FORWARD</p><h2 className="mt-4 text-4xl font-bold md:text-5xl">૭૫મા વર્ષના શૈક્ષણિક વારસામાં તમારો સહયોગ</h2><p className="mt-5 text-lg leading-8 text-maroon-muted">શ્રી જોટાણા કેળવણી મંડળના વિવિધ શૈક્ષણિક વિકાસ સંકલ્પોમાં સહયોગ — જેમાં શ્રી રામ સર્વ વિદ્યાલય મુખ્ય કેન્દ્ર છે.</p></div></Reveal><Reveal className="mt-12 border-y border-gold/35 py-8"><div className="grid gap-8 md:grid-cols-2"><div className="min-w-0 text-center"><Button asChild size="lg" className="min-h-13 max-w-full whitespace-normal bg-gold text-gold-foreground hover:bg-gold/90"><a href="#projects" onClick={(e) => { e.preventDefault(); scrollToProjects(); }}>{supportContent.projectsCta} <ArrowDown /></a></Button><p className="mt-3 text-sm leading-7 text-maroon-muted">શૈક્ષણિક વિકાસના સાત પ્રસ્તાવિત સંકલ્પો જુઓ</p></div><div className="min-w-0 text-center"><Button asChild size="lg" variant="outline" className="min-h-13 max-w-full whitespace-normal border-gold/35 bg-maroon/20 text-maroon-foreground hover:bg-maroon-foreground/10 hover:text-maroon-foreground"><a href="#personal-contribution">મારી ક્ષમતા મુજબ સહયોગ આપું <ArrowDown /></a></Button><p className="mt-3 text-sm leading-7 text-maroon-muted">તમારી અનુકૂળતા મુજબ સહયોગ અંગે વાત કરો</p></div></div><div id="personal-contribution" className="mt-10 scroll-mt-5 border-t border-gold/35 pt-8"><div className="mb-6 text-center"><Button asChild size="lg" className="min-h-13 w-full max-w-full whitespace-normal bg-gold text-gold-foreground hover:bg-gold/90"><Link to="/donate">{donateContent.linkCta}</Link></Button><p className="mt-2 text-xs text-maroon-muted">{donateContent.testBadge}</p></div><form noValidate className="mx-auto max-w-2xl space-y-6" onSubmit={(e) => {
          e.preventDefault();
          const result = customInquiryHref({ amount, category });
          if (!result.href) { setError(result.error ?? supportContent.amountError); amountRef.current?.focus(); return; }
          setError("");
          window.open(result.href, "_blank", "noopener,noreferrer");
        }}><div><Label htmlFor="support-amount" className="leading-6">{supportContent.amountLabel}</Label><Input ref={amountRef} id="support-amount" type="text" inputMode="numeric" maxLength={32} value={amount} onChange={(e) => { setAmount(e.target.value); setError(""); }} aria-invalid={Boolean(error)} aria-describedby={error ? "support-error" : "support-enquiry-note"} className="mt-2 min-h-12 border-gold/40 bg-maroon/20 text-maroon-foreground focus-visible:ring-gold" /></div><div><Label htmlFor="support-category" className="leading-6">{supportContent.categoryLabel}</Label><Select value={category} onValueChange={setCategory}><SelectTrigger id="support-category" className="mt-2 min-h-12 h-auto whitespace-normal border-gold/40 bg-maroon/20 py-3 text-left text-maroon-foreground focus:ring-gold [&>span]:line-clamp-none"><SelectValue /></SelectTrigger><SelectContent className="max-w-[calc(100vw-2.5rem)] font-gujarati">{[supportContent.generalCategory, ...supportProjects.map(project => project.title)].map(option => <SelectItem key={option} value={option} className="min-h-12 whitespace-normal leading-6">{option}</SelectItem>)}</SelectContent></Select></div>{error ? <p id="support-error" role="alert" className="text-sm font-bold leading-7 text-maroon-foreground">{error}</p> : null}<Button type="submit" size="lg" variant="outline" className="min-h-13 w-full whitespace-normal border-gold/35 bg-maroon/20 text-maroon-foreground hover:bg-maroon-foreground/10 hover:text-maroon-foreground"><MessageCircle className="h-5 w-5 shrink-0" />{supportContent.submitCta}</Button><p id="support-enquiry-note" className="text-center text-sm leading-7 text-maroon-muted">{supportContent.enquiryNotice}</p></form></div></Reveal></div></section>

      <section className="relative isolate min-h-[680px] overflow-hidden bg-maroon text-maroon-foreground"><img src={reunionImage} loading="lazy" width={1600} height={1100} alt={homeContent.photoCaption} className="absolute inset-0 -z-20 h-full w-full object-cover" /><div className="absolute inset-0 -z-10 bg-gradient-to-t from-maroon via-maroon/80 to-maroon/20 md:bg-gradient-to-r md:from-maroon md:via-maroon/75 md:to-maroon/10" /><div className="mx-auto flex min-h-[680px] max-w-7xl items-center px-5 py-20 md:px-8"><Reveal className="max-w-3xl"><Lightbulb className="h-9 w-9 text-gold" /><p className="mt-7 text-xl leading-9 text-maroon-muted md:text-2xl md:leading-10">શ્રી જોટાણા કેળવણી મંડળની ૭૫મા વર્ષની શૈક્ષણિક યાત્રા અનેક પેઢીઓની યાદો અને સપનાઓ સાથે અહીં સુધી પહોંચી છે.</p><p className="mt-5 text-xl leading-9 text-maroon-foreground md:text-2xl md:leading-10">હવે આવતી પેઢી માટે આ વારસાને આગળ લઈ જવાની જવાબદારી આપણી છે.</p><h2 className="mt-10 text-4xl font-bold md:text-6xl">વારસો આગળ વધારીએ.</h2><Button asChild size="lg" className="mt-8 bg-gold text-gold-foreground hover:bg-gold/90"><a href={supportInquiry.href} target="_blank" rel="noreferrer"><MessageCircle className="h-5 w-5" /> {supportInquiry.cta}</a></Button><p className="mt-5 text-xs text-maroon-muted">{homeContent.photoCaption}</p></Reveal></div></section>

      <footer className="bg-footer px-5 py-10 text-center text-footer-foreground"><p className="mb-2 text-sm text-footer-muted">{event.organiserGujarati}</p><p className="text-xl font-bold text-gold">{event.gujaratiTitle}</p><p className="mt-2 text-sm text-footer-muted">{event.anniversaryEnglish} • {event.dates}</p><Link to="/connect" className="mt-5 inline-flex min-h-12 items-center gap-2 text-sm font-bold text-footer-foreground hover:text-gold">ONE QR • EVERYTHING JOTANA <ArrowRight className="h-4 w-4" /></Link></footer>
    </main>
  );
}