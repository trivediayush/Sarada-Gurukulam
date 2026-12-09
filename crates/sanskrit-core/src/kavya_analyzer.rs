use serde::{Deserialize, Serialize};
use crate::transliterate::{devanagari_to_slp1, slp1_to_devanagari};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SyllableWeight {
    pub syllable_deva: String,
    pub weight: String, // "L" (Laghu U) or "G" (Guru —)
    pub reason: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ChandasScanResult {
    pub padas: Vec<Vec<SyllableWeight>>,
    pub pattern_string: String,
    pub ganas: Vec<String>,
    pub syllables_per_pada: Vec<usize>,
    pub identified_meter: String,
    pub lakshana_sutra: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AnvayaResult {
    pub valid: bool,
    pub matched_positions: usize,
    pub total_positions: usize,
    pub feedback_code: String,
}

fn is_slp_vowel(c: char) -> bool {
    matches!(c, 'a' | 'A' | 'i' | 'I' | 'u' | 'U' | 'f' | 'F' | 'x' | 'X' | 'e' | 'E' | 'o' | 'O')
}

fn is_long_vowel(c: char) -> bool {
    matches!(c, 'A' | 'I' | 'U' | 'F' | 'X' | 'e' | 'E' | 'o' | 'O')
}

fn gana_from_triplet(triplet: &str) -> &'static str {
    match triplet {
        "LGG" => "य (ya)",
        "GGG" => "म (ma)",
        "GGL" => "त (ta)",
        "GLG" => "र (ra)",
        "LGL" => "ज (ja)",
        "GLL" => "भ (bha)",
        "LLL" => "न (na)",
        "LLG" => "स (sa)",
        _ => "शेष",
    }
}

/// Scans any Devanagari śloka pāda into Laghu (U) and Guru (—) syllables, groups into Gaṇas,
/// and identifies classical Sanskrit meters.
pub fn scan_chandas(verse_deva: &str) -> ChandasScanResult {
    let raw_lines: Vec<&str> = verse_deva
        .split(|c| c == '\n' || c == '।' || c == '॥')
        .map(|l| l.trim())
        .filter(|l| !l.is_empty())
        .collect();

    let mut padas = Vec::new();
    let mut syllables_per_pada = Vec::new();

    for line in &raw_lines {
        let slp: Vec<char> = devanagari_to_slp1(line)
            .chars()
            .filter(|c| !c.is_whitespace() && *c != '\'' && *c != ',' && *c != '-')
            .collect();

        let mut vowel_indices = Vec::new();
        for (i, ch) in slp.iter().enumerate() {
            if is_slp_vowel(*ch) {
                vowel_indices.push(i);
            }
        }

        let mut pada_syllables = Vec::new();
        for (v_pos, &v_idx) in vowel_indices.iter().enumerate() {
            let start = if v_pos == 0 { 0 } else { vowel_indices[v_pos - 1] + 1 };
            let next_v_idx = if v_pos + 1 < vowel_indices.len() {
                vowel_indices[v_pos + 1]
            } else {
                slp.len()
            };

            let vowel = slp[v_idx];
            let between = &slp[v_idx + 1..next_v_idx];
            let has_anusvara_or_visarga = between.iter().any(|&c| c == 'M' || c == 'H');
            let consonant_cluster = between
                .iter()
                .filter(|&&c| !is_slp_vowel(c) && c != 'M' && c != 'H')
                .count();
            let is_pada_final = v_pos + 1 == vowel_indices.len();

            let (weight, reason) = if is_long_vowel(vowel) {
                ("G", "Dīrgha vowel")
            } else if has_anusvara_or_visarga {
                ("G", "Anusvāra / Visarga (Sānusvāraḥ)")
            } else if consonant_cluster >= 2 {
                ("G", "Followed by conjunct consonant (Saṃyoge guru)")
            } else if is_pada_final && consonant_cluster >= 1 {
                ("G", "Pādānta halanta")
            } else {
                ("L", "Hrasva (Laghu)")
            };

            let end_slice = if is_pada_final { slp.len() } else { v_idx + 1 };
            let syl_slp: String = slp[start..end_slice].iter().collect();
            pada_syllables.push(SyllableWeight {
                syllable_deva: slp1_to_devanagari(&syl_slp),
                weight: weight.to_string(),
                reason: reason.to_string(),
            });
        }

        syllables_per_pada.push(pada_syllables.len());
        padas.push(pada_syllables);
    }

    let first_pattern: String = padas
        .first()
        .map(|p| p.iter().map(|s| s.weight.as_str()).collect())
        .unwrap_or_default();

    let mut ganas = Vec::new();
    let chars: Vec<char> = first_pattern.chars().collect();
    let mut i = 0;
    while i + 3 <= chars.len() {
        let trip: String = chars[i..i + 3].iter().collect();
        ganas.push(gana_from_triplet(&trip).to_string());
        i += 3;
    }

    let syl_count = syllables_per_pada.first().copied().unwrap_or(0);
    let (identified_meter, lakshana_sutra) = match syl_count {
        8 | 16 => ("Anuṣṭup (Śloka)", "पञ्चमं लघु सर्वत्र सप्तमं द्विचतुर्थयोः"),
        11 => {
            if first_pattern.starts_with("GGLGGL") {
                ("Indravajrā", "स्यादिन्द्रवज्रा यदि तौ जगौ गः")
            } else if first_pattern.starts_with("LGLGGL") {
                ("Upendravajrā", "उपेन्द्रवज्रा जतजास्ततो गौ")
            } else {
                ("Upajāti (11-syllable Triṣṭubh)", "अनन्तरोदीरितलक्ष्मभाजौ पादौ यदीयावुपजातयस्ताः")
            }
        }
        14 => ("Vasantatilakā", "उक्ता वसन्ततिलका तभजा जगौ गः"),
        15 => ("Mālinī", "ननमयययुतेयं मालिनी भोगिलोकैः"),
        17 => ("Śikhariṇī", "रसै रुद्रैश्छिन्ना यमनसभला गः शिखरिणी"),
        19 => ("Śārdūlavikrīḍita", "सूर्याश्वैर्यदि मः सजौ सततगाः शार्दूलविक्रीडितम्"),
        _ => ("Vṛtta / Unclassified Chandas", "लघु-गुरु गणनानुसारं छन्दःपरीक्षणम्"),
    };

    ChandasScanResult {
        padas,
        pattern_string: first_pattern,
        ganas,
        syllables_per_pada,
        identified_meter: identified_meter.to_string(),
        lakshana_sutra: lakshana_sutra.to_string(),
    }
}

pub fn validate_anvaya(expected_order: &[String], user_order: &[String]) -> AnvayaResult {
    let total = expected_order.len();
    let matched = expected_order
        .iter()
        .zip(user_order.iter())
        .filter(|(a, b)| a.trim() == b.trim())
        .count();
    let valid = matched == total && user_order.len() == total;
    AnvayaResult {
        valid,
        matched_positions: matched,
        total_positions: total,
        feedback_code: if valid {
            "EXACT_ANVAYA".into()
        } else {
            "ANVAYA_ORDER_MISMATCH".into()
        },
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn scans_anushtup_gita_verse() {
        let res = scan_chandas("धर्मक्षेत्रे कुरुक्षेत्रे\nसमवेता युयुत्सवः");
        assert_eq!(res.syllables_per_pada, vec![8, 8]);
        assert_eq!(res.identified_meter, "Anuṣṭup (Śloka)");
    }
}
