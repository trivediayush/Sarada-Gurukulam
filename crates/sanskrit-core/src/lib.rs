pub mod diagnostics;
pub mod kanthastha;
pub mod kavya_analyzer;
pub mod pariksha;
pub mod shiksha;
pub mod transliterate;
pub mod vyakarana;

use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn wasm_transliterate(text: &str, from: &str, to: &str) -> String {
    let parse_scheme = |s: &str| match s.to_lowercase().as_str() {
        "iast" => transliterate::ScriptScheme::Iast,
        "slp1" => transliterate::ScriptScheme::Slp1,
        _ => transliterate::ScriptScheme::Devanagari,
    };
    transliterate::transliterate(text, parse_scheme(from), parse_scheme(to))
}

#[wasm_bindgen]
pub fn wasm_phonetic_to_devanagari(input: &str) -> String {
    let slp = transliterate::phonetic_to_slp1(input);
    transliterate::slp1_to_devanagari(&slp)
}

#[wasm_bindgen]
pub fn wasm_compute_pratyahara(input: &str) -> JsValue {
    let result = shiksha::compute_pratyahara(input);
    serde_wasm_bindgen::to_value(&result).unwrap_or(JsValue::NULL)
}

#[wasm_bindgen]
pub fn wasm_diagnose_hindi_interference(expected: &str, actual: &str) -> JsValue {
    let diags = shiksha::diagnose_hindi_interference(expected, actual);
    serde_wasm_bindgen::to_value(&diags).unwrap_or(JsValue::NULL)
}

#[wasm_bindgen]
pub fn wasm_validate_sutra_recall(expected: &str, actual: &str, sutra_id: &str) -> JsValue {
    let result = kanthastha::validate_sutra_recall(expected, actual, sutra_id);
    serde_wasm_bindgen::to_value(&result).unwrap_or(JsValue::NULL)
}

#[wasm_bindgen]
pub fn wasm_apply_sandhi(first: &str, second: &str) -> JsValue {
    let result = vyakarana::apply_sandhi(first, second);
    serde_wasm_bindgen::to_value(&result).unwrap_or(JsValue::NULL)
}

#[wasm_bindgen]
pub fn wasm_split_sandhi(joined: &str) -> JsValue {
    let result = vyakarana::split_sandhi(joined);
    serde_wasm_bindgen::to_value(&result).unwrap_or(JsValue::NULL)
}

#[wasm_bindgen]
pub fn wasm_decline_subanta(stem: &str, paradigm: &str) -> JsValue {
    let result = vyakarana::decline_subanta(stem, paradigm);
    serde_wasm_bindgen::to_value(&result).unwrap_or(JsValue::NULL)
}

#[wasm_bindgen]
pub fn wasm_conjugate_tinanta(stem: &str, lakara: &str, pada: &str) -> JsValue {
    let result = vyakarana::conjugate_tinanta(stem, lakara, pada);
    serde_wasm_bindgen::to_value(&result).unwrap_or(JsValue::NULL)
}

#[wasm_bindgen]
pub fn wasm_derive_nic_causative(root: &str) -> String {
    vyakarana::derive_nic_causative(root)
}

#[wasm_bindgen]
pub fn wasm_scan_chandas(verse: &str) -> JsValue {
    let result = kavya_analyzer::scan_chandas(verse);
    serde_wasm_bindgen::to_value(&result).unwrap_or(JsValue::NULL)
}

#[wasm_bindgen]
pub fn wasm_exam_spec_for_week(week_number: u8) -> JsValue {
    let result = pariksha::exam_spec_for_week(week_number);
    serde_wasm_bindgen::to_value(&result).unwrap_or(JsValue::NULL)
}

#[wasm_bindgen]
pub fn wasm_seeded_permutation(len: usize, seed: u32) -> JsValue {
    let result = pariksha::seeded_permutation(len, seed);
    serde_wasm_bindgen::to_value(&result).unwrap_or(JsValue::NULL)
}

#[wasm_bindgen]
pub fn wasm_evaluate_strict_exam_answer(
    expected: &str,
    actual: &str,
    sutra_ref: &str,
) -> JsValue {
    let result = pariksha::evaluate_strict_exam_answer(
        expected,
        &[expected.to_string()],
        actual,
        sutra_ref,
    );
    serde_wasm_bindgen::to_value(&result).unwrap_or(JsValue::NULL)
}
