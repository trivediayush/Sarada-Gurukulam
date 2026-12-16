.PHONY: wasm test-rust test-ts build dev clean

# Compile crates/sanskrit-core Rust computational engine to WebAssembly
wasm:
	cd crates/sanskrit-core && wasm-pack build --target web --out-dir ../../src/wasm

# Run Rust Pāṇinian engine unit tests
test-rust:
	cd crates/sanskrit-core && cargo test

# Run all TypeScript deterministic engine & integration unit tests
test-ts:
	npx --yes tsx --test src/engine/*.test.ts

# Typecheck & build production web bundle
build:
	npm run lint && npm run build

# Start full-stack Express + Vite server on port 3000
dev:
	npm run dev

clean:
	rm -rf dist crates/sanskrit-core/target src/wasm
