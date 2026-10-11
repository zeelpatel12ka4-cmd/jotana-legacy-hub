import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen, Facebook, Globe, GraduationCap, Instagram, MapPin, MessageCircle, Phone, Sprout, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { connectCard } from "@/lib/event-content";
import campusAsset from "@/assets/connect-campus.png.asset.json";

const canonicalUrl = "https://jotana-amrut-mahotsav-2026.lovable.app/connect";
const linkIcons = [BookOpen, GraduationCap, Sprout, MessageCircle, MapPin];
const socialIcons = [Facebook, Instagram, Youtube];
const external = { target: "_blank", rel: "noopener noreferrer" };

export const Route = createFileRoute("/connect")({
  head: () => ({
    meta: [
      { title: "Digital Connect | શ્રી જોટાણા કેળવણી મંડળ, જોટાણા" },
      { name: "description", content: "જોટાણા અમૃત મહોત્સવ ૨૦૨૬ — નોંધણી, સમુદાય, સંપર્ક અને ૭૫ વર્ષનો શૈક્ષણિક વારસો." },
      { property: "og:title", content: "Digital Connect | શ્રી જોટાણા કેળવણી મંડળ" },
      { property: "og:description", content: "૭૫ વર્ષની શૈક્ષણિક સફર સાથે જોડાઓ — મહોત્સવની માહિતી, સંસ્થાઓ અને તમારી યાદો." },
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
    <main className="connect-hub mx-auto min-h-screen max-w-2xl border-x border-gold/25 bg-surface-warm font-gujarati text-foreground">
      <header className="border-t-4 border-gold bg-surface-warm text-center text-maroon">
        <div className="overflow-hidden bg-surface-warm">
          <div className="relative h-24 sm:h-32">
            <img src={campusAsset.url} alt="શ્રી રામ સર્વ વિદ્યાલયનું પરિસર" width={1536} height={768} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-surface-warm to-surface-warm/0" />
          </div>
        </div>
        <div className="mx-auto max-w-xl border-b border-gold/50 px-5 pb-5 pt-2 sm:px-8">
          <p className="font-sans text-xs font-bold leading-5 text-gold-dark">{connectCard.mandalEnglish}</p>
          <p className="mt-2 text-base font-semibold leading-7">{connectCard.trust}</p>
          <p className="mt-1 text-sm font-semibold text-gold-dark">{connectCard.journey}</p>
          <h1 className="mt-3 text-2xl font-bold leading-relaxed sm:text-3xl">{connectCard.campaign}</h1>
          <p className="my-2 text-lg font-semibold">{connectCard.tagline}</p>
          <p className="text-base font-semibold">{connectCard.dates}</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{connectCard.values}</p>
        </div>
      </header>

      <div className="mx-auto max-w-xl px-5 sm:px-8">
        <nav className="space-y-3 py-7" aria-label="મહોત્સવની મુખ્ય લિંક્સ">
          <h2 className="pb-2 text-xl font-bold text-maroon">{connectCard.actionHeading}</h2>
          {connectCard.links.map((link, index) => {
            const Icon = linkIcons[index] ?? BookOpen;
            const href = index === 0 ? "#about" : index === 2 ? "#development" : link.href;
            return <Button key={link.href} asChild variant="outline" className="h-auto min-h-12 w-full justify-start whitespace-normal rounded-lg border-gold/50 bg-maroon px-4 py-4 text-left text-maroon-foreground shadow-sm hover:border-gold hover:bg-maroon/90 hover:text-maroon-foreground"><a href={href} {...(href.startsWith("#") ? {} : external)}><span className="mr-2 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold/45 bg-maroon-foreground/5 text-gold-light"><Icon className="size-5" /></span><span className="min-w-0 flex-1"><strong className="block text-base font-bold leading-7">{link.title}</strong><span className="mt-1 block text-sm font-normal leading-6 text-maroon-muted">{connectCard.actionDetails[index]}</span></span><ArrowUpRight className="size-4 shrink-0 text-gold-light" /></a></Button>;
          })}
        </nav>

        <section id="about" className="scroll-mt-5 border-t border-gold/35 py-8" aria-labelledby="about-title">
          <p className="text-sm font-semibold text-gold-dark">{connectCard.journey}</p>
          <h2 id="about-title" className="mt-2 text-2xl font-bold leading-relaxed text-maroon">{connectCard.aboutHeading}</h2>
          <p className="mt-4 text-base leading-8">{connectCard.aboutBody}</p>
          <Button asChild variant="outline" className="mt-4 min-h-12 border-gold/50 text-maroon"><a href={connectCard.links[0]?.href} {...external}><BookOpen className="size-4" />{connectCard.links[0]?.title}<ArrowUpRight className="size-4" /></a></Button>
        </section>

        <section id="programme" className="scroll-mt-5 border-t border-gold/35 py-8" aria-labelledby="programme-title">
          <h2 id="programme-title" className="text-xl font-bold leading-8 text-maroon">{connectCard.programmeHeading}</h2>
          <p className="mt-4 text-lg font-bold text-gold-dark">{connectCard.dates}</p>
          <p className="mt-3 text-base leading-8">{connectCard.programmeBody}</p>
          <p className="mt-4 border-l-2 border-gold pl-4 text-sm leading-7 text-muted-foreground">{connectCard.programmeNotice}</p>
        </section>

        <section id="development" className="scroll-mt-5 border-t border-gold/35 py-8" aria-labelledby="development-title">
          <h2 id="development-title" className="text-xl font-bold leading-8 text-maroon">{connectCard.developmentHeading}</h2>
          <p className="mt-4 text-base leading-8">{connectCard.developmentBody}</p>
          <ul className="mt-4 divide-y divide-gold/25 border-y border-gold/25">{connectCard.developmentThemes.map((theme) => <li key={theme} className="flex items-center gap-3 py-3 text-sm leading-7"><Sprout className="size-4 shrink-0 text-gold-dark" /><span className="min-w-0">{theme}</span></li>)}</ul>
          <Button asChild variant="outline" className="mt-5 min-h-12 border-gold/50 text-maroon"><a href={connectCard.links[2]?.href} {...external}>{connectCard.developmentCta}<ArrowUpRight className="size-4" /></a></Button>
        </section>

        <section className="border-t border-gold/35 py-7" aria-labelledby="contact-title">
          <h2 id="contact-title" className="mb-4 text-lg font-bold text-maroon">સંપર્ક</h2>
          <div className="space-y-3">
            {connectCard.contacts.map((contact) => <article key={contact.number} className="rounded-lg border border-gold/40 bg-background p-4 shadow-sm"><h3 className="text-sm font-semibold leading-7">{contact.title}</h3><p className="mt-1 font-sans text-lg font-bold text-maroon">{contact.number}</p><div className="mt-3 grid grid-cols-2 gap-3"><Button asChild variant="outline" className="min-h-12"><a href={`tel:+${contact.international}`}><Phone className="size-4" />Call</a></Button><Button asChild className="min-h-12 bg-maroon text-maroon-foreground hover:bg-maroon/90"><a href={`https://wa.me/${contact.international}`} {...external}><MessageCircle className="size-4" />WhatsApp</a></Button></div></article>)}
          </div>
          <div className="mt-5 flex justify-center gap-3" aria-label="સામાજિક માધ્યમો">{connectCard.socials.map((social, index) => { const Icon = socialIcons[index] ?? Globe; return <Button key={social.title} asChild variant="outline" size="icon" className="size-12 rounded-full border-gold/35 bg-card text-maroon"><a href={social.href} aria-label={social.title} title={social.title} {...external}><Icon className="size-5" /></a></Button>; })}</div>
          <div className="mt-4 text-center"><a href={connectCard.website} {...external} className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-maroon underline decoration-gold/60 underline-offset-4"><Globe className="size-4" />{connectCard.websiteLabel}</a></div>
        </section>

        <section className="border-y border-gold/35 py-8 text-center" aria-labelledby="memory-title">
          <h2 id="memory-title" className="text-2xl font-bold leading-relaxed text-maroon">{connectCard.memories.heading}</h2>
          <p className="mt-4 text-sm leading-7">{connectCard.memories.intro}</p>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">{connectCard.memories.body}</p>
          <p className="mt-5 text-lg font-bold text-maroon">{connectCard.memories.closing}</p>
          <Button asChild className="mt-5 min-h-12 bg-maroon px-6 text-maroon-foreground hover:bg-maroon/90"><a href={connectCard.memories.href} {...external}><MessageCircle className="size-4" />{connectCard.memories.cta}</a></Button>
        </section>

        <section className="py-8" aria-labelledby="institution-title">
          <h2 id="institution-title" className="text-xl font-bold leading-relaxed text-maroon">{connectCard.institutionHeading}</h2>
          <ol className="mt-5 grid grid-cols-2 gap-3">{connectCard.institutions.map((institution) => <li key={institution.name} className="flex min-w-0 flex-col justify-between gap-3 rounded-lg border border-gold/40 bg-background p-4 text-sm leading-6 shadow-sm"><span className="min-w-0">{institution.name}</span><span className="shrink-0 font-sans text-sm font-semibold text-gold-dark">{institution.year}</span></li>)}</ol>
          <a href={connectCard.website} {...external} className="mt-4 inline-flex min-h-12 items-center text-sm font-semibold text-maroon underline decoration-gold/60 underline-offset-4">{connectCard.institutionLink}</a>
        </section>

        <footer className="-mx-5 border-t-2 border-gold bg-maroon px-5 pb-8 pt-6 text-center sm:-mx-8 sm:px-8">
          <p className="text-xs leading-6 text-maroon-muted">{connectCard.footer}</p>
          <p className="mt-4 text-sm font-bold text-gold-light">{connectCard.campaign}</p>
          <p className="mt-2 text-xs leading-6 text-maroon-foreground">{connectCard.trust}</p>
        </footer>
      </div>
    </main>
  );
}
