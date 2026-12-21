#!/usr/bin/env bash
# Uso: criar-ingredient.sh <nome> [diretorio-base]
# Cria ingredient-<slug> a partir do template (branch feat/module-federation-component-template).
set -euo pipefail

ROOT=/mnt/dados/github/0xHackerSpace
TEMPLATE_REPO=$ROOT/ingredient
TEMPLATE_REF=origin/feat/module-federation-component-template
BASE=${2:-$ROOT}
export PATH=$HOME/.nvm/versions/node/v22.24.0/bin:$PATH NODE_OPTIONS=--dns-result-order=ipv4first

[ -n "${1:-}" ] || { echo "uso: $0 <nome> [diretorio-base]" >&2; exit 1; }

# slug kebab-case (sem acento, sem prefixo ingredient-)
SLUG=$(printf '%s' "$1" | iconv -f utf-8 -t ascii//TRANSLIT | tr 'A-Z' 'a-z' | sed -E 's/[^a-z0-9]+/-/g; s/^-+|-+$//g; s/^ingredient-//')
[[ $SLUG =~ ^[a-z][a-z0-9]*(-[a-z0-9]+)*$ ]] || { echo "slug invalido: '$SLUG' (precisa comecar com letra)" >&2; exit 1; }
SNAKE=${SLUG//-/_}
PASCAL=$(printf '%s' "$SLUG" | awk -F- '{for(i=1;i<=NF;i++) printf toupper(substr($i,1,1)) substr($i,2)}')
UPPER=$(printf '%s' "$SNAKE" | tr 'a-z' 'A-Z')
DEST=$BASE/ingredient-$SLUG
[ ! -e "$DEST" ] || { echo "ja existe: $DEST" >&2; exit 1; }

# proxima porta livre a partir de 5177 (vite.config.ts dos ingredient-* + portas em escuta)
USED=$( { grep -rhoE 'port: *[0-9]+' "$ROOT"/ingredient-*/apps/*/vite.config.ts 2>/dev/null | grep -oE '[0-9]+'
          ss -ltn 2>/dev/null | awk 'NR>1{sub(/.*:/,"",$4); print $4}'; } | sort -u)
PORT=5177
while grep -qx "$PORT" <<<"$USED"; do PORT=$((PORT+1)); done

echo "ingredient-$SLUG | app apps/$SLUG | ${SNAKE}_remote | $PASCAL | porta $PORT | $DEST"

mkdir -p "$DEST"
git -C "$TEMPLATE_REPO" archive "$TEMPLATE_REF" | tar -x -C "$DEST"
cd "$DEST"

mv apps/component-template apps/$SLUG
mv apps/$SLUG/src/Example apps/$SLUG/src/$PASCAL
mv apps/$SLUG/src/$PASCAL/Example.tsx apps/$SLUG/src/$PASCAL/$PASCAL.tsx
mv apps/$SLUG/src/$PASCAL/Example.test.tsx apps/$SLUG/src/$PASCAL/$PASCAL.test.tsx

# docs/ e ci.yml ficam como no template. Ordem importa: composto antes do simples.
FILES=$(find apps package.json package-lock.json README.md e2e playwright.config.ts -type f ! -path '*/node_modules/*')
# shellcheck disable=SC2086
sed -i -E "
s#component-template#$SLUG#g
s#example_remote#${SNAKE}_remote#g
s#EXAMPLE_REMOTE_URL#${UPPER}_REMOTE_URL#g
s#Example#$PASCAL#g
s#example-component#$SLUG#g
s#const example =#const region =#
s#\bexample\.#region.#g
s#\bexample\b#$SLUG#g
s#5174#$PORT#g
s#^  \"name\": \"ingredient\"#  \"name\": \"ingredient-$SLUG\"#
s#Template for building components exposed through Module Federation#$PASCAL micro component exposed through Module Federation#
s#Module Federation remote template .*\"#$PASCAL remote exposed through Module Federation\"#
" $FILES
sed -i -E "1s#.*#\# ingredient-$SLUG#; 3s#.*#Micro componente **$PASCAL** exposto via **Module Federation** com **Vite**, criado a partir do template \`ingredient\` (branch \`feat/module-federation-component-template\`). Hoje é só o esqueleto.#; 5s#.*#- \`apps/$SLUG\`: o **remote** (\`${SNAKE}_remote\`, expõe \`./$PASCAL\`). Roda sozinho em dev na porta $PORT.#" README.md

git init -q -b main
npm install --no-audit --no-fund
npm run format
npm run typecheck
npm run lint
npm test
npm run build

echo "OK: $DEST (sem commit). porta=$PORT remote=${SNAKE}_remote modulo=$PASCAL app=apps/$SLUG"
