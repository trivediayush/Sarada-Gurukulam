use serde::{Deserialize, Serialize};
use crate::transliterate::{devanagari_to_slp1, slp1_to_devanagari};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SyllableWeight {
    pub syllable_deva: String,
    pub weight: String, // "L" (Laghu U) or "G" (Guru —)
    pub reason: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PadaValidation {
    pub pada_index: usize,
    pub syllable_count: usize,
    pub actual_pattern: String,
    pub expected_pattern: String,
    pub matched: bool,
    pub pada_anta_relaxed: bool,
    pub mismatch_positions: Vec<usize>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ChandasScanResult {
    pub padas: Vec<Vec<SyllableWeight>>,
    pub pattern_string: String,
    pub ganas: Vec<String>,
    pub syllables_per_pada: Vec<usize>,
    pub identified_meter: String,
    pub lakshana_sutra: String,
    pub validation_status: String,
    pub matched_pada_count: usize,
    pub total_pada_count: usize,
    pub pada_validations: Vec<PadaValidation>,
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

struct SamavrittaSpec {
    id: &'static str,
    name: &'static str,
    syllable_count: usize,
    pattern: &'static str,
    lakshana_sutra: &'static str,
}

const SAMAVRITTA_SPECS: &[SamavrittaSpec] = &[
    SamavrittaSpec {
        id: "indravajra",
        name: "Indravajrā",
        syllable_count: 11,
        pattern: "GGLGGLLGLGG",
        lakshana_sutra: "स्यादिन्द्रवज्रा यदि तौ जगौ गः",
    },
    SamavrittaSpec {
        id: "upendravajra",
        name: "Upendravajrā",
        syllable_count: 11,
        pattern: "LGLGGLLGLGG",
        lakshana_sutra: "उपेन्द्रवज्रा जतजास्ततो गौ",
    },
    SamavrittaSpec {
        id: "bhujangaprayata",
        name: "Bhujaṅgaprayāta",
        syllable_count: 12,
        pattern: "LGGLGGLGGLGG",
        lakshana_sutra: "भुजङ्गप्रयातं चतुर्भिर्यकारैः",
    },
    SamavrittaSpec {
        id: "vasantatilaka",
        name: "Vasantatilakā",
        syllable_count: 14,
        pattern: "GGLGLLLGLGLGGG",
        lakshana_sutra: "उक्ता वसन्ततिलका तभजा जगौ गः",
    },
    SamavrittaSpec {
        id: "malini",
        name: "Mālinī",
        syllable_count: 15,
        pattern: "LLLLLLGGGLGGLGG",
        lakshana_sutra: "ननमयययुतेयं मालिनी भोगिलोकैः",
    },
    SamavrittaSpec {
        id: "shikharini",
        name: "Śikhariṇī",
        syllable_count: 17,
        pattern: "LGGGGGLLLLLGGLLLG",
        lakshana_sutra: "रसै रुद्रैश्छिन्ना यमनसभला गः शिखरिणी",
    },
    SamavrittaSpec {
        id: "shardulavikridita",
        name: "Śārdūlavikrīḍita",
        syllable_count: 19,
        pattern: "GGGLLGLGLLGGGGLGGLG",
        lakshana_sutra: "सूर्याश्वैर्यदि मः सजौ सततगाः शार्दूलविक्रीडितम्",
    },
];

fn match_samavritta_pada(actual: &str, expected: &str, pada_index: usize) -> PadaValidation {
    let act: Vec<char> = actual.chars().collect();
    let exp: Vec<char> = expected.chars().collect();
    if act.len() != exp.len() {
        return PadaValidation {
            pada_index,
            syllable_count: act.len(),
            actual_pattern: actual.to_string(),
            expected_pattern: expected.to_string(),
            matched: false,
            pada_anta_relaxed: false,
            mismatch_positions: vec![],
        };
    }

    let mut mismatches = Vec::new();
    for i in 0..exp.len().saturating_sub(1) {
        if act[i] != exp[i] {
            mismatches.push(i + 1);
        }
    }
    let last_idx = exp.len() - 1;
    let direct_last = act[last_idx] == exp[last_idx];
    let pada_anta_relaxed = !direct_last && exp[last_idx] == 'G' && act[last_idx] == 'L';
    if !direct_last && !pada_anta_relaxed {
        mismatches.push(last_idx + 1);
    }

    PadaValidation {
        pada_index,
        syllable_count: act.len(),
        actual_pattern: actual.to_string(),
        expected_pattern: expected.to_string(),
        matched: mismatches.is_empty(),
        pada_anta_relaxed,
        mismatch_positions: mismatches,
    }
}

fn validate_anustup_pada(pattern: &str, pada_index: usize) -> PadaValidation {
    let chars: Vec<char> = pattern.chars().collect();
    let is_odd = pada_index % 2 == 1;
    let expected = if is_odd { "....LG[LG]." } else { "....LGL." };
    if chars.len() != 8 {
        return PadaValidation {
            pada_index,
            syllable_count: chars.len(),
            actual_pattern: pattern.to_string(),
            expected_pattern: expected.to_string(),
            matched: false,
            pada_anta_relaxed: false,
            mismatch_positions: vec![],
        };
    }

    let (fifth, sixth, seventh) = (chars[4], chars[5], chars[6]);
    let mut mismatches = Vec::new();
    if is_odd {
        let triad: String = [fifth, sixth, seventh].iter().collect();
        let valid_odd = matches!(triad.as_str(), "LGG" | "LGL" | "LLL" | "GLL" | "GLG" | "GGG");
        if !valid_odd {
            if fifth != 'L' {
                mismatches.push(5);
            }
            if sixth != 'G' {
                mismatches.push(6);
            }
        }
    } else {
        if fifth != 'L' {
            mismatches.push(5);
        }
        if sixth != 'G' {
            mismatches.push(6);
        }
        if seventh != 'L' {
            mismatches.push(7);
        }
    }

    PadaValidation {
        pada_index,
        syllable_count: 8,
        actual_pattern: pattern.to_string(),
        expected_pattern: expected.to_string(),
        matched: mismatches.is_empty(),
        pada_anta_relaxed: chars[7] == 'L',
        mismatch_positions: mismatches,
    }
}

/// Scans any Devanagari śloka pāda into Laghu (U) and Guru (—) syllables, groups into Gaṇas,
/// and validates every pāda against canonical classical Sanskrit meters.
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
        let mut syl_start = 0usize;
        for (v_pos, &v_idx) in vowel_indices.iter().enumerate() {
            let start = syl_start;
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

            let mut end_slice = if is_pada_final { slp.len() } else { v_idx + 1 };
            if !is_pada_final {
                while end_slice < next_v_idx && (slp[end_slice] == 'M' || slp[end_slice] == 'H') {
                    end_slice += 1;
                }
            }
            syl_start = end_slice;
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

    let line_patterns: Vec<String> = padas
        .iter()
        .map(|p| p.iter().map(|s| s.weight.as_str()).collect())
        .collect();
    let first_pattern = line_patterns.first().cloned().unwrap_or_default();

    let mut ganas = Vec::new();
    let chars: Vec<char> = first_pattern.chars().collect();
    let mut i = 0;
    while i + 3 <= chars.len() {
        let trip: String = chars[i..i + 3].iter().collect();
        ganas.push(gana_from_triplet(&trip).to_string());
        i += 3;
    }

    let mut identified_meter = "Vṛtta / Unclassified Chandas".to_string();
    let mut lakshana_sutra = "लघु-गुरु गणनानुसारं छन्दःपरीक्षणम्".to_string();
    let mut pada_validations: Vec<PadaValidation> = Vec::new();
    let mut validation_status = "unclassified".to_string();

    if !line_patterns.is_empty() && line_patterns.iter().all(|p| p.len() == 8 || p.len() == 16) {
        let mut anustup_padas = Vec::new();
        for lp in &line_patterns {
            if lp.len() == 16 {
                anustup_padas.push(lp[..8].to_string());
                anustup_padas.push(lp[8..16].to_string());
            } else {
                anustup_padas.push(lp.clone());
            }
        }
        identified_meter = "Anuṣṭup (Śloka)".to_string();
        lakshana_sutra = "पञ्चमं लघु सर्वत्र सप्तमं द्विचतुर्थयोः".to_string();
        pada_validations = anustup_padas
            .iter()
            .enumerate()
            .map(|(idx, pat)| validate_anustup_pada(pat, idx + 1))
            .collect();
        validation_status = if pada_validations.iter().all(|v| v.matched) {
            "verified"
        } else {
            "partial"
        }
        .to_string();
    } else if !line_patterns.is_empty() {
        let mut best_spec: Option<&SamavrittaSpec> = None;
        let mut best_vals: Vec<PadaValidation> = Vec::new();
        let mut best_score: i64 = -1;

        for spec in SAMAVRITTA_SPECS {
            let vals: Vec<PadaValidation> = line_patterns
                .iter()
                .enumerate()
                .map(|(idx, pat)| match_samavritta_pada(pat, spec.pattern, idx + 1))
                .collect();
            let matched = vals.iter().filter(|v| v.matched).count() as i64;
            let len_matches = line_patterns.iter().filter(|p| p.len() == spec.syllable_count).count() as i64;
            let mismatches: i64 = vals.iter().map(|v| v.mismatch_positions.len() as i64).sum();
            let score = matched * 100 + len_matches * 10 - mismatches;
            if len_matches > 0 && score > best_score {
                best_score = score;
                best_spec = Some(spec);
                best_vals = vals;
            }
        }

        // Check mixed 11-syllable Upajāti
        let indra = SAMAVRITTA_SPECS.iter().find(|s| s.id == "indravajra").unwrap();
        let upendra = SAMAVRITTA_SPECS.iter().find(|s| s.id == "upendravajra").unwrap();
        let mut used_upajati = false;
        if line_patterns.len() >= 2 && line_patterns.iter().any(|p| p.len() == 11) {
            let mut has_indra = false;
            let mut has_upendra = false;
            let mut mixed_vals = Vec::new();
            for (idx, pat) in line_patterns.iter().enumerate() {
                let v_i = match_samavritta_pada(pat, indra.pattern, idx + 1);
                if v_i.matched {
                    has_indra = true;
                    mixed_vals.push(v_i);
                } else {
                    let v_u = match_samavritta_pada(pat, upendra.pattern, idx + 1);
                    if v_u.matched {
                        has_upendra = true;
                        mixed_vals.push(v_u);
                    } else if v_i.mismatch_positions.len() <= v_u.mismatch_positions.len() {
                        mixed_vals.push(v_i);
                    } else {
                        mixed_vals.push(v_u);
                    }
                }
            }
            if has_indra && has_upendra {
                identified_meter = "Upajāti (Triṣṭubh family)".to_string();
                lakshana_sutra = "अनन्तरोदीरितलक्ष्मभाजौ पादौ यदीयावुपजातयस्ताः".to_string();
                validation_status = if mixed_vals.iter().all(|v| v.matched) {
                    "verified"
                } else {
                    "partial"
                }
                .to_string();
                pada_validations = mixed_vals;
                used_upajati = true;
            }
        }

        if !used_upajati {
            if let Some(spec) = best_spec {
                identified_meter = spec.name.to_string();
                lakshana_sutra = spec.lakshana_sutra.to_string();
                validation_status = if best_vals.iter().all(|v| v.matched) {
                    "verified"
                } else {
                    "partial"
                }
                .to_string();
                pada_validations = best_vals;
            }
        }
    }

    let total_pada_count = if pada_validations.is_empty() {
        line_patterns.len()
    } else {
        pada_validations.len()
    };
    let matched_pada_count = pada_validations.iter().filter(|v| v.matched).count();

    ChandasScanResult {
        padas,
        pattern_string: first_pattern,
        ganas,
        syllables_per_pada,
        identified_meter,
        lakshana_sutra,
        validation_status,
        matched_pada_count,
        total_pada_count,
        pada_validations,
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
        assert_eq!(res.validation_status, "verified");
        assert_eq!(res.matched_pada_count, 2);
    }
}
