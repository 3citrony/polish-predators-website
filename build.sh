#!/usr/bin/env bash
# Składa podstrony z fragmentów w _src/ używając nagłówka i stopki z index.html.
# Uruchom po edycji _src/*.html:  bash build.sh
set -e
cd "$(dirname "$0")"
head_part=$(sed -n '1,/<main class="wrap">/p' index.html)
foot_part=$(sed -n '/<\/main>/,$p' index.html)
for f in _src/*.html; do
  name=$(basename "$f")
  title=$(sed -n 's/.*<!-- title: \(.*\) -->.*/\1/p' "$f" | head -1)
  {
    printf '%s\n' "$head_part" | sed "s|<title>.*</title>|<title>${title} – Polish Predators</title>|"
    sed '1{/<!-- title:/d}' "$f"
    printf '%s\n' "$foot_part"
  } > "$name"
  echo "zbudowano $name"
done
