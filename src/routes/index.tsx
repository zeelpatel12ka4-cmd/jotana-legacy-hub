import { createFileRoute } from "@tanstack/react-router";
import EventHub from "@/components/event-hub";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "અમૃત મહોત્સવ 2026 | શ્રી જોટાણા કેળવણી મંડળ" },
      { name: "description", content: "શ્રી જોટાણા કેળવણી મંડળના શૈક્ષણિક પરિવાર અને અનેક પેઢીઓની ૭૫મા વર્ષની સફર — અમૃત મહોત્સવ 2026." },
      { property: "og:title", content: "અમૃત મહોત્સવ 2026 — શ્રી જોટાણા કેળવણી મંડળ" },
      { property: "og:description", content: "એક ટ્રસ્ટ, અનેક શૈક્ષણિક સંસ્થાઓ અને અનેક પેઢીઓનો વારસો — અમૃત મહોત્સવ 2026." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EventHub,
});
