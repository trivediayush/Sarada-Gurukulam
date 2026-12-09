export type ScriptScheme = 'devanagari' | 'iast' | 'slp1';

const SLP1_VOWELS: ReadonlyArray<readonly [string, string, string]> = [
  ['a', 'अ', ''],
  ['A', 'आ', 'ा'],
  ['i', 'इ', 'ि'],
  ['I', 'ई', 'ी'],
  ['u', 'उ', 'ु'],
  ['U', 'ऊ', 'ू'],
  ['f', 'ऋ', 'ृ'],
  ['F', 'ॠ', 'ॄ'],
  ['x', 'ऌ', 'ॢ'],
  ['X', 'ॡ', 'ॣ'],
  ['e', 'ए', 'े'],
  ['E', 'ऐ', 'ै'],
  ['o', 'ओ', 'ो'],
  ['O', 'औ', 'ौ'],
];

const SLP1_CONSONANTS: ReadonlyArray<readonly [string, string, string]> = [
  ['k', 'क', 'k'],
  ['K', 'ख', 'kh'],
  ['g', 'ग', 'g'],
  ['G', 'घ', 'gh'],
  ['N', 'ङ', 'ṅ'],
  ['c', 'च', 'c'],
  ['C', 'छ', 'ch'],
  ['j', 'ज', 'j'],
  ['J', 'झ', 'jh'],
  ['Y', 'ञ', 'ñ'],
  ['w', 'ट', 'ṭ'],
  ['W', 'ठ', 'ṭh'],
  ['q', 'ड', 'ḍ'],
  ['Q', 'ढ', 'ḍh'],
  ['R', 'ण', 'ṇ'],
  ['t', 'त', 't'],
  ['T', 'थ', 'th'],
  ['d', 'द', 'd'],
  ['D', 'ध', 'dh'],
  ['n', 'न', 'n'],
  ['p', 'प', 'p'],
  ['P', 'फ', 'ph'],
  ['b', 'ब', 'b'],
  ['B', 'भ', 'bh'],
  ['m', 'म', 'm'],
  ['y', 'य', 'y'],
  ['r', 'र', 'r'],
  ['l', 'ल', 'l'],
  ['v', 'व', 'v'],
  ['S', 'श', 'ś'],
  ['z', 'ष', 'ṣ'],
  ['s', 'स', 's'],
  ['h', 'ह', 'h'],
];

const IAST_VOWELS: ReadonlyArray<readonly [string, string]> = [
  ['ai', 'E'],
  ['au', 'O'],
  ['ā', 'A'],
  ['ī', 'I'],
  ['ū', 'U'],
  ['ṝ', 'F'],
  ['ṛ', 'f'],
  ['ḹ', 'X'],
  ['ḷ', 'x'],
  ['a', 'a'],
  ['i', 'i'],
  ['u', 'u'],
  ['e', 'e'],
  ['o', 'o'],
];

const IAST_CONSONANTS: ReadonlyArray<readonly [string, string]> = [
  ['kh', 'K'],
  ['gh', 'G'],
  ['ch', 'C'],
  ['jh', 'J'],
  ['ṭh', 'W'],
  ['ḍh', 'Q'],
  ['th', 'T'],
  ['dh', 'D'],
  ['ph', 'P'],
  ['bh', 'B'],
  ['ṅ', 'N'],
  ['ñ', 'Y'],
  ['ṭ', 'w'],
  ['ḍ', 'q'],
  ['ṇ', 'R'],
  ['ś', 'S'],
  ['ṣ', 'z'],
  ['k', 'k'],
  ['g', 'g'],
  ['c', 'c'],
  ['j', 'j'],
  ['t', 't'],
  ['d', 'd'],
  ['n', 'n'],
  ['p', 'p'],
  ['b', 'b'],
  ['m', 'm'],
  ['y', 'y'],
  ['r', 'r'],
  ['l', 'l'],
  ['v', 'v'],
  ['s', 's'],
  ['h', 'h'],
];

export function iastToSlp1(input: string): string {
  let out = '';
  const chars = Array.from(input);
  let i = 0;

  while (i < chars.length) {
    const rest = chars.slice(i).join('');
    const lower = rest.toLowerCase();

    if (lower.startsWith('ṃ') || lower.startsWith('ṁ')) {
      out += 'M';
      i += 1;
      continue;
    }
    if (lower.startsWith('ḥ')) {
      out += 'H';
      i += 1;
      continue;
    }
    if (lower.startsWith("'")) {
      out += "'";
      i += 1;
      continue;
    }
    if (lower.startsWith('||')) {
      out += '||';
      i += 2;
      continue;
    }
    if (lower.startsWith('|')) {
      out += '|';
      i += 1;
      continue;
    }

    let matched = false;
    for (const [iast, slp] of IAST_VOWELS) {
      if (lower.startsWith(iast)) {
        out += slp;
        i += Array.from(iast).length;
        matched = true;
        break;
      }
    }
    if (matched) continue;

    for (const [iast, slp] of IAST_CONSONANTS) {
      if (lower.startsWith(iast)) {
        out += slp;
        i += Array.from(iast).length;
        matched = true;
        break;
      }
    }
    if (matched) continue;

    out += chars[i];
    i += 1;
  }

  return out;
}

export function phoneticToSlp1(input: string): string {
  const normalized = input
    .replaceAll('aa', 'ā')
    .replaceAll('ii', 'ī')
    .replaceAll('uu', 'ū')
    .replaceAll('RRi', 'ṝ')
    .replaceAll('Ri', 'ṛ')
    .replaceAll('.r', 'ṛ')
    .replaceAll('shh', 'ṣ')
    .replaceAll('sh', 'ś')
    .replaceAll('.t', 'ṭ')
    .replaceAll('.d', 'ḍ')
    .replaceAll('.n', 'ṇ')
    .replaceAll('~n', 'ñ')
    .replaceAll(';n', 'ṅ')
    .replaceAll('.m', 'ṃ')
    .replaceAll('.h', 'ḥ')
    .replaceAll('M', 'ṃ')
    .replaceAll('H', 'ḥ');
  return iastToSlp1(normalized);
}

export function slp1ToDevanagari(slp: string): string {
  let out = '';
  const chars = Array.from(slp);
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];
    if (ch === 'M') {
      out += 'ं';
      i += 1;
      continue;
    }
    if (ch === 'H') {
      out += 'ः';
      i += 1;
      continue;
    }
    if (ch === "'") {
      out += 'ऽ';
      i += 1;
      continue;
    }
    if (ch === '|') {
      if (i + 1 < chars.length && chars[i + 1] === '|') {
        out += '॥';
        i += 2;
      } else {
        out += '।';
        i += 1;
      }
      continue;
    }

    const cons = SLP1_CONSONANTS.find(([s]) => s === ch);
    if (cons) {
      out += cons[1];
      if (i + 1 < chars.length) {
        const nextVowel = SLP1_VOWELS.find(([s]) => s === chars[i + 1]);
        if (nextVowel) {
          out += nextVowel[2];
          i += 2;
          continue;
        }
      }
      out += '्';
      i += 1;
      continue;
    }

    const vowel = SLP1_VOWELS.find(([s]) => s === ch);
    if (vowel) {
      out += vowel[1];
      i += 1;
      continue;
    }

    out += ch;
    i += 1;
  }

  return out;
}

export function devanagariToSlp1(deva: string): string {
  let out = '';
  const chars = Array.from(deva);
  let i = 0;

  while (i < chars.length) {
    const c = chars[i];
    if (c === 'ं') {
      out += 'M';
      i += 1;
      continue;
    }
    if (c === 'ः') {
      out += 'H';
      i += 1;
      continue;
    }
    if (c === 'ऽ') {
      out += "'";
      i += 1;
      continue;
    }
    if (c === '।') {
      out += '|';
      i += 1;
      continue;
    }
    if (c === '॥') {
      out += '||';
      i += 1;
      continue;
    }

    const cons = SLP1_CONSONANTS.find(([, d]) => d === c);
    if (cons) {
      out += cons[0];
      if (i + 1 < chars.length) {
        const next = chars[i + 1];
        if (next === '्') {
          i += 2;
          continue;
        }
        const matra = SLP1_VOWELS.find(([, , m]) => m !== '' && m === next);
        if (matra) {
          out += matra[0];
          i += 2;
          continue;
        }
      }
      out += 'a';
      i += 1;
      continue;
    }

    const indep = SLP1_VOWELS.find(([, ind]) => ind === c);
    if (indep) {
      out += indep[0];
      i += 1;
      continue;
    }

    out += c;
    i += 1;
  }

  return out;
}

export function slp1ToIast(slp: string): string {
  let out = '';
  for (const ch of Array.from(slp)) {
    switch (ch) {
      case 'A':
        out += 'ā';
        break;
      case 'I':
        out += 'ī';
        break;
      case 'U':
        out += 'ū';
        break;
      case 'f':
        out += 'ṛ';
        break;
      case 'F':
        out += 'ṝ';
        break;
      case 'x':
        out += 'ḷ';
        break;
      case 'X':
        out += 'ḹ';
        break;
      case 'E':
        out += 'ai';
        break;
      case 'O':
        out += 'au';
        break;
      case 'M':
        out += 'ṃ';
        break;
      case 'H':
        out += 'ḥ';
        break;
      default: {
        const cons = SLP1_CONSONANTS.find(([s]) => s === ch);
        out += cons ? cons[2] : ch;
      }
    }
  }
  return out;
}

export function transliterate(text: string, from: ScriptScheme, to: ScriptScheme): string {
  if (from === to) return text;
  const slp =
    from === 'slp1' ? text : from === 'iast' ? iastToSlp1(text) : devanagariToSlp1(text);
  if (to === 'slp1') return slp;
  if (to === 'iast') return slp1ToIast(slp);
  return slp1ToDevanagari(slp);
}

export function phoneticToDevanagari(input: string): string {
  if (/[\u0900-\u097F]/.test(input)) {
    return input;
  }
  return slp1ToDevanagari(phoneticToSlp1(input));
}
