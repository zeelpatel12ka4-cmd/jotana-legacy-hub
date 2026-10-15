import { describe, expect, test } from "bun:test";
import { event, institutionalPhotos, connectCard, connectPosterLayout, supportStoryMoments, memoryGallery } from "./event-content";

describe("Final master approved facts", () => {
  test("homepage redesign preserves the pending-confirmation anniversary range", () => {
    expect(event.years).toBe("1952–2027");
  });
  test("event remains scheduled for 26–27 December 2026", () => {
    expect(event.dates).toBe("26 & 27 December 2026");
  });
  test("six approved institutions map to six distinct uploaded photographs", () => {
    expect(institutionalPhotos.map(photo => photo.name)).toEqual([
      "શ્રી રામ સર્વ વિદ્યાલય, જોટાણા", "શ્રી જાનકી કન્યા વિદ્યાલય, જોટાણા",
      "ડૉ. એન. પી. પટેલ પ્રાઇવેટ ITI, જોટાણા", "ડૉ. નટુભાઈ પી. પટેલ પોલિટેકનિક, જોટાણા",
      "મહાવીર છાત્રાલય, જોટાણા", "જિનિયસ ચાઇલ્ડ ઇંગ્લિશ મીડીયમ સ્કૂલ, જોટાણા",
    ]);
    expect(new Set(institutionalPhotos.map(photo => photo.image)).size).toBe(6);
  });
  test("Connect keeps approved destinations and five original hotspot boxes", () => {
    expect(connectCard.links[1]?.href).toBe("https://tinyurl.com/Jotanaschool");
    expect(connectCard.links[3]?.href).toBe("https://chat.whatsapp.com/KoAWprLmNFuEzkLk6Dnd9p");
    expect(connectPosterLayout.main).toHaveLength(5);
    expect(connectPosterLayout.main[0]).toEqual({ left: 4.4, top: 63.1, width: 91.2, height: 6.7 });
  });
});