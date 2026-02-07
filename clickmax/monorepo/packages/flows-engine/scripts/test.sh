#!/usr/bin/env bash

# Resets database
export CMM_APPEND_TEST_ENV=1;
pnpm -F @clickmax/models db-reset

# Run test command with various options
if [[ "$1" == "--ui" ]]; then
    vitest run --ui --reporter html --api 30000
elif [[ "$1" == "--ui-cov" ]]; then
    vitest run --ui --coverage --reporter html --api 30000
elif [[ "$1" == "--cov" ]]; then
    vitest run --coverage
else
    vitest run
fi
