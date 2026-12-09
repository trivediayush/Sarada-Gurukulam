use serde::{Deserialize, Serialize};

/// Structured Pāṇinian diagnostic codes rendered bilingually (EN / HI) by the UI.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum DiagnosticCode {
    ExactMatch,
    MissingHalanta,
    ExtraneousHalanta,
    MissingVisarga,
    AnusvaraStopAssimilation,
    SibilantTriadConfusion,
    VaBaConflation,
    SchwaDeletionInterference,
    SandhiRuleViolation,
    InvalidPratyahara,
    VibhaktiMismatch,
    SamasaVigrahaMismatch,
    AnvayaOrderMismatch,
    MeterSyllableMismatch,
    OrthographicMismatch,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PaniniDiagnostic {
    pub code: DiagnosticCode,
    pub sutra_id: String,
    pub expected: String,
    pub actual: String,
    pub phoneme_context: String,
    pub hindi_interference: bool,
}

impl PaniniDiagnostic {
    pub fn new(
        code: DiagnosticCode,
        sutra_id: impl Into<String>,
        expected: impl Into<String>,
        actual: impl Into<String>,
        phoneme_context: impl Into<String>,
        hindi_interference: bool,
    ) -> Self {
        Self {
            code,
            sutra_id: sutra_id.into(),
            expected: expected.into(),
            actual: actual.into(),
            phoneme_context: phoneme_context.into(),
            hindi_interference,
        }
    }
}
