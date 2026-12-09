use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum ScriptScheme {
    Devanagari,
    Iast,
    Slp1,
}

const SLP1_VOWELS: &[(&str, &str, &str)] = &[
    // (slp1, independent deva, matra)
    ("a", "अ", ""),
    ("A", "आ", "ा"),
    ("i", "इ", "ि"),
    ("I", "ई", "ी"),
    ("u", "उ", "ु"),
    ("U", "ऊ", "ू"),
    ("f", "ऋ", "ृ"),
    ("F", "ॠ", "ॄ"),
    ("x", "ऌ", "ॢ"),
    ("X", "ॡ", "ॣ"),
    ("e", "ए", "े"),
    ("E", "ऐ", "ै"),
    ("o", "ओ", "ो"),
    ("O", "औ", "ौ"),
];

const SLP1_CONSONANTS: &[(&str, &str, &str)] = &[
    // (slp1, deva, iast)
    ("k", "क", "k"),
    ("K", "ख", "kh"),
    ("g", "ग", "g"),
    ("G", "घ", "gh"),
    ("N", "ङ", "ṅ"),
    ("c", "च", "c"),
    ("C", "छ", "ch"),
    ("j", "ज", "j"),
    ("J", "झ", "jh"),
    ("Y", "ञ", "ñ"),
    ("w", "ट", "ṭ"),
    ("W", "ठ", "ṭh"),
    ("q", "ड", "ḍ"),
    ("Q", "ढ", "ḍh"),
    ("R", "ण", "ṇ"),
    ("t", "त", "t"),
    ("T", "थ", "th"),
    ("d", "द", "d"),
    ("D", "ध", "dh"),
    ("n", "न", "n"),
    ("p", "प", "p"),
    ("P", "फ", "ph"),
    ("b", "ब", "b"),
    ("B", "भ", "bh"),
    ("m", "म", "m"),
    ("y", "य", "y"),
    ("r", "र", "r"),
    ("l", "ल", "l"),
    ("v", "व", "v"),
    ("S", "श", "ś"),
    ("z", "ष", "ṣ"),
    ("s", "स", "s"),
    ("h", "ह", "h"),
];

const IAST_VOWELS: &[(&str, &str)] = &[
    ("ai", "E"),
    ("au", "O"),
    ("ā", "A"),
    ("ī", "I"),
    ("ū", "U"),
    ("ṝ", "F"),
    ("ṛ", "f"),
    ("ḹ", "X"),
    ("ḷ", "x"),
    ("a", "a"),
    ("i", "i"),
    ("u", "u"),
    ("e", "e"),
    ("o", "o"),
];

const IAST_CONSONANTS: &[(&str, &str)] = &[
    ("kh", "K"),
    ("gh", "G"),
    ("ch", "C"),
    ("jh", "J"),
    ("ṭh", "W"),
    ("ḍh", "Q"),
    ("th", "T"),
    ("dh", "D"),
    ("ph", "P"),
    ("bh", "B"),
    ("ṅ", "N"),
    ("ñ", "Y"),
    ("ṭ", "w"),
    ("ḍ", "q"),
    ("ṇ", "R"),
    ("ś", "S"),
    ("ṣ", "z"),
    ("k", "k"),
    ("g", "g"),
    ("c", "c"),
    ("j", "j"),
    ("t", "t"),
    ("d", "d"),
    ("n", "n"),
    ("p", "p"),
    ("b", "b"),
    ("m", "m"),
    ("y", "y"),
    ("r", "r"),
    ("l", "l"),
    ("v", "v"),
    ("s", "s"),
    ("h", "h"),
];

/// Converts IAST or Harvard-Kyoto/Bolnagri phonetic ASCII input into SLP1.
pub fn phonetic_to_slp1(input: &str) -> String {
    let normalized = input
        .replace("aa", "ā")
        .replace("ii", "ī")
        .replace("uu", "ū")
        .replace("RRi", "ṝ")
        .replace("Ri", "ṛ")
        .replace(".r", "ṛ")
        .replace("shh", "ṣ")
        .replace("sh", "ś")
        .replace(".t", "ṭ")
        .replace(".d", "ḍ")
        .replace(".n", "ṇ")
        .replace("~n", "ñ")
        .replace(";n", "ṅ")
        .replace(".m", "ṃ")
        .replace(".h", "ḥ");
    iast_to_slp1(&normalized)
}

pub fn iast_to_slp1(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    let chars: Vec<char> = input.chars().collect();
    let mut i = 0;

    while i < chars.len() {
        let rest: String = chars[i..].iter().collect();
        let lower_rest = rest.to_lowercase();

        if lower_rest.starts_with("ṃ") || lower_rest.starts_with("ṁ") {
            out.push('M');
            i += 1;
            continue;
        }
        if lower_rest.starts_with("ḥ") {
            out.push('H');
            i += 1;
            continue;
        }
        if lower_rest.starts_with('\'') {
            out.push('\'');
            i += 1;
            continue;
        }
        if lower_rest.starts_with("||") {
            out.push_str("||");
            i += 2;
            continue;
        }
        if lower_rest.starts_with('|') {
            out.push('|');
            i += 1;
            continue;
        }

        let mut matched = false;
        for (iast, slp) in IAST_VOWELS {
            if lower_rest.starts_with(iast) {
                out.push_str(slp);
                i += iast.chars().count();
                matched = true;
                break;
            }
        }
        if matched {
            continue;
        }

        for (iast, slp) in IAST_CONSONANTS {
            if lower_rest.starts_with(iast) {
                out.push_str(slp);
                i += iast.chars().count();
                matched = true;
                break;
            }
        }
        if matched {
            continue;
        }

        out.push(chars[i]);
        i += 1;
    }

    out
}

pub fn slp1_to_devanagari(slp: &str) -> String {
    let mut out = String::new();
    let chars: Vec<char> = slp.chars().collect();
    let mut i = 0;

    while i < chars.len() {
        let ch = chars[i].to_string();
        if ch == "M" {
            out.push('ं');
            i += 1;
            continue;
        }
        if ch == "H" {
            out.push('ः');
            i += 1;
            continue;
        }
        if ch == "'" {
            out.push('ऽ');
            i += 1;
            continue;
        }
        if ch == "|" {
            if i + 1 < chars.len() && chars[i + 1] == '|' {
                out.push('॥');
                i += 2;
            } else {
                out.push('।');
                i += 1;
            }
            continue;
        }

        if let Some((_, deva, _)) = SLP1_CONSONANTS.iter().find(|(s, _, _)| *s == ch) {
            out.push_str(deva);
            if i + 1 < chars.len() {
                let next = chars[i + 1].to_string();
                if let Some((_, _, matra)) = SLP1_VOWELS.iter().find(|(s, _, _)| *s == next) {
                    out.push_str(matra);
                    i += 2;
                    continue;
                }
            }
            out.push('्');
            i += 1;
            continue;
        }

        if let Some((_, indep, _)) = SLP1_VOWELS.iter().find(|(s, _, _)| *s == ch) {
            out.push_str(indep);
            i += 1;
            continue;
        }

        out.push(chars[i]);
        i += 1;
    }

    out
}

pub fn devanagari_to_slp1(deva: &str) -> String {
    let mut out = String::new();
    let chars: Vec<char> = deva.chars().collect();
    let mut i = 0;

    while i < chars.len() {
        let c = chars[i];
        let cs = c.to_string();

        if c == 'ं' {
            out.push('M');
            i += 1;
            continue;
        }
        if c == 'ः' {
            out.push('H');
            i += 1;
            continue;
        }
        if c == 'ऽ' {
            out.push('\'');
            i += 1;
            continue;
        }
        if c == '।' {
            out.push('|');
            i += 1;
            continue;
        }
        if c == '॥' {
            out.push_str("||");
            i += 1;
            continue;
        }

        if let Some((slp, _, _)) = SLP1_CONSONANTS.iter().find(|(_, d, _)| *d == cs) {
            out.push_str(slp);
            if i + 1 < chars.len() {
                let next = chars[i + 1];
                if next == '्' {
                    i += 2;
                    continue;
                }
                let next_s = next.to_string();
                if let Some((v_slp, _, _)) =
                    SLP1_VOWELS.iter().find(|(_, _, m)| !m.is_empty() && *m == next_s)
                {
                    out.push_str(v_slp);
                    i += 2;
                    continue;
                }
            }
            out.push('a');
            i += 1;
            continue;
        }

        if let Some((v_slp, _, _)) = SLP1_VOWELS.iter().find(|(_, indep, _)| *indep == cs) {
            out.push_str(v_slp);
            i += 1;
            continue;
        }

        out.push(c);
        i += 1;
    }

    out
}

pub fn slp1_to_iast(slp: &str) -> String {
    let mut out = String::new();
    for ch in slp.chars() {
        let s = ch.to_string();
        match ch {
            'A' => out.push('ā'),
            'I' => out.push('ī'),
            'U' => out.push('ū'),
            'f' => out.push('ṛ'),
            'F' => out.push('ṝ'),
            'x' => out.push('ḷ'),
            'X' => out.push('ḹ'),
            'E' => out.push_str("ai"),
            'O' => out.push_str("au"),
            'M' => out.push('ṃ'),
            'H' => out.push('ḥ'),
            _ => {
                if let Some((_, _, iast)) = SLP1_CONSONANTS.iter().find(|(k, _, _)| *k == s) {
                    out.push_str(iast);
                } else {
                    out.push(ch);
                }
            }
        }
    }
    out
}

pub fn transliterate(text: &str, from: ScriptScheme, to: ScriptScheme) -> String {
    if from == to {
        return text.to_string();
    }
    let slp = match from {
        ScriptScheme::Slp1 => text.to_string(),
        ScriptScheme::Iast => iast_to_slp1(text),
        ScriptScheme::Devanagari => devanagari_to_slp1(text),
    };
    match to {
        ScriptScheme::Slp1 => slp,
        ScriptScheme::Iast => slp1_to_iast(&slp),
        ScriptScheme::Devanagari => slp1_to_devanagari(&slp),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn roundtrip_devanagari_slp1_iast() {
        let deva = "धर्मक्षेत्रे कुरुक्षेत्रे";
        let slp = devanagari_to_slp1(deva);
        assert_eq!(slp, "Darmakzetre kurukzetre");
        assert_eq!(slp1_to_devanagari(&slp), deva);
        assert_eq!(slp1_to_iast(&slp), "dharmakṣetre kurukṣetre");
    }

    #[test]
    fn phonetic_ime_conversion() {
        let slp = phonetic_to_slp1("shaaradaa gurukulam");
        assert_eq!(slp1_to_devanagari(&slp), "शारदा गुरुकुलम्");
    }
}
