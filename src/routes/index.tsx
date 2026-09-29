import { createFileRoute } from "@tanstack/react-router";
import EventHub from "@/components/event-hub";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "જોટાણા અમૃત મહોત્સવ 2026 | Jotana Amrut Mahotsav" },
      { name: "description", content: "Celebrating 75 years of educational legacy, alumni reunion and community at Shri Jotana Kelavani Mandal, 26 & 27 December 2026." },
      { property: "og:title", content: "Jotana Amrut Mahotsav 2026" },
      { property: "og:description", content: "75 years of education, legacy, reunion and celebration — 26 & 27 December 2026." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EventHub,
});
