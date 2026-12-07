// Deterministic Gujarati-script → ASCII Latin transliteration used ONLY for PayU `firstname`.
// The original donor_name is always stored and printed unchanged. Scheme: simplified common
// Indian-name romanization (ITRANS-derived, no diacritics): inherent "a" after consonants unless a
// matra or virama follows; a word-final inherent "a" is dropped in multi-syllable words
// (પટેલ → Patel, ધવલ → Dhaval); anusvara is "m" before p/ph/b/bh/m, otherwise "n".
// Names with no Gujarati characters are returned unchanged. Returns null when no safe name results.
const V: Record<string, string> = { "અ": "a", "આ": "a", "ઇ": "i", "ઈ": "i", "ઉ": "u", "ઊ": "u", "ઋ": "ru", "ૠ": "ru", "ઌ": "lu", "ૡ": "lu",
  "ઍ": "e", "એ": "e", "ઐ": "ai", "ઑ": "o", "ઓ": "o", "ઔ": "au", "ૐ": "om" };
const M: Record<string, string> = { "ા": "a", "િ": "i", "ી": "i", "ુ": "u", "ૂ": "u", "ૃ": "ri", "ૄ": "ri", "ૢ": "lu", "ૣ": "lu",
  "ૅ": "e", "ે": "e", "ૈ": "ai", "ૉ": "o", "ો": "o", "ૌ": "au" };
const C: Record<string, string> = { "ક": "k", "ખ": "kh", "ગ": "g", "ઘ": "gh", "ઙ": "n", "ચ": "ch", "છ": "chh", "જ": "j", "ઝ": "jh", "ઞ": "n",
  "ટ": "t", "ઠ": "th", "ડ": "d", "ઢ": "dh", "ણ": "n", "ત": "t", "થ": "th", "દ": "d", "ધ": "dh", "ન": "n", "પ": "p", "ફ": "f", "બ": "b",
  "ભ": "bh", "મ": "m", "ય": "y", "ર": "r", "લ": "l", "ળ": "l", "વ": "v", "શ": "sh", "ષ": "sh", "સ": "s", "હ": "h" };
const VIRAMA = "્", NUKTA = "઼", LABIAL = /^[pbm]/;
const GUJ = /[\u0A80-\u0AFF]/u;
export const PAYU_NAME_MAX = 60;

export function payuName(input: string): string | null {
  const s = input.normalize("NFC").trim();
  if (!GUJ.test(s)) return /^[A-Za-z][A-Za-z .'’-]*$/.test(s) && s.length <= PAYU_NAME_MAX ? s : null;
  const ch = [...s];
  const words: string[] = [];
  let word = "", syllables = 0;
  const flush = () => { if (word) words.push(word); word = ""; syllables = 0; };
  let out = "";
  for (let i = 0; i < ch.length; i++) {
    const c = ch[i]!;
    if (/[A-Za-z]/.test(c)) { word += c; syllables++; continue; }
    if (V[c]) { word += V[c]; syllables++; continue; }
    if (C[c]) {
      let j = i + 1;
      if (ch[j] === NUKTA) j++;
      const next = ch[j];
      word += C[c];
      if (next && M[next]) { word += M[next]; i = j; syllables++; }
      else if (next === VIRAMA) { i = j; }
      else {
        i = j - 1;
        const wordEnds = next === undefined || !(C[next] || V[next] || M[next] || "ંઁઃ".includes(next) || /[A-Za-z]/.test(next));
        if (!(wordEnds && syllables > 0)) word += "a";
        syllables++;
      }
      continue;
    }
    if (c === "ં" || c === "ઁ") { const nx = ch[i + 1]; word += nx && C[nx] && LABIAL.test(C[nx]) ? "m" : "n"; continue; }
    if (c === "ઃ") { word += "h"; continue; }
    if (c === "ઽ") { word += "'"; continue; }
    if (c === " " || c === "." || c === "-" || c === "'" || c === "’") { flush(); words.push(c === "’" ? "'" : c); continue; }
    return null; // unmappable Gujarati sign: reject rather than drop or replace
  }
  flush();
  out = words.map(w => /^[a-z]/.test(w) ? w[0]!.toUpperCase() + w.slice(1) : w).join("").replace(/ +/g, " ").trim();
  return /^[A-Za-z][A-Za-z .'-]*$/.test(out) && out.length <= PAYU_NAME_MAX ? out : null;
}
