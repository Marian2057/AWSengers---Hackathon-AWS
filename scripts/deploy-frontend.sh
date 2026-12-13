#!/usr/bin/env bash
# scripts/deploy-frontend.sh  — correr desde la raíz del repo
set -euo pipefail
# Evita que Git Bash convierta rutas como "/*" en rutas de Windows
export MSYS_NO_PATHCONV=1

STACK="jia-frontend"
REGION="us-east-2"

echo "== 1. Infraestructura (solo tarda la primera vez, ~5 min) =="
aws cloudformation deploy \
  --template-file infra/frontend-hosting.yaml \
  --stack-name "$STACK" \
  --region "$REGION"

salida () {
  aws cloudformation describe-stacks --stack-name "$STACK" --region "$REGION" \
    --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text
}
BUCKET=$(salida BucketName)
DIST=$(salida DistributionId)
URL=$(salida Url)

echo "== 2. Build del frontend =="
cd frontend
npm ci
npm run build

echo "== 3. Subida a S3 =="
# Assets con hash: caché larga. index.html: sin caché.
aws s3 sync dist/ "s3://$BUCKET" --delete \
  --exclude index.html \
  --cache-control "public,max-age=31536000,immutable"
aws s3 cp dist/index.html "s3://$BUCKET/index.html" \
  --cache-control "no-cache"

echo "== 4. Invalidación de CloudFront =="
aws cloudfront create-invalidation --distribution-id "$DIST" --paths "/*" >/dev/null

echo "Publicado en: $URL"
