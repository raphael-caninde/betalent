#!/usr/bin/env bash

# Resets database
pnpm cmm reset api -e ../.env.test -e ../.env --force &

wait 

# Run test command with various options
if [[ "$1" == "--ui" ]]; then
    vitest --ui --reporter html --api 30000 &
elif [[ "$1" == "--ui-cov" ]]; then
    vitest --ui --coverage --reporter html --api 30000 &
elif [[ "$1" == "--cov" ]]; then
    vitest run --coverage &
else
    vitest run $@ &
fi

wait