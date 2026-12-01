import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen, Sprout, Phone, MessageCircle, Facebook, Instagram, Youtube, Globe, Maximize2 } from "lucide-react";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { ProgrammeDownloadActions } from "@/components/programme-download";
import { connectCard, connectPosterLayout, connectPosterNavigation } from "@/lib/event-content";
import posterPart1 from "@/assets/connect-poster-part-1.jpeg.asset.json";
import posterPart2 from "@/assets/connect-final-part-2.png.asset.json";

const canonicalUrl = "https://jotana-amrut-mahotsav-2026.lovable.app/connect";
const external = { target: "_blank", rel: "noopener noreferrer" };

export const Route = createFileRoute("/connect")({
  head: () => ({
    meta: [
      { title: "અમૃત મહોત્સવ 2026 | Digital Connect | શ્રી જોટાણા કેળવણી મંડળ, જોટાણા" },
      { name: "description", content: "અમૃત મહોત્સવ ૨૦૨૬ — નોંધણી, સમુદાય, સંપર્ક અને ૭૫મા વર્ષનો શૈક્ષણિક વારસો." },
      { property: "og:title", content: "અમૃત મહોત્સવ 2026 | Digital Connect | શ્રી જોટાણા કેળવણી મંડળ" },
      { property: "og:description", content: "૭૫મા વર્ષની શૈક્ષણિક સફર સાથે જોડાઓ — મહોત્સવની માહિતી, સંસ્થાઓ અને તમારી યાદો." },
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
      <h1 className="sr-only">{connectCard.campaign} — {connectCard.trust}</h1>
      <div className="connect-poster relative" style={{ aspectRatio: "2 / 3" }}>
        <img src={posterPart1.url} alt={`${connectCard.trust} — ${connectCard.journey} — ${connectCard.campaign}, ${connectCard.dates}. ${connectCard.values}.`} width={1024} height={1536} fetchPriority="high" className="block h-auto w-full" />
        <nav aria-label="મહોત્સવની મુખ્ય લિંક્સ">
          {connectPosterNavigation.map((link, index) => {
            const box = connectPosterLayout.main[index];
            if (!box) return null;
            return <PosterHotspot key={link.title} href={link.href} label={link.title} box={box} />;
          })}
        </nav>
      </div>
      <div className="connect-poster relative" style={{ aspectRatio: "2 / 3" }}>
        <img src={posterPart2.url} alt={`${connectCard.institutionHeading}. ${connectCard.developmentHeading}. ${connectCard.footer}.`} width={1024} height={1536} loading="lazy" className="block h-auto w-full" />
        <div id="contact-title" className="sr-only">સંપર્ક</div>
        {connectCard.contacts.map((contact, index) => {
          const boxes = connectPosterLayout.contacts[index];
          if (!boxes) return null;
          return <div key={contact.number}>
            <PosterHotspot href={`tel:+${contact.international}`} label={`${contact.title}: ${contact.number}`} box={boxes.phone} />
            <PosterHotspot href={`tel:+${contact.international}`} label={`${contact.title}: ${contact.number} — Call`} box={boxes.call} />
            <PosterHotspot href={`https://wa.me/${contact.international}`} label={`${contact.title}: ${contact.number} — WhatsApp`} box={boxes.whatsapp} />
          </div>;
        })}
        <div aria-label="સામાજિક માધ્યમો">{connectCard.socials.map((social, index) => {
          const box = connectPosterLayout.socials[index];
          return box ? <PosterHotspot key={social.title} href={social.href} label={social.title} box={box} /> : null;
        })}</div>
        <PosterHotspot href={connectCard.links[3].href} label="WhatsApp Community" box={connectPosterLayout.community} />
        <PosterHotspot href={connectCard.website} label={connectCard.websiteLabel} box={connectPosterLayout.website} />
        <div id="institution-title" className="sr-only">{connectCard.institutionHeading}</div>
        <ol className="sr-only">{connectCard.institutions.map(institution => <li key={institution.name}>{institution.name} — {institution.year}</li>)}</ol>
        <PosterHotspot href="/support" label={connectCard.developmentCta} box={connectPosterLayout.development} />
      </div>
      <div className="mx-auto max-w-xl px-5 sm:px-8">
        <div className="flex justify-end gap-2 py-3">
          {[posterPart1, posterPart2].map((poster, index) => <Button key={poster.asset_id} asChild variant="outline" size="icon" className="h-12 w-12"><a href={poster.url} {...external} aria-label={`Open poster ${index + 1} full size`} title={`Open poster ${index + 1} full size`}><Maximize2 /><span className="sr-only">{index + 1}</span></a></Button>)}
        </div>
        <section className="border-t border-gold/35 py-8" aria-label="સંપર્ક અને સામાજિક માધ્યમો">
          <div className="space-y-5">{connectCard.contacts.map(contact => <div key={contact.number}>
            <p className="text-sm font-bold leading-7 text-maroon">{contact.title}</p>
            <p className="font-sans text-sm">{contact.number}</p>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <Button asChild className="min-h-12"><a href={`tel:+${contact.international}`} aria-label={`${contact.title}: ${contact.number} — Call`}><Phone />Call</a></Button>
              <Button asChild variant="outline" className="min-h-12"><a href={`https://wa.me/${contact.international}`} {...external} aria-label={`${contact.title}: ${contact.number} — WhatsApp`}><MessageCircle />WhatsApp</a></Button>
            </div>
          </div>)}</div>
          <div className="mt-6 flex flex-wrap gap-3">{connectCard.socials.map((social, index) => { const Icon = [Facebook, Instagram, Youtube][index] ?? Globe; return <Button key={social.title} asChild variant="outline" size="icon" className="h-12 w-12"><a href={social.href} {...external} aria-label={social.title} title={social.title}><Icon /></a></Button>; })}<Button asChild variant="outline" size="icon" className="h-12 w-12"><a href={connectCard.website} {...external} aria-label={connectCard.websiteLabel} title={connectCard.websiteLabel}><Globe /></a></Button></div>
        </section>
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
          <ProgrammeDownloadActions />
        </section>

        <section id="development" className="scroll-mt-5 border-t border-gold/35 py-8" aria-labelledby="development-title">
          <h2 id="development-title" className="text-xl font-bold leading-8 text-maroon">{connectCard.developmentHeading}</h2>
          <p className="mt-4 text-base leading-8">{connectCard.developmentBody}</p>
          <ul className="mt-4 divide-y divide-gold/25 border-y border-gold/25">{connectCard.developmentThemes.map((theme) => <li key={theme} className="flex items-center gap-3 py-3 text-sm leading-7"><Sprout className="size-4 shrink-0 text-gold-dark" /><span className="min-w-0">{theme}</span></li>)}</ul>
          <Button asChild variant="outline" className="mt-5 min-h-12 border-gold/50 text-maroon"><a href={connectCard.links[2]?.href} {...external}>{connectCard.developmentCta}<ArrowUpRight className="size-4" /></a></Button>
        </section>

      </div>
    </main>
  );
}


type HotspotBox = { left: number; top: number; width: number; height: number };

function PosterHotspot({ href, label, box }: { href: string; label: string; box: HotspotBox }) {
  const geometry: CSSProperties = { left: `${box.left}%`, top: `${box.top}%`, width: `${box.width}%`, height: `${box.height}%` };
  return <a href={href} aria-label={label} title={label} style={geometry} className="connect-poster-hotspot" {...(href.startsWith("#") || href.startsWith("tel:") ? {} : external)}><span className="sr-only">{label}</span></a>;
}
