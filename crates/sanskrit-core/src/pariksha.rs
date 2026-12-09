use serde::{Deserialize, Serialize};
use crate::diagnostics::{DiagnosticCode, PaniniDiagnostic};
use crate::shiksha::diagnose_hindi_interference;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ExamKind {
    SaptahaPariksha,
    SopanaPariksha,
    PancaSalakaPariksha,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ExamSpec {
    pub week_number: u8,
    pub kind: ExamKind,
    pub required_questions: usize,
    pub strict_single_attempt: bool,
    pub reset_on_first_mistake: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StrictExamVerdict {
    pub passed: bool,
    pub reset_required: bool,
    pub normalized_input: String,
    pub expected_canonical: String,
    pub diagnostics: Vec<PaniniDiagnostic>,
}

/// Returns the authentic Gurukul examination specification for any week 1..=52.
/// - Weeks 1..9, 11..19, 21..31, 33..41, 43..51 (47 weeks): 9 questions (Saptaha-Pariksha)
/// - Weeks 10, 20, 32, 42 (4 weeks): 16 questions (Sopana-Pariksha)
/// - Week 52 (1 week): 25 questions (Panca-Salaka Pariksha)
/// Total = 47*9 + 4*16 + 25 = 512 questions.
pub fn exam_spec_for_week(week_number: u8) -> ExamSpec {
    match week_number {
        52 => ExamSpec {
            week_number,
            kind: ExamKind::PancaSalakaPariksha,
            required_questions: 25,
            strict_single_attempt: true,
            reset_on_first_mistake: true,
        },
        10 | 20 | 32 | 42 => ExamSpec {
            week_number,
            kind: ExamKind::SopanaPariksha,
            required_questions: 16,
            strict_single_attempt: true,
            reset_on_first_mistake: true,
        },
        _ => ExamSpec {
            week_number,
            kind: ExamKind::SaptahaPariksha,
            required_questions: 9,
            strict_single_attempt: true,
            reset_on_first_mistake: true,
        },
    }
}

/// Deterministic Mulberry32 PRNG step matching the TypeScript exam shuffler.
pub fn mulberry32_next(state: &mut u32) -> u32 {
    *state = state.wrapping_add(0x6D2B_79F5);
    let mut t = *state;
    t = (t ^ (t >> 15)).wrapping_mul(t | 1);
    t ^= t.wrapping_add((t ^ (t >> 7)).wrapping_mul(t | 61));
    t ^ (t >> 14)
}

/// Deterministic Fisher-Yates permutation of `0..len` for reproducible exam re-attempt shuffling.
pub fn seeded_permutation(len: usize, seed: u32) -> Vec<usize> {
    let mut indices: Vec<usize> = (0..len).collect();
    let mut state = seed;
    for i in (1..len).rev() {
        let j = (mulberry32_next(&mut state) as usize) % (i + 1);
        indices.swap(i, j);
    }
    indices
}

fn normalize_ws(input: &str) -> String {
    input
        .trim()
        .split_whitespace()
        .collect::<Vec<_>>()
        .join(" ")
}

/// Strict 1-attempt Gurukul Pariksha evaluator.
/// Exact Devanagari orthography (including Halanta, Visarga, Anusvara) is mandatory.
/// Any single mismatch sets `passed = false` and `reset_required = true` with Paninian diagnostics.
pub fn evaluate_strict_exam_answer(
    expected: &str,
    accepted: &[String],
    actual: &str,
    sutra_ref: &str,
) -> StrictExamVerdict {
    let norm_actual = normalize_ws(actual);
    let norm_expected = normalize_ws(expected);

    let matched = norm_actual == norm_expected
        || accepted.iter().any(|candidate| normalize_ws(candidate) == norm_actual);

    if matched {
        return StrictExamVerdict {
            passed: true,
            reset_required: false,
            normalized_input: norm_actual,
            expected_canonical: norm_expected.clone(),
            diagnostics: vec![PaniniDiagnostic::new(
                DiagnosticCode::ExactMatch,
                sutra_ref,
                norm_expected,
                actual,
                "Exact Sanskrit orthographic and grammatical match.",
                false,
            )],
        };
    }

    let mut diagnostics = diagnose_hindi_interference(&norm_expected, &norm_actual);
    if diagnostics.is_empty() {
        diagnostics.push(PaniniDiagnostic::new(
            DiagnosticCode::GeneralMismatch,
            sutra_ref,
            norm_expected.clone(),
            norm_actual.clone(),
            "Submitted form diverges from the classical Paninian derivation.",
            false,
        ));
    }

    StrictExamVerdict {
        passed: false,
        reset_required: true,
        normalized_input: norm_actual,
        expected_canonical: norm_expected,
        diagnostics,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn total_exam_question_count_is_exactly_512() {
        let total: usize = (1..=52)
            .map(|w| exam_spec_for_week(w).required_questions)
            .sum();
        assert_eq!(total, 512);
    }

    #[test]
    fn seeded_permutation_is_deterministic_and_complete() {
        let p1 = seeded_permutation(9, 42);
        let p2 = seeded_permutation(9, 42);
        let p3 = seeded_permutation(9, 43);
        assert_eq!(p1, p2);
        assert_ne!(p1, p3);
        let mut sorted = p1.clone();
        sorted.sort();
        assert_eq!(sorted, (0..9).collect::<Vec<_>>());
    }

    #[test]
    fn strict_evaluator_rejects_missing_visarga_and_forces_reset() {
        let verdict = evaluate_strict_exam_answer(
            "रामः",
            &["रामः".to_string()],
            "राम",
            "8.3.15 खरवसानयोर्विसर्जनीयः",
        );
        assert!(!verdict.passed);
        assert!(verdict.reset_required);
        assert!(!verdict.diagnostics.is_empty());
    }

    #[test]
    fn strict_evaluator_accepts_exact_match() {
        let verdict = evaluate_strict_exam_answer(
            "रामः",
            &["रामः".to_string()],
            "  रामः ",
            "8.3.15 खरवसानयोर्विसर्जनीयः",
        );
        assert!(verdict.passed);
        assert!(!verdict.reset_required);
    }
}
