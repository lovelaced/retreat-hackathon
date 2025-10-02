#!/bin/bash
set -e

# Build the contract
cargo build --release --bin hackathon-voting

# Link it
polkatool link --strip --output hackathon-voting.polkavm \
    target/riscv64emac-unknown-none-polkavm/release/hackathon-voting

echo "Contract built successfully: hackathon-voting.polkavm"
