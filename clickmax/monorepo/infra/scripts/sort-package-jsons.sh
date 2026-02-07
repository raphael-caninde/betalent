#!/usr/bin/env bash

pnpx sort-package-json $(find . -name package.json -not -path "./node_modules/*")