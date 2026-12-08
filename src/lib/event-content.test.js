import { describe, expect, test } from "bun:test";
import { event, homeContent, institutionalPhotos, connectCard, connectPosterNavigation, supportStoryMoments, memoryGallery } from "./event-content";

describe("Final master approved facts", () => {
  test("trust-confirmed anniversary range is 1952–2026", () => {
    expect(event.years).toBe("1952–2026");
  });
  test("general enquiries use 88830", () => {
    expect(event.generalWhatsapp).toBe("919081388830");
  });
  test("dedicated support remains 88831", () => {
    expect(event.primaryWhatsapp).toBe("919081388831");
  });
  test("memories remain 88832", () => {
    expect(new URL(connectCard.memories.href).pathname).toBe("/919081388832");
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
  test("memories gallery shows the four owner-uploaded memory photos with approved titles in order", () => {
    expect(supportStoryMoments.map(moment => moment.title)).toEqual([
      "પહેલો વર્ગખંડ", "પ્રેરણાદાયી શિક્ષકો", "પ્રિય શિક્ષકો", "મિત્રો — યાદો સદાય જીવંત",
    ]);
    expect(new Set(supportStoryMoments.map(moment => moment.image)).size).toBe(4);
    expect(memoryGallery.heading).toBe("યાદોનો વારસો, શિક્ષણની સફર");
    expect(memoryGallery.closingLine).toBe("અમારી યાદો • અમારો વારસો • આપણું જોટાણા");
  });
  test("poster About opens the existing homepage", () => { expect(connectPosterNavigation[0].href).toBe("/"); });
  test("poster registration keeps the approved form", () => { expect(connectPosterNavigation[1].href).toBe("https://tinyurl.com/Jotanaschool"); });
  test("poster development opens existing Support", () => { expect(connectPosterNavigation[2].href).toBe("/support"); });
  test("poster memory sharing preserves the approved message", () => { expect(connectPosterNavigation[3].href).toBe(connectCard.memories.href); });
  test("poster location keeps the approved Maps link", () => { expect(connectPosterNavigation[4].href).toBe("https://maps.app.goo.gl/oxhKV8WUVWYMDqs9A"); });
  test("poster Community keeps the approved invite", () => { expect(connectPosterNavigation[5].href).toBe("https://chat.whatsapp.com/KoAWprLmNFuEzkLk6Dnd9p"); });
  test("contact categories keep their exact international numbers", () => { expect(connectCard.contacts.map(contact => contact.international)).toEqual(["919081388830", "919081388831", "919081388832"]); });
  test("help desk email is spelled exactly amrutparv26@gmail.com", () => { expect(event.email).toBe("amrutparv26@gmail.com"); });
  test("homepage QR opens exactly the canonical Digital Connect address", () => { expect(homeContent.connectQrUrl).toBe("https://sjkmjotana.org/connect"); });
});