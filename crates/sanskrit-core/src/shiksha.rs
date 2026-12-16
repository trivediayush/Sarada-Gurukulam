use serde::{Deserialize, Serialize};
use crate::diagnostics::{DiagnosticCode, PaniniDiagnostic};
use crate::transliterate::{devanagari_to_slp1, slp1_to_devanagari};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MaheshvaraSutra {
    pub index: u8,
    pub devanagari: String,
    pub iast: String,
    pub phonemes_slp1: Vec<String>,
    pub it_marker_slp1: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PhonemeFeatures {
    pub slp1: String,
    pub devanagari: String,
    pub iast: String,
    pub sthana: String,
    pub abhyantara_prayatna: String,
    pub bahya_prayatna: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PratyaharaResult {
    pub valid: bool,
    pub pratyahara_deva: String,
    pub pratyahara_slp1: String,
    pub phonemes_deva: Vec<String>,
    pub phonemes_slp1: Vec<String>,
    pub sutra_span: Vec<u8>,
}

pub fn maheshvara_sutras() -> Vec<MaheshvaraSutra> {
    let raw: &[(&str, &str, &[&str], &str)] = &[
        ("अइउण्", "a i u ṇ", &["a", "i", "u"], "R"),
        ("ऋऌक्", "ṛ ḷ k", &["f", "x"], "k"),
        ("एओङ्", "e o ṅ", &["e", "o"], "N"),
        ("ऐऔच्", "ai au c", &["E", "O"], "c"),
        ("हयवरट्", "ha ya va ra ṭ", &["h", "y", "v", "r"], "w"),
        ("लण्", "la ṇ", &["l"], "R"),
        ("ञमङणनम्", "ña ma ṅa ṇa na m", &["Y", "m", "N", "R", "n"], "m"),
        ("झभञ्", "jha bha ñ", &["J", "B"], "Y"),
        ("घढधष्", "gha ḍha dha ṣ", &["G", "Q", "D"], "z"),
        ("जबगडदश्", "ja ba ga ḍa da ś", &["j", "b", "g", "q", "d"], "S"),
        ("खफछठथचटतव्", "kha pha cha ṭha tha ca ṭa ta v", &["K", "P", "C", "W", "T", "c", "w", "t"], "v"),
        ("कपय्", "ka pa y", &["k", "p"], "y"),
        ("शषसर्", "śa ṣa sa r", &["S", "z", "s"], "r"),
        ("हल्", "ha l", &["h"], "l"),
    ];

    raw.iter()
        .enumerate()
        .map(|(idx, (deva, iast, phones, it))| MaheshvaraSutra {
            index: (idx + 1) as u8,
            devanagari: (*deva).to_string(),
            iast: (*iast).to_string(),
            phonemes_slp1: phones.iter().map(|s| (*s).to_string()).collect(),
            it_marker_slp1: (*it).to_string(),
        })
        .collect()
}

/// Computes any valid Pāṇinian Pratyāhāra (per 1.1.71 ādirantyena sahetā).
pub fn compute_pratyahara(input: &str) -> PratyaharaResult {
    let trimmed = input.trim();
    let slp = if trimmed.chars().any(|c| ('\u{0900}'..='\u{097F}').contains(&c)) {
        devanagari_to_slp1(trimmed)
    } else {
        trimmed.to_string()
    };

    // Strip inherent 'a' after initial consonant if user typed e.g. 'hal' -> 'hal'
    let chars: Vec<char> = slp.chars().collect();
    let (start_key, end_it) = if chars.len() == 2 {
        (chars[0].to_string(), chars[1].to_string())
    } else if chars.len() == 3 && chars[1] == 'a' {
        (chars[0].to_string(), chars[2].to_string())
    } else {
        return PratyaharaResult {
            valid: false,
            pratyahara_deva: trimmed.to_string(),
            pratyahara_slp1: slp,
            phonemes_deva: vec![],
            phonemes_slp1: vec![],
            sutra_span: vec![],
        };
    };

    let sutras = maheshvara_sutras();
    let mut collecting = false;
    let mut collected_slp: Vec<String> = Vec::new();
    let mut span: Vec<u8> = Vec::new();

    // Special classical case: 'aR' defaults to first sutra (a, i, u) unless extended
    for s in &sutras {
        let mut touched = false;
        for ph in &s.phonemes_slp1 {
            if !collecting && *ph == start_key {
                collecting = true;
            }
            if collecting {
                collected_slp.push(ph.clone());
                touched = true;
            }
        }
        if touched {
            span.push(s.index);
        }
        if collecting && s.it_marker_slp1 == end_it {
            let phonemes_deva = collected_slp
                .iter()
                .map(|p| slp1_to_devanagari(p))
                .collect();
            return PratyaharaResult {
                valid: true,
                pratyahara_deva: slp1_to_devanagari(&slp),
                pratyahara_slp1: slp,
                phonemes_deva,
                phonemes_slp1: collected_slp,
                sutra_span: span,
            };
        }
    }

    PratyaharaResult {
        valid: false,
        pratyahara_deva: trimmed.to_string(),
        pratyahara_slp1: slp,
        phonemes_deva: vec![],
        phonemes_slp1: vec![],
        sutra_span: vec![],
    }
}

/// Checks Hindi-speaker phonetic & orthographic interference patterns (schwa deletion,
/// omitted visarga, sibilant confusion ś/ṣ/s, v/b conflation, anusvāra assimilation).
pub fn diagnose_hindi_interference(expected_deva: &str, actual_deva: &str) -> Vec<PaniniDiagnostic> {
    let mut diags = Vec::new();
    let exp = expected_deva.trim();
    let act = actual_deva.trim();

    if exp == act {
        return diags;
    }

    // 1. Schwa deletion interference (e.g. typing राम् instead of राम)
    if !exp.ends_with('्') && act.ends_with('्') && act.trim_end_matches('्') == exp {
        diags.push(PaniniDiagnostic::new(
            DiagnosticCode::SchwaDeletionInterference,
            "1.1.1 / Śikṣā",
            exp,
            act,
            "Final inherent अ (akāra) is pronounced in Sanskrit; do not insert a trailing halanta (्).",
            true,
        ));
    }

    // 2. Missing Halanta (e.g. typing रामम instead of रामम्)
    if exp.ends_with('्') && !act.ends_with('्') && format!("{}्", act) == exp {
        diags.push(PaniniDiagnostic::new(
            DiagnosticCode::MissingHalanta,
            "1.3.3 हलन्त्यम्",
            exp,
            act,
            "Trailing consonant requires explicit halanta (्) to suppress inherent अ.",
            true,
        ));
    }

    // 3. Missing Visarga (ः)
    if exp.ends_with('ः') && !act.ends_with('ः') && format!("{}ः", act) == exp {
        diags.push(PaniniDiagnostic::new(
            DiagnosticCode::MissingVisarga,
            "8.3.15 खरवसानयोर्विसर्जनीयः",
            exp,
            act,
            "Final visarga (ः) is grammatically mandatory (e.g., nominative singular) and must be pronounced with an echo breath.",
            true,
        ));
    }

    // 4. Sibilant triad confusion (श / ष / स)
    let normalize_sibilants = |s: &str| s.replace('श', "स").replace('ष', "स");
    if normalize_sibilants(exp) == normalize_sibilants(act) && exp != act {
        diags.push(PaniniDiagnostic::new(
            DiagnosticCode::SibilantTriadConfusion,
            "Śikṣā — Ūṣma-varṇa",
            exp,
            act,
            "Distinguish palatal श (tālavya), retroflex ष (mūrdhanya), and dental स (dantya).",
            true,
        ));
    }

    // 5. व / ब conflation
    if exp.replace('व', "ब") == act.replace('व', "ब") && exp != act {
        diags.push(PaniniDiagnostic::new(
            DiagnosticCode::VaBaConflation,
            "Śikṣā — Dantoṣṭhya vs Oṣṭhya",
            exp,
            act,
            "Sanskrit व is labiodental (dantoṣṭhya), distinct from bilabial stop ब (oṣṭhya).",
            true,
        ));
    }

    // 6. Anusvāra assimilation before stops
    if (exp.contains('ं') || act.contains('ं')) && diags.is_empty() {
        diags.push(PaniniDiagnostic::new(
            DiagnosticCode::AnusvaraStopAssimilation,
            "8.3.23 मोऽनुस्वारः / 8.4.58 अनुस्वारस्य ययि परसवर्णः",
            exp,
            act,
            "Check anusvāra (ं) vs homorganic nasal stop (ङ्/ञ्/ण्/न्/म्).",
            true,
        ));
    }

    if diags.is_empty() {
        diags.push(PaniniDiagnostic::new(
            DiagnosticCode::OrthographicMismatch,
            "Śikṣā",
            exp,
            act,
            "Compare vowel lengths, conjunct consonants, and diacritics carefully.",
            false,
        ));
    }

    diags
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SthanaSpec {
    pub id: String,
    pub sthana_sa: String,
    pub sutra_sa: String,
    pub phonemes: Vec<String>,
}

/// Returns all 8 Pāṇinīya Śikṣā places of articulation, including compound
/// Kaṇṭhatālavya (एदैतोः कण्ठतालु) and Kaṇṭhoṣṭhya (ओदौतोः कण्ठोष्ठम्).
pub fn uccarana_sthanas() -> Vec<SthanaSpec> {
    let raw: &[(&str, &str, &str, &[&str])] = &[
        ("kantha", "कण्ठ्यः", "अकुहविसर्जनीयानां कण्ठः", &["अ", "आ", "क्", "ख्", "ग्", "घ्", "ङ्", "ह्", "ः"]),
        ("talu", "तालव्यः", "इचुयशानां तालु", &["इ", "ई", "च्", "छ्", "ज्", "झ्", "ञ्", "य्", "श्"]),
        ("murdhan", "मूर्धन्यः", "ऋटुरषाणां मूर्धा", &["ऋ", "ॠ", "ट्", "ठ्", "ड्", "ढ्", "ण्", "र्", "ष्"]),
        ("danta", "दन्त्यः", "ऌतुलसानां दन्ताः", &["ऌ", "त्", "थ्", "द्", "ध्", "न्", "ल्", "स्"]),
        ("oshtha", "ओष्ठ्यः", "उपूपध्मानीयानामोष्ठौ", &["उ", "ऊ", "प्", "फ्", "ब्", "भ्", "म्"]),
        ("dantoshtha", "दन्तोष्ठ्यः / नासिका", "वकारस्य दन्तोष्ठम् · ञमङणनानां नासिका च", &["व्", "ङ्", "ञ्", "ण्", "न्", "म्", "ं"]),
        ("kanthatalavya", "कण्ठतालव्यः", "एदैतोः कण्ठतालु", &["ए", "ऐ"]),
        ("kanthoshthya", "कण्ठोष्ठ्यः", "ओदौतोः कण्ठोष्ठम्", &["ओ", "औ"]),
    ];

    raw.iter()
        .map(|(id, sa, sutra, phones)| SthanaSpec {
            id: (*id).to_string(),
            sthana_sa: (*sa).to_string(),
            sutra_sa: (*sutra).to_string(),
            phonemes: phones.iter().map(|p| (*p).to_string()).collect(),
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn computes_ac_and_yan_pratyaharas() {
        let ac = compute_pratyahara("अच्");
        assert!(ac.valid);
        assert_eq!(ac.phonemes_slp1, vec!["a", "i", "u", "f", "x", "e", "o", "E", "O"]);

        let yan = compute_pratyahara("यण्");
        assert!(yan.valid);
        assert_eq!(yan.phonemes_slp1, vec!["y", "v", "r", "l"]);
    }

    #[test]
    fn includes_compound_sthanas_for_sandhyaksharas() {
        let sthanas = uccarana_sthanas();
        assert_eq!(sthanas.len(), 8);
        assert!(sthanas.iter().any(|s| s.id == "kanthatalavya" && s.phonemes.contains(&"ए".to_string())));
        assert!(sthanas.iter().any(|s| s.id == "kanthoshthya" && s.phonemes.contains(&"औ".to_string())));
    }

    #[test]
    fn flags_hindi_interference_errors() {
        let visarga = diagnose_hindi_interference("रामः", "राम");
        assert_eq!(visarga[0].code, DiagnosticCode::MissingVisarga);

        let schwa = diagnose_hindi_interference("राम", "राम्");
        assert_eq!(schwa[0].code, DiagnosticCode::SchwaDeletionInterference);

        let sibilant = diagnose_hindi_interference("विषयः", "विसयः");
        assert_eq!(sibilant[0].code, DiagnosticCode::SibilantTriadConfusion);
    }
}
