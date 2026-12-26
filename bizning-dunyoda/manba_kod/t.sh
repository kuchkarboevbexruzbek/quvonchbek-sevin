#!/bin/bash
# t.sh out.jpg scale shots...  (B, C, TW env)
o=$1;s=$2;shift 2;npx esbuild src/${B:-main}.js --bundle --format=iife --loader:.woff2=dataurl --outfile=dist/${B:-main}.js 2>&1 | grep -iE "error|✘" -A5
B=${B:-main} node shoot.mjs $s $o "$@" 2>&1 | head -${H:-30}
