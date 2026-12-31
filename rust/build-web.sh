#!/usr/bin/env bash
set -Eeuo pipefail

# Build from the repository root or from this script's directory.
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

export PATH="$HOME/.cargo/bin:$PATH"

# Install the Rust toolchain without compiling Rust tooling on Vercel's
# constrained build machine.
if ! command -v rustup >/dev/null 2>&1; then
  command -v curl >/dev/null 2>&1 || { echo "ERROR: curl is required to install Rust." >&2; exit 127; }
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal --default-toolchain stable
  export PATH="$HOME/.cargo/bin:$PATH"
fi

command -v cargo >/dev/null 2>&1 || { echo "ERROR: cargo was not installed correctly." >&2; exit 127; }
command -v rustup >/dev/null 2>&1 || { echo "ERROR: rustup was not installed correctly." >&2; exit 127; }

# Download the prebuilt wasm-pack release instead of running
# 'cargo install wasm-pack' (which needlessly compiles a large toolchain).
if ! command -v wasm-pack >/dev/null 2>&1; then
  mkdir -p "$HOME/.cargo/bin"
  WASM_PACK_VERSION="v0.13.1"
  ARCHIVE="wasm-pack-${WASM_PACK_VERSION}-x86_64-unknown-linux-musl.tar.gz"
  TMP_DIR="$(mktemp -d)"
  trap 'rm -rf "$TMP_DIR"' EXIT
  curl --fail --location --retry 3 "https://github.com/rustwasm/wasm-pack/releases/download/${WASM_PACK_VERSION}/${ARCHIVE}" -o "$TMP_DIR/wasm-pack.tar.gz"
  tar -xzf "$TMP_DIR/wasm-pack.tar.gz" -C "$TMP_DIR"
  install -m 0755 "$TMP_DIR/wasm-pack-${WASM_PACK_VERSION}-x86_64-unknown-linux-musl/wasm-pack" "$HOME/.cargo/bin/wasm-pack"
fi

rustup target add wasm32-unknown-unknown
# wasm-pack resolves --out-dir relative to the app crate, so ../dist
# places the bundle in rust/dist (Vercel's configured output directory).
wasm-pack build lingo-quest-app --release --target web --out-dir ../dist
cp index.html dist/index.html
