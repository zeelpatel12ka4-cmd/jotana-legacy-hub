import {
  BedDouble,
  BookOpen,
  Bus,
  Factory,
  FlaskConical,
  GraduationCap,
  HandHeart,
  Leaf,
  Lightbulb,
  MonitorSmartphone,
  Presentation,
  Sparkles,
  Users,
} from "lucide-react";
import ramPhoto from "@/assets/Shree_Ram_Sarva_Vidhyalay_Entry_Side.jpeg.asset.json";
import jankiPhoto from "@/assets/Janki_Kanya_Vidhyalay.png.asset.json";
import itiPhoto from "@/assets/Dr._N_P_Patel_ITI.jpeg.asset.json";
import polytechnicPhoto from "@/assets/Dr._Natubhai_P_Patel_Polytechnic.jpeg.asset.json";
import mahavirPhoto from "@/assets/Mahavir_Chhatralay.jpeg.asset.json";
import geniousPhoto from "@/assets/Genious_Child_English_Medium_School.png.asset.json";
import campusSidePhoto from "@/assets/connect-campus_c.png.asset.json";
import mandalLogo from "@/assets/sjkm-logo.jpeg.asset.json";
import proposedHostelPhoto from "@/assets/proposed-student-hostel.webp.asset.json";
import mahavirRenovationPhoto from "@/assets/Mahavir-Chhatralay-Rennovation.webp.asset.json";
import jankiBusPhoto from "@/assets/shree-janki-kanya-vidyalaya-Bus-Requirement.webp.asset.json";
import ramBusPhoto from "@/assets/shree-ram-sarva-vidyalaya_Bus_Requirement.webp.asset.json";
import proposedAiLabPhoto from "@/assets/Praposed_AI_LABS.webp.asset.json";
import sanskarCentrePhoto from "@/assets/Sanskar-kendra-Jotana.webp.asset.json";
import scholarshipPhoto from "@/assets/Schollership_and_Devlopment_work.webp.asset.json";
import memoryClassroomPhoto from "@/assets/memory-classroom.webp.asset.json";
import memoryTeachersInspiringPhoto from "@/assets/memory-teachers-inspiring.webp.asset.json";
import memoryTeachersGroupPhoto from "@/assets/memory-teachers-group.webp.asset.json";
import memoryStudentsPhoto from "@/assets/memory-students-memories.webp.asset.json";
import programmeImage from "@/assets/amrut-mahotsav-detail-programme.png.asset.json";
import donationStudentBanner from "@/assets/students-learning-together.png.asset.json";

export const programmeDownload = {
  url: programmeImage.url,
  filename: "Amrut_Mahotsav_Detail_Programme.png",
  width: 1631,
  height: 1743,
  title: "અમૃત મહોત્સવ — વિગતવાર કાર્યક્રમ",
  description: "૨૬ અને ૨૭ ડિસેમ્બર, ૨૦૨૬નો વિગતવાર કાર્યક્રમ જુઓ અને ડાઉનલોડ કરો.",
  alt: "અમૃત મહોત્સવનો વિગતવાર કાર્યક્રમ — પ્રથમ દિવસ અને દ્વિતીય દિવસનું સમયપત્રક, સ્થળ અને સૂચનાઓ",
  viewLabel: "કાર્યક્રમ પૂર્ણ કદમાં જુઓ",
  downloadLabel: "કાર્યક્રમ ડાઉનલોડ કરો",
  formatLabel: "PNG ચિત્ર",
};

const heroImage = ramPhoto.url;
const boysHostelImage = mahavirPhoto.url;
const girlsHostelImage = jankiPhoto.url;
const busImage = jankiPhoto.url;
const aiLabImage = ramPhoto.url;
const reunionImage = ramPhoto.url;
const campusImage = polytechnicPhoto.url;

export const institutionalPhotos = [
  { name: "શ્રી રામ સર્વ વિદ્યાલય, જોટાણા", image: ramPhoto.url, width: 1086, height: 1448, note: "સૌથી જૂની શૈક્ષણિક સંસ્થા" },
  { name: "શ્રી જાનકી કન્યા વિદ્યાલય, જોટાણા", image: jankiPhoto.url, width: 1447, height: 1087, note: "કન્યા શિક્ષણ" },
  { name: "ડૉ. એન. પી. પટેલ પ્રાઇવેટ ITI, જોટાણા", image: itiPhoto.url, width: 1600, height: 778, note: "કૌશલ્ય અને વ્યવસાયલક્ષી શિક્ષણ" },
  { name: "ડૉ. નટુભાઈ પી. પટેલ પોલિટેકનિક, જોટાણા", image: polytechnicPhoto.url, width: 1920, height: 1440, note: "ટેક્નિકલ શિક્ષણ" },
  { name: "મહાવીર છાત્રાલય, જોટાણા", image: mahavirPhoto.url, width: 1600, height: 800, note: "ઐતિહાસિક વિદ્યાર્થી નિવાસ / છાત્રાલય" },
  { name: "જિનિયસ ચાઇલ્ડ ઇંગ્લિશ મીડીયમ સ્કૂલ, જોટાણા", image: geniousPhoto.url, width: 1920, height: 724, note: "ઇંગ્લિશ મીડીયમ સ્કૂલ" },
];

export const homeContent = {
  logo: mandalLogo.url,
  campusHero: campusSidePhoto.url,
  campusHeroAlt: "શ્રી રામ સર્વ વિદ્યાલયનું કેમ્પસ — મંજૂર સંસ્થાકીય ફોટોગ્રાફ",
  heroTitle: "અમૃત મહોત્સવ",
  heroYear: "2026",
  heroSubtitle: "જોટાણાની શૈક્ષણિક યાત્રાના ૭૫મા વર્ષની ઉજવણી",
  heroIntro: "ભૂતપૂર્વ વિદ્યાર્થીઓ, શિક્ષકો, દાતાઓ, મંડળના સભ્યો અને સમગ્ર સમાજને જોડતો એક ઐતિહાસિક અને ગૌરવપૂર્ણ અવસર",
  heroDates: "26 અને 27 ડિસેમ્બર, 2026",
  heroLocation: "શ્રી રામ સર્વ વિદ્યાલય કેમ્પસ, જોટાણા",
  heroCta: "અમૃત મહોત્સવ વિશે જાણો",
  familyHeading: "આપણો શૈક્ષણિક પરિવાર",
  navigation: [["હોમ", "#top"], ["અમૃત મહોત્સવ", "#programme"], ["અમારી યાત્રા", "#legacy"], ["શૈક્ષણિક પરિવાર", "#institutions"], ["પુનર્મિલન", "#alumni"], ["વિકાસ સંકલ્પો", "#future"], ["ગેલેરી", "#gallery"], ["ડાઉનલોડ્સ", "#downloads"], ["સંપર્ક", "#contact"]],
  institutionTitle: "એક ટ્રસ્ટ — છ સંસ્થાઓનો પરિવાર",
  institutionIntro: "શ્રી જોટાણા કેળવણી મંડળની શૈક્ષણિક સફરમાં શાળાઓ, કૌશલ્ય અને ટેક્નિકલ શિક્ષણ તથા ઐતિહાસિક વિદ્યાર્થી નિવાસ જોડાયેલા છે.",
  photoCaption: "શ્રી રામ સર્વ વિદ્યાલયનું વર્તમાન પ્રવેશદ્વાર — માલિક દ્વારા મંજૂર ફોટોગ્રાફ",
  developmentIntro: "ટ્રસ્ટની સંસ્થાઓ માટેના પ્રસ્તાવિત વિકાસ સંકલ્પો જાણો. પ્રોજેક્ટનો વ્યાપ, રકમ અને સત્તાવાર મંજૂરી ટ્રસ્ટની પુષ્ટિ પછી જ નક્કી ગણાશે.",
  developmentCta: "વિકાસ સંકલ્પો જુઓ",
  memoryTitle: "તમારી યાદો, આપણો વારસો",
  memoryIntro: "શાળા, શિક્ષકો, મિત્રો અને છાત્રાલય સાથે જોડાયેલી તમારી યાદો અને જૂના ફોટા અમારી સાથે શેર કરો.",
  contactIntro: "સામાન્ય માહિતી: 90813 88830 • વિકાસ અને સહયોગ: 90813 88831 • યાદો અને ફોટા: 90813 88832",
  connectQrUrl: "https://sjkmjotana.org/connect",
  documentsNotice: programmeDownload.description,
  proposalPhotoNotice: "વિકાસ સંકલ્પ માટે અપલોડ કરેલું ચિત્ર — અંતિમ વિગતોની પુષ્ટિ બાકી",
};

export const leaderboardContent = {
  metaTitle: "દાતા સન્માન યાદી | શ્રી જોટાણા કેળવણી મંડળ",
  metaDescription: "શ્રી જોટાણા કેળવણી મંડળ દ્વારા ચકાસાયેલી અને સંચાલક દ્વારા જાળવાયેલી દાતા સન્માન યાદી.",
  eyebrow: "75 વર્ષની ગૌરવશાળી શૈક્ષણિક યાત્રા",
  title: "અમારા દાતાશ્રીઓ – અમારું ગૌરવ",
  intro: "સંસ્થાના વિકાસમાં અમૂલ્ય યોગદાન આપનાર તમામ દાતાશ્રીઓને હાર્દિક વંદન.",
  donateCta: "હમણાં જ દાન આપો",
  pledgeCta: "મારા દાનનો સંકલ્પ નોંધાવો",
  nextTitle: "અમારા સન્માનનીય દાતાશ્રીઓ",
  fullListTitle: "સંપૂર્ણ દાતા યાદી જુઓ",
  searchLabel: "દાતાનું નામ અથવા ગામ / સરનામું શોધો",
  searchPlaceholder: "નામ અથવા ગામ લખો",
  searchEmpty: "આ શોધ માટે કોઈ દાતા મળ્યા નથી.",
  searchCount: "શોધ પરિણામ",
  scopeNote: "આ સંસ્થા દ્વારા ચકાસાયેલી અને સંચાલક દ્વારા જાળવાયેલી દાતા સન્માન યાદી છે. આ તમામ સહયોગની આપોઆપ ચુકવણી નોંધ કે સંપૂર્ણ યાદી નથી.",
  homeLink: "મુખ્ય પૃષ્ઠ",
  homeCta: "દાતા સન્માન યાદી જુઓ",
  topThree: "સર્વોચ્ચ ત્રણ દાતાઓ",
  rankLabel: "ક્રમ",
  donorLabel: "દાતાનું નામ",
  addressLabel: "સરનામું",
  totalLabel: "કુલ સહયોગ",
  totalDonorsLabel: "કુલ દાતાઓ",
  totalDonationAmountLabel: "કુલ સહયોગ રકમ",
  lastUpdatedLabel: "છેલ્લે અપડેટ થયું",
  emptyTitle: "દાતા સન્માન યાદી હજુ ખાલી છે",
  emptyBody: "સંચાલક દ્વારા ચકાસાયેલી દાતા નોંધ ઉમેરાયા પછી અહીં સન્માન યાદી દેખાશે.",
  footerNote: "દરેક દાતાની એક જ નોંધ રાખવામાં આવે છે અને પછીના સહયોગની રકમ તેમના કુલ સહયોગમાં ઉમેરાય છે.",
  errorTitle: "યાદી લોડ થઈ શકી નથી",
  errorBody: "કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો.",
  retry: "ફરી પ્રયાસ કરો",
};

export const donorPledgeContent = {
  title: "દાનની માહિતી મોકલો",
  intro: "તમે દાન આપવાનો સંકલ્પ કર્યો હોય અથવા આપ્યું હોય, તો તેની માહિતી અહીં મોકલો. સંસ્થાની ટીમ તમારો સંપર્ક કરશે.",
  notice: "નોંધ: આ ફોર્મ ચુકવણી નથી, રસીદ નથી અને ચકાસાયેલું દાન ગણાતું નથી. તમારું નામ આપોઆપ યાદીમાં પ્રકાશિત થતું નથી — દાન ખરેખર મળ્યા અને નોંધાયા પછી જ, તમારી સંમતિ અને સંચાલકની મંજૂરીથી યાદીમાં ઉમેરાય છે.",
  name: "પૂરું નામ",
  mobile: "મોબાઇલ નંબર",
  email: "ઇમેઇલ (વૈકલ્પિક)",
  address: "ગામ / સરનામું",
  amount: "સંકલ્પ રકમ ₹ (વૈકલ્પિક)",
  message: "સંદેશ (વૈકલ્પિક)",
  consent: "દાન મળ્યા અને નોંધાયા પછી મારું નામ અને ગામ દાતા સન્માન યાદીમાં પ્રકાશિત કરવા હું સંમતિ આપું છું. (મોબાઇલ, ઇમેઇલ કે પૂરું સરનામું ક્યારેય પ્રકાશિત થશે નહીં.)",
  submit: "માહિતી મોકલો",
  submitting: "મોકલાઈ રહ્યું છે…",
  success: "આભાર! તમારી માહિતી મળી છે. આ ચુકવણી કે રસીદ નથી; સંસ્થાની ટીમ તમારો સંપર્ક કરશે.",
  duplicate: "આ મોબાઇલ નંબર પરથી માહિતી પહેલેથી મળેલી છે. સંસ્થાની ટીમ તમારો સંપર્ક કરશે.",
  failure: "માહિતી મોકલી શકાઈ નહીં. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો.",
  close: "બંધ કરો",
};

export const connectYoutube = {
  label: "YouTube",
  detail: "અમૃત મહોત્સવ 2026ના વિડિયો, યાદો અને કાર્યક્રમો",
  href: "https://youtube.com/@jotanaamrutmahotsav?si=FEedgnTi_K1b4K26",
};

export const event = {
  gujaratiTitle: "અમૃત મહોત્સવ 2026",
  englishTitle: "Amrut Mahotsav 2026",
  organiser: "Shree Jotana Kelavani Mandal",
  years: "1952–2026",
  anniversaryEnglish: "75th Anniversary • 1952–2026",
  anniversaryGujarati: "૭૫મું વર્ષ • ૧૯૫૨–૨૦૨૬",
  generalWhatsapp: "919081388830",
  dates: "26 & 27 December 2026",
  whatsapp: ["919081388830", "919081388831", "919081388832"],
  primaryWhatsapp: "919081388831",
  storyWhatsapp: "919081388830",
  email: "amrutparv26@gmail.com",
  instagram: "https://www.instagram.com/amrutparv26/",
  facebook: "https://www.facebook.com/profile.php?id=61594921593981",
  alumniForm: "https://tinyurl.com/Jotanaschool",
  mapsUrl: "https://maps.app.goo.gl/oxhKV8WUVWYMDqs9A",
  heroImage,
  organiserGujarati: "શ્રી જોટાણા કેળવણી મંડળ",
  message: "એક ટ્રસ્ટ • અનેક શૈક્ષણિક સંસ્થાઓ • અનેક પેઢીઓ • ૭૫મા વર્ષમાં પ્રવેશેલો શૈક્ષણિક વારસો",
};

export const institutionFamily = institutionalPhotos.map(({ name, note }) => ({ name, note }));

export const connectContent = {
  heading: "શ્રી જોટાણા કેળવણી મંડળ સાથે જોડાઓ",
  supportingLine: "૭૫મા વર્ષની શૈક્ષણિક યાત્રા સાથે જોડાયેલા રહો. આ હબ Alumni, વિદ્યાર્થીઓ, શિક્ષકો, પરિવારો અને શુભેચ્છકોને ટ્રસ્ટ અને તેની સંસ્થાઓ સાથે જોડે છે.",
  primaryCta: "હું જોટાણા સાથે જોડાવા માંગુ છું",
  whatsappCommunity: {
    title: "અમારી WhatsApp Community સાથે જોડાઓ",
    copy: "જોટાણાની યાદો, Amrut Mahotsav 2026 ના updates અને community સાથે સીધા જોડાયેલા રહો.",
    button: "WhatsApp Communityમાં જોડાઓ",
    href: "https://chat.whatsapp.com/KoAWprLmNFuEzkLk6Dnd9p",
  },
  storyHeading: "તમારી શૈક્ષણિક સફરની કહાની આજે પણ જીવંત છે",
  storyCta: "મારી કહાની શેર કરું",
  shareCta: "મારા Jotana મિત્રો સુધી પહોંચાડું",
  hashtag: "#હુંજોટાણા",
  hashtagPrompt: "શ્રી રામ સર્વ વિદ્યાલય, શ્રી જાનકી કન્યા વિદ્યાલય, ITI, Polytechnic, મહાવીર છાત્રાલય, શિક્ષકો, મિત્રો અને વર્ગખંડો સાથે જોડાયેલી ખાસ ક્ષણો અમારી સાથે શેર કરો.",
};

export const generalInquiryMessage = "જય હિંદ! અમૃત મહોત્સવ 2026 વિશે માહિતી મેળવવા ઇચ્છું છું.";

export const supportInquiry = {
  href: `https://wa.me/${event.primaryWhatsapp}?text=${encodeURIComponent("નમસ્તે, હું અમૃત મહોત્સવ 2026ના વિકાસ સંકલ્પોમાં સહયોગ આપવા ઇચ્છું છું. કૃપા કરીને મને વધુ માહિતી આપશો.")}`,
  cta: "WhatsApp પર માહિતી માટે સંપર્ક કરો",
};

export const legacyIntro = [
  "શ્રી જોટાણા કેળવણી મંડળની ૭૫મા વર્ષની શૈક્ષણિક સફર માત્ર વર્ષોની ગણતરી નથી.",
  "આ યાત્રા છે શિક્ષણની, સંસ્કારની, સેવા અને સમાજના સહયોગની.",
  "શ્રી રામ સર્વ વિદ્યાલયથી શરૂ થતી શૈક્ષણિક પરિવારની યાદોમાં મહાવીર છાત્રાલયનું ઐતિહાસિક વિદ્યાર્થી નિવાસ પણ મહત્વપૂર્ણ કડી છે; અનેક પેઢીઓ સાથે મળીને ઘડાયેલી આ યાત્રા આજે અમૃત મહોત્સવના મુકામે પહોંચી છે.",
];

export const journey = [
  { year: "1952", label: "શિક્ષણની શરૂઆત", copy: "અમૃત મહોત્સવની 1952–2026 યાત્રાનું પ્રારંભબિંદુ." },
  { year: "સફર", label: "વિકાસની સફર", copy: "સમય સાથે વિસ્તરતી શિક્ષણ, કૌશલ્ય અને માનવ વિકાસની દિશા." },
  { year: "આજ", label: "SJKM શૈક્ષણિક પરિવાર", copy: "શાળા, કન્યા શિક્ષણ, ટેક્નિકલ અને વ્યવસાયલક્ષી શિક્ષણની અનેક સંસ્થાઓનું જીવંત પરિસર." },
  { year: "2026", label: "અમૃત મહોત્સવ", copy: "શિક્ષકો, Alumni અને સમગ્ર જોટાણા પરિવારનું ગૌરવપૂર્ણ પુનર્મિલન." },
  { year: "2027+", label: "2027 અને આગળ", copy: "આધુનિક સુવિધાઓ, નવી તકો અને આગામી પેઢીઓ માટે આગળની દિશા." },
];

export const sjkmStory = {
  title: "શિક્ષણથી માનવ વિકાસ સુધી",
  intro: "શ્રી જોટાણા કેળવણી મંડળની દૃષ્ટિ શિક્ષણ સાથે વ્યવહારુ કૌશલ્ય, સામાજિક જવાબદારી અને સર્વાંગી વિકાસને જોડે છે.",
  promise: "EDUCATION FOR ALL",
  motto: "विद्याधनं सर्वधनप्रधानम्",
  pillars: [
    { key: "Shiksha", gujarati: "શિક્ષણ", copy: "દરેક પેઢીને જ્ઞાન અને કૌશલ્યની તક." },
    { key: "Swasthya", gujarati: "આરોગ્ય", copy: "સ્વસ્થ જીવન અને સુખાકારી પ્રત્યે જાગૃતિ." },
    { key: "Sanskar", gujarati: "સંસ્કાર", copy: "મૂલ્યો, જવાબદારી અને માનવતાનું ઘડતર." },
    { key: "Sanshodhan", gujarati: "સંશોધન", copy: "જિજ્ઞાસા, નવીનતા અને વિચારશીલ અભ્યાસ." },
    { key: "Seva", gujarati: "સેવા", copy: "સમાજ સાથે જોડાઈને આગળ વધવાની ભાવના." },
  ],
};

export const educationEcosystem = [
  { icon: BookOpen, title: "શ્રી રામ સર્વ વિદ્યાલય", english: "Oldest Educational Institution", copy: "શ્રી જોટાણા કેળવણી મંડળની સૌથી જૂની શૈક્ષણિક સંસ્થા અને ૭૫મા વર્ષની સફરની મહત્વપૂર્ણ કડી." },
  { icon: GraduationCap, title: "શ્રી જાનકી કન્યા વિદ્યાલય", english: "Girls’ Education", copy: "દીકરીઓ માટે શિક્ષણ, સુરક્ષા અને વધુ તકો." },
  { icon: Factory, title: "Dr. N. P. Patel ITI", english: "Skill Education", copy: "કૌશલ્ય અને વ્યવસાયલક્ષી શિક્ષણ સાથે કામની દુનિયા તરફનું જોડાણ." },
  { icon: FlaskConical, title: "Dr. Natubhai P. Patel Polytechnic", english: "Technical Education", copy: "પ્રાયોગિક અને ઉદ્યોગલક્ષી ટેક્નિકલ શિક્ષણ." },
  { icon: Users, title: "મહાવીર છાત્રાલય", english: "Historic Student Hostel", copy: "વિદ્યાર્થીઓ જ્યાં રહીને ભણ્યા તે શૈક્ષણિક યાત્રા સાથે જોડાયેલું ઐતિહાસિક છાત્રાલય." },
  { icon: Leaf, title: "શૈક્ષણિક પરિવારનો વિકાસ", english: "Institutional Development", copy: "ટ્રસ્ટની સંસ્થાઓ માટે વધુ સુરક્ષિત, સક્ષમ અને ભવિષ્યલક્ષી શૈક્ષણિક પરિસર." },
];

export const mahotsavThemes = [
  { icon: Sparkles, title: "ઉજવણી", english: "Celebration", copy: "૭૫મા વર્ષની શૈક્ષણિક યાત્રાનું ગૌરવપૂર્ણ સ્મરણ." },
  { icon: Users, title: "પુનર્મિલન", english: "Reunion", copy: "શિક્ષકો, મિત્રો અને પેઢીઓને ફરી એકવાર જોડતો અવસર." },
  { icon: Lightbulb, title: "ભવિષ્યની દૃષ્ટિ", english: "Future Vision", copy: "આગામી પેઢીઓ માટે શિક્ષણ અને વિકાસની નવી દિશા." },
];

export const highlights = [
  { icon: GraduationCap, title: "Alumni Reunion", copy: "Generations of students return to reconnect and remember." },
  { icon: Presentation, title: "Guru Vandan", copy: "A heartfelt tribute to the teachers who shaped our journey." },
  { icon: Sparkles, title: "Cultural Celebration", copy: "Two days celebrating talent, memories and community spirit." },
  { icon: HandHeart, title: "Future Vision", copy: "A shared commitment to educational progress for generations ahead." },
];

export const developmentProjects = [
  {
    icon: BedDouble,
    image: boysHostelImage,
    institution: "શ્રી રામ સર્વ વિદ્યાલય",
    title: "વિદ્યાર્થીઓ માટે આધુનિક હોસ્ટેલ",
    subtitle: "સુરક્ષિત નિવાસ • સગવડભર્યું વાતાવરણ • સફળ ભવિષ્ય",
    summary: "વિદ્યાર્થીઓ માટે આધુનિક અને સુરક્ષિત હોસ્ટેલ વિકસાવવાનો સંકલ્પ.",
    highlight: "પ્રોજેક્ટનો વ્યાપ ટ્રસ્ટની પુષ્ટિને આધીન",
    contributions: [],
    ctas: ["પ્રોજેક્ટ જાણો", "સહયોગ આપો"],
  },
  {
    icon: GraduationCap,
    image: girlsHostelImage,
    institution: "શ્રી જાનકી કન્યા વિદ્યાલય",
    title: "કન્યા શિક્ષણ માટે સુરક્ષિત આવાસ",
    subtitle: "સુરક્ષિત નિવાસ • આત્મવિશ્વાસ • શિક્ષણ",
    summary: "કન્યા શિક્ષણ માટે સુરક્ષિત આવાસનો પ્રસ્તાવ; સ્થળ અને વ્યાપની પુષ્ટિ બાકી છે.",
    highlight: "મહાવીર છાત્રાલયનું નવીનીકરણ",
    contributions: [],
    ctas: ["વિગતો જુઓ"],
  },
  {
    icon: Bus,
    image: busImage,
    institution: "શ્રી જાનકી કન્યા વિદ્યાલય",
    title: "શ્રી જાનકી કન્યા વિદ્યાલય માટે નવી સ્કૂલ બસ",
    subtitle: "સલામત સફર • નિયમિત શિક્ષણ • નિશ્ચિંત પરિવાર",
    summary: "સુરક્ષિત મુસાફરીથી શિક્ષણ સુધી — દરેક દીકરી માટે વધુ સરળ અને સુરક્ષિત માર્ગ.",
    highlight: "રકમની પુષ્ટિ બાકી",
    contributions: [],
    ctas: ["આ પ્રોજેક્ટમાં સહભાગી બનો"],
  },
  {
    icon: FlaskConical,
    image: aiLabImage,
    institution: "શ્રી રામ સર્વ વિદ્યાલય",
    title: "ભવિષ્યની ટેકનોલોજી — આજના વિદ્યાર્થીઓ માટે",
    subtitle: "AI & Emerging Technology Lab",
    summary: "વિદ્યાર્થીઓને Artificial Intelligence અને નવી Technologyની પ્રાયોગિક સમજ મળે તે માટે આધુનિક AI Laboratory વિકસાવવાનો સંકલ્પ.",
    highlight: "રકમની પુષ્ટિ બાકી",
    contributions: [],
    ctas: ["પ્રોજેક્ટ જાણો", "સહયોગ આપો"],
  },
];

export const developmentSection = {
  eyebrow: "શિક્ષણથી સશક્ત ભવિષ્ય",
  title: "શ્રી જોટાણા કેળવણી મંડળના વિકાસ સંકલ્પો",
  intro: [
    "૭૫મા વર્ષની શૈક્ષણિક યાત્રા આપણું ગૌરવ છે. હવે ટ્રસ્ટની સંસ્થાઓને વધુ સશક્ત બનાવીને આવતી પેઢી માટે શિક્ષણનું ભવિષ્ય બનાવવાનો સમય છે.",
    "શ્રી રામ સર્વ વિદ્યાલય સૌથી જૂની શૈક્ષણિક સંસ્થા તરીકે આ વારસાની મહત્વપૂર્ણ કડી અને વર્તમાન વિકાસ સંકલ્પોમાં મુખ્ય કેન્દ્ર છે.",
    "વારસો ઉજવીએ. સંસ્થાઓને મજબૂત બનાવીએ. આવતી પેઢી માટે શિક્ષણનું ભવિષ્ય બનાવીએ.",
  ],
  proposalLabel: "વર્તમાન પ્રસ્તાવ / ડેમો માહિતી",
  visionLabel: "વિઝન / આગામી વિકાસ",
  note: "સહયોગની રકમ અને વિગતો અંતિમ મંજૂરી મુજબ અપડેટ કરવામાં આવશે.",
};

export const visionInitiatives = [
  { icon: Factory, gujaratiTitle: "ઇન્ડસ્ટ્રી 4.0 મેન્યુફેક્ચરિંગ લેબ", englishTitle: "Industry 4.0 Manufacturing Lab", copy: "આવતીકાલના અદ્યતન ઉદ્યોગો માટે પ્રાયોગિક કૌશલ્ય અને તાલીમ." },
  { icon: MonitorSmartphone, gujaratiTitle: "ડિજિટલ સ્માર્ટ ક્લાસરૂમ્સ", englishTitle: "Digital Smart Classrooms", copy: "વધુ જીવંત, જોડાયેલું અને આધુનિક શિક્ષણ અનુભવ." },
  { icon: Lightbulb, gujaratiTitle: "ઇનોવેશન અને ઇન્ક્યુબેશન સેન્ટર", englishTitle: "Innovation & Incubation Centre", copy: "વિદ્યાર્થીઓના વિચારોને ઉપયોગી ઉકેલ અને ઉદ્યમમાં વિકસાવવાનું મંચ." },
  { icon: Leaf, gujaratiTitle: "ગ્રીન કેમ્પસ પહેલ", englishTitle: "Green Campus Initiative", copy: "સ્વચ્છ, હરિયાળું અને વધુ ટકાઉ શૈક્ષણિક પરિસર." },
  { icon: BookOpen, gujaratiTitle: "વિદ્યાર્થી શિષ્યવૃત્તિ નિધિ", englishTitle: "Student Scholarship Fund", copy: "લાયક અને જરૂરિયાતમંદ વિદ્યાર્થીઓની શૈક્ષણિક યાત્રાને મજબૂત આધાર." },
];

export const reunion = {
  image: reunionImage,
  title: "ચાલો... ફરી એકવાર જોટાણામાં મળીએ",
  lines: [
    "જે વર્ગખંડોએ આપણને ઘડ્યા,",
    "જે શિક્ષકોએ આપણને દિશા આપી,",
    "જે મિત્રો સાથે બાળપણ અને યુવાની વહેંચી —",
    "ચાલો, ફરી એકવાર એ યાદોને જીવંત કરીએ.",
  ],
};

export const galleryItems = [
  { title: "અમારી સફર", image: heroImage, note: "પ્રતીકાત્મક દૃશ્ય" },
  { title: "જોટાણા કેમ્પસ", image: campusImage, note: "પ્રતીકાત્મક દૃશ્ય" },
  { title: "શિક્ષક અને Alumni", image: reunionImage, note: "પ્રતીકાત્મક દૃશ્ય" },
  { title: "અમૃત મહોત્સવ", image: boysHostelImage, note: "ફોટો ટૂંક સમયમાં" },
  { title: "આજનું જોટાણા", image: aiLabImage, note: "વિઝન દૃશ્ય" },
];

export const impactJourney = [
  { icon: HandHeart, label: "તમારો સહયોગ" },
  { icon: Factory, label: "આધુનિક સુવિધા" },
  { icon: BookOpen, label: "વધુ સારું શિક્ષણ" },
  { icon: Lightbulb, label: "વધુ તકો" },
  { icon: GraduationCap, label: "વિદ્યાર્થીનું ઉજ્જવળ ભવિષ્ય" },
];

export const memoryGallery = {
  eyebrow: "શ્રી જોટાણા કેળવણી મંડળ • અમૃત મહોત્સવ ૨૦૨૬",
  heading: "યાદોનો વારસો, શિક્ષણની સફર",
  subheading: "૭૫મું વર્ષ ઉજવતો ગૌરવશાળી શૈક્ષણિક પરિવાર",
  description: "વર્ષો બદલાયાં, પેઢીઓ બદલાઈ, પરંતુ જોટાણાની શિક્ષણયાત્રા સાથે જોડાયેલી યાદો, સંસ્કાર અને સંબંધો આજે પણ એટલાં જ જીવંત છે. આવો, આપણા વર્ગખંડો, પ્રિય શિક્ષકો અને મિત્રોની અમૂલ્ય યાદોને ફરી જીવંત કરીએ.",
  closingLine: "અમારી યાદો • અમારો વારસો • આપણું જોટાણા",
};

export const supportStoryMoments = [
  { title: "પહેલો વર્ગખંડ", copy: "જ્યાંથી સફરની શરૂઆત થઈ…", image: memoryClassroomPhoto.url, width: 1280, height: 720 },
  { title: "પ્રેરણાદાયી શિક્ષકો", copy: "જેમણે માત્ર ભણાવ્યું નહીં, ઘડ્યા…", image: memoryTeachersInspiringPhoto.url, width: 1393, height: 1130 },
  { title: "પ્રિય શિક્ષકો", copy: "જેમની યાદો દિલમાં સદા જીવંત છે…", image: memoryTeachersGroupPhoto.url, width: 1564, height: 1006 },
  { title: "મિત્રો — યાદો સદાય જીવંત", copy: "જેમની સાથે જીવનની યાદો બની…", image: memoryStudentsPhoto.url, width: 1600, height: 1380 },
];

export const supportContent = {
  pendingLabel: "પ્રસ્તાવિત — પુષ્ટિ બાકી",
  photoNotice: "વર્તમાન સંસ્થાનો ફોટોગ્રાફ — પ્રસ્તાવિત સુવિધાનું દૃશ્ય નથી",
  donorHeading: "પ્રસ્તાવિત દાતા / સહયોગ શ્રેણીઓ",
  donorNotice: "તમામ રકમો અને વિગતો ટ્રસ્ટની પુષ્ટિને આધીન છે; નામકરણ અંગે કોઈ અધિકારનું વચન આપવામાં આવતું નથી.",
  projectCta: "સહયોગ આપો",
  projectsCta: "વિકાસ સંકલ્પો જુઓ",
  generalCategory: "સામાન્ય શૈક્ષણિક સહયોગ",
  amountLabel: "સહયોગ રકમ (પૂર્ણ રૂપિયા)",
  categoryLabel: "સહયોગ શ્રેણી",
  amountError: "કૃપા કરીને શૂન્યથી મોટી, સુરક્ષિત મર્યાદામાં પૂર્ણ રૂપિયાની માન્ય રકમ દાખલ કરો. દશાંશ માન્ય નથી.",
  categoryError: "કૃપા કરીને માન્ય સહયોગ શ્રેણી પસંદ કરો.",
  submitCta: "પૂછપરછ માટે WhatsApp પર સંપર્ક કરો",
  enquiryNotice: "આ માત્ર સહયોગ અંગે પૂછપરછ છે, ચુકવણી નથી. WhatsApp સંદેશ આપમેળે મોકલાતો નથી. અધિકૃત સહયોગ વિગતો સત્તાવાર જાહેરાત પછી ઉપલબ્ધ થશે.",
};

// Homepage first screen and contribution section. Facts only: 1952–2026 range, event dates, six listed institutions.
export const homeLegacy = {
  range: "1952 — 2026",
  eyebrow: "75th YEAR • AMRUT MAHOTSAV",
  donateCta: "સહયોગ આપો / Donate Now",
  donorListCta: "દાતાશ્રીઓની યાદી / Donor List",
  alumniCta: "Alumni નોંધણી",
  facts: [
    { value: "1952–2026", label: "શૈક્ષણિક સેવાની સફર" },
    { value: "6", label: "શૈક્ષણિક સંસ્થાઓનો પરિવાર" },
    { value: "26–27", label: "ડિસેમ્બર 2026 • મહોત્સવ" },
  ],
};

export const homeDonation = {
  eyebrow: "SUPPORT THE NEXT CHAPTER",
  title: "આવતી પેઢી માટે શિક્ષણનો વારસો આગળ વધારીએ",
  intro: "આપનો સહયોગ શ્રી જોટાણા કેળવણી મંડળની શૈક્ષણિક સંસ્થાઓના વિકાસ સંકલ્પોમાં જોડાઈ શકે છે. ઓનલાઇન PayU અથવા રોકડ / ચેક — બંને વિકલ્પ સહયોગ પેજ પર ઉપલબ્ધ છે.",
  purposesHeading: "સહયોગના હેતુઓ",
  projectsHeading: "પ્રસ્તાવિત વિકાસ સંકલ્પો",
  proposedNotice: "નીચેના સંકલ્પો પ્રસ્તાવિત છે; રકમો અને વિગતો ટ્રસ્ટની પુષ્ટિને આધીન છે. આ પૂર્ણ કે ભંડોળ પ્રાપ્ત યોજનાઓ નથી.",
  allProjectsCta: "બધા વિકાસ સંકલ્પો જુઓ",
};

export const donateTrust = [
  "ઓનલાઇન ચુકવણી PayUના સુરક્ષિત hosted પેજ પર થાય છે; કાર્ડ કે UPI વિગતો આ વેબસાઇટ પર સંગ્રહાતી નથી.",
  "PayU તરફથી server-side ચકાસણી પછી જ ઓનલાઇન સહયોગ સફળ ગણાય છે.",
  "રોકડ / ચેક ફોર્મ માત્ર ઇચ્છા નોંધે છે; સમિતિ સંપર્ક કરીને રકમ સ્વીકારે અને ચકાસે છે.",
  "આ વેબસાઇટ આપમેળે રસીદ કે કર પ્રમાણપત્ર આપતી નથી.",
];

export const donationPurposes = [
  "General Donation", "Boys Hostel", "Girls Hostel", "AI & Robotics Lab",
  "Industry 4.0 Manufacturing Lab", "Digital Smart Classrooms", "Innovation & Incubation Centre",
  "Student Scholarship Fund", "Green Campus Initiative", "School Bus / Transport Support",
  "Other Educational Development",
] as const;

export const donateContent = {
  pageDesign: {
    event: "અમૃત મહોત્સવ 2026",
    trust: "શ્રી જોટાણા કેળવણી મંડળ, જોટાણા",
    journey: "શૈક્ષણિક સેવાનું ૭૫મું વર્ષ",
    years: "1952–2026",
    appeal: "આવો, શિક્ષણના વિકાસ માટે સહયોગ આપો!",
    appealSubtitle: "એક સહયોગ... અનેક સપનાઓને નવી ઉડાન.",
    appealBody: "જોટાણા કેળવણી મંડળની ૭૫ વર્ષની ગૌરવશાળી શૈક્ષણિક સફરને આગળ વધારવા આપનો સહયોગ અમૂલ્ય છે. આવો, આવનારી પેઢીના ઉજ્જવળ ભવિષ્યના નિર્માણમાં સહભાગી બનીએ.",
    methodsHeading: "તમારા સહયોગની રીત પસંદ કરો",
    onlineDescription: "PayU દ્વારા સુરક્ષિત ઓનલાઇન સહયોગ આપો. આગળ વધતા પહેલાં હેતુ અને રકમ ચકાસો.",
    onlineIntro: "સહયોગ આપવા નીચે તમારી વિગતો ભરો. ચુકવણી માટે તમને PayUના સુરક્ષિત પેજ પર મોકલવામાં આવશે.",
    onlineSubmit: "PayU દ્વારા ચુકવણી માટે આગળ વધો",
    placeholders: {
      amount: "પૂર્ણ રૂપિયામાં રકમ લખો",
      name: "દા.ત. ધવલ પટેલ / Dhaval Patel",
      moneyDonorName: "દા.ત. રમેશ પટેલ / Ramesh Patel (વૈકલ્પિક)",
      nameEnglishHint: "નામ ગુજરાતી અથવા અંગ્રેજીમાં લખી શકો — રસીદ પર આ જ નામ છપાશે. / Gujarati or English accepted.",
      email: "તમારું ઇમેઇલ સરનામું લખો",
      phone: "10 અંકનો મોબાઇલ નંબર લખો",
      address: "ઘર / શેરી, વિસ્તાર, શહેર / ગામ, રાજ્ય અને પિનકોડ લખો",
    },
    campusImage: donationStudentBanner.url,
    campusAlt: "સાથે અભ્યાસ કરતા વિદ્યાર્થીઓનું માલિક દ્વારા પસંદ કરાયેલ ચિત્ર",
    campusCaption: "શ્રી રામ સર્વ વિદ્યાલય કેમ્પસ, જોટાણા",
    logo: mandalLogo.url,
    safetyTitle: "સુરક્ષા અને પારદર્શિતા",
    paymentNote: "ઓનલાઇન ચુકવણી PayU દ્વારા પ્રક્રિયા કરવામાં આવે છે. PayU તરફથી સફળ ચુકવણીની પુષ્ટિ મળ્યા બાદ જ યોગદાન પ્રાપ્ત થયેલું ગણાશે.",
    footerLine: "તમારો સહયોગ, અમારું બળ! વધુ સક્ષમ શિક્ષણ, વધુ ઉજ્જવળ ભવિષ્ય.",
  },
  receiptDownload: "Download Donation Receipt (PDF)",
  receiptView: "View Donation Receipt / રસીદ જુઓ",
  receiptPrint: "Print / છાપો",
  receiptDownloadJpeg: "Download Receipt – JPEG",
  receiptJpegError: "JPEG રસીદ બનાવી શકાઈ નહીં. કૃપા કરીને ફરી પ્રયાસ કરો અથવા PDF ડાઉનલોડ કરો.",
  receiptNumberLabel: "Receipt No. / રસીદ નં.",
  statusRefresh: "Refresh status / સ્થિતિ ફરી તપાસો",
  successThanks: "આપનો સહયોગ મળ્યો છે. હૃદયપૂર્વક આભાર. / Your contribution has been received. Thank you.",
  receiptPreparing: "Preparing receipt…",
  receiptDownloadError: "Receipt could not be downloaded. Please retry or contact amrutparv26@gmail.com.",
  receiptBrowserNotice: "For privacy, receipt downloads require the browser used to start this payment (within 7 days). For an older payment or a cleared browser, contact amrutparv26@gmail.com.",
  receiptTestNotice: "TEST ONLY — no real donation receipt is issued here.",
  contactTitle: "સંપર્ક કરો / Contact",
  contactIntro: "મહોત્સવ અથવા સહયોગ અંગે પ્રશ્ન હોય તો સંપર્ક કરો.",
  contactEmail: "amrutparv26@gmail.com",
  purposeLabel: "સહયોગનો હેતુ / Purpose",
  landingTitle: "સહયોગ આપો",
  landingIntro: "શ્રી જોટાણા કેળવણી મંડળના શૈક્ષણિક વિકાસ સંકલ્પોમાં સહયોગ આપવા નીચેમાંથી એક રીત પસંદ કરો.",
  onlineChoiceTitle: "ઓનલાઇન સહયોગ (PayU)",
  onlineChoiceBody: "PayU ના સુરક્ષિત પેજ દ્વારા ઓનલાઇન સહયોગ. હાલ Test Mode માં છે — વાસ્તવિક ચુકવણી શરૂ થઈ નથી.",
  liveChoiceBody: "આ PayUનું production checkout છે અને વાસ્તવિક ચુકવણી થશે. આગળ વધતા પહેલાં PayU પેજ પર દેખાતી કુલ રકમ ચકાસો.",
  checkoutUnavailable: "આ સ્થળેથી ઓનલાઇન checkout હાલ ઉપલબ્ધ નથી. તમે રોકડ / ચેક સહયોગની ઇચ્છા નોંધાવી શકો છો.",
  checkoutUnavailableBadge: "ઓનલાઇન checkout ઉપલબ્ધ નથી",
  offlineChoiceTitle: "રોકડ / ચેક દ્વારા સહયોગની ઇચ્છા",
  offlineChoiceBody: "તમારી વિગતો મોકલો, મંડળની સમિતિ તમારો સંપર્ક કરશે. આ માત્ર ઇચ્છા નોંધણી છે, ચુકવણી કે રસીદ નથી.",
  offlineTitle: "રોકડ / ચેક સહયોગ — ઇચ્છા નોંધણી",
  offlineNotice: "આ ફોર્મ માત્ર સહયોગની ઇચ્છા નોંધે છે. કોઈ રકમ મળી હોવાની નોંધ કે રસીદ નથી. અહીં કોઈ ચુકવણી થતી નથી.",
  offlineNameLabel: "નામ",
  offlineEmailLabel: "ઇમેઇલ (વૈકલ્પિક)",
  expectedAmountLabel: "અપેક્ષિત સહયોગ રકમ (પૂર્ણ રૂપિયા)",
  methodLabel: "પસંદગીની રીત",
  methodCash: "રોકડ",
  methodCheque: "ચેક",
  cityLabel: "શહેર / ગામ (વૈકલ્પિક)",
  messageLabel: "સંદેશ (વૈકલ્પિક)",
  offlineSubmit: "ઇચ્છા નોંધાવો",
  offlineSending: "મોકલી રહ્યા છીએ…",
  offlineInvalid: "કૃપા કરીને નામ, 10 અંકનો મોબાઇલ નંબર, શ્રેણી, ₹1 થી ₹1,00,00,000 સુધીની પૂર્ણ રૂપિયાની રકમ અને રીત સાચી રીતે ભરો. ઇમેઇલ આપો તો માન્ય હોવો જોઈએ.",
  offlineServerError: "હાલ તમારી વિગતો મોકલી શકાઈ નથી. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો.",
  offlineThanksTitle: "આભાર! તમારી સહયોગની ઇચ્છા નોંધાઈ છે",
  offlineThanksBody: "આ માત્ર સહયોગની ઇચ્છાની નોંધ છે. કોઈ રકમ મળી નથી અને કોઈ રસીદ આપવામાં આવી નથી. મંડળની સમિતિ ટૂંક સમયમાં તમારો સંપર્ક કરશે.",
  supportCta: "સહયોગ આપો — ઓનલાઇન અથવા રોકડ/ચેક",
  testBadge: "TEST MODE — કોઈ વાસ્તવિક ચુકવણી થતી નથી",
  liveBadge: "LIVE MODE — વાસ્તવિક ચુકવણી થશે",
  title: "ઓનલાઇન સહયોગ (PayU)",
  intro: "તમારી વિગતો ભરો. પછી તમને PayU TEST પેજ પર મોકલવામાં આવશે. આ માત્ર પરીક્ષણ છે — કોઈ વાસ્તવિક દાન, રસીદ કે કર પ્રમાણપત્ર નથી.",
  liveIntro: "આ વાસ્તવિક PayU ચુકવણી છે. આગળ વધતા પહેલાં હેતુ અને રકમ ચકાસો. ચુકવણી PayU તરફથી સફળતાપૂર્વક ચકાસાય પછી જ તેને પ્રાપ્ત ગણવામાં આવશે; આ વેબસાઇટ આપમેળે રસીદ કે કર પ્રમાણપત્ર આપતી નથી.",
  nameLabel: "નામ (દાન જે નામે આપવાનું હોય તે)",
  fillerNameLabel: "નામ (દાન જે નામે આપવાનું હોય તે)",
  moneyDonorNameLabel: "હસ્તે — નાણાં આપનારનું નામ / Money donor name (વૈકલ્પિક)",
  emailLabel: "ઇમેઇલ",
  phoneLabel: "મોબાઇલ નંબર (10 અંક)",
  submit: "PayU TEST પર આગળ વધો",
  liveSubmit: "PayU LIVE પર ચુકવણી માટે આગળ વધો",
  invalid: "કૃપા કરીને લાલ રંગમાં દર્શાવેલી વિગતો સુધારો.",
  fieldErrors: {
    amountRequired: "કૃપા કરીને સહયોગ રકમ લખો.",
    amountDigits: "રકમ ફક્ત અંકોમાં, પૂર્ણ રૂપિયામાં લખો (દશાંશ કે ચિહ્ન વગર).",
    amountRange: "રકમ ₹1 થી ₹1,00,00,000 વચ્ચે હોવી જોઈએ.",
    categoryRequired: "કૃપા કરીને સહયોગનો હેતુ પસંદ કરો.",
    nameRequired: "કૃપા કરીને દાન જે નામે આપવાનું હોય તે નામ લખો.",
    nameInvalid: "કૃપા કરીને નામ ગુજરાતી અથવા અંગ્રેજી અક્ષરોમાં લખો; ઓછામાં ઓછા 2 અક્ષરો, અંકો કે ખાસ ચિહ્નો નહીં (મહત્તમ 60).",
    moneyDonorInvalid: "નાણાં આપનારનું નામ ગુજરાતી અથવા અંગ્રેજી અક્ષરોમાં લખો; અંકો કે ખાસ ચિહ્નો નહીં (મહત્તમ 80).",
    emailRequired: "કૃપા કરીને ઇમેઇલ લખો.",
    emailInvalid: "કૃપા કરીને માન્ય ઇમેઇલ લખો (ઉદા. name@example.com).",
    phoneRequired: "કૃપા કરીને મોબાઇલ નંબર લખો.",
    phoneInvalid: "મોબાઇલ નંબર 6, 7, 8 કે 9 થી શરૂ થતો 10 અંકનો હોવો જોઈએ.",
  },
  addressTooShort: "કૃપા કરીને સંપૂર્ણ સરનામું લખો. સરનામામાં ઓછામાં ઓછા 10 અક્ષરો હોવા જરૂરી છે.",
  notConfigured: "ઓનલાઇન ચુકવણી હાલ શરૂ થઈ શકી નથી. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો અથવા રોકડ / ચેક વિકલ્પ પસંદ કરો.",
  serverError: "હાલ ચુકવણી શરૂ થઈ શકી નથી. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો.",
  redirecting: "PayU પર મોકલી રહ્યા છીએ…",
  linkCta: "સહયોગ આપો — ઓનલાઇન અથવા રોકડ/ચેક",
  resultStatusBadge: "વ્યવહારની સ્થિતિ",
  unknownResultTitle: "વ્યવહારની વિગતો ઉપલબ્ધ નથી",
  unknownResultBody: "આ વ્યવહારની વિગતો ઉપલબ્ધ નથી. મદદ માટે WhatsApp પર સંપર્ક કરો.",
  resultTitle: { success: "PayU TEST વ્યવહાર ચકાસાયો", failure: "TEST વ્યવહાર સફળ થયો નથી", pending: "TEST વ્યવહારની ચકાસણી બાકી છે", initiated: "TEST વ્યવહાર પૂર્ણ થયો નથી", unknown: "વ્યવહાર મળ્યો નથી" },
  resultBody: {
    success: "PayU TEST દ્વારા પરીક્ષણની પુષ્ટિ થઈ છે. આ વાસ્તવિક દાન નથી; પ્રાપ્ત ભંડોળમાં ગણાતું નથી. કોઈ રસીદ કે કર પ્રમાણપત્ર આપવામાં આવતું નથી.",
    failure: "આ માત્ર PayU TEST વ્યવહાર છે. કોઈ વાસ્તવિક દાન મળ્યું નથી. તમે ફરી પરીક્ષણ કરી શકો છો.",
    pending: "PayU તરફથી અધિકૃત TEST ચકાસણી બાકી છે. આ વાસ્તવિક દાન કે પ્રાપ્ત ભંડોળ નથી.",
    initiated: "TEST વ્યવહાર પૂર્ણ થયો નથી અથવા ચકાસી શકાયો નથી. આ વાસ્તવિક દાન કે પ્રાપ્ત ભંડોળ નથી.",
    unknown: "આ વ્યવહારની વિગતો ઉપલબ્ધ નથી. મદદ માટે WhatsApp પર સંપર્ક કરો.",
  },
  liveResultTitle: { success: "PayU ચુકવણી ચકાસાઈ", failure: "PayU ચુકવણી સફળ થઈ નથી", pending: "PayU ચુકવણીની ચકાસણી બાકી છે", initiated: "PayU વ્યવહાર પૂર્ણ થયો નથી", unknown: "વ્યવહાર મળ્યો નથી" },
  liveResultBody: {
    success: "PayUના server verification દ્વારા ચુકવણી captured હોવાનું ચકાસાયું છે. સહયોગની સ્વીકૃતિ ઉપલબ્ધ છે; તે કર મુક્તિનું પ્રમાણપત્ર નથી.",
    failure: "PayUએ આ ચુકવણી સફળ દર્શાવી નથી. આ રકમ verified received totalમાં ગણાતી નથી.",
    pending: "PayU તરફથી authoritative verification બાકી છે. ચકાસણી થાય ત્યાં સુધી આ રકમ received totalમાં ગણાતી નથી.",
    initiated: "વ્યવહાર પૂર્ણ થયો નથી અથવા authoritative રીતે ચકાસી શકાયો નથી. આ રકમ received totalમાં ગણાતી નથી.",
    unknown: "આ વ્યવહારની વિગતો ઉપલબ્ધ નથી. મદદ માટે WhatsApp પર સંપર્ક કરો.",
  },
};

type SupportProject = {
  image?: string;
  institution: string;
  title: string;
  amount: number;
  amountLabel: string;
  subtitle: string;
  humanLine: string;
  description: string;
  highlight?: string;
  donors?: { label: string; amount: number; amountLabel: string }[];
};

export const supportProjects: SupportProject[] = [
  {
    image: proposedHostelPhoto.url,
    institution: "શ્રી જોટાણા કેળવણી મંડળ",
    title: "વિદ્યાર્થીઓ માટે નવી આધુનિક હોસ્ટેલ",
    amount: 20000000,
    amountLabel: "₹2 કરોડ",
    subtitle: "સુરક્ષિત નિવાસ • સગવડભર્યું વાતાવરણ • સફળ ભવિષ્ય",
    humanLine: "જ્યારે કોઈ વિદ્યાર્થી પોતાના ગામથી જોટાણા આવે, ત્યારે શિક્ષણની સાથે તેને એક સુરક્ષિત ઘર પણ જોઈએ.",
    description: "ડિપ્લોમા, ITI અને Vocational Trainingના વિદ્યાર્થીઓ માટે આધુનિક અને સુરક્ષિત હોસ્ટેલ વિકસાવવાનો સંકલ્પ.",
    highlight: "પ્રોજેક્ટનો વ્યાપ ટ્રસ્ટની પુષ્ટિને આધીન",
    donors: [
      { label: "હોસ્ટેલ નામકરણ", amount: 20000000, amountLabel: "₹2 કરોડ" },
      { label: "ભોજનાલય", amount: 2500000, amountLabel: "₹25 લાખ" },
      { label: "રસોડું", amount: 1100000, amountLabel: "₹11 લાખ" },
      { label: "ગેમ્સ રૂમ", amount: 1100000, amountLabel: "₹11 લાખ" },
      { label: "લાઇબ્રેરી", amount: 1100000, amountLabel: "₹11 લાખ" },
      { label: "વ્યક્તિગત રૂમ દાતા", amount: 500000, amountLabel: "₹5 લાખ પ્રતિ રૂમ" },
    ],
  },
  {
    image: mahavirRenovationPhoto.url,
    institution: "મહાવીર છાત્રાલય",
    title: "મહાવીર છાત્રાલયનું રિનોવેશન અને આધુનિકીકરણ",
    amount: 10000000,
    amountLabel: "₹1 કરોડ",
    subtitle: "સુરક્ષિત નિવાસ • આત્મવિશ્વાસ • શિક્ષણ",
    humanLine: "સુરક્ષિત આવાસ માત્ર છત નથી — તે આત્મવિશ્વાસ સાથે આગળ વધવાની જગ્યા છે.",
    description: "મહાવીર છાત્રાલયનું રિનોવેશન અને આધુનિકીકરણ કરવાનો સંકલ્પ; અંતિમ વ્યાપ અને વિગતો ટ્રસ્ટની પુષ્ટિને આધીન છે.",
    donors: [
      { label: "રિનોવેશન અને આધુનિકીકરણ", amount: 10000000, amountLabel: "₹1 કરોડ" },
    ],
  },
  {
    image: ramBusPhoto.url,
    institution: "શ્રી રામ સર્વ વિદ્યાલય",
    title: "શ્રી રામ સર્વ વિદ્યાલય માટે નવી સ્કૂલ બસ",
    amount: 3500000,
    amountLabel: "₹35 લાખ",
    subtitle: "શિક્ષણ સુધી પહોંચનો વધુ સરળ માર્ગ",
    humanLine: "શિક્ષણ સુધીનો રસ્તો સરળ બને, તો શીખવાની તક વધુ નજીક આવે.",
    description: "વિદ્યાર્થીઓ માટે સુરક્ષિત અને સુવિધાજનક પરિવહન સુવિધા ઉપલબ્ધ કરાવવાનો સંકલ્પ.",
  },
  {
    image: jankiBusPhoto.url,
    institution: "શ્રી જાનકી કન્યા વિદ્યાલય",
    title: "શ્રી જાનકી કન્યા વિદ્યાલય માટે નવી સ્કૂલ બસ",
    amount: 3500000,
    amountLabel: "₹35 લાખ",
    subtitle: "સુરક્ષિત મુસાફરીથી શિક્ષણ સુધી",
    humanLine: "એક બસ… અને કદાચ કોઈ દીકરી માટે શિક્ષણ સુધી પહોંચવાનો નવો રસ્તો.",
    description: "વિદ્યાર્થીઓ માટે વધુ સરળ, સુવિધાજનક અને સુરક્ષિત મુસાફરીની સુવિધા ઊભી કરવાનો સંકલ્પ.",
  },
  {
    image: proposedAiLabPhoto.url,
    institution: "ડૉ. નટુભાઈ પી. પટેલ પોલિટેકનિક",
    title: "AI & Emerging Technology Lab",
    amount: 3500000,
    amountLabel: "₹35 લાખ",
    subtitle: "ભવિષ્યની ટેકનોલોજી — આજના વિદ્યાર્થીઓ માટે",
    humanLine: "આજના વિદ્યાર્થીઓને આવતીકાલની ટેકનોલોજી સાથે પરિચિત કરવાની એક શરૂઆત.",
    description: "Artificial Intelligence અને નવી ટેકનોલોજીના પ્રાયોગિક શિક્ષણ માટે આધુનિક લેબોરેટરી વિકસાવવાનો સંકલ્પ.",
  },
  {
    image: sanskarCentrePhoto.url,
    institution: "શ્રી જોટાણા કેળવણી મંડળ",
    title: "સંસ્કાર કેન્દ્ર — ગામની બહેનો માટે પ્રવૃત્તિ કેન્દ્ર",
    amount: 2500000,
    amountLabel: "₹25 લાખ",
    subtitle: "સંસ્કાર • સંસ્કૃતિ • મહિલા વિકાસ • સમુદાય",
    humanLine: "જ્યાં સંસ્કાર, સંસ્કૃતિ અને સમુદાય સાથે મળીને નવી પેઢીને ઘડે.",
    description: "જોટાણા ગામમાં સંસ્કાર, સંસ્કૃતિ, જ્ઞાન, મહિલા વિકાસ અને સામાજિક જોડાણ માટે વિવિધ પ્રવૃત્તિઓનું કેન્દ્ર વિકસાવવાનો સંકલ્પ.",
  },
  {
    image: scholarshipPhoto.url,
    institution: "શ્રી જોટાણા કેળવણી મંડળની તમામ સંસ્થાઓ",
    title: "જરૂરિયાતમંદ વિદ્યાર્થીઓને શૈક્ષણિક સહાય અને તમામ સંસ્થાઓનો વિકાસ",
    amount: 2500000,
    amountLabel: "₹25 લાખ",
    subtitle: "શિક્ષણ માટે તક — ક્ષમતા માટે પ્રોત્સાહન",
    humanLine: "ક્ષમતા હોય ત્યારે માત્ર આર્થિક કારણો શિક્ષણના માર્ગમાં અવરોધ ન બને.",
    description: "આર્થિક પરિસ્થિતિને કારણે શિક્ષણમાં અવરોધ ન આવે તે માટે જરૂરિયાતમંદ અને યોગ્ય વિદ્યાર્થીઓને શૈક્ષણિક સહાય માટેનો સંકલ્પ.",
  },
];

export const connectCard = {
  mandalEnglish: "SHREE JOTANA KELAVANI MANDAL",
  tagline: "આપણું ગૌરવ, આપણો પરિવાર",
  actionHeading: "તમારે શું કરવું છે?",
  actionDetails: ["ઇતિહાસ અને કાર્યક્રમ", "Alumni Registration", "શૈક્ષણિક વિકાસ અને ભવિષ્ય", "WhatsApp Community", "Google Maps"],
  aboutHeading: "૭૫મા વર્ષમાં પ્રવેશેલો શૈક્ષણિક વારસો",
  aboutBody: "શ્રી જોટાણા કેળવણી મંડળ એક ટ્રસ્ટ છે, જેની શૈક્ષણિક સફરમાં અનેક સંસ્થાઓ અને પેઢીઓ જોડાયેલી છે. શ્રી રામ સર્વ વિદ્યાલય આ શૈક્ષણિક પરિવારની સૌથી જૂની સંસ્થા છે. મહાવીર છાત્રાલય ઐતિહાસિક વિદ્યાર્થી નિવાસ તરીકે આ વારસાની મહત્વપૂર્ણ કડી છે.",
  programmeHeading: "મહોત્સવની માહિતી અને કાર્યક્રમ",
  programmeBody: "શૈક્ષણિક વારસાની ઉજવણી • ભૂતપૂર્વ વિદ્યાર્થીઓ અને શિક્ષકોનું પુનર્મિલન • ભવિષ્યની દિશા",
  programmeNotice: programmeDownload.description,
  developmentHeading: "SJKM વિકાસ સંકલ્પો",
  developmentBody: "શ્રી જોટાણા કેળવણી મંડળની સંસ્થાઓને વધુ સશક્ત બનાવવા અને આવતી પેઢી માટે શિક્ષણનું ભવિષ્ય ઘડવા માટેના વિકાસ સંકલ્પો. શ્રી રામ સર્વ વિદ્યાલય આ સફરનું મહત્વપૂર્ણ કેન્દ્ર છે.",
  developmentThemes: ["વિદ્યાર્થીઓ માટે આધુનિક હોસ્ટેલ", "શ્રી રામ સર્વ વિદ્યાલય માટે નવી સ્કૂલ બસ", "AI & Emerging Technology Lab", "Student Scholarship Fund"],
  developmentCta: "વિકાસ સંકલ્પોની વિગતો જુઓ",
  trust: "શ્રી જોટાણા કેળવણી મંડળ, જોટાણા",
  journey: "૭૫મા વર્ષની શૈક્ષણિક સફર",
  campaign: "અમૃત મહોત્સવ ૨૦૨૬",
  dates: "૨૬ અને ૨૭ ડિસેમ્બર, ૨૦૨૬",
  values: "શિક્ષણ • સંસ્કાર • સમાજસેવા",
  links: [
    { title: "અમૃત મહોત્સવ વિશે જાણો", detail: "૭૫મા વર્ષમાં પ્રવેશેલો શૈક્ષણિક વારસો અને મહોત્સવની માહિતી", href: "https://jotana-amrut-mahotsav-2026.lovable.app" },
    { title: "ભૂતપૂર્વ વિદ્યાર્થી તરીકે નોંધણી કરો", detail: "ભૂતપૂર્વ વિદ્યાર્થીઓ માટે નોંધણી", href: "https://tinyurl.com/Jotanaschool" },
    { title: "SJKM વિકાસ સંકલ્પો", detail: "શૈક્ષણિક વિકાસ અને ભવિષ્યની પહેલ", href: "https://jotana-amrut-mahotsav-2026.lovable.app/support" },
    { title: "અમારી સાથે જોડાઓ", detail: "અમૃત મહોત્સવ WhatsApp Community", href: "https://chat.whatsapp.com/KoAWprLmNFuEzkLk6Dnd9p" },
    { title: "સ્થળ અને લોકેશન", detail: "Google Maps પર સ્થળ જુઓ", href: "https://maps.app.goo.gl/oxhKV8WUVWYMDqs9A" },
  ] as const,
  contacts: [
    { title: "મહોત્સવની માહિતી અને સામાન્ય સંપર્ક", number: "9081388830", international: "919081388830" },
    { title: "વિકાસ સંકલ્પો અને સહયોગ અંગે પૂછપરછ", number: "9081388831", international: "919081388831" },
    { title: "યાદો, જૂના ફોટા અને અનુભવો શેર કરવા", number: "9081388832", international: "919081388832" },
  ],
  socials: [
    { title: "Facebook", href: "https://www.facebook.com/profile.php?id=61594921593981" },
    { title: "Instagram", href: "https://www.instagram.com/amrutparv26/" },
    { title: "YouTube", href: "https://youtube.com/@jotanaamrutmahotsav?si=FEedgnTi_K1b4K26" },
  ],
  website: "https://sjkm.org",
  websiteLabel: "મંડળની સત્તાવાર વેબસાઇટ",
  memories: {
    heading: "તમારી યાદો, આપણો વારસો ❤️",
    intro: "જોટાણા, શાળા, શિક્ષકો અને મિત્રો સાથે જોડાયેલી તમારી કોઈ ખાસ યાદ છે?",
    body: "તમારો અનુભવ, જૂનો ફોટો અથવા કોઈ યાદગાર પ્રસંગ અમારી સાથે શેર કરો. તમારી યાદો જોટાણાના શૈક્ષણિક વારસાને વધુ જીવંત બનાવશે.",
    closing: "ચાલો... ફરી એકવાર જોડાઈએ!",
    cta: "તમારી યાદો શેર કરો",
    href: `https://wa.me/919081388832?text=${encodeURIComponent("નમસ્તે, અમૃત મહોત્સવ ૨૦૨૬ માટે હું મારી શાળા સાથે જોડાયેલી યાદો, અનુભવ અથવા જૂનો ફોટો શેર કરવા માગું છું.")}`,
  },
  institutionHeading: "મંડળ સંચાલિત શૈક્ષણિક સંસ્થાઓ અને છાત્રાલય",
  institutions: [
    { name: "શ્રી રામ સર્વ વિદ્યાલય", year: "1957" },
    { name: "શ્રી જાનકી કન્યા વિદ્યાલય", year: "1987" },
    { name: "Genious Child English Medium School", year: "2006" },
    { name: "Dr. N. P. Patel ITI", year: "2007" },
    { name: "Dr. Natubhai P. Patel Polytechnic", year: "2014" },
    { name: "મહાવીર છાત્રાલય", year: "1957" },
  ],
  institutionLink: "મંડળની સત્તાવાર વેબસાઇટ જુઓ →",
  footer: "એક ટ્રસ્ટ • અનેક શૈક્ષણિક સંસ્થાઓ • અનેક પેઢીઓ • ૭૫મા વર્ષમાં પ્રવેશેલો શૈક્ષણિક વારસો",
};


// Final approved poster reading order; legacy information links remain unchanged.
export const connectPosterNavigation = [
  { title: connectCard.links[0].title, href: "/" },
  { title: connectCard.links[1].title, href: connectCard.links[1].href },
  { title: "શ્રી જોટાણા કેળવણી મંડળના વિકાસ સંકલ્પો", href: "/support" },
  { title: "તમારી જૂની યાદો શેર કરો", href: connectCard.memories.href },
  { title: connectCard.links[4].title, href: connectCard.links[4].href },
  { title: connectCard.links[3].title, href: connectCard.links[3].href },
] as const;

// Percentage coordinates measured against the final uncropped 1024×1536 posters.
export const connectPosterLayout = {
  main: [
    { left: 4.3, top: 52.5, width: 91.4, height: 5.5 },
    { left: 4.3, top: 58.6, width: 91.4, height: 5.5 },
    { left: 4.3, top: 64.7, width: 91.4, height: 5.8 },
    { left: 4.3, top: 71, width: 91.4, height: 5.6 },
    { left: 4.3, top: 77.2, width: 91.4, height: 5.8 },
    { left: 4.3, top: 83.6, width: 91.4, height: 6.1 },
  ],
  contacts: [
    { phone: { left: 10, top: 20.8, width: 21, height: 2.6 }, call: { left: 3.5, top: 23.8, width: 14.2, height: 3.3 }, whatsapp: { left: 18.3, top: 23.8, width: 14.7, height: 3.3 } },
    { phone: { left: 42.1, top: 20.8, width: 21, height: 2.6 }, call: { left: 35.6, top: 23.8, width: 14.2, height: 3.3 }, whatsapp: { left: 50.4, top: 23.8, width: 14.7, height: 3.3 } },
    { phone: { left: 74.2, top: 20.8, width: 21, height: 2.6 }, call: { left: 67.7, top: 23.8, width: 14.2, height: 3.3 }, whatsapp: { left: 82.5, top: 23.8, width: 14.4, height: 3.3 } },
  ],
  socials: [
    { left: 42, top: 6.4, width: 18.1, height: 5 },
    { left: 23, top: 6.4, width: 18.1, height: 5 },
    { left: 60.9, top: 6.4, width: 16.7, height: 5 },
  ],
  community: { left: 2.6, top: 6.4, width: 19.4, height: 5 },
  website: { left: 78.3, top: 6.4, width: 19.3, height: 5 },
  development: { left: 51, top: 83.6, width: 46.5, height: 5.5 },
};

// Verified LIVE donation-success page copy (/donate/result). Values shown come only from the authorized receipt response.
export const donationSuccessContent = {
  headline: "દાન સફળતાપૂર્વક પ્રાપ્ત થયું!",
  thanks: "હૃદયપૂર્વક આભાર!",
  body: "આપના ઉદાર સહયોગ બદલ શ્રી જોટાણા કેળવણી મંડળ આપનો અંતઃકરણપૂર્વક આભાર માને છે. આપનું દાન જોટાણાની ૭૫ વર્ષની ગૌરવશાળી શૈક્ષણિક પરંપરાને વધુ મજબૂત બનાવશે.",
  englishThanks: "Thank you for your generous donation to Shree Jotana Kelavani Mandal.",
  detailsHeading: "દાનની વિગતો / Donation Details",
  labels: { donor: "દાતાનું નામ / Donor", receipt: "પાવતી નં. / Receipt No.", amount: "દાનની રકમ / Amount", purpose: "દાનનો હેતુ / Purpose", date: "ચુકવણી તારીખ / Payment Date", status: "ચુકવણી સ્થિતિ / Status", txn: "ટ્રાન્ઝેક્શન ID / Transaction ID", payu: "PayU સંદર્ભ / PayU Reference" },
  statusVerified: "સફળ – PayU દ્વારા ચકાસાયેલ / Verified",
  loading: "દાનની વિગતો તૈયાર થઈ રહી છે…",
  receiptHeading: "તમારી દાનની પાવતી તૈયાર છે",
  receiptBody: "આપની પાવતી PDF સ્વરૂપે ડાઉનલોડ કરો, છાપો અથવા નીચે જુઓ.",
  receiptDownload: "પાવતી ડાઉનલોડ કરો (PDF)",
  connectHeading: "અમૃત મહોત્સવ સાથે જોડાઓ",
  connectBody: "૧૯૫૨થી ચાલતી શૈક્ષણિક સેવાની ૭૫ વર્ષની યાત્રાના કાર્યક્રમો, યાદો અને સંપર્ક માટે અમૃત મહોત્સવ ડિજિટલ કનેક્ટ સાથે જોડાઓ.",
  connectUrl: "https://sjkmjotana.org/connect",
  donateAgain: "ફરીથી દાન કરો",
  share: "દાનની પેમેન્ટ લિંક શેર કરો",
  shareUrl: "https://sjkmjotana.org/donate",
  shareText: "અમૃત મહોત્સવ 2026 – શ્રી જોટાણા કેળવણી મંડળને સહયોગ આપો:",
  shareWhatsApp: "WhatsApp પર શેર કરો",
  copied: "લિંક કૉપિ થઈ ગઈ",
  copyLink: "લિંક કૉપિ કરો",
  closing: "આપનો સહયોગ અમારી પ્રેરણા છે. ફરી એકવાર હૃદયપૂર્વક આભાર.",
  footerEnglish: "Thank you for your generous contribution. Your support strengthens our educational legacy.",
  trust: "શ્રી જોટાણા કેળવણી મંડળ, જોટાણા",
  event: "અમૃત મહોત્સવ ૨૦૨૬ | ૧૯૫૨–૨૦૨૬",
} as const;

// Donor payment/receipt support tickets: every donor-facing string is English first, then " – " and Gujarati.
const bi = (en: string, gu: string) => `${en} – ${gu}`;
export const supportTicketContent = {
  heading: bi("Payment or Receipt Problem?", "પેમેન્ટ અથવા રસીદ સંબંધિત સમસ્યા?"),
  intro: bi(
    "Use this form if you paid but did not receive a receipt, your payment status did not update, the amount was deducted but the payment shows failed or pending, or you have another payment issue. Submitting creates a support ticket and the SJKM team will investigate.",
    "જો આપે ચુકવણી કરી હોય પણ રસીદ ન મળી હોય, ચુકવણીની સ્થિતિ અપડેટ ન થઈ હોય, રકમ કપાઈ ગઈ હોય પણ ચુકવણી નિષ્ફળ અથવા બાકી દેખાતી હોય, અથવા અન્ય કોઈ ચુકવણી સમસ્યા હોય તો આ ફોર્મ ભરો. ફોર્મ મોકલવાથી ટિકિટ બનશે અને SJKM ટીમ તપાસ કરશે.",
  ),
  open: bi("Report a problem", "સમસ્યા જણાવો"),
  notPayment: bi("This form does not take or confirm any payment.", "આ ફોર્મ કોઈ ચુકવણી લેતું કે પુષ્ટિ કરતું નથી."),
  name: bi("Donor Full Name", "દાતાનું પૂરું નામ"),
  namePlaceholder: bi("Enter full name", "પૂરું નામ લખો"),
  phone: bi("Mobile Number (10 digits)", "મોબાઇલ નંબર (10 અંક)"),
  phonePlaceholder: bi("10-digit mobile number", "10 અંકનો મોબાઇલ નંબર"),
  email: bi("Email (optional)", "ઇમેઇલ (વૈકલ્પિક)"),
  emailPlaceholder: bi("name@example.com", "ઇમેઇલ સરનામું"),
  problemType: bi("Problem Type", "સમસ્યાનો પ્રકાર"),
  problemPlaceholder: bi("Select problem type", "સમસ્યાનો પ્રકાર પસંદ કરો"),
  reference: bi("Transaction ID / PayU Reference (optional)", "ટ્રાન્ઝેક્શન ID / PayU સંદર્ભ (વૈકલ્પિક)"),
  referencePlaceholder: bi("e.g. SJKM… or PayU ID", "ઉદા. SJKM… અથવા PayU ID"),
  description: bi("Problem Description (optional)", "સમસ્યાનું વર્ણન (વૈકલ્પિક)"),
  descriptionPlaceholder: bi("Describe what happened", "શું થયું તે લખો"),
  submit: bi("Submit Ticket", "ટિકિટ મોકલો"),
  submitting: bi("Submitting…", "મોકલાઈ રહ્યું છે…"),
  errName: bi("Please enter your full name (at least 2 letters).", "કૃપા કરીને આપનું પૂરું નામ લખો (ઓછામાં ઓછા 2 અક્ષર)."),
  errPhone: bi("Please enter a valid 10-digit mobile number.", "કૃપા કરીને માન્ય 10 અંકનો મોબાઇલ નંબર લખો."),
  errEmail: bi("Please enter a valid email or leave it blank.", "કૃપા કરીને માન્ય ઇમેઇલ લખો અથવા ખાલી રાખો."),
  errProblem: bi("Please select a problem type.", "કૃપા કરીને સમસ્યાનો પ્રકાર પસંદ કરો."),
  errReference: bi("Reference must be 100 characters or fewer.", "સંદર્ભ 100 અક્ષર સુધી જ હોવો જોઈએ."),
  errDescription: bi("Description must be 1000 characters or fewer.", "વર્ણન 1000 અક્ષર સુધી જ હોવું જોઈએ."),
  errSubmit: bi("The ticket could not be submitted. Please try again or call the helpline.", "ટિકિટ મોકલી શકાઈ નહીં. કૃપા કરીને ફરી પ્રયાસ કરો અથવા હેલ્પલાઇન પર ફોન કરો."),
  doneTitle: bi("Ticket submitted", "ટિકિટ મોકલાઈ ગઈ"),
  doneNumber: bi("Your ticket number", "આપનો ટિકિટ નંબર"),
  doneBody: bi("Please save this ticket number. The SJKM team will investigate and contact you.", "કૃપા કરીને આ ટિકિટ નંબર સાચવી રાખો. SJKM ટીમ તપાસ કરીને આપનો સંપર્ક કરશે."),
  problemTypes: {
    receipt_not_received: bi("Payment successful but receipt not received", "ચુકવણી સફળ પણ રસીદ મળી નથી"),
    deducted_not_updated: bi("Amount deducted but payment not updated", "રકમ કપાઈ પણ ચુકવણી અપડેટ થઈ નથી"),
    payment_pending: bi("Payment pending", "ચુકવણી બાકી દેખાય છે"),
    failed_but_deducted: bi("Payment failed but amount deducted", "ચુકવણી નિષ્ફળ પણ રકમ કપાઈ"),
    other: bi("Other", "અન્ય"),
  },
} as const;
