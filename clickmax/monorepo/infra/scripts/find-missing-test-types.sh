#!/usr/bin/env bash

find . -name package.json -not -path "./node_modules/*" | while read pkg; do
  if ! grep -q '"test-types"' "$pkg"; then
    echo "$pkg"
  fi
done