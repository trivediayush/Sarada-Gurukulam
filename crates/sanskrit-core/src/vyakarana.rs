use serde::{Deserialize, Serialize};
use crate::transliterate::{devanagari_to_slp1, slp1_to_devanagari};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SandhiResult {
    pub joined_deva: String,
    pub joined_slp1: String,
    pub sandhi_type: String,
    pub sutra_id: String,
    pub sutra_deva: String,
    pub rule_applied: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SandhiSplitCandidate {
    pub first_deva: String,
    pub second_deva: String,
    pub sandhi_type: String,
    pub sutra_id: String,
    pub sutra_deva: String,
    pub explanation: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SubantaRow {
    pub vibhakti: u8,
    pub name_sa: String,
    pub ekavacana: String,
    pub dvivacana: String,
    pub bahuvacana: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TinantaRow {
    pub purusha_sa: String,
    pub ekavacana: String,
    pub dvivacana: String,
    pub bahuvacana: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SamasaValidation {
    pub valid: bool,
    pub samasa_type: String,
    pub expected_vigraha: String,
    pub sutra_id: String,
}

/// Deterministic Pāṇinian Sandhi joiner covering Ac-Sandhi, Hal-Sandhi, and Visarga-Sandhi.
pub fn apply_sandhi(first_deva: &str, second_deva: &str) -> SandhiResult {
    let s1 = devanagari_to_slp1(first_deva.trim());
    let s2 = devanagari_to_slp1(second_deva.trim());

    if s1.is_empty() || s2.is_empty() {
        let joined = format!("{}{}", first_deva.trim(), second_deva.trim());
        return SandhiResult {
            joined_deva: joined,
            joined_slp1: format!("{}{}", s1, s2),
            sandhi_type: "Saṃyoga".into(),
            sutra_id: "1.1.7".into(),
            sutra_deva: "हलोऽनन्तराः संयोगः".into(),
            rule_applied: "Direct concatenation".into(),
        };
    }

    let last = s1.chars().last().unwrap();
    let first = s2.chars().next().unwrap();
    let prefix = &s1[..s1.len() - last.len_utf8()];
    let suffix = &s2[first.len_utf8()..];

    // 1. Savarṇa-dīrgha (6.1.101 अकः सवर्णे दीर्घः)
    let dirgha_pair = match (last, first) {
        ('a' | 'A', 'a' | 'A') => Some('A'),
        ('i' | 'I', 'i' | 'I') => Some('I'),
        ('u' | 'U', 'u' | 'U') => Some('U'),
        ('f' | 'F', 'f' | 'F') => Some('F'),
        _ => None,
    };
    if let Some(long_v) = dirgha_pair {
        let joined_slp1 = format!("{}{}{}", prefix, long_v, suffix);
        return SandhiResult {
            joined_deva: slp1_to_devanagari(&joined_slp1),
            joined_slp1,
            sandhi_type: "Ac-Sandhi (Savarṇa-dīrgha)".into(),
            sutra_id: "6.1.101".into(),
            sutra_deva: "अकः सवर्णे दीर्घः".into(),
            rule_applied: "Homogeneous vowels coalesce into a single long vowel".into(),
        };
    }

    // 2. Guṇa-sandhi (6.1.87 आद्गुणः) & 3. Vṛddhi-sandhi (6.1.88 वृद्धिरेचि)
    if matches!(last, 'a' | 'A') {
        let guna = match first {
            'i' | 'I' => Some("e"),
            'u' | 'U' => Some("o"),
            'f' | 'F' => Some("ar"),
            'x' => Some("al"),
            _ => None,
        };
        if let Some(g) = guna {
            let joined_slp1 = format!("{}{}{}", prefix, g, suffix);
            return SandhiResult {
                joined_deva: slp1_to_devanagari(&joined_slp1),
                joined_slp1,
                sandhi_type: "Ac-Sandhi (Guṇa)".into(),
                sutra_id: "6.1.87".into(),
                sutra_deva: "आद्गुणः".into(),
                rule_applied: "a/ā + i/u/ṛ/ḷ yields guṇa substitute e/o/ar/al".into(),
            };
        }

        let vriddhi = match first {
            'e' | 'E' => Some("E"),
            'o' | 'O' => Some("O"),
            _ => None,
        };
        if let Some(v) = vriddhi {
            let joined_slp1 = format!("{}{}{}", prefix, v, suffix);
            return SandhiResult {
                joined_deva: slp1_to_devanagari(&joined_slp1),
                joined_slp1,
                sandhi_type: "Ac-Sandhi (Vṛddhi)".into(),
                sutra_id: "6.1.88".into(),
                sutra_deva: "वृद्धिरेचि".into(),
                rule_applied: "a/ā + ec (e/o/ai/au) yields vṛddhi ai/au".into(),
            };
        }
    }

    // 4. Yaṇ-sandhi (6.1.77) & 5. Ayādi-sandhi (6.1.78)
    let is_vowel = matches!(first, 'a' | 'A' | 'i' | 'I' | 'u' | 'U' | 'f' | 'F' | 'x' | 'e' | 'E' | 'o' | 'O');
    if is_vowel {
        let yan = match last {
            'i' | 'I' => Some('y'),
            'u' | 'U' => Some('v'),
            'f' | 'F' => Some('r'),
            'x' => Some('l'),
            _ => None,
        };
        if let Some(semi) = yan {
            let joined_slp1 = format!("{}{}{}", prefix, semi, s2);
            return SandhiResult {
                joined_deva: slp1_to_devanagari(&joined_slp1),
                joined_slp1,
                sandhi_type: "Ac-Sandhi (Yaṇ)".into(),
                sutra_id: "6.1.77".into(),
                sutra_deva: "इको यणचि".into(),
                rule_applied: "ik (i/u/ṛ/ḷ) before dissimilar vowel becomes yaṇ (y/v/r/l)".into(),
            };
        }

        let ayadi = match last {
            'e' => Some("ay"),
            'o' => Some("av"),
            'E' => Some("Ay"),
            'O' => Some("Av"),
            _ => None,
        };
        if let Some(sub) = ayadi {
            let joined_slp1 = format!("{}{}{}", prefix, sub, s2);
            return SandhiResult {
                joined_deva: slp1_to_devanagari(&joined_slp1),
                joined_slp1,
                sandhi_type: "Ac-Sandhi (Ayādi)".into(),
                sutra_id: "6.1.78".into(),
                sutra_deva: "एचोऽयवायावः".into(),
                rule_applied: "ec (e/o/ai/au) before a vowel becomes ay/av/āy/āv".into(),
            };
        }
    }

    // 6. Visarga-Sandhi (Utva / Haśi ca / Ścutva / Satva)
    let is_voiced_cons = matches!(
        first,
        'g' | 'G' | 'N' | 'j' | 'J' | 'Y' | 'q' | 'Q' | 'R' | 'd' | 'D' | 'n' | 'b' | 'B' | 'm' | 'y' | 'r' | 'l' | 'v' | 'h'
    );
    if last == 'H' {
        let prev_char = prefix.chars().last();
        if prev_char == Some('a') && first == 'a' {
            let stem = &prefix[..prefix.len() - 1];
            let joined_slp1 = format!("{}o'{}", stem, suffix);
            return SandhiResult {
                joined_deva: slp1_to_devanagari(&joined_slp1),
                joined_slp1,
                sandhi_type: "Visarga-Sandhi (Utva + Pūrvarūpa)".into(),
                sutra_id: "6.1.113 / 6.1.109".into(),
                sutra_deva: "अतो रोरप्लुतादप्लुते / एङः पदान्तादति".into(),
                rule_applied: "-aḥ + a- becomes -o' (avagraha)".into(),
            };
        }
        if prev_char == Some('a') && is_voiced_cons {
            let stem = &prefix[..prefix.len() - 1];
            let joined_slp1 = format!("{}o {}", stem, s2);
            return SandhiResult {
                joined_deva: slp1_to_devanagari(&joined_slp1),
                joined_slp1,
                sandhi_type: "Visarga-Sandhi (Haśi ca)".into(),
                sutra_id: "6.1.114".into(),
                sutra_deva: "हशि च".into(),
                rule_applied: "-aḥ before voiced consonant becomes -o".into(),
            };
        }
        if matches!(first, 'c' | 'C') {
            let joined_slp1 = format!("{}S{}", prefix, s2);
            return SandhiResult {
                joined_deva: slp1_to_devanagari(&joined_slp1),
                joined_slp1,
                sandhi_type: "Visarga-Sandhi (Ścutva)".into(),
                sutra_id: "8.3.34 / 8.4.40".into(),
                sutra_deva: "विसर्जनीयस्य सः / स्तोः श्चुना श्चुः".into(),
                rule_applied: "Visarga before palatal c/ch becomes ś".into(),
            };
        }
        if matches!(first, 't' | 'T') {
            let joined_slp1 = format!("{}s{}", prefix, s2);
            return SandhiResult {
                joined_deva: slp1_to_devanagari(&joined_slp1),
                joined_slp1,
                sandhi_type: "Visarga-Sandhi (Satva)".into(),
                sutra_id: "8.3.34".into(),
                sutra_deva: "विसर्जनीयस्य सः".into(),
                rule_applied: "Visarga before dental t/th becomes s".into(),
            };
        }
    }

    // 7. Hal-Sandhi: Ścutva (8.4.40), Jaśtva (8.2.39), Anusvāra (8.3.23)
    if last == 't' && matches!(first, 'c' | 'C') {
        let joined_slp1 = format!("{}c{}", prefix, s2);
        return SandhiResult {
            joined_deva: slp1_to_devanagari(&joined_slp1),
            joined_slp1,
            sandhi_type: "Hal-Sandhi (Ścutva)".into(),
            sutra_id: "8.4.40".into(),
            sutra_deva: "स्तोः श्चुना श्चुः".into(),
            rule_applied: "Dental t before palatal c/ch assimilates to c".into(),
        };
    }

    if is_vowel || is_voiced_cons {
        let jash = match last {
            'k' => Some('g'),
            'c' => Some('j'),
            'w' => Some('q'),
            't' => Some('d'),
            'p' => Some('b'),
            _ => None,
        };
        if let Some(voiced_stop) = jash {
            let joined_slp1 = format!("{}{}{}", prefix, voiced_stop, s2);
            return SandhiResult {
                joined_deva: slp1_to_devanagari(&joined_slp1),
                joined_slp1,
                sandhi_type: "Hal-Sandhi (Jaśtva)".into(),
                sutra_id: "8.2.39".into(),
                sutra_deva: "झलां जशोऽन्ते".into(),
                rule_applied: "Word-final voiceless stop voices to its 3rd class stop (jaś)".into(),
            };
        }
    }

    if last == 'm' && !is_vowel {
        let joined_slp1 = format!("{}M {}", prefix, s2);
        return SandhiResult {
            joined_deva: slp1_to_devanagari(&joined_slp1),
            joined_slp1,
            sandhi_type: "Hal-Sandhi (Anusvāra)".into(),
            sutra_id: "8.3.23".into(),
            sutra_deva: "मोऽनुस्वारः".into(),
            rule_applied: "Word-final m before a consonant becomes anusvāra (ं)".into(),
        };
    }

    let joined_slp1 = format!("{}{}", s1, s2);
    SandhiResult {
        joined_deva: slp1_to_devanagari(&joined_slp1),
        joined_slp1,
        sandhi_type: "Saṃhitā".into(),
        sutra_id: "1.4.109".into(),
        sutra_deva: "परः सन्निकर्षः संहिता".into(),
        rule_applied: "Direct close phonetic junction without alternation".into(),
    }
}

/// Rule-based algorithmic Padaccheda Sandhi splitter scanning SLP1 vowel/consonant junctions.
pub fn split_sandhi(joined_deva: &str) -> Vec<SandhiSplitCandidate> {
    let slp = devanagari_to_slp1(joined_deva.trim());
    let chars: Vec<char> = slp.chars().collect();
    let mut out = Vec::new();

    // Avagraha Utva + Pūrvarūpa (-o'- -> -aH + a-)
    if let Some(pos) = slp.find("o'") {
        out.push(SandhiSplitCandidate {
            first_deva: slp1_to_devanagari(&format!("{}aH", &slp[..pos])),
            second_deva: slp1_to_devanagari(&format!("a{}", &slp[pos + 2..])),
            sandhi_type: "Visarga Utva + Pūrvarūpa".into(),
            sutra_id: "6.1.113 / 6.1.109".into(),
            sutra_deva: "अतो रोरप्लुतादप्लुते".into(),
            explanation: "Reconstructed -aḥ + a- across -o'- avagraha junction".into(),
        });
    }

    for i in 2..chars.len().saturating_sub(1) {
        let left: String = chars[..i].iter().collect();
        let right: String = chars[i + 1..].iter().collect();
        match chars[i] {
            'e' => out.push(SandhiSplitCandidate {
                first_deva: slp1_to_devanagari(&format!("{}a", left)),
                second_deva: slp1_to_devanagari(&format!("i{}", right)),
                sandhi_type: "Guṇa-Sandhi".into(),
                sutra_id: "6.1.87".into(),
                sutra_deva: "आद्गुणः".into(),
                explanation: "-a + i- -> e".into(),
            }),
            'o' if chars.get(i + 1) != Some(&'\'') => out.push(SandhiSplitCandidate {
                first_deva: slp1_to_devanagari(&format!("{}a", left)),
                second_deva: slp1_to_devanagari(&format!("u{}", right)),
                sandhi_type: "Guṇa-Sandhi".into(),
                sutra_id: "6.1.87".into(),
                sutra_deva: "आद्गुणः".into(),
                explanation: "-a + u- -> o".into(),
            }),
            'E' => out.push(SandhiSplitCandidate {
                first_deva: slp1_to_devanagari(&format!("{}A", left)),
                second_deva: slp1_to_devanagari(&format!("e{}", right)),
                sandhi_type: "Vṛddhi-Sandhi".into(),
                sutra_id: "6.1.88".into(),
                sutra_deva: "वृद्धिरेचि".into(),
                explanation: "-ā + e- -> ai".into(),
            }),
            'A' => out.push(SandhiSplitCandidate {
                first_deva: slp1_to_devanagari(&format!("{}A", left)),
                second_deva: slp1_to_devanagari(&format!("A{}", right)),
                sandhi_type: "Savarṇa-dīrgha".into(),
                sutra_id: "6.1.101".into(),
                sutra_deva: "अकः सवर्णे दीर्घः".into(),
                explanation: "-a/ā + a/ā- -> ā".into(),
            }),
            'y' if i > 1 && matches!(chars[i + 1], 'a' | 'A' | 'u' | 'U' | 'e' | 'o') => {
                out.push(SandhiSplitCandidate {
                    first_deva: slp1_to_devanagari(&format!("{}i", left)),
                    second_deva: slp1_to_devanagari(&right),
                    sandhi_type: "Yaṇ-Sandhi".into(),
                    sutra_id: "6.1.77".into(),
                    sutra_deva: "इको यणचि".into(),
                    explanation: "-i + dissimilar vowel -> y".into(),
                });
            }
            _ => {}
        }
    }

    out.truncate(5);
    out
}

/// Generates full 8-vibhakti Subanta declension table across Ajanta (राम, लता, फल, हरि, गुरु)
/// and Halanta consonant stems (राजन्, भवत्, मनस्, वाच्).
pub fn decline_subanta(stem_deva: &str, paradigm: &str) -> Vec<SubantaRow> {
    let stem_slp = devanagari_to_slp1(stem_deva.trim());
    let labels = [
        (1, "प्रथमा"),
        (2, "द्वितीया"),
        (3, "तृतीया"),
        (4, "चतुर्थी"),
        (5, "पञ्चमी"),
        (6, "षष्ठी"),
        (7, "सप्तमी"),
        (8, "सम्बोधनम्"),
    ];

    let base_owned: String = match paradigm {
        "halanta_an" => stem_slp.trim_end_matches("an").to_string(),
        "halanta_at" => stem_slp.trim_end_matches("at").to_string(),
        "halanta_as" => stem_slp.trim_end_matches("as").to_string(),
        "halanta_c" => stem_slp.trim_end_matches('c').to_string(),
        _ => stem_slp
            .trim_end_matches(|c| matches!(c, 'a' | 'A' | 'i' | 'I' | 'u' | 'U'))
            .to_string(),
    };
    let base = base_owned.as_str();

    let endings: &[(&str, &str, &str)] = match paradigm {
        "feminine_aa" => &[
            ("A", "e", "AH"), ("Am", "e", "AH"), ("ayA", "AByAm", "ABiH"), ("AyE", "AByAm", "AByaH"),
            ("AyAH", "AByAm", "AByaH"), ("AyAH", "ayoH", "AnAm"), ("AyAm", "ayoH", "Asu"), ("e", "e", "AH"),
        ],
        "neuter_a" => &[
            ("am", "e", "Ani"), ("am", "e", "Ani"), ("ena", "AByAm", "EH"), ("Aya", "AByAm", "eByaH"),
            ("At", "AByAm", "eByaH"), ("asya", "ayoH", "AnAm"), ("e", "ayoH", "ezu"), ("a", "e", "Ani"),
        ],
        "masculine_i" => &[
            ("iH", "I", "ayaH"), ("im", "I", "In"), ("inA", "iByAm", "iBiH"), ("aye", "iByAm", "iByaH"),
            ("eH", "iByAm", "iByaH"), ("eH", "yoH", "InAm"), ("O", "yoH", "izu"), ("e", "I", "ayaH"),
        ],
        "masculine_u" => &[
            ("uH", "U", "avaH"), ("um", "U", "Un"), ("unA", "uByAm", "uBiH"), ("ave", "uByAm", "uByaH"),
            ("oH", "uByAm", "uByaH"), ("oH", "voH", "UnAm"), ("O", "voH", "uzu"), ("o", "U", "avaH"),
        ],
        "halanta_an" => &[
            ("A", "AnO", "AnaH"), ("Anam", "AnO", "YaH"), ("YA", "aByAm", "aBiH"), ("Ye", "aByAm", "aByaH"),
            ("YaH", "aByAm", "aByaH"), ("YaH", "YoH", "YAm"), ("Yi", "YoH", "asu"), ("an", "AnO", "AnaH"),
        ],
        "halanta_at" => &[
            ("An", "antO", "antaH"), ("antam", "antO", "ataH"), ("atA", "adByAm", "adBiH"), ("ate", "adByAm", "adByaH"),
            ("ataH", "adByAm", "adByaH"), ("ataH", "atoH", "atAm"), ("ati", "atoH", "atsu"), ("an", "antO", "antaH"),
        ],
        "halanta_as" => &[
            ("aH", "asI", "AMsi"), ("aH", "asI", "AMsi"), ("asA", "oByAm", "oBiH"), ("ase", "oByAm", "oByaH"),
            ("asaH", "oByAm", "oByaH"), ("asaH", "asoH", "asAm"), ("asi", "asoH", "aHsu"), ("aH", "asI", "AMsi"),
        ],
        "halanta_c" => &[
            ("k", "cO", "caH"), ("cam", "cO", "caH"), ("cA", "gByAm", "gBiH"), ("ce", "gByAm", "gByaH"),
            ("caH", "gByAm", "gByaH"), ("caH", "coH", "cAm"), ("ci", "coH", "kzu"), ("k", "cO", "caH"),
        ],
        _ => &[
            ("aH", "O", "AH"), ("am", "O", "An"), ("ena", "AByAm", "EH"), ("Aya", "AByAm", "eByaH"),
            ("At", "AByAm", "eByaH"), ("asya", "ayoH", "AnAm"), ("e", "ayoH", "ezu"), ("a", "O", "AH"),
        ],
    };

    labels
        .iter()
        .zip(endings.iter())
        .map(|((v, name), (e1, e2, e3))| SubantaRow {
            vibhakti: *v,
            name_sa: (*name).to_string(),
            ekavacana: slp1_to_devanagari(&format!("{}{}", base, e1)),
            dvivacana: slp1_to_devanagari(&format!("{}{}", base, e2)),
            bahuvacana: slp1_to_devanagari(&format!("{}{}", base, e3)),
        })
        .collect()
}

/// Conjugates Tiṅanta verbal paradigms across Lakāras (lat, lrt, lan, lot, vidhilin) and Padas.
pub fn conjugate_tinanta(stem_deva: &str, lakara: &str, pada: &str) -> Vec<TinantaRow> {
    let slp = devanagari_to_slp1(stem_deva.trim());
    let base = slp.strip_suffix('a').unwrap_or(&slp);
    let labels = ["प्रथमपुरुषः", "मध्यमपुरुषः", "उत्तमपुरुषः"];

    let forms: Vec<(String, String, String)> = match (pada, lakara) {
        ("atmanepada", "lrt") => vec![
            (format!("{}izyate", base), format!("{}izyete", base), format!("{}izyante", base)),
            (format!("{}izyase", base), format!("{}izyeTe", base), format!("{}izyaDve", base)),
            (format!("{}izye", base), format!("{}izyAvahe", base), format!("{}izyAmahe", base)),
        ],
        ("atmanepada", "lan") => vec![
            (format!("a{}ata", base), format!("a{}etAm", base), format!("a{}anta", base)),
            (format!("a{}aTAH", base), format!("a{}eTAm", base), format!("a{}aDvam", base)),
            (format!("a{}e", base), format!("a{}Avahi", base), format!("a{}Amahi", base)),
        ],
        ("atmanepada", _) => vec![
            (format!("{}ate", base), format!("{}ete", base), format!("{}ante", base)),
            (format!("{}ase", base), format!("{}eTe", base), format!("{}aDve", base)),
            (format!("{}e", base), format!("{}Avahe", base), format!("{}Amahe", base)),
        ],
        (_, "lrt") => vec![
            (format!("{}izyati", base), format!("{}izyataH", base), format!("{}izyanti", base)),
            (format!("{}izyasi", base), format!("{}izyaTaH", base), format!("{}izyaTa", base)),
            (format!("{}izyAmi", base), format!("{}izyAvaH", base), format!("{}izyAmaH", base)),
        ],
        (_, "lan") => vec![
            (format!("a{}at", base), format!("a{}atAm", base), format!("a{}an", base)),
            (format!("a{}aH", base), format!("a{}atam", base), format!("a{}ata", base)),
            (format!("a{}am", base), format!("a{}Ava", base), format!("a{}Ama", base)),
        ],
        (_, "lot") => vec![
            (format!("{}atu", base), format!("{}atAm", base), format!("{}antu", base)),
            (format!("{}a", base), format!("{}atam", base), format!("{}ata", base)),
            (format!("{}Ani", base), format!("{}Ava", base), format!("{}Ama", base)),
        ],
        (_, "vidhilin") => vec![
            (format!("{}et", base), format!("{}etAm", base), format!("{}eyuH", base)),
            (format!("{}eH", base), format!("{}etam", base), format!("{}eta", base)),
            (format!("{}eyam", base), format!("{}eva", base), format!("{}ema", base)),
        ],
        _ => vec![
            (format!("{}ati", base), format!("{}ataH", base), format!("{}anti", base)),
            (format!("{}asi", base), format!("{}aTaH", base), format!("{}aTa", base)),
            (format!("{}Ami", base), format!("{}AvaH", base), format!("{}AmaH", base)),
        ],
    };

    labels
        .iter()
        .zip(forms.iter())
        .map(|(p, (e1, e2, e3))| TinantaRow {
            purusha_sa: (*p).to_string(),
            ekavacana: slp1_to_devanagari(e1),
            dvivacana: slp1_to_devanagari(e2),
            bahuvacana: slp1_to_devanagari(e3),
        })
        .collect()
}

/// Derives Ṇic Causative (हेतुमति च 3.1.26) present 3rd singular form from a dhātu root.
pub fn derive_nic_causative(root_deva: &str) -> String {
    let slp = devanagari_to_slp1(root_deva.trim());
    let stem = match slp.as_str() {
        "paW" | "paWa" => "pAWay",
        "gam" | "gacCa" => "gamay",
        "BU" | "Bava" => "BAvay",
        "kf" | "karo" => "kAray",
        "liK" | "liKa" => "leKay",
        "paS" | "dfS" => "darSay",
        _ => {
            // Algorithmic penultimate vṛddhi of 'a' -> 'A' + 'ay' (अत उपधायाः 7.2.116)
            let mut chars: Vec<char> = slp.chars().collect();
            if chars.len() >= 2 && chars[chars.len() - 2] == 'a' {
                let len = chars.len();
                chars[len - 2] = 'A';
                let upgraded: String = chars.into_iter().collect();
                return slp1_to_devanagari(&format!("{}ayati", upgraded));
            }
            return slp1_to_devanagari(&format!("{}ayati", slp));
        }
    };
    slp1_to_devanagari(&format!("{}ati", stem))
}

pub fn validate_samasa_vigraha(compound_deva: &str, user_vigraha: &str) -> SamasaValidation {
    let catalog: &[(&str, &str, &str, &str)] = &[
        ("राजपुरुषः", "राज्ञः पुरुषः", "Ṣaṣṭhī-Tatpuruṣa", "2.2.8 षष्ठी"),
        ("नीलोत्पलम्", "नीलम् उत्पलम्", "Karmadhāraya", "2.1.57 विशेषणं विशेष्येण बहुलम्"),
        ("पीताम्बरः", "पीतम् अम्बरं यस्य सः", "Bahuvrīhi", "2.2.24 अनेकमन्यपदार्थे"),
        ("रामलक्ष्मणौ", "रामश्च लक्ष्मणश्च", "Itaretara-Dvandva", "2.2.29 चार्थे द्वन्द्वः"),
        ("यथाशक्ति", "शक्तिम् अनतिक्रम्य", "Avyayībhāva", "2.1.6 अव्ययं विभक्ति..."),
        ("त्रिभुवनम्", "त्रयाणां भुवनानां समाहारः", "Samāhāra-Dvigu", "2.1.52 संख्यापूर्वो द्विगुः"),
    ];

    let norm = |s: &str| s.split_whitespace().collect::<Vec<_>>().join(" ");
    for (comp, vig, kind, sutra) in catalog {
        if *comp == compound_deva.trim() {
            return SamasaValidation {
                valid: norm(user_vigraha) == norm(vig),
                samasa_type: (*kind).into(),
                expected_vigraha: (*vig).into(),
                sutra_id: (*sutra).into(),
            };
        }
    }

    SamasaValidation {
        valid: false,
        samasa_type: "Samāsa".into(),
        expected_vigraha: "".into(),
        sutra_id: "2.1.3 प्राक्कडारात्समासः".into(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn applies_classical_sandhi_rules() {
        assert_eq!(apply_sandhi("देव", "इन्द्रः").joined_deva, "देवेन्द्रः");
        assert_eq!(apply_sandhi("इति", "आदि").joined_deva, "इत्यादि");
        assert_eq!(apply_sandhi("वाक्", "ईशः").joined_deva, "वागीशः");
        assert_eq!(apply_sandhi("रामः", "अपि").joined_deva, "रामोऽपि");
    }

    #[test]
    fn declines_ajanta_and_halanta_subantas() {
        let rama = decline_subanta("राम", "masculine_a");
        assert_eq!(rama[0].ekavacana, "रामः");
        let rajan = decline_subanta("राजन्", "halanta_an");
        assert_eq!(rajan[0].ekavacana, "राजा");
        let manas = decline_subanta("मनस्", "halanta_as");
        assert_eq!(manas[0].ekavacana, "मनः");
    }

    #[test]
    fn derives_nic_causative_and_splits_sandhi() {
        assert_eq!(derive_nic_causative("पठ्"), "पाठयति");
        let splits = split_sandhi("देवेन्द्रः");
        assert!(splits.iter().any(|c| c.first_deva == "देव" && c.second_deva == "इन्द्रः"));
    }
}
