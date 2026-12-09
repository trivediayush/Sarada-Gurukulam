# Śāradā Gurukulam (शारदा गुरुकुलम्)

A complete 1-year (52-week) traditional Gurukul Sanskrit mastery platform supporting seamless one-click switching between **English → Sanskrit (`EN → SA`)** and **Hindi → Sanskrit (`HI → SA`)**, powered by a deterministic Pāṇinian computational engine and database-agnostic persistence.

## Architecture

- **`crates/sanskrit-core/`** — Pure Rust computational Sanskrit engine (`transliterate.rs`, `shiksha.rs`, `kanthastha.rs`, `vyakarana.rs`, `kavya_analyzer.rs`, `diagnostics.rs`, `lib.rs` with `wasm-bindgen` exports and unit tests).
- **`src/engine/`** — 1:1 deterministic TypeScript mirror & WASM bridge executing instantaneously in the browser and Node.js backend, tested via `node:test`.
- **`src/db/`** — Database-agnostic Repository interfaces (`ICurriculumRepository`, `IProgressRepository`, `ISRSRepository`, `IAuthProvider`) with a default **PostgreSQL (Drizzle ORM)** adapter (`src/db/repositories/postgres.ts`) and local fallback (`src/db/repositories/localFallback.ts`).
- **`src/data/`** — Complete 5-Stage (*Sopāna*), 52-Week bilingual (`en` + `hi`) Gurukul curriculum, *Aṣṭādhyāyī* / *Laghu Siddhānta Kaumudī* sūtra studio corpus, classical *Kāvya* verses, and *Amarakośa* *Vargas*.
- **`src/components/`** — Scholarly *Bhurjapatra* & *Masi* study interface: *Sopāna-Krama* Syllabus Ledger, *Dinacharyā* 5-block tracker, *Mūla + Ṭīkā* Split Study Desk, *Kaṇṭhasthīkaraṇam* Sūtra Studio, *Vyākaraṇa & Śikṣā* Lab, *Chandas & Ślokānvaya* Workbench, and *Amarakośa* FSRS Deck.

## Quick Commands

```bash
# 1. Run deterministic Sanskrit engine tests
make test-ts

# 2. (Optional, requires Rust + wasm-pack) Build WASM & run cargo tests
make test-rust
make wasm

# 3. Build & start the application on port 3000
npm run build
npm run dev
```

## Swapping the Database Adapter

Domain logic and UI never import PostgreSQL or Drizzle directly. To swap PostgreSQL for MySQL, SQLite, Supabase, MongoDB, or Firebase:

1. Implement `ICurriculumRepository`, `IProgressRepository`, `ISRSRepository`, and `IAuthProvider` from `src/db/repositories/interfaces.ts` in a new adapter file.
2. Point `repositories` in **`src/db/repositories/index.ts`** to your new adapter.
