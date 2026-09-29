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
import heroImage from "@/assets/jotana-hero.jpg";
import boysHostelImage from "@/assets/project-boys-hostel.jpg";
import girlsHostelImage from "@/assets/project-girls-hostel.jpg";
import busImage from "@/assets/project-school-bus.jpg";
import aiLabImage from "@/assets/project-ai-lab.jpg";
import reunionImage from "@/assets/alumni-reunion.jpg";
import campusImage from "@/assets/campus-today.jpg";

export const event = {
  gujaratiTitle: "જોટાણા અમૃત મહોત્સવ 2026",
  englishTitle: "Jotana Amrut Mahotsav 2026",
  organiser: "Shri Jotana Kelavani Mandal",
  years: "1952–2027",
  dates: "26 & 27 December 2026",
  whatsapp: ["919081388830", "919081388831", "919081388832"],
  heroImage,
  organiserGujarati: "શ્રી જોટાણા કેળવણી મંડળ",
  message: "75 વર્ષનો વારસો માત્ર ઉજવવાનો નથી, આગામી પેઢીઓ માટે આગળ વધારવાનો છે.",
};

export const journey = [
  { year: "1952", label: "શરૂઆત", copy: "શિક્ષણના સંકલ્પ સાથે એક ઉજ્જવળ યાત્રાનો આરંભ." },
  { year: "વર્ષો", label: "શિક્ષણનો વિસ્તાર", copy: "નવી પેઢીઓ, નવા અભ્યાસક્રમો અને સતત વિકસતી સંસ્થા." },
  { year: "આજ", label: "સંસ્થાનો વિકાસ", copy: "શિક્ષણ, કૌશલ્ય અને મૂલ્યો સાથે ધબકતું કેમ્પસ." },
  { year: "2026", label: "અમૃત મહોત્સવ", copy: "શિક્ષકો, Alumni અને સમગ્ર જોટાણા પરિવારનું પુનર્મિલન." },
  { year: "2027+", label: "નવા ભવિષ્યની દિશા", copy: "ટેકનોલોજી, સુવિધા અને તકો સાથે આગામી 75 વર્ષ તરફ." },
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
    title: "વિદ્યાર્થીઓ માટે આધુનિક હોસ્ટેલ",
    subtitle: "સુરક્ષિત નિવાસ • સગવડભર્યું વાતાવરણ • સફળ ભવિષ્ય",
    summary: "ડિપ્લોમા, ITI અને Vocational Trainingના વિદ્યાર્થીઓ માટે આધુનિક અને સુરક્ષિત હોસ્ટેલનું નિર્માણ.",
    highlight: "30 રૂમ — પ્રથમ તબક્કો",
    contributions: [
      ["હોસ્ટેલ નામકરણ", "₹2 કરોડ"],
      ["ડાઇનિંગ હોલ", "₹25 લાખ"],
      ["કિચન", "₹11 લાખ"],
      ["ગેમ્સ રૂમ", "₹11 લાખ"],
      ["લાઇબ્રેરી", "₹11 લાખ"],
      ["રૂમ સહયોગ", "₹5 લાખ"],
    ],
    ctas: ["પ્રોજેક્ટ જાણો", "સહયોગ આપો"],
  },
  {
    icon: GraduationCap,
    image: girlsHostelImage,
    title: "કન્યા શિક્ષણ માટે સુરક્ષિત આવાસ",
    subtitle: "સુરક્ષિત નિવાસ • આત્મવિશ્વાસ • શિક્ષણ",
    summary: "હાલના મહાવીર છાત્રાલયને વધુ સુવિધાયુક્ત અને સુરક્ષિત Girls Hostel તરીકે વિકસાવવાનું આયોજન.",
    highlight: "મહાવીર છાત્રાલયનું નવીનીકરણ",
    contributions: [
      ["સંપૂર્ણ નવીનીકરણ", "₹75 લાખ"],
      ["એક રૂમ", "₹2.51 લાખ"],
      ["નવીનીકરણ સહયોગ", "₹11 લાખ"],
    ],
    ctas: ["વિગતો જુઓ"],
  },
  {
    icon: Bus,
    image: busImage,
    title: "શ્રી જાનકી કન્યા વિદ્યાલય માટે નવી સ્કૂલ બસ",
    subtitle: "સલામત સફર • નિયમિત શિક્ષણ • નિશ્ચિંત પરિવાર",
    summary: "સુરક્ષિત મુસાફરીથી શિક્ષણ સુધી — દરેક દીકરી માટે વધુ સરળ અને સુરક્ષિત માર્ગ.",
    highlight: "લક્ષ્ય સહયોગ — ₹31 લાખ",
    contributions: [],
    ctas: ["આ પ્રોજેક્ટમાં સહભાગી બનો"],
  },
  {
    icon: FlaskConical,
    image: aiLabImage,
    title: "ભવિષ્યની ટેકનોલોજી — આજના વિદ્યાર્થીઓ માટે",
    subtitle: "AI Laboratory at Dr. N. P. Patel Polytechnic",
    summary: "વિદ્યાર્થીઓને Artificial Intelligence અને નવી Technologyની પ્રાયોગિક સમજ મળે તે માટે આધુનિક AI Laboratory વિકસાવવાનો સંકલ્પ.",
    highlight: "લક્ષ્ય સહયોગ — ₹35 લાખ",
    contributions: [],
    ctas: ["પ્રોજેક્ટ જાણો", "સહયોગ આપો"],
  },
];

export const developmentSection = {
  eyebrow: "શિક્ષણથી સશક્ત ભવિષ્ય",
  title: "આવતીકાલનું જોટાણા — આજે સાથે મળીને બનાવીએ",
  intro: [
    "75 વર્ષની શૈક્ષણિક યાત્રા આપણો ગૌરવ છે. હવે આ વારસાને વધુ સશક્ત, આધુનિક અને ઉજ્જવળ ભવિષ્ય તરફ લઈ જવાનો સમય છે.",
    "આપનો સહયોગ કોઈ એક ઈમારત પૂરતો નથી — તે અનેક વિદ્યાર્થીઓના ભવિષ્યમાં રોકાણ છે.",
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
