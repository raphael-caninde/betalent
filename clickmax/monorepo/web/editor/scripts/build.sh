#!/bin/bash

set -e

# Start build:sass
sass assets/styles/main.scss dist/scripts-generated/main.css --style compressed --no-source-map &
sass_pid=$!

# Start build:vite (includes tsc and vite build)
vite build &
vite_pid=$!

# Start build:babel
babel assets/scripts \
  --extensions .ts,.js \
  --minified \
  --presets=@babel/preset-typescript,@babel/preset-env \
  --out-file dist/scripts-generated/main.js \
  --no-comments \
  --source-type=script &
babel_pid=$!

# Wait for all to finish
wait $sass_pid
sass_exit=$?

wait $vite_pid
vite_exit=$?

wait $babel_pid
babel_exit=$?

# If any failed, exit with non-zero
if [[ $sass_exit -ne 0 || $vite_exit -ne 0 || $babel_exit -ne 0 ]]; then
  echo "❌ One or more build steps failed."
  exit 1
fi

echo "✅ All builds completed successfully."
exit 0