use serde::{Deserialize, Serialize};
use crate::diagnostics::{DiagnosticCode, PaniniDiagnostic};
use crate::shiksha::diagnose_hindi_interference;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClozePrompt {
    pub cloze_level: u8, // 25, 50, 75, 100
    pub masked_tokens: Vec<String>,
    pub hidden_indices: Vec<usize>,
    pub expected_full: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecallValidation {
    pub exact_match: bool,
    pub accuracy_percent: u8,
    pub diagnostics: Vec<PaniniDiagnostic>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FsrsState {
    pub stability: f64,
    pub difficulty: f64,
    pub reps: u32,
    pub lapses: u32,
    pub interval_days: u32,
}

/// Deterministic progressive cloze generator (25% -> 50% -> 75% -> 100% blind recall).
pub fn generate_progressive_cloze(padaccheda_tokens: &[String], cloze_level: u8) -> ClozePrompt {
    let total = padaccheda_tokens.len();
    let mut masked = Vec::with_capacity(total);
    let mut hidden_indices = Vec::new();

    for (idx, tok) in padaccheda_tokens.iter().enumerate() {
        let should_hide = match cloze_level {
            0..=25 => idx % 4 == 3 || (total <= 3 && idx == total - 1),
            26..=50 => idx % 2 == 1,
            51..=75 => idx % 4 != 0,
            _ => true,
        };
        if should_hide {
            masked.push("____".to_string());
            hidden_indices.push(idx);
        } else {
            masked.push(tok.clone());
        }
    }

    ClozePrompt {
        cloze_level,
        masked_tokens: masked,
        hidden_indices,
        expected_full: padaccheda_tokens.join(" "),
    }
}

/// Validates exact Devanagari recall including halanta, anusvāra, and visarga.
pub fn validate_sutra_recall(expected: &str, actual: &str, sutra_id: &str) -> RecallValidation {
    let exp_norm: String = expected.split_whitespace().collect::<Vec<_>>().join(" ");
    let act_norm: String = actual.split_whitespace().collect::<Vec<_>>().join(" ");

    if exp_norm == act_norm {
        return RecallValidation {
            exact_match: true,
            accuracy_percent: 100,
            diagnostics: vec![PaniniDiagnostic::new(
                DiagnosticCode::ExactMatch,
                sutra_id,
                exp_norm,
                act_norm,
                "Exact orthographic match including halanta, anusvāra, and visarga.",
                false,
            )],
        };
    }

    let diagnostics = diagnose_hindi_interference(&exp_norm, &act_norm);
    let exp_chars: Vec<char> = exp_norm.chars().collect();
    let act_chars: Vec<char> = act_norm.chars().collect();
    let max_len = exp_chars.len().max(act_chars.len()).max(1);
    let matching = exp_chars
        .iter()
        .zip(act_chars.iter())
        .filter(|(a, b)| a == b)
        .count();
    let accuracy_percent = ((matching * 100) / max_len) as u8;

    RecallValidation {
        exact_match: false,
        accuracy_percent,
        diagnostics,
    }
}

/// FSRS-inspired retention scheduler producing intervals aligned to 1d, 3d, 7d, 21d, 60d, 180d.
/// rating: 1 = Again, 2 = Hard, 3 = Good, 4 = Easy.
pub fn schedule_fsrs(current: &FsrsState, rating: u8, recall_latency_ms: u32) -> FsrsState {
    let latency_factor = if recall_latency_ms <= 3500 {
        1.1
    } else if recall_latency_ms <= 9000 {
        1.0
    } else {
        0.88
    };

    let (next_stability, next_difficulty, next_reps, next_lapses) = match rating {
        1 => (
            1.0_f64,
            (current.difficulty + 0.85).clamp(1.0, 10.0),
            0,
            current.lapses + 1,
        ),
        2 => (
            (current.stability * 1.45 * latency_factor).clamp(1.0, 180.0),
            (current.difficulty + 0.3).clamp(1.0, 10.0),
            current.reps + 1,
            current.lapses,
        ),
        3 => (
            (current.stability * 2.6 * latency_factor).clamp(3.0, 180.0),
            (current.difficulty - 0.1).clamp(1.0, 10.0),
            current.reps + 1,
            current.lapses,
        ),
        _ => (
            (current.stability * 3.4 * latency_factor).clamp(7.0, 180.0),
            (current.difficulty - 0.4).clamp(1.0, 10.0),
            current.reps + 1,
            current.lapses,
        ),
    };

    // Snap onto disciplined Gurukul revision ladder (1d, 3d, 7d, 21d, 60d, 180d)
    let ladder = [1_u32, 3, 7, 21, 60, 180];
    let interval_days = ladder
        .iter()
        .copied()
        .min_by_key(|&d| (d as i64 - next_stability.round() as i64).abs())
        .unwrap_or(1);

    FsrsState {
        stability: (next_stability * 100.0).round() / 100.0,
        difficulty: (next_difficulty * 100.0).round() / 100.0,
        reps: next_reps,
        lapses: next_lapses,
        interval_days,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn generates_progressive_cloze_levels() {
        let tokens = vec!["वृद्धिः".into(), "आत्".into(), "ऐच्".into()];
        let c50 = generate_progressive_cloze(&tokens, 50);
        assert_eq!(c50.masked_tokens, vec!["वृद्धिः", "____", "ऐच्"]);
        let c100 = generate_progressive_cloze(&tokens, 100);
        assert_eq!(c100.hidden_indices, vec![0, 1, 2]);
    }

    #[test]
    fn fsrs_advances_along_ladder() {
        let state = FsrsState {
            stability: 1.0,
            difficulty: 5.0,
            reps: 0,
            lapses: 0,
            interval_days: 1,
        };
        let next = schedule_fsrs(&state, 3, 2800);
        assert_eq!(next.interval_days, 3);
        assert_eq!(next.reps, 1);
    }
}
